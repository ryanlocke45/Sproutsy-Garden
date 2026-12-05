import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page, type Request, type TestInfo } from '@playwright/test';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { copy } from '../../src/copy';
import { TEST_EMAIL_DOMAIN, admin, createConfirmedUser, deleteTestUsers, stack } from './stack';

// Shared by the My Garden suites (garden.spec.ts, garden-perf.spec.ts): gardens seeded on the local stack with
// dedicated test accounts (row security applies: the person's own client), and helpers for reading the screen.

export const PASSWORD = 'Sproutsy-2026';
export const FIXTURE = fileURLToPath(new URL('../fixtures/orientation-6.jpg', import.meta.url));
const BUCKET = 'plant-photos';
const created: string[] = [];
const uploaded: string[] = [];
let counter = 0;
export function uniqueEmail(tag: string): string {
  const email = `garden-${tag}-${Date.now()}-${counter++}-${Math.random().toString(36).slice(2, 6)}@${TEST_EMAIL_DOMAIN}`;
  created.push(email);
  return email;
}
/** For each spec's afterAll: the seeded files first (deleting a household doesn't remove its files), then the accounts and their households. */
export async function cleanUpSeeds() {
  const db = admin();
  while (uploaded.length) {
    const { error } = await db.storage.from(BUCKET).remove(uploaded.splice(0, 500));
    if (error) throw new Error(`seed file cleanup failed: ${error.message}`);
  }
  await deleteTestUsers(created);
}

// As in the other suites: a page error, console error or console warning the test did not expect fails it.
const watched: { page: Page; name: string; problems: string[] }[] = [];
export function watch(page: Page, name: string) {
  const problems: string[] = [];
  watched.push({ page, name, problems });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.name} @ -`));
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') problems.push(`${m.type()}: ${m.text()} @ ${m.location().url}`);
  });
}
/** For each spec's hooks: forget the last test's pages; then fail on any problem a watched page had. */
export const resetWatched = () => { watched.length = 0; };
export const checkWatched = () => { for (const w of watched) expect(w.problems, w.name).toEqual([]); };
/** The browser logs requests that fail because the phone is offline (net::ERR_INTERNET_DISCONNECTED); nothing else is allowed. */
export function allowOfflineNoise(page: Page) {
  allowProblems(page, /net::ERR_INTERNET_DISCONNECTED/);
}
/** Lets problems the test caused on purpose through (matching `expected`); nothing else. */
export function allowProblems(page: Page, expected: RegExp) {
  const w = watched.find((x) => x.page === page);
  if (w) w.problems.splice(0, w.problems.length, ...w.problems.filter((p) => !expected.test(p)));
}
export const only = (info: TestInfo, projects: string[], why: string) => test.skip(!projects.includes(info.project.name), why);

// ---- dates, as the phone counts them (local calendar days; the browser runs in this machine's time zone) ----

const pad = (n: number) => String(n).padStart(2, '0');
const dayOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const daysFromToday = (n: number) => { const d = new Date(); return dayOf(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)); };
/** "Dec 4", with the year when it isn't this year. */
export function short(day: string): string {
  const [y, m, d] = day.split('-').map(Number);
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', ...(y !== new Date().getFullYear() ? { year: 'numeric' } : {}) };
  return new Date(y, m - 1, d).toLocaleDateString('en-US', opts);
}

// ---- the local stack ----

export async function signedInClient(email: string): Promise<SupabaseClient> {
  const s = stack();
  const client = createClient(s.url, s.anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await client.auth.signInWithPassword({ email, password: PASSWORD });
  if (error) throw new Error(`test sign-in failed: ${error.message}`);
  return client;
}

export type SeedPlant = {
  species?: string; custom?: string; nickname?: string; room: string; acquiredOn: string;
  precision?: 'day' | 'month' | 'year'; every?: number; watered?: string[]; photos?: number; archived?: boolean;
};
export type Seeded = { email: string; plantIds: string[]; thumbs: string[]; fulls: string[] };
export type PhotoBytes = { thumb: Buffer; full: Buffer };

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
export async function seedGarden(tag: string, plants: SeedPlant[], bytes?: PhotoBytes): Promise<Seeded> {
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
export async function photoBytes(page: Page): Promise<PhotoBytes> {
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

export async function signIn(page: Page, email: string) {
  await page.goto('/');
  await page.getByLabel(copy.auth.email).fill(email);
  await page.getByLabel(copy.auth.password, { exact: true }).fill(PASSWORD);
  const sync = page.waitForResponse((r) => /\/rpc\/my_household_id/.test(r.url()) && r.ok());
  await page.getByRole('button', { name: copy.auth.signIn, exact: true }).click();
  await sync;
}

export async function signUp(page: Page, email: string, name: string) {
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
export const localPlants = (page: Page) => page.evaluate(() => new Promise<number>((resolve, reject) => {
  const open = indexedDB.open('plant-app');
  open.onerror = () => reject(open.error);
  open.onsuccess = () => {
    const db = open.result;
    const req = db.transaction('plants').objectStore('plants').count();
    req.onsuccess = () => { db.close(); resolve(req.result); };
    req.onerror = () => { db.close(); reject(req.error); };
  };
}));

export const nav = (page: Page, name: string) => page.getByRole('navigation', { name: copy.nav.label }).getByRole('link', { name }).click();
export const cards = (page: Page) => page.getByTestId('plant-card');
export const card = (page: Page, name: string) => page.getByRole('article', { name, exact: true });
export const cardNames = (page: Page) => cards(page).evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
export const outboxSize = (page: Page) => page.evaluate(async () => {
  const load = (path: string) => import(/* @vite-ignore */ path);
  return (await (await load('/src/lib/local/outbox.ts')).allEntries()).length as number;
});

/**
 * Photo fetches from the storage API (GET; the outbox's uploads are POSTs), in order. Any other image fetched over the
 * network is put in the list too, whole, so it fails the "only _thumb.jpg" checks (default pictures are data: URLs and
 * photos from the phone blob: URLs: neither is a network request).
 */
export function photoRequests(page: Page): string[] {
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
export async function checkFits(page: Page, label: string) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${label}: no sideways scrolling`).toBe(true);
  for (const b of await page.locator('main').getByRole('button').all()) {
    const box = await b.boundingBox();
    if (!box) continue;
    expect(box.height, `${label}: button height`).toBeGreaterThanOrEqual(44);
    expect(box.width, `${label}: button width`).toBeGreaterThanOrEqual(44);
  }
}

/** Whether the card's image is the loaded photo (from the phone or the server), decoded and not blank. */
export const photoShown = (page: Page, name: string) => card(page, name).getByTestId('plant-image').evaluate(async (el) => {
  if (!(el instanceof HTMLImageElement) || el.dataset.photo !== 'yes') return false;
  try { await el.decode(); } catch { return false; }
  return el.naturalWidth > 0;
});

let bytes: PhotoBytes | null = null;
export async function getBytes(page: Page): Promise<PhotoBytes> {
  if (!bytes) { await page.goto('/'); bytes = await photoBytes(page); }
  return bytes;
}
