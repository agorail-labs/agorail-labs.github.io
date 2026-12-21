import { getCollection } from 'astro:content';
import { items } from '../data/research-items';

// Sitemap: indexable pages only. Insights/Guides are noindex until substantive
// content exists (mandate §18) and are excluded here; /projects/ is a redirect.
const staticPaths = [
  '/', '/research/', '/labs/', '/about/', '/contribute/',
  '/notes/', '/standards/', '/reproductions/',
  '/demos/', '/demos/authorization-evidence/', '/demos/payment-identity/',
];
export async function GET(context) {
  const notes = await getCollection('notes');
  const paths = [
    ...staticPaths,
    ...items.map((i) => `/research/${i.slug}/`),
    ...notes.map((n) => `/notes/${n.id}/`),
  ];
  const urls = paths
    .map((p) => `  <url><loc>${new URL(p, context.site).href}</loc></url>`)
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
