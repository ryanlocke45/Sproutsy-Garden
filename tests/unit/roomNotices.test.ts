// What the person is told when a room delete sent from this phone didn't go as they chose (KI-19): the room they
// moved the plants to was deleted on another phone, the room was the last one left, or it was already deleted.
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { forgetAll, localPut } from '../../src/lib/local/db';
import { allEntries } from '../../src/lib/local/outbox';
import { drainOutbox } from '../../src/lib/local/sync';
import { dismissRoomNotice, roomNotices } from '../../src/lib/local/notices';
import { createGardenActions } from '../../src/lib/gardenActions';
import { copy } from '../../src/copy';
import type { Category, Plant } from '../../src/lib/types';
import { plant } from './factories';
import { FakeRemote } from './fakeRemote';

const H = 'h1';
const cat = (id: string, name: string, position: number): Category => ({ id, householdId: H, name, isOutdoor: false, position });
const DEFAULTS = [cat('c1', 'Living Room', 0), cat('c2', 'Kitchen', 1), cat('c3', 'Bedroom', 2), cat('c4', 'Office', 3)];
const GARDEN = [plant({ id: 'p1', categoryId: 'c2' }), plant({ id: 'p2', categoryId: 'c3' })];

let remote: FakeRemote;
const actions = () => createGardenActions(H, async () => undefined);

async function seed(categories: Category[], plants: Plant[], { server = true } = {}) {
  for (const c of categories) {
    await localPut('categories', c);
    if (server) remote.rows.categories.set(c.id, { id: c.id, household_id: H, name: c.name, is_outdoor: false, position: c.position });
  }
  for (const p of plants) {
    await localPut('plants', p);
    if (server) remote.rows.plants.set(p.id, { id: p.id, household_id: H, category_id: p.categoryId, custom_species: 'Fern' });
  }
}
const texts = async () => (await roomNotices(H)).map((n) => copy.categories.notice(n));

beforeEach(async () => {
  await forgetAll();
  remote = new FakeRemote();
  remote.foreignKeys = true;
});

describe('room notices', () => {
  it('crossed deletes: the phone whose target room was gone is told where the plants went', async () => {
    await seed(DEFAULTS, GARDEN);
    remote.rows.categories.delete('c2'); // phone A deleted Kitchen (into Bedroom)
    remote.rows.plants.get('p1')!.category_id = 'c3';
    await actions().deleteCategory('c3', 'c2'); // this phone: Bedroom into Kitchen
    await drainOutbox(remote);
    expect(await roomNotices(H)).toMatchObject([{ householdId: H, kind: 'moved_elsewhere', room: 'Bedroom', intended: 'Kitchen', actual: 'Living Room' }]);
    expect(await texts()).toEqual(['Kitchen was deleted on another phone, so the plants from Bedroom went to Living Room.']);
  });

  it('the last room left is kept, and the person is told why it is back', async () => {
    await seed([cat('c1', 'Living Room', 0), cat('c2', 'Kitchen', 1)], [plant({ id: 'p1', categoryId: 'c2' })]);
    remote.rows.categories.delete('c1');
    await actions().deleteCategory('c2', 'c1');
    await drainOutbox(remote);
    expect(await texts()).toEqual(["Kitchen wasn't deleted: the other rooms were deleted on another phone, so it's the only room left."]);
  });

  it('a room already deleted elsewhere: told only when this phone had moved plants out of it', async () => {
    await seed(DEFAULTS, GARDEN);
    remote.rows.categories.delete('c2');
    remote.rows.plants.get('p1')!.category_id = 'c4';
    await actions().deleteCategory('c2', 'c1');
    await drainOutbox(remote);
    expect(await texts()).toEqual(['Kitchen was already deleted on another phone, so its plants stay in the room they were moved to there.']);

    await forgetAll();
    await seed(DEFAULTS, [], { server: false });
    remote.rows.categories.delete('c4');
    await actions().deleteCategory('c4', 'c1'); // nothing of this phone's was in Office
    await drainOutbox(remote);
    expect(await roomNotices(H)).toEqual([]);
  });

  it('nothing to tell when the delete went as chosen, or when the gone target room had no plants to take', async () => {
    await seed(DEFAULTS, GARDEN);
    await actions().deleteCategory('c2', 'c3');
    await drainOutbox(remote);
    expect(await roomNotices(H)).toEqual([]);
    remote.rows.categories.delete('c1');
    await actions().deleteCategory('c4', 'c1'); // Office has no plants anywhere: it falls back, but nothing moved
    await drainOutbox(remote);
    expect(await roomNotices(H)).toEqual([]);
  });

  it('a notice can be dismissed, belongs to its household, and is wiped with the phone copy', async () => {
    await seed(DEFAULTS, GARDEN);
    remote.rows.categories.delete('c2');
    remote.rows.plants.get('p1')!.category_id = 'c3';
    await actions().deleteCategory('c3', 'c2');
    await drainOutbox(remote);
    const [n] = await roomNotices(H);
    expect(await roomNotices('h2')).toEqual([]);
    await dismissRoomNotice(n.id);
    expect(await roomNotices(H)).toEqual([]);

    remote = new FakeRemote();
    remote.foreignKeys = true;
    await forgetAll();
    await seed(DEFAULTS, GARDEN);
    remote.rows.categories.delete('c2');
    await actions().deleteCategory('c3', 'c2');
    await drainOutbox(remote);
    expect(await roomNotices(H)).toHaveLength(1);
    await forgetAll();
    expect(await roomNotices(H)).toEqual([]);
  });

  it('a send that finishes after the phone copy was wiped (household switch) leaves no notice behind', async () => {
    await seed(DEFAULTS, GARDEN);
    remote.rows.categories.delete('c2');
    await actions().deleteCategory('c3', 'c2');
    const real = remote.deleteCategory.bind(remote);
    remote.deleteCategory = async (...args) => { const r = await real(...args); await forgetAll(); return r; };
    await drainOutbox(remote);
    expect(await roomNotices(H)).toEqual([]);
    expect(await allEntries()).toEqual([]);
  });
});
