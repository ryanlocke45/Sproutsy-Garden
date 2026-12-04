import { createClient } from '@supabase/supabase-js';
import type { Remote } from './local/sync';
import type { Snapshot } from './local/db';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL as string,
  import.meta.env.VITE_SUPABASE_ANON_KEY as string,
);

export const PHOTO_BUCKET = 'plant-photos';

// ---- the real Remote (wraps supabase-js; tests use a fake one) ----

type Result = { ok: true } | { ok: false; offline: boolean };

/** A network failure (no connection) is "offline"; anything else is the server refusing. */
function classify(error: { message?: string } | null): Result {
  if (!error) return { ok: true };
  const offline =
    (typeof navigator !== 'undefined' && navigator.onLine === false) ||
    /failed to fetch|networkerror|network request failed|load failed/i.test(error.message ?? '');
  return { ok: false, offline };
}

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
    const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, blob, { upsert: true, contentType: 'image/jpeg' });
    return classify(error);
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
      const { data, error } = await supabase.from(table).select('*').eq('household_id', householdId);
      if (error) throw new Error('snapshot_failed');
      out[TABLE_KEY[table]] = (data ?? []).map((r) => camelRow(r));
    }
    const { data, error } = await supabase
      .from('household_members').select('user_id, display_name, role, joined_at').eq('household_id', householdId);
    if (error) throw new Error('snapshot_failed');
    out.members = (data ?? []).map((r) => camelRow(r));
    return out as unknown as Snapshot;
  },
};
