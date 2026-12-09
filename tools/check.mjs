// Перевірка зібраного сайту: внутрішні посилання, alt, унікальні id, title/description, h1.
// node tools/check.mjs
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(fileURLToPath(new URL('.', import.meta.url)), '..', 'dist');
const pages = readdirSync(dist).filter((f) => f.endsWith('.html'));
let problems = 0;
const fail = (page, msg) => { problems++; console.log(`✗ ${page}: ${msg}`); };

for (const page of pages) {
  const html = readFileSync(join(dist, page), 'utf8');
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  if (!title || title.length > 70) fail(page, `title missing/too long (${title?.length})`);
  if (!desc || desc.length < 50 || desc.length > 200) fail(page, `description length ${desc?.length}`);
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) fail(page, `h1 count = ${h1}`);
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\balt="/.test(m[0])) fail(page, `img without alt: ${m[0].slice(0, 80)}`);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) fail(page, `duplicate ids: ${[...new Set(dup)].join(', ')}`);
  for (const m of html.matchAll(/\s(?:href|src)="([^"#:?]+)(?:[?#][^"]*)?"/g)) {
    const ref = m[1];
    if (!ref || /^(https?|mailto|tel|data):/.test(ref) || ref.startsWith('//')) continue;
    if (!existsSync(join(dist, ref))) fail(page, `broken link: ${ref}`);
  }
  for (const m of html.matchAll(/href="#([^"]+)"/g)) if (!ids.includes(m[1])) fail(page, `missing anchor #${m[1]}`);
  for (const m of html.matchAll(/aria-(?:controls|labelledby|describedby)="([^"]+)"/g)) if (!ids.includes(m[1])) fail(page, `aria ref to missing id ${m[1]}`);
}
const css = readFileSync(join(dist, 'assets/css/main.css'), 'utf8');
for (const m of css.matchAll(/url\('\.\.\/([^']+)'\)/g)) if (!existsSync(join(dist, 'assets', m[1]))) fail('main.css', `missing ${m[1]}`);
console.log(problems ? `\n${problems} problem(s) in ${pages.length} pages` : `✓ ${pages.length} pages OK`);
process.exit(problems ? 1 : 0);
