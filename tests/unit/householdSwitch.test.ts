import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { createSwitcher, type SwitchDeps } from '../../src/lib/householdSwitch';
import { forgetAll, resumeWrites, stopWrites, wipeGeneration } from '../../src/lib/local/db';
import { WipedError, allEntries, commitChange, type LocalChange, type OutboxOp } from '../../src/lib/local/outbox';
import type { Category } from '../../src/lib/types';

type Shown = { id: string | null; loaded: boolean; failed: boolean };
const tick = (ms = 5) => new Promise<void>((r) => setTimeout(r, ms));

function fakes(over: Partial<SwitchDeps> = {}) {
  const log: string[] = [];
  const shown: Shown[] = [];
  const deps: SwitchDeps = {
    stopWrites: () => { log.push('stopWrites'); },
    resumeWrites: () => { log.push('resumeWrites'); },
    stopSync: async () => { log.push('stop'); await tick(); },
    countUnsent: async () => { log.push('count'); return 0; },
    remember: (id) => { log.push(`remember ${id}`); },
    wipe: async () => { log.push('wipe'); await tick(); },
    claim: async () => { log.push('claim'); },
    show: (s) => { shown.push(s); },
    ...over,
  };
  return { deps, log, shown };
}

describe('switching household', () => {
  it('counts what is unsent and remembers the new id before anything is wiped, and reports the count', async () => {
    const s = createSwitcher(); s.setCurrent('old');
    const f = fakes({ countUnsent: async () => { f.log.push('count'); return 3; } });
    const r = await s.switchTo('new', f.deps);
    expect(r).toEqual({ status: 'switched', lost: 3 });
    expect(f.log).toEqual(['stopWrites', 'stop', 'count', 'remember new', 'wipe', 'claim']);
    expect(f.shown[0]).toEqual({ id: null, loaded: false, failed: false }); // the old garden is gone from the screen at once
    expect(f.shown.at(-1)).toEqual({ id: 'new', loaded: true, failed: false });
    expect(s.target()).toBe('new');
  });

  it('two triggers for the same household back to back wipe once and show the new household', async () => {
    const s = createSwitcher(); s.setCurrent('old');
    const f = fakes();
    const [a, b] = await Promise.all([s.switchTo('new', f.deps), s.switchTo('new', f.deps)]);
    expect([a.status, b.status].sort()).toEqual(['same', 'switched']);
    expect(f.log.filter((l) => l === 'wipe')).toHaveLength(1);
    expect(f.shown.at(-1)).toEqual({ id: 'new', loaded: true, failed: false });
  });

  it('a trigger for the household already shown does nothing', async () => {
    const s = createSwitcher(); s.setCurrent('h');
    const f = fakes();
    expect((await s.switchTo('h', f.deps)).status).toBe('same');
    expect(f.log).toEqual([]);
  });

  it('a second switch to another household supersedes the first, which never wipes or shows its household', async () => {
    const s = createSwitcher(); s.setCurrent('old');
    const f = fakes();
    const first = s.switchTo('one', f.deps);
    await tick(1);
    const second = s.switchTo('two', f.deps);
    expect((await first).status).toBe('superseded');
    expect((await second).status).toBe('switched');
    expect(f.log.filter((l) => l === 'wipe')).toHaveLength(1);
    expect(f.shown.filter((x) => x.id)).toEqual([{ id: 'two', loaded: true, failed: false }]);
  });

  it('a count that fails is reported as unknown, and the switch still happens', async () => {
    const s = createSwitcher();
    const f = fakes({ countUnsent: async () => { throw new Error('x'); } });
    expect(await s.switchTo('new', f.deps)).toEqual({ status: 'switched', lost: 'unknown' });
  });

  it('a wipe that fails ends in a failed state that is not loading for ever, and can be tried again', async () => {
    const s = createSwitcher(); s.setCurrent('old');
    const f = fakes({ wipe: async () => { throw new Error('idb'); } });
    expect((await s.switchTo('new', f.deps)).status).toBe('failed');
    expect(f.shown.at(-1)).toEqual({ id: null, loaded: true, failed: true });
    expect(s.isSwitching()).toBe(false);
    const again = fakes();
    expect((await s.switchTo('new', again.deps)).status).toBe('switched');
  });

  it('signing out during a switch ends it without showing a household', async () => {
    const s = createSwitcher(); s.setCurrent('old');
    const f = fakes();
    const p = s.switchTo('new', f.deps);
    await tick(1);
    s.cancel();
    expect((await p).status).toBe('superseded');
    expect(f.shown.filter((x) => x.id)).toEqual([]);
    expect(s.isSwitching()).toBe(false);
  });
});

describe('changes made while a switch is under way (KI-21)', () => {
  const room: Category = { id: 'c9', householdId: 'old', name: 'Porch', isOutdoor: false, position: 9 };
  const change: LocalChange = { put: [{ table: 'categories', row: room }] };
  const op: OutboxOp = { kind: 'upsert', table: 'categories', row: { id: 'c9', household_id: 'old', name: 'Porch', is_outdoor: false, position: 9 } };

  it('from the start of a switch until its wipe, no change can be saved, so none is wiped without being counted', async () => {
    await forgetAll();
    const before = wipeGeneration(); // a change the person started before the switch
    const attempts: Promise<unknown>[] = [];
    const settle = (p: Promise<void>) => p.then(() => 'saved', (e: unknown) => e);
    const s = createSwitcher(); s.setCurrent('old');
    const f = fakes({
      stopWrites,
      countUnsent: async () => {
        // The person saves at the moment the count is taken: refused, whichever generation it read.
        attempts.push(settle(commitChange(change, [op], before)), settle(commitChange(change, [op], wipeGeneration())));
        return (await allEntries()).length;
      },
      wipe: forgetAll,
    });
    expect(await s.switchTo('new', f.deps)).toEqual({ status: 'switched', lost: 0 });
    for (const a of attempts) expect(await a).toBeInstanceOf(WipedError);
    expect(await allEntries()).toEqual([]);
    // After the wipe, the new household's changes are saved again.
    await commitChange(change, [op], wipeGeneration());
    expect(await allEntries()).toHaveLength(1);
    await forgetAll();
  });
});

describe('a switch whose wipe fails', () => {
  it('lets changes be saved again (the old garden is still on the phone), and a retry stops them again', async () => {
    await forgetAll();
    const room: Category = { id: 'c8', householdId: 'old', name: 'Hall', isOutdoor: false, position: 8 };
    const save = () => commitChange({ put: [{ table: 'categories', row: room }] }, [], wipeGeneration()).then(() => 'saved', (e: unknown) => e);
    const s = createSwitcher(); s.setCurrent('old');
    const failing = fakes({ stopWrites, resumeWrites, wipe: async () => { throw new Error('idb'); } });
    expect((await s.switchTo('new', failing.deps)).status).toBe('failed');
    expect(await save()).toBe('saved');
    const retry = fakes({ stopWrites, resumeWrites, countUnsent: async () => { retry.log.push(`count: ${await save() === 'saved' ? 'open' : 'stopped'}`); return 0; }, wipe: forgetAll });
    expect((await s.switchTo('new', retry.deps)).status).toBe('switched');
    expect(retry.log).toContain('count: stopped');
    await forgetAll();
  });

  it('superseded by a newer switch, it never reopens the newer one\'s stop', async () => {
    await forgetAll();
    const s = createSwitcher(); s.setCurrent('old');
    let release: () => void = () => undefined;
    const first = s.switchTo('one', fakes({ stopWrites, resumeWrites, stopSync: () => new Promise<void>((r) => { release = r; }) }).deps);
    await tick(1);
    let stoppedDuringSecond = false;
    const second = s.switchTo('two', fakes({
      stopWrites, resumeWrites,
      countUnsent: async () => { release(); await first; stoppedDuringSecond = (await commitChange({}, [], wipeGeneration()).then(() => false, () => true)); return 0; },
      wipe: forgetAll,
    }).deps);
    expect((await first).status).toBe('superseded');
    expect((await second).status).toBe('switched');
    expect(stoppedDuringSecond).toBe(true);
    await forgetAll();
  });
});

describe('an answer to "which household am I in?" that arrives late', () => {
  const answer = (id: string | null, wait = 5) => async () => { await tick(wait); return id; };
  const run = async (s: ReturnType<typeof createSwitcher>, fetchId: () => Promise<string | null>) => {
    const started: string[] = [];
    await s.acceptAnswer(fetchId, (id) => { started.push(id); });
    return started;
  };

  it('starts a switch only when it names another household than the one shown', async () => {
    const s = createSwitcher(); s.setCurrent('h');
    expect(await run(s, answer('other'))).toEqual(['other']);
    expect(await run(s, answer('h'))).toEqual([]);
    expect(await run(s, answer(null))).toEqual([]);
  });

  it('is ignored when the person signed out while it was on its way', async () => {
    const s = createSwitcher(); s.setCurrent('h');
    const p = run(s, answer('other', 20));
    await tick(1);
    s.cancel();
    expect(await p).toEqual([]);
  });

  it('is ignored when nobody is signed in or shown (no household to compare with)', async () => {
    expect(await run(createSwitcher(), answer('other'))).toEqual([]);
  });

  it('is ignored when a switch started meanwhile (a join) or is still running', async () => {
    const s = createSwitcher(); s.setCurrent('old');
    const p = run(s, answer('old-answer', 20));
    await tick(1);
    void s.switchTo('joined', fakes().deps);
    expect(await p).toEqual([]);
    const running = s.switchTo('x', fakes({ stopSync: async () => tick(30) }).deps);
    expect(await run(s, answer('y'))).toEqual([]);
    await running;
  });

  it('starts the switch in the same step as the check: nothing can cancel in between', async () => {
    const s = createSwitcher(); s.setCurrent('h');
    let stateAtStart = '';
    await s.acceptAnswer(answer('other'), () => { stateAtStart = `${s.epoch()}:${s.isSwitching()}`; void s.switchTo('other', fakes().deps); });
    // the start callback ran with no gap after the check, so it saw the epoch the check saw and began the switch itself
    expect(stateAtStart).toBe('0:false');
    expect(s.isSwitching()).toBe(true);
  });
});

describe('a different person signing in', () => {
  it('ends a switch that was made for the person before, so it never claims the phone copy for them', async () => {
    const s = createSwitcher();
    s.bindUser('a'); s.setCurrent('old');
    const f = fakes();
    const p = s.switchTo('new', f.deps);
    await tick(1);
    s.bindUser('b'); // a direct switch of account
    expect((await p).status).toBe('superseded');
    expect(f.log).not.toContain('claim');
    expect(s.isSwitching()).toBe(false);
    expect(s.target()).toBeNull();
  });

  it('the same person again changes nothing', async () => {
    const s = createSwitcher();
    s.bindUser('a'); s.setCurrent('h');
    s.bindUser('a');
    expect(s.target()).toBe('h');
  });
});
