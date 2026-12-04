import { done, emit, inTx, wipeGeneration } from './db';
import { OUTBOX_CHANGED } from './outbox';

/**
 * What the person is told when a room delete sent from this phone didn't go as they chose (KI-19):
 * - moved_elsewhere: the room they chose for the plants was deleted on another phone, so the plants went to `actual`;
 * - kept_last: the room wasn't deleted, because every other room had been deleted on another phone;
 * - already_deleted: the room had already been deleted on another phone, whose choice of room for the plants stands.
 * Kept on this phone (the `meta` store, wiped with the rest of the phone copy) until the person closes it.
 */
export type RoomNoticeKind = 'moved_elsewhere' | 'kept_last' | 'already_deleted';
export type RoomNotice = { id: string; householdId: string; kind: RoomNoticeKind; room: string; intended: string; actual: string | null };
export type NewRoomNotice = Omit<RoomNotice, 'id'>;

export const ROOM_NOTICES_CHANGED = 'plant:room-notices-changed';
const KEY = 'room_notices';

const readAll = async (tx: IDBTransaction) => ((await done(tx.objectStore('meta').get(KEY))) as RoomNotice[] | undefined) ?? [];

export async function roomNotices(householdId: string): Promise<RoomNotice[]> {
  const all = await inTx(['meta'], readAll);
  return all.filter((n) => n.householdId === householdId);
}

export async function dismissRoomNotice(id: string): Promise<void> {
  await inTx(['meta'], async (tx) => {
    const all = await readAll(tx);
    tx.objectStore('meta').put(all.filter((n) => n.id !== id), KEY);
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
    const all = await readAll(tx);
    tx.objectStore('meta').put([...all, { ...notice, id: crypto.randomUUID() }], KEY);
    added = true;
  });
  emit(OUTBOX_CHANGED);
  if (added) emit(ROOM_NOTICES_CHANGED);
}
