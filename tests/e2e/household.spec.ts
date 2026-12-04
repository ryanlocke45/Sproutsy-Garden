import { devices, expect, test, type Browser, type BrowserContext, type Page, type TestInfo } from '@playwright/test';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { copy } from '../../src/copy';
import { TEST_EMAIL_DOMAIN, admin, createConfirmedUser, deleteTestUsers, stack } from './stack';

const PASSWORD = 'Sproutsy-2026';
const created: string[] = [];
let counter = 0;

function uniqueEmail(tag: string): string {
  const email = `hh-${tag}-${Date.now()}-${counter++}-${Math.random().toString(36).slice(2, 6)}@${TEST_EMAIL_DOMAIN}`;
  created.push(email);
  return email;
}

test.afterAll(async () => { await deleteTestUsers(created); });

// Same rule as the auth tests: a page error, console error or console warning the test did not expect fails it.
// Each page keeps its own list; a message is allowed by its text and the address that caused it.
const watched: { name: string; problems: string[] }[] = [];
function watch(page: Page, name: string): string[] {
  const problems: string[] = [];
  watched.push({ name, problems });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.name} @ -`));
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') problems.push(`${m.type()}: ${m.text()} @ ${m.location().url}`);
  });
  return problems;
}
test.beforeEach(() => { watched.length = 0; });
test.afterEach(() => { for (const w of watched) expect(w.problems, w.name).toEqual([]); });
/** Removes the expected messages from a page's list (by text and address). */
function allow(page: Page, re: RegExp) {
  const w = watched.find((x) => x.name === pageNames.get(page));
  if (w) w.problems.splice(0, w.problems.length, ...w.problems.filter((p) => !re.test(p)));
}
const pageNames = new WeakMap<Page, string>();
// The browser itself logs requests that fail while the phone is offline (a realtime socket that can't connect offline
// is logged with ERR_INTERNET_DISCONNECTED too).
const OFFLINE_NOISE = /net::ERR_INTERNET_DISCONNECTED|Failed to load resource/;

const escaped = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/**
 * The one message a page that is closed (or reloaded) right after it loaded may log, and only during that step.
 * Proven cause (fix round 4, a stack trace of WebSocket.close taken in this suite): supabase-js's realtime socket
 * (@supabase/phoenix 0.4.5, Socket's `pagehide` listener -> disconnect -> teardown -> WebSocket.close) closes itself when
 * the page goes away. If that is within about 200 ms of the page loading, the socket is still connecting, and Chromium
 * logs this warning for it, with supabase-js as its address. It is not the app's sync closing a channel: in the same
 * runs no other close of a connecting socket happened (sign-in, reloads, household switches, sign-out). Allowed only
 * while the page is being closed, so a socket closed at any other time (a sync that subscribes and unsubscribes in a
 * loop, for example) still fails the test.
 */
// Built on first use, not when the spec loads: listing the tests must not need the local stack.
const realtimeClosedOnPagehide = (): RegExp => new RegExp(
  `^warning: WebSocket connection to '${escaped(stack().url.replace(/^http/, 'ws'))}/realtime/v1/websocket\\?[^']*' failed: `
  + 'WebSocket is closed before the connection is established\\. @ [^ ]*/node_modules/\\.vite/deps/@supabase_supabase-js\\.js(\\?v=\\w+)?$',
);
/** Runs a step that makes the page go away (closing its context) and allows only that warning, only from that step. */
async function pageGoesAway(page: Page, step: () => Promise<void>) {
  const w = watched.find((x) => x.name === pageNames.get(page));
  const from = w ? w.problems.length : 0;
  await step();
  const expected = realtimeClosedOnPagehide();
  if (w) w.problems.splice(from, w.problems.length - from, ...w.problems.slice(from).filter((p) => !expected.test(p)));
}

const onlyPixel = (info: TestInfo) => test.skip(info.project.name !== 'pixel', 'a two-person flow: run once, on the Pixel project');

async function newPerson(browser: Browser, info: TestInfo, who: string, device: 'iPhone 14' | 'Pixel 7'): Promise<Page> {
  const { defaultBrowserType: _ignored, ...descriptor } = devices[device];
  const context: BrowserContext = await browser.newContext({ ...descriptor, baseURL: info.project.use.baseURL });
  const page = await context.newPage();
  pageNames.set(page, who);
  watch(page, who);
  return page;
}

async function signUp(page: Page, email: string, name: string) {
  await page.goto('/');
  await page.getByRole('button', { name: copy.auth.switchToSignUp }).click();
  await page.getByLabel(copy.auth.displayName).fill(name);
  await page.getByLabel(copy.auth.email).fill(email);
  await page.getByLabel(copy.auth.password, { exact: true }).fill(PASSWORD);
  // The first sync run, answered up to its last request: the household check, made after the pull has written the phone
  // copy. (Waiting only for the member list, the pull's last request, let a test read the phone copy before it was
  // written, or go offline while the check was on its way.)
  const sync = page.waitForResponse((r) => /\/rpc\/my_household_id/.test(r.url()) && r.ok());
  await page.getByRole('button', { name: copy.auth.createAccount, exact: true }).click();
  await expect(page.getByText(copy.home.empty)).toBeVisible();
  await sync;
}

async function openHousehold(page: Page) {
  await page.getByRole('navigation', { name: copy.nav.label }).getByRole('link', { name: copy.nav.profile }).click();
  await page.getByRole('link', { name: copy.profile.household }).click();
  await expect(page.getByRole('heading', { name: copy.household.title, level: 1 })).toBeVisible();
}

async function signedInClient(email: string): Promise<SupabaseClient> {
  const s = stack();
  const client = createClient(s.url, s.anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await client.auth.signInWithPassword({ email, password: PASSWORD });
  if (error) throw new Error(`test sign-in failed: ${error.message}`);
  return client;
}

/** A person made through the API: signed up, in their own household, and signed in. */
async function apiPerson(tag: string, name: string) {
  const email = uniqueEmail(tag);
  await createConfirmedUser(email, PASSWORD);
  const client = await signedInClient(email);
  const { data: householdId, error } = await client.rpc('ensure_household', { p_display_name: name });
  if (error) throw new Error(`ensure_household failed: ${error.message}`);
  const { data: user } = await client.auth.getUser();
  return { email, client, householdId: householdId as string, userId: user.user!.id };
}

async function inviteCode(client: SupabaseClient): Promise<string> {
  const { data, error } = await client.rpc('create_household_invite');
  if (error) throw new Error(`invite failed: ${error.message}`);
  return (data as { code: string }[])[0].code;
}

async function userId(email: string): Promise<string> {
  const { data, error } = await admin().auth.admin.listUsers({ page: 1, perPage: 200 });
  if (error) throw new Error(error.message);
  const u = data.users.find((x) => x.email === email);
  if (!u) throw new Error('no such test user');
  return u.id;
}

/** Looks inside the phone copy (IndexedDB) through the app's own modules. */
const localGarden = (page: Page) => page.evaluate(async () => {
  const load = (path: string) => import(/* @vite-ignore */ path);
  const db = await load('/src/lib/local/db.ts');
  const key = Object.keys(localStorage).find((k) => k.startsWith('plant_household_'));
  const householdId = key ? localStorage.getItem(key)! : '';
  const snap = await db.localAll(householdId);
  return {
    householdId,
    categories: snap.categories.length,
    plants: snap.plants.map((p: { nickname: string | null }) => p.nickname),
    events: snap.events.length,
    eventPlants: snap.events.map((e: { plantId: string }) => e.plantId),
    members: snap.members.map((m: { displayName: string; role: string }) => `${m.displayName}:${m.role}`).sort(),
  };
});

/** Puts one plant (and, with `water`, one watering) in the phone copy and the outbox, then sends the outbox: the app's own write path. */
const seedPlant = (page: Page, nickname: string, water: boolean) => page.evaluate(async ([nick, doWater]) => {
  const load = (path: string) => import(/* @vite-ignore */ path);
  const db = await load('/src/lib/local/db.ts');
  const outbox = await load('/src/lib/local/outbox.ts');
  const sync = await load('/src/lib/local/sync.ts');
  const sb = await load('/src/lib/supabase.ts');
  const key = Object.keys(localStorage).find((k) => k.startsWith('plant_household_'))!;
  const householdId = localStorage.getItem(key)!;
  const snap = await db.localAll(householdId);
  const now = new Date().toISOString();
  const plantId = crypto.randomUUID();
  const { data } = await sb.supabase.auth.getUser();
  const uid = data.user!.id;
  const plant = {
    id: plantId, householdId, categoryId: snap.categories[0].id, speciesId: null, customSpecies: 'Monstera', nickname: nick,
    acquiredOn: '2026-12-01', acquiredPrecision: 'day', waterEveryDays: 7, snoozedUntil: null, notes: '', coverPhotoId: null,
    archivedAt: null, createdBy: uid, createdAt: now, updatedAt: now,
  };
  await db.localPut('plants', plant);
  const toSnake = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`), v]));
  const ops: { kind: 'upsert'; table: 'plants' | 'care_events'; row: Record<string, unknown> }[] = [{ kind: 'upsert', table: 'plants', row: toSnake(plant) }];
  if (doWater) {
    const event = { id: crypto.randomUUID(), householdId, plantId, kind: 'watered', occurredOn: '2026-12-04', note: null, createdBy: uid, createdAt: now };
    await db.localPut('care_events', event);
    ops.push({ kind: 'upsert', table: 'care_events', row: toSnake(event) });
  }
  await outbox.enqueue(ops);
  await sync.drainOutbox(sb.realRemote);
  return plantId;
}, [nickname, water] as const);

/** Waters an existing plant through the app's own write path (phone copy, outbox, send). */
const waterPlant = (page: Page, plantId: string) => page.evaluate(async (id) => {
  const load = (path: string) => import(/* @vite-ignore */ path);
  const db = await load('/src/lib/local/db.ts');
  const outbox = await load('/src/lib/local/outbox.ts');
  const sync = await load('/src/lib/local/sync.ts');
  const sb = await load('/src/lib/supabase.ts');
  const key = Object.keys(localStorage).find((k) => k.startsWith('plant_household_'))!;
  const householdId = localStorage.getItem(key)!;
  const { data } = await sb.supabase.auth.getUser();
  const now = new Date().toISOString();
  const event = { id: crypto.randomUUID(), householdId, plantId: id, kind: 'watered', occurredOn: '2026-12-04', note: null, createdBy: data.user!.id, createdAt: now };
  await db.localPut('care_events', event);
  await outbox.enqueue([{ kind: 'upsert', table: 'care_events', row: { id: event.id, household_id: householdId, plant_id: id, kind: 'watered', occurred_on: '2026-12-04', note: null, created_at: now } }]);
  await sync.drainOutbox(sb.realRemote);
}, plantId);

/** How many rows of a household are still anywhere in the phone copy (plants, events, categories), read straight from IndexedDB. */
const rowsOfHousehold = (page: Page, householdId: string) => page.evaluate((hid) => new Promise<number>((resolve, reject) => {
  const open = indexedDB.open('plant-app');
  open.onerror = () => reject(open.error);
  open.onsuccess = () => {
    const db = open.result;
    const stores = ['categories', 'plants', 'care_events', 'plant_photos', 'members'];
    const tx = db.transaction(stores, 'readonly');
    let n = 0; let left = stores.length;
    for (const s of stores) {
      const r = tx.objectStore(s).getAll();
      r.onsuccess = () => { n += (r.result as { householdId: string }[]).filter((x) => x.householdId === hid).length; if (--left === 0) { db.close(); resolve(n); } };
    }
  };
}), householdId);

/** A change the cloud keeps refusing, held on the phone (as in the auth tests). */
const seedHeld = (page: Page) => page.evaluate(() => new Promise<void>((resolve, reject) => {
  const open = indexedDB.open('plant-app');
  open.onerror = () => reject(open.error);
  open.onsuccess = () => {
    const db = open.result;
    const tx = db.transaction('outbox', 'readwrite');
    tx.objectStore('outbox').add({ op: { kind: 'delete', table: 'plants', id: 'p-held-0' }, attempts: 5, held: true, rowId: 'p-held-0' });
    tx.oncomplete = () => { db.close(); window.dispatchEvent(new Event('plant:outbox-changed')); resolve(); };
    tx.onerror = () => reject(tx.error);
  };
}));

const joinWith = async (page: Page, code: string) => {
  await page.getByLabel(copy.household.codeInput).fill(code);
  await page.getByRole('button', { name: copy.household.joinButton, exact: true }).click();
};

test('invite, join with plants, shared watering, then removal gives the person their own garden back', async ({ browser }, info) => {
  onlyPixel(info);
  // Two people at once: A on an iPhone profile, B on a Pixel profile (this test runs in the `pixel` project only).
  const a = await newPerson(browser, info, 'A (iphone)', 'iPhone 14');
  const b = await newPerson(browser, info, 'B (pixel)', 'Pixel 7');
  await signUp(a, uniqueEmail('a'), 'Ana');
  await signUp(b, uniqueEmail('b'), 'Ben');

  // A invites.
  await openHousehold(a);
  await a.getByRole('button', { name: copy.household.inviteButton, exact: true }).click();
  const code = (await a.getByTestId('invite-code').innerText()).trim();
  expect(code).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/);

  // B has one plant, joins and chooses Bring them.
  const fernId = await seedPlant(b, 'Ben fern', false);
  const bOwn = await localGarden(b);
  expect(bOwn.plants).toEqual(['Ben fern']);
  expect(bOwn.categories).toBe(7);
  await openHousehold(b);
  await joinWith(b, code);
  await expect(b.getByRole('dialog', { name: copy.household.bringTitle(1) })).toBeVisible();
  await b.getByRole('button', { name: copy.household.bring, exact: true }).click();
  await expect(b.getByText(copy.household.joinedNote)).toBeVisible();

  // B's plant is in A's local garden (A hears of it through realtime), and B now works in A's household.
  await expect.poll(async () => (await localGarden(a)).plants, { timeout: 8000 }).toEqual(['Ben fern']);
  await expect.poll(async () => (await localGarden(b)).householdId).toBe((await localGarden(a)).householdId);
  expect((await localGarden(b)).plants).toEqual(['Ben fern']);
  await expect(b.getByText('Ana', { exact: false }).first()).toBeVisible();
  await expect.poll(async () => (await localGarden(b)).members).toEqual(['Ana:owner', 'Ben:member']);

  // B waters; A's phone copy has the watering within 5 s.
  // B waters the plant B brought into the shared garden, and A's phone copy has that watering on that plant.
  expect((await localGarden(a)).eventPlants).not.toContain(fernId);
  await waterPlant(b, fernId);
  await expect.poll(async () => (await localGarden(a)).eventPlants, { timeout: 5000 }).toContain(fernId);

  // A removes B (after confirming).
  await a.reload();
  await openHousehold(a);
  await a.getByRole('button', { name: copy.household.remove('Ben') }).click();
  await a.getByRole('dialog').getByRole('button', { name: copy.household.removeConfirm, exact: true }).click();
  await expect(a.getByText('Ben', { exact: false })).toHaveCount(0);

  // B's app notices when it is next online or reopened: its phone copy is B's own garden again, with default categories.
  const aHousehold = (await localGarden(a)).householdId;
  await b.context().setOffline(true);
  await b.context().setOffline(false);
  await expect.poll(async () => (await localGarden(b)).householdId, { timeout: 15_000 }).not.toBe(aHousehold);
  await expect.poll(async () => (await localGarden(b)).categories).toBe(7); // its default categories, once pulled
  const back = await localGarden(b);
  expect(back.plants).toEqual([]); // the plants B brought stay in A's garden
  expect(back.events).toBe(0);
  await expect.poll(async () => (await localGarden(b)).members).toEqual(['Ben:owner']);
  expect((await localGarden(a)).plants).toEqual(['Ben fern']);
  await expect(b.getByText(copy.household.removedCalm)).toBeVisible(); // a calm, lasting notice: nothing was lost
  allow(b, OFFLINE_NOISE);
  await a.context().close(); await b.context().close();
});

test('a wrong code, a code that is too short, and too many tries each show their own message', async ({ page }, info) => {
  onlyPixel(info);
  watch(page, 'page'); pageNames.set(page, 'page');
  const email = uniqueEmail('wrong');
  await signUp(page, email, 'Wren');
  await openHousehold(page);

  await joinWith(page, 'ABCD-2345');
  await expect(page.getByText(copy.household.errors.invalid_code)).toBeVisible();
  await joinWith(page, 'abc');
  await expect(page.getByText(copy.household.errors.invalid_code)).toBeVisible();

  // 10 failed tries in the last hour (seeded the way the database records them); the next one is refused.
  const uid = await userId(email);
  const rows = Array.from({ length: 10 }, () => ({ user_id: uid }));
  const { error } = await admin().from('join_attempts').insert(rows);
  expect(error).toBeNull();
  await joinWith(page, 'ABCD-2346');
  await expect(page.getByText(copy.household.errors.too_many_attempts)).toBeVisible();
});

test('the fifth person gets the household-full message', async ({ page }, info) => {
  onlyPixel(info);
  watch(page, 'page'); pageNames.set(page, 'page');
  const owner = await apiPerson('full-owner', 'Olive');
  const code = await inviteCode(owner.client);
  // Three more places taken straight in the database, so the code still works but the household has 4 people.
  for (let i = 0; i < 3; i++) {
    const m = await apiPerson(`full-m${i}`, `M${i}`);
    const { data: own } = await admin().from('household_members').select('id').eq('user_id', m.userId).single();
    await admin().from('household_members').delete().eq('id', own!.id);
    const { error } = await admin().from('household_members').insert({ household_id: owner.householdId, user_id: m.userId, role: 'member', display_name: `M${i}` });
    expect(error).toBeNull();
  }
  await signUp(page, uniqueEmail('fifth'), 'Fern');
  await openHousehold(page);
  await joinWith(page, code);
  await expect(page.getByText(copy.household.errors.household_full)).toBeVisible();
});

test('an owner with people in the household cannot join another one', async ({ page }, info) => {
  onlyPixel(info);
  watch(page, 'page'); pageNames.set(page, 'page');
  const email = uniqueEmail('owner');
  await signUp(page, email, 'Olga');
  const own = await signedInClient(email);
  const member = await apiPerson('owner-member', 'Max');
  const { data: j } = await member.client.rpc('join_household_with_code', { p_code: await inviteCode(own), p_bring_plants: false });
  expect((j as { ok: boolean }).ok).toBe(true);
  const other = await apiPerson('owner-other', 'Otto');

  await page.reload();
  await openHousehold(page);
  await expect(page.getByText('Max', { exact: false }).first()).toBeVisible();
  await joinWith(page, await inviteCode(other.client));
  await expect(page.getByText(copy.household.errors.owner_has_members)).toBeVisible();
});

test('a member who types the code in lowercase without the dash joins, then leaves and gets their own garden back', async ({ browser }, info) => {
  onlyPixel(info);
  const b = await newPerson(browser, info, 'B', 'Pixel 7');
  const owner = await apiPerson('leave-owner', 'Olive');
  const code = await inviteCode(owner.client);
  const email = uniqueEmail('leaver');
  await signUp(b, email, 'Lena');
  const own = (await localGarden(b)).householdId;

  await openHousehold(b);
  await joinWith(b, code.toLowerCase().replace('-', ''));
  await expect(b.getByText(copy.household.joinedNote)).toBeVisible();
  await expect.poll(async () => (await localGarden(b)).householdId).toBe(owner.householdId);
  await expect.poll(async () => (await localGarden(b)).members).toEqual(['Lena:member', 'Olive:owner']);
  // A member can't join another household while in this one: the join box is gone, Leave is there.
  await expect(b.getByLabel(copy.household.codeInput)).toHaveCount(0);

  await b.getByRole('button', { name: copy.household.leave, exact: true }).click();
  await b.getByRole('dialog').getByRole('button', { name: copy.household.leaveConfirm, exact: true }).click();
  await expect(b.getByText(copy.household.leftNote)).toBeVisible();
  await expect.poll(async () => (await localGarden(b)).householdId).toBe(own); // her dormant household, restored
  await expect.poll(async () => await localGarden(b)).toMatchObject({ categories: 7, plants: [], members: ['Lena:owner'] });
  const { data } = await admin().from('household_members').select('user_id').eq('household_id', owner.householdId);
  expect(data!.map((r) => r.user_id)).toEqual([owner.userId]);
  await b.context().close();
});

test('unsent changes stop a join, and nothing on the phone is wiped', async ({ browser }, info) => {
  onlyPixel(info);
  const b = await newPerson(browser, info, 'B', 'Pixel 7');
  const owner = await apiPerson('unsent-owner', 'Olive');
  const code = await inviteCode(owner.client);
  await signUp(b, uniqueEmail('unsent'), 'Una');
  await seedPlant(b, 'Una fern', false);
  const before = await localGarden(b);
  await seedHeld(b);

  await openHousehold(b);
  await joinWith(b, code);
  await expect(b.getByText(copy.household.unsentHeld)).toBeVisible();
  await expect(b.getByRole('dialog')).toHaveCount(0); // the "bring plants" question is not even asked
  expect(await localGarden(b)).toEqual(before);
  const { data } = await admin().from('household_members').select('user_id').eq('household_id', owner.householdId);
  expect(data).toHaveLength(1); // she did not join
  await b.context().close();
});

test('offline: the screen says so, and join and invite are switched off', async ({ browser }, info) => {
  onlyPixel(info);
  const a = await newPerson(browser, info, 'A', 'Pixel 7');
  await signUp(a, uniqueEmail('offline'), 'Ola');
  await openHousehold(a);
  await expect(a.getByText(copy.household.offlineNote)).toHaveCount(0);
  await expect(a.getByRole('button', { name: copy.household.inviteButton, exact: true })).toBeEnabled();

  await a.context().setOffline(true);
  await expect(a.getByText(copy.household.offlineNote)).toBeVisible();
  await expect(a.getByRole('button', { name: copy.household.inviteButton, exact: true })).toBeDisabled();
  await a.getByLabel(copy.household.codeInput).fill('ABCD-2345');
  await expect(a.getByRole('button', { name: copy.household.joinButton, exact: true })).toBeDisabled();
  await a.context().setOffline(false);
  await expect(a.getByText(copy.household.offlineNote)).toHaveCount(0);
  await expect(a.getByRole('button', { name: copy.household.joinButton, exact: true })).toBeEnabled();
  allow(a, OFFLINE_NOISE);
  await a.context().close();
});

test('renaming the household and your own name; names that are empty or too long are refused on the phone', async ({ page }, info) => {
  onlyPixel(info);
  watch(page, 'page'); pageNames.set(page, 'page');
  const email = uniqueEmail('names');
  await signUp(page, email, 'Nia');
  await openHousehold(page);

  const house = page.getByLabel(copy.household.nameLabel, { exact: true });
  await expect(house).toHaveValue('Our Garden');
  await house.fill('Sunny Flat');
  await page.getByRole('button', { name: copy.household.save }).first().click();
  await expect(page.getByText(copy.household.saved)).toBeVisible();
  const uid = await userId(email);
  const { data: hh } = await admin().from('households').select('name').eq('owner_id', uid).single();
  expect(hh!.name).toBe('Sunny Flat');

  const me = page.getByLabel(copy.household.yourNameLabel);
  await me.fill('x'.repeat(41));
  await page.getByRole('button', { name: copy.household.save }).nth(1).click();
  await expect(page.getByText(copy.household.yourNameLong)).toBeVisible();
  await me.fill('   ');
  await page.getByRole('button', { name: copy.household.save }).nth(1).click();
  await expect(page.getByText(copy.household.nameEmpty)).toBeVisible();
  await me.fill('Nia B');
  await page.getByRole('button', { name: copy.household.save }).nth(1).click();
  // The household card still says "Saved." from before: wait for this card's own.
  await expect(page.getByRole('status').filter({ hasText: copy.household.saved })).toHaveCount(2);
  const { data: m } = await admin().from('household_members').select('display_name').eq('user_id', uid).single();
  expect(m!.display_name).toBe('Nia B');
});

test('the invite can be shared (copied when the phone has no share sheet) and the screen fits every profile', async ({ page, context }) => {
  watch(page, 'page'); pageNames.set(page, 'page');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await signUp(page, uniqueEmail('share'), 'Sam');
  await openHousehold(page);
  await page.getByRole('button', { name: copy.household.inviteButton, exact: true }).click();
  const code = (await page.getByTestId('invite-code').innerText()).trim();
  await expect(page.getByText(copy.household.expires('x').slice(0, 8))).toBeVisible();
  await page.evaluate(() => { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); });
  await page.getByRole('button', { name: copy.household.share }).click();
  await expect(page.getByText(copy.household.copied)).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(code);

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const column = (await page.getByTestId('column').boundingBox())!;
  expect(column.width).toBeLessThanOrEqual(720);
  for (const button of await page.getByRole('button').all()) {
    const box = await button.boundingBox();
    if (box) expect(box.height).toBeGreaterThanOrEqual(43);
  }
});

// ---- fix round 1 ----

/** A signed-in member of another person's household, made through the API; returns what the tests need to remove them later. */
async function joinedMember(page: Page, owner: Awaited<ReturnType<typeof apiPerson>>, name: string) {
  const email = uniqueEmail('member');
  await signUp(page, email, name);
  const code = await inviteCode(owner.client);
  await openHousehold(page);
  await joinWith(page, code);
  await expect.poll(async () => (await localGarden(page)).householdId).toBe(owner.householdId);
  return { email, id: await userId(email) };
}

test('removed with a change still waiting: a lasting notice says how many changes could not be saved', async ({ browser }, info) => {
  onlyPixel(info);
  const b = await newPerson(browser, info, 'B', 'Pixel 7');
  const owner = await apiPerson('lost-owner', 'Olive');
  const member = await joinedMember(b, owner, 'Lou');
  await seedHeld(b); // one change the cloud keeps refusing, held on the phone
  await owner.client.rpc('remove_household_member', { p_user_id: member.id });
  await b.context().setOffline(true);
  await b.context().setOffline(false);
  await expect(b.getByText(copy.household.removedLost(1))).toBeVisible({ timeout: 15_000 });
  await expect.poll(async () => (await localGarden(b)).householdId).not.toBe(owner.householdId);
  // The notice survives a reload until it is dismissed.
  await pageGoesAway(b, async () => { await b.reload(); }); // a reload right after loading may close realtime while it connects
  await expect(b.getByText(copy.household.removedLost(1))).toBeVisible();
  await b.getByRole('button', { name: copy.common.close }).click();
  await expect(b.getByText(copy.household.removedLost(1))).toHaveCount(0);
  await pageGoesAway(b, async () => { await b.reload(); }); // a reload right after loading may close realtime while it connects
  await expect(b.getByRole('heading', { name: copy.household.title, level: 1 })).toBeVisible();
  await expect(b.getByText(copy.household.removedLost(1))).toHaveCount(0);
  allow(b, OFFLINE_NOISE);
  await b.context().close();
});

test('removed while the app was closed: the next start wipes the old household from the phone and shows their own garden', async ({ browser }, info) => {
  onlyPixel(info);
  const context = await browser.newContext({ ...(({ defaultBrowserType: _d, ...d }) => d)(devices['Pixel 7']), baseURL: info.project.use.baseURL });
  const first = await context.newPage();
  pageNames.set(first, 'B first'); watch(first, 'B first');
  const owner = await apiPerson('cold-owner', 'Olive');
  // The owner has a plant in the shared garden.
  const { data: cats } = await owner.client.from('categories').select('id').eq('household_id', owner.householdId).limit(1);
  const ins = await owner.client.from('plants').insert({ household_id: owner.householdId, category_id: cats![0].id, custom_species: 'Fig', nickname: 'Olive fig' });
  expect(ins.error).toBeNull();
  const member = await joinedMember(first, owner, 'Cora');
  await expect.poll(async () => (await localGarden(first)).plants).toEqual(['Olive fig']);
  expect(await rowsOfHousehold(first, owner.householdId)).toBeGreaterThan(0);
  await first.close(); // the app is closed

  await owner.client.rpc('remove_household_member', { p_user_id: member.id });

  const second = await context.newPage();
  pageNames.set(second, 'B second'); watch(second, 'B second');
  await second.goto('/');
  await expect(second.getByText(copy.home.empty)).toBeVisible({ timeout: 15_000 });
  await expect.poll(async () => (await localGarden(second)).householdId).not.toBe(owner.householdId);
  expect(await rowsOfHousehold(second, owner.householdId)).toBe(0); // nothing of the other household stays on the phone
  expect((await localGarden(second)).plants).toEqual([]);
  await expect(second.getByText(copy.household.removedCalm)).toBeVisible();
  // Only the words are announced: the close button is beside the live region, not in it.
  const notice = second.getByRole('status').filter({ hasText: copy.household.removedCalm });
  await expect(notice).toHaveCount(1);
  await expect(notice.getByRole('button')).toHaveCount(0);
  // The calm notice also stays through a reload until it is closed.
  await second.reload();
  await expect(second.getByText(copy.household.removedCalm)).toBeVisible();
  await second.getByRole('button', { name: copy.common.close }).click();
  await second.reload();
  await expect(second.getByText(copy.home.empty)).toBeVisible();
  await expect(second.getByText(copy.household.removedCalm)).toHaveCount(0);
  await context.close();
});

test('one online event makes one household check, not two', async ({ page }, info) => {
  onlyPixel(info);
  watch(page, 'page'); pageNames.set(page, 'page');
  let checks = 0;
  page.on('request', (r) => { if (/\/rpc\/my_household_id/.test(r.url())) checks++; });
  const first = page.waitForResponse((r) => /\/rpc\/my_household_id/.test(r.url()));
  await signUp(page, uniqueEmail('checks'), 'Chi');
  await first; // the check that follows the first pull
  await page.waitForTimeout(1500);
  checks = 0;
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await page.waitForTimeout(3000);
  expect(checks).toBe(1);
  // Pulling the member list after a rename adds no check.
  await openHousehold(page);
  checks = 0;
  const house = page.getByLabel(copy.household.yourNameLabel);
  await house.fill('Chi Chi');
  await page.getByRole('button', { name: copy.household.save }).nth(1).click();
  await expect(page.getByText(copy.household.saved)).toBeVisible();
  await page.waitForTimeout(1500);
  expect(checks).toBe(0);
});

test('a join that fails shows a message, and a join answered with the household already shown leaves no note behind', async ({ page }, info) => {
  onlyPixel(info);
  watch(page, 'page'); pageNames.set(page, 'page');
  const owner = await apiPerson('route-owner', 'Olive');
  const code = await inviteCode(owner.client);
  await signUp(page, uniqueEmail('route'), 'Rae');
  const own = (await localGarden(page)).householdId;
  await openHousehold(page);

  // The request never arrives: a plain message, nothing changes.
  await page.route('**/rpc/join_household_with_code', (route) => route.abort('failed'));
  await joinWith(page, code);
  await expect(page.getByText(copy.household.errors.failed)).toBeVisible();
  allow(page, /Failed to load resource|ERR_FAILED/);
  await page.unroute('**/rpc/join_household_with_code');

  // The answer says the household is the one already shown: no switch happens, so no "you joined" note may wait for a later visit.
  await page.route('**/rpc/join_household_with_code', (route) => route.fulfill({ json: { ok: true, household_id: own } }));
  await joinWith(page, code);
  await page.getByRole('link', { name: copy.household.back }).click();
  await openHousehold(page);
  await expect(page.getByText(copy.household.joinedNote)).toHaveCount(0);
  expect((await localGarden(page)).householdId).toBe(own);
});

test('KI-24: a plant saved while the join call is on its way is refused in plain words, and saved once the join has failed', async ({ page }, info) => {
  onlyPixel(info);
  watch(page, 'page'); pageNames.set(page, 'page');
  const owner = await apiPerson('ki24-owner', 'Olive');
  const code = await inviteCode(owner.client);
  await signUp(page, uniqueEmail('ki24'), 'Kit');
  await openHousehold(page);

  // The join call is held on its way to the server.
  let release!: () => void;
  const hold = new Promise<void>((r) => { release = r; });
  let arrived = false;
  await page.route('**/rpc/join_household_with_code', async (route) => { arrived = true; await hold; await route.abort('failed'); });
  await joinWith(page, code);
  await expect.poll(() => arrived).toBe(true);

  // Meanwhile the person adds a plant: it is refused with the plain message, and the form stays as typed.
  await page.getByRole('navigation', { name: copy.nav.label }).getByRole('link', { name: copy.nav.add }).click();
  await page.getByLabel(copy.add.searchLabel).fill('pothos');
  await page.getByRole('list', { name: copy.add.resultsLabel }).getByRole('button', { name: /^Pothos/ }).first().click();
  await page.getByRole('button', { name: copy.add.save }).click();
  await expect(page.getByRole('alert')).toHaveText(copy.add.errors.wiped);
  await expect(page.getByTestId('chosen-name')).toHaveText('Pothos');
  expect((await localGarden(page)).plants).toEqual([]);

  // The join fails (no answer): changes are saved again, and the same Save works.
  release();
  await expect.poll(async () => page.evaluate(async () => {
    const load = (path: string) => import(/* @vite-ignore */ path);
    return (await load('/src/lib/local/db.ts')).writesOpen() as boolean;
  })).toBe(true);
  await page.getByRole('button', { name: copy.add.save }).click();
  await expect(page.getByTestId('add-status')).toHaveText(copy.add.added('Pothos', 'Living Room'));
  await expect.poll(async () => (await localGarden(page)).plants.length).toBe(1);
  allow(page, /Failed to load resource|ERR_FAILED/);
});

test('every dialog, the member list and the invite fit phones and tablets, portrait and landscape', async ({ browser }, info) => {
  onlyPixel(info);
  const sizes = [{ width: 360, height: 740 }, { width: 430, height: 900 }, { width: 800, height: 1280 }, { width: 1024, height: 640 }];
  const a = await newPerson(browser, info, 'A', 'Pixel 7');
  const email = uniqueEmail('layout');
  await signUp(a, email, 'Lia');
  await seedPlant(a, 'Lia fern', false);
  const mate = await apiPerson('layout-mate', 'A very long member name to wrap');
  // The member joins Lia's household through the API, so Lia is an owner with a member to remove.
  const lia = await signedInClient(email);
  const { data: j } = await mate.client.rpc('join_household_with_code', { p_code: await inviteCode(lia), p_bring_plants: false });
  expect((j as { ok: boolean }).ok).toBe(true);
  await a.reload();
  await openHousehold(a);
  await a.getByRole('button', { name: copy.household.inviteButton, exact: true }).click();
  await expect(a.getByTestId('invite-code')).toBeVisible();

  // A page element only has to fit across (the page scrolls up and down); a dialog has to fit the whole screen.
  const fits = async (label: string, what: ReturnType<Page['locator']>, whole = false) => {
    const vp = a.viewportSize()!;
    expect(await a.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${label}: no sideways scrolling`).toBe(true);
    const box = (await what.boundingBox())!;
    expect(box.x, `${label}: left edge`).toBeGreaterThanOrEqual(-1);
    expect(box.x + box.width, `${label}: right edge`).toBeLessThanOrEqual(vp.width + 1);
    if (!whole) return;
    expect(box.y, `${label}: top edge`).toBeGreaterThanOrEqual(-1);
    expect(box.y + box.height, `${label}: bottom edge`).toBeLessThanOrEqual(vp.height + 1);
  };

  for (const size of sizes) {
    await a.setViewportSize(size);
    const tag = `${size.width}x${size.height}`;
    await fits(`${tag} invite`, a.getByTestId('invite-code'));
    await fits(`${tag} member row`, a.getByRole('listitem').filter({ hasText: 'A very long member name to wrap' }));

    await a.getByRole('button', { name: /^Remove / }).first().click();
    await fits(`${tag} remove dialog`, a.getByRole('dialog'), true);
    await a.getByRole('dialog').getByRole('button', { name: copy.household.keep }).click();

    await a.getByLabel(copy.household.codeInput).fill('ABCD-2345');
    await a.getByRole('button', { name: copy.household.joinButton, exact: true }).click();
    await fits(`${tag} bring sheet`, a.getByRole('dialog'), true);
    await a.getByRole('dialog').getByRole('button', { name: copy.common.cancel }).click();
  }
  await a.context().close();
});

test('a household check still on its way when the person signs out changes nothing, and the next person sees no notice', async ({ page }, info) => {
  onlyPixel(info);
  watch(page, 'page'); pageNames.set(page, 'page');
  const first = uniqueEmail('late');
  await signUp(page, first, 'Lena'); // returns once the check that follows the first pull has answered
  // From now on the answer is held until the test lets it go.
  let release: () => void = () => undefined;
  const hold = new Promise<void>((r) => { release = r; });
  let held = false;
  await page.route('**/rpc/my_household_id', async (route) => { held = true; await hold; await route.continue().catch(() => undefined); });
  await page.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect.poll(() => held, { timeout: 5000 }).toBe(true);

  await page.getByRole('navigation', { name: copy.nav.label }).getByRole('link', { name: copy.nav.profile }).click();
  await page.getByRole('button', { name: copy.profile.signOut, exact: true }).click();
  await expect(page.getByRole('button', { name: copy.auth.signIn, exact: true })).toBeVisible({ timeout: 10_000 });
  release();
  await page.waitForTimeout(1500);

  // Nothing was written for the person who signed out: no remembered household, no unfinished switch, no notice, and no
  // owner mark on the phone copy.
  expect(await page.evaluate(() => Object.keys(localStorage)
    .filter((k) => ['plant_household_', 'plant_switch_pending_', 'plant_notice_'].some((prefix) => k.startsWith(prefix))))).toEqual([]);
  expect(await page.evaluate(() => new Promise<number>((resolve, reject) => {
    const open = indexedDB.open('plant-app');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => { const r = open.result.transaction('meta').objectStore('meta').count(); r.onsuccess = () => { open.result.close(); resolve(r.result); }; };
  }))).toBe(0);

  // The next person signs in and sees no "no longer in that household" notice.
  const second = uniqueEmail('late2');
  await createConfirmedUser(second, PASSWORD);
  await page.getByLabel(copy.auth.email).fill(second);
  await page.getByLabel(copy.auth.password, { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: copy.auth.signIn, exact: true }).click();
  await expect(page.getByText(copy.home.empty)).toBeVisible();
  await expect(page.getByText(copy.household.removedCalm)).toHaveCount(0);
  await expect(page.getByText(/no longer in that household/)).toHaveCount(0);
});

/** B is removed from a household while the first wipe of the phone copy is made to fail: the switch fails and the load-failed screen shows. */
async function failedRemovalSwitch(browser: Browser, info: TestInfo) {
  const b = await newPerson(browser, info, 'B', 'Pixel 7');
  const owner = await apiPerson('fail-owner', 'Olive');
  const member = await joinedMember(b, owner, 'Fay');
  let reads = 0; // reads of who owns a household (asked only after the phone has really moved)
  b.on('request', (r) => { if (/\/rest\/v1\/households\?.*select=owner_id/.test(r.url())) reads++; });
  const ownerReads = () => reads;
  await expect.poll(() => rowsOfHousehold(b, owner.householdId)).toBeGreaterThan(0);
  await b.evaluate(() => {
    const original = IDBObjectStore.prototype.clear;
    IDBObjectStore.prototype.clear = function failOnce() { IDBObjectStore.prototype.clear = original; throw new Error('disk full'); };
  });
  await owner.client.rpc('remove_household_member', { p_user_id: member.id });
  await b.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(b.getByText(copy.household.switchFailedRemovedTitle)).toBeVisible({ timeout: 15_000 });
  allow(b, /^warning: auth: switch household: failed @ .*\/src\/lib\/safeLog\.ts$/);
  return { b, owner, ownerReads };
}

test('a switch that fails shows its own message, and Try again finishes it, wipe included', async ({ browser }, info) => {
  onlyPixel(info);
  const { b, owner, ownerReads } = await failedRemovalSwitch(browser, info);
  await expect(b.getByText(copy.household.switchFailedHint)).toBeVisible();
  await expect(b.getByText(copy.household.switchFailedSelfTitle)).toHaveCount(0); // the person made no change: no "your change went through"
  // The phone hasn't moved and nothing was lost: no notice is stored that would say it moved, and no owner is looked up.
  await b.waitForTimeout(1000);
  expect(await b.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('plant_notice_')))).toEqual([]);
  expect(ownerReads()).toBe(0);
  await b.getByRole('button', { name: copy.app.tryAgain }).click();
  await expect(b.getByRole('heading', { name: copy.household.title, level: 1 })).toBeVisible({ timeout: 15_000 });
  await expect.poll(() => rowsOfHousehold(b, owner.householdId)).toBe(0); // the old household is gone from the phone
  await expect.poll(async () => (await localGarden(b)).categories).toBe(7);
  await expect(b.getByText(copy.household.removedCalm)).toBeVisible();
  await b.reload(); // the stored notice is the one that was recounted on the retry
  await expect(b.getByText(copy.household.removedCalm)).toBeVisible();
  // Closed right after the reload: the realtime socket may still be connecting (see realtimeClosedOnPagehide).
  await pageGoesAway(b, () => b.context().close());
});

test("the next person never sees the last person's switch failure", async ({ browser }, info) => {
  onlyPixel(info);
  const { b } = await failedRemovalSwitch(browser, info);
  // The session ends (as when it expires), and someone else signs in on this phone, whose household lookup fails.
  await b.evaluate(async () => {
    const load = (path: string) => import(/* @vite-ignore */ path);
    const sb = await load('/src/lib/supabase.ts');
    await sb.supabase.auth.signOut({ scope: 'local' });
  });
  const other = uniqueEmail('next');
  await createConfirmedUser(other, PASSWORD);
  await expect(b.getByRole('button', { name: copy.auth.signIn, exact: true })).toBeVisible();
  await b.route('**/rpc/ensure_household', (route) => route.abort('failed'));
  await b.getByLabel(copy.auth.email).fill(other);
  await b.getByLabel(copy.auth.password, { exact: true }).fill(PASSWORD);
  await b.getByRole('button', { name: copy.auth.signIn, exact: true }).click();
  await expect(b.getByText(copy.app.loadFailed)).toBeVisible({ timeout: 15_000 });
  await expect(b.getByText(copy.household.switchFailedRemovedTitle)).toHaveCount(0);
  allow(b, /Failed to load resource|ERR_FAILED|warning: auth: ensure household/);
  await b.context().close();
});

test('the members stop loading with a message when the phone is offline or the pull fails, and Try again works', async ({ browser }, info) => {
  onlyPixel(info);
  const b = await newPerson(browser, info, 'B', 'Pixel 7');
  const owner = await apiPerson('mload-owner', 'Olive');
  await joinedMember(b, owner, 'Mia');
  let mode: 'ok' | 'fail' = 'ok';
  await b.route('**/rest/v1/household_members*', (route) => (mode === 'fail' ? route.fulfill({ status: 500, json: { message: 'x' } }) : route.continue()));
  await expect(b.getByRole('button', { name: copy.household.leave, exact: true })).toBeVisible();
  mode = 'fail';
  await b.getByRole('button', { name: copy.household.leave, exact: true }).click();
  await b.getByRole('dialog').getByRole('button', { name: copy.household.leaveConfirm, exact: true }).click();
  await expect(b.getByText(copy.household.membersFailed)).toBeVisible({ timeout: 15_000 });
  await expect(b.getByText(copy.household.loadingMembers)).toHaveCount(0);
  // Only the words are the live region; Try again is beside it.
  const status = b.getByRole('status').filter({ hasText: copy.household.membersFailed });
  await expect(status).toHaveCount(1);
  await expect(status.getByRole('button')).toHaveCount(0);
  await expect(b.getByRole('button', { name: copy.app.tryAgain })).toBeVisible();
  await b.context().setOffline(true);
  await expect(b.getByText(copy.household.membersOffline)).toBeVisible();
  await b.context().setOffline(false);
  await expect(b.getByText(copy.household.membersFailed)).toBeVisible({ timeout: 10_000 }); // back online: tried again, failed again
  mode = 'ok';
  await expect(b.getByRole('button', { name: copy.app.tryAgain })).toBeVisible();
  await b.getByRole('button', { name: copy.app.tryAgain }).click();
  await expect(b.getByLabel(copy.household.codeInput)).toBeVisible({ timeout: 10_000 });
  allow(b, /Failed to load resource|ERR_INTERNET_DISCONNECTED|warning: (sync: run failed|household: refresh members|household: load members)/);
  await b.context().close();
});

test('online, changes that are still being sent give a true message, not "connect to the internet"', async ({ browser }, info) => {
  onlyPixel(info);
  const b = await newPerson(browser, info, 'B', 'Pixel 7');
  const owner = await apiPerson('sending-owner', 'Olive');
  const code = await inviteCode(owner.client);
  await signUp(b, uniqueEmail('sending'), 'Sid');
  await b.route('**/rest/v1/plants*', (route) => route.abort('failed')); // sends fail like a bad connection: queued, not refused
  await seedPlant(b, 'Sid fern', false);
  await openHousehold(b);
  await joinWith(b, code);
  await expect(b.getByText(copy.household.stillSending)).toBeVisible({ timeout: 10_000 });
  await expect(b.getByText(copy.household.unsent)).toHaveCount(0);
  allow(b, /Failed to load resource|ERR_FAILED|warning: sync: run failed/);
  await b.context().close();
});

test('the unsent check runs again right before joining: a change queued while the question is open stops the join', async ({ browser }, info) => {
  onlyPixel(info);
  const b = await newPerson(browser, info, 'B', 'Pixel 7');
  const owner = await apiPerson('recount-owner', 'Olive');
  const code = await inviteCode(owner.client);
  await signUp(b, uniqueEmail('recount'), 'Rex');
  await seedPlant(b, 'Rex fern', false);
  let joins = 0;
  b.on('request', (r) => { if (/\/rpc\/join_household_with_code/.test(r.url())) joins++; });
  await openHousehold(b);
  await joinWith(b, code);
  await expect(b.getByRole('dialog', { name: copy.household.bringTitle(1) })).toBeVisible();
  await seedHeld(b); // a change appears while the question is open
  await b.getByRole('button', { name: copy.household.bring, exact: true }).click();
  await expect(b.getByText(copy.household.unsentHeld)).toBeVisible();
  expect(joins).toBe(0);
  expect((await localGarden(b)).plants).toEqual(['Rex fern']);
  await b.context().close();
});

test('right after a switch the screen says it is loading the household, and shows no Join box until it knows who is in it', async ({ browser }, info) => {
  onlyPixel(info);
  const b = await newPerson(browser, info, 'B', 'Pixel 7');
  const owner = await apiPerson('load-owner', 'Olive');
  await joinedMember(b, owner, 'Lou');
  let release: () => void = () => undefined;
  const hold = new Promise<void>((r) => { release = r; });
  let holding = false;
  await b.route('**/rest/v1/household_members*', async (route) => { if (holding) await hold; await route.continue().catch(() => undefined); });
  await expect(b.getByRole('button', { name: copy.household.leave, exact: true })).toBeVisible();
  holding = true;
  await b.getByRole('button', { name: copy.household.leave, exact: true }).click();
  await b.getByRole('dialog').getByRole('button', { name: copy.household.leaveConfirm, exact: true }).click();
  await expect(b.getByText(copy.household.loadingMembers)).toBeVisible({ timeout: 10_000 });
  await expect(b.getByLabel(copy.household.codeInput)).toHaveCount(0);
  release();
  await expect(b.getByLabel(copy.household.codeInput)).toBeVisible();
  await expect(b.getByText(copy.household.loadingMembers)).toHaveCount(0);
  await b.context().close();
});

// ---- fix round 4 ----

test('found in a household the person joined elsewhere: the notice says so, not "back in your own garden"', async ({ browser }, info) => {
  onlyPixel(info);
  const b = await newPerson(browser, info, 'B', 'Pixel 7');
  const first = await apiPerson('moved-first', 'Olive');
  const second = await apiPerson('moved-second', 'Otis');
  const member = await joinedMember(b, first, 'Mo');
  // From another phone: B leaves the first household and joins the second one.
  const elsewhere = await signedInClient(member.email);
  expect((await elsewhere.rpc('leave_household')).error).toBeNull();
  const { data: j } = await elsewhere.rpc('join_household_with_code', { p_code: await inviteCode(second.client), p_bring_plants: false });
  expect((j as { ok: boolean }).ok).toBe(true);
  // This phone finds out on its next check.
  await b.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect.poll(async () => (await localGarden(b)).householdId, { timeout: 15_000 }).toBe(second.householdId);
  await expect(b.getByText(copy.household.movedCalm)).toBeVisible();
  await expect(b.getByText(copy.household.removedCalm)).toHaveCount(0);
  await expect(b.getByText(/own garden/)).toHaveCount(0);
  await b.context().close();
});

test('a leave whose switch fails shows the app\'s own Try again screen with true words, and Try again finishes it', async ({ browser }, info) => {
  onlyPixel(info);
  const b = await newPerson(browser, info, 'B', 'Pixel 7');
  const owner = await apiPerson('selffail-owner', 'Olive');
  await joinedMember(b, owner, 'Sol');
  await expect(b.getByRole('button', { name: copy.household.leave, exact: true })).toBeVisible();
  await b.evaluate(() => {
    const original = IDBObjectStore.prototype.clear;
    IDBObjectStore.prototype.clear = function failOnce() { IDBObjectStore.prototype.clear = original; throw new Error('disk full'); };
  });
  await b.getByRole('button', { name: copy.household.leave, exact: true }).click();
  await b.getByRole('dialog').getByRole('button', { name: copy.household.leaveConfirm, exact: true }).click();
  // The leave went through; only moving this phone failed. Nothing says "we couldn't do that" or "check your connection".
  await expect(b.getByText(copy.household.switchFailedSelfTitle)).toBeVisible({ timeout: 15_000 });
  await expect(b.getByText(copy.household.switchFailedHint)).toBeVisible();
  await expect(b.getByText(copy.household.errors.failed)).toHaveCount(0);
  const { data } = await admin().from('household_members').select('user_id').eq('household_id', owner.householdId);
  expect(data).toHaveLength(1); // only the owner is left
  await b.getByRole('button', { name: copy.app.tryAgain }).click();
  await expect(b.getByRole('heading', { name: copy.household.title, level: 1 })).toBeVisible({ timeout: 15_000 });
  await expect.poll(() => rowsOfHousehold(b, owner.householdId)).toBe(0);
  await expect.poll(async () => (await localGarden(b)).members).toEqual(['Sol:owner']);
  allow(b, /^warning: auth: switch household: failed @ .*\/src\/lib\/safeLog\.ts$/);
  await b.context().close();
});

test('a member list without the person: the household is checked again, and the screen ends in a message with Try again', async ({ browser }, info) => {
  onlyPixel(info);
  const a = await newPerson(browser, info, 'A', 'Pixel 7');
  await signUp(a, uniqueEmail('unlisted'), 'Una');
  await openHousehold(a);
  await expect(a.getByLabel(copy.household.codeInput)).toBeVisible();
  let checks = 0;
  a.on('request', (r) => { if (/\/rpc\/my_household_id/.test(r.url())) checks++; });
  // The server answers with a member list that doesn't name this person (as after a removal), while the household check
  // still says this household.
  await a.route('**/rest/v1/household_members*', (route) => route.fulfill({ json: [] }));
  await a.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(a.getByText(copy.household.membersFailed)).toBeVisible({ timeout: 15_000 });
  await expect(a.getByText(copy.household.loadingMembers)).toHaveCount(0);
  expect(checks).toBeGreaterThanOrEqual(2); // the sync run's check, and the screen's own one
  await a.unroute('**/rest/v1/household_members*');
  await a.getByRole('button', { name: copy.app.tryAgain }).click();
  await expect(a.getByLabel(copy.household.codeInput)).toBeVisible({ timeout: 10_000 });
  allow(a, /^warning: household: load members: not_listed @ .*\/src\/lib\/safeLog\.ts$/);
  await a.context().close();
});

// ---- fix round 5 ----

/** Holds the read of who owns a household (asked after a move, to word the notice) until the test lets it go. */
async function holdOwnerRead(page: Page) {
  let release: () => void = () => undefined;
  const gate = new Promise<void>((r) => { release = r; });
  let seen = 0;
  await page.route(/\/rest\/v1\/households\?.*select=owner_id/, async (route) => {
    seen++;
    await gate;
    await route.continue().catch(() => undefined);
  });
  return { release, seen: () => seen };
}

test('removed with a change still waiting: the count is kept even if the owner read never answers and the app reloads', async ({ browser }, info) => {
  onlyPixel(info);
  const b = await newPerson(browser, info, 'B', 'Pixel 7');
  const owner = await apiPerson('hang-owner', 'Olive');
  const member = await joinedMember(b, owner, 'Hal');
  await seedHeld(b); // one change the cloud keeps refusing, held on the phone
  const read = await holdOwnerRead(b);
  await owner.client.rpc('remove_household_member', { p_user_id: member.id });
  await b.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect.poll(async () => (await localGarden(b)).householdId, { timeout: 15_000 }).not.toBe(owner.householdId);
  await expect.poll(read.seen).toBe(1); // the read is on its way and never answers
  // The phone copy (with the held change) is wiped by now: the count must already be shown and stored.
  await expect(b.getByText(copy.household.removedLost(1))).toBeVisible();
  await b.reload(); // the app closes in the middle of the read
  await expect(b.getByText(copy.household.removedLost(1))).toBeVisible();
  read.release();
  await pageGoesAway(b, () => b.context().close());
});

test('the notice is refined only while it is still the one shown: closed during the owner read, it stays closed', async ({ browser }, info) => {
  onlyPixel(info);
  const b = await newPerson(browser, info, 'B', 'Pixel 7');
  const owner = await apiPerson('refine-owner', 'Olive');
  const member = await joinedMember(b, owner, 'Rey');
  const read = await holdOwnerRead(b);
  await owner.client.rpc('remove_household_member', { p_user_id: member.id });
  await b.evaluate(() => window.dispatchEvent(new Event('online')));
  // Until the owner is known the notice says only what is sure.
  await expect(b.getByText(copy.household.changedCalm)).toBeVisible({ timeout: 15_000 });
  await b.getByRole('button', { name: copy.common.close }).click();
  await expect(b.getByText(copy.household.changedCalm)).toHaveCount(0);
  read.release();
  await expect.poll(read.seen).toBe(1);
  await b.waitForTimeout(1500); // the read has answered
  await expect(b.getByText(copy.household.removedCalm)).toHaveCount(0);
  expect(await b.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('plant_notice_')))).toEqual([]);
  await b.context().close();
});

test('once the owner read answers, the notice says the person is back in their own garden', async ({ browser }, info) => {
  onlyPixel(info);
  const b = await newPerson(browser, info, 'B', 'Pixel 7');
  const owner = await apiPerson('refined-owner', 'Olive');
  const member = await joinedMember(b, owner, 'Ria');
  const read = await holdOwnerRead(b);
  await owner.client.rpc('remove_household_member', { p_user_id: member.id });
  await b.evaluate(() => window.dispatchEvent(new Event('online')));
  await expect(b.getByText(copy.household.changedCalm)).toBeVisible({ timeout: 15_000 });
  read.release();
  await expect(b.getByText(copy.household.removedCalm)).toBeVisible();
  await expect(b.getByText(copy.household.changedCalm)).toHaveCount(0);
  await b.reload();
  await expect(b.getByText(copy.household.removedCalm)).toBeVisible(); // the refined words are the stored ones
  await pageGoesAway(b, () => b.context().close());
});
