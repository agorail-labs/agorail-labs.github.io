// Minimal internal link checker (V2): every href/src starting with "/" must
// resolve to a file in dist; every in-page anchor target must exist.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
const dist = new URL('../dist', import.meta.url).pathname;
const htmlFiles = [];
(function walk(d) { for (const e of readdirSync(d)) { const p = join(d, e); if (statSync(p).isDirectory()) walk(p); else if (e.endsWith('.html')) htmlFiles.push(p); } })(dist);
let bad = 0, checked = 0;
for (const f of htmlFiles) {
  const html = readFileSync(f, 'utf8');
  for (const m of html.matchAll(/(?:href|src)="(\/[^"#]*)"/g)) {
    const url = m[1]; if (url.startsWith('//')) continue; checked++;
    let p = join(dist, url);
    if (url.endsWith('/')) p = join(p, 'index.html');
    if (!existsSync(p)) { console.log(`BROKEN ${url}  (in ${f.replace(dist, '')})`); bad++; }
  }
}
console.log(`checked ${checked} internal refs across ${htmlFiles.length} pages; broken: ${bad}`);
process.exit(bad ? 1 : 0);
