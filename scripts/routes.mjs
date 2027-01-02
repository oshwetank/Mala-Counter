// Walks the app the way people do who do not know it: hundreds of random routes, every one repeatable from its number.
//   node scripts/routes.mjs [routes=300] [steps=45] [first number=1]
// After every touch it checks: no error; the count is exactly what the touches add up to; something is on the screen; nothing hangs over the side;
// no button lies under something else; no button without a name. At the end of each route: the first page can be reached with "back" alone.
import fs from 'fs'; import http from 'http'; import path from 'path'; import { createRequire } from 'module'; import { execSync } from 'child_process';
let chromium; try { chromium = createRequire(import.meta.url)('playwright').chromium; } catch { chromium = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright').chromium; }
const N = +process.argv[2] || 300, STEPS = +process.argv[3] || 45, FROM = +process.argv[4] || 1;
const TY = { html: 'text/html', js: 'text/javascript', svg: 'image/svg+xml', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', json: 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join('dist', q.url.split('?')[0] === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TY[f.split('.').pop()] || 'application/octet-stream' }); r.end(d); }); }); await new Promise(k => srv.listen(0, k));
const URL0 = 'http://localhost:' + srv.address().port + '/', b = await chromium.launch();
const LANG = 'en hi sa mr ne bn as gu pa or ta te kn ml ur'.split(' '), FAITH = ['hindu', 'hindu', 'hindu', 'islam', 'sikh', 'jain', 'buddhist', 'christian', 'other'], SIZE = [[320, 480], [360, 640], [393, 760], [412, 915], [768, 1024], [640, 360], [720, 720], [1024, 768], [1366, 768]];
const walk = async ([seed, STEPS, lang, faith]) => {
  let s = seed * 7919 + 13; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, pick = a => a[Math.floor(rnd() * a.length)], wait = ms => new Promise(r => setTimeout(r, ms));
  const bad = [], way = [], seen = {}, say = x => { if (!seen[x]) { seen[x] = 1; bad.push(x + '   <- ' + way.slice(-5).join(' > ')); } }, $ = i => document.getElementById(i), vis = e => e.offsetWidth > 0 && getComputedStyle(e).visibility !== 'hidden';
  const sum = () => { let n = 0; for (const k in localStorage) if (/^m\.(u\w+\.)?p\./.test(k)) n += JSON.parse(localStorage[k]).c; return n; }, cur = () => { const S = JSON.parse(localStorage['m.' + pre() + 's'] || '{}'), p = localStorage['m.' + pre() + 'p.' + S.cur]; return p ? JSON.parse(p) : null; }, pre = () => { const U = JSON.parse(localStorage['m.u'] || '{"cur":""}'); return U.cur ? 'u' + U.cur + '.' : ''; };
  const today = id => { const d = new Date(), k = d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate() + '', l = JSON.parse(localStorage['m.' + pre() + 'l.' + k.slice(0, 6)] || '{}')[k]; return l && l[id] ? l[id][0] : 0; };
  const W = innerWidth, H = innerHeight, label = e => (e.getAttribute('data-a') || e.id || e.tagName);
  const strip = e => { for (e = e.parentElement; e && e.id !== 'view'; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth) return true; return false; };   // a row that is meant to be pushed sideways
  const wide = e => { let m = -1e9; const T = document.createTreeWalker(e, 4), g = document.createRange(); for (let x; (x = T.nextNode());) { let q = x.parentElement; while (q !== e && getComputedStyle(q).overflowX !== 'hidden') q = q.parentElement; if (q === e) { g.selectNodeContents(x); m = Math.max(m, g.getBoundingClientRect().right); } } return m; };      // the text itself: neither an enlarged touch area nor a name shortened with dots
  const look = () => {
    const box = vis($('dlg')) ? $('dlg') : vis($('dark')) ? $('dark') : vis($('japa')) ? $('japa') : document.body, where = location.hash + (box.id ? '#' + box.id : '');
    if (box === document.body && !($('view').innerText || '').trim()) say('EMPTY PAGE ' + where);
    if (document.scrollingElement.scrollWidth > W + 1 || $('view').scrollWidth > $('view').clientWidth + 1) say('WIDER THAN THE SCREEN ' + where);
    Array.from(box.querySelectorAll('button,a,input,textarea')).filter(vis).forEach(e => {
      const r = e.getBoundingClientRect(), a = label(e); if ((r.left < -1 || r.right > W + 1) && !strip(e)) say('OVER THE SIDE ' + a.replace(/:.*/, '') + ' ' + where.replace(/=.*/, ''));
      if (e.tagName === 'BUTTON' && !(e.innerText || '').trim() && !e.getAttribute('aria-label') && !e.querySelector('[aria-label]')) say('NO NAME ' + a.replace(/:.*/, '') + ' ' + where);
      if (e.tagName === 'BUTTON' && (r.width < 30 || r.height < 30)) say('TOO SMALL ' + a.replace(/:.*/, '') + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + where);
      if (e.tagName === 'BUTTON' && wide(e) > r.right + 2 && getComputedStyle(e).overflow !== 'hidden') say('TEXT OUTSIDE ' + a.replace(/:.*/, '') + ' ' + where);
    });
    return box;
  };
  window.addEventListener('error', e => say('ERROR ' + e.message)); window.addEventListener('unhandledrejection', e => say('ERROR ' + e.reason)); window.open = () => null; HTMLInputElement.prototype.click = () => { }; HTMLAnchorElement.prototype.click = () => { };
  for (let i = 0; i < 50 && !document.querySelector('[data-a^="lang:"]'); i++) await wait(60);
  const want = ['[data-a="lang:' + lang + '"]', '[data-a="trad:' + faith + '"]'];
  for (const q of want) { const e = document.querySelector(q); if (!e) { say('MISSING ' + q); return bad; } e.click(); way.push(q.slice(9, -2)); await wait(40); look(); }
  let n = sum(), prev = '', beadAt = 0;
  for (let i = 0; i < STEPS; i++) {
    const box = look(), tip = document.querySelector('#tour .tip'), L = Array.from((box === document.body ? document : box).querySelectorAll('[data-a]')).concat(tip && vis(tip) && !vis($('dlg')) ? Array.from(tip.querySelectorAll('[data-a]')) : []).filter(e => vis(e) && !/^(import|photo|pphoto|addpic|export)/.test(label(e)) && (label(e) !== 'unadd' || $('toast').className));
    if (!L.length) { say('NOTHING TO TOUCH ' + location.hash); break; }
    if (rnd() < .06 && location.hash.length > 1 && location.hash !== '#lang') { await wait(/^(back|BACK|wb|save|close|mp)/.test(way[way.length - 1] || '') ? 150 : 0); if (location.hash === '#lang' || !location.hash) continue; let went = 0; addEventListener('hashchange', () => { went = 1; }, { once: true }); history.back(); way.push('BACK'); for (let k = 0; k < 10 && !went; k++) await wait(50); await wait(70); if (sum() !== n) { say('COUNT CHANGED BY BACK'); n = sum(); } continue; }
    if (rnd() < .08) { const t = Array.from(box.querySelectorAll('input,textarea')).filter(vis)[0]; if (t) { t.value = pick(['शिव', 'om', '0', '-5', '999999999', '<b>x</b>', "'\"&", '108', 'x'.repeat(200), '🙏']); t.dispatchEvent(new Event('input', { bubbles: true })); t.dispatchEvent(new Event('change', { bubbles: true })); way.push('TYPE ' + t.value.slice(0, 12)); await wait(30); continue; } }
    let e = pick(L); const kinds = {}; L.forEach(x => { kinds[label(x).replace(/:.*/, '')] = x; }); if (rnd() < .6) e = pick(L.filter(x => label(x).replace(/:.*/, '') === pick(Object.keys(kinds))).concat(rnd() < .3 ? [kinds[pick(Object.keys(kinds))]] : [])) || e;
    e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, top = document.elementFromPoint(x, y), a = label(e);
    if (top && !e.contains(top) && !top.contains(e) && !(top.closest && top.closest('#tour,#toast'))) say('COVERED ' + a.replace(/:.*/, '') + ' by ' + (top.id || top.className || top.tagName) + ' ' + location.hash);
    const p = cur(), c0 = p ? p.c : 0, h0 = p ? today(p.id) : 0;      // "back" never takes a bead from an earlier day
    way.push(a); const t1 = Date.now(); e.click(); await wait(a === 'close' ? 120 : 45);
    const gone = a === 'dyes' && /^pdel/.test(prev) || /^addr/.test(a) && sum() > n || a === 'unadd' && sum() <= n; let add = a === 'bead' ? 1 : a === 'undo' ? (c0 > 0 && h0 > 0 ? -1 : 0) : 0; const m = sum();
    // On the counting screen a touch of the direction within 1.6 s of a bead is meant as a bead (`compass` in main.ts); later it never is
    if (a === 'compass' && m === n + 1 && t1 - beadAt < 1600) add = 1; if (add > 0) beadAt = Date.now();
    if (gone) n = m; else if (m !== n + add) { say('COUNT: ' + n + ' and ' + a + ' gave ' + m + ', expected ' + (n + add)); n = m; } else n = m; if (a !== 'dyes') prev = a;
  }
  const J = Object.keys(localStorage).some(k => /p\./.test(k)); const atFirst = () => document.querySelector('.steps') && document.querySelector('[data-a^="wb:"]');   // the welcome shows its own arrow
  for (let i = 0; J && !atFirst() && i < 25 && !(vis($('nav')) && /^#?(today)?$/.test(location.hash.replace(/^#\/?/, '')) && !vis($('dlg')) && !vis($('dark')) && !vis($('japa'))); i++) { let went = 0; addEventListener('hashchange', () => { went = 1; }, { once: true }); history.back(); for (let k = 0; k < 20 && !went; k++) await wait(25); await wait(60); }      // on a busy machine the page may need longer than the next step back
  if (J && !atFirst() && !vis($('nav'))) say('NO WAY BACK from ' + location.hash); if (sum() !== n) say('COUNT CHANGED ON THE WAY BACK'); return bad;
};
const all = {}; let next = FROM, steps = 0; const t0 = Date.now();
await Promise.all([...Array(6)].map(async () => {
  while (next < FROM + N) {
    const k = next++, lang = LANG[k % 15], faith = FAITH[k % 9], [width, height] = SIZE[(k + Math.floor(k / 9)) % SIZE.length], x = await b.newContext({ viewport: { width, height }, serviceWorkers: 'block', reducedMotion: 'reduce' /* a page sliding in is not a button over the side */ }), p = await x.newPage(); let R;
    try { await p.goto(URL0 + '#'); R = await Promise.race([p.evaluate(walk, [k, STEPS, lang, faith]), new Promise((_, n) => setTimeout(() => n(Error('the route hung')), 60000))]); } catch (e) { R = ['ROUTE BROKE ' + e.message.slice(0, 200) + ' now at ' + p.url()]; }
    steps += STEPS; R.forEach(s => { const [m, w] = s.split('   <- '); (all[m] = all[m] || []).push(k + ' ' + lang + '/' + faith + ' ' + width + 'x' + height + (w ? ': ' + w : '')); }); await x.close();
  }
}));
await b.close(); srv.close(); const K = Object.keys(all).sort((a, c) => all[c].length - all[a].length);
K.forEach(k => console.log('✗ ' + k + '  (' + all[k].length + ' routes)\n     ' + all[k].slice(0, 2).join('\n     '))); console.log(N + ' routes, about ' + steps + ' touches, ' + Math.round((Date.now() - t0) / 1000) + ' s, ' + K.length + ' kinds of trouble'); process.exit(K.length ? 1 : 0);
