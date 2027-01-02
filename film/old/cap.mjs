// node cap.mjs <name> : real app, driven frame by frame on a fake clock at 24 fps
import { createRequire } from 'module'; import { createServer } from 'http'; import { readFileSync, mkdirSync, existsSync } from 'fs';
const pw = createRequire('/')('playwright'), R = '/home/user/Mala-Counter/dist', T = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', jpg: 'image/jpeg', json: 'application/json' };
const srv = createServer((q, r) => { const f = R + (q.url === '/' ? '/index.html' : decodeURIComponent(q.url.split('?')[0])); if (!existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); r.end(readFileSync(f)); });
await new Promise(k => srv.listen(0, k)); const U = 'http://localhost:' + srv.address().port + '/', now = Date.parse('2027-01-25T03:00:00Z');
const P = (id, o) => ({ id, d: [id], t: '', la: '', ph: 0, ml: 'rudraksha', n: 108, f: '', g: 3, v: 0, p: 41, r: 2, c: 257, u: now, ...o });
const days = id => { const o = {}; for (let i = 0; i < 24; i++) { const d = new Date(now - i * 864e5 + 198e5).toISOString().slice(0, 10).replace(/-/g, ''); if (i % 9 !== 7) (o['m.l.' + d.slice(0, 6)] = o['m.l.' + d.slice(0, 6)] || {})[d] = { [id]: i ? [108 * (2 + (i * 7) % 5), 2 + (i * 7) % 5] : [257, 2] }; } return o; };
const ev = (a, s, n) => Array.from({ length: n }, (_, i) => Math.round(a + i * s));
const J = {  // trad, practice, view, frames, tap frames, gap of volume?
  count: ['hindu', P('nataraja', { t: 'ॐ नमः शिवाय', la: 'Om Namah Shivaya' }), 'japa', 200, ev(20, 24, 8)],
  last: ['hindu', P('nataraja', { t: 'ॐ नमः शिवाय', la: 'Om Namah Shivaya', p: 104 }), 'japa', 200, [20, 44, 68, 92]],
  vishnu: ['hindu', P('vishnu', { ml: 'tulsi', p: 27 }), 'japa', 130, ev(16, 24, 5)],
  tasbih: ['islam', P('tasbih-fatimah', { ml: 'agate', p: 20, n: 100, ph: 1 }), 'japa', 130, ev(16, 24, 5)],
  rosary: ['christian', P('holy-rosary', { ml: 'olive-wood', p: 9, n: 59, ph: 1 }), 'japa', 130, ev(16, 24, 5)],
  today: ['hindu', P('vishnu', { ml: 'tulsi' }), '', 1, []], cal: ['hindu', P('vishnu', { ml: 'tulsi' }), 'cal', 1, []], journey: ['hindu', P('vishnu', { ml: 'tulsi' }), 'journey', 1, []], explore: ['hindu', P('vishnu', { ml: 'tulsi' }), 'explore', 1, []] };
const b = await pw.chromium.launch();
await Promise.all(process.argv.slice(2).map(async k => {
  const [trad, p, view, n, taps] = J[k]; mkdirSync('ui/' + k, { recursive: true });
  const x = await b.newContext({ viewport: { width: 390, height: n === 1 ? 799 : 845 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, timezoneId: 'Asia/Kolkata', serviceWorkers: 'block' }), g = await x.newPage(); g.on('pageerror', e => console.log('ERR', k, e.message));
  await g.goto(U); await g.evaluate(s => { for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); }, { 'm.s': { lang: 'hi', trad, cur: p.id, seen: 1, dig: -1, vib: 1, vol: 1, lock: 1, fs: [] }, ['m.p.' + p.id]: p, ...days(p.id) });
  if (n === 1) { await g.clock.setFixedTime(now); await g.reload(); await g.waitForTimeout(500); if (view) await g.evaluate(v => { location.hash = v; }, view); await g.waitForTimeout(900); await g.screenshot({ path: `ui/${k}/0000.jpg`, type: 'jpeg', quality: 95 }); return; }
  await g.clock.install({ time: now }); await g.reload(); await g.clock.runFor(600); await g.evaluate(v => { location.hash = v; }, view); await g.clock.runFor(6000); await g.waitForTimeout(300);
  for (let f = 0; f < n; f++) { if (taps.includes(f)) await g.touchscreen.tap(200, 600);
    await g.clock.runFor(f % 3 ? 42 : 41); await g.evaluate(() => document.getAnimations().forEach(a => { if (!a.__t) { a.__t = 1; a.pause(); a.currentTime = 0; } a.currentTime = (+a.currentTime || 0) + 41.67; }));
    await g.screenshot({ path: `ui/${k}/${String(f).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 }); }
  console.log(k, 'done');
}));
await b.close(); srv.close();
