import { defineConfig } from 'astro/config';

// GitHub Pages project site: https://macolby42.github.io/forensic-files-visualized/
// Hosting at a domain root instead (e.g. Render)? Build with BASE_PATH=/ and SITE_URL set.
export default defineConfig({
  site: process.env.SITE_URL ?? 'https://macolby42.github.io',
  base: process.env.BASE_PATH ?? '/forensic-files-visualized',
});
