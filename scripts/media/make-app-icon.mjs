// Makes the iPhone home-screen icon from the app logo (src/assets/logo.svg):
// public/apple-touch-icon.png, 180×180, the logo centred on the light page colour.
// iOS rounds the corners itself and does not take an SVG here. Run after the logo changes:
//   npm run icon:make
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const SIZE = 180;
const LOGO = 128; // the rest is margin, so the rounded corners never cut the book

mkdirSync(root + 'public', { recursive: true });
const logo = await sharp(root + 'src/assets/logo.svg', { density: 600 }).resize(LOGO, LOGO).png().toBuffer();
await sharp({ create: { width: SIZE, height: SIZE, channels: 4, background: '#F5F7FB' } })
  .composite([{ input: logo, left: (SIZE - LOGO) / 2, top: (SIZE - LOGO) / 2 }])
  .png()
  .toFile(root + 'public/apple-touch-icon.png');
console.log('public/apple-touch-icon.png written');
