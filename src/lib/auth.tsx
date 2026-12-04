import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase, signOutThisDevice } from './supabase';
import { startSync } from './local/sync';
import { forgetAll } from './local/db';
import { keepOfflineStorage } from './keepStorage';
import { logKind } from './safeLog';

export type Auth = {
  user: User | null;
  householdId: string | null;
  displayName: string;
  loading: boolean;
  signOut(): Promise<void>;
};

const AuthContext = createContext<Auth | null>(null);

const SIGN_OUT_WAIT_MS = 3000;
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
  const stopSync = useRef<(() => Promise<void>) | null>(null);

  useEffect(() => {
    let alive = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setUser(data.session?.user ?? null);
      setSessionLoaded(true);
    }).catch((e: unknown) => {
      logKind('auth: read session', e);
      if (alive) setSessionLoaded(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, []);

  const uid = user?.id ?? null;
  const name = displayNameOf(user);

  // After sign-in: find (or create) the household, and ask the browser to keep the offline copy.
  useEffect(() => {
    if (!uid) { setHouseholdId(null); setHouseholdLoaded(false); return; }
    let alive = true;
    const cached = readCached(uid);
    if (cached) { setHouseholdId(cached); setHouseholdLoaded(true); } else { setHouseholdLoaded(false); }
    void (async () => {
      const { data, error } = await supabase.rpc('ensure_household', { p_display_name: name });
      if (!alive) return;
      if (error || typeof data !== 'string') {
        logKind('auth: ensure household', error);
      } else {
        writeCached(uid, data);
        setHouseholdId(data);
      }
      setHouseholdLoaded(true);
    })().catch((e: unknown) => { logKind('auth: ensure household', e); if (alive) setHouseholdLoaded(true); });
    void keepOfflineStorage({ storage: navigator.storage, userAgent: navigator.userAgent });
    return () => { alive = false; };
  }, [uid, name]);

  useEffect(() => {
    if (!householdId) return;
    const stop = startSync(householdId);
    stopSync.current = stop;
    return () => {
      if (stopSync.current === stop) stopSync.current = null;
      void stop();
    };
  }, [householdId]);

  const signOut = useCallback(async () => {
    // Wait for a sync run in progress, but never let a stalled network hang sign-out.
    const stop = stopSync.current;
    stopSync.current = null;
    if (stop) {
      await Promise.race([stop().catch(() => undefined), new Promise<void>((r) => setTimeout(r, SIGN_OUT_WAIT_MS))]);
    }
    await forgetAll();
    if (uid) writeCached(uid, null);
    await signOutThisDevice();
  }, [uid]);

  const value = useMemo<Auth>(() => ({
    user, householdId, displayName: name,
    loading: !sessionLoaded || (user !== null && !householdLoaded),
    signOut,
  }), [user, householdId, name, sessionLoaded, householdLoaded, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): Auth {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
