import { expect, test as base } from '@playwright/test';
import { copy } from '../../src/copy';
import {
  FIXTURE, allowOfflineNoise, allowProblems, card, cardNames, cards, checkFits, checkWatched, cleanUpSeeds, daysFromToday, getBytes,
  localPlants, nav, only, outboxSize, photoRequests, photoShown, resetWatched, seedGarden, short, signIn, signUp,
  signedInClient, uniqueEmail, watch, type SeedPlant,
} from './gardenHelpers';

// My Garden (Task 10): the gallery from the phone copy (grid and list, search, sort, filters, archived), only 480 px
// thumbnails fetched and only near the screen, cached on the phone for offline. The big-garden timings are in
// garden-perf.spec.ts.

// Chromium's fake camera, for the Pothos test (as in add-plant.spec.ts); other browsers take the photo from the library.
const test = base.extend({
  launchOptions: [async ({ launchOptions, browserName }, use) => {
    await use(browserName === 'chromium' ? { ...launchOptions, args: [...(launchOptions.args ?? []), '--use-fake-device-for-media-stream'] } : launchOptions);
  }, { scope: 'worker' }],
});

test.afterAll(cleanUpSeeds);
test.beforeEach(resetWatched);
test.afterEach(checkWatched);

// The basic garden: one plant per case the card shows.
export function basicGarden(): SeedPlant[] {
  return [
    { species: 'epipremnum-aureum', room: 'Kitchen', acquiredOn: daysFromToday(-9), watered: [daysFromToday(-2)], photos: 1 }, // Pothos: Day 10, next in 5 days
    { species: 'monstera-deliciosa', nickname: 'Fernando', room: 'Living Room', acquiredOn: '2024-03-01', precision: 'month', watered: [daysFromToday(-10)] }, // late
    { custom: 'Grandma’s cutting', room: 'Outdoor Garden', acquiredOn: daysFromToday(0) }, // never watered: due today
    { species: 'ocimum-basilicum', room: 'Greenhouse', acquiredOn: daysFromToday(-200), watered: [daysFromToday(-6)] }, // next check tomorrow
    { species: 'ficus-lyrata', room: 'Living Room', acquiredOn: '2023-01-01', archived: true },
  ];
}
export const AZ = ['Basil', 'Fernando', 'Grandma’s cutting', 'Pothos'];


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
  await expect(fernando.getByRole('heading', { level: 2 })).toHaveAccessibleName('Fernando'); // the dot isn't read as part of the name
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
  await expect(card(page, 'Fernando').getByRole('heading', { level: 2 })).toHaveAccessibleName('Fernando');
  await expect(card(page, 'Fernando').getByTestId('attention-dot')).toHaveAccessibleName(copy.garden.needsCheck);
  await expect.poll(() => photoShown(page, 'Pothos')).toBe(true);
  await checkFits(page, 'list');
  await page.reload();
  await expect(page.getByTestId('garden-list')).toHaveAttribute('data-view', 'list');
  expect(await cardNames(page)).toEqual(AZ);
  await expect.poll(() => photoShown(page, 'Pothos')).toBe(true);
  // The thumbnail was kept on the phone: shown again without fetching it again.
  expect(requested).toEqual([seeded.thumbs[0]]);

  // The Calendar shows the same cover photo (from the phone), and the default picture for a plant without one.
  await nav(page, copy.nav.calendar);
  const main = page.getByRole('main');
  await expect(main.getByRole('img', { name: 'Pothos', exact: true })).toHaveAttribute('data-photo', 'yes');
  await expect(main.getByRole('img', { name: 'Fernando', exact: true })).toHaveAttribute('data-photo', 'default');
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
  await expect(page.getByTestId('garden-offline')).toHaveCount(0); // its photo is on the phone: nothing is missing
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
  await expect(page.getByTestId('garden-offline')).toHaveText(copy.garden.offlinePhotos); // Pothos's photo isn't on the phone yet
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
  await expect(page.getByTestId('garden-offline')).toHaveCount(0); // every shown photo is on the phone now
  await context.setOffline(false);
  allowOfflineNoise(page);
});

// ---- Review Focus 3: a big garden ----

test('a garden whose plants are all archived offers Add a plant, and the archived plants are one tap away', async ({ page }, info) => {
  only(info, ['pixel', 'small'], 'one phone, and the narrowest');
  watch(page, 'page');
  const seeded = await seedGarden('all-archived', [{ species: 'ficus-lyrata', nickname: 'Old Fig', room: 'Living Room', acquiredOn: '2023-01-01', archived: true }]);
  await signIn(page, seeded.email);
  await expect.poll(() => localPlants(page)).toBe(1);
  await nav(page, copy.nav.garden);
  await expect(page.getByText(copy.garden.empty)).toBeVisible();
  await expect(page.getByTestId('garden-count')).toHaveText(copy.garden.count(0));
  await expect(page.getByRole('main').getByRole('link', { name: copy.garden.addPlant })).toBeVisible();
  await checkFits(page, 'all archived');
  await page.getByRole('group', { name: copy.garden.filterLabel }).getByRole('button', { name: copy.garden.archived }).click();
  await expect(card(page, 'Old Fig')).toBeVisible();
  await expect(page.getByTestId('garden-count')).toHaveText(copy.garden.archivedCount(1));
});

test('a background sync keeps a big garden drawn and the scroll position where it was', async ({ page }, info) => {
  only(info, ['pixel', 'tablet'], 'a big garden on the phone and tablet profiles');
  test.setTimeout(120_000);
  watch(page, 'page');
  const plants: SeedPlant[] = Array.from({ length: 250 }, (_, i) => ({
    species: 'epipremnum-aureum', nickname: `Plant ${String(i + 1).padStart(3, '0')}`, room: 'Kitchen', acquiredOn: daysFromToday(-(i % 300)),
  }));
  const seeded = await seedGarden('keep-place', plants);
  await signIn(page, seeded.email);
  await expect.poll(() => localPlants(page), { timeout: 30_000 }).toBe(250);
  await nav(page, copy.nav.garden);
  await expect(cards(page)).toHaveCount(250);
  const scrolledTo = await page.evaluate(async () => {
    window.scrollTo(0, document.documentElement.scrollHeight * 0.75);
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 100)));
    return window.scrollY;
  });
  expect(scrolledTo).toBeGreaterThan(1000);

  // What a sync does when it has pulled the household (and on coming back to the app, online, or a partner's change):
  // the phone copy is read again. The cards and the place on the page stay, at every moment.
  const after = await page.evaluate(async () => {
    const count = () => document.querySelectorAll('[data-testid="plant-card"]').length;
    let fewest = count();
    let lowest = window.scrollY;
    const check = () => { fewest = Math.min(fewest, count()); lowest = Math.min(lowest, window.scrollY); };
    const observer = new MutationObserver(check);
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('scroll', check);
    window.dispatchEvent(new Event('plant:garden-changed'));
    await new Promise((r) => setTimeout(r, 1500));
    check();
    observer.disconnect();
    window.removeEventListener('scroll', check);
    return { fewest, lowest };
  });
  expect(after.fewest, 'cards drawn at any moment after the sync').toBe(250);
  expect(after.lowest, 'scroll position at any moment after the sync').toBe(scrolledTo);
});

test('if the phone copy cannot be read, My Garden says so and Try again reads it again', async ({ page }, info) => {
  only(info, ['pixel'], 'a flow that only needs one phone size');
  watch(page, 'page');
  const seeded = await seedGarden('read-fails', basicGarden().map((p) => ({ ...p, photos: 0 })));
  await signIn(page, seeded.email);
  await expect.poll(() => localPlants(page)).toBe(5);
  await nav(page, copy.nav.garden);
  await expect(cards(page)).toHaveCount(4);

  // From the next load, reading the plants from the phone copy fails (while the test says so).
  await page.addInitScript(() => {
    const real = IDBIndex.prototype.getAll;
    IDBIndex.prototype.getAll = function (this: IDBIndex, ...args: Parameters<IDBIndex['getAll']>) {
      if (sessionStorage.getItem('test_fail_garden_read') === '1' && this.objectStore.name === 'plants' && this.objectStore.transaction.mode === 'readonly') {
        throw new DOMException('test', 'UnknownError');
      }
      return real.apply(this, args);
    };
  });
  await page.evaluate(() => { sessionStorage.setItem('test_fail_garden_read', '1'); });
  await page.reload();
  await expect(page.getByText(copy.garden.readFailed)).toBeVisible();
  await expect(page.getByText(copy.app.loading)).toHaveCount(0);
  await checkFits(page, 'read failed');

  await page.evaluate(() => { sessionStorage.removeItem('test_fail_garden_read'); });
  await page.getByRole('button', { name: copy.app.tryAgain }).click();
  await expect(cards(page)).toHaveCount(4);
  await expect(page.getByText(copy.garden.readFailed)).toHaveCount(0);
  allowProblems(page, /^warning: garden: read local copy: UnknownError /);
});
