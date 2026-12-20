import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL('https://example.invalid');
  const notes = (await getCollection('notes')).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime()
  );
  const items = notes
    .map((n) => {
      const link = new URL(`/notes/${n.id}`, base).href;
      return `    <item>
      <title>${esc(`${n.data.id} — ${n.data.title}`)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${n.data.date.toUTCString()}</pubDate>
      <author>Arjun Garg (Agorail Labs)</author>
      <description>${esc(n.data.finding)}</description>
    </item>`;
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Agorail Research Notes</title>
    <link>${new URL('/notes', base).href}</link>
    <atom:link href="${new URL('/feed.xml', base).href}" rel="self" type="application/rss+xml" />
    <description>Agorail Research Notes (AGRN) — reproducible technical research notes from Agorail Labs.</description>
    <language>en</language>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
