import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

// Photo preparation (Task 9, Review Focus 5): src/lib/photos.ts run in the browser on the fixture bytes. The fixtures
// are made by scripts/make-photo-fixtures.mjs: orientation-6.jpg is stored 4000×3000 with EXIF Orientation 6 (its top
// 768 stored rows dark, so upright the dark band is on the right); large-8000x6000.jpg is a 48 MP image.

const fixture = (name: string) => readFileSync(new URL(`../fixtures/${name}`, import.meta.url)).toString('base64');

type Prepared = {
  width: number; height: number; fullType: string; thumbType: string; fullBytes: number; thumbBytes: number;
  full: { width: number; height: number; left: number; right: number };
  thumb: { width: number; height: number };
  exif: boolean; // an EXIF block (APP1 "Exif") in either output
};

/** Runs preparePhoto on the fixture in the page, then decodes what it made (sizes, and the shade at the left and right edges). */
function prepare(page: Page, base64: string): Promise<Prepared> {
  return page.evaluate(async (b64) => {
    const load = (path: string) => import(/* @vite-ignore */ path);
    const { preparePhoto } = await load('/src/lib/photos.ts');
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const out = await preparePhoto(new Blob([bytes], { type: 'image/jpeg' }));
    const look = async (blob: Blob) => {
      const bitmap = await createImageBitmap(blob);
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(bitmap, 0, 0);
      const shade = (x: number) => ctx.getImageData(x, Math.floor(bitmap.height / 2), 1, 1).data[0];
      return { width: bitmap.width, height: bitmap.height, left: shade(10), right: shade(bitmap.width - 10) };
    };
    const hasExif = async (blob: Blob) => new TextDecoder('latin1').decode(await blob.arrayBuffer()).includes('Exif\u0000\u0000');
    const full = await look(out.full);
    const thumb = await look(out.thumb);
    return {
      width: out.width, height: out.height, fullType: out.full.type, thumbType: out.thumb.type,
      fullBytes: out.full.size, thumbBytes: out.thumb.size, full, thumb: { width: thumb.width, height: thumb.height },
      exif: (await hasExif(out.full)) || (await hasExif(out.thumb)),
    };
  }, base64);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('a photo stored 4000×3000 with EXIF orientation 6 comes out upright: full 1500×2000, thumbnail 360×480, JPEG', async ({ page }) => {
  const out = await prepare(page, fixture('orientation-6.jpg'));
  expect({ width: out.width, height: out.height }).toEqual({ width: 1500, height: 2000 });
  expect({ width: out.full.width, height: out.full.height }).toEqual({ width: 1500, height: 2000 });
  expect(out.thumb).toEqual({ width: 360, height: 480 });
  expect(out.fullType).toBe('image/jpeg');
  expect(out.thumbType).toBe('image/jpeg');
  // Turned clockwise (not anticlockwise): the stored top band is now on the right.
  expect(out.full.right).toBeLessThan(100);
  expect(out.full.left).toBeGreaterThan(150);
  expect(out.thumbBytes).toBeLessThan(out.fullBytes);
  // The original's EXIF block (where a camera puts the location) is not carried over.
  expect(out.exif).toBe(false);
});

test('a 48 MP photo (8000×6000) is scaled to 2000×1500 without crashing, and never stored above the 10 MB limit', async ({ page }) => {
  const out = await prepare(page, fixture('large-8000x6000.jpg'));
  expect({ width: out.width, height: out.height }).toEqual({ width: 2000, height: 1500 });
  expect({ width: out.full.width, height: out.full.height }).toEqual({ width: 2000, height: 1500 });
  expect(out.thumb).toEqual({ width: 480, height: 360 });
  expect(out.fullBytes).toBeLessThan(10 * 1024 * 1024);
});

test('a small photo is never enlarged; something that is not an image is refused', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const load = (path: string) => import(/* @vite-ignore */ path);
    const { preparePhoto } = await load('/src/lib/photos.ts');
    const canvas = new OffscreenCanvas(300, 200);
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#4b8a3c';
    ctx.fillRect(0, 0, 300, 200);
    const small = await preparePhoto(await canvas.convertToBlob({ type: 'image/png' }));
    let refused = '';
    try { await preparePhoto(new Blob(['not a photo'], { type: 'text/plain' })); } catch (e) { refused = (e as Error).name; }
    return { width: small.width, height: small.height, type: small.full.type, refused };
  });
  expect(result).toEqual({ width: 300, height: 200, type: 'image/jpeg', refused: 'PhotoError' });
});
