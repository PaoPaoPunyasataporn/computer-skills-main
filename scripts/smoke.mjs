// Smoke test against a running server:  node scripts/smoke.mjs [baseUrl]   (npm run smoke)
// Read-only: it never signs in and never writes to the database.
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const base = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '');
let failed = 0;
const ok = (m) => console.log('  ✓ ' + m);
const bad = (m) => { failed++; console.log('  ✗ ' + m); };
const get = (p, init) => fetch(base + p, { redirect: 'manual', ...init });

console.log('Pages');
for (const p of ['/', '/ai', '/guide', '/compete', '/audio-check']) {
  const r = await get(p);
  r.status === 200 ? ok(p) : bad(`${p} -> ${r.status}`);
}
const adm = await get('/admin');
[307, 308].includes(adm.status) ? ok('/admin redirects to the dashboard') : bad('/admin -> ' + adm.status);

console.log('Protection');
const cert = await get('/api/admin/certifications');
cert.status === 401 ? ok('certification list requires sign-in (401)') : bad('certification list -> ' + cert.status);
const bad1 = await get('/api/certify', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
bad1.status === 400 ? ok('certify rejects an empty request (400, nothing written)') : bad('certify empty -> ' + bad1.status);
const wrong = await get('/api/admin/auth', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: 'definitely-wrong' }) });
[401, 403, 429].includes(wrong.status) ? ok('wrong admin password is refused (' + wrong.status + ')') : bad('wrong password -> ' + wrong.status);

console.log('Lessons');
const dir = 'public/games';
const lessons = readdirSync(dir).filter((f) => f.endsWith('.html'));
for (const f of lessons) {
  const slug = f.replace('.html', '');
  const [h, d] = await Promise.all([get('/games/' + f), get('/games/_lib/i18n/' + slug + '.json')]);
  h.status === 200 && d.status === 200 ? ok(f) : bad(`${f} page ${h.status}, dictionary ${d.status}`);
}

console.log('Audio');
const sampleTh = readdirSync(dir + '/audio/ai04-ui-inspector')[0];
(await get('/games/audio/ai04-ui-inspector/' + sampleTh)).status === 200 ? ok('Thai clip is served') : bad('Thai clip missing');
const man = JSON.parse(readFileSync(dir + '/_lib/audio-en.json', 'utf8'));
const files = Object.values(man);
const missing = files.filter((h2) => !existsSync(`${dir}/audio-en/${h2}.mp3`));
missing.length ? bad(missing.length + ' English clips in the manifest are missing on disk') : ok(files.length + ' English clips, all present');
(await get('/games/audio-en/' + files[0] + '.mp3')).status === 200 ? ok('English clip is served') : bad('English clip not served');

console.log(failed ? `\n${failed} smoke check(s) failed` : '\nAll smoke checks passed');
process.exit(failed ? 1 : 0);
