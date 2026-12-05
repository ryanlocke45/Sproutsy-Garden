import { expect, test, type Page } from '@playwright/test';
import { copy } from '../../src/copy';
import {
  cards, checkWatched, cleanUpSeeds, daysFromToday, getBytes, localPlants, nav, only, photoRequests, resetWatched,
  seedGarden, signIn, watch, type SeedPlant,
} from './gardenHelpers';

// Review Focus 3: a big garden on the phone and tablet profiles (emulation, not real devices), seeded on the local
// stack with dedicated test accounts.

test.afterAll(cleanUpSeeds);
test.beforeEach(resetWatched);
test.afterEach(checkWatched);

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

/**
 * A cold open: the page is reloaded on My Garden and timed from the start of that load (performance.now() counts from
 * it) to the first painted frame with cards (`first`) and to all the cards drawn (`all`, counted by coldOpenRecorder): the app's code, the
 * session, the phone copy and the first screen, as when the app is opened straight onto My Garden.
 */
async function timeColdOpen(page: Page): Promise<{ first: number; all: number }> {
  await page.evaluate(() => { sessionStorage.setItem('perf_cold_open', '1'); });
  await page.reload();
  const handle = await page.waitForFunction(() => {
    const out = (window as unknown as { __coldOpen?: { first: number; all: number } }).__coldOpen;
    return out && Number.isFinite(out.all) ? out : null;
  }, null, { timeout: 30_000 });
  await page.evaluate(() => { sessionStorage.removeItem('perf_cold_open'); });
  return handle.jsonValue() as Promise<{ first: number; all: number }>;
}
/** Installed before any page script on every load; it records only on a load marked as a timed cold open. */
const coldOpenRecorder = (expected: number) => {
  if (sessionStorage.getItem('perf_cold_open') !== '1') return;
  const out = { first: Number.POSITIVE_INFINITY, all: Number.POSITIVE_INFINITY };
  (window as unknown as { __coldOpen: typeof out }).__coldOpen = out;
  const painted = (then: (ms: number) => void) => requestAnimationFrame(() => setTimeout(() => then(performance.now()), 0));
  let seen = false;
  const observer = new MutationObserver(() => {
    const n = document.querySelectorAll('[data-testid="plant-card"]').length;
    if (n > 0 && !seen) { seen = true; painted((ms) => { out.first = ms; }); }
    if (n >= expected) { observer.disconnect(); painted((ms) => { out.all = ms; }); }
  });
  observer.observe(document, { childList: true, subtree: true });
};

for (const size of SIZES) {
  test(`a garden of ${size} plants with 3 photos each: first screen under 1.5 s (tab and cold open), only thumbnails, under 40 images before scrolling`, async ({ page }, info) => {
    only(info, ['pixel', 'tablet'], 'Review Focus 3 runs on the phone and tablet profiles');
    test.setTimeout(300_000);
    watch(page, 'page');
    const species = ['epipremnum-aureum', 'monstera-deliciosa', 'dracaena-trifasciata', 'zamioculcas-zamiifolia', 'chlorophytum-comosum', 'ficus-lyrata'];
    const rooms = ['Living Room', 'Kitchen', 'Bedroom', 'Bathroom', 'Office', 'Outdoor Garden', 'Greenhouse'];
    const plants: SeedPlant[] = Array.from({ length: size }, (_, i) => ({
      species: species[i % species.length], nickname: `Plant ${String(i + 1).padStart(3, '0')}`, room: rooms[i % rooms.length],
      acquiredOn: daysFromToday(-(i % 400)), watered: [daysFromToday(-(i % 9))], photos: 3,
    }));
    const bytes = await getBytes(page);
    const t0 = Date.now();
    const seeded = await seedGarden(`perf${size}`, plants, bytes);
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

    // Cold opens straight onto My Garden (the photos now come from the phone): normal CPU, then 4× slower.
    await page.addInitScript(coldOpenRecorder, size);
    const cold = await timeColdOpen(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const coldThrottled = await timeColdOpen(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await settle(page, requested);

    const fulls = new Set(seeded.fulls);
    const result = {
      project: info.project.name, size, seedMs, thumbKB: Math.round(bytes.thumb.length / 1024), fullKB: Math.round(bytes.full.length / 1024), firstScreenMs: Math.round(firstScreen.first), allCardsMs: Math.round(firstScreen.all),
      firstScreenMs4xCpu: Math.round(throttled.first), allCardsMs4xCpu: Math.round(throttled.all),
      coldFirstMs: Math.round(cold.first), coldAllMs: Math.round(cold.all),
      coldFirstMs4xCpu: Math.round(coldThrottled.first), coldAllMs4xCpu: Math.round(coldThrottled.all),
      imagesBeforeScroll: beforeScroll.length, imagesAfterScroll: requested.length, scrollSteps: steps,
      nonThumbRequests: requested.filter((p) => !p.endsWith('_thumb.jpg')).length,
      fullRequests: requested.filter((p) => fulls.has(p)).length,
      nonCoverRequests: requested.filter((p) => !seeded.thumbs.includes(p)).length,
    };
    console.log(`PERF ${JSON.stringify(result)}`);
    await info.attach('perf', { body: JSON.stringify(result), contentType: 'application/json' });

    expect(result.firstScreenMs, 'first screen (ms)').toBeLessThan(FIRST_SCREEN_MS);
    expect(result.coldFirstMs, 'cold open to the first screen (ms)').toBeLessThan(FIRST_SCREEN_MS);
    expect(beforeScroll.length, 'image requests before scrolling').toBeGreaterThan(0);
    expect(beforeScroll.length, 'image requests before scrolling').toBeLessThan(MAX_IMAGES_BEFORE_SCROLL);
    expect(result.nonThumbRequests, 'only _thumb.jpg paths').toBe(0);
    expect(result.nonCoverRequests, 'only cover thumbnails').toBe(0);
    // Each thumbnail at most once (kept on the phone after the first fetch), and all of them by the end.
    expect(new Set(requested).size).toBe(requested.length);
    expect(requested.length).toBe(size);
  });
}

