import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { blobGet, blobPut, forgetAll } from '../../src/lib/local/db';
import { allEntries, discardHeld, dropOpsFor, enqueue, heldEntries, retryHeld } from '../../src/lib/local/outbox';
import { drainOutbox } from '../../src/lib/local/sync';
import { FakeRemote } from './fakeRemote';

const ev = (id: string, plantId = 'p1', day = '2026-12-04') => ({
  id, household_id: 'h1', plant_id: plantId, kind: 'watered', occurred_on: day, created_by: 'u1',
});

let remote: FakeRemote;
beforeEach(async () => { await forgetAll(); remote = new FakeRemote(); });

describe('outbox drain', () => {
  it('drain sends in order and empties the outbox', async () => {
    await enqueue([
      { kind: 'upsert', table: 'plants', row: { id: 'p1', household_id: 'h1' } },
      { kind: 'upsert', table: 'care_events', row: ev('e1') },
      { kind: 'delete', table: 'care_events', id: 'e0' },
    ]);
    const out = await drainOutbox(remote);
    expect(out).toEqual({ sent: 3, held: 0 });
    expect(remote.calls.map((c) => `${c.kind}:${c.table}`)).toEqual(['upsert:plants', 'upsert:care_events', 'delete:care_events']);
    expect(await drainOutbox(remote)).toEqual({ sent: 0, held: 0 });
    expect(remote.calls).toHaveLength(3);
  });

  it('offline stops the drain without counting attempts', async () => {
    await enqueue([
      { kind: 'upsert', table: 'care_events', row: ev('e1') },
      { kind: 'upsert', table: 'care_events', row: ev('e2') },
    ]);
    remote.mode = 'offline';
    expect(await drainOutbox(remote)).toEqual({ sent: 0, held: 0 });
    expect(remote.calls).toHaveLength(1);
    remote.mode = 'refuse';
    await drainOutbox(remote); // would reveal attempts: 1 after 1st refusal
    for (let i = 0; i < 3; i++) await drainOutbox(remote);
    expect(await heldEntries()).toHaveLength(0); // only 4 refusals so far: offline attempt was not counted
    await drainOutbox(remote);
    expect((await heldEntries()).map((h) => h.rowId)).toEqual(['e1', 'e2']);
  });

  it('5 refusals hold the entry and later ops for that row wait behind it', async () => {
    await enqueue([{ kind: 'upsert', table: 'plants', row: { id: 'p1', household_id: 'h1' } }]);
    remote.mode = 'refuse';
    let last = { sent: 0, held: 0 };
    for (let i = 0; i < 4; i++) last = await drainOutbox(remote);
    expect(last.held).toBe(0);
    last = await drainOutbox(remote);
    expect(last.held).toBe(1);
    const held = await heldEntries();
    expect(held[0].attempts).toBe(5);
    // a later edit of the same plant, a watering of it, and an event of another plant are queued behind it
    await enqueue([
      { kind: 'upsert', table: 'plants', row: { id: 'p1', household_id: 'h1', notes: 'later' } },
      { kind: 'upsert', table: 'care_events', row: ev('e1', 'p2') },
      { kind: 'upsert', table: 'care_events', row: ev('e2', 'p1') },
    ]);
    remote.mode = 'ok';
    remote.calls = [];
    const out = await drainOutbox(remote);
    expect(out).toEqual({ sent: 1, held: 1 });
    // Only the other plant's event goes: p1's edit waits behind it, and so does p1's watering (KI-5: the database would
    // refuse it while p1 isn't there), without using its attempts.
    expect(remote.calls.map((c) => c.row?.id)).toEqual(['e1']);
    expect((await allEntries()).find((e) => e.rowId === 'e2')?.attempts).toBe(0);
  });

  it('retryHeld gives one more try; discardHeld removes only that entry', async () => {
    await enqueue([
      { kind: 'upsert', table: 'care_events', row: ev('e1') },
      { kind: 'upsert', table: 'care_events', row: ev('e2') },
    ]);
    remote.mode = 'refuse';
    for (let i = 0; i < 5; i++) await drainOutbox(remote);
    expect(await heldEntries()).toHaveLength(2);
    await retryHeld();
    remote.calls = [];
    expect(await drainOutbox(remote)).toEqual({ sent: 0, held: 2 }); // one more try each, refused again
    expect(remote.calls).toHaveLength(2);
    const [first, second] = await heldEntries();
    await discardHeld(first.id);
    expect((await heldEntries()).map((h) => h.id)).toEqual([second.id]);
    remote.mode = 'ok';
    await retryHeld();
    await drainOutbox(remote);
    expect([...remote.rows.care_events.keys()]).toEqual(['e2']);
  });

  it('a retried watering is not duplicated', async () => {
    const op = { kind: 'upsert' as const, table: 'care_events' as const, row: ev('e1') };
    await enqueue([op]);
    await drainOutbox(remote);
    await enqueue([op]);
    await drainOutbox(remote);
    expect(remote.rows.care_events.size).toBe(1);
  });

  it('never sends created_by on an upsert (ruling R8)', async () => {
    await enqueue([{ kind: 'upsert', table: 'plants', row: { id: 'p1', household_id: 'h1', created_by: 'someone-else', notes: 'x' } }]);
    await drainOutbox(remote);
    expect(remote.calls[0].row).toEqual({ id: 'p1', household_id: 'h1', notes: 'x' });
  });

  it('uploads the stored blob, and drops an upload whose blob is gone', async () => {
    await blobPut('p1/a.jpg', new Blob(['x']));
    await enqueue([{ kind: 'upload', path: 'p1/a.jpg' }, { kind: 'upload', path: 'p1/missing.jpg' }]);
    expect(await drainOutbox(remote)).toEqual({ sent: 2, held: 0 });
    expect([...remote.objects.keys()]).toEqual(['p1/a.jpg']);
  });
});

describe('dropOpsFor', () => {
  it('dropOpsFor removes the queued upload, row and blob of a deleted plant', async () => {
    await blobPut('p1/a.jpg', new Blob(['x']));
    await blobPut('p2/b.jpg', new Blob(['y']));
    await enqueue([
      { kind: 'upsert', table: 'plants', row: { id: 'p1', household_id: 'h1' } },
      { kind: 'upsert', table: 'plant_photos', row: { id: 'ph1', household_id: 'h1', plant_id: 'p1', path: 'p1/a.jpg' } },
      { kind: 'upload', path: 'p1/a.jpg' },
      { kind: 'upload', path: 'p2/b.jpg' },
      { kind: 'upsert', table: 'plants', row: { id: 'p2', household_id: 'h1' } },
    ]);
    await dropOpsFor(['p1', 'ph1'], ['p1/a.jpg']);
    await drainOutbox(remote);
    expect(remote.calls.map((c) => c.path ?? c.row?.id)).toEqual(['p2/b.jpg', 'p2']);
    expect(await blobGet('p1/a.jpg')).toBeUndefined();
    expect(await blobGet('p2/b.jpg')).toBeDefined();
  });
});
