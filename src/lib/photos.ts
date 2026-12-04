// Photos are prepared on the phone before they are stored or sent (architecture: "Photos"): turned upright from their
// EXIF orientation, scaled so the long edge is at most 2000 px (thumbnail 480 px), never enlarged, and saved as JPEG at
// quality 0.85. Nothing but the pixels is kept: drawing to a canvas drops the EXIF data (location, camera, time).

export const FULL_EDGE = 2000;
export const THUMB_EDGE = 480;
const QUALITY = 0.85;

/** The photo couldn't be read or saved as a JPEG on this phone. */
export class PhotoError extends Error {
  constructor(readonly kind: 'unreadable' | 'encode') { super(kind); this.name = 'PhotoError'; }
}

export type PreparedPhoto = { full: Blob; thumb: Blob; width: number; height: number };

/** The size that fits `edge` on the long side, keeping the proportions; never larger than the original. */
export function fitWithin(width: number, height: number, edge: number): { width: number; height: number } {
  const scale = Math.min(1, edge / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

type Surface = { ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D; encode(): Promise<Blob | null>; source: CanvasImageSource };

function surface(width: number, height: number): Surface {
  if (typeof OffscreenCanvas !== 'undefined') {
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d');
    if (ctx) return { ctx, source: canvas, encode: () => canvas.convertToBlob({ type: 'image/jpeg', quality: QUALITY }).catch(() => null) };
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new PhotoError('encode');
  return { ctx, source: canvas, encode: () => new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', QUALITY)) };
}

async function draw(from: CanvasImageSource, size: { width: number; height: number }): Promise<{ blob: Blob; source: CanvasImageSource }> {
  const s = surface(size.width, size.height);
  s.ctx.imageSmoothingEnabled = true;
  s.ctx.imageSmoothingQuality = 'high';
  s.ctx.drawImage(from, 0, 0, size.width, size.height);
  const blob = await s.encode();
  // Storage takes JPEG only; a browser that can't make one (it would fall back to PNG) is refused here, not later.
  if (!blob || blob.type !== 'image/jpeg') throw new PhotoError('encode');
  return { blob, source: s.source };
}

export async function preparePhoto(file: Blob): Promise<PreparedPhoto> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new PhotoError('unreadable');
  }
  try {
    const size = fitWithin(bitmap.width, bitmap.height, FULL_EDGE);
    const full = await draw(bitmap, size);
    bitmap.close(); // a 48 MP photo holds about 190 MB: let it go before the thumbnail
    // The thumbnail is drawn from the full-size canvas, which is already upright and much smaller.
    const thumb = await draw(full.source, fitWithin(size.width, size.height, THUMB_EDGE));
    return { full: full.blob, thumb: thumb.blob, width: size.width, height: size.height };
  } finally {
    bitmap.close();
  }
}
