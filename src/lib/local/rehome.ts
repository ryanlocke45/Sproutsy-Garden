import { displayName } from '@/data/species';
import { byCodePoint } from '../gardenActions';
import type { Plant } from '../types';
import { done, emit, inTx, wipeGeneration } from './db';
import { keepNotice, ROOM_NOTICES_CHANGED } from './notices';
import { OUTBOX_CHANGED, type OutboxEntry } from './outbox';

// KI-19, decided with Task 9: a plant sent to a room that another member deleted meanwhile is refused by the database
// (its room is gone). Holding it would leave it on this phone in a room that no longer exists, so instead it goes to the
// first remaining room, in the order delete_category falls back to, is sent again, and the person is told where it went.
// No room is ever made for it, and the plant and its photos are never dropped: with no room left, the refusal is
// counted as any other and the plant is held (Try again / Discard).

export type RemoteRoom = { id: string; name: string; position: number };
export type RoomsResult = { ok: true; rooms: RemoteRoom[] } | { ok: false; offline: boolean };

/** delete_category's fallback order (supabase/migrations/20261205000300): position, then name in code-point order, then id. */
export function firstRoom(rooms: RemoteRoom[]): RemoteRoom | undefined {
  return [...rooms].sort((a, b) => a.position - b.position || byCodePoint(a.name, b.name) || byCodePoint(a.id, b.id))[0];
}

type PlantUpsert = OutboxEntry & { op: { kind: 'upsert'; table: 'plants'; row: Record<string, unknown> } };
export const isPlantUpsert = (e: OutboxEntry): e is PlantUpsert => e.op.kind === 'upsert' && e.op.table === 'plants';

/**
 * Asks the server for the household's rooms and moves the queued plant `e` to the first one (see above).
 * 'offline': the rooms couldn't be read for want of a connection (nothing changed, no attempt used).
 * 'no_room': nothing to move it to (or the change was wiped meanwhile): the refusal counts as usual.
 */
export async function moveToRemainingRoom(
  readRooms: (householdId: string) => Promise<RoomsResult>, e: PlantUpsert, generation: number,
): Promise<'moved' | 'offline' | 'no_room'> {
  const { household_id: householdId, category_id: gone } = e.op.row;
  if (typeof householdId !== 'string') return 'no_room';
  const answer = await readRooms(householdId);
  if (!answer.ok) return answer.offline ? 'offline' : 'no_room';
  const room = firstRoom(answer.rooms.filter((r) => r.id !== gone));
  if (!room) return 'no_room';
  return (await rehomePlant(e.id, room, generation)) ? 'moved' : 'no_room';
}

/**
 * In one transaction: the queued plant upsert `entryId` now names `room`; the plant on this phone moves there too (if it
 * is still in the room it was added to); and a notice is kept. Nothing happens when the phone copy was wiped (household
 * switch, sign-out) after `generation` was read, or the entry is gone. Returns whether it was moved.
 */
async function rehomePlant(entryId: number, room: RemoteRoom, generation: number): Promise<boolean> {
  let moved = false;
  await inTx(['outbox', 'plants', 'categories', 'meta'], async (tx) => {
    if (generation !== wipeGeneration()) return;
    const outbox = tx.objectStore('outbox');
    const e = (await done(outbox.get(entryId))) as OutboxEntry | undefined;
    if (!e || !isPlantUpsert(e)) return;
    const row = e.op.row;
    const gone = row.category_id as string;
    outbox.put({ ...e, op: { ...e.op, row: { ...row, category_id: room.id } } });
    const plants = tx.objectStore('plants');
    const plant = (await done(plants.get(row.id as string))) as Plant | undefined;
    if (plant && plant.categoryId === gone) plants.put({ ...plant, categoryId: room.id });
    // The room's name while this phone still has it (a pull since may have removed it).
    const old = (await done(tx.objectStore('categories').get(gone))) as { name: string; householdId: string } | undefined;
    const oldName = old && old.householdId === row.household_id ? old.name : '';
    const name = displayName(plant ?? {
      nickname: (row.nickname as string | null) ?? null, speciesId: (row.species_id as string | null) ?? null,
      customSpecies: (row.custom_species as string | null) ?? null,
    });
    await keepNotice(tx, { householdId: row.household_id as string, kind: 'plant_moved', room: oldName, intended: oldName, actual: room.name, plant: name });
    moved = true;
  });
  if (moved) { emit(OUTBOX_CHANGED); emit(ROOM_NOTICES_CHANGED); }
  return moved;
}
