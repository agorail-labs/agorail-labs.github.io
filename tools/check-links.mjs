#!/usr/bin/env node
// Internal link & asset checker for the Agorail Labs site.
// Node standard library only. Walks dist/, extracts href/src attributes,
// and verifies that every internal (root-relative or relative) target
// resolves to a file in dist/. External URLs, mailto:, tel:, data: and
// pure fragment links are skipped (fragments on internal pages are
// checked for target-file existence only, not anchor existence).
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'dist');

function* walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name.endsWith('.html')) yield p;
  }
}

function targetExists(urlPath, fromFile) {
  let p;
  if (urlPath.startsWith('/')) p = join(dist, urlPath);
  else p = resolve(dirname(fromFile), urlPath);
  if (existsSync(p) && statSync(p).isFile()) return true;
  if (existsSync(join(p, 'index.html'))) return true;
  if (existsSync(p + '.html')) return true;
  return false;
}

let files = 0, links = 0, broken = [];
for (const file of walk(dist)) {
  files++;
  const html = readFileSync(file, 'utf8');
  const re = /(?:href|src)="([^"]+)"/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    const raw = m[1];
    if (/^(https?:|mailto:|tel:|data:|#)/.test(raw)) continue;
    const [pathPart] = raw.split('#');
    if (!pathPart) continue;
    links++;
    if (!targetExists(decodeURIComponent(pathPart), file)) {
      broken.push(`${file.replace(dist, 'dist')}: ${raw}`);
    }
  }
}

console.log(`Checked ${links} internal links/assets across ${files} HTML files.`);
if (broken.length) {
  console.log(`BROKEN (${broken.length}):`);
  for (const b of broken) console.log('  ' + b);
  process.exit(1);
}
console.log('All internal links resolve.');
