import test from 'node:test'; import assert from 'node:assert/strict'; import { buildSync } from 'esbuild';
class LS { constructor(cap = 1e9) { this.m = new Map(); this.cap = cap; } get length() { return this.m.size; } key(i) { return [...this.m.keys()][i]; } getItem(k) { return this.m.has(k) ? this.m.get(k) : null; } removeItem(k) { this.m.delete(k); }
  setItem(k, v) { let n = v.length; for (const [a, b] of this.m) if (a !== k) n += b.length; if (n > this.cap) throw Error('full'); this.m.set(k, v); } }
globalThis.window = { localStorage: new LS() };
const o = buildSync({ entryPoints: ['web/src/store.ts'], bundle: true, write: false, format: 'esm' }), st = await import('data:text/javascript;base64,' + Buffer.from(o.outputFiles[0].text).toString('base64'));
const P = (id, c) => ({ id, d: ['shiva'], t: 'ॐ', ml: 'tulsi', n: 108, f: '', g: 1, v: 0, p: 0, r: 0, c, u: 1 });
const fill = () => { window.localStorage = new LS(); st.begin(); st.S.lang = 'hi'; st.S.cur = 'a'; st.saveS(); st.saveP(P('a', 7)); st.load(); };
test('backup comes back identical', () => { fill(); const b = st.exportAll(); window.localStorage = new LS(); assert.ok(st.importAll(b)); assert.equal(st.byId('a').c, 7); assert.equal(st.exportAll(), b); });
test('a full phone keeps its old data', () => { fill(); const before = st.exportAll(), big = JSON.parse(before); big['p.b'] = JSON.stringify({ ...P('b', 1), t: 'x'.repeat(9000) }); window.localStorage.cap = 3000; assert.equal(st.importAll(JSON.stringify(big)), false); assert.equal(st.exportAll(), before); });
test('a tampered backup is refused and changes nothing', () => { fill(); const before = st.exportAll();
  for (const bad of [{ 'i.x': '"><img src=x onerror=alert(1)>' }, { 'p.b': JSON.stringify({ ...P('b', 1), d: ['"><b>'] }) }, { 'p."><b>': JSON.stringify(P('"><b>', 1)) }, { 'l.202601': '{"x<":{}}' }]) { assert.equal(st.importAll(JSON.stringify({ ...JSON.parse(before), ...bad })), false); assert.equal(st.exportAll(), before); } });

// ---- several people on one phone
const now = Date.now(), jr = (...a) => a.map(([ms, s]) => now + ms + ':' + s).join();
const two = () => { fill(); st.S.trad = 'hindu'; st.saveS(); st.begin(); st.U.l[0].nm = 'Dadi'; const b = st.addPerson('Aarav', 3); st.S.trad = 'sikh'; st.S.cur = 'b'; st.saveS(); st.saveP(P('b', 2)); st.load(); return b; };
test('each person sees only the own malas', () => { const b = two(); assert.deepEqual(st.P.map(p => p.id), ['b']); assert.equal(st.S.lang, 'hi'); st.open(''); assert.deepEqual(st.P.map(p => p.id), ['a']); assert.equal(st.S.trad, 'hindu'); assert.equal(st.byId('a').c, 7); st.open(b.id); assert.equal(st.byId('b').c, 2); });
test('the last person is there after a restart', () => { const b = two(); st.begin(); assert.equal(st.me().id, b.id); assert.equal(st.byId('b').c, 2); });
test('beads counted while locked reach their owner, whoever holds the phone now', () => {
  const b = two(); st.open(''); const j = jr([1, '+'], [2, '+'], [3, '-'], [4, '+']);
  assert.equal(st.takeJournal('b', j), 4); assert.equal(st.me().id, ''); assert.equal(st.byId('a').c, 7); assert.equal(st.byId('b'), null);
  assert.equal(st.takeJournal('b', j), 0, 'a repeated delivery is harmless'); st.open(b.id); assert.equal(st.byId('b').c, 4); assert.equal(Object.values(st.LOG)[0].b[0], 2);
  st.open(''); assert.equal(st.takeJournal('a', jr([1, '+'])), 1, 'an older press of the other person still counts'); assert.equal(st.byId('a').c, 8);
  assert.equal(st.takeJournal('a', jr([9, '+'])), 1); assert.equal(st.takeJournal('nobody', jr([10, '+'])), 0);
});
test('a copy of the whole phone comes back', () => { const b = two(), t = st.exportAll(); window.localStorage = new LS(); st.begin(); assert.ok(st.importAll(t)); assert.equal(st.U.l.length, 2); assert.equal(st.me().id, b.id); assert.equal(st.byId('b').c, 2); st.open(''); assert.equal(st.byId('a').c, 7); });
test('an old copy of one person replaces only the person who is here', () => { fill(); const old = st.exportAll(), b = two(); st.open(''); st.saveP(P('a', 50)); st.open(b.id); assert.ok(st.importAll(old)); assert.deepEqual(st.P.map(p => p.id), ['a']); assert.equal(st.byId('a').c, 7); assert.equal(st.me().id, b.id); st.open(''); assert.equal(st.byId('a').c, 50); });
test('removing a person leaves the others whole', () => {
  const b = two(); st.dropPerson(b.id); assert.equal(st.U.l.length, 1); assert.equal(st.byId('a').c, 7); assert.ok(![...window.localStorage.m.keys()].some(k => k.startsWith('m.u' + b.id)));
  const c = two(); st.dropPerson(''); assert.equal(st.me().id, c.id); assert.equal(st.byId('b').c, 2); assert.equal(window.localStorage.getItem('m.s'), null); const t = st.exportAll(); st.begin(); assert.equal(st.byId('b').c, 2);
  st.dropPerson(c.id); assert.equal(st.byId('b').c, 2, 'the last one stays'); fill(); assert.ok(st.importAll(t)); assert.equal(st.byId('b').c, 2);
});
test('pictures: unused ones go, those of the mala, the sheet and the face stay, other people untouched', () => {
  const b = two(), img = 'data:image/png;base64,AA=='; for (const k of ['x', 'y', 'z', 'f']) st.savePic(k, img); const p = P('b', 2); p.im = 'x'; p.ims = ['x', 'y']; st.saveP(p); st.load(); st.saveFace(st.me(), 'f', img); st.open(''); st.savePic('q', img); st.tidy(); st.open(b.id); st.tidy();
  assert.deepEqual(['x', 'y', 'z', 'f', 'q'].map(k => !!st.pic(k)), [true, true, false, true, false]); assert.ok(st.face(st.me()));
});
test('a tampered list of people is refused', () => { two(); const t = JSON.parse(st.exportAll()), before = st.exportAll(); for (const u of ['{"l":[],"cur":""}', '{"l":[{"id":"\\"><b>","nm":"","s":0}],"cur":""}', '{"l":[{"id":"zz","nm":"","s":0}],"cur":""}', '{}']) { assert.equal(st.importAll(JSON.stringify({ ...t, u })), false); assert.equal(st.exportAll(), before); } });
