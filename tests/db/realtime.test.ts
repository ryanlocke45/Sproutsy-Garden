// Realtime isolation (SpendFolio's design). X subscribes to every published garden table twice: once
// filtered to its own household (household_id=eq.<X's household>, as the app does) and once unfiltered (as a
// curious client could). Meanwhile household Y adds, changes and deletes rows and people join and leave Y.
// - The filtered subscriber receives nothing at all from Y, deletes included (household_id is part of
//   every garden table's replica identity, so the filter applies to deletes).
// - The unfiltered subscriber receives no INSERT/UPDATE from Y; Y's deletes reach it with only
//   household_id and the row id (the accepted residual, documented in the garden migration).
// - No user id of Y's people, and none of Y's content, ever reaches X.
import { randomUUID } from 'node:crypto';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ensureHousehold, newUser, stackUp, type TestUser } from './stack';

const TABLES = ['categories', 'plants', 'care_events', 'plant_photos'] as const;
type Got = { table: string; type: string; new: Record<string, unknown>; old: Record<string, unknown> };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const rowId = (g: Got) => (g.new.id ?? g.old.id) as string;

describe.skipIf(!stackUp)('realtime isolation (live local stack)', { timeout: 150_000 }, () => {
  let X: TestUser, Y: TestUser, Z: TestUser;
  let hX = '', hY = '', hZ = '';
  const channels: RealtimeChannel[] = [];
  const filtered: Got[] = [];
  const unfiltered: Got[] = [];
  const xRows = new Set<string>(); // ids of the rows X itself writes during the test

  async function subscribe(into: Got[], filter?: string) {
    const ch = X.db.channel(`iso-${randomUUID()}`);
    for (const table of TABLES) {
      ch.on('postgres_changes', { event: '*', schema: 'public', table, ...(filter ? { filter } : {}) }, (p) =>
        into.push({ table, type: p.eventType, new: p.new as Record<string, unknown>, old: p.old as Record<string, unknown> }));
    }
    await new Promise<void>((resolve, reject) => {
      ch.subscribe((status, err) => {
        if (status === 'SUBSCRIBED') resolve();
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') reject(err ?? new Error(status));
      });
    });
    channels.push(ch);
  }
  async function waitFor(what: string, list: Got[], pred: (g: Got) => boolean, ms = 15_000) {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      if (list.some(pred)) return;
      await sleep(100);
    }
    throw new Error(`no realtime event: ${what}`);
  }
  const must = (r: { error: { message: string } | null }) => { if (r.error) throw new Error(r.error.message); };

  beforeAll(async () => {
    [X, Y, Z] = await Promise.all([newUser('rx'), newUser('ry'), newUser('rz')]);
    hX = await ensureHousehold(X, 'Xavier');
    hY = await ensureHousehold(Y, 'SecretYasmin');
    hZ = await ensureHousehold(Z, 'SecretZed');
    // X's own default categories: their insert events may still be on their way when we subscribe.
    for (const c of (await X.db.from('categories').select('id').eq('household_id', hX)).data ?? []) xRows.add(c.id as string);
    await subscribe(filtered, `household_id=eq.${hX}`);
    await subscribe(unfiltered);
    await sleep(1000);

    // Warm-up: right after a database reset Realtime can take a while before it delivers anything. Insert
    // X-owned rows until one arrives on both channels.
    const warmCat = ((await X.db.from('categories').select('id').eq('household_id', hX).limit(1)).data ?? [])[0].id;
    const warmEnd = Date.now() + 60_000;
    for (;;) {
      const id = randomUUID();
      xRows.add(id);
      must(await X.db.from('plants').insert({ id, household_id: hX, category_id: warmCat, custom_species: 'Xwarmup', created_by: X.id }));
      try {
        await waitFor('warm-up', filtered, (g) => g.new.id === id, 3000);
        await waitFor('warm-up', unfiltered, (g) => g.new.id === id, 3000);
        break;
      } catch (e) {
        if (Date.now() > warmEnd) throw e;
      }
    }

    // Positive control: X sees its own insert and, through the filter, its own delete (so silence below
    // means isolation, not a dead channel, and the filter really does apply to deletes).
    const xCat = ((await X.db.from('categories').select('id').eq('household_id', hX).limit(1)).data ?? [])[0].id;
    const marker = randomUUID();
    xRows.add(marker);
    must(await X.db.from('plants').insert({ id: marker, household_id: hX, category_id: xCat, custom_species: 'Xmarker-1', created_by: X.id }));
    await waitFor('X own insert', filtered, (g) => g.type === 'INSERT' && g.new.id === marker);
    must(await X.db.from('plants').delete().eq('id', marker));
    await waitFor('X own delete', filtered, (g) => g.type === 'DELETE' && g.old.id === marker);

    // Household Y: insert and update on every garden table; deletes once those events have been checked.
    const cat = randomUUID(), plant = randomUUID(), ev = randomUUID(), ph = randomUUID();
    must(await Y.db.from('categories').insert({ id: cat, household_id: hY, name: 'SecretRoom', is_outdoor: false, position: 7 }));
    must(await Y.db.from('plants').insert({ id: plant, household_id: hY, category_id: cat, custom_species: 'SecretFern', nickname: 'SecretNick', created_by: Y.id }));
    must(await Y.db.from('care_events').insert({ id: ev, household_id: hY, plant_id: plant, kind: 'watered', occurred_on: '2026-12-04', note: 'SecretNote', created_by: Y.id }));
    must(await Y.db.from('plant_photos').insert({ id: ph, household_id: hY, plant_id: plant, path: `${plant}/${ph}.jpg`, thumb_path: `${plant}/${ph}_thumb.jpg`, caption: 'SecretCaption', created_by: Y.id }));
    must(await Y.db.from('categories').update({ name: 'SecretRoom2' }).eq('id', cat));
    must(await Y.db.from('plants').update({ notes: 'SecretNotes' }).eq('id', plant));
    must(await Y.db.from('care_events').update({ note: 'SecretNote2' }).eq('id', ev));
    must(await Y.db.from('plant_photos').update({ caption: 'SecretCaption2' }).eq('id', ph));

    // People: Z joins Y bringing a plant, Y renames itself, Z leaves again.
    const zCat = ((await Z.db.from('categories').select('id').eq('household_id', hZ).limit(1)).data ?? [])[0].id;
    must(await Z.db.from('plants').insert({ id: randomUUID(), household_id: hZ, category_id: zCat, custom_species: 'SecretZplant', created_by: Z.id }));
    const inv = await Y.db.rpc('create_household_invite');
    must(inv);
    const join = await Z.db.rpc('join_household_with_code', { p_code: (inv.data as { code: string }[])[0].code, p_bring_plants: true });
    expect(join.data).toEqual({ ok: true, household_id: hY });
    must(await Y.db.rpc('set_display_name', { p_name: 'SecretYasmin2' }));
    await sleep(2000);
    must(await Z.db.rpc('leave_household'));
    must(await Y.db.from('plant_photos').delete().eq('id', ph));
    must(await Y.db.from('care_events').delete().eq('id', ev));
    must(await Y.db.from('plants').delete().eq('id', plant));
    must(await Y.db.from('categories').delete().eq('id', cat));

    // Events arrive in commit order: once this one is here on both channels, everything above was processed.
    const last = randomUUID();
    xRows.add(last);
    must(await X.db.from('plants').insert({ id: last, household_id: hX, category_id: xCat, custom_species: 'Xmarker-2', created_by: X.id }));
    await waitFor('X last marker (filtered)', filtered, (g) => g.type === 'INSERT' && g.new.id === last);
    await waitFor('X last marker (unfiltered)', unfiltered, (g) => g.type === 'INSERT' && g.new.id === last);
    await sleep(1000);
  }, 150_000);

  afterAll(async () => {
    for (const ch of channels) await X.db.removeChannel(ch);
  });

  it('the filtered subscriber receives only its own household\'s events, deletes included', () => {
    // Positive control: X's own insert and delete arrived through the filter.
    const own = filtered.filter((g) => g.table === 'plants' && xRows.has(rowId(g)) && g.new.custom_species !== 'Xwarmup');
    expect(own.map((g) => g.type).sort()).toEqual(['DELETE', 'INSERT', 'INSERT']);
    // Nothing else: none of Y's (or Z's) inserts, updates or deletes.
    expect(filtered.filter((g) => !xRows.has(rowId(g)))).toEqual([]);
  });

  it('the unfiltered subscriber receives no inserts or updates from another household; deletes carry no content', () => {
    const foreign = unfiltered.filter((g) => !xRows.has(rowId(g)));
    expect(foreign.length).toBeGreaterThan(0); // Y's deletes (the accepted residual)
    for (const g of foreign) {
      expect(g.type, JSON.stringify(g)).toBe('DELETE');
      expect(['id', 'household_id']).toEqual(expect.arrayContaining(Object.keys(g.old)));
      expect(g.new).toEqual({});
    }
  });

  it('no subscriber outside the household ever receives a user id or any content of it', () => {
    const text = JSON.stringify([filtered, unfiltered]);
    for (const [label, secret] of [['user Y', Y.id], ['user Z', Z.id], ['content', 'Secret']]) {
      expect(text.includes(secret), `${label} leaked: ${text}`).toBe(false);
    }
  });
});
