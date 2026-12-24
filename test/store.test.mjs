import test from 'node:test'; import assert from 'node:assert/strict'; import { buildSync } from 'esbuild';
class LS { constructor(cap = 1e9) { this.m = new Map(); this.cap = cap; } get length() { return this.m.size; } key(i) { return [...this.m.keys()][i]; } getItem(k) { return this.m.has(k) ? this.m.get(k) : null; } removeItem(k) { this.m.delete(k); }
  setItem(k, v) { let n = v.length; for (const [a, b] of this.m) if (a !== k) n += b.length; if (n > this.cap) throw Error('full'); this.m.set(k, v); } }
globalThis.window = { localStorage: new LS() };
const o = buildSync({ entryPoints: ['web/src/store.ts'], bundle: true, write: false, format: 'esm' }), st = await import('data:text/javascript;base64,' + Buffer.from(o.outputFiles[0].text).toString('base64'));
const P = (id, c) => ({ id, d: ['shiva'], t: 'ॐ', ml: 'tulsi', n: 108, f: '', g: 1, v: 0, p: 0, r: 0, c, u: 1 });
const fill = () => { window.localStorage = new LS(); st.load(); st.S.lang = 'hi'; st.S.cur = 'a'; st.saveS(); st.saveP(P('a', 7)); st.load(); };
test('backup comes back identical', () => { fill(); const b = st.exportAll(); window.localStorage = new LS(); assert.ok(st.importAll(b)); assert.equal(st.byId('a').c, 7); assert.equal(st.exportAll(), b); });
test('a full phone keeps its old data', () => { fill(); const before = st.exportAll(), big = JSON.parse(before); big['p.b'] = JSON.stringify({ ...P('b', 1), t: 'x'.repeat(9000) }); window.localStorage.cap = 3000; assert.equal(st.importAll(JSON.stringify(big)), false); assert.equal(st.exportAll(), before); });
test('a tampered backup is refused and changes nothing', () => { fill(); const before = st.exportAll();
  for (const bad of [{ 'i.x': '"><img src=x onerror=alert(1)>' }, { 'p.b': JSON.stringify({ ...P('b', 1), d: ['"><b>'] }) }, { 'p."><b>': JSON.stringify(P('"><b>', 1)) }, { 'l.202601': '{"x<":{}}' }]) { assert.equal(st.importAll(JSON.stringify({ ...JSON.parse(before), ...bad })), false); assert.equal(st.exportAll(), before); } });
