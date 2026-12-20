import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL('https://example.invalid');
  const notes = await getCollection('notes');
  const routes = [
    '/',
    '/research',
    '/projects',
    '/demos',
    '/demos/authorization-evidence',
    '/demos/payment-identity',
    '/notes',
    '/standards',
    '/reproductions',
    '/about',
    '/contribute',
    ...notes.map((n) => `/notes/${n.id}`),
  ];
  const urls = routes
    .map((r) => `  <url><loc>${new URL(r, base).href}</loc></url>`)
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
