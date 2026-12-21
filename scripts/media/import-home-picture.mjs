// Turns the home-screen picture (a drawing on a white background, e.g. from ChatGPT) into
// src/assets/home-canal.webp with a transparent background, so it sits on the light and the dark
// page alike.
//   npm run home:picture [path]      (default: content-pipeline/inbox/home/home-canal.png)
//
// - The background is found by flood fill from the borders, so white inside the drawing (windows,
//   doors) stays white.
// - Pixels on the edge of the background are blends of the drawing and white; they take the colour
//   of the nearest solid pixel and an alpha from how much white was mixed in, so no light rim
//   shows on the dark page.
// - The result is cropped to the drawing and scaled to WIDTH pixels (about three times its width
//   on a phone).
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const src = process.argv[2] ?? root + 'content-pipeline/inbox/home/home-canal.png';
const out = root + 'src/assets/home-canal.webp';
const WIDTH = 600;
const EDGE = 2; // px around the background treated as anti-aliased edge

const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const at = (x, y) => (y * w + x) * 4;

// Background white: the most common colour on the border.
const border = [];
for (let x = 0; x < w; x++) border.push([x, 0], [x, h - 1]);
for (let y = 0; y < h; y++) border.push([0, y], [w - 1, y]);
const white = Math.round(border.reduce((s, [x, y]) => s + Math.min(data[at(x, y)], data[at(x, y) + 1], data[at(x, y) + 2]), 0) / border.length);
const isBgColour = (i) => {
  const r = data[i], g = data[i + 1], b = data[i + 2];
  return Math.min(r, g, b) >= white - 18 && Math.max(r, g, b) - Math.min(r, g, b) <= 18;
};

// 1. Flood fill from the borders.
const BG = 1, BAND = 2;
const mark = new Uint8Array(w * h);
const stack = [];
for (const [x, y] of border) if (isBgColour(at(x, y)) && !mark[y * w + x]) { mark[y * w + x] = BG; stack.push(y * w + x); }
while (stack.length) {
  const p = stack.pop();
  const x = p % w, y = (p - x) / w;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
    const q = ny * w + nx;
    if (!mark[q] && isBgColour(q * 4)) { mark[q] = BG; stack.push(q); }
  }
}

// 2. The anti-aliased band next to the background.
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  if (mark[y * w + x] !== BG) continue;
  for (let dy = -EDGE; dy <= EDGE; dy++) for (let dx = -EDGE; dx <= EDGE; dx++) {
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
    if (mark[ny * w + nx] === 0) mark[ny * w + nx] = BAND;
  }
}

// 3. Alpha: background transparent; band pixels un-mixed from white against the nearest solid colour.
const outBuf = Buffer.from(data);
let x0 = w, y0 = h, x1 = -1, y1 = -1;
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  const p = y * w + x, i = p * 4;
  if (mark[p] === BG) { outBuf[i + 3] = 0; continue; }
  if (mark[p] === BAND) {
    let solid = -1;
    for (let r = 1; r <= EDGE + 3 && solid < 0; r++) {
      for (let dy = -r; dy <= r && solid < 0; dy++) for (let dx = -r; dx <= r; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        if (mark[ny * w + nx] === 0) { solid = (ny * w + nx) * 4; break; }
      }
    }
    if (solid >= 0) {
      let num = 0, den = 0;
      for (let c = 0; c < 3; c++) { num += white - data[i + c]; den += white - data[solid + c]; }
      const a = den > 30 ? Math.max(0, Math.min(1, num / den)) : 1;
      for (let c = 0; c < 3; c++) outBuf[i + c] = data[solid + c];
      outBuf[i + 3] = Math.round(a * 255);
    } else {
      // A thin part with no solid pixel near: keep it, with alpha from its darkness.
      const a = Math.max(0, Math.min(1, (white - Math.min(data[i], data[i + 1], data[i + 2])) / 120));
      outBuf[i + 3] = Math.round(a * 255);
    }
  }
  if (outBuf[i + 3] > 8) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
}

const pad = 4;
const left = Math.max(0, x0 - pad), top = Math.max(0, y0 - pad);
const cw = Math.min(w, x1 + pad + 1) - left, ch = Math.min(h, y1 + pad + 1) - top;
await sharp(outBuf, { raw: { width: w, height: h, channels: 4 } })
  .extract({ left, top, width: cw, height: ch })
  .resize({ width: WIDTH })
  .webp({ quality: 90, alphaQuality: 100, effort: 6 })
  .toFile(out);
const meta = await sharp(out).metadata();
console.log(`src/assets/home-canal.webp ${meta.width}×${meta.height} (background white ${white}, drawing ${cw}×${ch} px)`);
