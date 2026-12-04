// Row security for the garden: one household can never read, add, change or delete another household's
// categories, plants, care events, photo rows or photo files, and a signed-out visitor reads nothing.
import { randomUUID } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { col, sql } from './pg';
import { admin, anon, ensureHousehold, newUser, stackUp, type TestUser } from './stack';

const GARDEN = ['categories', 'plants', 'care_events', 'plant_photos'] as const;
const ALL_TABLES = ['households', 'household_members', 'household_invites', 'join_attempts', ...GARDEN];
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01, 0x00, 0x01, 0x00, 0x00, 0xff, 0xd9]);
const jpeg = () => new Blob([JPEG], { type: 'image/jpeg' });

describe.skipIf(!stackUp)('garden row security (live local database)', { timeout: 60_000 }, () => {
  let X: TestUser, Y: TestUser;
  let hX = '', hY = '';
  const y = { category: '', plant: '', event: '', photo: '', path: '' };
  let xCategory = '', xPlant = '';

  beforeAll(async () => {
    [X, Y] = await Promise.all([newUser('x'), newUser('y')]);
    hX = await ensureHousehold(X, 'Xavier');
    hY = await ensureHousehold(Y, 'Yasmin');
    y.category = randomUUID();
    y.plant = randomUUID();
    y.event = randomUUID();
    y.photo = randomUUID();
    y.path = `${y.plant}/${y.photo}.jpg`;
    const must = (r: { error: { message: string } | null }) => { if (r.error) throw new Error(r.error.message); };
    must(await Y.db.from('categories').insert({ id: y.category, household_id: hY, name: 'Sunroom', is_outdoor: false, position: 7 }));
    must(await Y.db.from('plants').insert({ id: y.plant, household_id: hY, category_id: y.category, species_id: 'monstera-deliciosa', created_by: Y.id }));
    must(await Y.db.from('care_events').insert({ id: y.event, household_id: hY, plant_id: y.plant, kind: 'watered', occurred_on: '2026-12-03', created_by: Y.id }));
    must(await Y.db.from('plant_photos').insert({ id: y.photo, household_id: hY, plant_id: y.plant, path: y.path, thumb_path: `${y.plant}/${y.photo}_thumb.jpg`, taken_at: new Date().toISOString(), created_by: Y.id }));
    must(await Y.db.storage.from('plant-photos').upload(y.path, jpeg(), { contentType: 'image/jpeg' }));
    xCategory = ((await X.db.from('categories').select('id').eq('household_id', hX).order('position').limit(1)).data ?? [])[0].id;
    xPlant = randomUUID();
    must(await X.db.from('plants').insert({ id: xPlant, household_id: hX, category_id: xCategory, custom_species: 'Spider plant', created_by: X.id }));
  });

  const yId = (t: (typeof GARDEN)[number]) => ({ categories: y.category, plants: y.plant, care_events: y.event, plant_photos: y.photo })[t];

  describe('another household', () => {
    for (const t of GARDEN) {
      it(`cannot select ${t}`, async () => {
        expect((await X.db.from(t).select('*').eq('id', yId(t))).data).toEqual([]);
        expect((await X.db.from(t).select('*').eq('household_id', hY)).data).toEqual([]);
      });
      it(`cannot update ${t}`, async () => {
        const r = await X.db.from(t).update({ created_at: '2000-01-01T00:00:00Z' }).eq('id', yId(t)).select();
        expect(r.data ?? []).toEqual([]);
        const row = (await admin.from(t).select('created_at').eq('id', yId(t)).single()).data;
        expect(row?.created_at).not.toMatch(/^2000/);
      });
      it(`cannot delete ${t}`, async () => {
        const r = await X.db.from(t).delete().eq('id', yId(t)).select();
        expect(r.data ?? []).toEqual([]);
        expect((await admin.from(t).select('id').eq('id', yId(t))).data).toHaveLength(1);
      });
    }

    it('cannot insert rows into another household', async () => {
      // Refused by row security (42501) or, when the row points at the other household's plant or category,
      // already by the link check (23503). Either way nothing is written.
      const refused = (r: { error: { code: string } | null }) => expect(['42501', '23503']).toContain(r.error?.code);
      const ids = [randomUUID(), randomUUID(), randomUUID(), randomUUID()];
      const cat = await X.db.from('categories').insert({ id: ids[0], household_id: hY, name: 'Sneak', is_outdoor: false, position: 9 });
      expect(cat.error?.code).toBe('42501');
      refused(await X.db.from('plants').insert({ id: ids[1], household_id: hY, category_id: y.category, custom_species: 'Sneak', created_by: X.id }));
      refused(await X.db.from('care_events').insert({ id: ids[2], household_id: hY, plant_id: y.plant, kind: 'watered', occurred_on: '2026-12-04', created_by: X.id }));
      refused(await X.db.from('plant_photos').insert({ id: ids[3], household_id: hY, plant_id: y.plant, path: 'a', thumb_path: 'b', taken_at: new Date().toISOString(), created_by: X.id }));
      for (const [t, id] of [['categories', ids[0]], ['plants', ids[1]], ['care_events', ids[2]], ['plant_photos', ids[3]]] as const) {
        expect((await admin.from(t).select('id').eq('id', id)).data, t).toEqual([]);
      }
    });

    it('cannot move its own rows into another household', async () => {
      const r = await X.db.from('plants').update({ household_id: hY }).eq('id', xPlant).select();
      expect(r.error).not.toBeNull();
      expect((await admin.from('plants').select('household_id').eq('id', xPlant).single()).data?.household_id).toBe(hX);
    });

    it('cannot point its own rows at another household\'s category or plant', async () => {
      const plant = await X.db.from('plants').insert({ id: randomUUID(), household_id: hX, category_id: y.category, custom_species: 'Sneak', created_by: X.id });
      expect(plant.error).not.toBeNull();
      const moved = await X.db.from('plants').update({ category_id: y.category }).eq('id', xPlant).select();
      expect(moved.error).not.toBeNull();
      const ev = await X.db.from('care_events').insert({ id: randomUUID(), household_id: hX, plant_id: y.plant, kind: 'watered', occurred_on: '2026-12-04', created_by: X.id });
      expect(ev.error).not.toBeNull();
      const ph = await X.db.from('plant_photos').insert({ id: randomUUID(), household_id: hX, plant_id: y.plant, path: 'a', thumb_path: 'b', taken_at: new Date().toISOString(), created_by: X.id });
      expect(ph.error).not.toBeNull();
      expect((await admin.from('care_events').select('id').eq('plant_id', y.plant)).data).toHaveLength(1);
      expect((await admin.from('plant_photos').select('id').eq('plant_id', y.plant)).data).toHaveLength(1);
    });

    it('cannot read households, members, invites or join attempts of another household', async () => {
      expect((await X.db.from('households').select('*').eq('id', hY)).data).toEqual([]);
      expect((await X.db.from('household_members').select('*').eq('household_id', hY)).data).toEqual([]);
      expect((await X.db.from('household_invites').select('*')).error).not.toBeNull();
      expect((await X.db.from('join_attempts').select('*')).error).not.toBeNull();
    });

    it('cannot add itself to another household or create a household directly', async () => {
      expect((await X.db.from('household_members').insert({ household_id: hY, user_id: X.id, role: 'member', display_name: 'X' })).error).not.toBeNull();
      expect((await X.db.from('households').insert({ name: 'Mine', owner_id: X.id })).error).not.toBeNull();
      expect((await admin.from('household_members').select('user_id').eq('household_id', hY)).data).toHaveLength(1);
    });
  });

  describe('created_by', () => {
    it('an insert must name the caller as its creator', async () => {
      const plant = await X.db.from('plants').insert({ id: randomUUID(), household_id: hX, category_id: xCategory, custom_species: 'Forged', created_by: Y.id });
      expect(plant.error?.code).toBe('42501');
      const ev = await X.db.from('care_events').insert({ id: randomUUID(), household_id: hX, plant_id: xPlant, kind: 'watered', occurred_on: '2026-12-04', created_by: Y.id });
      expect(ev.error?.code).toBe('42501');
      const ph = await X.db.from('plant_photos').insert({ id: randomUUID(), household_id: hX, plant_id: xPlant, path: 'a', thumb_path: 'b', taken_at: new Date().toISOString(), created_by: Y.id });
      expect(ph.error?.code).toBe('42501');
    });

    it('cannot be changed later', async () => {
      const r = await X.db.from('plants').update({ created_by: Y.id }).eq('id', xPlant).select();
      expect(r.error).not.toBeNull();
      expect((await admin.from('plants').select('created_by').eq('id', xPlant).single()).data?.created_by).toBe(X.id);
    });
  });

  describe('own household', () => {
    it('can add, change and delete its own rows, and updated_at moves on change', async () => {
      const id = randomUUID();
      expect((await X.db.from('plants').insert({ id, household_id: hX, category_id: xCategory, custom_species: 'Aloe', created_by: X.id })).error).toBeNull();
      const before = (await X.db.from('plants').select('updated_at').eq('id', id).single()).data?.updated_at as string;
      await new Promise((r) => setTimeout(r, 20));
      expect((await X.db.from('plants').update({ nickname: 'Al' }).eq('id', id)).error).toBeNull();
      const after = (await X.db.from('plants').select('updated_at').eq('id', id).single()).data?.updated_at as string;
      expect(new Date(after).getTime()).toBeGreaterThan(new Date(before).getTime());
      expect((await X.db.from('plants').delete().eq('id', id).select()).data).toHaveLength(1);
    });

    it('a plant needs a species or a custom species, and values stay in range', async () => {
      expect((await X.db.from('plants').insert({ id: randomUUID(), household_id: hX, category_id: xCategory, created_by: X.id })).error?.code).toBe('23514');
      expect((await X.db.from('plants').insert({ id: randomUUID(), household_id: hX, category_id: xCategory, species_id: 'x', water_every_days: 0, created_by: X.id })).error?.code).toBe('23514');
      expect((await X.db.from('plants').insert({ id: randomUUID(), household_id: hX, category_id: xCategory, species_id: 'x', water_every_days: 366, created_by: X.id })).error?.code).toBe('23514');
      expect((await X.db.from('care_events').insert({ id: randomUUID(), household_id: hX, plant_id: xPlant, kind: 'fed', occurred_on: '2026-12-04', created_by: X.id })).error?.code).toBe('23514');
      const p = (await X.db.from('plants').insert({ id: randomUUID(), household_id: hX, category_id: xCategory, species_id: 'x', created_by: X.id }).select('water_every_days').single());
      expect(p.data?.water_every_days).toBe(7);
    });

    it('a retried insert with the same id does not duplicate the row', async () => {
      const id = randomUUID();
      const row = { id, household_id: hX, plant_id: xPlant, kind: 'watered', occurred_on: '2026-12-04', created_by: X.id };
      expect((await X.db.from('care_events').upsert(row, { onConflict: 'id' })).error).toBeNull();
      expect((await X.db.from('care_events').upsert(row, { onConflict: 'id' })).error).toBeNull();
      expect((await X.db.from('care_events').select('id').eq('id', id)).data).toHaveLength(1);
    });
  });

  describe('photo storage', () => {
    it('the bucket is private', async () => {
      expect((await admin.storage.getBucket('plant-photos')).data?.public).toBe(false);
    });

    it('the owning household can read its photos', async () => {
      const r = await Y.db.storage.from('plant-photos').download(y.path);
      expect(r.error).toBeNull();
      expect(r.data?.size).toBe(JPEG.length);
    });

    it('another household cannot read, list, upload into or delete another household\'s plant folder', async () => {
      expect((await X.db.storage.from('plant-photos').download(y.path)).error).not.toBeNull();
      expect((await X.db.storage.from('plant-photos').createSignedUrl(y.path, 60)).error).not.toBeNull();
      expect((await X.db.storage.from('plant-photos').list(y.plant)).data ?? []).toEqual([]);
      expect((await X.db.storage.from('plant-photos').upload(`${y.plant}/${randomUUID()}.jpg`, jpeg(), { contentType: 'image/jpeg' })).error).not.toBeNull();
      await X.db.storage.from('plant-photos').remove([y.path]);
      expect((await admin.storage.from('plant-photos').download(y.path)).error).toBeNull();
    });

    it('a household can upload into its own plant\'s folder, only with the expected file names', async () => {
      const photo = randomUUID();
      expect((await X.db.storage.from('plant-photos').upload(`${xPlant}/${photo}.jpg`, jpeg(), { contentType: 'image/jpeg' })).error).toBeNull();
      expect((await X.db.storage.from('plant-photos').upload(`${xPlant}/${photo}_thumb.jpg`, jpeg(), { contentType: 'image/jpeg' })).error).toBeNull();
      expect((await X.db.storage.from('plant-photos').upload(`${xPlant}/notes.txt`, new Blob(['hi'], { type: 'text/plain' }))).error).not.toBeNull();
      expect((await X.db.storage.from('plant-photos').upload(`not-a-uuid/${photo}.jpg`, jpeg(), { contentType: 'image/jpeg' })).error).not.toBeNull();
      expect((await X.db.storage.from('plant-photos').remove([`${xPlant}/${photo}.jpg`])).data).toHaveLength(1);
    });
  });

  describe('signed-out visitors', () => {
    for (const t of ALL_TABLES) {
      it(`read nothing from ${t}`, async () => {
        const r = await anon.from(t).select('*').limit(1);
        expect(r.error !== null || (r.data ?? []).length === 0).toBe(true);
      });
    }

    it('cannot write, call the household functions or read photos', async () => {
      expect((await anon.from('plants').insert({ id: randomUUID(), household_id: hY, category_id: y.category, custom_species: 'x' })).error).not.toBeNull();
      for (const fn of ['my_household_id', 'ensure_household', 'create_household_invite', 'current_household_invite', 'leave_household']) {
        expect((await anon.rpc(fn, fn === 'ensure_household' ? { p_display_name: 'x' } : {})).error, fn).not.toBeNull();
      }
      expect((await anon.storage.from('plant-photos').download(y.path)).error).not.toBeNull();
    });
  });

  describe('schema', () => {
    it('anon has no privileges on any table', () => {
      for (const t of ALL_TABLES) {
        expect(col(`select has_table_privilege('anon', 'public.${t}', 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')`), t).toEqual(['f']);
      }
    });

    it('row security is on for every table', () => {
      const rows = sql(`select c.relname, c.relrowsecurity from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = any(array['${ALL_TABLES.join("','")}'])`);
      expect(rows.map((r) => r[0]).sort()).toEqual([...ALL_TABLES].sort());
      expect(rows.every((r) => r[1] === 't')).toBe(true);
    });

    it('every security definer function has an empty search_path and none can be run by anon', () => {
      const rows = sql(`select p.proname, coalesce(array_to_string(p.proconfig, ','), ''), has_function_privilege('anon', p.oid, 'EXECUTE')
        from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prosecdef`);
      expect(rows.length).toBeGreaterThanOrEqual(10);
      for (const [name, config, anonExec] of rows) {
        expect(config, name).toBe('search_path=""');
        expect(anonExec, name).toBe('f');
      }
    });

    it('the garden tables are published for realtime with (household_id, id) as replica identity; members are not', () => {
      const tables = ['categories', 'plants', 'care_events', 'plant_photos'];
      expect(col(`select tablename from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' order by 1`)).toEqual([...tables].sort());
      for (const t of tables) {
        expect(col(`select relreplident from pg_class where oid = 'public.${t}'::regclass`), t).toEqual(['i']);
        const cols = col(`select a.attname from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any(i.indkey)
          where i.indrelid = 'public.${t}'::regclass and i.indisreplident order by array_position(i.indkey::int2[], a.attnum)`);
        expect(cols, t).toEqual(['household_id', 'id']);
      }
    });
  });
});
