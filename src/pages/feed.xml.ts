import { getCollection } from 'astro:content';

// RSS for the Agorail Research Notes series (preserved V1 endpoint & scope).
export async function GET(context) {
  const notes = (await getCollection('notes')).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );
  const items = notes
    .map(
      (n) => `    <item>
      <title>${n.data.title}</title>
      <link>${context.site}notes/${n.id}/</link>
      <guid isPermaLink="true">${context.site}notes/${n.id}/</guid>
      <pubDate>${n.data.date.toUTCString()}</pubDate>
      <description>${n.data.finding}</description>
    </item>`,
    )
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Agorail Research Notes</title>
    <link>${context.site}notes</link>
    <atom:link href="${context.site}feed.xml" rel="self" type="application/rss+xml"/>
    <description>Formal research publications from Agorail Labs.</description>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
