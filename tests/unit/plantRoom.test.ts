import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { forgetAll, localAll, localPut } from '../../src/lib/local/db';
import { allEntries, heldEntries } from '../../src/lib/local/outbox';
import { drainOutbox, pullHousehold } from '../../src/lib/local/sync';
import { roomNotices } from '../../src/lib/local/notices';
import { createGardenActions } from '../../src/lib/gardenActions';
import type { PreparedPhoto } from '../../src/lib/photos';
import type { Category } from '../../src/lib/types';
import { copy } from '../../src/copy';
import { FakeRemote } from './fakeRemote';

// KI-19 (decided with Task 9): a plant added offline to a room another member deleted meanwhile is refused by the
// database (the room is gone). It is never held for that and never dropped: it goes to the first remaining room, in the
// order delete_category uses (position, then name by code point, then id), is sent again, and the person is told.

const H = 'h1';
const cat = (id: string, name: string, position: number): Category => ({ id, householdId: H, name, isOutdoor: false, position });

let remote: FakeRemote;
const prepare = async (): Promise<PreparedPhoto> => ({ full: new Blob(['f'], { type: 'image/jpeg' }), thumb: new Blob(['t'], { type: 'image/jpeg' }), width: 2, height: 2 });
const actions = () => createGardenActions(H, async () => undefined, { userId: 'u1', preparePhoto: prepare });

/** This phone still shows `rooms`; the server has them too, except those another phone deleted. */
async function seed(rooms: Category[], deletedOnServer: string[]) {
  for (const c of rooms) {
    await localPut('categories', c);
    if (!deletedOnServer.includes(c.id)) remote.rows.categories.set(c.id, { id: c.id, household_id: H, name: c.name, is_outdoor: false, position: c.position });
  }
}

beforeEach(async () => {
  await forgetAll();
  remote = new FakeRemote();
  remote.foreignKeys = true;
});

describe('a plant added to a room deleted on another phone (KI-19)', () => {
  it('goes to the first remaining room, with its photos and watering, and the person is told where', async () => {
    // Same position on purpose: ties go by name in code-point order ("Zimmer" < "office": capitals first), as delete_category.
    await seed([cat('c1', 'Kitchen', 0), cat('c2', 'office', 1), cat('c3', 'Zimmer', 1), cat('c4', 'Attic', 2)], ['c1']);
    const id = await actions().addPlant({ speciesId: 'epipremnum-aureum', customSpecies: null, categoryId: 'c1', photo: new Blob(['x']), lastWateredOn: '2026-12-01' });

    expect(await drainOutbox(remote)).toEqual({ sent: 5, held: 0 });
    expect(remote.rows.plants.get(id)).toMatchObject({ category_id: 'c3' });
    expect(remote.objects.size).toBe(2);
    expect(remote.rows.plant_photos.size).toBe(1);
    expect(remote.rows.care_events.size).toBe(1);
    expect(remote.rows.categories.size).toBe(3); // no room was made
    expect(await allEntries()).toEqual([]);
    expect(await heldEntries()).toEqual([]);

    // The phone shows it in that room at once (before any pull), and says so in plain words.
    expect((await localAll(H)).plants.find((p) => p.id === id)?.categoryId).toBe('c3');
    const notices = await roomNotices(H);
    expect(notices).toHaveLength(1);
    expect(copy.categories.notice(notices[0])).toBe("Pothos was added to Kitchen, which was deleted on another phone, so it's in Zimmer now.");

    // A pull afterwards agrees with it.
    await pullHousehold(remote, H);
    expect((await localAll(H)).plants.find((p) => p.id === id)?.categoryId).toBe('c3');
  });

  it('after a pull removed the room from this phone too, the notice still names the plant and where it went', async () => {
    await seed([cat('c1', 'Kitchen', 0), cat('c2', 'Bedroom', 1)], ['c1']);
    const id = await actions().addPlant({ speciesId: null, customSpecies: 'Cutting', nickname: 'Sprout', categoryId: 'c1' });
    remote.mode = 'offline';
    await drainOutbox(remote); // offline: nothing sent, nothing counted
    remote.mode = 'ok';
    await pullHousehold(remote, H); // the deleted room leaves this phone; the unsent plant stays
    expect((await localAll(H)).categories.map((c) => c.id)).toEqual(['c2']);
    expect((await localAll(H)).plants.map((p) => p.id)).toEqual([id]);

    expect(await drainOutbox(remote)).toEqual({ sent: 1, held: 0 });
    expect(remote.rows.plants.get(id)).toMatchObject({ category_id: 'c2' });
    const [notice] = await roomNotices(H);
    expect(copy.categories.notice(notice)).toBe("Sprout's room was deleted on another phone, so it's in Bedroom now.");
  });

  it('offline while the remaining rooms are read: stops without using an attempt', async () => {
    await seed([cat('c1', 'Kitchen', 0), cat('c2', 'Bedroom', 1)], ['c1']);
    await actions().addPlant({ speciesId: null, customSpecies: 'Fern', categoryId: 'c1' });
    remote.offlineRoomsRead = true;
    expect(await drainOutbox(remote)).toEqual({ sent: 0, held: 0 });
    expect((await allEntries()).map((e) => e.attempts)).toEqual([0]);
    expect(await roomNotices(H)).toEqual([]);
  });

  it('never makes a room: with every room gone on the server, the plant is held (Try again / Discard), never dropped', async () => {
    await seed([cat('c1', 'Kitchen', 0)], ['c1']);
    const id = await actions().addPlant({ speciesId: null, customSpecies: 'Fern', categoryId: 'c1' });
    for (let i = 0; i < 5; i++) await drainOutbox(remote);
    expect((await heldEntries()).map((e) => e.rowId)).toEqual([id]);
    expect(remote.rows.categories.size).toBe(0);
    expect((await localAll(H)).plants.map((p) => p.id)).toEqual([id]);
    expect(await roomNotices(H)).toEqual([]);
  });

  it('another refusal of a plant (not its room) is counted as before, with no room change', async () => {
    await seed([cat('c1', 'Kitchen', 0), cat('c2', 'Bedroom', 1)], []);
    const id = await actions().addPlant({ speciesId: null, customSpecies: 'Fern', categoryId: 'c1' });
    remote.refuseIds.add(id);
    await drainOutbox(remote);
    expect((await allEntries()).map((e) => e.attempts)).toEqual([1]);
    expect((await localAll(H)).plants[0].categoryId).toBe('c1');
    expect(await roomNotices(H)).toEqual([]);
  });
});
