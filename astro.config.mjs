// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://hank.holiday',
  // Build /frontend.html (served at /frontend) rather than /frontend/index.html, so every URL
  // the old site had keeps working without a trailing slash.
  build: { format: 'file' },
  trailingSlash: 'never',
  // Keep quotes and dashes in the text exactly as written.
  markdown: { smartypants: false },
  // Pictures in page text get sizes for every screen, so phones don't download 3 MB photos.
  image: { layout: 'constrained', breakpoints: [640, 960, 1280, 1920] },
});
