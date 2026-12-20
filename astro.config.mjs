import { defineConfig } from 'astro/config';

// SITE URL — set PUBLIC_SITE_URL at build time before deployment.
// agorail.org is owned (Porkbun, purchased 2026-12-20); the build still
// defaults to the reserved https://example.invalid placeholder so a local
// build can never be mistaken for production. Set PUBLIC_SITE_URL to the
// real origin (Phase 1: https://agorail-labs.github.io; Phase 2:
// https://agorail.org); every canonical URL, sitemap entry, RSS link and
// Open Graph URL is derived from it. Nothing else needs to change.
const site = process.env.PUBLIC_SITE_URL || 'https://example.invalid';

export default defineConfig({
  site,
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
