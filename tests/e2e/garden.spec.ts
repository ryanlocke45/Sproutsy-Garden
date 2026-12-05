import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { expect, test as base, type Page, type Request, type TestInfo } from '@playwright/test';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { copy } from '../../src/copy';
import { TEST_EMAIL_DOMAIN, admin, createConfirmedUser, deleteTestUsers, stack } from './stack';

// My Garden (Task 10): the gallery from the phone copy (grid and list, search, sort, filters, archived), only 480 px
// thumbnails fetched and only near the screen, cached on the phone for offline, and a big garden (Review Focus 3).
// Gardens are seeded on the local stack with dedicated test accounts (row security applies: the person's own client).

// Chromium's fake camera, for the Pothos test (as in add-plant.spec.ts); other browsers take the photo from the library.
const test = base.extend({
  launchOptions: [async ({ launchOptions, browserName }, use) => {
    await use(browserName === 'chromium' ? { ...launchOptions, args: [...(launchOptions.args ?? []), '--use-fake-device-for-media-stream'] } : launchOptions);
  }, { scope: 'worker' }],
});

const PASSWORD = 'Sproutsy-2026';
const FIXTURE = fileURLToPath(new URL('../fixtures/orientation-6.jpg', import.meta.url));
const BUCKET = 'plant-photos';
const created: string[] = [];
const uploaded: string[] = [];
let counter = 0;
function uniqueEmail(tag: string): string {
  const email = `garden-${tag}-${Date.now()}-${counter++}-${Math.random().toString(36).slice(2, 6)}@${TEST_EMAIL_DOMAIN}`;
  created.push(email);
  return email;
}
test.afterAll(async () => {
  // The seeded files first (deleting a household doesn't remove its files), then the accounts and their households.
  const db = admin();
  while (uploaded.length) {
    const { error } = await db.storage.from(BUCKET).remove(uploaded.splice(0, 500));
    if (error) throw new Error(`seed file cleanup failed: ${error.message}`);
  }
  await deleteTestUsers(created);
});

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
const only = (info: TestInfo, projects: string[], why: string) => test.skip(!projects.includes(info.project.name), why);

// ---- dates, as the phone counts them (local calendar days; the browser runs in this machine's time zone) ----

const pad = (n: number) => String(n).padStart(2, '0');
const dayOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const daysFromToday = (n: number) => { const d = new Date(); return dayOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); };
/** "Dec 4", with the year when it isn't this year. */
function short(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', ...(y !== new Date().getFullYear() ? { year: 'numeric' } : {}) };
  return new Date(y, m - 1, d).toLocaleDateString('en-US', opts);
}

// ---- the local stack ----

async function signedInClient(email: string): Promise<SupabaseClient> {
  const s = stack();
  const client = createClient(s.url, s.anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await client.auth.signInWithPassword({ email, password: PASSWORD });
  if (error) throw new Error(`test sign-in failed: ${error.message}`);
  return client;
}

type SeedPlant = {
  species?: string; custom?: string; nickname?: string; room: string; acquiredOn: string;
  precision?: 'day' | 'month' | 'year'; every?: number; watered?: string[]; photos?: number; archived?: boolean;
};
type Seeded = { email: string; plantIds: string[]; thumbs: string[]; fulls: string[] };
type PhotoBytes = { thumb: Buffer; full: Buffer };

async function inChunks<T>(rows: T[], size: number, send: (chunk: T[]) => PromiseLike<{ error: { message: string } | null }>) {
  for (let i = 0; i < rows.length; i += size) {
    const { error } = await send(rows.slice(i, i + size));
    if (error) throw new Error(`seed insert failed: ${error.message}`);
  }
}
async function pool<T>(items: T[], width: number, run: (item: T) => Promise<void>) {
  let next = 0;
  await Promise.all(Array.from({ length: width }, async () => { while (next < items.length) await run(items[next++]); }));
}

/** A dedicated test account with a household and these plants, written as that person (row security applies). */
async function seedGarden(tag: string, plants: SeedPlant[], bytes?: PhotoBytes): Promise<Seeded> {
  const email = uniqueEmail(tag);
  await createConfirmedUser(email, PASSWORD);
  const client = await signedInClient(email);
  const made = await client.rpc('ensure_household', { p_display_name: 'Gardener' });
  if (made.error) throw new Error(`ensure_household failed: ${made.error.message}`);
  const householdId = made.data as string;
  const { data: cats, error } = await client.from('categories').select('id, name');
  if (error || !cats) throw new Error(`categories read failed: ${error?.message}`);
  const room = new Map(cats.map((c) => [c.name as string, c.id as string]));

  const plantRows: object[] = [];
  const photoRows: object[] = [];
  const eventRows: object[] = [];
  const files: { path: string; body: Buffer }[] = [];
  const out: Seeded = { email, plantIds: [], thumbs: [], fulls: [] };
  for (const p of plants) {
    const id = randomUUID();
    const photoIds = Array.from({ length: p.photos ?? 0 }, () => randomUUID());
    out.plantIds.push(id);
    plantRows.push({
      id, household_id: householdId, category_id: room.get(p.room), species_id: p.species ?? null, custom_species: p.custom ?? null,
      nickname: p.nickname ?? null, acquired_on: p.acquiredOn, acquired_precision: p.precision ?? 'day', water_every_days: p.every ?? 7,
      cover_photo_id: photoIds[0] ?? null, archived_at: p.archived ? new Date().toISOString() : null,
    });
    for (const [i, photoId] of photoIds.entries()) {
      const path = `${id}/${photoId}.jpg`;
      const thumbPath = `${id}/${photoId}_thumb.jpg`;
      photoRows.push({ id: photoId, household_id: householdId, plant_id: id, path, thumb_path: thumbPath, taken_at: new Date(Date.now() - i * 86_400_000).toISOString() });
      if (!bytes) throw new Error('photos need bytes');
      files.push({ path: thumbPath, body: bytes.thumb }, { path, body: bytes.full });
      if (i === 0) { out.thumbs.push(thumbPath); out.fulls.push(path); }
    }
    for (const on of p.watered ?? []) eventRows.push({ household_id: householdId, plant_id: id, kind: 'watered', occurred_on: on });
  }
  await inChunks(plantRows, 250, (c) => client.from('plants').insert(c));
  await pool(files, 16, async (f) => {
    const { error: e } = await client.storage.from(BUCKET).upload(f.path, f.body, { contentType: 'image/jpeg' });
    if (e) throw new Error(`seed upload failed: ${e.message}`);
    uploaded.push(f.path);
  });
  await inChunks(photoRows, 500, (c) => client.from('plant_photos').insert(c));
  await inChunks(eventRows, 500, (c) => client.from('care_events').insert(c));
  return out;
}

/**
 * A 360×480 thumbnail and a 1500×2000 full photo as the app makes them (JPEG at 0.85), drawn in the browser with a
 * gradient and fine noise so they weigh about what a real photo does. Drawn here rather than by the app's own code so
 * the same test can run against a production build.
 */
async function photoBytes(page: Page): Promise<PhotoBytes> {
  const out = await page.evaluate(async () => {
    const draw = async (w: number, h: number) => {
      const canvas = new OffscreenCanvas(w, h);
      const ctx = canvas.getContext('2d')!;
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#2f6b45'); g.addColorStop(0.5, '#8bbf6a'); g.addColorStop(1, '#e8dcc0');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      const img = ctx.getImageData(0, 0, w, h);
      let seed = 7;
      for (let i = 0; i < img.data.length; i += 4) {
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        const n = (seed % 41) - 20;
        img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
      }
      ctx.putImageData(img, 0, 0);
      const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.85 });
      let s = '';
      for (const x of new Uint8Array(await blob.arrayBuffer())) s += String.fromCharCode(x);
      return btoa(s);
    };
    return { thumb: await draw(360, 480), full: await draw(1500, 2000) };
  });
  return { thumb: Buffer.from(out.thumb, 'base64'), full: Buffer.from(out.full, 'base64') };
}

// ---- the app ----

async function signIn(page: Page, email: string) {
  await page.goto('/');
  await page.getByLabel(copy.auth.email).fill(email);
  await page.getByLabel(copy.auth.password, { exact: true }).fill(PASSWORD);
  const sync = page.waitForResponse((r) => /\/rpc\/my_household_id/.test(r.url()) && r.ok());
  await page.getByRole('button', { name: copy.auth.signIn, exact: true }).click();
  await sync;
}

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

/** The number of plants in the phone copy (IndexedDB), to know the first pull has landed. */
const localPlants = (page: Page) => page.evaluate(() => new Promise<number>((resolve, reject) => {
  const open = indexedDB.open('plant-app');
  open.onerror = () => reject(open.error);
  open.onsuccess = () => {
    const db = open.result;
    const req = db.transaction('plants').objectStore('plants').count();
    req.onsuccess = () => { db.close(); resolve(req.result); };
    req.onerror = () => { db.close(); reject(req.error); };
  };
}));

const nav = (page: Page, name: string) => page.getByRole('navigation', { name: copy.nav.label }).getByRole('link', { name }).click();
const cards = (page: Page) => page.getByTestId('plant-card');
const card = (page: Page, name: string) => page.getByRole('article', { name, exact: true });
const cardNames = (page: Page) => cards(page).evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
const outboxSize = (page: Page) => page.evaluate(async () => {
  const load = (path: string) => import(/* @vite-ignore */ path);
  return (await (await load('/src/lib/local/outbox.ts')).allEntries()).length as number;
});

/**
 * Photo fetches from the storage API (GET; the outbox's uploads are POSTs), in order. Any other image fetched over the
 * network is put in the list too, whole, so it fails the "only _thumb.jpg" checks (default pictures are data: URLs and
 * photos from the phone blob: URLs: neither is a network request).
 */
function photoRequests(page: Page): string[] {
  const seen: string[] = [];
  page.on('request', (r: Request) => {
    if (r.method() !== 'GET') return;
    const m = /\/storage\/v1\/object\/(?:authenticated\/|public\/|sign\/)?plant-photos\/([^?]+)/.exec(r.url());
    if (m) seen.push(decodeURIComponent(m[1]));
    else if (r.resourceType() === 'image' && /^https?:/.test(r.url())) seen.push(r.url());
  });
  return seen;
}

/** No sideways scrolling, and every button in the screen at least 44 px both ways. */
async function checkFits(page: Page, label: string) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${label}: no sideways scrolling`).toBe(true);
  for (const b of await page.locator('main').getByRole('button').all()) {
    const box = await b.boundingBox();
    if (!box) continue;
    expect(box.height, `${label}: button height`).toBeGreaterThanOrEqual(44);
    expect(box.width, `${label}: button width`).toBeGreaterThanOrEqual(44);
  }
}

/** Whether the card's image is the loaded photo (from the phone or the server), decoded and not blank. */
const photoShown = (page: Page, name: string) => card(page, name).getByTestId('plant-image').evaluate(async (el) => {
  if (!(el instanceof HTMLImageElement) || el.dataset.photo !== 'yes') return false;
  try { await el.decode(); } catch { return false; }
  return el.naturalWidth > 0;
});

// The basic garden: one plant per case the card shows.
function basicGarden(): SeedPlant[] {
  return [
    { species: 'epipremnum-aureum', room: 'Kitchen', acquiredOn: daysFromToday(-9), watered: [daysFromToday(-2)], photos: 1 }, // Pothos: Day 10, next in 5 days
    { species: 'monstera-deliciosa', nickname: 'Fernando', room: 'Living Room', acquiredOn: '2024-03-01', precision: 'month', watered: [daysFromToday(-10)] }, // late
    { custom: 'Grandma’s cutting', room: 'Outdoor Garden', acquiredOn: daysFromToday(0) }, // never watered: due today
    { species: 'ocimum-basilicum', room: 'Greenhouse', acquiredOn: daysFromToday(-200), watered: [daysFromToday(-6)] }, // next check tomorrow
    { species: 'ficus-lyrata', room: 'Living Room', acquiredOn: '2023-01-01', archived: true },
  ];
}
const AZ = ['Basil', 'Fernando', 'Grandma’s cutting', 'Pothos'];

let bytes: PhotoBytes | null = null;
async function getBytes(page: Page): Promise<PhotoBytes> {
  if (!bytes) { await page.goto('/'); bytes = await photoBytes(page); }
  return bytes;
}

test('each plant is a card with its photo, name, age, last watered, next check and the dot; grid and list fit the screen; the view is remembered', async ({ page }) => {
  watch(page, 'page');
  const seeded = await seedGarden('cards', basicGarden(), await getBytes(page));
  const requested = photoRequests(page);
  await signIn(page, seeded.email);
  await expect.poll(() => localPlants(page)).toBe(5);
  await nav(page, copy.nav.garden);

  await expect(page.getByRole('heading', { name: copy.garden.title, level: 1 })).toBeVisible();
  await expect(page.getByTestId('garden-count')).toHaveText(copy.garden.count(4));
  const list = page.getByTestId('garden-list');
  await expect(list).toHaveAttribute('data-view', 'grid'); // the default
  expect(await cardNames(page)).toEqual(AZ); // A–Z by default; the archived plant isn't here

  const pothos = card(page, 'Pothos');
  await pothos.scrollIntoViewIfNeeded(); // a short landscape screen
  await expect(pothos.getByTestId('card-age')).toHaveText('Day 10');
  await expect(pothos.getByTestId('card-watered')).toHaveText(copy.garden.wateredOn(short(daysFromToday(-2))));
  await expect(pothos.getByTestId('card-next')).toHaveText(copy.garden.nextCheck(short(daysFromToday(5))));
  await expect(pothos.getByTestId('attention-dot')).toHaveCount(0);
  await expect.poll(() => photoShown(page, 'Pothos')).toBe(true);
  // The photo keeps its proportions (cropped to fill, never stretched).
  expect(await pothos.getByTestId('plant-image').evaluate((el) => getComputedStyle(el).objectFit)).toBe('cover');

  const fernando = card(page, 'Fernando');
  await expect(fernando.getByTestId('card-next')).toHaveText(copy.garden.wasDue(short(daysFromToday(-3))));
  await expect(fernando.getByTestId('attention-dot')).toHaveAccessibleName(copy.garden.needsCheck);
  await expect(fernando.getByTestId('plant-image')).toHaveAttribute('data-photo', 'default');

  const cutting = card(page, 'Grandma’s cutting');
  await expect(cutting.getByTestId('card-age')).toHaveText('Day 1');
  await expect(cutting.getByTestId('card-watered')).toHaveText(copy.garden.neverWatered);
  await expect(cutting.getByTestId('card-next')).toHaveText(copy.garden.nextCheck(copy.garden.today));
  await expect(cutting.getByTestId('attention-dot')).toBeVisible();
  // No photo: the default picture (never a blank).
  const fallback = cutting.getByTestId('plant-image');
  await expect(fallback).toHaveAttribute('data-photo', 'default');
  expect(await fallback.evaluate(async (img: HTMLImageElement) => { await img.decode(); return img.src.startsWith('data:image/svg+xml') && img.naturalWidth > 0; })).toBe(true);

  const basil = card(page, 'Basil');
  await expect(basil.getByTestId('card-next')).toHaveText(copy.garden.nextCheck(copy.garden.tomorrow));
  await expect(basil.getByTestId('attention-dot')).toHaveCount(0);

  // Only the 480 px thumbnail was fetched, once.
  expect(requested).toEqual([seeded.thumbs[0]]);

  // Two columns on phones, three from 640 px; every image lazy.
  const vw = page.viewportSize()!.width;
  const xs = new Set((await cards(page).evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left)))));
  expect(xs.size, 'columns').toBe(vw >= 640 ? 3 : 2);
  expect(await page.getByTestId('plant-image').evaluateAll((els) => els.every((e) => e.getAttribute('loading') === 'lazy'))).toBe(true);
  await checkFits(page, 'grid');

  // List: the same plants with the scientific name; remembered after a reload.
  await page.getByRole('group', { name: copy.garden.viewLabel }).getByRole('button', { name: copy.garden.list }).click();
  await expect(list).toHaveAttribute('data-view', 'list');
  await expect(page.getByRole('button', { name: copy.garden.list })).toHaveAttribute('aria-pressed', 'true');
  await expect(card(page, 'Fernando')).toContainText('Monstera deliciosa');
  await expect.poll(() => photoShown(page, 'Pothos')).toBe(true);
  await checkFits(page, 'list');
  await page.reload();
  await expect(page.getByTestId('garden-list')).toHaveAttribute('data-view', 'list');
  expect(await cardNames(page)).toEqual(AZ);
  await expect.poll(() => photoShown(page, 'Pothos')).toBe(true);
  // The thumbnail was kept on the phone: shown again without fetching it again.
  expect(requested).toEqual([seeded.thumbs[0]]);
});

test('search, sort, indoor/outdoor and room filters, archived plants; the sort is remembered, a bad stored value falls back', async ({ page }, info) => {
  only(info, ['pixel'], 'screen logic: run once, on the Pixel project (the layout test runs everywhere)');
  watch(page, 'page');
  const seeded = await seedGarden('filters', basicGarden(), await getBytes(page));
  await signIn(page, seeded.email);
  await expect.poll(() => localPlants(page)).toBe(5);
  await nav(page, copy.nav.garden);
  await expect(cards(page)).toHaveCount(4);

  const search = page.getByRole('searchbox', { name: copy.garden.searchLabel });
  await search.fill('swiss');
  expect(await cardNames(page)).toEqual(['Fernando']); // the species' common name, behind the nickname
  await expect(page.getByTestId('garden-count')).toHaveText(copy.garden.shown(1, 4));
  await search.fill('ocimum');
  expect(await cardNames(page)).toEqual(['Basil']); // scientific name
  await search.fill('grandma');
  expect(await cardNames(page)).toEqual(['Grandma’s cutting']); // custom name
  await search.fill('zzz');
  await expect(cards(page)).toHaveCount(0);
  await expect(page.getByText(copy.garden.noMatch('zzz'))).toBeVisible();
  await page.getByRole('button', { name: copy.garden.clearSearch }).click();
  await expect(search).toHaveValue('');
  await expect(search).toBeFocused();
  await expect(cards(page)).toHaveCount(4);

  const sort = page.getByRole('combobox', { name: copy.garden.sortLabel });
  await sort.selectOption('oldest');
  expect(await cardNames(page)).toEqual(['Fernando', 'Basil', 'Pothos', 'Grandma’s cutting']);
  await sort.selectOption('newest');
  expect(await cardNames(page)).toEqual(['Grandma’s cutting', 'Pothos', 'Basil', 'Fernando']);

  const filters = page.getByRole('group', { name: copy.garden.filterLabel });
  await filters.getByRole('button', { name: copy.garden.outdoor, exact: true }).click();
  expect(await cardNames(page)).toEqual(['Grandma’s cutting', 'Basil']);
  // Only outdoor rooms are offered while Outdoor is on.
  await expect(filters.getByRole('button', { name: 'Kitchen' })).toHaveCount(0);
  await filters.getByRole('button', { name: 'Greenhouse' }).click();
  expect(await cardNames(page)).toEqual(['Basil']);
  await expect(filters.getByRole('button', { name: 'Greenhouse' })).toHaveAttribute('aria-pressed', 'true');
  await filters.getByRole('button', { name: copy.garden.indoor, exact: true }).click();
  expect(await cardNames(page)).toEqual(['Pothos', 'Fernando']); // the outdoor room filter was let go
  await filters.getByRole('button', { name: 'Kitchen' }).click();
  expect(await cardNames(page)).toEqual(['Pothos']);
  await filters.getByRole('button', { name: 'Bedroom' }).click();
  await expect(cards(page)).toHaveCount(0);
  await expect(page.getByText(copy.garden.noneHere)).toBeVisible();
  await filters.getByRole('button', { name: copy.garden.all, exact: true }).click();
  await expect(cards(page)).toHaveCount(4);

  // Archived plants are reachable from the filter, and only there.
  await filters.getByRole('button', { name: copy.garden.archived }).click();
  expect(await cardNames(page)).toEqual(['Fiddle-leaf fig']);
  await expect(page.getByTestId('garden-count')).toHaveText(copy.garden.archivedCount(1));
  await expect(card(page, 'Fiddle-leaf fig').getByTestId('attention-dot')).toHaveCount(0);
  await expect(card(page, 'Fiddle-leaf fig').getByTestId('card-next')).toHaveText(copy.garden.archivedTag);
  await filters.getByRole('button', { name: copy.garden.archived }).click();
  await expect(cards(page)).toHaveCount(4);

  // Remembered: the sort (newest) and the view; only those two values are stored.
  await page.reload();
  await expect(page.getByRole('combobox', { name: copy.garden.sortLabel })).toHaveValue('newest');
  expect(await cardNames(page)).toEqual(['Grandma’s cutting', 'Pothos', 'Basil', 'Fernando']);
  const stored = await page.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((k) => k.includes('garden')).map((k) => [k, localStorage.getItem(k)])));
  expect(stored).toEqual({ plant_garden_sort: 'newest' });

  await page.evaluate(() => { localStorage.setItem('plant_garden_view', 'mosaic'); localStorage.setItem('plant_garden_sort', 'tallest'); });
  await page.reload();
  await expect(page.getByTestId('garden-list')).toHaveAttribute('data-view', 'grid');
  await expect(page.getByRole('combobox', { name: copy.garden.sortLabel })).toHaveValue('az');
  expect(await cardNames(page)).toEqual(AZ);
});

test('an empty garden says so and offers Add a plant', async ({ page }, info) => {
  only(info, ['pixel', 'small'], 'one phone, and the narrowest');
  watch(page, 'page');
  await signUp(page, uniqueEmail('empty'), 'Ema');
  await nav(page, copy.nav.garden);
  await expect(page.getByText(copy.garden.empty)).toBeVisible();
  await expect(page.getByRole('searchbox', { name: copy.garden.searchLabel })).toHaveCount(0);
  await checkFits(page, 'empty');
  await page.getByRole('main').getByRole('link', { name: copy.garden.addPlant }).click();
  await expect(page.getByRole('heading', { name: copy.add.title, level: 1 })).toBeVisible();
});

test('Pothos added offline appears on My Garden with its photo', async ({ page, context, browserName }) => {
  watch(page, 'page');
  if (browserName === 'chromium') await context.grantPermissions(['camera']);
  const email = uniqueEmail('r29');
  await signUp(page, email, 'Pia');
  const requested = photoRequests(page);
  await nav(page, copy.nav.add);
  await context.setOffline(true);
  await page.getByLabel(copy.add.searchLabel).fill('pothos');
  await page.getByRole('list', { name: copy.add.resultsLabel }).getByRole('button', { name: /^Pothos/ }).first().click();
  await page.getByRole('button', { name: copy.add.addPhoto }).click();
  const camera = page.getByRole('dialog', { name: copy.camera.label });
  if (browserName === 'chromium') {
    await expect(camera.getByRole('button', { name: copy.camera.shutter })).toBeEnabled();
  }
  const chooser = page.waitForEvent('filechooser');
  await camera.getByRole('button', { name: copy.camera.library }).click();
  await (await chooser).setFiles(FIXTURE);
  await expect(page.getByTestId('photo-preview')).toBeVisible();
  await page.getByRole('radio', { name: 'Kitchen' }).check();
  await page.getByRole('button', { name: copy.add.save }).click();
  await expect(page.getByTestId('add-status')).toHaveText(copy.add.added('Pothos', 'Kitchen'));

  // Still offline: My Garden shows it, with its photo from the phone (upright 360×480 thumbnail).
  await nav(page, copy.nav.garden);
  const pothos = card(page, 'Pothos');
  await expect(pothos).toBeVisible();
  await expect(pothos.getByTestId('card-age')).toHaveText('Day 1');
  await expect.poll(() => photoShown(page, 'Pothos')).toBe(true);
  expect(await pothos.getByTestId('plant-image').evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight])).toEqual([360, 480]);
  expect(await outboxSize(page)).toBe(4);

  // Back online: it is sent, and it stays on My Garden with the same photo, never fetched (it is on the phone).
  await context.setOffline(false);
  await expect.poll(() => outboxSize(page), { timeout: 15_000 }).toBe(0);
  await page.reload();
  await expect.poll(() => photoShown(page, 'Pothos')).toBe(true);
  expect(requested).toEqual([]);
  const client = await signedInClient(email);
  const { data } = await client.from('plants').select('species_id, cover_photo_id');
  expect(data).toEqual([{ species_id: 'epipremnum-aureum', cover_photo_id: expect.any(String) }]);
  allowOfflineNoise(page);
});

test('offline: a photo not yet on the phone shows the soft leaf placeholder (not blank, not the default); back online it loads and is kept', async ({ page, context }, info) => {
  only(info, ['pixel'], 'a flow that only needs one phone size');
  watch(page, 'page');
  const seeded = await seedGarden('offline', basicGarden(), await getBytes(page));
  const requested = photoRequests(page);
  await signIn(page, seeded.email);
  await expect.poll(() => localPlants(page)).toBe(5);

  await context.setOffline(true);
  await nav(page, copy.nav.garden);
  await expect(cards(page)).toHaveCount(4); // browsing works offline
  const image = card(page, 'Pothos').getByTestId('plant-image');
  await expect(image).toHaveAttribute('data-photo', 'pending');
  await expect(image).toHaveAccessibleName('Pothos');
  await expect(card(page, 'Basil').getByTestId('plant-image')).toHaveAttribute('data-photo', 'default');
  await checkFits(page, 'offline');

  await context.setOffline(false);
  await expect.poll(() => photoShown(page, 'Pothos')).toBe(true);
  expect(requested.filter((p) => p === seeded.thumbs[0]).length).toBeGreaterThanOrEqual(1);
  expect(requested.every((p) => p.endsWith('_thumb.jpg'))).toBe(true);

  // Offline again: switching views remounts the image, now from the phone.
  await context.setOffline(true);
  const before = requested.length;
  await page.getByRole('button', { name: copy.garden.list }).click();
  await expect.poll(() => photoShown(page, 'Pothos')).toBe(true);
  expect(requested.length).toBe(before);
  await context.setOffline(false);
  allowOfflineNoise(page);
});

// ---- Review Focus 3: a big garden ----

const SIZES = [50, 100, 250, 500];
const FIRST_SCREEN_MS = 1500;
const MAX_IMAGES_BEFORE_SCROLL = 40;

/** Waits until no new photo request has started for `quietMs`. */
async function settle(page: Page, requested: string[], quietMs = 1000) {
  let last = -1;
  while (last !== requested.length) {
    last = requested.length;
    await page.waitForTimeout(quietMs);
  }
}

/**
 * Clicks the My Garden tab and measures in the page: `first`, until the first frame with plant cards has been painted;
 * `all`, until every one of the `size` cards is drawn (the list is drawn in steps after the first screen).
 */
const timeFirstScreen = (page: Page, size: number) => page.evaluate((expected) => new Promise<{ first: number; all: number }>((resolve) => {
  const start = performance.now();
  let first = Number.POSITIVE_INFINITY;
  const painted = (then: (ms: number) => void) => requestAnimationFrame(() => setTimeout(() => then(performance.now() - start), 0));
  const observer = new MutationObserver(() => {
    const n = document.querySelectorAll('[data-testid="plant-card"]').length;
    if (n > 0 && first === Number.POSITIVE_INFINITY) { first = 0; painted((ms) => { first = ms; }); }
    if (n >= expected) { observer.disconnect(); painted((ms) => resolve({ first, all: ms })); }
  });
  observer.observe(document.body, { childList: true, subtree: true });
  setTimeout(() => { observer.disconnect(); resolve({ first, all: Number.POSITIVE_INFINITY }); }, 15_000); // a failure, not a hang
  (document.querySelector('nav a[href="#/garden"]') as HTMLAnchorElement).click();
}), size);

for (const size of SIZES) {
  test(`a garden of ${size} plants with 3 photos each: first screen under 1.5 s, only thumbnails, under 40 images before scrolling`, async ({ page }, info) => {
    only(info, ['pixel', 'tablet'], 'Review Focus 3 runs on the phone and tablet profiles');
    test.setTimeout(300_000);
    watch(page, 'page');
    const species = ['epipremnum-aureum', 'monstera-deliciosa', 'dracaena-trifasciata', 'zamioculcas-zamiifolia', 'chlorophytum-comosum', 'ficus-lyrata'];
    const rooms = ['Living Room', 'Kitchen', 'Bedroom', 'Bathroom', 'Office', 'Outdoor Garden', 'Greenhouse'];
    const plants: SeedPlant[] = Array.from({ length: size }, (_, i) => ({
      species: species[i % species.length], nickname: `Plant ${String(i + 1).padStart(3, '0')}`, room: rooms[i % rooms.length],
      acquiredOn: daysFromToday(-(i % 400)), watered: [daysFromToday(-(i % 9))], photos: 3,
    }));
    const t0 = Date.now();
    const seeded = await seedGarden(`perf${size}`, plants, await getBytes(page));
    const seedMs = Date.now() - t0;

    const requested = photoRequests(page);
    await signIn(page, seeded.email);
    await expect.poll(() => localPlants(page), { timeout: 60_000 }).toBe(size);
    await expect(page.getByText(copy.home.soon)).toBeVisible();

    const firstScreen = await timeFirstScreen(page, size);
    await expect(cards(page)).toHaveCount(size);
    await settle(page, requested);
    const beforeScroll = [...requested];

    // Scroll to the end in screen-sized steps: still only thumbnails, never a full-size photo.
    const steps = await page.evaluate(async () => {
      let n = 0;
      while (window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 2 && n < 2000) {
        window.scrollBy(0, window.innerHeight);
        n++;
        await new Promise((r) => setTimeout(r, 60));
      }
      return n;
    });
    await settle(page, requested);

    // The same first screen on a slower phone: the CPU 4× slower (Chromium's throttling, an emulation).
    await nav(page, copy.nav.home);
    await expect(page.getByText(copy.home.soon)).toBeVisible();
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const throttled = await timeFirstScreen(page, size);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });

    const fulls = new Set(seeded.fulls);
    const result = {
      project: info.project.name, size, seedMs, thumbKB: Math.round(bytes!.thumb.length / 1024), fullKB: Math.round(bytes!.full.length / 1024), firstScreenMs: Math.round(firstScreen.first), allCardsMs: Math.round(firstScreen.all),
      firstScreenMs4xCpu: Math.round(throttled.first), allCardsMs4xCpu: Math.round(throttled.all),
      imagesBeforeScroll: beforeScroll.length, imagesAfterScroll: requested.length, scrollSteps: steps,
      nonThumbRequests: requested.filter((p) => !p.endsWith('_thumb.jpg')).length,
      fullRequests: requested.filter((p) => fulls.has(p)).length,
      nonCoverRequests: requested.filter((p) => !seeded.thumbs.includes(p)).length,
    };
    console.log(`PERF ${JSON.stringify(result)}`);
    await info.attach('perf', { body: JSON.stringify(result), contentType: 'application/json' });

    expect(result.firstScreenMs, 'first screen (ms)').toBeLessThan(FIRST_SCREEN_MS);
    expect(beforeScroll.length, 'image requests before scrolling').toBeGreaterThan(0);
    expect(beforeScroll.length, 'image requests before scrolling').toBeLessThan(MAX_IMAGES_BEFORE_SCROLL);
    expect(result.nonThumbRequests, 'only _thumb.jpg paths').toBe(0);
    expect(result.nonCoverRequests, 'only cover thumbnails').toBe(0);
    // Each thumbnail at most once (kept on the phone after the first fetch), and all of them by the end.
    expect(new Set(requested).size).toBe(requested.length);
    expect(requested.length).toBe(size);
  });
}
