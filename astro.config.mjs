import { defineConfig } from 'astro/config';
// Production origin is locked to https://agorail.org (mandate §17.2).
// PUBLIC_SITE_URL may override for private previews only.
const site = process.env.PUBLIC_SITE_URL || 'https://agorail.org';
export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
});
