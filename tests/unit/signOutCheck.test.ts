import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { countBeforeSignOut, staySignedIn, unsentBeforeSignOut } from '@/lib/signOutCheck';
import { forgetAll, wipeGeneration } from '@/lib/local/db';
import { WipedError, allEntries, commitChange, type LocalChange, type OutboxOp } from '@/lib/local/outbox';
import type { Category } from '@/lib/types';

describe('unsentBeforeSignOut', () => {
  it('returns the count when it can be counted', async () => {
    expect(await unsentBeforeSignOut(async () => 0)).toBe(0);
    expect(await unsentBeforeSignOut(async () => 3)).toBe(3);
  });
  it("returns 'unknown' when counting throws, so the person is asked rather than wiped", async () => {
    expect(await unsentBeforeSignOut(async () => { throw new Error('no store'); })).toBe('unknown');
  });
});

describe('changes made while sign-out is counting (KI-21)', () => {
  const room: Category = { id: 'c9', householdId: 'h1', name: 'Porch', isOutdoor: false, position: 9 };
  const change: LocalChange = { put: [{ table: 'categories', row: room }] };
  const op: OutboxOp = { kind: 'upsert', table: 'categories', row: { id: 'c9', household_id: 'h1', name: 'Porch', is_outdoor: false, position: 9 } };
  const settle = (p: Promise<void>) => p.then(() => 'saved', (e: unknown) => e);

  it('from the count until the wipe, no change can be saved, so none is wiped without being counted', async () => {
    await forgetAll();
    const before = wipeGeneration(); // a change the person started before tapping Sign out
    const attempts: Promise<unknown>[] = [];
    const n = await countBeforeSignOut(async () => undefined, async () => {
      // The person saves at the moment the count is taken: refused, whichever generation it read.
      attempts.push(settle(commitChange(change, [op], before)), settle(commitChange(change, [op], wipeGeneration())));
      return (await allEntries()).length;
    });
    expect(n).toBe(0);
    for (const a of attempts) expect(await a).toBeInstanceOf(WipedError);
    expect(await allEntries()).toEqual([]);
    // Signing out wipes the phone copy, and changes are saved again afterwards (for whoever signs in next).
    await forgetAll();
    await commitChange(change, [op], wipeGeneration());
    expect(await allEntries()).toHaveLength(1);
    await forgetAll();
  });

  it('choosing to stay signed in (unsent changes) lets changes be saved again, and keeps what was there', async () => {
    await forgetAll();
    await commitChange(change, [op], wipeGeneration());
    const n = await countBeforeSignOut(async () => undefined, async () => (await allEntries()).length);
    expect(n).toBe(1);
    expect(await settle(commitChange(change, [op], wipeGeneration()))).toBeInstanceOf(WipedError); // the question is open
    staySignedIn();
    await commitChange(change, [op], wipeGeneration());
    expect(await allEntries()).toHaveLength(2);
    await forgetAll();
  });

  it('sends first, then stops writes, then counts; a count that fails is "unknown" (the person is asked)', async () => {
    await forgetAll();
    const log: string[] = [];
    const n = await countBeforeSignOut(async () => { log.push(`send (open: ${await saves()})`); }, async () => { log.push(`count (open: ${await saves()})`); throw new Error('x'); });
    expect(log).toEqual(['send (open: true)', 'count (open: false)']);
    expect(n).toBe('unknown');
    staySignedIn();
    await forgetAll();
  });
  const saves = async () => (await settle(commitChange({}, [], wipeGeneration()))) === 'saved';
});
