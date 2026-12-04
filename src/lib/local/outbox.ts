import { blobDelete, done, emit, inTx } from './db';

export type Table = 'categories' | 'plants' | 'care_events' | 'plant_photos';
export type OutboxOp =
  | { kind: 'upsert'; table: Table; row: Record<string, unknown> }
  | { kind: 'delete'; table: Table; id: string }
  | { kind: 'upload'; path: string } // the blob comes from photo_blobs
  | { kind: 'remove_object'; paths: string[] };
export type OutboxEntry = { id: number; op: OutboxOp; attempts: number; held: boolean; rowId: string | null };

export const OUTBOX_CHANGED = 'plant:outbox-changed';
export const MAX_ATTEMPTS = 5;

/** The row an op is about; later ops for the same row wait behind a held one. Photos are keyed by plant folder. */
function rowIdOf(op: OutboxOp): string | null {
  if (op.kind === 'upsert') return typeof op.row.id === 'string' ? op.row.id : null;
  if (op.kind === 'delete') return op.id;
  if (op.kind === 'upload') return op.path.split('/')[0] || null;
  return null;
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
