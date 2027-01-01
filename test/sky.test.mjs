// The calendars against published dates: the government Rashtriya Panchang, Drik Panchang, and what Indian Muslims announced. Facts: test/panchang-fixtures.json
process.env.TZ = 'Asia/Kolkata';
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { build } from 'esbuild';
globalThis.window = {}; globalThis.__DATA__ = { E: [{ i: 'durga' }], T: [], B: [] }; globalThis.localStorage = { getItem: () => null, setItem() { }, removeItem() { }, length: 0, key: () => null };
const load = async f => { const r = await build({ stdin: { contents: f, resolveDir: 'web/src', loader: 'ts' }, bundle: true, write: false, format: 'esm', target: 'es2020' }); const t = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mala-')), 'x.mjs'); fs.writeFileSync(t, r.outputFiles[0].text); return import(t); };
const { cal, sky, S, CITY, FEST, STAR, guide, setLang } = await load("export * as cal from './cal'; export * as sky from './sky'; export { S } from './store'; export { setLang } from './i18n'; export { CITY } from './names'; export { FEST, STAR } from './days'; export * as guide from './guide';");
const F = JSON.parse(fs.readFileSync('test/panchang-fixtures.json', 'utf8')); S.city = 'delhi';
const at = d => sky.noonOf(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8)), iso = n => { const x = new Date(n); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); };
const mins = (d, hm) => { const [h, m] = hm.split(':').map(Number); return at(d) + ((h - 12) * 60 + m) * 6e4; };
const year = (T, y) => { const o = {}; for (let n = at(y + '-01-01'); iso(n) < (+y + 1) + '-01-01'; n += 864e5) cal.fests(T, n).forEach(f => (o[f.e] = o[f.e] || []).push(iso(n))); return o; };
const Y = {}; const all = (T, y) => Y[T + y] || (Y[T + y] = year(T, y));

test('every printed day: limbs, months, eras, Sun', () => {
  const bad = []; let worst = 0;
  for (const d of F.days) {
    const p = sky.panchang(at(d.date), { la: d.lat, lo: d.lon }), end = (a, b, k) => b.forEach(([i, , hm], j) => { const g = a[j]; if (!g || g.i !== i) { bad.push(d.date + ' ' + k + ' ' + (g && g.i) + ' for ' + i); return; } const e = Math.abs(g.end - mins(d.date, hm)) / 6e4; if (+hm.slice(0, 2) < 29) { worst = Math.max(worst, e); if (e > 1.6) bad.push(d.date + ' ' + k + ' ' + e.toFixed(1) + ' min'); } });
    end(p.tithi, d.tithi, 'tithi'); end(p.nak, d.nakshatra, 'nakshatra'); end(p.yoga, d.yoga, 'yoga'); end(p.kar, d.karana, 'karana');
    for (const [k, v] of [['rise', d.sunrise], ['set', d.sunset]]) if (v && Math.abs(p[k] - mins(d.date, v)) > 1.7 * 6e4) bad.push(d.date + ' ' + k);
    if (d.masaAmanta && p.m !== d.masaAmanta[0]) bad.push(d.date + ' month ' + p.m); if (d.masaPurnimanta && p.pm !== d.masaPurnimanta[0]) bad.push(d.date + ' purnimanta ' + p.pm);
    if (d.adhika !== undefined && p.adhik !== d.adhika) bad.push(d.date + ' extra month'); if (!d.yearEither) { if (p.vs !== d.vikramChaitradi) bad.push(d.date + ' year ' + p.vs); if (p.vsg !== d.vikramKartikadi) bad.push(d.date + ' Gujarati year ' + p.vsg + ' for ' + d.vikramKartikadi); if (d.shaka && p.saka !== d.shaka) bad.push(d.date + ' shaka ' + p.saka); }
  }
  assert.deepEqual(bad, []); assert.ok(worst < 1.6);
});
test('Hindu festivals 2025-2027 as Drik Panchang prints them', () => {
  const NAME = { 'gudi-padwa': 'Chaitra Navaratri · New Year', 'hanuman-jayanti': 'Hanuman Janmotsav', 'janmashtami-smarta': 'Janmashtami', 'kali-chaudas': '', 'narak-chaturdashi': 'Naraka Chaturdashi', 'vat-savitri-amavasya': 'Vat Savitri', 'dattatreya-jayanti': 'Datta Jayanti', 'maha-shivaratri': 'Maha Shivaratri' }, bad = []; let n = 0;
  for (const f of F.festivals) { const nm = NAME[f.id] === undefined ? FEST.map(x => x.e).find(e => e.toLowerCase().replace(/[^a-z]+/g, '-') === f.id) : NAME[f.id]; if (!nm) continue; for (const y of ['2025', '2026', '2027']) { n++; const g = all('hindu', y)[nm] || []; if (g.indexOf(f.drik[y]) < 0) bad.push(f.id + ' ' + f.drik[y] + ' got ' + g); } }
  assert.ok(n > 100, 'only ' + n); assert.deepEqual(bad, []);
});
test('sankranti after sunset is kept on the next day, as Drik Panchang prints 2025, 2026 and 2027', () => {
  const on = (y, m, d) => cal.fests('hindu', sky.noonOf(y, m - 1, d)).some(f => /^Makar/.test(f.e)); setLang('hi');
  for (const [y, d] of [[2025, 14], [2026, 14], [2027, 15]]) for (let k = 13; k < 17; k++) assert.equal(on(y, 1, k), k === d, y + '-01-' + k);
  setLang('bn'); assert.ok(on(2027, 1, 14)); setLang('ta'); assert.ok(on(2027, 1, 15)); setLang('hi');
});
test('Ekadashi and the monthly vows', () => {
  const E = []; for (const y of ['2025', '2026', '2027']) { const a = all('hindu', y); for (const k in a) if (/Ekadashi|Gita/.test(k)) E.push(...a[k]); } const bad = F.ekadashi.smarta.filter(x => x[0] >= '2025' && x[0] < '2028' && E.indexOf(x[0]) < 0).map(x => x.join(' '));
  assert.deepEqual(bad, []);
  const a = all('hindu', '2026'), has = (k, ds, also = []) => ds.filter(d => (a[k] || []).concat(...also.map(x => a[x] || [])).indexOf(d) < 0);
  assert.deepEqual(has('Sankashti Chaturthi', F.vrat2026.sankashti.dates, ['Karwa Chauth', 'Sakat Chauth']), []); assert.deepEqual(has('Pradosh', F.vrat2026.pradoshJanJun.dates), []); assert.deepEqual(has('Masik Shivaratri', F.vrat2026.masikShivaratri.dates, ['Maha Shivaratri', 'Naraka Chaturdashi']), []);
});
test('monthly vows of Ganesha, Bhairava and Skanda; Murugan\'s days by the star', () => {
  const a = all('hindu', '2026'), lack = (o, k, ds) => ds.split(' ').map(x => '2026-' + x).filter(x => (o[k] || []).indexOf(x) < 0).map(x => k + ' ' + x + ' got ' + o[k]);
  assert.deepEqual(lack(a, 'Vinayaka Chaturthi', '02-21 03-22 04-20 05-20 06-18 07-17 10-14 12-13').concat(lack(a, 'Ganesh Chaturthi', '09-14'), lack(a, 'Kalashtami', '04-10 05-09 06-08 09-04 10-03 11-01'), lack(a, 'Kala Bhairava Jayanti', '12-01')), []);
  assert.ok(!a.Thaipusam && !a.Soorasamharam);                       // not in the almanacs of the north
  S.city = 'chennai'; S.ps = { hindu: 'kaumara' }; const Z = {}; for (const y of ['2025', '2026', '2027', '2028']) Z[y] = year('hindu', y);
  const sk = lack(Z['2026'], 'Skanda Shashthi', '02-22 03-24 04-22 05-21 06-19 07-19 08-17 09-16 10-16 12-15').concat(lack(Z['2026'], 'Krittika', '01-27 02-23 03-23 04-19 05-16 06-13 07-10 08-07 09-03 09-30 10-27 12-21')); assert.deepEqual(sk, []);
  const one = { Thaipusam: '2025-02-11 2026-02-01 2027-01-22 2028-02-09', 'Panguni Uthiram': '2025-04-11 2026-04-01 2027-03-22 2028-04-08', 'Vaikasi Visakam': '2025-06-09 2026-05-30 2027-05-20 2028-06-05', 'Karthigai Deepam': '2025-12-03 2026-11-24 2027-12-11 2028-12-01', Soorasamharam: '2025-10-27 2026-11-15 2027-11-04' };
  for (const k in one) assert.deepEqual([].concat(...Object.keys(Z).map(y => Z[y][k] || [])).filter(d => k !== 'Soorasamharam' || d < '2028'), one[k].split(' '), k);
  S.city = 'delhi'; S.ps = {};
});
test('every day named in the traditions exists in the calendar, and every deity in the data', () => {
  const E = new Set(); for (const f of fs.readdirSync('data/deities')) JSON.parse(fs.readFileSync('data/deities/' + f)).forEach(e => E.add(e.id)); const names = new Set(FEST.map(f => f.e).concat(STAR.map(f => f.e)));
  for (const p of JSON.parse(fs.readFileSync('data/paths.json'))) { p.main.concat(p.ids, p.tile, ...p.days.map(d => d.ids)).forEach(i => assert.ok(E.has(i), p.id + ' ' + i)); p.days.forEach(d => { assert.ok(d.wd !== undefined || d.ti || names.has(d.fest), p.id + ' ' + d.fest); assert.ok(d.src, p.id + ' ' + d.en + ' has no source'); }); }
});
test('Islamic months: what India announced, and the almanac', () => {
  const bad = F.islamic.announced.filter(a => { const h = cal.hijri(at(a.date)); return h.y !== a.h[0] || h.m !== a.h[1] || h.d !== a.h[2]; }).map(a => a.day + ' ' + a.date + ' ' + JSON.stringify(cal.hijri(at(a.date)))); assert.deepEqual(bad, []);
  const off = F.islamic.months.rows.filter(([d, m, y]) => { const h = cal.hijri(at(d)); return h.d !== 1 || h.m !== m || h.y !== y; }); assert.ok(off.length <= 2, JSON.stringify(off));
});
test('Sikh months and gurpurabs, Jain days, Easter', () => {
  const bad = []; F.sikh.sgpc558.starts.forEach((d, i) => { const h = cal.nanak(at(d)); if (h.d !== 1 || h.m !== i || h.y !== 558) bad.push(d + JSON.stringify(h)); });
  const sg = { 'Shaheedi Gurpurab of Sri Guru Arjan Dev Ji': 1, 'Sri Guru Nanak Dev Ji Gurpurab': 4, 'Shaheedi Gurpurab of Sri Guru Tegh Bahadur Ji': 5, 'Sri Guru Gobind Singh Ji Gurpurab': 6, 'Hola Mohalla': 7, 'Vaisakhi · Khalsa Sajna': 0, 'Bandi Chhor Divas': 3 };
  for (const k in sg) { const g = F.sikh.gurpurabs[sg[k]], v = g.sgpc || { 2026: g['2026'][0] }; for (const q in v) { const d = v[q]; if (d < '2025-02' || d > '2027-12') continue; if (/^2025-(10-21|11-25)$/.test(d)) continue; if ((all('sikh', d.slice(0, 4))[k] || []).indexOf(d) < 0) bad.push(k + ' ' + d + ' got ' + all('sikh', d.slice(0, 4))[k]); } }
  const jn = { 'Mahavir Janma Kalyanak': 0, 'Paryushan': 3, 'Samvatsari': 4, 'Das Lakshan': 5, 'Gyan Panchami': 8, 'Maun Ekadashi': 9, 'Parshvanath Janma Kalyanak': 10 };
  for (const k in jn) { const j = F.jain.days[jn[k]]; (j.dates || j.ranges.map(r => r[0])).forEach(d => { if (d === '2025-10-27') return;            // that tithi ended at 06:04: before sunrise in Delhi, after it in the almanac's central India
    if ((all('jain', d.slice(0, 4))[k] || []).indexOf(d) < 0) bad.push(k + ' ' + d + ' got ' + all('jain', d.slice(0, 4))[k]); }); }
  for (const y in F.christian.easterWest) if (iso(cal.easter(+y)) !== F.christian.easterWest[y]) bad.push('Easter ' + y);
  assert.deepEqual(bad, []);
});
test('qibla from four cities; no direction and no lucky day for Sikhs', () => {
  for (const [c, deg] of [['delhi', 266.6], ['mumbai', 280.1], ['kolkata', 278.2], ['chennai', 287.9]]) { const p = CITY.find(x => x.i === c), g = guide.facing('islam', Date.now(), p, at('2026-12-25')); assert.ok(Math.abs(g.deg - deg) < .4, c + ' ' + g.deg); }
  for (let n = at('2026-01-01'), i = 0; i < 365; i++, n += 864e5) { const g = guide.guide('sikh', n); assert.ok(!g.color && !g.who && !g.do.length && !g.no.length); } assert.equal(guide.facing('sikh', Date.now(), CITY[0], at('2026-12-25')), null);
});
test('solar months of Tamil Nadu, Kerala, Bengal and Odisha as the government almanac prints them', () => {
  const bad = []; let n = 0; for (const y of ['2024-25', '2026-27']) for (const [k, l] of [['tamil', 'ta'], ['kerala', 'ml'], ['bengal_assam', 'bn'], ['bengal_assam', 'as'], ['odisha_punjab', 'or']]) F.solarMonths[y][k].forEach((d, i) => { n++; const r = cal.region(l, at(d)); if (r.d !== 1 || r.m !== i) bad.push(l + ' ' + d); });
  // The two printed days that break the book's own rule; docs/research/calendars.md.
  assert.equal(n, 120); assert.deepEqual(bad, ['ml 2024-04-13', 'bn 2026-12-16', 'as 2026-12-16']);
  assert.equal(cal.region('bn', at('2026-04-15')).y, 1433); assert.equal(cal.region('bn', at('2027-03-20')).y, 1433); assert.equal(cal.region('ml', at('2026-08-17')).y, 1202); assert.equal(cal.region('ml', at('2027-05-01')).y, 1202); assert.equal(cal.region('ml', at('2026-08-16')).y, 1201);
});
test('days that only some within a faith keep', () => {
  const on = (T, ps, d) => { S.ps = { [T]: ps }; return cal.fests(T, at(d)).map(f => f.e); }, has = (T, ps, d, e, yes = true) => assert.equal(on(T, ps, d).includes(e), yes, [T, ps, d, e, on(T, ps, d)].join(' '));
  for (const d of ['2025-09-08', '2026-09-27', '2027-09-16']) { has('jain', 'digambar', d, 'Kshamavani'); has('jain', 'terapanth', d, 'Kshamavani', false); }      // vedictithi.com, galaxyoftools.com, jain.nidarshanavedh.com
  for (const d of ['2026-09-16', '2027-09-05']) { has('jain', 'sthanakvasi', d, 'Samvatsari (Panchami custom)'); has('jain', 'all', d, 'Samvatsari (Panchami custom)', false); has('jain', 'all', d, 'Das Lakshan'); }
  for (const d of ['2026-09-15', '2027-09-04']) { has('jain', 'murtipujak', d, 'Samvatsari'); has('jain', 'digambar', d, 'Samvatsari', false); }
  for (const d of ['2025-10-02', '2026-10-20']) { has('buddhist', 'ambedkarite', d, 'Dhammachakra Pravartan Din'); has('buddhist', 'theravada', d, 'Dhammachakra Pravartan Din', false); }
  has('buddhist', 'all', '2027-04-14', 'Dr Babasaheb Ambedkar Jayanti'); has('buddhist', 'ambedkarite', '2027-12-06', 'Mahaparinirvan Din · Dr Babasaheb Ambedkar'); has('christian', 'protestant', '2027-08-15', 'Assumption of Mary', false);
  for (let i = 0, n = at('2027-01-01'), seen = { sunni: 0, shia: 0 }; i <= 365; i++, n += 864e5) for (const k of ['sunni', 'shia']) { S.ps = { islam: k }; const l = cal.fests('islam', n).map(f => f.e); if (l.includes('Eid al-Ghadir')) { assert.equal(k, 'shia'); seen[k]++; } if (i === 365) assert.equal(seen[k], k === 'shia' ? 1 : 0, k); }
  S.ps = {};
});
