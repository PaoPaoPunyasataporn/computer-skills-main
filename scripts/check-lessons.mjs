// Static health check for the static HTML lessons (npm run check:lessons)
//  1. every inline <script> parses (no syntax errors)
//  2. every local src/href/audio file reference exists
//  3. every i18n dictionary is valid JSON
//  4. Thai strings in a lesson that have no English entry (info only unless --strict)
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dir = 'public/games';
const lessons = readdirSync(dir).filter((f) => f.endsWith('.html'));
let problems = 0;
const bad = (m) => { problems++; console.log('  ✗ ' + m); };
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const stripEmoji = (s) => s.replace(/^[\p{Extended_Pictographic}️‍\s]+/u, '');

const common = JSON.parse(readFileSync(join(dir, '_lib/i18n/_common.json'), 'utf8'));
let totalMissing = 0;

for (const f of lessons) {
  const html = readFileSync(join(dir, f), 'utf8');
  const slug = f.replace('.html', '');
  const probs = [];

  // 1. inline scripts must parse
  for (const [i, m] of [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)].entries()) {
    if (/type=["'](?!text\/javascript|module)/.test(m[1])) continue; // JSON data blocks
    try { new Function(m[2]); } catch (e) { probs.push(`script #${i + 1}: ${e.message}`); }
  }

  // 2. referenced local files exist
  for (const m of html.matchAll(/(?:src|href)=["']([^"'#?:]+\.(?:js|css|mp3|png|jpg|jpeg|svg|webp|mp4|json))(?:\?[^"']*)?["']/g)) {
    if (!existsSync(join(dir, m[1]))) probs.push('missing file ' + m[1]);
  }

  // 3. dictionary parses
  let dict = {};
  try { dict = JSON.parse(readFileSync(join(dir, '_lib/i18n', slug + '.json'), 'utf8')); }
  catch (e) { probs.push('i18n json: ' + e.message); }
  const has = (t) => {
    t = norm(t);
    return dict[t] || common[t] || dict[stripEmoji(t)] || common[stripEmoji(t)];
  };

  // 4. Thai text between tags and in plain JS string literals
  const missing = new Set();
  for (const m of html.matchAll(/>([^<>]*[฀-๿][^<>]*)</g)) {
    const t = norm(m[1].replace(/&[a-z]+;/g, ' '));
    if (t.length > 1 && !has(t)) missing.add(t);
  }
  for (const m of html.matchAll(/(["'`])((?:\\.|(?!\1)[^\\\n])*?[฀-๿](?:\\.|(?!\1)[^\\\n])*?)\1/g)) {
    const t = norm(m[2].replace(/\\n/g, ' ').replace(/\\(.)/g, '$1'));
    if (t.length > 1 && !has(t)) missing.add(t);
  }
  const plain = [...missing].filter((t) => !/\$\{|\{\{/.test(t));
  totalMissing += plain.length;

  console.log((probs.length ? '✗ ' : '✓ ') + f + (plain.length ? `  (${plain.length} Thai strings without an exact English entry)` : ''));
  probs.forEach(bad);
  if (process.argv.includes('--verbose')) plain.slice(0, 20).forEach((t) => console.log('      · ' + t.slice(0, 100)));
}
console.log(`\n${problems} hard problem(s); ${totalMissing} Thai strings without an exact English entry (phrase fallback may still translate them)`);
process.exit(problems ? 1 : 0);
