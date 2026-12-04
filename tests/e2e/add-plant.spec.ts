import { fileURLToPath } from 'node:url';
import { devices, expect, test as base, type Browser, type BrowserContext, type Page, type TestInfo } from '@playwright/test';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { copy } from '../../src/copy';
import { TEST_EMAIL_DOMAIN, createConfirmedUser, deleteTestUsers, stack } from './stack';

// Add plant (Task 9): the species search, the camera (Chromium's fake camera: --use-fake-device-for-media-stream),
// saving offline and sending when back online, refusals that keep the form, and KI-19 on two phones. My Garden is
// Task 10, so a saved plant is checked on this screen ("Just added", with its photo from the phone copy), on the
// Calendar, in the phone's outbox and on the server.

// Chromium's fake camera is added to each project's own launch options (the browser stays as the project sets it).
// Other browsers have no fake camera: there, the camera tests are skipped and the Pothos test takes its photo from the
// library.
const test = base.extend({
  launchOptions: [async ({ launchOptions, browserName }, use) => {
    await use(browserName === 'chromium' ? { ...launchOptions, args: [...(launchOptions.args ?? []), '--use-fake-device-for-media-stream'] } : launchOptions);
  }, { scope: 'worker' }],
});
const cameraAllowed = { permissions: async ({ browserName }: { browserName: string }, provide: (p: string[]) => Promise<void>) => { await provide(browserName === 'chromium' ? ['camera'] : []); } };
const onlyFakeCamera = (browserName: string) => test.skip(browserName !== 'chromium', 'needs Chromium\'s fake camera and its camera permission answers');

const PASSWORD = 'Sproutsy-2026';
const FIXTURE = fileURLToPath(new URL('../fixtures/orientation-6.jpg', import.meta.url));
const created: string[] = [];
let counter = 0;
function uniqueEmail(tag: string): string {
  const email = `plant-${tag}-${Date.now()}-${counter++}-${Math.random().toString(36).slice(2, 6)}@${TEST_EMAIL_DOMAIN}`;
  created.push(email);
  return email;
}
test.afterAll(async () => { await deleteTestUsers(created); });

// As in the other suites: a page error, console error or console warning the test did not expect fails it.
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
/** Drop the one console line Chromium writes for a refusal the test expects (it logs every failed response). */
function allowExpected(page: Page, pattern: RegExp, count: number) {
  const w = watched.find((x) => x.page === page);
  if (!w) return;
  const matching = w.problems.filter((p) => pattern.test(p));
  expect(matching, 'expected refusals').toHaveLength(count);
  w.problems.splice(0, w.problems.length, ...w.problems.filter((p) => !pattern.test(p)));
}
/**
 * Keeps every camera stream the app is given, to read its tracks' state. `held`: streams still live now; `taken`: all
 * ever opened. (React's development mode mounts the camera twice on purpose, so the first is taken and let go at once:
 * counts, not a fixed list.)
 */
async function trackStreams(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { streams: MediaStream[] };
    w.streams = [];
    const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async (c) => { const s = await real(c); w.streams.push(s); return s; };
  });
  return {
    held: () => page.evaluate(() => (window as unknown as { streams: MediaStream[] }).streams.filter((s) => s.getTracks().some((t) => t.readyState === 'live')).length),
    taken: () => page.evaluate(() => (window as unknown as { streams: MediaStream[] }).streams.length),
  };
}
/** Whether focus is inside `el`. */
const focusInside = (page: Page, testId: string) => page.evaluate((id) => !!document.querySelector(`[data-testid="${id}"]`)?.contains(document.activeElement), testId);
const onlyPixel = (info: TestInfo) => test.skip(info.project.name !== 'pixel', 'a flow that only needs one phone size: run once, on the Pixel project');

async function signUp(page: Page, email: string, name: string) {
  await page.goto('/');
  await page.getByRole('button', { name: copy.auth.switchToSignUp }).click();
  await page.getByLabel(copy.auth.displayName).fill(name);
  await page.getByLabel(copy.auth.email).fill(email);
  await page.getByLabel(copy.auth.password, { exact: true }).fill(PASSWORD);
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

async function newPhone(browser: Browser, info: TestInfo, who: string, device: 'iPhone 14' | 'Pixel 7'): Promise<Page> {
  const { defaultBrowserType: _ignored, ...descriptor } = devices[device];
  const context: BrowserContext = await browser.newContext({ ...descriptor, baseURL: info.project.use.baseURL });
  const page = await context.newPage();
  watch(page, who);
  return page;
}

const nav = (page: Page, name: string) => page.getByRole('navigation', { name: copy.nav.label }).getByRole('link', { name }).click();
const outboxSize = (page: Page) => page.evaluate(async () => {
  const load = (path: string) => import(/* @vite-ignore */ path);
  return (await (await load('/src/lib/local/outbox.ts')).allEntries()).length as number;
});

/** The server's view of the household's plants, as that person (row security applies). */
async function serverPlants(client: SupabaseClient) {
  const { data, error } = await client.from('plants').select('id, species_id, custom_species, nickname, cover_photo_id, categories(name)');
  if (error) throw new Error(`read plants failed: ${error.message}`);
  return data as unknown as { id: string; species_id: string | null; custom_species: string | null; nickname: string | null; cover_photo_id: string | null; categories: { name: string } }[];
}

/** Search, pick the first match, and land on the second step. */
async function pickSpecies(page: Page, query: string, common: string) {
  await page.getByLabel(copy.add.searchLabel).fill(query);
  await page.getByRole('list', { name: copy.add.resultsLabel }).getByRole('button', { name: new RegExp(`^${common}`) }).first().click();
  await expect(page.getByTestId('chosen-name')).toHaveText(common);
}

/** No sideways scrolling, and every button in the screen (or `within`) at least 44 px both ways. */
async function checkFits(page: Page, label: string, within = page.locator('main')) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${label}: no sideways scrolling`).toBe(true);
  for (const b of await within.getByRole('button').all()) {
    const box = await b.boundingBox();
    if (!box) continue;
    expect(box.height, `${label}: button height`).toBeGreaterThanOrEqual(44);
    expect(box.width, `${label}: button width`).toBeGreaterThanOrEqual(44);
  }
}

test.describe('with the camera allowed', () => {
  test.use(cameraAllowed);

  test('add "Pothos" in Kitchen with a photo, offline: it is shown at once; back online the outbox empties and it is in the cloud', async ({ page, context, browserName }) => {
    watch(page, 'page');
    const cameras = await trackStreams(page);
    const email = uniqueEmail('offline');
    await signUp(page, email, 'Pia');
    await nav(page, copy.nav.add);
    await expect(page.getByRole('heading', { name: copy.add.title, level: 1 })).toBeVisible();
    await checkFits(page, 'search');

    await context.setOffline(true);
    await expect(page.getByTestId('add-connection')).toHaveText(copy.add.offlineNote);
    await pickSpecies(page, 'pothos', 'Pothos');

    // The camera: a live view, then the shutter gives a JPEG (other browsers: the library).
    await page.getByRole('button', { name: copy.add.addPhoto }).click();
    const camera = page.getByRole('dialog', { name: copy.camera.label });
    await expect(camera).toBeVisible();
    const vp = page.viewportSize()!;
    expect(await camera.boundingBox(), 'the camera covers the whole screen').toEqual({ x: 0, y: 0, width: vp.width, height: vp.height });
    if (browserName === 'chromium') {
      const shutter = camera.getByRole('button', { name: copy.camera.shutter });
      await expect(shutter).toBeEnabled();
      await checkFits(page, 'camera', camera);
      await expect(camera.getByRole('button', { name: copy.camera.library })).toBeVisible();
      const box = (await shutter.boundingBox())!;
      expect(box.y + box.height, 'shutter on screen').toBeLessThanOrEqual(vp.height);
      expect(box.x + box.width, 'shutter on screen').toBeLessThanOrEqual(vp.width);
      await shutter.click();
    } else {
      const chooser = page.waitForEvent('filechooser');
      await camera.getByRole('button', { name: copy.camera.library }).click();
      await (await chooser).setFiles(FIXTURE);
    }
    await expect(camera).toHaveCount(0);
    const preview = page.getByTestId('photo-preview');
    await expect(preview).toBeVisible();
    expect(await preview.evaluate(async (img: HTMLImageElement) => (await (await fetch(img.src)).blob()).type)).toBe('image/jpeg');
    // The camera was let go when it closed.
    await expect.poll(cameras.held).toBe(0);

    await page.getByRole('radio', { name: 'Kitchen' }).check();
    await checkFits(page, 'details');
    await page.getByRole('button', { name: copy.add.save }).click();
    await expect(page.getByTestId('add-status')).toHaveText(copy.add.added('Pothos', 'Kitchen'));
    // Shown from the phone copy, offline, with its photo; and the form is ready for the next plant.
    const card = page.getByTestId('just-added');
    await expect(card).toContainText('Pothos');
    await expect(card).toContainText('Kitchen');
    await expect(page.getByTestId('just-added-image')).toHaveAttribute('data-photo', 'yes');
    expect(await page.getByTestId('just-added-image').evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    await expect(page.getByLabel(copy.add.searchLabel)).toBeFocused();
    expect(await outboxSize(page)).toBe(4); // the plant, two uploads, the photo row

    await nav(page, copy.nav.calendar);
    const today = page.getByRole('heading', { name: new RegExp(copy.calendar.today) }).locator('xpath=following-sibling::*[1]');
    await expect(today).toContainText('Pothos');
    await expect(today).toContainText('Kitchen');

    const client = await signedInClient(email);
    expect(await serverPlants(client)).toEqual([]); // nothing has left the phone yet
    await context.setOffline(false);
    await expect.poll(() => outboxSize(page), { timeout: 15_000 }).toBe(0);
    const [plant] = await serverPlants(client);
    expect(plant).toMatchObject({ species_id: 'epipremnum-aureum', custom_species: null, categories: { name: 'Kitchen' } });
    const { data: files } = await client.storage.from('plant-photos').list(plant.id);
    expect((files ?? []).map((f) => f.name).sort()).toEqual([`${plant.cover_photo_id}.jpg`, `${plant.cover_photo_id}_thumb.jpg`]);
    const { data: photoRows } = await client.from('plant_photos').select('id, plant_id');
    expect(photoRows).toEqual([{ id: plant.cover_photo_id, plant_id: plant.id }]);
    allowOfflineNoise(page);
  });
});

test.describe('the live camera', () => {
  test.use(cameraAllowed);

  test('is let go when the app goes to the background (taken again on return) and when it closes; no flash switch without a torch', async ({ page, browserName }, info) => {
    onlyPixel(info);
    onlyFakeCamera(browserName);
    watch(page, 'page');
    const { held, taken } = await trackStreams(page);
    const setVisibility = (state: 'hidden' | 'visible') => page.evaluate((v) => {
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v });
      document.dispatchEvent(new Event('visibilitychange'));
    }, state);

    await signUp(page, uniqueEmail('release'), 'Rae');
    await nav(page, copy.nav.add);
    await pickSpecies(page, 'monstera', 'Swiss cheese plant');
    await page.getByRole('button', { name: copy.add.addPhoto }).click();
    const camera = page.getByRole('dialog', { name: copy.camera.label });
    await expect(camera.getByRole('button', { name: copy.camera.shutter })).toBeEnabled();
    await expect.poll(held).toBe(1);
    // Chromium's fake camera has no torch, so there is no flash switch (it is shown only when the camera has one).
    await page.waitForTimeout(3_500); // longer than the torch check (12 × 250 ms)
    await expect(camera.getByRole('button', { name: copy.camera.flashOn })).toHaveCount(0);

    const before = await taken();
    await setVisibility('hidden');
    await expect.poll(held).toBe(0);
    await setVisibility('visible');
    await expect.poll(held).toBe(1);
    expect(await taken()).toBe(before + 1);
    await expect(camera.getByRole('button', { name: copy.camera.shutter })).toBeEnabled();

    await camera.getByRole('button', { name: copy.camera.close }).click();
    await expect(camera).toHaveCount(0);
    await expect.poll(held).toBe(0);
    await expect(page.getByRole('button', { name: copy.add.addPhoto })).toBeFocused();
  });

  test('keeps Tab and Shift+Tab inside; a frame that cannot be drawn says so and gives no blank photo', async ({ page, browserName }, info) => {
    onlyPixel(info);
    onlyFakeCamera(browserName);
    watch(page, 'page');
    await signUp(page, uniqueEmail('trap'), 'Tia');
    await nav(page, copy.nav.add);
    await pickSpecies(page, 'aloe', 'Aloe');
    await page.getByRole('button', { name: copy.add.addPhoto }).click();
    const camera = page.getByRole('dialog', { name: copy.camera.label });
    await expect(camera.getByRole('button', { name: copy.camera.shutter })).toBeEnabled();
    for (const key of ['Tab', 'Shift+Tab']) {
      for (let i = 0; i < 6; i++) {
        await page.keyboard.press(key);
        expect(await focusInside(page, 'camera'), `${key} #${i + 1} stays in the camera`).toBe(true);
      }
    }

    // The browser can't give a drawing surface: the photo is refused (never a blank JPEG), and the camera stays open.
    await page.evaluate(() => { HTMLCanvasElement.prototype.getContext = () => null; });
    await camera.getByRole('button', { name: copy.camera.shutter }).click();
    await expect(camera.getByRole('alert')).toHaveText(copy.camera.captureFailed);
    await expect(camera).toBeVisible();
    await expect(page.getByTestId('photo-preview')).toHaveCount(0);
    allowExpected(page, /^warning: camera: capture: CanvasUnavailable @/, 1);
  });
});

test('camera refused: the message and Choose from library appear, and a library photo is saved upright', async ({ page, browserName }, info) => {
  onlyPixel(info);
  onlyFakeCamera(browserName);
  watch(page, 'page');
  const email = uniqueEmail('denied');
  await signUp(page, email, 'Dan');
  await nav(page, copy.nav.add);
  await page.getByLabel(copy.add.searchLabel).fill('Grandma’s cutting');
  await page.getByRole('button', { name: copy.add.useCustom('Grandma’s cutting') }).click();
  await page.getByRole('button', { name: copy.add.addPhoto }).click();
  const camera = page.getByRole('dialog', { name: copy.camera.label });
  await expect(camera.getByRole('alert')).toHaveText(copy.camera.denied);
  await expect(camera.getByRole('button', { name: copy.camera.shutter })).toHaveCount(0);
  allowExpected(page, /^warning: camera: start: NotAllowedError @/, 1); // the kind only
  const chooser = page.waitForEvent('filechooser');
  await camera.getByRole('button', { name: copy.camera.library }).click();
  await (await chooser).setFiles(FIXTURE);
  await expect(page.getByTestId('photo-preview')).toBeVisible();
  await page.getByRole('button', { name: copy.add.save }).click();
  await expect(page.getByTestId('add-status')).toHaveText(copy.add.added('Grandma’s cutting', 'Living Room'));
  // The thumbnail kept on the phone is upright (the fixture is stored 4000×3000 with EXIF orientation 6).
  const size = await page.getByTestId('just-added-image').evaluate(async (img: HTMLImageElement) => {
    await img.decode();
    return { width: img.naturalWidth, height: img.naturalHeight };
  });
  expect(size).toEqual({ width: 360, height: 480 });
});

test('no camera on the device: says so, and the library is still there', async ({ page }, info) => {
  onlyPixel(info);
  watch(page, 'page');
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('none', 'NotFoundError'));
  });
  await signUp(page, uniqueEmail('nocam'), 'Noa');
  await nav(page, copy.nav.add);
  await pickSpecies(page, 'aloe', 'Aloe');
  await page.getByRole('button', { name: copy.add.addPhoto }).click();
  const camera = page.getByRole('dialog', { name: copy.camera.label });
  await expect(camera.getByRole('alert')).toHaveText(copy.camera.none);
  await expect(camera.getByRole('button', { name: copy.camera.library })).toBeVisible();
  allowExpected(page, /^warning: camera: start: NotFoundError @/, 1);
  // Focus stays in the dialog here too (close and Choose from library).
  for (const key of ['Tab', 'Tab', 'Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab']) {
    await page.keyboard.press(key);
    expect(await focusInside(page, 'camera'), `${key} stays in the camera`).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(camera).toHaveCount(0);
  await expect(page.getByRole('button', { name: copy.add.addPhoto })).toBeFocused();
});

test('browse by kind, the optional details, and refusals that keep the form (a bad value; writes stopped by a household switch)', async ({ page }, info) => {
  onlyPixel(info);
  watch(page, 'page');
  const email = uniqueEmail('details');
  await signUp(page, email, 'Bea');
  await nav(page, copy.nav.add);
  await page.getByRole('button', { name: new RegExp(`^${copy.add.groups.ferns}`) }).click();
  await page.getByRole('button', { name: /^Boston fern/ }).click();
  await expect(page.getByTestId('chosen-name')).toHaveText('Boston fern');
  await page.getByRole('radio', { name: 'Bathroom' }).check();
  await page.getByText(copy.add.moreDetails).click();
  await page.getByLabel(copy.add.nickname).fill('Fernando');
  await page.getByRole('radio', { name: copy.add.precision.month }).check();
  await page.getByLabel(copy.add.acquiredMonth).selectOption({ label: 'March' });
  await page.getByLabel(copy.add.acquiredYear).fill('2024');
  await page.getByLabel(copy.add.lastWatered).fill('2026-11-30');
  await page.getByLabel(copy.add.waterEvery).fill('0');
  await page.getByLabel(copy.add.notes).fill('By the window');

  await page.getByRole('button', { name: copy.add.save }).click();
  await expect(page.getByRole('alert')).toHaveText(copy.add.errors.frequency);
  await expect(page.getByLabel(copy.add.waterEvery)).toBeFocused();
  await expect(page.getByLabel(copy.add.nickname)).toHaveValue('Fernando'); // kept as typed
  await page.getByLabel(copy.add.waterEvery).fill('10');

  // A household switch or sign-out has stopped writes (KI-21): the save is refused in plain words, nothing is kept,
  // and the form stays.
  await page.evaluate(async () => { (await import(/* @vite-ignore */ '/src/lib/local/db.ts' as string)).stopWrites(); });
  await page.getByRole('button', { name: copy.add.save }).click();
  await expect(page.getByRole('alert')).toHaveText(copy.add.errors.wiped);
  await expect(page.getByTestId('chosen-name')).toHaveText('Boston fern');
  await expect(page.getByLabel(copy.add.notes)).toHaveValue('By the window');
  expect(await outboxSize(page)).toBe(0);
  await page.evaluate(async () => { (await import(/* @vite-ignore */ '/src/lib/local/db.ts' as string)).resumeWrites(); });

  await page.getByRole('button', { name: copy.add.save }).click();
  await expect(page.getByTestId('add-status')).toHaveText(copy.add.added('Fernando', 'Bathroom'));
  const client = await signedInClient(email);
  await expect.poll(async () => (await serverPlants(client)).length).toBe(1);
  const { data } = await client.from('plants').select('nickname, species_id, acquired_on, acquired_precision, water_every_days, notes');
  expect(data).toEqual([{ nickname: 'Fernando', species_id: 'nephrolepis-exaltata', acquired_on: '2024-03-01', acquired_precision: 'month', water_every_days: 10, notes: 'By the window' }]);
  const { data: events } = await client.from('care_events').select('kind, occurred_on');
  expect(events).toEqual([{ kind: 'watered', occurred_on: '2026-11-30' }]);
  // The next plant starts in the room used last.
  await pickSpecies(page, 'basil', 'Basil');
  await expect(page.getByRole('radio', { name: 'Bathroom' })).toBeChecked();
});

test('KI-19 on two phones: B adds a plant to Kitchen offline while A deletes Kitchen; B\'s plant goes to the first remaining room and B is told', async ({ browser }, info) => {
  onlyPixel(info);
  const a = await newPhone(browser, info, 'A (iphone)', 'iPhone 14');
  const b = await newPhone(browser, info, 'B (pixel)', 'Pixel 7');
  const aEmail = uniqueEmail('ki19-a');
  await signUp(a, aEmail, 'Ana');
  const bEmail = uniqueEmail('ki19-b');
  await createConfirmedUser(bEmail, PASSWORD);
  const bClient = await signedInClient(bEmail);
  await bClient.rpc('ensure_household', { p_display_name: 'Ben' });
  const aClient = await signedInClient(aEmail);
  const { data: invite } = await aClient.rpc('create_household_invite');
  const { data: joined } = await bClient.rpc('join_household_with_code', { p_code: (invite as { code: string }[])[0].code, p_bring_plants: false });
  expect((joined as { ok: boolean }).ok).toBe(true);
  await signIn(b, bEmail);

  // B, offline, adds Basil to Kitchen (B's phone still has Kitchen).
  await nav(b, copy.nav.add);
  await b.context().setOffline(true);
  await pickSpecies(b, 'basil', 'Basil');
  await b.getByRole('radio', { name: 'Kitchen' }).check();
  await b.getByRole('button', { name: copy.add.save }).click();
  await expect(b.getByTestId('add-status')).toHaveText(copy.add.added('Basil', 'Kitchen'));

  // Meanwhile A deletes Kitchen (moving its plants, none on the server, to Bedroom).
  await nav(a, copy.nav.profile);
  await a.getByRole('link', { name: copy.profile.rooms }).click();
  await a.getByRole('button', { name: copy.categories.edit('Kitchen') }).click();
  await a.getByRole('dialog', { name: copy.categories.editTitle }).getByRole('button', { name: copy.categories.deleteButton }).click();
  const sheet = a.getByRole('dialog', { name: copy.categories.deleteTitle('Kitchen') });
  await sheet.getByRole('radio', { name: 'Bedroom' }).check();
  await sheet.getByRole('button', { name: copy.categories.deleteConfirm }).click();
  await expect.poll(async () => (await aClient.from('categories').select('name').eq('name', 'Kitchen')).data?.length).toBe(0);

  // B comes back online: the plant goes to the first remaining room (Living Room, first in house order), nothing is
  // held, no room is made, and B is told where it went.
  await b.context().setOffline(false);
  await expect.poll(() => outboxSize(b), { timeout: 15_000 }).toBe(0);
  const plants = await serverPlants(aClient);
  expect(plants.map((p) => [p.species_id, p.categories.name])).toEqual([['ocimum-basilicum', 'Living Room']]);
  expect((await aClient.from('categories').select('name')).data?.map((r) => r.name).sort()).toEqual(['Bathroom', 'Bedroom', 'Greenhouse', 'Living Room', 'Office', 'Outdoor Garden']);
  await expect(b.getByTestId('room-notice-text')).toHaveText("Basil was added to Kitchen, which was deleted on another phone, so it's in Living Room now.");
  await expect(b.getByText(copy.held.notice(1))).toHaveCount(0);
  allowOfflineNoise(b);
  // The first send was refused once (Kitchen was gone): that refusal is what moved it.
  allowExpected(b, /status of 409 \(Conflict\) @ \S+\/rest\/v1\/plants\?on_conflict=id$/, 1);
  await a.context().close(); await b.context().close();
});
