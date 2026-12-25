import test from 'node:test'; import assert from 'node:assert'; import { buildSync } from 'esbuild';
const js = buildSync({ entryPoints: ['web/src/plan.ts'], bundle: true, write: false, format: 'esm' }).outputFiles[0].text, m = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
const P = (o = {}) => ({ id: 'a', d: ['shiva'], t: 'ॐ नमः शिवाय', n: 108, g: 1, c: 0, p: 0, v: 150000, vd: 40, vs: 20261225, v0: 0, ...o });
test('1.5 lakh in 40 days', () => {
  assert.equal(m.perDay(150000, 108, 40), 35); const x = m.plan(P(), {}, '20261225');
  assert.equal(x.malas, 35); assert.equal(x.day, 1); assert.equal(x.left, 150000); assert.equal(x.end, '20270202'); assert.equal(x.steps[x.steps.length - 1], 150000);
});
test('doing the share every day ends the vow in time', () => {
  for (const [v, vd, n] of [[150000, 40, 108], [11000, 11, 108], [125000, 90, 108], [10000000, 365, 108], [51000, 21, 27]]) {
    const p = P({ v, vd, n }), log = {}; let day = '20261225', used = 0;
    while (m.plan(p, log, day).left > 0) { assert.ok(++used <= vd, v + ' in ' + vd); const need = m.plan(p, log, day).malas * n; p.c += need; log[day] = { a: [need, 0] }; day = m.plusDays(day, 1); }
  }
});
test('missed days are spread over the rest', () => {
  const x = m.plan(P(), {}, '20270104'); assert.equal(x.day, 11); assert.equal(x.malas, Math.ceil(150000 / 108 / 30)); assert.equal(x.end, '20270202');
});
test('the share of the day does not shrink while counting', () => {
  const p = P({ c: 1080 }), x = m.plan(p, { '20261225': { a: [1080, 0] } }, '20261225'); assert.equal(x.malas, 35); assert.equal(x.today, 1080); assert.equal(x.left, 148920);
});
test('an old total does not count towards a new vow', () => { const x = m.plan(P({ c: 5000, v0: 5000 }), {}, '20261225'); assert.equal(x.done, 0); assert.equal(x.left, 150000); });
test('after the last day there is still something to do, then it is done', () => {
  assert.equal(m.plan(P({ c: 149000 }), {}, '20270301').malas, 10); const x = m.plan(P({ c: 150000 }), {}, '20270202'); assert.equal(x.left, 0); assert.equal(x.malas, 0);
});
test('steps rise and never crowd', () => { for (const v of [108, 1000, 11000, 125000, 150000, 1e6, 1e7, 13e7]) { const a = m.ladder(v); assert.ok(a.length <= 9); assert.equal(a[a.length - 1], v); for (let i = 1; i < a.length; i++) assert.ok(a[i] > a[i - 1]); } });
test('pace is learnt slowly and ignores pauses', () => { const p = P(), g = m.pace(p); assert.ok(g > .8 && g < 5); for (let i = 0; i < 200; i++) m.learn(p, 3000); assert.ok(Math.abs(m.pace(p) - 3) < .1); m.learn(p, 40000); assert.ok(Math.abs(m.pace(p) - 3) < .1); });
