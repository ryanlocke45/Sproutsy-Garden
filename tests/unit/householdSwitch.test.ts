import { describe, expect, it } from 'vitest';
import { createSwitcher, type SwitchDeps } from '../../src/lib/householdSwitch';

type Shown = { id: string | null; loaded: boolean; failed: boolean };
const tick = (ms = 5) => new Promise<void>((r) => setTimeout(r, ms));

function fakes(over: Partial<SwitchDeps> = {}) {
  const log: string[] = [];
  const shown: Shown[] = [];
  const deps: SwitchDeps = {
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
    expect(f.log).toEqual(['stop', 'count', 'remember new', 'wipe', 'claim']);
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
