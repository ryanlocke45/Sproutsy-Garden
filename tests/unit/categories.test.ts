import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { forgetAll, localAll, localPut } from '../../src/lib/local/db';
import { allEntries, discardHeld, enqueue, heldEntries, retryHeld, type OutboxOp } from '../../src/lib/local/outbox';
import { drainOutbox } from '../../src/lib/local/sync';
import { CategoryError, categoryNameProblem, createGardenActions } from '../../src/lib/garden';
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
  it('deleteCategory moves its plants to the chosen category and enqueues plant upserts before the category delete', async () => {
    await seed();
    await actions().deleteCategory('c2', 'c3');

    const local = await localAll(H);
    expect(local.categories.map((c) => c.id).sort()).toEqual(['c1', 'c3', 'c4']);
    expect(Object.fromEntries(local.plants.map((p) => [p.id, p.categoryId]))).toEqual({ p1: 'c3', p2: 'c3', p3: 'c3' });

    const queued = await ops();
    const kinds = queued.map((o) => (o.kind === 'update' || o.kind === 'delete' ? `${o.kind}:${o.table}:${o.id}` : o.kind));
    // The plant saves are `update` ops (only category_id): a full-row upsert would undo another member's unpulled edit
    // of the same plant and bring back one they deleted, and Postgres refuses a partial-row upsert (NOT NULL / CHECK).
    expect(kinds).toEqual(['update:plants:p1', 'update:plants:p2', 'move_plants', 'delete:categories:c2']);
    expect(queued[0]).toEqual({ kind: 'update', table: 'plants', id: 'p1', householdId: H, patch: { category_id: 'c3' } });
    expect(queued[2]).toEqual({ kind: 'move_plants', householdId: H, from: 'c2', to: 'c3', after: ['p1', 'p2'] });
    expect(queued[3]).toEqual({ kind: 'delete', table: 'categories', id: 'c2', householdId: H });
    expect(drains).toBe(1);

    // The server refuses to delete a category that still has plants (foreign key): in this order it never has to.
    expect(await drainOutbox(remote)).toEqual({ sent: 4, held: 0 });
    expect(remote.rows.categories.has('c2')).toBe(false);
    expect(serverPlants()).toEqual({ p1: 'c3', p2: 'c3', p3: 'c3' });
  });

  it('a plant only on the server (another member added it, not pulled yet) is moved too, and the delete goes through', async () => {
    await seed();
    remote.rows.plants.set('theirs', { id: 'theirs', household_id: H, category_id: 'c2', custom_species: 'Pothos' });
    await actions().deleteCategory('c2', 'c1');
    expect(await drainOutbox(remote)).toEqual({ sent: 4, held: 0 });
    expect(remote.rows.categories.has('c2')).toBe(false);
    expect(serverPlants()).toEqual({ p1: 'c1', p2: 'c1', p3: 'c3', theirs: 'c1' });
  });

  it('a held plant move stops the category delete from running ahead (never refused for ever); discard lets it finish, nothing lost', async () => {
    await seed();
    await actions().deleteCategory('c2', 'c3');
    remote.refuseIds.add('p1');
    await drainTimes(5);
    expect((await heldEntries()).map((e) => e.rowId)).toEqual(['p1']);
    // p2 was sent; the move and the delete were never tried, so they have no attempts and are not held.
    expect(remote.calls.filter((c) => c.kind === 'move_plants' || c.kind === 'delete')).toEqual([]);
    const waiting = (await allEntries()).filter((e) => e.op.kind === 'move_plants' || e.op.kind === 'delete');
    expect(waiting.map((e) => [e.op.kind, e.attempts, e.held])).toEqual([['move_plants', 0, false], ['delete', 0, false]]);
    expect(remote.rows.categories.has('c2')).toBe(true);
    expect(serverPlants()).toEqual({ p1: 'c2', p2: 'c3', p3: 'c3' });

    // The person discards the held change: the move on the server still takes p1 along.
    await discardHeld((await heldEntries())[0].id);
    expect(await drainOutbox(remote)).toEqual({ sent: 2, held: 0 });
    expect(remote.rows.categories.has('c2')).toBe(false);
    expect(serverPlants()).toEqual({ p1: 'c3', p2: 'c3', p3: 'c3' });
  });

  it('a held plant move, tried again once the server accepts it, goes first and the delete follows', async () => {
    await seed();
    await actions().deleteCategory('c2', 'c3');
    remote.refuseIds.add('p1');
    await drainTimes(5);
    remote.refuseIds.clear();
    await retryHeld();
    remote.calls = [];
    expect(await drainOutbox(remote)).toEqual({ sent: 3, held: 0 });
    expect(remote.calls.map((c) => c.kind)).toEqual(['update', 'move_plants', 'delete']);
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

  it('two phones of one household delete the same room offline, into different rooms: every plant survives', async () => {
    await seed();
    await actions().deleteCategory('c2', 'c3'); // phone A
    await drainOutbox(remote);
    // Phone B had the same garden (not pulled since) and deleted Kitchen into Living Room while offline.
    await forgetAll();
    await seed(DEFAULTS, [plant({ id: 'p1', categoryId: 'c2' }), plant({ id: 'p2', categoryId: 'c2' }), plant({ id: 'p3', categoryId: 'c3' })], { server: false });
    await actions().deleteCategory('c2', 'c1');
    expect(await drainOutbox(remote)).toEqual({ sent: 4, held: 0 });
    expect(serverPlants()).toEqual({ p1: 'c1', p2: 'c1', p3: 'c3' });
    expect(remote.rows.categories.has('c2')).toBe(false);
  });

  it('two phones delete each other\'s target room offline: the second phone\'s changes are held, never applied wrongly, nothing lost', async () => {
    await seed();
    await actions().deleteCategory('c2', 'c3'); // phone A: Kitchen into Bedroom
    await drainOutbox(remote);
    await forgetAll();
    await seed(undefined, undefined, { server: false }); // phone B, not pulled since: Bedroom into Kitchen
    await actions().deleteCategory('c3', 'c2');
    await drainTimes(5);
    expect((await heldEntries()).map((e) => e.op.kind)).toEqual(['update']); // the plant move into a room that is gone
    expect(remote.rows.categories.has('c3')).toBe(true); // Bedroom is not deleted under its plants
    expect(serverPlants()).toEqual({ p1: 'c3', p2: 'c3', p3: 'c3' });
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

  it('a room with no plants is deleted with nothing to move', async () => {
    await seed();
    await actions().deleteCategory('c4', 'c1');
    expect((await ops()).map((o) => o.kind)).toEqual(['move_plants', 'delete']);
    await drainOutbox(remote);
    expect(remote.rows.categories.has('c4')).toBe(false);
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

describe('household switch and sign-out (the phone copy is wiped)', () => {
  it('a change that was being made when the phone copy was wiped is neither written nor queued', async () => {
    await seed(DEFAULTS, [plant({ id: 'p1', categoryId: 'c2' })]);
    const a = actions();
    for (const run of [() => a.updateCategory('c2', { name: 'Cuisine' }), () => a.deleteCategory('c2', 'c1'), () => a.addCategory('Porch', false), () => a.reorderCategories(['c2', 'c1'])]) {
      const pending = run();
      const wiped = forgetAll(); // the switch's wipe starts while the change is being made
      await expect(pending).rejects.toBeInstanceOf(CategoryError);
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
    expect(await drainOutbox(remote)).toEqual({ sent: 3, held: 0 });
    expect(remote.rows.categories.get('c1')).toMatchObject({ household_id: 'h2', name: 'Living Room' });
    expect(remote.rows.categories.get('c4')).toMatchObject({ household_id: 'h2' });
    expect(remote.rows.plants.get('theirs')).toMatchObject({ category_id: 'c4' });
  });

  it('without a household there is nothing to change', async () => {
    const none = createGardenActions(null, async () => undefined);
    await expect(none.addCategory('Porch', false)).rejects.toMatchObject({ kind: 'no_household' });
  });
});
