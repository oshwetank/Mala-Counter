// Graphics for Google Play and the App Store -> store/graphics, and the picture of a shared link -> web/og.jpg. Needs Playwright and `npm run build` first: node scripts/store.mjs
// Only some of them: node scripts/store.mjs fold (every picture whose path holds that word).
// Real screens of the app at 360x640, drawn three times as sharp: 1080x1920, a size Play accepts.
import { buildSync } from 'esbuild'; import { createRequire } from 'module'; import { createServer } from 'http'; import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/')('playwright'); }
const js = buildSync({ entryPoints: ['web/src/icons.ts'], bundle: true, write: false, format: 'esm' }).outputFiles[0].text, m = await import('data:text/javascript,' + encodeURIComponent(js));
const T = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', jpg: 'image/jpeg', json: 'application/json' };
const srv = createServer((q, r) => { const f = 'dist' + (q.url === '/' ? '/index.html' : decodeURIComponent(q.url.split('?')[0])); if (!existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); r.end(readFileSync(f)); });
await new Promise(k => srv.listen(0, k)); const U = 'http://localhost:' + srv.address().port + '/', out = 'store/graphics/', only = process.argv[2] || '', b = await pw.chromium.launch(), now = Math.floor(Date.now() / 864e5) * 864e5 + 4 * 36e5;   // half past nine in the morning in India
mkdirSync(out, { recursive: true });
const P = (id, d, o) => ({ id, d: [d], t: '', la: '', ph: 0, ml: 'rudraksha', n: 108, f: '', g: 3, v: 0, p: 41, r: 2, c: 257, u: now, ...o });
// a month of counting for the calendar of the journey
const days = id => { const o = {}; for (let i = 0; i < 24; i++) { const d = new Date(now - i * 864e5 + 198e5).toISOString().slice(0, 10).replace(/-/g, ''); if (i % 9 !== 7) (o['m.l.' + d.slice(0, 6)] = o['m.l.' + d.slice(0, 6)] || {})[d] = { [id]: i ? [108 * (1 + i * 7 % 4), 1 + i * 7 % 4] : [257, 2] }; } return o; };
async function shot(name, lang, trad, p, view, [width, height, deviceScaleFactor] = [360, 640, 3]) {
  if (!name.includes(only)) return;
  const x = await b.newContext({ viewport: { width, height }, deviceScaleFactor, hasTouch: true, timezoneId: 'Asia/Kolkata', serviceWorkers: 'block' }), g = await x.newPage();
  g.on('pageerror', e => { console.log('ERROR', name, e.message); process.exitCode = 1; }); await g.clock.setFixedTime(now); await g.goto(U);
  await g.evaluate(s => { for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); }, { 'm.s': { lang, trad, cur: p.id, seen: 1, dig: -1, vib: 1, vol: 1, lock: 1, tour: 9, fs: [] }, ['m.p.' + p.id]: p, ...days(p.id) });
  await g.reload(); await g.waitForTimeout(500); if (view) { await g.evaluate(v => { location.hash = v; }, view); await g.waitForTimeout(900); }
  await g.screenshot({ path: out + name + '.jpg', type: 'jpeg', quality: 86 }); await x.close();
}
const SETS = { 'en-IN': 'en', 'hi-IN': 'hi' }, jobs = [];
for (const s in SETS) { const l = SETS[s]; for (const d of [s, 'ios-' + l]) mkdirSync(out + d, { recursive: true }); [
  ['1-count', 'hindu', P('a', 'shiva', { t: 'ॐ नमः शिवाय', la: 'Om Namah Shivaya' }), 'japa'], ['2-today', 'hindu', P('a', 'krishna', { ml: 'tulsi' }), ''], ['3-explore', 'hindu', P('a', 'krishna', { ml: 'tulsi' }), 'explore'],
  ['4-calendar', 'hindu', P('a', 'ganesha', {}), 'cal'], ['5-tasbih', 'islam', P('a', 'tasbih-fatimah', { ml: 'agate', p: 20, n: 100, ph: 1 }), 'japa'], ['6-rosary', 'christian', P('a', 'holy-rosary', { ml: 'olive-wood', p: 9, n: 59, ph: 1 }), 'japa'],
  ['7-simran', 'sikh', P('a', 'waheguru', { ml: 'moti', t: 'ਵਾਹਿਗੁਰੂ' }), 'japa'], ['8-journey', 'hindu', P('a', 'krishna', { ml: 'tulsi' }), 'journey'] ].forEach((a, i) => { jobs.push(() => shot(s + '/' + a[0], l, a[1], a[2], a[3]));
    for (const [d, v] of [['tab7', [594, 1056, 2]], ['tab10', [810, 1440, 2]], ['desktop', [1280, 720, 1.5]]]) jobs.push(() => shot(s + '/' + d + '-' + a[0], l, a[1], a[2], a[3], v));   // 1188x2112, 1620x2880, 1920x1080
    jobs.push(() => shot('ios-' + l + '/iphone-' + a[0], l, a[1], a[2], a[3], [430, 932, 3]));                       // 6.9 inch: 1290x2796
    if (l === 'en' && i < 5) jobs.push(() => shot('ios-en/ipad-' + a[0], l, a[1], a[2], a[3], [1032, 1376, 2])); });   // 13 inch: 2064x2752
  // Foldables for Google Play: unfolded 1:1 and 4:3, folded 10:16
  const shiva = P('a', 'shiva', { t: 'ॐ नमः शिवाय', la: 'Om Namah Shivaya' }), krishna = P('a', 'krishna', { ml: 'tulsi' }), open = [720, 720, 2], wide43 = [880, 660, 2], outer = [360, 576, 3];
  [['1-open-square-count', shiva, 'japa', open], ['2-open-wide-today', krishna, '', wide43], ['3-folded-count', shiva, 'japa', outer], ['4-open-square-explore', krishna, 'explore', open], ['5-open-wide-calendar', P('a', 'ganesha', {}), 'cal', wide43], ['6-folded-today', krishna, '', outer]]
    .forEach(a => jobs.push(() => shot(s + '/fold-' + a[0], l, 'hindu', a[1], a[2], a[3]))); }
const wide = (w, h, file) => file.includes(only) && jobs.push(async () => {
  const g = await b.newPage({ viewport: { width: w, height: h } }); await g.goto(U);   // the app's own page lends its font
  await g.setContent(`<style>@font-face{font-family:T;src:url(${U}fonts/tiro.woff2)}body{margin:0;width:${w}px;height:${h}px;display:flex;align-items:center;justify-content:center;gap:34px;background:linear-gradient(120deg,#FFF6E6,#FBE3C2);color:#5A2E14;font-family:T,serif}svg{width:${h * .84}px;height:${h * .84}px;overflow:visible}h1{font-size:${h * .17}px;line-height:1.1;margin:0 0 16px;font-weight:400}p{font-size:${h * .064}px;margin:0;line-height:1.45}</style><svg viewBox="0 0 108 108">${m.MARK_ART}${m.MARK_BEADS}</svg><div><h1>Mala<br>Counter</h1><p>Japa · Zikr · Simran · Rosary<br>One touch, one bead</p></div>`);
  await g.evaluate(() => document.fonts.ready); writeFileSync(file, await g.screenshot({ type: 'jpeg', quality: 90 })); await g.close(); });
wide(1024, 500, out + 'feature.jpg'); wide(1200, 630, 'web/og.jpg'); writeFileSync(out + 'icon-512.png', readFileSync('web/icon-512.png'));
await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.shift());) await j(); }));
await b.close(); srv.close();
