// Writes the photo test fixtures (tests/fixtures) with no dependency: a hand-made progressive greyscale JPEG whose
// blocks are all one flat shade, so each 8×8 block costs about one bit and a 48 MP image stays near 100 KB.
//   orientation-6.jpg     4000×3000 stored, EXIF Orientation 6 (shown turned 90° clockwise, so 3000×4000). The top
//                         768 stored rows are dark: shown upright, the dark band is on the right.
//   large-8000x6000.jpg   8000×6000, one light shade, no EXIF.
// Run: node scripts/make-photo-fixtures.mjs
import { writeFileSync } from 'node:fs';

const LIGHT = 72; // DC values (level-shifted mean ÷ 8 × 8 / quantiser 8): about 200 and 60 out of 255
const DARK = -68;

const u16 = (n) => [(n >> 8) & 255, n & 255];
const segment = (marker, body) => [0xff, marker, ...u16(body.length + 2), ...body];

/** EXIF APP1 with one IFD0 entry: Orientation (0x0112), SHORT, 1 value (little-endian TIFF). */
function exifOrientation(value) {
  const tiff = [0x49, 0x49, 0x2a, 0x00, 8, 0, 0, 0, 1, 0, 0x12, 0x01, 3, 0, 1, 0, 0, 0, value, 0, 0, 0, 0, 0, 0, 0];
  return segment(0xe1, [...Buffer.from('Exif\0\0', 'latin1'), ...tiff]);
}

/** Bits into bytes, with JPEG's 0xFF stuffing and 1-bits padding at the end. */
function bitWriter() {
  const out = [];
  let acc = 0, n = 0;
  const put = (value, len) => {
    for (let i = len - 1; i >= 0; i--) {
      acc = (acc << 1) | ((value >> i) & 1);
      if (++n === 8) { out.push(acc); if (acc === 0xff) out.push(0); acc = 0; n = 0; }
    }
  };
  const end = () => { if (n > 0) put((1 << (8 - n)) - 1, 8 - n); return out; };
  return { put, end };
}

const category = (v) => (v === 0 ? 0 : Math.floor(Math.log2(Math.abs(v))) + 1);
const magnitude = (v, c) => (v >= 0 ? v : v + (1 << c) - 1);

function jpeg(width, height, { orientation, darkTopRows = 0 }) {
  const bw = Math.ceil(width / 8), bh = Math.ceil(height / 8), blocks = bw * bh;
  // DC table: category 0 -> '0', 7 -> '10', 8 -> '110'.
  const dcCode = { 0: [0, 1], 7: [2, 2], 8: [6, 3] };
  const dc = bitWriter();
  let prev = 0;
  for (let by = 0; by < bh; by++) {
    const value = by * 8 < darkTopRows ? DARK : LIGHT;
    for (let bx = 0; bx < bw; bx++) {
      const diff = value - prev, c = category(diff);
      dc.put(...dcCode[c]);
      if (c) dc.put(magnitude(diff, c), c);
      prev = value;
    }
  }
  // AC scan: every block is all zeros, sent as end-of-band runs (EOB14 = up to 32767 blocks per code).
  const runs = [];
  for (let left = blocks; left > 0;) { const r = Math.min(left, 32767); runs.push(r); left -= r; }
  const symbols = [...new Set(runs.map((r) => Math.floor(Math.log2(r)) << 4))];
  // One symbol per code length, as the DC table: '0', '10', '110', ...
  const acCode = Object.fromEntries(symbols.map((s, i) => [s, [((1 << i) - 1) << 1, i + 1]]));
  const ac = bitWriter();
  for (const r of runs) {
    const n = Math.floor(Math.log2(r));
    ac.put(...acCode[n << 4]);
    if (n) ac.put(r - (1 << n), n);
  }
  const huff = (cls, lengths, syms) => { const bits = Array(16).fill(0); lengths.forEach((l) => bits[l - 1]++); return segment(0xc4, [cls, ...bits, ...syms]); };
  const bytes = [
    0xff, 0xd8,
    ...(orientation ? exifOrientation(orientation) : []),
    ...segment(0xdb, [0, ...Array(64).fill(8)]),
    ...segment(0xc2, [8, ...u16(height), ...u16(width), 1, 1, 0x11, 0]),
    ...huff(0x00, [1, 2, 3], [0, 7, 8]),
    ...segment(0xda, [1, 1, 0x00, 0, 0, 0]), ...dc.end(),
    ...huff(0x10, symbols.map((_, i) => i + 1), symbols),
    ...segment(0xda, [1, 1, 0x00, 1, 63, 0]), ...ac.end(),
    0xff, 0xd9,
  ];
  return Buffer.from(bytes);
}

const dir = new URL('../tests/fixtures/', import.meta.url);
writeFileSync(new URL('orientation-6.jpg', dir), jpeg(4000, 3000, { orientation: 6, darkTopRows: 768 }));
writeFileSync(new URL('large-8000x6000.jpg', dir), jpeg(8000, 6000, {}));
