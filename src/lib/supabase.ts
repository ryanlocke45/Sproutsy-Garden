import { createClient } from '@supabase/supabase-js';
import type { Remote } from './local/sync';
import type { Snapshot } from './local/db';
import { classify, classifyStorage } from './local/classify';
import { fetchAllPages } from './local/paging';
import { isRecoveryLink, isRefusedLink } from './passwordReset';

/**
 * Read before the client is created: the client takes the sign-in tokens out of the address as soon as it reads
 * them, which can happen before the app renders, and its PASSWORD_RECOVERY event can fire before the app listens.
 * Missing both would sign the person in without asking for a new password.
 */
export const openedFromResetLink = typeof window !== 'undefined' && isRecoveryLink(window.location.href);
/** A refused link (expired, used, not real): read once and the address cleaned so a reload doesn't repeat it. */
export const openedFromRefusedLink: boolean = (() => {
  if (typeof window === 'undefined') return false;
  const refused = isRefusedLink(window.location.href);
  if (refused) { try { window.history.replaceState(window.history.state, '', window.location.pathname); } catch { /* ignore */ } }
  return refused;
})();
// A link opened in a tab where the app is already open changes only the part after the #, which loads nothing:
// the page is loaded again so the link is read as above.
if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    if (isRecoveryLink(window.location.href) || isRefusedLink(window.location.href)) window.location.reload();
  });
}

const REMEMBER_KEY = 'plant_remember_me';

/** The sign-in lives in localStorage when "remember me" is on (the default) and in sessionStorage otherwise. */
const memory = new Map<string, string>(); // where there is no browser storage (unit tests in Node)
const hasStorage = () => typeof localStorage !== 'undefined';
const sessionStore = (): Storage => (localStorage.getItem(REMEMBER_KEY) === '0' ? sessionStorage : localStorage);
const rememberAwareStorage = {
  getItem: (key: string): string | null => (hasStorage() ? sessionStore().getItem(key) : memory.get(key) ?? null),
  setItem: (key: string, value: string): void => { if (hasStorage()) sessionStore().setItem(key, value); else memory.set(key, value); },
  removeItem: (key: string): void => {
    if (hasStorage()) { localStorage.removeItem(key); sessionStorage.removeItem(key); } else memory.delete(key);
  },
};

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL as string,
  import.meta.env.VITE_SUPABASE_ANON_KEY as string,
  { auth: { storage: rememberAwareStorage } },
);

export const PHOTO_BUCKET = 'plant-photos';

// ---- the real Remote (wraps supabase-js; tests use a fake one) ----

const TABLE_KEY = { categories: 'categories', plants: 'plants', care_events: 'events', plant_photos: 'photos' } as const;

const camel = (s: string) => s.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
function camelRow<T>(row: Record<string, unknown>): T {
  return Object.fromEntries(Object.entries(row).map(([k, v]) => [camel(k), v])) as T;
}

export const realRemote: Remote = {
  async upsert(table, row) {
    const { error } = await supabase.from(table).upsert(row, { onConflict: 'id' });
    return classify(error);
  },
  async remove(table, id) {
    const { error } = await supabase.from(table).delete().eq('id', id);
    return classify(error);
  },
  async upload(path, blob) {
    const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, blob, { upsert: false, contentType: 'image/jpeg' });
    // upsert needs an UPDATE policy the bucket doesn't have; a retry's "already exists" counts as sent.
    return classifyStorage(error, true);
  },
  async removeObjects(paths) {
    const { error } = await supabase.storage.from(PHOTO_BUCKET).remove(paths);
    return classify(error);
  },
  async download(path) {
    const { data, error } = await supabase.storage.from(PHOTO_BUCKET).download(path);
    return error ? null : data;
  },
  async snapshot(householdId) {
    const out: Record<string, unknown[]> = {};
    for (const table of Object.keys(TABLE_KEY) as (keyof typeof TABLE_KEY)[]) {
      const rows = await fetchAllPages((from, to) =>
        supabase.from(table).select('*').eq('household_id', householdId).order('id').range(from, to));
      out[TABLE_KEY[table]] = rows.map((r) => camelRow(r as Record<string, unknown>));
    }
    const members = await fetchAllPages((from, to) =>
      supabase.from('household_members').select('user_id, display_name, role, joined_at')
        .eq('household_id', householdId).order('user_id').range(from, to));
    out.members = members.map((r) => camelRow(r as Record<string, unknown>));
    return out as unknown as Snapshot;
  },
};

// ---- sign-in session: "remember me" and signing out of this device ----

/** Whether this device keeps the sign-in after the tab or app is closed. '0' is an explicit "don't". */
export function setRememberMe(enabled: boolean): void {
  try { localStorage.setItem(REMEMBER_KEY, enabled ? '1' : '0'); } catch { /* storage unavailable */ }
}

/** How the sign-in form's box starts: as last chosen on this device, else ticked (default on). */
export function rememberMeDefault(): boolean {
  try { return localStorage.getItem(REMEMBER_KEY) !== '0'; } catch { return true; }
}

/** Signs out this device only; ending a local session never needs the network. */
export async function signOutThisDevice(): Promise<void> {
  await supabase.auth.signOut({ scope: 'local' }).catch(() => undefined);
}
