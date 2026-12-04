import { createClient } from '@supabase/supabase-js';
import type { Remote } from './local/sync';
import type { Snapshot } from './local/db';
import { classify, classifyStorage } from './local/classify';
import { fetchAllPages } from './local/paging';
import { hasAuthParams, isRecoveryLink, isRefusedLink } from './passwordReset';

/**
 * A password-reset link comes back with the person's session in the address (#access_token=...&type=recovery).
 * It is read here, before the client is created, and taken out of the address (this history entry is replaced)
 * so the tokens never stay in the browser's history and a reload or Back can't use them again. The client is
 * told not to read the address itself; the app sets the session from these tokens (see AuthProvider).
 * A link Supabase refused (expired, used, not real) is read the same way and cleaned out of the address.
 */
export type ResetLink = {
  tokens: { access_token: string; refresh_token: string } | null;
  /** The link is a password reset (type=recovery); any other link with tokens just signs the person in. */
  recovery: boolean;
  /** A link that gave nothing usable (refused, no tokens, or a code this app can't exchange). */
  refused: boolean;
};

function cleanAddress(): void {
  try { window.history.replaceState(window.history.state, '', window.location.pathname); } catch { /* ignore */ }
}

export function takeResetLink(): ResetLink {
  const none: ResetLink = { tokens: null, recovery: false, refused: false };
  if (typeof window === 'undefined') return none;
  const href = window.location.href;
  if (isRefusedLink(href)) { cleanAddress(); return { ...none, refused: true }; }
  if (!hasAuthParams(href) && !isRecoveryLink(href)) return none;
  const hash = new URLSearchParams(window.location.hash.replace(/^#\/?/, '').replace(/^\?/, ''));
  const query = new URLSearchParams(window.location.search);
  const access = hash.get('access_token') ?? query.get('access_token');
  const refresh = hash.get('refresh_token') ?? query.get('refresh_token');
  const recovery = isRecoveryLink(href);
  cleanAddress(); // whatever the link was, its tokens and codes never stay in the address or history
  // A link with no usable tokens (including a token_hash or code, which this app doesn't exchange) is a failed link.
  return access && refresh ? { tokens: { access_token: access, refresh_token: refresh }, recovery, refused: false } : { ...none, recovery, refused: true };
}

export const resetLink: ResetLink = takeResetLink();

// A link opened in a tab where the app is already open changes only the part after the #, which loads nothing:
// the page is loaded again so the link is read as above.
if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    const href = window.location.href;
    if (hasAuthParams(href) || isRecoveryLink(href) || isRefusedLink(href)) window.location.reload();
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
  { auth: { storage: rememberAwareStorage, detectSessionInUrl: false } },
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
    const r = classify(error);
    // A plant whose room no longer exists: the category trigger (category_not_in_household) or the foreign key, both
    // 23503 (KI-19: the drain moves it to a remaining room).
    if (!r.ok && !r.offline && table === 'plants' && error?.code === '23503' && /category/i.test(error.message ?? '')) {
      return { ok: false, offline: false, refusal: 'room_missing' };
    }
    return r;
  },
  async update(table, id, householdId, patch) {
    const { error } = await supabase.from(table).update(patch).eq('id', id).eq('household_id', householdId);
    return classify(error);
  },
  async remove(table, id, householdId) {
    let query = supabase.from(table).delete().eq('id', id);
    if (householdId !== undefined) query = query.eq('household_id', householdId);
    const { error } = await query;
    return classify(error);
  },
  async deleteCategory(householdId, id, moveTo) {
    // The database function checks the household is the caller's own and runs as the caller (row security applies).
    const { data, error } = await supabase.rpc('delete_category', { p_household_id: householdId, p_id: id, p_move_to: moveTo });
    if (error) return classify(error) as { ok: false; offline: boolean };
    const d = (data ?? {}) as { ok?: boolean; deleted?: boolean; moved_to?: string; moved_to_name?: string; fallback?: boolean; moved?: number; error?: string };
    if (d.ok === true && d.deleted === true && typeof d.moved_to === 'string') {
      return { ok: true, outcome: { kind: 'deleted', movedTo: d.moved_to, movedToName: d.moved_to_name ?? '', fallback: d.fallback === true, moved: d.moved ?? 0 } };
    }
    if (d.ok === true && d.deleted === false) return { ok: true, outcome: { kind: 'already_deleted' } };
    if (d.error === 'last_category') return { ok: true, outcome: { kind: 'last_category' } };
    if (d.error === 'not_in_household') return { ok: true, outcome: { kind: 'not_in_household' } };
    return { ok: false, offline: false }; // anything else is a refusal: tried again, then held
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
  async categories(householdId) {
    const { data, error } = await supabase.from('categories').select('id, name, position').eq('household_id', householdId);
    if (error) return classify(error) as { ok: false; offline: boolean };
    return { ok: true, rooms: (data ?? []) as { id: string; name: string; position: number }[] };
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
