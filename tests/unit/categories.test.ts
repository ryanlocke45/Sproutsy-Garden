import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { forgetAll, localAll, localPut } from '../../src/lib/local/db';
import { allEntries, discardHeld, enqueue, heldEntries, retryHeld, type OutboxOp } from '../../src/lib/local/outbox';
import { drainOutbox, pullHousehold } from '../../src/lib/local/sync';
import { categoryNameProblem, compareCategories, createGardenActions } from '../../src/lib/gardenActions';
import type { Category } from '../../src/lib/types';
import { plant } from './factories';
import { FakeRemote } from './fakeRemote';

const H = 'h1';
const cat = (id: string, name: string, position: number, over: Partial<Category> = {}): Category =>
  ({ id, householdId: H, name, isOutdoor: false, position, ...over });
const DEFAULTS = [cat('c1', 'Living Room', 0), cat('c2', 'Kitchen', 1), cat('c3', 'Bedroom', 2), cat('c4', 'Outdoor Garden', 3, { isOutdoor: true })];

let remote: FakeRemote;
let drains = 0;
const actions = () => createGardenActions(H, async () => { drains++; });

/** The same garden on this phone and on the server (as after a pull). */
async function seed(
  categories: Category[] = DEFAULTS,
  plants = [plant({ id: 'p1', categoryId: 'c2' }), plant({ id: 'p2', categoryId: 'c2' }), plant({ id: 'p3', categoryId: 'c3' })],
  { server = true } = {},
) {
  for (const c of categories) {
    await localPut('categories', c);
    if (server) remote.rows.categories.set(c.id, { id: c.id, household_id: c.householdId, name: c.name, is_outdoor: c.isOutdoor, position: c.position });
  }
  for (const p of plants) {
    await localPut('plants', p);
    if (server) remote.rows.plants.set(p.id, { id: p.id, household_id: p.householdId, category_id: p.categoryId, custom_species: 'Fern' });
  }
}
const ops = async (): Promise<OutboxOp[]> => (await allEntries()).sort((a, b) => a.id - b.id).map((e) => e.op);
const serverPlants = () => Object.fromEntries([...remote.rows.plants.values()].map((p) => [p.id, p.category_id]));
const drainTimes = async (n: number) => { for (let i = 0; i < n; i++) await drainOutbox(remote); };

beforeEach(async () => {
  await forgetAll();
  remote = new FakeRemote();
  remote.foreignKeys = true;
  drains = 0;
});

describe('deleteCategory (Review Focus 4: plants are moved, never deleted)', () => {
  it('deleteCategory moves its plants to the chosen room on this phone and queues one server delete that moves every plant there first', async () => {
    await seed();
    await actions().deleteCategory('c2', 'c3');

    const local = await localAll(H);
    expect(local.categories.map((c) => c.id).sort()).toEqual(['c1', 'c3', 'c4']);
    expect(Object.fromEntries(local.plants.map((p) => [p.id, p.categoryId]))).toEqual({ p1: 'c3', p2: 'c3', p3: 'c3' });

    // One op: the database function delete_category moves every plant still in the room (on the server, so plants
    // this phone has never seen too, and never undoing another member's move of a plant out of it), then deletes it.
    // It waits for the queued changes of the plants it moved here and of the room they go to.
    expect(await ops()).toEqual([{
      kind: 'delete_category', householdId: H, id: 'c2', moveTo: 'c3', after: ['p1', 'p2', 'c3'], names: { room: 'Kitchen', moveTo: 'Bedroom' },
    }]);
    expect(drains).toBe(1);

    expect(await drainOutbox(remote)).toEqual({ sent: 1, held: 0 });
    expect(remote.rows.categories.has('c2')).toBe(false);
    expect(serverPlants()).toEqual({ p1: 'c3', p2: 'c3', p3: 'c3' });
  });

  it('a plant only on the server (another member added it, not pulled yet) is moved too, and the delete goes through', async () => {
    await seed();
    remote.rows.plants.set('theirs', { id: 'theirs', household_id: H, category_id: 'c2', custom_species: 'Pothos' });
    await actions().deleteCategory('c2', 'c1');
    expect(await drainOutbox(remote)).toEqual({ sent: 1, held: 0 });
    expect(remote.rows.categories.has('c2')).toBe(false);
    expect(serverPlants()).toEqual({ p1: 'c1', p2: 'c1', p3: 'c3', theirs: 'c1' });
  });

  it('a held earlier change of a plant in the room makes the delete wait (never refused for ever); discard lets it finish, nothing lost', async () => {
    await seed();
    await enqueue([{ kind: 'update', table: 'plants', id: 'p1', householdId: H, patch: { nickname: 'Fernie' } }]);
    remote.refuseIds.add('p1');
    await drainTimes(5);
    await actions().deleteCategory('c2', 'c3');
    await drainTimes(3);
    expect((await heldEntries()).map((e) => e.rowId)).toEqual(['p1']);
    // The delete was never tried, so it has no attempts and is not held.
    expect(remote.calls.filter((c) => c.kind === 'delete_category')).toEqual([]);
    expect((await allEntries()).filter((e) => e.op.kind === 'delete_category').map((e) => [e.attempts, e.held])).toEqual([[0, false]]);
    expect(remote.rows.categories.has('c2')).toBe(true);

    // The person discards the held change: the server still moves p1 along with the room.
    await discardHeld((await heldEntries())[0].id);
    expect(await drainOutbox(remote)).toEqual({ sent: 1, held: 0 });
    expect(remote.rows.categories.has('c2')).toBe(false);
    expect(serverPlants()).toEqual({ p1: 'c3', p2: 'c3', p3: 'c3' });
  });

  it('a held earlier change of a plant, tried again once the server accepts it, goes first and the delete follows', async () => {
    await seed();
    await enqueue([{ kind: 'update', table: 'plants', id: 'p1', householdId: H, patch: { nickname: 'Fernie' } }]);
    remote.refuseIds.add('p1');
    await drainTimes(5);
    await actions().deleteCategory('c2', 'c3');
    remote.refuseIds.clear();
    await retryHeld();
    remote.calls = [];
    expect(await drainOutbox(remote)).toEqual({ sent: 2, held: 0 });
    expect(remote.calls.map((c) => c.kind)).toEqual(['update', 'delete_category']);
    expect(serverPlants()).toEqual({ p1: 'c3', p2: 'c3', p3: 'c3' });
  });

  it('a plant added offline into the room, whose own save is held, keeps the room until it is sent', async () => {
    await seed();
    // Saved on this phone earlier, in Kitchen; the server has refused it 5 times.
    const mine = plant({ id: 'new', categoryId: 'c2' });
    await localPut('plants', mine);
    await enqueue([{ kind: 'upsert', table: 'plants', row: { id: 'new', household_id: H, category_id: 'c2', custom_species: 'Fern' } }]);
    remote.refuseIds.add('new');
    await drainTimes(5);
    await actions().deleteCategory('c2', 'c3');
    await drainTimes(2);
    expect(remote.rows.categories.has('c2')).toBe(true); // the delete waits behind the held plant
    remote.refuseIds.clear();
    await retryHeld();
    await drainOutbox(remote);
    expect(remote.rows.categories.has('c2')).toBe(false);
    expect(serverPlants()).toMatchObject({ new: 'c3', p1: 'c3', p2: 'c3' });
    expect(await allEntries()).toEqual([]);
  });

  it('deleting into a room this phone added whose own save is held waits for it (no attempts used, nothing held but the room)', async () => {
    await seed();
    const a = actions();
    remote.mode = 'offline';
    const porch = await a.addCategory('Porch', false);
    remote.mode = 'ok';
    remote.refuseIds.add(porch);
    await drainTimes(5);
    await a.deleteCategory('c2', porch);
    await drainTimes(3);
    expect((await heldEntries()).map((e) => e.rowId)).toEqual([porch]);
    expect(remote.calls.filter((c) => c.kind !== 'upsert')).toEqual([]); // nothing went ahead of the room
    expect(serverPlants()).toEqual({ p1: 'c2', p2: 'c2', p3: 'c3' });
    remote.refuseIds.clear();
    await retryHeld();
    expect(await drainOutbox(remote)).toEqual({ sent: 2, held: 0 });
    expect(serverPlants()).toEqual({ p1: porch, p2: porch, p3: 'c3' });
    expect(remote.rows.categories.has('c2')).toBe(false);
  });

  it('two phones of one household delete the same room offline, into different rooms: the first one wins, every plant survives', async () => {
    await seed();
    await actions().deleteCategory('c2', 'c3'); // phone A
    await drainOutbox(remote);
    // Phone B had the same garden (not pulled since) and deleted Kitchen into Living Room while offline.
    await forgetAll();
    await seed(DEFAULTS, undefined, { server: false });
    await actions().deleteCategory('c2', 'c1');
    expect(await drainOutbox(remote)).toEqual({ sent: 1, held: 0 });
    // Kitchen was already gone: B's delete changes nothing, and the plants stay where A put them.
    expect(serverPlants()).toEqual({ p1: 'c3', p2: 'c3', p3: 'c3' });
    await pullHousehold(remote, H);
    expect(Object.fromEntries((await localAll(H)).plants.map((p) => [p.id, p.categoryId]))).toEqual({ p1: 'c3', p2: 'c3', p3: 'c3' });
  });

  it('crossed deletes to the end (A: Kitchen into Bedroom, B offline: Bedroom into Kitchen): both phones end with every plant in a room that exists', async () => {
    const garden = [plant({ id: 'p1', categoryId: 'c2' }), plant({ id: 'p2', categoryId: 'c2' }), plant({ id: 'p3', categoryId: 'c3' })];
    await seed(DEFAULTS, garden);
    // Phone A, online.
    await actions().deleteCategory('c2', 'c3');
    await drainOutbox(remote);
    const phoneA = await localAll(H);

    // Phone B: the same garden, not pulled since; deletes Bedroom into Kitchen offline, then comes back online.
    await forgetAll();
    await seed(DEFAULTS, garden, { server: false });
    await actions().deleteCategory('c3', 'c2');
    await drainTimes(6); // as many sends as it takes (a refused change is held after 5)
    await pullHousehold(remote, H);
    const phoneB = await localAll(H);
    const rooms = (s: typeof phoneB) => s.categories.map((c) => c.id).sort();
    const where = (s: typeof phoneB) => Object.fromEntries(s.plants.map((p) => [p.id, p.categoryId]));
    // Kitchen was gone, so the server put Bedroom's plants in the first remaining room (Living Room).
    expect(await allEntries()).toEqual([]); // nothing held, nothing waiting
    expect(rooms(phoneB)).toEqual(['c1', 'c4']);
    expect(where(phoneB)).toEqual({ p1: 'c1', p2: 'c1', p3: 'c1' });
    expect(serverPlants()).toEqual({ p1: 'c1', p2: 'c1', p3: 'c1' });

    // Phone A pulls (its copy as it was after its own delete).
    await forgetAll();
    for (const c of phoneA.categories) await localPut('categories', c);
    for (const p of phoneA.plants) await localPut('plants', p);
    await pullHousehold(remote, H);
    const after = await localAll(H);
    expect(rooms(after)).toEqual(['c1', 'c4']);
    expect(where(after)).toEqual({ p1: 'c1', p2: 'c1', p3: 'c1' });
    for (const s of [phoneB, after]) for (const p of s.plants) expect(s.categories.some((c) => c.id === p.categoryId)).toBe(true);
  });

  it('when the chosen room is gone, a tie for the first remaining room is broken in code-point order, as the database does', async () => {
    // U+FF5E sorts before U+1F331 by code point, but after it by UTF-16 unit (the emoji starts with 0xD83C).
    await seed([cat('c1', '\u{1F331} Sun room', 0), cat('c5', '\uFF5E Nook', 0), cat('c2', 'Kitchen', 1), cat('c3', 'Bedroom', 2)],
      [plant({ id: 'p1', categoryId: 'c2' }), plant({ id: 'p2', categoryId: 'c2' })]);
    remote.rows.categories.delete('c3'); // another phone already deleted Bedroom
    await actions().deleteCategory('c2', 'c3');
    expect(await drainOutbox(remote)).toEqual({ sent: 1, held: 0 });
    expect(serverPlants()).toEqual({ p1: 'c5', p2: 'c5' });
  });

  it('the last room is never deleted on the server either: the phone gets it back, with its plants', async () => {
    // This phone still shows Kitchen and Living Room; another phone already deleted every room but Kitchen.
    await seed([cat('c1', 'Living Room', 0), cat('c2', 'Kitchen', 1)], [plant({ id: 'p1', categoryId: 'c2' })]);
    remote.rows.categories.delete('c1');
    await actions().deleteCategory('c2', 'c1');
    expect(await drainOutbox(remote)).toEqual({ sent: 1, held: 0 });
    expect(remote.rows.categories.has('c2')).toBe(true);
    await pullHousehold(remote, H);
    const local = await localAll(H);
    expect(local.categories.map((c) => c.id)).toEqual(['c2']);
    expect(local.plants.map((p) => p.categoryId)).toEqual(['c2']);
  });

  it('until it is sent, a pull keeps the room\'s plants where this phone moved them', async () => {
    await seed();
    remote.mode = 'offline';
    await actions().deleteCategory('c2', 'c3');
    await drainOutbox(remote);
    remote.mode = 'ok';
    await pullHousehold(remote, H); // the server still has Kitchen with p1 and p2
    expect(Object.fromEntries((await localAll(H)).plants.map((p) => [p.id, p.categoryId]))).toEqual({ p1: 'c3', p2: 'c3', p3: 'c3' });
    expect((await localAll(H)).categories.map((c) => c.id).sort()).toEqual(['c1', 'c3', 'c4']);
  });

  it('can\'t delete the last room, delete a room into itself, or move plants into a room that is not there', async () => {
    await seed([cat('only', 'Kitchen', 0)], [plant({ id: 'p1', categoryId: 'only' })]);
    await expect(actions().deleteCategory('only', 'c1')).rejects.toMatchObject({ kind: 'last' });
    await forgetAll();
    await seed();
    await expect(actions().deleteCategory('c2', 'c2')).rejects.toMatchObject({ kind: 'same' });
    await expect(actions().deleteCategory('c2', 'gone')).rejects.toMatchObject({ kind: 'missing' });
    await expect(actions().deleteCategory('gone', 'c1')).rejects.toMatchObject({ kind: 'missing' });
    expect(await allEntries()).toEqual([]);
    expect((await localAll(H)).categories).toHaveLength(4);
  });

  it('a room with no plants on this phone is deleted the same way: any plants only the server has go to the chosen room', async () => {
    await seed();
    remote.rows.plants.set('theirs', { id: 'theirs', household_id: H, category_id: 'c4', custom_species: 'Pothos' });
    await actions().deleteCategory('c4', 'c3');
    expect((await ops()).map((o) => o.kind)).toEqual(['delete_category']);
    await drainOutbox(remote);
    expect(remote.rows.categories.has('c4')).toBe(false);
    expect(serverPlants()).toMatchObject({ theirs: 'c3' });
  });
});

describe('reorderCategories', () => {
  it('reorderCategories writes positions 0..n-1', async () => {
    await seed([cat('c1', 'Living Room', 0), cat('c2', 'Kitchen', 1), cat('c3', 'Bedroom', 5), cat('c4', 'Office', 5)], []);
    await actions().reorderCategories(['c2', 'c1', 'c4', 'c3']);
    const local = (await localAll(H)).categories.sort((a, b) => a.position - b.position);
    expect(local.map((c) => [c.id, c.position])).toEqual([['c2', 0], ['c1', 1], ['c4', 2], ['c3', 3]]);
    // Only the position is sent (another phone's rename of the same room is kept), and only for rooms that moved.
    expect(await ops()).toEqual([
      { kind: 'update', table: 'categories', id: 'c2', householdId: H, patch: { position: 0 } },
      { kind: 'update', table: 'categories', id: 'c1', householdId: H, patch: { position: 1 } },
      { kind: 'update', table: 'categories', id: 'c4', householdId: H, patch: { position: 2 } },
      { kind: 'update', table: 'categories', id: 'c3', householdId: H, patch: { position: 3 } },
    ]);
    await drainOutbox(remote);
    expect([...remote.rows.categories.values()].sort((a, b) => (a.position as number) - (b.position as number)).map((c) => c.name))
      .toEqual(['Kitchen', 'Living Room', 'Office', 'Bedroom']);
  });

  it('a room missing from the new order (added on another phone meanwhile) keeps its place after the others; unknown ids are ignored', async () => {
    await seed(DEFAULTS, []);
    await actions().reorderCategories(['c3', 'c1', 'nope', 'c2']);
    const local = (await localAll(H)).categories.sort((a, b) => a.position - b.position);
    expect(local.map((c) => c.id)).toEqual(['c3', 'c1', 'c2', 'c4']);
    expect(local.map((c) => c.position)).toEqual([0, 1, 2, 3]);
  });
});

describe('addCategory and updateCategory', () => {
  it('adds a room at the end, trimmed, with a new id', async () => {
    await seed(DEFAULTS, []);
    const id = await actions().addCategory('  Porch  ', true);
    const added = (await localAll(H)).categories.find((c) => c.id === id)!;
    expect(added).toMatchObject({ name: 'Porch', isOutdoor: true, position: 4, householdId: H });
    expect(await ops()).toEqual([{ kind: 'upsert', table: 'categories', row: { id, household_id: H, name: 'Porch', is_outdoor: true, position: 4 } }]);
    await drainOutbox(remote);
    expect(remote.rows.categories.get(id)).toMatchObject({ name: 'Porch', is_outdoor: true });
  });

  it('renames and switches indoor/outdoor, sending only what changed', async () => {
    await seed(DEFAULTS, []);
    await actions().updateCategory('c2', { name: ' Cuisine ' });
    await actions().updateCategory('c2', { isOutdoor: true });
    expect((await localAll(H)).categories.find((c) => c.id === 'c2')).toMatchObject({ name: 'Cuisine', isOutdoor: true, position: 1 });
    expect(await ops()).toEqual([
      { kind: 'update', table: 'categories', id: 'c2', householdId: H, patch: { name: 'Cuisine' } },
      { kind: 'update', table: 'categories', id: 'c2', householdId: H, patch: { is_outdoor: true } },
    ]);
  });

  it('renaming or moving a room another member deleted meanwhile does not bring it back', async () => {
    await seed(DEFAULTS, []);
    remote.rows.categories.delete('c2');
    await actions().updateCategory('c2', { name: 'Cuisine' });
    await actions().reorderCategories(['c2', 'c1', 'c3', 'c4']);
    expect(await drainOutbox(remote)).toEqual({ sent: 3, held: 0 });
    expect(remote.rows.categories.has('c2')).toBe(false);
  });

  it('two phones rename the same room offline: the later send wins, and neither undoes a reorder', async () => {
    await seed(DEFAULTS, []);
    await actions().updateCategory('c2', { name: 'Cuisine' }); // phone A
    await drainOutbox(remote);
    remote.rows.categories.get('c2')!.position = 0; // someone else moved it to the top meanwhile
    await forgetAll();
    await seed(DEFAULTS, [], { server: false });
    await actions().updateCategory('c2', { name: 'Galley' }); // phone B, offline until now
    await drainOutbox(remote);
    expect(remote.rows.categories.get('c2')).toMatchObject({ name: 'Galley', position: 0 });
  });

  it('names: 1-40 characters after trimming, and no second room with the same name (any case)', async () => {
    await seed(DEFAULTS, []);
    const a = actions();
    await expect(a.addCategory('   ', false)).rejects.toMatchObject({ kind: 'empty' });
    await expect(a.addCategory('x'.repeat(41), false)).rejects.toMatchObject({ kind: 'long' });
    await expect(a.addCategory(' kitchen ', false)).rejects.toMatchObject({ kind: 'duplicate' });
    await expect(a.updateCategory('c1', { name: 'BEDROOM' })).rejects.toMatchObject({ kind: 'duplicate' });
    await expect(a.updateCategory('c1', { name: '' })).rejects.toMatchObject({ kind: 'empty' });
    await expect(a.updateCategory('gone', { name: 'Hall' })).rejects.toMatchObject({ kind: 'missing' });
    expect(await allEntries()).toEqual([]);
    // A room may change the case of its own name; 40 characters (an emoji counts as one, as in the database) is fine.
    await a.updateCategory('c2', { name: 'KITCHEN' });
    await a.addCategory(`${'x'.repeat(39)}🌿`, false);
    expect(categoryNameProblem('Hall', DEFAULTS)).toBeNull();
    expect(categoryNameProblem('living room', DEFAULTS, 'c1')).toBeNull();
    expect(categoryNameProblem('living room', DEFAULTS)).toBe('duplicate');
  });
});

describe('house order', () => {
  it('ties are broken by name in a fixed (code point) order, then id, the same on every phone whatever its language', () => {
    const list = [cat('b', 'kitchen', 1), cat('a', 'Kitchen', 1), cat('z', 'Zen', 1), cat('y', 'Éden', 1), cat('x', 'Attic', 0)];
    // Code points: 'K' (75) < 'Z' (90) < 'k' (107) < 'É' (201). localeCompare would put Éden after Attic and kitchen before Kitchen.
    expect([...list].sort(compareCategories).map((c) => c.name)).toEqual(['Attic', 'Kitchen', 'Zen', 'kitchen', 'Éden']);
    expect(compareCategories(cat('a', 'Same', 2), cat('b', 'Same', 2))).toBeLessThan(0);
    // Code points, not UTF-16 units: U+FF01 comes before U+1F33F (an emoji, stored as two units starting 0xD83C).
    expect(compareCategories(cat('a', '\uFF01', 2), cat('b', '🌿', 2))).toBeLessThan(0);
  });
});

describe('household switch and sign-out (the phone copy is wiped)', () => {
  it('a change that was being made when the phone copy was wiped is neither written nor queued', async () => {
    await seed(DEFAULTS, [plant({ id: 'p1', categoryId: 'c2' })]);
    const a = actions();
    for (const run of [() => a.updateCategory('c2', { name: 'Cuisine' }), () => a.deleteCategory('c2', 'c1'), () => a.addCategory('Porch', false), () => a.reorderCategories(['c2', 'c1'])]) {
      const pending = run();
      const wiped = forgetAll(); // the switch's wipe starts while the change is being made
      await expect(pending).rejects.toMatchObject({ name: 'CategoryError', kind: 'wiped' });
      await wiped;
      expect(await allEntries()).toEqual([]);
      expect(await localAll(H)).toMatchObject({ categories: [], plants: [] });
      await seed(DEFAULTS, [plant({ id: 'p1', categoryId: 'c2' })]);
    }
  });

  it('queued room changes name their household: the same ids in another household (brought along on a join) are untouched', async () => {
    await seed(DEFAULTS, []);
    await actions().updateCategory('c1', { name: 'Lounge' });
    await actions().deleteCategory('c4', 'c1');
    // Before these are sent, the person joins another household with "bring my plants": the rooms and a plant in c4
    // now belong to h2, under the same ids.
    remote.rows.categories.get('c1')!.household_id = 'h2';
    remote.rows.categories.get('c4')!.household_id = 'h2';
    remote.rows.plants.set('theirs', { id: 'theirs', household_id: 'h2', category_id: 'c4', custom_species: 'Fern' });
    remote.myHousehold = 'h2';
    expect(await drainOutbox(remote)).toEqual({ sent: 2, held: 0 });
    expect(remote.rows.categories.get('c1')).toMatchObject({ household_id: 'h2', name: 'Living Room' });
    expect(remote.rows.categories.get('c4')).toMatchObject({ household_id: 'h2' });
    expect(remote.rows.plants.get('theirs')).toMatchObject({ category_id: 'c4' });
  });

  it('without a household there is nothing to change', async () => {
    const none = createGardenActions(null, async () => undefined);
    await expect(none.addCategory('Porch', false)).rejects.toMatchObject({ kind: 'no_household' });
  });
});
