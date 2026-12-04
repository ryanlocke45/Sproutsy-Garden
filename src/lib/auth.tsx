import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase, signOutThisDevice, resetLink, realRemote } from './supabase';
import { GARDEN_CHANGED, drainOutbox, startSync } from './local/sync';
import { allEntries } from './local/outbox';
import { claimLocalCopy } from './local/owner';
import { forgetAll } from './local/db';
import { keepOfflineStorage } from './keepStorage';
import { logKind } from './safeLog';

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
  retryHousehold(): void;
  /** Tries one send (waits at most 3 s) and returns how many changes are still unsent or held on this phone. */
  pendingChanges(): Promise<number>;
  /** Signs out and wipes the phone copy. Callers ask about pendingChanges() first. */
  signOut(): Promise<void>;
  /**
   * Asks the server which household this person is in now (after joining, leaving or being removed). If it is a
   * different one: stops syncing the old one, wipes its phone copy, and starts the new one. Callers check
   * pendingChanges() first, because the wipe drops anything still unsent.
   */
  refreshHousehold(): Promise<void>;
};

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
  // Which household the app shows right now (null while switching), and a counter that ends work started before
  // a switch or a sign-out, so an answer that arrives late can't put the old household back.
  const currentHousehold = useRef<string | null>(null);
  const epoch = useRef(0);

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

  // No one is signed in: a reset screen has nothing to act on, and an old link problem is no longer news.
  useEffect(() => {
    if (!sessionLoaded) return;
    if (!uid && recovery) { setRecoveryPending(false); setRecovery(false); }
    if (uid) setLinkProblem(false);
  }, [sessionLoaded, uid, recovery]);

  // After sign-in: claim the phone copy (wiping another person's), find or create the household, keep the offline copy.
  useEffect(() => {
    if (!uid) { currentHousehold.current = null; setHouseholdId(null); setHouseholdLoaded(false); setHouseholdFailed(false); return; }
    let alive = true;
    const started = epoch.current;
    const stale = () => !alive || started !== epoch.current; // a household switch or sign-out happened meanwhile
    setHouseholdFailed(false);
    void (async () => {
      await claimLocalCopy(uid);
      if (stale()) return;
      const cached = readCached(uid);
      if (cached) { currentHousehold.current = cached; setHouseholdId(cached); setHouseholdLoaded(true); } else { setHouseholdLoaded(false); }
      const { data, error } = await supabase.rpc('ensure_household', { p_display_name: name });
      if (stale()) return;
      if (error || typeof data !== 'string') {
        logKind('auth: ensure household', error);
        if (!cached) setHouseholdFailed(true);
      } else {
        writeCached(uid, data);
        currentHousehold.current = data;
        setHouseholdId(data);
      }
      setHouseholdLoaded(true);
    })().catch((e: unknown) => {
      logKind('auth: ensure household', e);
      if (!stale()) { if (!readCached(uid)) setHouseholdFailed(true); setHouseholdLoaded(true); }
    });
    void keepOfflineStorage({ storage: navigator.storage, userAgent: navigator.userAgent });
    return () => { alive = false; };
  }, [uid, name, attempt]);

  // While there is no household (a lookup failed or is being retried), it is tried again when the phone is back
  // online or the app is reopened.
  useEffect(() => {
    if (!uid || householdId) return;
    const again = () => { if (document.visibilityState === 'visible') setAttempt((a) => a + 1); };
    window.addEventListener('online', again);
    document.addEventListener('visibilitychange', again);
    return () => { window.removeEventListener('online', again); document.removeEventListener('visibilitychange', again); };
  }, [uid, householdId]);

  useEffect(() => {
    if (!householdId) return;
    const stop = startSync(householdId);
    stopSync.current = stop;
    return () => {
      if (stopSync.current === stop) stopSync.current = null;
      void stop();
    };
  }, [householdId]);

  const pendingChanges = useCallback(async () => {
    const limit = new Promise<void>((r) => setTimeout(r, SIGN_OUT_WAIT_MS));
    await Promise.race([drainOutbox(realRemote).then(() => undefined, () => undefined), limit]);
    return (await allEntries()).length;
  }, []);

  // Moves the app to another household without ever showing the old garden under the new one: the old id is cleared
  // at once (the screens show "loading"), the old sync is stopped, the phone copy wiped, and only then the new one starts.
  const switchHousehold = useCallback(async (next: string) => {
    if (!uid) return;
    const mine = ++epoch.current;
    currentHousehold.current = null;
    setHouseholdLoaded(false);
    setHouseholdId(null);
    const stop = stopSync.current;
    stopSync.current = null;
    if (stop) await Promise.race([stop().catch(() => undefined), new Promise<void>((r) => setTimeout(r, SIGN_OUT_WAIT_MS))]);
    await forgetAll();
    if (mine !== epoch.current) return; // signed out, or switched again, meanwhile
    await claimLocalCopy(uid); // forgetAll also cleared the owner record: it is still this person's phone copy
    if (mine !== epoch.current) return;
    writeCached(uid, next);
    currentHousehold.current = next;
    setHouseholdId(next);
    setHouseholdLoaded(true);
  }, [uid]);

  const refreshHousehold = useCallback(async () => {
    if (!uid) return;
    const { data, error } = await supabase.rpc('ensure_household', { p_display_name: name });
    if (error || typeof data !== 'string') { logKind('auth: refresh household', error); return; }
    if (data !== currentHousehold.current) await switchHousehold(data);
  }, [uid, name, switchHousehold]);

  // Someone who was removed from a household gets no realtime message (membership isn't published), so the app asks
  // on every pull, when it comes back online and when it is reopened: one small call each, never more than one at a time.
  useEffect(() => {
    if (!uid || !householdId) return;
    let alive = true;
    let busy = false;
    const check = async () => {
      if (busy || navigator.onLine === false || document.visibilityState === 'hidden') return;
      busy = true;
      try {
        const { data, error } = await supabase.rpc('my_household_id');
        if (!alive) return;
        if (error) { logKind('auth: household check', error); return; }
        if (typeof data === 'string' && data !== currentHousehold.current) await switchHousehold(data);
      } catch (e) {
        logKind('auth: household check', e);
      } finally {
        busy = false;
      }
    };
    const onVisible = () => { if (document.visibilityState === 'visible') void check(); };
    const onTrigger = () => { void check(); };
    window.addEventListener(GARDEN_CHANGED, onTrigger);
    window.addEventListener('online', onTrigger);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      alive = false;
      window.removeEventListener(GARDEN_CHANGED, onTrigger);
      window.removeEventListener('online', onTrigger);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [uid, householdId, switchHousehold]);

  const signOut = useCallback(async () => {
    epoch.current++;
    // Wait for a sync run in progress, but never let a stalled network hang sign-out.
    const stop = stopSync.current;
    stopSync.current = null;
    if (stop) {
      await Promise.race([stop().catch(() => undefined), new Promise<void>((r) => setTimeout(r, SIGN_OUT_WAIT_MS))]);
    }
    await forgetAll();
    if (uid) writeCached(uid, null);
    await signOutThisDevice();
    setRecoveryPending(false);
    setRecovery(false);
  }, [uid]);

  const endRecovery = useCallback(() => { setRecoveryPending(false); setRecovery(false); }, []);
  const cancelRecovery = useCallback(async () => {
    setRecoveryPending(false);
    setRecovery(false);
    await signOutThisDevice();
  }, []);
  const retryHousehold = useCallback(() => setAttempt((a) => a + 1), []);

  const value = useMemo<Auth>(() => ({
    user, householdId, displayName: name,
    loading: !sessionLoaded || (user !== null && !householdLoaded),
    recovery, endRecovery, cancelRecovery, linkProblem, householdFailed, retryHousehold, pendingChanges, signOut, refreshHousehold,
  }), [user, householdId, name, sessionLoaded, householdLoaded, recovery, endRecovery, cancelRecovery, linkProblem, householdFailed, retryHousehold, pendingChanges, signOut, refreshHousehold]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): Auth {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
