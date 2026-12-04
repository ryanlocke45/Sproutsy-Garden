import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { forgetAll, localAll, localPut, type Snapshot } from '../../src/lib/local/db';
import { dropOpsFor, enqueue, allEntries } from '../../src/lib/local/outbox';
import { drainOutbox, pullHousehold, type Remote, type RemoteResult } from '../../src/lib/local/sync';
import { fetchAllPages } from '../../src/lib/local/paging';
import { classifyStorage } from '../../src/lib/local/classify';
import { plant } from './factories';
import { FakeRemote } from './fakeRemote';

const ev = (id: string) => ({ id, household_id: 'h1', plant_id: 'p1', kind: 'watered', occurred_on: '2026-12-04' });
const empty = (over: Partial<Snapshot> = {}): Snapshot => ({ categories: [], plants: [], events: [], photos: [], members: [], ...over });

/** A remote whose upserts wait until released, so a test can act while a send is in flight. */
class SlowRemote extends FakeRemote {
  gates: Array<() => void> = [];
  nextResult: RemoteResult = { ok: true };
  async upsert(table: string, row: object) {
    this.calls.push({ kind: 'upsert', table, row: row as Record<string, unknown> });
    await new Promise<void>((r) => this.gates.push(r));
    return this.nextResult;
  }
  release() { this.gates.shift()?.(); }
}
const tick = () => new Promise((r) => setTimeout(r, 5));

beforeEach(async () => { await forgetAll(); });

describe('drain safety', () => {
  it('dropOpsFor during a slow send: the dropped op is never sent and never comes back', async () => {
    const remote = new SlowRemote();
    await enqueue([
      { kind: 'upsert', table: 'care_events', row: ev('e1') },
      { kind: 'upsert', table: 'plants', row: { id: 'p9', household_id: 'h1' } },
    ]);
    const drain = drainOutbox(remote);
    await tick();
    await dropOpsFor(['p9'], []);
    remote.release();
    await tick();
    remote.release();
    await drain;
    expect(remote.calls.map((c) => c.row?.id)).toEqual(['e1']);
    expect(await allEntries()).toEqual([]);
  });

  it('a refusal arriving after forgetAll writes nothing back', async () => {
    const remote = new SlowRemote();
    remote.nextResult = { ok: false, offline: false };
    await enqueue([{ kind: 'upsert', table: 'care_events', row: ev('e1') }]);
    const drain = drainOutbox(remote);
    await tick();
    await forgetAll();
    remote.release();
    await drain;
    expect(await allEntries()).toEqual([]);
  });

  it('a pull finishing after forgetAll leaves the local store empty', async () => {
    let finish!: (s: Snapshot) => void;
    const remote = new FakeRemote();
    remote.snapshot = () => new Promise<Snapshot>((r) => { finish = r; });
    await localPut('plants', plant({ id: 'p1' }));
    const pull = pullHousehold(remote, 'h1');
    await tick();
    await forgetAll();
    finish(empty({ plants: [plant({ id: 'p2' })] }));
    await pull;
    expect((await localAll('h1')).plants).toEqual([]);
  });

  it('two concurrent drainOutbox calls send each entry once', async () => {
    const remote = new FakeRemote();
    await enqueue([{ kind: 'upsert', table: 'care_events', row: ev('e1') }, { kind: 'upsert', table: 'care_events', row: ev('e2') }]);
    const [a, b] = await Promise.all([drainOutbox(remote), drainOutbox(remote)]);
    expect(remote.calls).toHaveLength(2);
    expect(a.sent + b.sent).toBe(2);
  });
});

describe('snapshot paging', () => {
  const pageOf = (total: number, failAt = -1) => async (from: number, to: number) => {
    if (from === failAt) return { data: null, error: { message: 'boom' } };
    const data = Array.from({ length: Math.max(0, Math.min(to + 1, total) - from) }, (_, i) => ({ id: from + i }));
    return { data, error: null };
  };

  it('snapshot paging collects 2,500 rows across pages', async () => {
    const rows = await fetchAllPages(pageOf(2500));
    expect(rows).toHaveLength(2500);
    expect(new Set(rows.map((r) => (r as { id: number }).id)).size).toBe(2500);
  });

  it('collects exactly one full page, and an empty table', async () => {
    expect(await fetchAllPages(pageOf(1000))).toHaveLength(1000);
    expect(await fetchAllPages(pageOf(0))).toEqual([]);
  });

  it('an error on a later page fails the pull and keeps the local copy', async () => {
    await localPut('plants', plant({ id: 'keep' }));
    const remote = new FakeRemote();
    remote.snapshot = async () => ({ ...empty(), events: (await fetchAllPages(pageOf(2500, 1000))) as never });
    await expect(pullHousehold(remote as Remote, 'h1')).rejects.toThrow();
    expect((await localAll('h1')).plants.map((p) => p.id)).toEqual(['keep']);
  });
});

describe('storage result classification', () => {
  it('upload "already exists" counts as sent', () => {
    expect(classifyStorage({ message: 'The resource already exists', statusCode: '409' }, true)).toEqual({ ok: true });
    expect(classifyStorage({ message: 'Duplicate', status: 409 }, true)).toEqual({ ok: true });
    expect(classifyStorage({ message: 'x', statusCode: '409' }, false)).toEqual({ ok: false, offline: false });
  });
  it('other errors are refusals, network errors are offline, no error is ok', () => {
    expect(classifyStorage(null, true)).toEqual({ ok: true });
    expect(classifyStorage({ message: 'new row violates row-level security policy', statusCode: '403' }, true)).toEqual({ ok: false, offline: false });
    expect(classifyStorage({ message: 'TypeError: Failed to fetch' }, true)).toEqual({ ok: false, offline: true });
  });
});
