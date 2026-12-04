import type { RealtimeChannel } from '@supabase/supabase-js';
import { realRemote, supabase } from '../supabase';
import { blobGet, emit, localReplaceHousehold, wipeGeneration, type Snapshot } from './db';
import { MAX_ATTEMPTS, allEntries, getEntry, patchEntry, removeEntry, blocks, waitsFor, type OutboxEntry, type OutboxOp, type Table } from './outbox';
import { finishWithNotice, type NewRoomNotice } from './notices';
import { isPlantUpsert, moveToRemainingRoom, type RoomsResult } from './rehome';

/** `room_missing`: a plant was refused because its room no longer exists (deleted on another phone; KI-19, rehome.ts). */
export type RemoteResult = { ok: true } | { ok: false; offline: boolean; refusal?: 'room_missing' };

/** The answer of the database function delete_category (supabase/migrations/20261205000300_delete_category.sql). */
export type DeleteCategoryOutcome =
  | { kind: 'deleted'; movedTo: string; movedToName: string; fallback: boolean; moved: number }
  | { kind: 'already_deleted' } // deleted on another phone first: nothing changed
  | { kind: 'last_category' } // every other room is gone: the last one is kept
  | { kind: 'not_in_household' }; // the person is no longer in that household: nothing changed
export type DeleteCategoryResult = { ok: true; outcome: DeleteCategoryOutcome } | { ok: false; offline: boolean };

export interface Remote {
  upsert(table: Table, row: object): Promise<RemoteResult>;
  /** Changes the fields in `patch` of that household's row `id`; no such row is a success (nothing to change). */
  update(table: Table, id: string, householdId: string, patch: object): Promise<RemoteResult>;
  /** With `householdId`, only a row of that household is deleted. */
  remove(table: Table, id: string, householdId?: string): Promise<RemoteResult>;
  /** Deletes the household's room `id`, moving its plants to `moveTo` first (see DeleteCategoryOutcome). */
  deleteCategory(householdId: string, id: string, moveTo: string): Promise<DeleteCategoryResult>;
  upload(path: string, blob: Blob): Promise<RemoteResult>;
  removeObjects(paths: string[]): Promise<RemoteResult>;
  download(path: string): Promise<Blob | null>;
  snapshot(householdId: string): Promise<Snapshot>;
  /** The household's rooms as the server has them now (to find where a refused plant can go). */
  categories(householdId: string): Promise<RoomsResult>;
}

export const GARDEN_CHANGED = 'plant:garden-changed';

const LIVE_TABLES: Table[] = ['categories', 'plants', 'care_events', 'plant_photos'];
const DEBOUNCE_MS = 800;
const RESUME_MIN_GAP_MS = 30_000;

let drainLock: Promise<unknown> = Promise.resolve();

/** Sends the queue in order. Only one drain runs at a time, whoever calls it. */
export function drainOutbox(remote: Remote): Promise<{ sent: number; held: number }> {
  const run = drainLock.then(() => drainNow(remote));
  drainLock = run.catch(() => undefined);
  return run;
}

async function drainNow(remote: Remote): Promise<{ sent: number; held: number }> {
  const generation = wipeGeneration(); // a notice made by this drain is only kept if the phone copy wasn't wiped meanwhile
  let sent = 0;
  const blocked = new Set<string>(); // what held, refused or waiting entries hold back: their rows, a plant's insert, a file
  // An entry not sent in this drain holds back later ops on its row and what it `blocks` (outbox.ts).
  const block = (e: OutboxEntry) => { if (e.rowId) blocked.add(e.rowId); for (const k of blocks(e.op)) blocked.add(k); };
  const rehomed = new Set<number>(); // plants moved to another room in this drain (once each)
  const ids = (await allEntries()).sort((a, b) => a.id - b.id).map((e) => e.id);
  for (let i = 0; i < ids.length; i++) {
    const e = await getEntry(ids[i]); // re-read: it may have been dropped or discarded since the list was made
    if (!e) continue;
    if (e.held) { block(e); continue; }
    if (e.rowId && blocked.has(e.rowId)) { block(e); continue; }
    // It needs other changes sent first: while one of them waits, so does this op, and so do later ops on its own row.
    if (waitsFor(e.op).some((k) => blocked.has(k))) { block(e); continue; }
    const result = await send(remote, e);
    if (result.sent) {
      if (result.notice !== undefined) await finishWithNotice(e.id, result.notice, generation);
      else await removeEntry(e.id);
      sent++;
      continue;
    }
    if (result.offline) break;
    // Its room was deleted on another phone: it goes to the first remaining room and is sent again at once (KI-19).
    if (result.refusal === 'room_missing' && isPlantUpsert(e) && !rehomed.has(e.id)) {
      rehomed.add(e.id);
      const moved = await moveToRemainingRoom((h) => remote.categories(h), e, generation);
      if (moved === 'offline') break;
      if (moved === 'moved') { i--; continue; }
    }
    await patchEntry(e.id, (cur) => {
      const attempts = cur.attempts + 1;
      return { ...cur, attempts, held: attempts >= MAX_ATTEMPTS };
    });
    block(e);
  }
  const held = (await allEntries()).filter((e) => e.held).length;
  return { sent, held };
}

type Sent = { sent: true; notice?: NewRoomNotice | null } | { sent: false; offline: boolean; refusal?: 'room_missing' };

async function send(remote: Remote, e: OutboxEntry): Promise<Sent> {
  const op = e.op;
  let r: RemoteResult;
  if (op.kind === 'upsert') {
    // created_by is filled by the database on insert and can't change; sending it on an update by
    // another member would be refused by row security (ruling R8).
    const { created_by: _omit, ...row } = op.row;
    r = await remote.upsert(op.table, row);
  } else if (op.kind === 'update') {
    const { created_by: _omit, ...patch } = op.patch;
    r = await remote.update(op.table, op.id, op.householdId, patch);
  } else if (op.kind === 'delete') {
    r = await remote.remove(op.table, op.id, op.householdId);
  } else if (op.kind === 'delete_category') {
    const d = await remote.deleteCategory(op.householdId, op.id, op.moveTo);
    return d.ok ? { sent: true, notice: roomNotice(op, d.outcome) } : { sent: false, offline: d.offline };
  } else if (op.kind === 'upload') {
    const blob = await blobGet(op.path);
    if (!blob) return { sent: true }; // the photo was removed before it could go: nothing to send
    r = await remote.upload(op.path, blob);
  } else {
    r = await remote.removeObjects(op.paths);
  }
  return r.ok ? { sent: true } : { sent: false, offline: r.offline, refusal: r.refusal };
}

/** What to tell the person about a room delete that didn't go as they chose; null when it did (or there is nothing to tell). */
export function roomNotice(op: Extract<OutboxOp, { kind: 'delete_category' }>, outcome: DeleteCategoryOutcome): NewRoomNotice | null {
  const base = { householdId: op.householdId, room: op.names.room, intended: op.names.moveTo, actual: null };
  const movedHere = op.after.some((id) => id !== op.moveTo); // this phone had moved plants out of the room
  switch (outcome.kind) {
    case 'deleted':
      return outcome.fallback && outcome.moved > 0 ? { ...base, kind: 'moved_elsewhere', actual: outcome.movedToName } : null;
    case 'last_category':
      return { ...base, kind: 'kept_last' };
    case 'already_deleted':
      return movedHere ? { ...base, kind: 'already_deleted' } : null;
    case 'not_in_household':
      return null; // this phone has moved to another household; its copy of that garden is gone
  }
}

/** Replaces the local household copy with the server's, except rows that still have unsent changes. */
export async function pullHousehold(remote: Remote, householdId: string): Promise<void> {
  const generation = wipeGeneration();
  const snapshot = await remote.snapshot(householdId);
  const keep = new Set<string>();
  // Rows with unsent changes, and the rows a room delete changed here (its plants, and the room they went to): this
  // phone's version stays until that change is sent. (A photo row or watering waiting for its plant doesn't keep the
  // plant: the plant keeps itself while it has unsent changes.)
  for (const e of await allEntries()) {
    if (e.rowId) keep.add(e.rowId);
    if (e.op.kind === 'delete_category') for (const id of e.op.after) keep.add(id);
  }
  await localReplaceHousehold(householdId, snapshot, keep, generation);
  emit(GARDEN_CHANGED);
}

/**
 * Keeps the phone copy fresh: any change to the household's shared tables, coming back online, or
 * reopening the app triggers send-then-pull (debounced); `afterRun` is called once after each pull. Payloads are never applied directly.
 * Returns a function that stops it and resolves once any run in progress has finished.
 */
export function startSync(householdId: string, hooks: { afterRun?: () => Promise<void> } = {}): () => Promise<void> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let lastRun = Date.now();
  let running = false;
  let again = false;
  let stopped = false;
  let current: Promise<void> = Promise.resolve();

  const run = (): Promise<void> => {
    if (running) { again = true; return current; }
    running = true;
    current = runOnce();
    return current;
  };
  const runOnce = async () => {
    try {
      await drainOutbox(realRemote);
      if (!stopped) await pullHousehold(realRemote, householdId);
      // Once per debounced run, after the pull: the caller's own check (is this person still in this household?).
      if (!stopped) await hooks.afterRun?.();
    } catch {
      console.warn('sync: run failed');
    } finally {
      running = false;
      lastRun = Date.now();
      if (again && !stopped) { again = false; trigger(); }
    }
  };
  const trigger = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
      void run();
    }, DEBOUNCE_MS);
  };

  let channel: RealtimeChannel = supabase.channel(`garden-live:${householdId}`);
  for (const table of LIVE_TABLES) {
    channel = channel.on('postgres_changes', { event: '*', schema: 'public', table, filter: `household_id=eq.${householdId}` }, trigger);
  }
  channel.subscribe();

  const onResume = () => {
    if (document.visibilityState !== 'visible') return;
    if (Date.now() - lastRun < RESUME_MIN_GAP_MS) return;
    trigger();
  };
  document.addEventListener('visibilitychange', onResume);
  window.addEventListener('online', trigger);
  trigger(); // first pull on start

  // Stopping waits for a run in progress; sign-out awaits it before forgetAll.
  return async () => {
    stopped = true;
    if (timer) clearTimeout(timer);
    document.removeEventListener('visibilitychange', onResume);
    window.removeEventListener('online', trigger);
    void supabase.removeChannel(channel);
    await current;
  };
}
