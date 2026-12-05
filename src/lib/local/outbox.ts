import { blobDelete, done, emit, inTx, wipeGeneration, writesOpen, type RowTable } from './db';

export type Table = 'categories' | 'plants' | 'care_events' | 'plant_photos';
export type OutboxOp =
  | { kind: 'upsert'; table: Table; row: Record<string, unknown> }
  // Changes some fields of a row that exists. Unlike an upsert it never creates the row (a room or plant another member
  // deleted stays deleted) and only the fields named change (another member's edit of other fields is kept).
  | { kind: 'update'; table: Table; id: string; householdId: string; patch: Record<string, unknown> }
  // householdId: the delete only matches a row of that household (a room's id survives a "bring my plants" join).
  | { kind: 'delete'; table: Table; id: string; householdId?: string }
  | { kind: 'upload'; path: string } // the blob comes from photo_blobs
  | { kind: 'remove_object'; paths: string[] }
  // Deletes a room with the database function delete_category: on the server, in one step, every plant of the household
  // still in it (including ones this phone has never seen) moves to `moveTo` (or, if that room is gone too, to the first
  // remaining room), then the room is deleted; the last room is never deleted. Waits until the queued changes of the rows
  // in `after` (the plants this phone moved, and `moveTo`) have been sent. `names` are the rooms' names when the person
  // chose, for telling them if it didn't go as chosen (room notices).
  | { kind: 'delete_category'; householdId: string; id: string; moveTo: string; after: string[]; names: { room: string; moveTo: string } };
export type OutboxEntry = { id: number; op: OutboxOp; attempts: number; held: boolean; rowId: string | null };

export const OUTBOX_CHANGED = 'plant:outbox-changed';
export const MAX_ATTEMPTS = 5;

/** The row an op is about; later ops for the same row wait behind a held one. Photos are keyed by plant folder. */
function rowIdOf(op: OutboxOp): string | null {
  if (op.kind === 'upsert') return typeof op.row.id === 'string' ? op.row.id : null;
  if (op.kind === 'delete' || op.kind === 'update' || op.kind === 'delete_category') return op.id;
  if (op.kind === 'upload') return op.path.split('/')[0] || null;
  return null;
}

/**
 * What a held or just-refused op holds back, besides later ops on its own row: a new plant's insert, or one file. An
 * upsert of a plant is always its insert (changes are `update` ops, R22).
 */
export function blocks(op: OutboxOp): string[] {
  if (op.kind === 'upsert' && op.table === 'plants' && typeof op.row.id === 'string') return [`plant-insert:${op.row.id}`];
  if (op.kind === 'upload') return [`file:${op.path}`];
  return [];
}

/**
 * What must be sent before this op (it waits, without using attempts, while one is held or was just refused). A room
 * delete waits for the plants it moved and the room they go to (their rows). A watering waits for its plant's insert
 * (the database refuses it until the plant is there), not for a later change to the plant or for its photos. A photo
 * row waits for its plant's insert and for its own two files, so it never arrives before them (KI-5).
 */
export function waitsFor(op: OutboxOp): string[] {
  if (op.kind === 'delete_category') return op.after;
  if (op.kind !== 'upsert' || typeof op.row.plant_id !== 'string') return [];
  const plant = `plant-insert:${op.row.plant_id}`;
  if (op.table === 'care_events') return [plant];
  if (op.table === 'plant_photos') {
    const files = [op.row.path, op.row.thumb_path].filter((p): p is string => typeof p === 'string').map((p) => `file:${p}`);
    return [plant, ...files];
  }
  return [];
}

/** Queues ops in one transaction, in order. */
export async function enqueue(ops: OutboxOp[]): Promise<void> {
  if (ops.length === 0) return;
  await inTx(['outbox'], (tx) => {
    const store = tx.objectStore('outbox');
    for (const op of ops) store.add({ op, attempts: 0, held: false, rowId: rowIdOf(op) });
  });
  emit(OUTBOX_CHANGED);
}

export class WipedError extends Error {
  constructor() { super('wiped'); this.name = 'WipedError'; }
}

export type LocalChange = {
  put?: { table: RowTable; row: { id: string; householdId: string } }[];
  remove?: { table: RowTable; id: string }[];
  /** Photo images kept on the phone (photo_blobs, by storage path), written with the rows that name them. */
  blobs?: { path: string; blob: Blob }[];
};

/**
 * One person's action: written to the phone copy and queued, in one transaction (all or nothing), ops in order.
 * Refused with WipedError when the phone copy was wiped (a household switch or a sign-out) after `generation` was read,
 * so a change made for one household is never written into, or sent from, the copy that replaced it.
 */
export async function commitChange(change: LocalChange, ops: OutboxOp[], generation: number): Promise<void> {
  const tables = new Set<string>([...(change.put ?? []).map((p) => p.table), ...(change.remove ?? []).map((r) => r.table)]);
  if (change.blobs?.length) tables.add('photo_blobs');
  await inTx([...tables, 'outbox'], (tx) => {
    // forgetAll bumps the generation before it opens its transaction, which covers every store: it either ran already
    // (and the check fails) or runs after this one commits (and wipes it). A household switch stops writes before it
    // counts the unsent changes, so nothing is saved between that count and the wipe (stopWrites).
    if (generation !== wipeGeneration() || !writesOpen()) throw new WipedError();
    for (const p of change.put ?? []) tx.objectStore(p.table).put(p.row);
    for (const r of change.remove ?? []) tx.objectStore(r.table).delete(r.id);
    for (const b of change.blobs ?? []) tx.objectStore('photo_blobs').put(b.blob, b.path);
    const outbox = tx.objectStore('outbox');
    for (const op of ops) outbox.add({ op, attempts: 0, held: false, rowId: rowIdOf(op) });
  });
  emit(OUTBOX_CHANGED);
}

export async function allEntries(): Promise<OutboxEntry[]> {
  return inTx(['outbox'], (tx) => done(tx.objectStore('outbox').getAll()));
}

export async function removeEntry(id: number): Promise<void> {
  await inTx(['outbox'], (tx) => { tx.objectStore('outbox').delete(id); });
  emit(OUTBOX_CHANGED);
}

export async function getEntry(id: number): Promise<OutboxEntry | undefined> {
  return inTx(['outbox'], (tx) => done(tx.objectStore('outbox').get(id)) as Promise<OutboxEntry | undefined>);
}

/** Read-modify-write in one transaction; does nothing if the entry was removed meanwhile. */
export async function patchEntry(id: number, change: (e: OutboxEntry) => OutboxEntry): Promise<void> {
  await inTx(['outbox'], async (tx) => {
    const store = tx.objectStore('outbox');
    const e = (await done(store.get(id))) as OutboxEntry | undefined;
    if (e) store.put(change(e));
  });
  emit(OUTBOX_CHANGED);
}

/** Forgets queued ops about deleted rows and their photo uploads, and deletes the local photo blobs. */
export async function dropOpsFor(rowIds: string[], paths: string[]): Promise<void> {
  const ids = new Set(rowIds);
  const gone = new Set(paths);
  await inTx(['outbox'], async (tx) => {
    const store = tx.objectStore('outbox');
    for (const e of (await done(store.getAll())) as OutboxEntry[]) {
      const hit = (e.rowId !== null && ids.has(e.rowId)) || (e.op.kind === 'upload' && gone.has(e.op.path));
      if (hit) store.delete(e.id);
    }
  });
  for (const p of paths) await blobDelete(p);
  emit(OUTBOX_CHANGED);
}

export async function heldEntries(): Promise<OutboxEntry[]> {
  return (await allEntries()).filter((e) => e.held);
}

/** Gives every held entry one more try (the next drain sends it once; a refusal holds it again). */
export async function retryHeld(): Promise<void> {
  await inTx(['outbox'], async (tx) => {
    const store = tx.objectStore('outbox');
    for (const e of (await done(store.getAll())) as OutboxEntry[]) {
      if (e.held) store.put({ ...e, held: false, attempts: MAX_ATTEMPTS - 1 });
    }
  });
  emit(OUTBOX_CHANGED);
}

export async function discardHeld(id: number): Promise<void> {
  await inTx(['outbox'], async (tx) => {
    const store = tx.objectStore('outbox');
    const e = (await done(store.get(id))) as OutboxEntry | undefined;
    if (e?.held) store.delete(id);
  });
  emit(OUTBOX_CHANGED);
}
