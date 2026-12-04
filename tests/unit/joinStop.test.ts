import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { copy } from '../../src/copy';
import { PlantError, createGardenActions } from '../../src/lib/gardenActions';
import { stopWritesAround } from '../../src/lib/householdSwitch';
import { forgetAll, localPut, resumeWrites, stopWrites, wipeGeneration, writesOpen } from '../../src/lib/local/db';
import { allEntries } from '../../src/lib/local/outbox';
import type { Category } from '../../src/lib/types';

// KI-24: joining (or leaving) a household stops writes before the server call, not only once the switch starts, so a
// change saved while the call is on its way is refused in plain words instead of being wiped with the old garden.

const H = 'h-old';
const writes = { stop: stopWrites, resume: resumeWrites, generation: wipeGeneration };
const room: Category = { id: 'c1', householdId: H, name: 'Kitchen', isOutdoor: false, position: 0 };
const actions = () => createGardenActions(H, async () => undefined, { userId: 'u1' });
const plant = () => ({ speciesId: 'epipremnum-aureum', customSpecies: null, categoryId: 'c1' });
const nothingQueued = async () => (await allEntries()).length === 0;

/** A server call that waits until the test answers it. */
function held<T>() {
  let answer!: (v: T) => void;
  const promise = new Promise<T>((r) => { answer = r; });
  return { promise, answer };
}

beforeEach(async () => {
  await forgetAll();
  await localPut('categories', room);
});

describe('stopWritesAround (joining or leaving a household)', () => {
  it('a plant saved while the join call is on its way is refused with the plain message, and nothing is written', async () => {
    const call = held<{ ok: false }>();
    const tried = held<unknown>();
    const joining = stopWritesAround(writes, nothingQueued, async () => {
      // The person saves a plant while the join call is on its way.
      tried.answer(await actions().addPlant(plant()).then(() => null, (e: unknown) => e));
      return { value: await call.promise, switched: false };
    });
    const refusal = await tried.promise;
    expect(refusal).toBeInstanceOf(PlantError);
    expect((refusal as PlantError).kind).toBe('wiped');
    expect(copy.add.errors[(refusal as PlantError).kind]).toBe(copy.add.errors.wiped);
    expect(await allEntries()).toEqual([]);
    call.answer({ ok: false });
    expect(await joining).toEqual({ unsent: false, value: { ok: false } });
    // The join failed: changes are saved again, and the same plant can be added (the form was kept as typed).
    expect(writesOpen()).toBe(true);
    await actions().addPlant(plant());
    expect(await allEntries()).toHaveLength(1);
  });

  it('a join that throws (no answer) reopens writes too', async () => {
    await expect(stopWritesAround(writes, nothingQueued, async () => { throw new Error('network'); })).rejects.toThrow('network');
    expect(writesOpen()).toBe(true);
  });

  it('a join that switched leaves writes stopped for the switch, whose wipe reopens them', async () => {
    expect(await stopWritesAround(writes, nothingQueued, async () => ({ value: 'h-new', switched: true }))).toEqual({ unsent: false, value: 'h-new' });
    expect(writesOpen()).toBe(false);
    await expect(actions().addPlant(plant())).rejects.toMatchObject({ kind: 'wiped' });
    await forgetAll();
    expect(writesOpen()).toBe(true);
  });

  it('a sign-out that stopped writes while the join call was on its way keeps them stopped when the join fails (KI-21)', async () => {
    const out = await stopWritesAround(writes, nothingQueued, async () => {
      stopWrites(); // sign-out's own stop, before it counts the unsent changes
      return { value: 'failed', switched: false };
    });
    expect(out).toEqual({ unsent: false, value: 'failed' });
    expect(writesOpen()).toBe(false);
    resumeWrites(); // as Stay does
  });

  it('a change saved before the stop is never wiped uncounted: the join does not start, and the change stays queued', async () => {
    await actions().addPlant(plant()); // saved after the send-and-check, before the stop
    let called = false;
    const out = await stopWritesAround(writes, nothingQueued, async () => { called = true; return { value: null, switched: true }; });
    expect(out).toEqual({ unsent: true });
    expect(called).toBe(false);
    expect(await allEntries()).toHaveLength(1);
    expect(writesOpen()).toBe(true);
  });
});
