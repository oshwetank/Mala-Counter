// node cap.mjs [name…] : the real app on a fake clock, 30 frames a second
import { createRequire } from 'module'; import { mkdirSync } from 'fs';
const pw = createRequire('/')('playwright'), O = '/home/user/film/ui/', U = 'http://localhost:8099/', now = Date.parse('2027-01-22T01:10:00Z');
const P = (id, o) => ({ id, d: [id], t: '', la: '', ph: 0, ml: 'rudraksha', n: 108, f: '', g: 3, v: 0, p: 41, r: 1, c: 149, u: now, ...o });
const days = id => { const o = {}; for (let i = 0; i < 60; i++) { const d = new Date(now - i * 864e5 + 198e5).toISOString().slice(0, 10).replace(/-/g, ''); if (i % 9 !== 7) (o['m.l.' + d.slice(0, 6)] = o['m.l.' + d.slice(0, 6)] || {})[d] = { [id]: i ? [108 * (2 + (i * 7) % 5), 2 + (i * 7) % 5] : [149, 1] }; } return o; };
const ev = (a, s, n) => Array.from({ length: n }, (_, i) => Math.round(a + i * s));
const still = (trad, d, o = {}, v = '', S = {}) => ({ trad, p: P(d, o), v, S });
const J = {
  shiva: still('hindu', 'vishnu', { ml: 'tulsi' }), krishna: still('hindu', 'krishna', { ml: 'tulsi' }), durga: still('hindu', 'durga', { ml: 'moonga' }), ganesha: still('hindu', 'ganesha', { ml: 'rakta-chandan' }),
  islam: still('islam', 'tasbih-fatimah', { ml: 'agate', n: 100, ph: 1, p: 20 }), sikh: still('sikh', 'waheguru', { ml: 'knotted-wool' }), christian: still('christian', 'holy-rosary', { ml: 'olive-wood', n: 59, ph: 1, p: 9 }), jain: still('jain', 'mahavira', { ml: 'sphatik' }), buddhist: still('buddhist', 'shakyamuni', { ml: 'bodhi' }),
  explore: still('hindu', 'shiva', {}, 'explore'), cal: still('hindu', 'nataraja', {}, 'cal'), journey: still('hindu', 'shiva', {}, 'journey'), set: still('hindu', 'shiva', {}, 'set'), lang: still('hindu', 'shiva', {}, 'lang'), edit: still('hindu', 'shiva', {}, 'edit'), vow: still('hindu', 'shiva', { v: 125000, c: 48600 }, ''),
  dark: still('hindu', 'shiva', { t: 'ॐ नमः शिवाय' }, '', { th: 2 }),
  jkrishna: still('hindu', 'krishna', { ml: 'tulsi' }, 'japa'), jdurga: still('hindu', 'durga', { ml: 'moonga' }, 'japa'), jganesha: still('hindu', 'ganesha', { ml: 'rakta-chandan' }, 'japa'),
  count: { trad: 'hindu', p: P('nataraja', { t: 'ॐ नमः शिवाय', p: 20 }), v: 'japa', n: 210, taps: ev(15, 24, 8) },
  last: { trad: 'hindu', p: P('nataraja', { t: 'ॐ नमः शिवाय', p: 104 }), v: 'japa', n: 210, taps: [20, 44, 68, 92] } };
const b = await pw.chromium.launch(), L = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(J); let i = 0;
await Promise.all([0, 1].map(async () => { while (i < L.length) { const k = L[i++], { trad, p, v, S, n, taps } = J[k];
  const x = await b.newContext({ viewport: { width: 390, height: 845 }, deviceScaleFactor: n ? 2 : 2.5, hasTouch: true, isMobile: true, timezoneId: 'Asia/Kolkata', serviceWorkers: 'block' }), g = await x.newPage(); g.on('pageerror', e => console.log('ERR', k, e.message));
  await g.goto(U); await g.evaluate(s => { localStorage.clear(); for (const k in s) localStorage.setItem(k, JSON.stringify(s[k])); }, { 'm.s': { lang: 'hi', trad, cur: p.id, seen: 1, dig: -1, vib: 1, vol: 1, lock: 1, tour: 9, fs: [], ...S }, ['m.p.' + p.id]: p, ...days(p.id) });
  if (!n) { await g.clock.setFixedTime(now); await g.reload(); await g.waitForTimeout(600); if (v) { await g.evaluate(v => { location.hash = v; }, v); await g.waitForTimeout(900); } await g.screenshot({ path: O + k + '.jpg', type: 'jpeg', quality: 93 }); await x.close(); continue; }
  mkdirSync(O + k, { recursive: true }); await g.clock.install({ time: now }); await g.reload(); await g.clock.runFor(600); await g.evaluate(v => { location.hash = v; }, v); await g.clock.runFor(6000); await g.waitForTimeout(300); let f = 0;
  for (; f < n; f++) { if (taps.includes(f)) await g.touchscreen.tap(195, 640); await g.clock.runFor(f % 3 ? 33 : 34);
    await g.evaluate(() => document.getAnimations().forEach(a => { if (!a.__t) { a.__t = 1; a.pause(); a.currentTime = 0; } a.currentTime = (+a.currentTime || 0) + 33.33; }));
    await g.screenshot({ path: O + k + '/' + String(f).padStart(4, '0') + '.jpg', type: 'jpeg', quality: 90 }); } await x.close(); console.log(k, 'done'); } }));
await b.close();
