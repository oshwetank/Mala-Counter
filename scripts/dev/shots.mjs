// Screens in several languages and sizes -> /tmp/mala-shots/*.png. Needs Playwright and, running in another shell, `npm run build && npm run serve -- 8099`.
import { createRequire } from 'module'; import { execSync } from 'child_process'; import fs from 'fs';
let c; try { c = createRequire(import.meta.url)('playwright').chromium; } catch { c = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright').chromium; }
const D = '/tmp/mala-shots/', b = await c.launch(), n = Date.now(); fs.mkdirSync(D, { recursive: true });
const P = (id, d, o) => ({ id, d: [d], t: '', la: '', ph: 0, ml: 'rudraksha', n: 108, f: '', g: 3, v: 0, p: 20, r: 0, c: 20, u: n, ...o });
async function go(name, lang, p, o = {}) {
  const x = await b.newContext({ viewport: { width: o.w || 360, height: o.h || 720 }, hasTouch: true, serviceWorkers: 'block' }), g = await x.newPage();
  g.on('pageerror', e => { console.log('ERROR', name, e.message); process.exitCode = 1; }); await g.goto('http://localhost:8099/');
  await g.evaluate(s => { for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); }, { 'm.s': { lang, trad: 'hindu', cur: p.id, seen: 1, dig: -1, vib: 1, vol: 1, lock: 1, fs: [] }, ['m.p.' + p.id]: p });
  await g.reload(); await g.waitForTimeout(500); if (o.view) { await g.evaluate(v => { location.hash = v; }, o.view); await g.waitForTimeout(400); } await g.screenshot({ path: D + name + '.png' }); await x.close();
}
await Promise.all([
  go('count-hi', 'hi', P('a', 'krishna', { t: 'हरे कृष्ण', ml: 'tulsi' })), go('count-ur', 'ur', P('b', 'tasbih-fatimah', { ph: 1, ml: 'agate', n: 100, p: 40 })), go('count-en', 'en', P('c', 'holy-rosary', { ph: 1, ml: 'olive-wood', n: 59, p: 30 })),
  go('small-bn', 'bn', P('d', 'shiva', { t: 'ॐ नमः शिवाय', n: 27, p: 8 }), { w: 240, h: 320 }), go('pick-hi', 'hi', P('e', 'shiva', {}), { view: 'pick' }), go('days-mr', 'mr', P('f', 'ganesha', {}), { view: 'days' }), go('shelf-ta', 'ta', P('g', 'shiva', {}), { view: 'shelf' }), go('set-hi', 'hi', P('h', 'shiva', {}), { view: 'set' })]);
await b.close(); console.log(fs.readdirSync(D).join(' '));
