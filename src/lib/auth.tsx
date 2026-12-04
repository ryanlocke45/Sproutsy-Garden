import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase, signOutThisDevice, resetLink, realRemote } from './supabase';
import { drainOutbox, startSync } from './local/sync';
import { createSwitcher, type SwitchResult } from './householdSwitch';
import { allEntries } from './local/outbox';
import { countBeforeSignOut } from './signOutCheck';
import { claimLocalCopy } from './local/owner';
import { forgetAll, resumeWrites, stopWrites } from './local/db';
import { keepOfflineStorage } from './keepStorage';
import { logKind } from './safeLog';
import { ownsHousehold } from './household';

export type Auth = {
  user: User | null;
  householdId: string | null;
  displayName: string;
  loading: boolean;
  /** True from opening a good password-reset link until a new password is set. Survives a reload. */
  recovery: boolean;
  /** The new password was set. */
  endRecovery(): void;
  /** Leaves the reset screen without a new password: signs this device out, keeps the phone copy. */
  cancelRecovery(): Promise<void>;
  /** A reset link that gave no session (expired, used, not real). */
  linkProblem: boolean;
  /** Signed in, but the household couldn't be found (no connection or a server error) and none is cached. */
  householdFailed: boolean;
  /** The failure is a household switch that could not finish (Try again finishes it), not a lookup: after the person's
   * own join or leave ('self'), or after the app found them in another household ('removed'). */
  switchFailed: 'self' | 'removed' | null;
  retryHousehold(): void;
  /** Tries one send (waits at most 3 s) and returns how many changes are still unsent or held on this phone. */
  pendingChanges(): Promise<number>;
  /** Sign-out's question: one send, then changes are refused until the sign-out (or staySignedIn), then the count. */
  countBeforeSignOut(): Promise<number | 'unknown'>;
  /** Signs out and wipes the phone copy. Callers ask countBeforeSignOut() first. */
  signOut(): Promise<void>;
  /**
   * Moves the app to the household the person is in now (after joining or leaving): `knownId` is the one the server
   * just answered with; without it the server is asked. A different household means the old one's sync stops, its phone
   * copy is wiped and the new one starts. Callers check pendingChanges() first, because the wipe drops anything unsent.
   * 'failed' means the app could not move: it then shows its own Try again screen (switchFailed 'self'), which finishes it.
   */
  refreshHousehold(knownId?: string): Promise<'switched' | 'same' | 'failed'>;
  /**
   * Asks the server which household the person is in now (as each sync run does). True when that is another household
   * and the app has started moving there; false when it is the one shown, or the answer couldn't be had (offline, an error).
   */
  recheckHousehold(): Promise<boolean>;
  /** Set when the person was found to be out of their household, or a switch lost changes; stays until dismissed. */
  householdNotice: HouseholdNotice | null;
  dismissHouseholdNotice(): void;
};

/**
 * `removed`: the app found the person in another household than the one shown (removed, or they joined another one
 * elsewhere); `to` says whether that is their own household, someone else's, or couldn't be told. `lost`: a switch they
 * asked for lost changes.
 */
export type HouseholdNotice =
  | { kind: 'removed'; lost: number | 'unknown'; to: 'own' | 'other' | 'unknown' }
  | { kind: 'lost'; lost: number | 'unknown' };

const AuthContext = createContext<Auth | null>(null);

const SIGN_OUT_WAIT_MS = 3000;
// Set from a good reset link until the new password is saved: a reload must not skip the reset screen.
const RECOVERY_KEY = 'plant_recovery_pending';
const recoveryPending = (): boolean => { try { return sessionStorage.getItem(RECOVERY_KEY) === '1'; } catch { return false; } };
const setRecoveryPending = (on: boolean): void => {
  try { if (on) sessionStorage.setItem(RECOVERY_KEY, '1'); else sessionStorage.removeItem(RECOVERY_KEY); } catch { /* ignore */ }
};

// The reset link's tokens are used once, even if React starts the effect twice.
let linkApplied: Promise<boolean> | null = null;
function applyResetLink(): Promise<boolean> {
  linkApplied ??= resetLink.tokens
    ? supabase.auth.setSession(resetLink.tokens).then(({ data, error }) => {
      if (error || !data.session) { logKind('reset link', error); return false; }
      if (resetLink.recovery) setRecoveryPending(true); // only a password reset asks for a new password
      return true;
    }, (e: unknown) => { logKind('reset link', e); return false; })
    : Promise.resolve(true);
  return linkApplied;
}
// The household id is not personal data. Keeping it lets the app open offline before ensure_household can be asked.
const householdKey = (uid: string) => `plant_household_${uid}`;

function readCached(uid: string): string | null {
  try { return localStorage.getItem(householdKey(uid)); } catch { return null; }
}
function writeCached(uid: string, id: string | null): void {
  try {
    if (id) localStorage.setItem(householdKey(uid), id);
    else localStorage.removeItem(householdKey(uid));
  } catch { /* storage unavailable */ }
}

// A household switch that has started but not finished: the wipe could fail, or the app could close in the middle.
// The next start (or Try again) finishes it. Only an id and a flag, no personal data.
const pendingKey = (uid: string) => `plant_switch_pending_${uid}`;
type PendingSwitch = { id: string; notify: 'removed' | 'self' };
function readPending(uid: string): PendingSwitch | null {
  try {
    const raw = localStorage.getItem(pendingKey(uid));
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<PendingSwitch>;
    return typeof v.id === 'string' && (v.notify === 'removed' || v.notify === 'self') ? { id: v.id, notify: v.notify } : null;
  } catch { return null; }
}
function writePending(uid: string, v: PendingSwitch | null): void {
  try { if (v) localStorage.setItem(pendingKey(uid), JSON.stringify(v)); else localStorage.removeItem(pendingKey(uid)); } catch { /* storage unavailable */ }
}
// The notice about leaving a household (and any changes lost) stays through a reload until dismissed: only the kind and the count.
const noticeKey = (uid: string) => `plant_notice_${uid}`;
function readNotice(uid: string): HouseholdNotice | null {
  try {
    const raw = localStorage.getItem(noticeKey(uid));
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<HouseholdNotice>;
    const lostOk = v.lost === 'unknown' || (typeof v.lost === 'number' && v.lost >= 0);
    if (!lostOk) return null;
    const lost = v.lost as number | 'unknown';
    if (v.kind === 'lost') return { kind: 'lost', lost };
    if (v.kind !== 'removed') return null;
    const to = (v as { to?: unknown }).to;
    return { kind: 'removed', lost, to: to === 'own' || to === 'other' ? to : 'unknown' };
  } catch { return null; }
}
const sameNotice = (a: HouseholdNotice | null, b: HouseholdNotice): boolean =>
  a !== null && a.kind === b.kind && a.lost === b.lost && (a.kind !== 'removed' || (b.kind === 'removed' && a.to === b.to));
function writeNotice(uid: string, v: HouseholdNotice | null): void {
  try { if (v) localStorage.setItem(noticeKey(uid), JSON.stringify(v)); else localStorage.removeItem(noticeKey(uid)); } catch { /* storage unavailable */ }
}

export function displayNameOf(user: User | null): string {
  const v = user?.user_metadata?.display_name;
  return typeof v === 'string' ? v : '';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [householdId, setHouseholdId] = useState<string | null>(null);
  const [householdLoaded, setHouseholdLoaded] = useState(false);
  const [householdFailed, setHouseholdFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [recovery, setRecovery] = useState(recoveryPending);
  const [linkProblem, setLinkProblem] = useState(resetLink.refused);
  const stopSync = useRef<(() => Promise<void>) | null>(null);
  // Which household the app shows or is moving to, and the rules for moving (one at a time; a late answer can't win).
  const switcher = useRef(createSwitcher()).current;
  const [householdNotice, setHouseholdNotice] = useState<HouseholdNotice | null>(null);
  const [switchFailed, setSwitchFailed] = useState<'self' | 'removed' | null>(null);

  useEffect(() => {
    let alive = true;
    void (async () => {
      const goodLink = await applyResetLink();
      if (!alive) return;
      if (!goodLink) setLinkProblem(true);
      else if (resetLink.tokens && resetLink.recovery) setRecovery(true);
      const { data } = await supabase.auth.getSession();
      if (!alive) return;
      setUser(data.session?.user ?? null);
      setSessionLoaded(true);
    })().catch((e: unknown) => {
      logKind('auth: read session', e);
      if (alive) setSessionLoaded(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') { setRecoveryPending(true); setRecovery(true); }
      setUser(session?.user ?? null);
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);

  const uid = user?.id ?? null;
  const name = displayNameOf(user);
  // A notice belongs to the person it was made for: a new sign-in, a sign-out or an expired session clears it.
  useEffect(() => { setHouseholdNotice(uid ? readNotice(uid) : null); }, [uid]);

  // Waits for a sync run in progress, but never lets a stalled network hang a sign-out or a household switch.
  const stopSyncCapped = useCallback(async () => {
    const stop = stopSync.current;
    stopSync.current = null;
    if (stop) await Promise.race([stop().catch(() => undefined), new Promise<void>((r) => setTimeout(r, SIGN_OUT_WAIT_MS))]);
  }, []);

  // Moves the app to another household (see createSwitcher). `notify`: a removal is always told to the person;
  // a switch they asked for only if changes were lost on the way.
  const runSwitch = useCallback(async (next: string, notify: 'removed' | 'self'): Promise<SwitchResult> => {
    if (!uid) return { status: 'failed', lost: 0 };
    const result = await switcher.switchTo(next, {
      stopWrites,
      resumeWrites,
      stopSync: stopSyncCapped,
      countUnsent: async () => (await allEntries()).length,
      remember: (id) => { writeCached(uid, id); writePending(uid, { id, notify }); },
      wipe: forgetAll,
      claim: async () => { await claimLocalCopy(uid); }, // forgetAll also cleared the owner record: it is still this person's phone
      show: ({ id, loaded, failed }) => {
        if (id !== null) writePending(uid, null); // finished
        setHouseholdId(id); setHouseholdLoaded(loaded); setHouseholdFailed(failed); setSwitchFailed(failed ? notify : null);
      },
    });
    if (result.status === 'failed') logKind('auth: switch household', { code: 'failed' });
    if (result.status !== 'switched' && result.status !== 'failed') return result;
    const moved = result.status === 'switched';
    // Written at once, before anything else can happen (the app closing, another switch): the phone copy is already
    // wiped, so this is the only record of how many changes were lost. A removal that didn't move the phone says nothing
    // about where it is (the failure screen says it) unless changes were lost. Memory and storage hold the same notice
    // (a retried switch replaces the first attempt's).
    const notice: HouseholdNotice | null = notify === 'removed'
      ? (moved || result.lost !== 0 ? { kind: 'removed', lost: result.lost, to: 'unknown' } : null)
      : (result.lost !== 0 ? { kind: 'lost', lost: result.lost } : null);
    if (!notice) return result;
    setHouseholdNotice(notice);
    writeNotice(uid, notice);
    if (notice.kind !== 'removed' || !moved) return result;
    // Then, which household is shown now: the person's own (removed), or another one (joined elsewhere). Only applied
    // while that notice is still the current one: not after a sign-out, another switch, or the person closing it.
    const asked = switcher.epoch();
    const own = await ownsHousehold(next, uid);
    if (own === null || asked !== switcher.epoch() || !sameNotice(readNotice(uid), notice)) return result;
    const refined: HouseholdNotice = { ...notice, to: own ? 'own' : 'other' };
    setHouseholdNotice(refined);
    writeNotice(uid, refined);
    return result;
  }, [uid, switcher, stopSyncCapped]);

  // No one is signed in: a reset screen has nothing to act on, and an old link problem is no longer news.
  useEffect(() => {
    if (!sessionLoaded) return;
    if (!uid && recovery) { setRecoveryPending(false); setRecovery(false); }
    if (uid) setLinkProblem(false);
  }, [sessionLoaded, uid, recovery]);

  // After sign-in: claim the phone copy (wiping another person's), find or create the household, keep the offline copy.
  useEffect(() => {
    switcher.bindUser(uid); // a different person ends a household switch made for the one before
    if (!uid) { setHouseholdId(null); setHouseholdLoaded(false); setHouseholdFailed(false); setSwitchFailed(null); return; }
    if (switcher.isSwitching()) return; // the switch sets the household itself; the cached id is the old one's until it finishes
    let alive = true;
    const started = switcher.epoch();
    const stale = () => !alive || started !== switcher.epoch(); // a household switch or sign-out happened meanwhile
    setHouseholdFailed(false);
    setSwitchFailed(null);
    void (async () => {
      await claimLocalCopy(uid);
      if (stale()) return;
      // A household switch that never finished (the wipe failed, or the app closed): finish it first, wipe included.
      const pending = readPending(uid);
      if (pending) { await runSwitch(pending.id, pending.notify); return; }
      const cached = readCached(uid);
      if (cached) { switcher.setCurrent(cached); setHouseholdId(cached); setHouseholdLoaded(true); } else { setHouseholdLoaded(false); }
      const { data, error } = await supabase.rpc('ensure_household', { p_display_name: name });
      if (stale()) return;
      if (error || typeof data !== 'string') {
        logKind('auth: ensure household', error);
        if (!cached) setHouseholdFailed(true);
      } else if (cached && data !== cached) {
        // Removed (or moved) while the app was closed: the old household's copy is wiped like any other switch.
        await runSwitch(data, 'removed');
        return;
      } else {
        writeCached(uid, data);
        switcher.setCurrent(data);
        setHouseholdId(data);
      }
      setHouseholdLoaded(true);
    })().catch((e: unknown) => {
      logKind('auth: ensure household', e);
      if (!stale()) { if (!readCached(uid)) setHouseholdFailed(true); setHouseholdLoaded(true); }
    });
    void keepOfflineStorage({ storage: navigator.storage, userAgent: navigator.userAgent });
    return () => { alive = false; };
  }, [uid, name, attempt, switcher, runSwitch]);

  // While there is no household (a lookup failed or is being retried), it is tried again when the phone is back
  // online or the app is reopened.
  useEffect(() => {
    if (!uid || householdId) return;
    const again = () => { if (document.visibilityState === 'visible' && !switcher.isSwitching()) setAttempt((a) => a + 1); };
    window.addEventListener('online', again);
    document.addEventListener('visibilitychange', again);
    return () => { window.removeEventListener('online', again); document.removeEventListener('visibilitychange', again); };
  }, [uid, householdId, switcher]);

  useEffect(() => {
    if (!householdId) return;
    const stop = startSync(householdId, { afterRun: async () => { await checkRef.current(); } });
    stopSync.current = stop;
    return () => {
      if (stopSync.current === stop) stopSync.current = null;
      void stop();
    };
  }, [householdId]);

  // One send, capped at SIGN_OUT_WAIT_MS so a stalled network can't hang the question.
  const sendCapped = useCallback(async () => {
    const limit = new Promise<void>((r) => setTimeout(r, SIGN_OUT_WAIT_MS));
    await Promise.race([drainOutbox(realRemote).then(() => undefined, () => undefined), limit]);
  }, []);
  const pendingChanges = useCallback(async () => {
    await sendCapped();
    return (await allEntries()).length;
  }, [sendCapped]);
  const countBeforeSignOutNow = useCallback(
    () => countBeforeSignOut(sendCapped, async () => (await allEntries()).length), [sendCapped]);

  const refreshHousehold = useCallback(async (knownId?: string) => {
    if (!uid) return 'failed' as const;
    let id = knownId;
    if (!id) {
      const { data, error } = await supabase.rpc('ensure_household', { p_display_name: name });
      if (error || typeof data !== 'string') { logKind('auth: refresh household', error); return 'failed' as const; }
      id = data;
    }
    const result = await runSwitch(id, 'self');
    return result.status === 'failed' ? 'failed' as const : result.status === 'same' ? 'same' as const : 'switched' as const;
  }, [uid, name, runSwitch]);

  // Someone removed from a household gets no realtime message (membership isn't published), so each sync run asks once,
  // after its pull: so on the same debounce and resume gap as the sync, never more often.
  const checkHousehold = useCallback(async (): Promise<boolean> => {
    if (navigator.onLine === false) return false;
    let moving = false;
    await switcher.acceptAnswer(async () => {
      const { data, error } = await supabase.rpc('my_household_id');
      if (error) { logKind('auth: household check', error); return null; }
      return typeof data === 'string' ? data : null;
    }, (next) => { moving = true; void runSwitch(next, 'removed'); });
    return moving;
  }, [switcher, runSwitch]);
  const checkRef = useRef(checkHousehold);
  useEffect(() => { checkRef.current = checkHousehold; }, [checkHousehold]);

  const signOut = useCallback(async () => {
    switcher.cancel();
    setHouseholdNotice(null);
    if (uid) { writeNotice(uid, null); writePending(uid, null); }
    await stopSyncCapped();
    await forgetAll();
    if (uid) writeCached(uid, null);
    await signOutThisDevice();
    setRecoveryPending(false);
    setRecovery(false);
  }, [uid, switcher, stopSyncCapped]);

  const endRecovery = useCallback(() => { setRecoveryPending(false); setRecovery(false); }, []);
  const cancelRecovery = useCallback(async () => {
    setRecoveryPending(false);
    setRecovery(false);
    await signOutThisDevice();
  }, []);
  const dismissHouseholdNotice = useCallback(() => { setHouseholdNotice(null); if (uid) writeNotice(uid, null); }, [uid]);
  const retryHousehold = useCallback(() => setAttempt((a) => a + 1), []);

  const value = useMemo<Auth>(() => ({
    user, householdId, displayName: name,
    loading: !sessionLoaded || (user !== null && !householdLoaded),
    recovery, endRecovery, cancelRecovery, linkProblem, householdFailed, switchFailed, retryHousehold, pendingChanges,
    countBeforeSignOut: countBeforeSignOutNow, signOut, refreshHousehold,
    recheckHousehold: checkHousehold, householdNotice, dismissHouseholdNotice,
  }), [user, householdId, name, sessionLoaded, householdLoaded, recovery, endRecovery, cancelRecovery, linkProblem, householdFailed, switchFailed, retryHousehold, pendingChanges, countBeforeSignOutNow, signOut, refreshHousehold, checkHousehold, householdNotice, dismissHouseholdNotice]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): Auth {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
