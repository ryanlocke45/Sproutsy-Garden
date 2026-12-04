import { done, emit, inTx, wipeGeneration } from './db';
import { OUTBOX_CHANGED } from './outbox';

/**
 * What the person is told when a room change sent from this phone didn't go as they chose (KI-19):
 * - moved_elsewhere: the room they chose for the plants was deleted on another phone, so the plants went to `actual`;
 * - kept_last: the room wasn't deleted, because every other room had been deleted on another phone;
 * - already_deleted: the room had already been deleted on another phone, whose choice of room for the plants stands;
 * - plant_moved: the plant `plant` was added to the room `room` (empty when this phone no longer knows its name), which
 *   had been deleted on another phone, so it went to `actual`, the first remaining room (rehome.ts).
 * Kept on this phone (the `meta` store, wiped with the rest of the phone copy) until the person closes it.
 */
export type RoomNoticeKind = 'moved_elsewhere' | 'kept_last' | 'already_deleted' | 'plant_moved';
export type RoomNotice = {
  id: string; householdId: string; kind: RoomNoticeKind; room: string; intended: string; actual: string | null; plant?: string;
};
export type NewRoomNotice = Omit<RoomNotice, 'id'>;

export const ROOM_NOTICES_CHANGED = 'plant:room-notices-changed';
const NOTICES_KEY = 'room_notices';

const readNotices = async (tx: IDBTransaction) => ((await done(tx.objectStore('meta').get(NOTICES_KEY))) as RoomNotice[] | undefined) ?? [];

export async function roomNotices(householdId: string): Promise<RoomNotice[]> {
  const all = await inTx(['meta'], readNotices);
  return all.filter((n) => n.householdId === householdId);
}

export async function dismissRoomNotice(id: string): Promise<void> {
  await inTx(['meta'], async (tx) => {
    const all = await readNotices(tx);
    tx.objectStore('meta').put(all.filter((n) => n.id !== id), NOTICES_KEY);
  });
  emit(ROOM_NOTICES_CHANGED);
}

/**
 * The outbox entry was sent: removes it and, in the same transaction, keeps `notice` for the person. Nothing is kept
 * when the phone copy was wiped (household switch, sign-out) after `generation` was read: the notice would belong to
 * a household this phone no longer shows.
 */
export async function finishWithNotice(entryId: number, notice: NewRoomNotice | null, generation: number): Promise<void> {
  let added = false;
  await inTx(['outbox', 'meta'], async (tx) => {
    tx.objectStore('outbox').delete(entryId);
    if (!notice || generation !== wipeGeneration()) return;
    await keepNotice(tx, notice);
    added = true;
  });
  emit(OUTBOX_CHANGED);
  if (added) emit(ROOM_NOTICES_CHANGED);
}

/** Adds `notice` in the caller's transaction (which must include `meta`); the caller emits ROOM_NOTICES_CHANGED once it commits. */
export async function keepNotice(tx: IDBTransaction, notice: NewRoomNotice): Promise<void> {
  const all = await readNotices(tx);
  tx.objectStore('meta').put([...all, { ...notice, id: crypto.randomUUID() }], NOTICES_KEY);
}
