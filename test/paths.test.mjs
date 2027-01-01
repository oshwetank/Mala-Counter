// What the first page shows a follower of each tradition. Dates are printed ones, from test/sky.test.mjs and docs/research/traditions.md
process.env.TZ = 'Asia/Kolkata';
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'fs'; import { build } from 'esbuild';
const E = fs.readdirSync('data/deities').flatMap(f => JSON.parse(fs.readFileSync('data/deities/' + f)).map(e => ({ i: e.id, s: e.sa, e: e.en, T: f.slice(0, -5) })));
const H = JSON.parse(fs.readFileSync('data/paths.json')).map(p => ({ i: p.id, T: p.T || 'hindu', m: p.main, o: p.ids, d: p.days.map(d => ({ s: d.sa, e: d.en, d: d.ids, w: d.wd, t: d.ti && d.ti.map(x => x - 1), f: d.fest })) }));
globalThis.window = {}; globalThis.__DATA__ = { E, T: [], B: [], H }; globalThis.localStorage = { getItem: () => null, setItem() { }, removeItem() { }, length: 0, key: () => null };
const r = await build({ stdin: { contents: "export * as paths from './paths'; export { noonOf } from './sky'; export { S } from './store';", resolveDir: 'web/src', loader: 'ts' }, bundle: true, write: false, format: 'esm', target: 'es2020' });
const { paths, noonOf, S } = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
S.city = 'delhi'; const on = (path, d, T = 'hindu') => { S.ps = { [T]: path }; const x = paths.special(T, noonOf(...d.split('-').map((v, i) => +v - (i === 1 ? 1 : 0)))), n = a => a.map(z => (z.nm ? z.nm.e : 'weekday') + ':' + (z.d[0] || '')); return { own: n(x.own), other: n(x.other) }; };
test('own days first, those of others apart', () => {
  assert.deepEqual(on('shaiva', '2027-01-01'), { own: [], other: ['weekday:lakshmi'] });                                   // the owner's example: Friday for Lakshmi, seen by a Shaiva
  assert.deepEqual(on('shaiva', '2026-12-28').own, ['weekday:shiva']);
  const sh = on('shaiva', '2026-02-15'); assert.equal(sh.own[0], 'Maha Shivaratri:shiva');
  const jv = on('vaishnava', '2026-09-04'), js = on('shaiva', '2026-09-04'); assert.equal(jv.own[0], 'Janmashtami:krishna'); assert.ok(js.other.includes('Janmashtami:krishna') && js.own.includes('Kalashtami:kala-bhairava'));
  assert.ok(on('kaumara', '2026-11-15').own.includes('Soorasamharam:kartikeya')); assert.ok(on('vaishnava', '2026-11-15').own.every(x => !/Soora/.test(x)));
});
test('Diwali belongs to everybody', () => { for (const p of ['shaiva', 'shakta', 'vaishnava', 'smarta', 'ganapatya', 'kaumara', 'all', '']) assert.ok(on(p, '2026-11-08').own.some(x => /Diwali/.test(x)), p); });
test('whoever did not choose sees everything as their own; other faiths see nothing Hindu', () => {
  for (let d = 1; d < 32; d++) for (const p of ['', 'all']) { const x = on(p, '2026-10-' + d); assert.equal(x.other.length, 0); assert.ok(x.own.length > 0); }
  for (const T of ['sikh', 'islam', 'jain', 'buddhist', 'christian', 'other']) for (let d = 1; d < 31; d++) assert.equal(on('', '2026-11-' + d, T).other.length, 0);
});
test('no deity twice among the weekday and the day of the Moon', () => { for (const p of H) for (let d = 1; d < 29; d++) { const o = on(p.i, '2026-07-' + d).own, w = o.filter(x => /^weekday/.test(x)).map(x => x.split(':')[1]); w.forEach(i => assert.equal(o.filter(x => x.endsWith(':' + i)).length, 1, p.i + d + o)); } });

test('temples and places: real entries, real coordinates, two sources, a licence', async () => {
  const fs = await import('node:fs'), R = f => JSON.parse(fs.readFileSync(new URL('../data/' + f, import.meta.url), 'utf8')), t = R('temples.json'), p = R('places.json');
  for (const id in t) for (const x of t[id]) { const w = id + ' ' + x.e; assert.ok(x.s && x.p && x.ps && /[\u0900-\u097f]/.test(x.ps), w); assert.ok(x.la > -60 && x.la < 75 && x.lo > -180 && x.lo < 180, w); assert.ok(x.src.length >= 2, w + ' needs two sources'); }
  const all = (Array.isArray(p) ? p : Object.values(p)); assert.ok(all.length >= 20); const W = new Set(R('paths.json').map(p => p.id)); for (const x of all) { const E = new Set(R('deities/' + x.T + '.json').map(e => e.id)); if (x.T !== 'islam' && x.T !== 'sikh') assert.ok(x.for.length, x.id); for (const i of x.for || []) assert.ok(E.has(i), x.id + ' ' + i); for (const i of (x.only || '').split(',').filter(Boolean)) assert.ok(W.has(i), x.id + ' ' + i); } for (const x of all) assert.ok(x.artist && x.license && x.source_url, x.id);
});
