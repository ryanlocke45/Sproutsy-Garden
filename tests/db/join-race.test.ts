// Joins that race each other, run in two real database sessions. The first session joins and keeps its
// transaction open; the second starts while it is open and must wait for it (the household locks), then
// decide on what the first one did. Regression for: an owner leaving to join someone else while a third
// person was joining the owner's household carried that person's garden away and lost their membership.
import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { col, sqlSession } from './pg';
import { admin, ensureHousehold, newUser, stackUp, type TestUser } from './stack';

type Join = { ok: boolean; household_id?: string; error?: string };
let seq = 0;

/** Runs join_household_with_code as `u` in its own session; with `holdSeconds` the transaction stays open. */
function joinInSession(u: TestUser, code: string, bring: boolean, app: string, holdSeconds = 0): Promise<Join> {
  const script = `begin;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"${u.id}","role":"authenticated"}', true) is not null;
select public.join_household_with_code('${code}', ${bring});
${holdSeconds ? `select pg_sleep(${holdSeconds}) is not null;` : ''}
commit;`;
  return sqlSession(script, app).then((out) => {
    const line = out.split('\n').find((l) => l.startsWith('{'));
    if (!line) throw new Error(`join session failed: ${out}`);
    return JSON.parse(line) as Join;
  });
}

async function waitUntil(what: string, check: () => boolean, ms = 8000): Promise<void> {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (check()) return;
    await new Promise((r) => setTimeout(r, 50));
  }
  throw new Error(`timed out waiting for: ${what}`);
}
const sessionIs = (app: string, cond: string) => () =>
  col(`select count(*) from pg_stat_activity where application_name = '${app}' and ${cond}`)[0] === '1';

/** First join holds its transaction open; the second starts meanwhile and must wait on a lock. */
async function race(first: () => Promise<Join>, firstApp: string, second: () => Promise<Join>, secondApp: string) {
  const p1 = first();
  await waitUntil('first join to be holding its transaction', sessionIs(firstApp, `query like '%pg_sleep%' and state = 'active'`));
  const p2 = second();
  await waitUntil('second join to wait for the first', sessionIs(secondApp, `wait_event_type = 'Lock'`));
  return Promise.all([p1, p2]);
}

async function soloWithPlant(tag: string) {
  const u = await newUser(tag);
  const hid = await ensureHousehold(u, tag.toUpperCase());
  const cat = ((await admin.from('categories').select('id').eq('household_id', hid).limit(1)).data ?? [])[0].id;
  const plant = randomUUID();
  const r = await u.db.from('plants').insert({ id: plant, household_id: hid, category_id: cat, custom_species: `${tag} private`, created_by: u.id });
  if (r.error) throw new Error(r.error.message);
  return { u, hid, plant };
}
async function code(u: TestUser): Promise<string> {
  const { data, error } = await u.db.rpc('create_household_invite');
  if (error) throw new Error(error.message);
  return (data as { code: string }[])[0].code;
}
const membership = async (u: TestUser) => (await admin.from('household_members').select('household_id, role').eq('user_id', u.id)).data ?? [];
const plantHousehold = async (id: string) => (await admin.from('plants').select('household_id').eq('id', id).single()).data?.household_id;
const household = async (id: string) => (await admin.from('households').select('id, dormant').eq('id', id)).data ?? [];

describe.skipIf(!stackUp)('joins racing each other (two live sessions)', { timeout: 60_000 }, () => {
  for (const bring of [true, false]) {
    it(`someone joins A while A leaves to join T (bring plants: ${bring}): A must stay, the joiner keeps everything`, async () => {
      const A = await soloWithPlant('a'), X = await soloWithPlant('x'), T = await soloWithPlant('t');
      const codeA = await code(A.u), codeT = await code(T.u);
      const n = ++seq;
      const [x, a] = await race(
        () => joinInSession(X.u, codeA, true, `race-x-${n}`, 3), `race-x-${n}`,
        () => joinInSession(A.u, codeT, bring, `race-a-${n}`), `race-a-${n}`,
      );
      expect(x).toEqual({ ok: true, household_id: A.hid });
      expect(a).toEqual({ ok: false, error: 'owner_has_members' });
      expect(await membership(X.u)).toEqual([{ household_id: A.hid, role: 'member' }]);
      expect(await membership(A.u)).toEqual([{ household_id: A.hid, role: 'owner' }]);
      expect(await household(A.hid)).toEqual([{ id: A.hid, dormant: false }]);
      expect(await plantHousehold(X.plant)).toBe(A.hid);
      expect(await plantHousehold(A.plant)).toBe(A.hid);
      expect((await T.u.db.from('plants').select('id').in('id', [X.plant, A.plant])).data).toEqual([]);
    });

    it(`A leaves to join T (bring plants: ${bring}) while someone joins A: the joiner is refused and keeps everything`, async () => {
      const A = await soloWithPlant('a'), X = await soloWithPlant('x'), T = await soloWithPlant('t');
      const codeA = await code(A.u), codeT = await code(T.u);
      const n = ++seq;
      const [a, x] = await race(
        () => joinInSession(A.u, codeT, bring, `race-a-${n}`, 3), `race-a-${n}`,
        () => joinInSession(X.u, codeA, true, `race-x-${n}`), `race-x-${n}`,
      );
      expect(a).toEqual({ ok: true, household_id: T.hid });
      expect(x).toEqual({ ok: false, error: 'invalid_code' });
      expect(await membership(X.u)).toEqual([{ household_id: X.hid, role: 'owner' }]);
      expect(await plantHousehold(X.plant)).toBe(X.hid);
      expect(await membership(A.u)).toEqual([{ household_id: T.hid, role: 'member' }]);
      expect(await household(A.hid)).toEqual(bring ? [] : [{ id: A.hid, dormant: true }]);
      expect((await admin.from('household_members').select('user_id').eq('household_id', A.hid)).data).toEqual([]);
      expect((await T.u.db.from('plants').select('id').eq('id', X.plant)).data).toEqual([]);
    });
  }

  it('two owners joining each other at once: no deadlock, one joins and the other is refused', async () => {
    const A = await soloWithPlant('a'), B = await soloWithPlant('b');
    const codeA = await code(A.u), codeB = await code(B.u);
    const n = ++seq;
    const [a, b] = await race(
      () => joinInSession(A.u, codeB, true, `race-a-${n}`, 3), `race-a-${n}`,
      () => joinInSession(B.u, codeA, true, `race-b-${n}`), `race-b-${n}`,
    );
    expect(a).toEqual({ ok: true, household_id: B.hid });
    expect(b).toEqual({ ok: false, error: 'owner_has_members' });
    expect(await membership(B.u)).toEqual([{ household_id: B.hid, role: 'owner' }]);
    expect(await plantHousehold(A.plant)).toBe(B.hid);
    expect(await plantHousehold(B.plant)).toBe(B.hid);
  });

  it('two people racing for the last place: only one gets in', async () => {
    const O = await soloWithPlant('o');
    const members = await Promise.all(['m1', 'm2'].map((t) => soloWithPlant(t)));
    for (const m of members) {
      const r = await m.u.db.rpc('join_household_with_code', { p_code: await code(O.u), p_bring_plants: false });
      expect((r.data as Join).ok).toBe(true);
    }
    const P = await soloWithPlant('p'), Q = await soloWithPlant('q');
    // Two valid codes for the last place (the service role can make a second one).
    const c1 = await code(O.u);
    const c2 = 'R' + c1.slice(1).split('').reverse().join('');
    expect((await admin.from('household_invites').insert({ code: c2, household_id: O.hid, created_by: O.u.id })).error).toBeNull();
    const n = ++seq;
    const [p, q] = await race(
      () => joinInSession(P.u, c1, false, `race-p-${n}`, 3), `race-p-${n}`,
      () => joinInSession(Q.u, c2, false, `race-q-${n}`), `race-q-${n}`,
    );
    expect(p).toEqual({ ok: true, household_id: O.hid });
    expect(q).toEqual({ ok: false, error: 'household_full' });
    expect((await admin.from('household_members').select('user_id').eq('household_id', O.hid)).data).toHaveLength(4);
  });
});
