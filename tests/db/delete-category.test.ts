// delete_category (KI-19): deleting a room moves every plant in it, on the server, in one step. A target room that is
// gone falls back to the first remaining room; the last room is never deleted; another household is never touched.
import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { col, sqlSession } from './pg';
import { admin, anon, ensureHousehold, newUser, stackUp, type TestUser } from './stack';

type Answer = { ok: boolean; deleted?: boolean; moved_to?: string; moved_to_name?: string; fallback?: boolean; moved?: number; error?: string };

async function call(u: TestUser, household: string, id: string, moveTo: string): Promise<Answer> {
  const { data, error } = await u.db.rpc('delete_category', { p_household_id: household, p_id: id, p_move_to: moveTo });
  if (error) throw new Error(error.message);
  return data as Answer;
}
async function rooms(household: string): Promise<Record<string, string>> {
  const rows = (await admin.from('categories').select('id, name').eq('household_id', household)).data ?? [];
  return Object.fromEntries(rows.map((r) => [r.name as string, r.id as string]));
}
async function plantRooms(household: string): Promise<Record<string, string>> {
  const rows = (await admin.from('plants').select('custom_species, category_id').eq('household_id', household)).data ?? [];
  const names = Object.fromEntries(Object.entries(await rooms(household)).map(([n, id]) => [id, n]));
  return Object.fromEntries(rows.map((r) => [r.custom_species as string, names[r.category_id as string] ?? `missing:${r.category_id}`]));
}
async function addPlant(u: TestUser, household: string, room: string, label: string): Promise<void> {
  const r = await u.db.from('plants').insert({ id: randomUUID(), household_id: household, category_id: room, custom_species: label, created_by: u.id });
  if (r.error) throw new Error(r.error.message);
}
/** Two members of one new household, with its seven default rooms. */
async function household(tag: string) {
  const [A, B] = await Promise.all([newUser(`${tag}a`), newUser(`${tag}b`)]);
  const hid = await ensureHousehold(A, 'Ana');
  await ensureHousehold(B, 'Ben');
  const invite = await A.db.rpc('create_household_invite');
  if (invite.error) throw new Error(invite.error.message);
  const joined = await B.db.rpc('join_household_with_code', { p_code: (invite.data as { code: string }[])[0].code, p_bring_plants: false });
  if (joined.error || !(joined.data as { ok: boolean }).ok) throw new Error('join failed');
  return { A, B, hid, room: await rooms(hid) };
}

describe.skipIf(!stackUp)('delete_category (live local database)', { timeout: 60_000 }, () => {
  it('moves every plant in the room, including one only another member has seen, then deletes the room', async () => {
    const { A, B, hid, room } = await household('move');
    await addPlant(A, hid, room.Kitchen, 'fern');
    await addPlant(B, hid, room.Kitchen, 'theirs');
    await addPlant(A, hid, room.Bedroom, 'pothos');
    expect(await call(A, hid, room.Kitchen, room.Office)).toEqual({
      ok: true, deleted: true, moved_to: room.Office, moved_to_name: 'Office', fallback: false, moved: 2,
    });
    expect(await plantRooms(hid)).toEqual({ fern: 'Office', theirs: 'Office', pothos: 'Bedroom' });
    expect((await rooms(hid)).Kitchen).toBeUndefined();
  });

  it('crossed deletes (A: Kitchen into Bedroom, then B: Bedroom into Kitchen): B\'s plants go to the first remaining room, none lost', async () => {
    const { A, B, hid, room } = await household('cross');
    await addPlant(A, hid, room.Kitchen, 'k1');
    await addPlant(B, hid, room.Kitchen, 'k2');
    await addPlant(B, hid, room.Bedroom, 'b1');
    expect(await call(A, hid, room.Kitchen, room.Bedroom)).toMatchObject({ ok: true, deleted: true, fallback: false, moved: 2 });
    expect(await call(B, hid, room.Bedroom, room.Kitchen)).toEqual({
      ok: true, deleted: true, moved_to: room['Living Room'], moved_to_name: 'Living Room', fallback: true, moved: 3,
    });
    expect(await plantRooms(hid)).toEqual({ k1: 'Living Room', k2: 'Living Room', b1: 'Living Room' });
    expect(Object.keys(await rooms(hid)).sort()).toEqual(['Bathroom', 'Greenhouse', 'Living Room', 'Office', 'Outdoor Garden']);
  });

  it('a room already deleted (by the other member) is answered "not deleted here", and nothing moves', async () => {
    const { A, B, hid, room } = await household('gone');
    await addPlant(A, hid, room.Kitchen, 'k1');
    await call(A, hid, room.Kitchen, room.Bedroom);
    expect(await call(B, hid, room.Kitchen, room.Office)).toEqual({ ok: true, deleted: false });
    expect(await plantRooms(hid)).toEqual({ k1: 'Bedroom' });
  });

  it('the last room is never deleted (enforced here, not only on the phone)', async () => {
    const { A, hid, room } = await household('last');
    await addPlant(A, hid, room.Kitchen, 'k1');
    for (const [name, id] of Object.entries(room)) if (name !== 'Kitchen') expect(await call(A, hid, id, room.Kitchen)).toMatchObject({ deleted: true });
    expect(await call(A, hid, room.Kitchen, room.Bedroom)).toEqual({ ok: false, error: 'last_category' });
    expect(Object.keys(await rooms(hid))).toEqual(['Kitchen']);
    expect(await plantRooms(hid)).toEqual({ k1: 'Kitchen' });
  });

  it('another household: never deleted, moved into, or moved from; signed-out callers are refused', async () => {
    const mine = await household('mine');
    const theirs = await household('theirs');
    await addPlant(theirs.A, theirs.hid, theirs.room.Kitchen, 'their-fern');
    await addPlant(mine.A, mine.hid, mine.room.Kitchen, 'my-fern');
    // Naming their household, or their room under my household, changes nothing of theirs.
    expect(await call(mine.A, theirs.hid, theirs.room.Kitchen, theirs.room.Office)).toEqual({ ok: false, error: 'not_in_household' });
    expect(await call(mine.A, mine.hid, theirs.room.Kitchen, mine.room.Office)).toEqual({ ok: true, deleted: false });
    // Moving my plants "into" their room: their room is not mine, so my first room is used instead.
    expect(await call(mine.A, mine.hid, mine.room.Kitchen, theirs.room.Office)).toMatchObject({ deleted: true, fallback: true, moved_to: mine.room['Living Room'] });
    expect(await plantRooms(theirs.hid)).toEqual({ 'their-fern': 'Kitchen' });
    expect(Object.keys(await rooms(theirs.hid))).toHaveLength(7);
    expect(await plantRooms(mine.hid)).toEqual({ 'my-fern': 'Living Room' });

    const r = await anon.rpc('delete_category', { p_household_id: theirs.hid, p_id: theirs.room.Office, p_move_to: theirs.room.Kitchen });
    expect(r.error).not.toBeNull();
    expect(Object.keys(await rooms(theirs.hid))).toHaveLength(7);
    expect(await call(mine.A, mine.hid, mine.room.Office, null as unknown as string)).toEqual({ ok: false, error: 'invalid' });
  });

  it('two members delete the last two rooms at the same moment (two live sessions): one room is always left, with every plant', async () => {
    const { A, B, hid, room } = await household('race');
    for (const [name, id] of Object.entries(room)) if (name !== 'Kitchen' && name !== 'Bedroom') await call(A, hid, id, room.Kitchen);
    await addPlant(A, hid, room.Kitchen, 'k1');
    await addPlant(B, hid, room.Bedroom, 'b1');
    const inSession = (u: TestUser, id: string, to: string, app: string, hold: number) => sqlSession(`begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"${u.id}","role":"authenticated"}', true) is not null;
select public.delete_category('${hid}', '${id}', '${to}');
${hold ? `select pg_sleep(${hold}) is not null;` : ''}
commit;`, app).then((out) => JSON.parse(out.split('\n').find((l) => l.startsWith('{')) ?? '{}') as Answer);
    const app = `delcat-${Date.now()}`;
    const first = inSession(A, room.Kitchen, room.Bedroom, `${app}-1`, 2);
    const until = Date.now() + 8000;
    while (col(`select count(*) from pg_stat_activity where application_name = '${app}-1' and query like '%pg_sleep%' and state = 'active'`)[0] !== '1') {
      if (Date.now() > until) throw new Error('first session never held its transaction');
      await new Promise((r) => setTimeout(r, 50));
    }
    const second = inSession(B, room.Bedroom, room.Kitchen, `${app}-2`, 0);
    const [a, b] = await Promise.all([first, second]);
    expect(a).toMatchObject({ ok: true, deleted: true, moved_to: room.Bedroom });
    expect(b).toEqual({ ok: false, error: 'last_category' });
    expect(Object.keys(await rooms(hid))).toEqual(['Bedroom']);
    expect(await plantRooms(hid)).toEqual({ k1: 'Bedroom', b1: 'Bedroom' });
  });
});
