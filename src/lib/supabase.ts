import { createClient } from '@supabase/supabase-js';
import type { Remote } from './local/sync';
import type { Snapshot } from './local/db';
import { classify, classifyStorage } from './local/classify';
import { fetchAllPages } from './local/paging';

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL as string,
  import.meta.env.VITE_SUPABASE_ANON_KEY as string,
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
