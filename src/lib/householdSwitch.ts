export type SwitchDeps = {
  /** Refuses every change to the phone copy from now until the wipe, so none is saved after the count and lost uncounted. */
  stopWrites(): void;
  /** Lets changes be saved again: the switch failed before its wipe was done, so the phone copy is still the old one. */
  resumeWrites(): void;
  /** Stops syncing the old household (waits for a run in progress, but never for long). */
  stopSync(): Promise<void>;
  /** How many changes are still unsent or held on this phone. */
  countUnsent(): Promise<number>;
  /** Remembers the new household id for the next time the app opens offline. */
  remember(id: string): void;
  /** Wipes the phone copy. */
  wipe(): Promise<void>;
  /** Marks the (now empty) phone copy as this person's again. */
  claim(): Promise<void>;
  /** What the app shows: no household while switching, the new one when done, or a failure. */
  show(state: { id: string | null; loaded: boolean; failed: boolean }): void;
};

export type SwitchResult = {
  status: 'switched' | 'same' | 'superseded' | 'failed';
  /** Changes that were still unsent when the old copy was wiped, or 'unknown' when they couldn't be counted. */
  lost: number | 'unknown';
};

/**
 * The rules for moving the app from one household to another, apart from React so they can be tested:
 * one switch at a time per target, a newer switch or a sign-out ends an older one before it wipes anything,
 * and a failure never leaves the app loading for ever.
 */
export function createSwitcher() {
  let epoch = 0;
  let current: string | null = null; // the household on screen (null while switching or signed out)
  let switchingTo: string | null = null;
  let user: string | null = null;

  return {
    epoch: () => epoch,
    setCurrent(id: string | null) { current = id; },
    /** Where the app is, or is going. A request for this household needs nothing done. */
    target: () => switchingTo ?? current,
    isSwitching: () => switchingTo !== null,
    /**
     * Asks `fetchId` which household the person is in. When the answer names another household than the one shown,
     * `start` is called with it, in the same step as the check (nothing can cancel in between). Nothing happens when
     * the answer arrived late (signed out, or another switch started or is running meanwhile), because it then
     * describes a state that is no longer current.
     */
    async acceptAnswer(fetchId: () => Promise<string | null>, start: (id: string) => void): Promise<void> {
      const before = epoch;
      const answer = await fetchId();
      if (answer === null || before !== epoch || switchingTo !== null) return;
      if (current === null || answer === current) return;
      start(answer);
    },
    /** The person signed in now. A different person ends any switch made for the one before, so it can't claim the phone copy for them. */
    bindUser(id: string | null) { if (id !== user) { user = id; this.cancel(); } },
    /** Sign-out (or sign-in of someone else): ends any switch in progress. */
    cancel() { epoch++; switchingTo = null; current = null; },

    async switchTo(next: string, deps: SwitchDeps): Promise<SwitchResult> {
      if (next === (switchingTo ?? current)) return { status: 'same', lost: 0 };
      const mine = ++epoch;
      switchingTo = next;
      current = null;
      deps.show({ id: null, loaded: false, failed: false }); // the old garden never shows under the new household
      let lost: number | 'unknown' = 0;
      try {
        deps.stopWrites();
        await deps.stopSync();
        try { lost = await deps.countUnsent(); } catch { lost = 'unknown'; }
        if (mine !== epoch) return { status: 'superseded', lost };
        deps.remember(next); // before the wipe: if the wipe fails, the next start still goes to the right household
        await deps.wipe();
        if (mine !== epoch) return { status: 'superseded', lost };
        await deps.claim();
        if (mine !== epoch) return { status: 'superseded', lost };
        current = next;
        deps.show({ id: next, loaded: true, failed: false });
        return { status: 'switched', lost };
      } catch {
        // Superseded: the newer switch or the sign-out owns the write stop now, so it is left as it is.
        if (mine !== epoch) return { status: 'superseded', lost };
        deps.resumeWrites(); // a failed wipe leaves the old copy whole (one transaction); a failed claim comes after the wipe
        deps.show({ id: null, loaded: true, failed: true });
        return { status: 'failed', lost };
      } finally {
        if (mine === epoch) switchingTo = null;
      }
    },
  };
}

/**
 * Joining or leaving a household (KI-24). The caller has already sent the unsent changes and checked that none is left.
 * From then on, every change is refused (`stop`) until the household switch's wipe, so nothing saved while the server
 * call is on its way can be wiped uncounted. Then, in order: the queue is checked again (a change saved just before the
 * stop is never lost: the call doesn't start, `{ unsent: true }`), and `act` makes the call and, if it worked, the
 * switch. `act` says whether it handed over to a switch (`switched`): the switch then owns the stop and its wipe lifts
 * it. In every other case (refused, failed, the same household, an error) changes are saved again (`resume`), unless
 * a sign-out or another switch stopped them meanwhile (the wipe generation moved on).
 */
export async function stopWritesAround<T>(
  writes: { stop(): void; resume(): void; generation(): number },
  nothingQueued: () => Promise<boolean>,
  act: () => Promise<{ value: T; switched: boolean }>,
): Promise<{ unsent: true } | { unsent: false; value: T }> {
  writes.stop();
  const mine = writes.generation();
  let handedOver = false;
  try {
    if (!(await nothingQueued())) return { unsent: true };
    const { value, switched } = await act();
    handedOver = switched;
    return { unsent: false, value };
  } finally {
    // Only this stop is lifted: a sign-out or switch that stopped writes (or a wipe) since then owns them now.
    if (!handedOver && writes.generation() === mine) writes.resume();
  }
}
