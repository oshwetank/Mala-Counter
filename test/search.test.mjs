// Finding by typing and by speaking. The strings are what a person types or what a phone writes down after listening.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'fs'; import { execSync } from 'child_process'; import { build } from 'esbuild';
const E = JSON.parse(fs.readFileSync('data/traditions.json')).flatMap(T => JSON.parse(fs.readFileSync('data/deities/' + T.id + '.json')).map(e => ({ i: e.id, T: T.id, s: e.sa, e: e.en, u: e.ur, a: e.alt || '', k: e.rank, N: e.names, m: (e.mantras || []).filter(m => m.note !== 'diksha').map(m => [m.t, m.la || '', m.n || 108, m.lang || '', ...(m.phases ? [m.phases] : [])]) })));
globalThis.window = {}; globalThis.__DATA__ = { E, T: [], B: [] };
const r = await build({ stdin: { contents: "export * from './search'; export { setLang } from './i18n';", resolveDir: 'web/src', loader: 'ts' }, bundle: true, write: false, format: 'esm', target: 'es2020' });
const M = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
const first = (q, T = 'hindu') => (M.deities(q, T)[0] || { e: {} }).e.i, text = (q, T = 'hindu') => (M.mantras(q, T, 5)[0] || { e: { m: [['']] }, i: 0 }), line = (q, T) => { const x = text(q, T); return x.e.m[x.i][0]; };
test('deities by name, in several scripts and spellings', () => {
  M.setLang('hi'); for (const [q, i] of [['शिव', 'shiva'], ['shiv', 'shiva'], ['ganpati', 'ganesha'], ['गणेश', 'ganesha'], ['hanuman', 'hanuman'], ['lakshmi', 'lakshmi'], ['laxmi', 'lakshmi'], ['Krishna', 'krishna']]) assert.equal(first(q), i, q);
  M.setLang('ta'); assert.equal(first('சிவ'), 'shiva'); assert.equal(first('शिव'), 'shiva'); M.setLang('bn'); assert.equal(first('শিব'), 'shiva');
});
test('mantras by their words, their sound and their name', () => {
  M.setLang('hi'); assert.match(line('नमः शिवाय'), /नमः शिवाय/); assert.match(line('namah shivay'), /नमः शिवाय/); assert.match(line('om gam'), /गणपतये/); assert.match(line('ॐ गं'), /गणपतये/);
  assert.match(line('महामृत्युंजय मंत्र'), /त्र्यम्बकं/); assert.match(line('mahamrityunjaya'), /त्र्यम्बकं/); assert.match(line('gayatri'), /सवितुर्/); assert.match(line('hare krishna'), /हरे कृष्ण/);
  assert.match(line('नवकार', 'jain'), /णमो अरिहंताणं/); assert.ok(line('سبحان الله', 'islam')); assert.ok(line('subhan allah', 'islam'));
  M.setLang('te'); assert.match(line('నమః శివాయ'), /नमः शिवाय/); assert.equal(M.mantras('zzzzqq', 'hindu', 5).length, 0);
});
test('no mantra is listed twice', () => { M.setLang('en'); const a = M.mantras('namah', 'hindu', 500).map(x => x.e.m[x.i][0]); assert.ok(a.length > 50); assert.equal(new Set(a).size, a.length); });
test('what the phone heard', () => {
  M.setLang('hi'); for (const [a, p] of [[['कैलेंडर'], 'cal'], [['पंचांग खोलो'], 'cal'], [['सेटिंग'], 'set'], [['घर'], ''], [['यात्रा'], 'journey'], [['settings'], 'set']]) assert.equal(M.heard(a, 'hindu').page, p, a[0]);
  for (const [a, i] of [[['शिव जी की माला'], 'shiva'], [['भगवान गणेश'], 'ganesha'], [['मां दुर्गा'], 'durga'], [['xx yy', 'हनुमान जी'], 'hanuman'], [['show me krishna'], 'krishna']]) { const h = M.heard(a, 'hindu'); assert.equal(h.page, undefined); assert.equal(first(h.q), i, a[0]); }
  M.setLang('en'); assert.equal(M.heard(['open the calendar'], 'hindu').page, 'cal'); assert.equal(M.heard(['journey'], 'islam').page, 'journey');
});
