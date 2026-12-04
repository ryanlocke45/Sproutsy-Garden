import { devices, expect, test, type Browser, type BrowserContext, type Page, type TestInfo } from '@playwright/test';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { copy } from '../../src/copy';
import { TEST_EMAIL_DOMAIN, createConfirmedUser, deleteTestUsers, stack } from './stack';

// Rooms & categories (Task 8). Home is built in Task 12, so the order is proven here on the Rooms screen itself, after a
// reload, after an offline -> online round trip, and on a second phone of the same household (through sync).

const PASSWORD = 'Sproutsy-2026';
const DEFAULT_ROOMS = ['Living Room', 'Kitchen', 'Bedroom', 'Bathroom', 'Office', 'Outdoor Garden', 'Greenhouse'];
const created: string[] = [];
let counter = 0;
function uniqueEmail(tag: string): string {
  const email = `rooms-${tag}-${Date.now()}-${counter++}-${Math.random().toString(36).slice(2, 6)}@${TEST_EMAIL_DOMAIN}`;
  created.push(email);
  return email;
}
test.afterAll(async () => { await deleteTestUsers(created); });

// As in the household tests: a page error, console error or console warning the test did not expect fails it.
const watched: { page: Page; name: string; problems: string[] }[] = [];
function watch(page: Page, name: string) {
  const problems: string[] = [];
  watched.push({ page, name, problems });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.name} @ -`));
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') problems.push(`${m.type()}: ${m.text()} @ ${m.location().url}`);
  });
}
test.beforeEach(() => { watched.length = 0; });
test.afterEach(() => { for (const w of watched) expect(w.problems, w.name).toEqual([]); });
/** The browser logs requests that fail because the phone is offline (net::ERR_INTERNET_DISCONNECTED); nothing else is allowed. */
function allowOfflineNoise(page: Page) {
  const w = watched.find((x) => x.page === page);
  if (w) w.problems.splice(0, w.problems.length, ...w.problems.filter((p) => !/net::ERR_INTERNET_DISCONNECTED/.test(p)));
}

const onlyPixel = (info: TestInfo) => test.skip(info.project.name !== 'pixel', 'a flow that only needs one phone size: run once, on the Pixel project');

async function newPhone(browser: Browser, info: TestInfo, who: string, device: 'iPhone 14' | 'Pixel 7' | 'Galaxy Tab S9' | 'Galaxy Tab S9 landscape'): Promise<Page> {
  const { defaultBrowserType: _ignored, ...descriptor } = devices[device];
  const context: BrowserContext = await browser.newContext({ ...descriptor, baseURL: info.project.use.baseURL });
  const page = await context.newPage();
  watch(page, who);
  return page;
}

async function signUp(page: Page, email: string, name: string) {
  await page.goto('/');
  await page.getByRole('button', { name: copy.auth.switchToSignUp }).click();
  await page.getByLabel(copy.auth.displayName).fill(name);
  await page.getByLabel(copy.auth.email).fill(email);
  await page.getByLabel(copy.auth.password, { exact: true }).fill(PASSWORD);
  // The first sync run, up to its last request (the household check after the pull), as in the household tests.
  const sync = page.waitForResponse((r) => /\/rpc\/my_household_id/.test(r.url()) && r.ok());
  await page.getByRole('button', { name: copy.auth.createAccount, exact: true }).click();
  await expect(page.getByText(copy.home.empty)).toBeVisible();
  await sync;
}

async function signIn(page: Page, email: string) {
  await page.goto('/');
  await page.getByLabel(copy.auth.email).fill(email);
  await page.getByLabel(copy.auth.password, { exact: true }).fill(PASSWORD);
  const sync = page.waitForResponse((r) => /\/rpc\/my_household_id/.test(r.url()) && r.ok());
  await page.getByRole('button', { name: copy.auth.signIn, exact: true }).click();
  await sync;
}

async function signedInClient(email: string): Promise<SupabaseClient> {
  const s = stack();
  const client = createClient(s.url, s.anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await client.auth.signInWithPassword({ email, password: PASSWORD });
  if (error) throw new Error(`test sign-in failed: ${error.message}`);
  return client;
}

/** The person's household and its rooms, read on the server as that person (row security applies). */
async function serverRooms(client: SupabaseClient): Promise<{ id: string; name: string; is_outdoor: boolean; household_id: string }[]> {
  const { data, error } = await client.from('categories').select('id, name, is_outdoor, household_id, position').order('position').order('name');
  if (error) throw new Error(`read rooms failed: ${error.message}`);
  return data as { id: string; name: string; is_outdoor: boolean; household_id: string }[];
}
const serverNames = async (client: SupabaseClient) => (await serverRooms(client)).map((r) => r.name);

async function openRooms(page: Page) {
  await page.getByRole('navigation', { name: copy.nav.label }).getByRole('link', { name: copy.nav.profile }).click();
  await page.getByRole('link', { name: copy.profile.rooms }).click();
  await expect(page.getByRole('heading', { name: copy.categories.title, level: 1 })).toBeVisible();
}
const roomNames = (page: Page) => page.getByTestId('room-name').allInnerTexts();
const room = (page: Page, name: string) => page.getByTestId('room').filter({ has: page.getByTestId('room-name').getByText(name, { exact: true }) });

async function rename(page: Page, from: string, to: string) {
  await page.getByRole('button', { name: copy.categories.edit(from) }).click();
  const dialog = page.getByRole('dialog', { name: copy.categories.editTitle });
  await dialog.getByLabel(copy.categories.nameLabel).fill(to);
  await dialog.getByRole('button', { name: copy.categories.save, exact: true }).click();
  await expect(page.getByTestId('rooms-status')).toHaveText(copy.categories.saved(to));
}

/** Puts plants in a room through the app's own write path (phone copy, outbox, then a send). Add plant is Task 9. */
const seedPlants = (page: Page, roomName: string, nicknames: string[]) => page.evaluate(async ([where, nicks]) => {
  const load = (path: string) => import(/* @vite-ignore */ path);
  const db = await load('/src/lib/local/db.ts');
  const outbox = await load('/src/lib/local/outbox.ts');
  const sync = await load('/src/lib/local/sync.ts');
  const sb = await load('/src/lib/supabase.ts');
  const key = Object.keys(localStorage).find((k) => k.startsWith('plant_household_'))!;
  const householdId = localStorage.getItem(key)!;
  const snap = await db.localAll(householdId);
  const categoryId = snap.categories.find((c: { name: string }) => c.name === where).id;
  const now = new Date().toISOString();
  const { data } = await sb.supabase.auth.getUser();
  const ops = [];
  for (const nickname of nicks) {
    const plant = {
      id: crypto.randomUUID(), householdId, categoryId, speciesId: null, customSpecies: 'Monstera', nickname,
      acquiredOn: '2026-12-01', acquiredPrecision: 'day', waterEveryDays: 7, snoozedUntil: null, notes: '', coverPhotoId: null,
      archivedAt: null, createdBy: data.user!.id, createdAt: now, updatedAt: now,
    };
    await db.localPut('plants', plant);
    ops.push({ kind: 'upsert', table: 'plants', row: { id: plant.id, household_id: householdId, category_id: categoryId, custom_species: 'Monstera', nickname, acquired_on: '2026-12-01' } });
  }
  await outbox.enqueue(ops);
  await sync.drainOutbox(sb.realRemote);
}, [roomName, nicknames] as const);

/** Where each plant is on the server, by nickname -> room name. */
async function serverPlantRooms(client: SupabaseClient): Promise<Record<string, string>> {
  const { data, error } = await client.from('plants').select('nickname, categories(name)');
  if (error) throw new Error(`read plants failed: ${error.message}`);
  return Object.fromEntries((data as unknown as { nickname: string; categories: { name: string } }[]).map((p) => [p.nickname, p.categories.name]));
}

/** Phone A (iPhone 14, signed up) and phone B (Pixel 7, a member of A's household joined through the API, signed in). */
async function twoPhones(browser: Browser, info: TestInfo, tag: string) {
  const a = await newPhone(browser, info, 'A (iphone)', 'iPhone 14');
  const b = await newPhone(browser, info, 'B (pixel)', 'Pixel 7');
  const aEmail = uniqueEmail(`${tag}-a`);
  await signUp(a, aEmail, 'Ana');
  const bEmail = uniqueEmail(`${tag}-b`);
  await createConfirmedUser(bEmail, PASSWORD);
  const bClient = await signedInClient(bEmail);
  await bClient.rpc('ensure_household', { p_display_name: 'Ben' });
  const aClient = await signedInClient(aEmail);
  const { data: invite, error: inviteError } = await aClient.rpc('create_household_invite');
  expect(inviteError).toBeNull();
  const { data: joined } = await bClient.rpc('join_household_with_code', { p_code: (invite as { code: string }[])[0].code, p_bring_plants: false });
  expect((joined as { ok: boolean }).ok).toBe(true);
  await signIn(b, bEmail);
  return { a, b, aClient, bClient };
}

test('rename Kitchen to "Cuisine" and move it to the top: the order holds on screen and after a reload, and the screen fits', async ({ page }) => {
  watch(page, 'page');
  const email = uniqueEmail('order');
  await signUp(page, email, 'Ola');
  await openRooms(page);
  expect(await roomNames(page)).toEqual(DEFAULT_ROOMS);

  await rename(page, 'Kitchen', 'Cuisine');
  await page.getByRole('button', { name: copy.categories.moveUp('Cuisine') }).click();
  await expect.poll(() => roomNames(page)).toEqual(['Cuisine', 'Living Room', 'Bedroom', 'Bathroom', 'Office', 'Outdoor Garden', 'Greenhouse']);
  // Read out as text, and focus stays with the room: at the top "up" is off, so focus is on its "down" button.
  await expect(page.getByTestId('rooms-status')).toHaveText(copy.categories.moved('Cuisine', 1, 7));
  await expect(page.getByRole('button', { name: copy.categories.moveUp('Cuisine') })).toBeDisabled();
  await expect(page.getByRole('button', { name: copy.categories.moveDown('Cuisine') })).toBeFocused();
  await expect(page.locator('[role="status"] button, [role="alert"] button')).toHaveCount(0);

  // Saved in the cloud, and still in that order after a reload.
  const client = await signedInClient(email);
  await expect.poll(() => serverNames(client)).toEqual(['Cuisine', 'Living Room', 'Bedroom', 'Bathroom', 'Office', 'Outdoor Garden', 'Greenhouse']);
  await page.reload();
  await expect(page.getByRole('heading', { name: copy.categories.title, level: 1 })).toBeVisible();
  await expect.poll(() => roomNames(page)).toEqual(['Cuisine', 'Living Room', 'Bedroom', 'Bathroom', 'Office', 'Outdoor Garden', 'Greenhouse']);

  // This profile's size: no sideways scrolling, a centred column, and every button at least 44 px tall and wide.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  for (const button of await page.locator('main').getByRole('button').all()) {
    const box = await button.boundingBox();
    if (box) { expect(box.height).toBeGreaterThanOrEqual(44); expect(box.width).toBeGreaterThanOrEqual(44); }
  }
});

test('a second phone of the household gets the new names and order through sync', async ({ browser }, info) => {
  onlyPixel(info);
  const { a, b } = await twoPhones(browser, info, 'sync');
  await openRooms(b);
  await expect.poll(() => roomNames(b)).toEqual(DEFAULT_ROOMS);

  await openRooms(a);
  await rename(a, 'Kitchen', 'Cuisine');
  await a.getByRole('button', { name: copy.categories.moveUp('Cuisine') }).click();
  await a.getByRole('button', { name: copy.categories.moveDown('Office') }).click();
  const expected = ['Cuisine', 'Living Room', 'Bedroom', 'Bathroom', 'Outdoor Garden', 'Office', 'Greenhouse'];
  await expect.poll(() => roomNames(a)).toEqual(expected);
  await expect.poll(() => roomNames(b), { timeout: 10_000 }).toEqual(expected);
  await a.context().close(); await b.context().close();
});

test('offline: rename, drag to reorder and add work on the phone, then reach the cloud when back online', async ({ page, context }, info) => {
  onlyPixel(info);
  watch(page, 'page');
  const email = uniqueEmail('offline');
  await signUp(page, email, 'Oli');
  await openRooms(page);
  // The connection note is one live region that is always there (so screen readers hear it change); online it is empty.
  const note = page.getByTestId('rooms-connection');
  await expect(note).toHaveAttribute('role', 'status');
  await expect(note).toHaveText('');
  const noteElement = await note.elementHandle();

  await context.setOffline(true);
  await expect(note).toHaveText(copy.categories.offlineNote);
  expect(await noteElement!.evaluate((el) => el.isConnected)).toBe(true); // the same element, not a new one
  await rename(page, 'Office', 'Study');
  // Drag Study's handle above Living Room (pointer events; the up and down buttons do the same without a pointer).
  const handle = room(page, 'Study').getByTestId('drag-handle');
  const top = (await room(page, 'Living Room').boundingBox())!;
  const from = (await handle.boundingBox())!;
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2, top.y + 4, { steps: 12 });
  await page.mouse.up();
  await expect.poll(() => roomNames(page)).toEqual(['Study', 'Living Room', 'Kitchen', 'Bedroom', 'Bathroom', 'Outdoor Garden', 'Greenhouse']);
  await expect(page.getByTestId('rooms-status')).toHaveText(copy.categories.moved('Study', 1, 7));

  const add = page.getByRole('form', { name: copy.categories.addHeading });
  await add.getByLabel(copy.categories.newNameLabel).fill('Porch');
  await add.getByRole('switch', { name: copy.categories.outdoorSwitch }).click();
  await add.getByRole('button', { name: copy.categories.addButton }).click();
  await expect(page.getByTestId('rooms-status')).toHaveText(copy.categories.added('Porch'));
  await expect(room(page, 'Porch')).toContainText(copy.categories.outdoor);

  const client = await signedInClient(email);
  expect(await serverNames(client)).toEqual(DEFAULT_ROOMS); // nothing has left the phone yet
  await context.setOffline(false);
  await expect(note).toHaveText('');
  expect(await noteElement!.evaluate((el) => el.isConnected)).toBe(true);
  const final = ['Study', 'Living Room', 'Kitchen', 'Bedroom', 'Bathroom', 'Outdoor Garden', 'Greenhouse', 'Porch'];
  await expect.poll(() => serverNames(client), { timeout: 10_000 }).toEqual(final);
  expect((await serverRooms(client)).find((r) => r.name === 'Porch')?.is_outdoor).toBe(true);
  await page.reload();
  await expect.poll(() => roomNames(page)).toEqual(final);
  allowOfflineNoise(page);
});

test('deleting a room with plants moves them (also one only on the server), after asking where to', async ({ page, context }, info) => {
  onlyPixel(info);
  watch(page, 'page');
  const email = uniqueEmail('move');
  await signUp(page, email, 'Mia');
  await seedPlants(page, 'Kitchen', ['Basil', 'Mint']);
  const client = await signedInClient(email);
  await expect.poll(() => serverPlantRooms(client)).toEqual({ Basil: 'Kitchen', Mint: 'Kitchen' });
  await openRooms(page);
  await expect(room(page, 'Kitchen')).toContainText(copy.categories.plantCount(2));

  // Offline, while another member adds a plant to Kitchen on the server that this phone hasn't pulled.
  await context.setOffline(true);
  const kitchen = (await serverRooms(client)).find((r) => r.name === 'Kitchen')!;
  const { error } = await client.from('plants').insert({ household_id: kitchen.household_id, category_id: kitchen.id, custom_species: 'Pothos', nickname: 'Theirs' });
  expect(error).toBeNull();

  await page.getByRole('button', { name: copy.categories.edit('Kitchen') }).click();
  await page.getByRole('dialog', { name: copy.categories.editTitle }).getByRole('button', { name: copy.categories.deleteButton }).click();
  const sheet = page.getByRole('dialog', { name: copy.categories.moveTitle(2) });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole('radio', { name: 'Kitchen' })).toHaveCount(0); // not into itself
  await sheet.getByRole('radio', { name: 'Bedroom' }).check();
  await sheet.getByRole('button', { name: copy.categories.moveConfirm }).click();
  await expect(page.getByTestId('rooms-status')).toHaveText(copy.categories.deletedMoved('Kitchen', 2, 'Bedroom'));
  expect(await roomNames(page)).toEqual(DEFAULT_ROOMS.filter((n) => n !== 'Kitchen'));
  await expect(room(page, 'Bedroom')).toContainText(copy.categories.plantCount(2));
  await expect(page.getByRole('heading', { name: copy.categories.title, level: 1 })).toBeFocused();

  await context.setOffline(false);
  await expect.poll(() => serverNames(client), { timeout: 10_000 }).toEqual(DEFAULT_ROOMS.filter((n) => n !== 'Kitchen'));
  expect(await serverPlantRooms(client)).toEqual({ Basil: 'Bedroom', Mint: 'Bedroom', Theirs: 'Bedroom' });
  await expect(room(page, 'Bedroom')).toContainText(copy.categories.plantCount(3), { timeout: 10_000 }); // pulled
  allowOfflineNoise(page);
});

test('deleting a room with no plants on this phone still asks where any plants go (Cancel keeps it); the last room can never be deleted', async ({ page }, info) => {
  onlyPixel(info);
  watch(page, 'page');
  const email = uniqueEmail('delete');
  await signUp(page, email, 'Dee');
  await openRooms(page);

  const askDelete = async (name: string) => {
    await page.getByRole('button', { name: copy.categories.edit(name) }).click();
    await page.getByRole('dialog', { name: copy.categories.editTitle }).getByRole('button', { name: copy.categories.deleteButton }).click();
    return page.getByRole('dialog', { name: copy.categories.deleteTitle(name) });
  };
  const first = await askDelete('Greenhouse');
  await expect(first).toContainText(copy.categories.deleteEmptyBody);
  await first.getByRole('button', { name: copy.common.cancel }).click();
  expect(await roomNames(page)).toEqual(DEFAULT_ROOMS);

  // Another member put a plant in Greenhouse that this phone hasn't pulled: it goes where the person chooses.
  const client = await signedInClient(email);
  const greenhouse = (await serverRooms(client)).find((r) => r.name === 'Greenhouse')!;
  expect((await client.from('plants').insert({ household_id: greenhouse.household_id, category_id: greenhouse.id, custom_species: 'Cactus', nickname: 'Spike' })).error).toBeNull();
  const sheet = await askDelete('Greenhouse');
  await sheet.getByRole('radio', { name: 'Bathroom' }).check();
  await sheet.getByRole('button', { name: copy.categories.deleteConfirm }).click();
  await expect(page.getByTestId('rooms-status')).toHaveText(copy.categories.deleted('Greenhouse'));
  await expect.poll(() => serverNames(client)).toEqual(DEFAULT_ROOMS.slice(0, 6));
  expect(await serverPlantRooms(client)).toEqual({ Spike: 'Bathroom' });
  await expect(room(page, 'Bathroom')).toContainText(copy.categories.plantCount(1), { timeout: 10_000 }); // pulled

  // Only one room left (the others deleted on another phone): it can't be deleted.
  const rooms = await serverRooms(client);
  const { error } = await client.from('categories').delete().in('id', rooms.filter((r) => r.name !== 'Bathroom').map((r) => r.id));
  expect(error).toBeNull();
  await page.reload();
  await expect.poll(() => roomNames(page)).toEqual(['Bathroom']);
  await page.getByRole('button', { name: copy.categories.edit('Bathroom') }).click();
  const dialog = page.getByRole('dialog', { name: copy.categories.editTitle });
  await expect(dialog.getByRole('button', { name: copy.categories.deleteButton })).toBeDisabled();
  await expect(dialog.getByText(copy.categories.lastOne)).toBeVisible();
});

test('names are checked on the phone: empty, too long, and a second room with the same name are refused', async ({ page }, info) => {
  onlyPixel(info);
  watch(page, 'page');
  const email = uniqueEmail('names');
  await signUp(page, email, 'Nia');
  await openRooms(page);

  await page.getByRole('button', { name: copy.categories.edit('Kitchen') }).click();
  const dialog = page.getByRole('dialog', { name: copy.categories.editTitle });
  const name = dialog.getByLabel(copy.categories.nameLabel);
  const save = dialog.getByRole('button', { name: copy.categories.save, exact: true });
  await name.fill('   ');
  await save.click();
  await expect(dialog.getByRole('alert')).toHaveText(copy.categories.errors.empty);
  await name.fill('x'.repeat(41));
  await save.click();
  await expect(dialog.getByRole('alert')).toHaveText(copy.categories.errors.long);
  await name.fill(' bedroom ');
  await save.click();
  await expect(dialog.getByRole('alert')).toHaveText(copy.categories.errors.duplicate);
  await expect(name).toBeFocused(); // typing goes on where it was
  await page.keyboard.press('Escape');

  const add = page.getByRole('form', { name: copy.categories.addHeading });
  await add.getByLabel(copy.categories.newNameLabel).fill('LIVING ROOM');
  await add.getByRole('button', { name: copy.categories.addButton }).click();
  await expect(add.getByRole('alert')).toHaveText(copy.categories.errors.duplicate);
  await expect(add.getByLabel(copy.categories.newNameLabel)).toBeFocused(); // back where the name is typed
  expect(await roomNames(page)).toEqual(DEFAULT_ROOMS);
  expect(await serverNames(await signedInClient(email))).toEqual(DEFAULT_ROOMS);

  // A save that fails on the phone itself (here: the phone's storage refuses one write): the person is told, the name
  // they typed stays, and focus goes back to it (not left on the button).
  const newName = add.getByLabel(copy.categories.newNameLabel);
  await newName.fill('Porch');
  await page.evaluate(() => {
    const add = IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add = function () {
      IDBObjectStore.prototype.add = add;
      const refusal = new Error('refused for the test');
      refusal.name = 'TestRefusal';
      throw refusal;
    };
  });
  await add.getByRole('button', { name: copy.categories.addButton }).click();
  await expect(add.getByRole('alert')).toHaveText(copy.categories.errors.failed);
  await expect(newName).toBeFocused();
  await expect(newName).toHaveValue('Porch');
  expect(await roomNames(page)).toEqual(DEFAULT_ROOMS);
  // The one warning this causes: the kind of failure only, never the name.
  const w = watched.find((x) => x.page === page)!;
  expect(w.problems.filter((p) => p.startsWith('warning: rooms: save: TestRefusal'))).toHaveLength(1);
  w.problems.splice(0, w.problems.length, ...w.problems.filter((p) => !p.startsWith('warning: rooms: save: TestRefusal')));
});

/** The long room name, the add form and both sheets stay inside the screen, with 44 px targets. */
async function checkFits(page: Page, tag: string) {
  const fits = async (label: string, what: ReturnType<Page['locator']>, whole = false) => {
    const vp = page.viewportSize()!;
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${label}: no sideways scrolling`).toBe(true);
    const box = (await what.boundingBox())!;
    expect(box.x, `${label}: left edge`).toBeGreaterThanOrEqual(-1);
    expect(box.x + box.width, `${label}: right edge`).toBeLessThanOrEqual(vp.width + 1);
    if (!whole) return;
    expect(box.y, `${label}: top edge`).toBeGreaterThanOrEqual(-1);
    expect(box.y + box.height, `${label}: bottom edge`).toBeLessThanOrEqual(vp.height + 1);
  };
  const long = room(page, 'A room with a very long name for testing');
  await fits(`${tag} long room`, long);
  for (const b of await long.getByRole('button').all()) {
    const box = (await b.boundingBox())!;
    expect(box.width, `${tag} row button width`).toBeGreaterThanOrEqual(44);
    expect(box.height, `${tag} row button height`).toBeGreaterThanOrEqual(44);
  }
  await fits(`${tag} add form`, page.getByRole('form', { name: copy.categories.addHeading }));
  await page.getByRole('button', { name: copy.categories.edit('Kitchen') }).click();
  await fits(`${tag} edit sheet`, page.getByRole('dialog'), true);
  await page.getByRole('dialog').getByRole('button', { name: copy.categories.deleteButton }).click();
  await fits(`${tag} move sheet`, page.getByRole('dialog', { name: copy.categories.moveTitle(1) }), true);
  await page.getByRole('dialog').getByRole('button', { name: copy.common.cancel }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
}

test('the list, the edit sheet and the move sheet fit phones (360, 430) and the Galaxy Tab S9 in portrait and landscape', async ({ browser }, info) => {
  onlyPixel(info);
  const phone = await newPhone(browser, info, 'phone', 'Pixel 7');
  const email = uniqueEmail('layout');
  await signUp(phone, email, 'Lia');
  await seedPlants(phone, 'Kitchen', ['Basil']);
  await openRooms(phone);
  await rename(phone, 'Office', 'A room with a very long name for testing');
  for (const size of [{ width: 360, height: 740 }, { width: 430, height: 900 }]) {
    await phone.setViewportSize(size);
    await checkFits(phone, `${size.width}x${size.height}`);
  }
  await phone.context().close();
  // Tablets: the device descriptors themselves (screen size, scale, touch, user agent), not a resized phone.
  for (const device of ['Galaxy Tab S9', 'Galaxy Tab S9 landscape'] as const) {
    const tablet = await newPhone(browser, info, device, device);
    await signIn(tablet, email);
    await openRooms(tablet);
    expect(tablet.viewportSize()).toEqual(devices[device].viewport);
    await checkFits(tablet, device);
    await tablet.context().close();
  }
});

test('crossed deletes on two phones (A: Kitchen into Bedroom; B offline: Bedroom into Kitchen): no plant is lost or hidden, and B is told where they went', async ({ browser }, info) => {
  onlyPixel(info);
  const { a, b, aClient } = await twoPhones(browser, info, 'crossed');
  await seedPlants(a, 'Kitchen', ['Basil']);
  await seedPlants(a, 'Bedroom', ['Fern']);
  await openRooms(b);
  await expect(room(b, 'Kitchen')).toContainText(copy.categories.plantCount(1), { timeout: 10_000 });
  await expect(room(b, 'Bedroom')).toContainText(copy.categories.plantCount(1));

  await b.context().setOffline(true);
  await openRooms(a);
  await a.getByRole('button', { name: copy.categories.edit('Kitchen') }).click();
  await a.getByRole('dialog', { name: copy.categories.editTitle }).getByRole('button', { name: copy.categories.deleteButton }).click();
  const aSheet = a.getByRole('dialog', { name: copy.categories.moveTitle(1) });
  await aSheet.getByRole('radio', { name: 'Bedroom' }).check();
  await aSheet.getByRole('button', { name: copy.categories.moveConfirm }).click();
  await expect.poll(() => serverPlantRooms(aClient)).toEqual({ Basil: 'Bedroom', Fern: 'Bedroom' });

  // B still shows Kitchen (offline, not pulled) and deletes Bedroom into it.
  await b.getByRole('button', { name: copy.categories.edit('Bedroom') }).click();
  await b.getByRole('dialog', { name: copy.categories.editTitle }).getByRole('button', { name: copy.categories.deleteButton }).click();
  const bSheet = b.getByRole('dialog', { name: copy.categories.moveTitle(1) });
  await bSheet.getByRole('radio', { name: 'Kitchen' }).check();
  await bSheet.getByRole('button', { name: copy.categories.moveConfirm }).click();
  await expect(b.getByTestId('rooms-status')).toHaveText(copy.categories.deletedMoved('Bedroom', 1, 'Kitchen'));

  await b.context().setOffline(false);
  const notice = copy.categories.notice({ kind: 'moved_elsewhere', room: 'Bedroom', intended: 'Kitchen', actual: 'Living Room' });
  // Shown at the top of the screen, and read out (an always-present live region, text only).
  await expect(b.getByTestId('room-notice-text')).toHaveText(notice, { timeout: 10_000 });
  await expect(b.getByTestId('room-notices').getByRole('status')).toHaveText(notice);
  const left = DEFAULT_ROOMS.filter((n) => n !== 'Kitchen' && n !== 'Bedroom');
  expect(await serverPlantRooms(aClient)).toEqual({ Basil: 'Living Room', Fern: 'Living Room' });
  expect(await serverNames(aClient)).toEqual(left);
  for (const phone of [a, b]) {
    await expect.poll(() => roomNames(phone), { timeout: 10_000 }).toEqual(left);
    await expect(room(phone, 'Living Room')).toContainText(copy.categories.plantCount(2), { timeout: 10_000 });
  }
  await expect(b.getByText(copy.held.notice(1))).toHaveCount(0); // nothing held
  await b.getByRole('button', { name: copy.categories.dismissNotice }).click();
  await expect(b.getByTestId('room-notice-text')).toHaveCount(0);
  await expect(b.getByTestId('room-notices').getByRole('status')).toHaveText('');
  allowOfflineNoise(b);
  await a.context().close(); await b.context().close();
});

test('a room can be dragged with a finger (touch pointer), without the page scrolling away', async ({ page }, info) => {
  onlyPixel(info);
  watch(page, 'page');
  await signUp(page, uniqueEmail('touch'), 'Tia');
  await openRooms(page);
  // Real touch input through Chromium's DevTools protocol (Playwright's touchscreen can only tap).
  const cdp = await page.context().newCDPSession(page);
  const handle = (await room(page, 'Greenhouse').getByTestId('drag-handle').boundingBox())!;
  const top = (await room(page, 'Living Room').boundingBox())!;
  const x = handle.x + handle.width / 2;
  const scrollBefore = await page.evaluate(() => window.scrollY);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: handle.y + handle.height / 2 }] });
  for (let i = 1; i <= 12; i++) {
    const y = handle.y + handle.height / 2 + ((top.y + 4) - (handle.y + handle.height / 2)) * (i / 12);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect.poll(() => roomNames(page)).toEqual(['Greenhouse', ...DEFAULT_ROOMS.slice(0, 6)]);
  await expect(page.getByTestId('rooms-status')).toHaveText(copy.categories.moved('Greenhouse', 1, 7));
  expect(await page.evaluate(() => window.scrollY)).toBe(scrollBefore);
});
