import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { localAll, localPut, forgetAll, type Snapshot } from '../../src/lib/local/db';
import { enqueue } from '../../src/lib/local/outbox';
import { drainOutbox, pullHousehold } from '../../src/lib/local/sync';
import { nextCheck } from '../../src/lib/schedule';
import { ev, plant } from './factories';
import { FakeRemote } from './fakeRemote';

const empty = (over: Partial<Snapshot> = {}): Snapshot => ({ categories: [], plants: [], events: [], photos: [], members: [], ...over });
const cat = { id: 'c1', householdId: 'h1', name: 'Kitchen', isOutdoor: false, position: 0 };

let remote: FakeRemote;
beforeEach(async () => { await forgetAll(); remote = new FakeRemote(); });

describe('pullHousehold', () => {
  it('replaces the household copy and the member list, and leaves other households alone', async () => {
    await localPut('plants', plant({ id: 'old' }));
    await localPut('plants', plant({ id: 'other', householdId: 'h2' }));
    remote.snapshotData = empty({
      categories: [cat], plants: [plant({ id: 'p1' })],
      members: [{ userId: 'u1', displayName: 'Ana', role: 'owner', joinedAt: '2026-12-01T00:00:00Z' }],
    });
    await pullHousehold(remote, 'h1');
    const h1 = await localAll('h1');
    expect(h1.plants.map((p) => p.id)).toEqual(['p1']);
    expect(h1.members.map((m) => m.displayName)).toEqual(['Ana']);
    expect((await localAll('h2')).plants.map((p) => p.id)).toEqual(['other']);
  });

  it('pull keeps a locally changed plant that has an unsent update', async () => {
    await localPut('plants', plant({ id: 'p1', notes: 'local edit' }));
    await enqueue([{ kind: 'upsert', table: 'plants', row: { id: 'p1', notes: 'local edit' } }]);
    remote.snapshotData = empty({ plants: [plant({ id: 'p1', notes: 'server' }), plant({ id: 'p2' })] });
    await pullHousehold(remote, 'h1');
    const got = (await localAll('h1')).plants;
    expect(got.find((p) => p.id === 'p1')?.notes).toBe('local edit');
    expect(got.map((p) => p.id).sort()).toEqual(['p1', 'p2']);
  });

  it('pull does not bring back a row whose delete is still unsent', async () => {
    await enqueue([{ kind: 'delete', table: 'plants', id: 'p1' }]);
    remote.snapshotData = empty({ plants: [plant({ id: 'p1' })] });
    await pullHousehold(remote, 'h1');
    expect((await localAll('h1')).plants).toEqual([]);
  });

  it('two offline waterings from two phones are both kept and the later date decides nextCheck', async () => {
    const p = plant({ id: 'p1', waterEveryDays: 7, createdAt: '2026-11-01T10:00:00' });
    const mine = { ...ev('watered', '2026-12-02'), id: 'mine' };
    const theirs = { ...ev('watered', '2026-12-04'), id: 'theirs' };
    // phone B (the other phone) syncs first
    await remote.upsert('care_events', { id: 'theirs', household_id: 'h1', plant_id: 'p1', kind: 'watered', occurred_on: '2026-12-04' });
    // phone A was offline and comes back
    await localPut('care_events', mine);
    await enqueue([{ kind: 'upsert', table: 'care_events', row: { id: 'mine', household_id: 'h1', plant_id: 'p1', kind: 'watered', occurred_on: '2026-12-02' } }]);
    await drainOutbox(remote);
    remote.snapshotData = empty({ plants: [p], events: [mine, theirs] });
    expect(remote.rows.care_events.size).toBe(2);
    await pullHousehold(remote, 'h1');
    const local = await localAll('h1');
    expect(local.events.map((e) => e.id).sort()).toEqual(['mine', 'theirs']);
    expect(nextCheck(p, local.events)).toBe('2026-12-11');
  });
});
