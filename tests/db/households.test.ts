// Household sharing against the live local database: creating a household, invite codes, joining (with and
// without bringing plants), the 4-person limit, the wrong-code limit, leaving and removing people.
import { randomUUID } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { admin, ensureHousehold, newUser, stackUp, type TestUser } from './stack';

const DEFAULT_CATEGORIES = [
  ['Living Room', false],
  ['Kitchen', false],
  ['Bedroom', false],
  ['Bathroom', false],
  ['Office', false],
  ['Outdoor Garden', true],
  ['Greenhouse', true],
] as const;

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const randomCode = () => Array.from({ length: 8 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join('');

type Join = { ok: boolean; household_id?: string; error?: string };

async function invite(u: TestUser): Promise<{ code: string; expires_at: string }> {
  const { data, error } = await u.db.rpc('create_household_invite');
  if (error) throw new Error(`create_household_invite failed: ${error.message}`);
  return (Array.isArray(data) ? data[0] : data) as { code: string; expires_at: string };
}
async function join(u: TestUser, code: string, bring: boolean): Promise<Join> {
  const { data, error } = await u.db.rpc('join_household_with_code', { p_code: code, p_bring_plants: bring });
  if (error) throw new Error(`join_household_with_code failed: ${error.message}`);
  return data as Join;
}
async function categoriesOf(householdId: string) {
  const { data } = await admin.from('categories').select('id, name, is_outdoor, position').eq('household_id', householdId).order('position');
  return data ?? [];
}
async function membership(u: TestUser) {
  const { data } = await admin.from('household_members').select('household_id, role, display_name').eq('user_id', u.id);
  return data ?? [];
}
async function addPlant(u: TestUser, householdId: string, categoryId: string, nickname: string) {
  const id = randomUUID();
  const { error } = await u.db.from('plants').insert({ id, household_id: householdId, category_id: categoryId, custom_species: 'Pothos', nickname, created_by: u.id });
  if (error) throw new Error(`plant insert failed: ${error.message}`);
  return id;
}

describe.skipIf(!stackUp)('households (live local database)', { timeout: 60_000 }, () => {
  let A: TestUser, B: TestUser, C: TestUser, D: TestUser, E: TestUser, G: TestUser;
  let hA = '', hB = '', hC = '', hD = '';
  let aPlant = '';
  let bCode = '';

  beforeAll(async () => {
    [A, B, C, D, E, G] = await Promise.all(['a', 'b', 'c', 'd', 'e', 'g'].map((t) => newUser(t)));
  });

  describe('ensure_household', () => {
    it('creates a household named Our Garden with the 7 default categories in order, and the caller as owner', async () => {
      hA = await ensureHousehold(A, '  Alice  ');
      const { data: h } = await admin.from('households').select('name, owner_id, dormant').eq('id', hA).single();
      expect(h).toEqual({ name: 'Our Garden', owner_id: A.id, dormant: false });
      const cats = await categoriesOf(hA);
      expect(cats.map((c) => [c.name, c.is_outdoor])).toEqual(DEFAULT_CATEGORIES.map(([n, o]) => [n, o]));
      expect(cats.map((c) => c.position)).toEqual([0, 1, 2, 3, 4, 5, 6]);
      expect(await membership(A)).toEqual([{ household_id: hA, role: 'owner', display_name: 'Alice' }]);
    });

    it('is idempotent: calling it again returns the same household and adds no categories', async () => {
      expect(await ensureHousehold(A, 'Someone else')).toBe(hA);
      expect(await categoriesOf(hA)).toHaveLength(7);
      expect((await membership(A))[0].display_name).toBe('Alice');
      const { data } = await admin.from('households').select('id').eq('owner_id', A.id);
      expect(data).toHaveLength(1);
    });

    it('falls back to the part of the email before @ when no display name is given', async () => {
      hB = await ensureHousehold(B, '   ');
      expect((await membership(B))[0].display_name).toBe(B.email.split('@')[0].slice(0, 40));
    });

    it('cuts a long display name to 40 characters', async () => {
      hD = await ensureHousehold(D, 'x'.repeat(60));
      expect((await membership(D))[0].display_name).toBe('x'.repeat(40));
    });

    it('my_household_id returns the caller\'s household', async () => {
      expect((await A.db.rpc('my_household_id')).data).toBe(hA);
    });
  });

  describe('invites', () => {
    it('a code is 8 characters without look-alikes and expires 7 days later', async () => {
      const before = Date.now();
      const inv = await invite(A);
      expect(inv.code).toMatch(/^[A-HJ-NP-Z2-9]{8}$/);
      expect(inv.code).not.toMatch(/[ILO01]/);
      const days = (new Date(inv.expires_at).getTime() - before) / 86_400_000;
      expect(days).toBeGreaterThan(6.99);
      expect(days).toBeLessThan(7.01);
      const cur = await A.db.rpc('current_household_invite');
      expect((cur.data as { code: string }[])[0].code).toBe(inv.code);
    });

    it('a new code cancels the owner\'s unused one', async () => {
      const first = await invite(A);
      const second = await invite(A);
      expect(second.code).not.toBe(first.code);
      expect((await join(G, first.code, false))).toEqual({ ok: false, error: 'invalid_code' });
      const cur = await A.db.rpc('current_household_invite');
      expect((cur.data as { code: string }[]).map((r) => r.code)).toEqual([second.code]);
    });
  });

  describe('joining', () => {
    it('B joins A without bringing plants: B sees A\'s plants and B\'s old household is dormant', async () => {
      aPlant = await addPlant(A, hA, (await categoriesOf(hA))[0].id, 'Fern of A');
      const bCats = await categoriesOf(hB);
      await addPlant(B, hB, bCats[2].id, 'Cactus of B');
      const inv = await invite(A);
      bCode = inv.code;
      const res = await join(B, inv.code.slice(0, 4).toLowerCase() + '-' + inv.code.slice(4), false);
      expect(res).toEqual({ ok: true, household_id: hA });
      expect(await membership(B)).toEqual([{ household_id: hA, role: 'member', display_name: B.email.split('@')[0].slice(0, 40) }]);
      const { data: seen } = await B.db.from('plants').select('id, nickname');
      expect(seen).toEqual([{ id: aPlant, nickname: 'Fern of A' }]);
      const { data: old } = await admin.from('households').select('dormant, owner_id').eq('id', hB).single();
      expect(old).toEqual({ dormant: true, owner_id: B.id });
      expect(await categoriesOf(hB)).toHaveLength(7);
      const { data: inv2 } = await admin.from('household_invites').select('used_by, used_at').eq('code', inv.code).single();
      expect(inv2?.used_by).toBe(B.id);
      expect(inv2?.used_at).not.toBeNull();
      // A and B see each other in the member list.
      const { data: members } = await B.db.from('household_members').select('user_id, role');
      expect((members ?? []).map((m) => m.user_id).sort()).toEqual([A.id, B.id].sort());
    });

    it('a member can edit a plant someone else created with an upsert that leaves created_by out', async () => {
      // Sync contract: upserts never send created_by. The column default (auth.uid()) fills it on insert, and
      // on conflict the original creator is kept. Sending someone else's created_by is refused (insert policy).
      const { data: row } = await admin.from('plants').select('id, household_id, category_id, custom_species').eq('id', aPlant).single();
      expect((await B.db.from('plants').upsert({ ...row, nickname: 'Fern' }, { onConflict: 'id' })).error).toBeNull();
      expect((await admin.from('plants').select('nickname, created_by').eq('id', aPlant).single()).data).toEqual({ nickname: 'Fern', created_by: A.id });
      expect((await B.db.from('plants').upsert({ ...row, created_by: A.id }, { onConflict: 'id' })).error?.code).toBe('42501');
    });

    it('a used code cannot be used again', async () => {
      expect(await join(C, bCode, false)).toEqual({ ok: false, error: 'invalid_code' });
      expect(await membership(C)).toEqual([]);
    });

    it('a member cannot create codes and gets already_member when trying to join', async () => {
      expect((await B.db.rpc('create_household_invite')).error?.message).toBe('not_owner');
      const inv = await invite(A);
      expect(await join(B, inv.code, false)).toEqual({ ok: false, error: 'already_member' });
    });

    it('C joins bringing plants: "kitchen" merges into A\'s Kitchen, other rooms, events and photos move too', async () => {
      hC = await ensureHousehold(C, 'Carol');
      const lower = randomUUID();
      const balcony = randomUUID();
      expect((await C.db.from('categories').insert([
        { id: lower, household_id: hC, name: 'kitchen', is_outdoor: false, position: 7 },
        { id: balcony, household_id: hC, name: 'Balcony', is_outdoor: true, position: 8 },
      ])).error).toBeNull();
      const cPlant = await addPlant(C, hC, lower, 'Basil of C');
      const cPlant2 = await addPlant(C, hC, balcony, 'Tomato of C');
      const kitchenC = (await categoriesOf(hC)).find((c) => c.name === 'Kitchen')!.id;
      const cPlant3 = await addPlant(C, hC, kitchenC, 'Mint of C');
      const ev = randomUUID();
      const ph = randomUUID();
      expect((await C.db.from('care_events').insert({ id: ev, household_id: hC, plant_id: cPlant, kind: 'watered', occurred_on: '2026-12-01', created_by: C.id })).error).toBeNull();
      expect((await C.db.from('plant_photos').insert({ id: ph, household_id: hC, plant_id: cPlant, path: `${cPlant}/${ph}.jpg`, thumb_path: `${cPlant}/${ph}_thumb.jpg`, taken_at: new Date().toISOString(), created_by: C.id })).error).toBeNull();

      const inv = await invite(A);
      expect(await join(C, inv.code, true)).toEqual({ ok: true, household_id: hA });

      const cats = await categoriesOf(hA);
      const kitchens = cats.filter((c) => c.name.toLowerCase() === 'kitchen');
      expect(kitchens).toHaveLength(1);
      expect(kitchens[0].name).toBe('Kitchen');
      expect(cats.map((c) => c.name)).toEqual([...DEFAULT_CATEGORIES.map(([n]) => n), 'Balcony']);
      expect(new Set(cats.map((c) => c.position)).size).toBe(cats.length);
      const { data: plants } = await admin.from('plants').select('id, household_id, category_id').in('id', [cPlant, cPlant2, cPlant3]);
      const byId = new Map((plants ?? []).map((p) => [p.id, p]));
      expect(byId.get(cPlant)).toEqual({ id: cPlant, household_id: hA, category_id: kitchens[0].id });
      expect(byId.get(cPlant3)).toEqual({ id: cPlant3, household_id: hA, category_id: kitchens[0].id });
      expect(byId.get(cPlant2)).toEqual({ id: cPlant2, household_id: hA, category_id: balcony });
      expect((await admin.from('care_events').select('household_id').eq('id', ev).single()).data?.household_id).toBe(hA);
      expect((await admin.from('plant_photos').select('household_id, path').eq('id', ph).single()).data).toEqual({ household_id: hA, path: `${cPlant}/${ph}.jpg` });
      // The old household is gone, with no categories left behind.
      expect((await admin.from('households').select('id').eq('id', hC)).data).toEqual([]);
      expect(await categoriesOf(hC)).toEqual([]);
      expect(await membership(C)).toEqual([{ household_id: hA, role: 'member', display_name: 'Carol' }]);
      // A sees C's plants.
      expect(((await A.db.from('plants').select('id').eq('id', cPlant)).data ?? []).length).toBe(1);
    });

    it('a 4th person joins; then the household is full: no new codes, and a 5th person gets household_full', async () => {
      const inv = await invite(A);
      expect(await join(D, inv.code, false)).toEqual({ ok: true, household_id: hA });
      expect((await A.db.rpc('create_household_invite')).error?.message).toBe('household_full');
      // A code made before the household filled up still can't let a 5th person in.
      await ensureHousehold(E);
      const late = randomCode();
      expect((await admin.from('household_invites').insert({ code: late, household_id: hA, created_by: A.id })).error).toBeNull();
      expect(await join(E, late, false)).toEqual({ ok: false, error: 'household_full' });
      expect(await membership(E)).toEqual([expect.objectContaining({ role: 'owner' })]);
      expect((await admin.from('household_invites').select('used_at').eq('code', late).single()).data?.used_at).toBeNull();
    });

    it('an owner whose household has other people in it gets owner_has_members', async () => {
      const x = await newUser('x');
      const y = await newUser('y');
      await ensureHousehold(x);
      await ensureHousehold(y);
      expect((await join(y, (await invite(x)).code, false)).ok).toBe(true);
      const other = await newUser('z');
      await ensureHousehold(other);
      expect(await join(x, (await invite(other)).code, false)).toEqual({ ok: false, error: 'owner_has_members' });
    });

    it('the 11th wrong code in an hour gets too_many_attempts, even with a valid code', async () => {
      await ensureHousehold(G);
      const { data: prior } = await admin.from('join_attempts').select('user_id').eq('user_id', G.id);
      const already = (prior ?? []).length; // G tried one cancelled code above
      for (let i = already; i < 10; i++) {
        expect(await join(G, `NOPE${String(i).padStart(4, '0')}`, false)).toEqual({ ok: false, error: 'invalid_code' });
      }
      const fresh = await newUser('h');
      await ensureHousehold(fresh);
      const good = await invite(fresh);
      expect(await join(G, 'ZZZZZZZZ', false)).toEqual({ ok: false, error: 'too_many_attempts' });
      expect(await join(G, good.code, false)).toEqual({ ok: false, error: 'too_many_attempts' });
      // Attempts older than an hour no longer count; older than a day are pruned.
      await admin.from('join_attempts').update({ attempted_at: new Date(Date.now() - 2 * 86_400_000).toISOString() }).eq('user_id', G.id);
      expect(await join(G, good.code, false)).toEqual({ ok: true, household_id: expect.any(String) });
      expect((await admin.from('join_attempts').select('user_id').eq('user_id', G.id)).data).toEqual([]);
    });
  });

  describe('renaming', () => {
    it('any member can rename the household; names are trimmed and limited to 60 characters', async () => {
      expect((await B.db.rpc('rename_household', { p_name: '  Our Jungle  ' })).error).toBeNull();
      expect((await admin.from('households').select('name').eq('id', hA).single()).data?.name).toBe('Our Jungle');
      expect((await B.db.rpc('rename_household', { p_name: '   ' })).error?.message).toBe('invalid_name');
      expect((await B.db.rpc('rename_household', { p_name: 'x'.repeat(61) })).error?.message).toBe('invalid_name');
    });

    it('set_display_name changes only the caller\'s own name', async () => {
      expect((await B.db.rpc('set_display_name', { p_name: ' Bob ' })).error).toBeNull();
      expect((await membership(B))[0].display_name).toBe('Bob');
      expect((await membership(A))[0].display_name).toBe('Alice');
      expect((await B.db.rpc('set_display_name', { p_name: 'x'.repeat(41) })).error?.message).toBe('invalid_name');
    });

    it('nobody can change households or members directly', async () => {
      expect((await B.db.from('households').update({ name: 'Hacked' }).eq('id', hA)).error).not.toBeNull();
      expect((await B.db.from('household_members').update({ role: 'owner' }).eq('user_id', B.id)).error).not.toBeNull();
      expect((await B.db.from('household_members').delete().eq('user_id', A.id)).error).not.toBeNull();
      expect((await admin.from('households').select('name').eq('id', hA).single()).data?.name).toBe('Our Jungle');
    });
  });

  describe('leaving and removing', () => {
    it('the owner gets owner_cannot_leave while others remain', async () => {
      expect((await A.db.rpc('leave_household')).error?.message).toBe('owner_cannot_leave');
      expect((await membership(A))[0]).toMatchObject({ household_id: hA, role: 'owner' });
    });

    it('B leaves: back in B\'s own formerly dormant household, and can no longer read A\'s plants', async () => {
      const res = await B.db.rpc('leave_household');
      expect(res.error).toBeNull();
      expect(res.data).toBe(hB);
      expect(await membership(B)).toEqual([{ household_id: hB, role: 'owner', display_name: 'Bob' }]);
      expect((await admin.from('households').select('dormant').eq('id', hB).single()).data?.dormant).toBe(false);
      expect((await B.db.rpc('my_household_id')).data).toBe(hB);
      const { data: seen } = await B.db.from('plants').select('id, nickname');
      expect(seen).toEqual([expect.objectContaining({ nickname: 'Cactus of B' })]);
      expect((await B.db.from('plants').select('id').eq('id', aPlant)).data).toEqual([]);
      // The shared garden stays with the household.
      expect(((await admin.from('plants').select('id').eq('household_id', hA)).data ?? []).length).toBe(4);
    });

    it('only the owner can remove someone, and only a member of the owner\'s household', async () => {
      expect((await C.db.rpc('remove_household_member', { p_user_id: D.id })).error?.message).toBe('not_owner');
      expect((await A.db.rpc('remove_household_member', { p_user_id: B.id })).error?.message).toBe('not_member');
      expect((await A.db.rpc('remove_household_member', { p_user_id: A.id })).error?.message).toBe('not_member');
      expect((await membership(D))[0].household_id).toBe(hA);
    });

    it('a removed member whose old household was deleted gets a fresh household with the default categories', async () => {
      expect((await A.db.rpc('remove_household_member', { p_user_id: C.id })).error).toBeNull();
      const m = await membership(C);
      expect(m).toEqual([{ household_id: expect.any(String), role: 'owner', display_name: 'Carol' }]);
      expect(m[0].household_id).not.toBe(hA);
      expect((await categoriesOf(m[0].household_id)).map((c) => c.name)).toEqual(DEFAULT_CATEGORIES.map(([n]) => n));
      expect((await C.db.from('plants').select('id')).data).toEqual([]);
    });

    it('a removed member with a dormant household goes back to it', async () => {
      expect((await A.db.rpc('remove_household_member', { p_user_id: D.id })).error).toBeNull();
      expect(await membership(D)).toEqual([{ household_id: hD, role: 'owner', display_name: 'x'.repeat(40) }]);
      expect((await admin.from('households').select('dormant').eq('id', hD).single()).data?.dormant).toBe(false);
    });

    it('once alone, the owner may invite again', async () => {
      expect((await A.db.rpc('create_household_invite')).error).toBeNull();
    });
  });

  describe('accounts', () => {
    it('deleting the account of someone who owns a household is refused, and the shared garden stays', async () => {
      const O = await newUser('owner');
      const M = await newUser('member');
      const hO = await ensureHousehold(O, 'Olive');
      await ensureHousehold(M, 'Max');
      expect((await join(M, (await invite(O)).code, false)).ok).toBe(true);
      const plant = await addPlant(M, hO, (await categoriesOf(hO))[0].id, 'Shared fern');

      const del = await admin.auth.admin.deleteUser(O.id);
      expect(del.error).not.toBeNull();
      expect((await admin.auth.admin.getUserById(O.id)).data.user?.id).toBe(O.id);
      expect((await admin.from('households').select('id').eq('id', hO)).data).toEqual([{ id: hO }]);
      expect((await membership(M))[0].household_id).toBe(hO);
      expect((await M.db.from('plants').select('id').eq('id', plant)).data).toEqual([{ id: plant }]);
    });
  });
});
