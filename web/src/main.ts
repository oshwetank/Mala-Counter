import { t, num, setLang, lang, LANGS, guess, nameOf, hasDigits, digitsOn } from './i18n';
import { translit, latin } from './translit';
import { ENT, TRAD, BEADS, Entity, ent, trad, bead } from './data';
import { Practice, step, dayKey, phaseAt, sum, Phase } from './engine';
import * as st from './store';
import { createMala } from './mala';
import { IC, MARK } from './icons';
import * as nat from './native';
import * as snd from './sound';

const $ = (id: string) => document.getElementById(id)!;
const esc = (s: string) => ('' + s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const mala = createMala($('beads') as HTMLCanvasElement);
let view = '', busyTill = 0, E: Practice | null = null, isNew = false, pickT = '', q = '', more = false, adding = false;
let mon = '', sel = '', who = '', fold = '*', toastT = 0;

/* ---------- names, text ---------- */
const INDIC = 'hi sa mr ne bn as gu pa or ta te kn ml';
/** Mantras are kept in their own script; Devanagari ones are shown in the reader's script. */
function script(s: string): string { const l = lang(); return INDIC.indexOf(l) >= 0 && /[\u0900-\u097f]/.test(s) ? translit(s, l) : s; }
const pname = (p: Practice) => p.nm || p.d.map(i => nameOf(ent(i))).join(' · ') || t('own');
const clip = (s: string): string => s.length < 34 ? s : s.slice(0, 32).replace(/[\s,،…]+\S*$/, '') + '…';
const phases = (p: Practice): Phase[] | null => { const m = p.ph ? ent(p.d[0]).m[p.ph - 1] : null; return (m && m[4]) || null; };
const tr = (p: Practice) => trad(ent(p.d[0]).T);
const ground = (p: Practice | null) => p ? ent(p.d[0]).c : '#5a2413';
const dir = (p: Practice) => (tr(p).rev && p.r % 2 ? -1 : 1);
function rgba(h: string, a: number, k?: number): string { const f = k || 1; return 'rgba(' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(h.substr(i, 2), 16) * f))).join(',') + ',' + a + ')'; }

/* ---------- pictures ---------- */
function firstLetter(s: string): string { const m = /^[^\u0300-\u036f\s](?:[\u0900-\u0903\u093c\u093e-\u094d\u0951-\u0957\u0980-\u0983\u09bc-\u09cd\u0a01-\u0a03\u0a3c-\u0a4d\u0a81-\u0a83\u0abc-\u0acd\u0b01-\u0b03\u0b3c-\u0b57\u0bbe-\u0bcd\u0c00-\u0c03\u0c3e-\u0c56\u0c81-\u0c83\u0cbc-\u0cd6\u0d02-\u0d03\u0d3e-\u0d4d\u200d]|[\u094d\u09cd\u0a4d\u0acd\u0b4d\u0c4d\u0ccd\u0d4d][\u0900-\u0d7f])*/.exec(s); return m ? m[0] : s.charAt(0); }
function arch(id: string, im?: string, big?: boolean): string {
  const e = ent(id), src = im ? st.pic(im) : e.art ? 'deity/' + (big ? '' : 's/') + id + '.jpg' : '';
  if (src) return '<span class="arch" style="background-color:' + e.c + ';background-image:url(' + src + ')"></span>';
  const own = e.T === 'islam' && e.m[0] ? e.m[0][0] : '';
  return '<span class="arch" style="background-color:' + e.c + '">' + (own ? '<b class="ar" dir="rtl">' + esc(own.split('•')[0]) + '</b>' : '<b>' + esc(firstLetter(nameOf(e))) + '</b>') + '</span>';
}

/* ---------- counting ---------- */
let shownFor = '', gkey = '';
function showCount(): void {
  const p = st.cur(); if (!p) return;
  const e = ent(p.d[0]), c = ground(p), T = tr(p), ph = phases(p);
  const key = [p.id, p.im, p.ml, p.n, p.ph, c, p.d.join()].join();
  if (key !== gkey) {
    gkey = key; theme(c);
    const src = p.im ? st.pic(p.im) : e.art ? 'deity/' + e.i + '.jpg' : '', a = $('art');
    a.className = src ? '' : 'plain'; a.style.backgroundImage = src ? 'url(' + src + ')' + (p.im ? '' : ',url(deity/s/' + e.i + '.jpg)') : 'none';   // the small one stands in until the large one arrives
    a.style.backgroundPosition = e.art && !p.im ? '50% ' + Math.round(e.art[1] * 100) + '%' : '50% 30%';
    a.innerHTML = src ? '' : seat(e, c);
    $('fade').style.background = src ? 'linear-gradient(' + rgba(c, .5) + ' 0,' + rgba(c, 0) + ' 16%,' + rgba(c, 0) + ' 46%,' + rgba(c, .82) + ' 60%,' + rgba(c, 1) + ' 72%)' : 'none';
    let sep: number[] = [], bigs: number[] = [], s = 0;
    if (ph) ph.forEach((x, i) => { if (i && x.n > 1 && ph[i - 1].n > 1) sep.push(s); if (x.n === 1 && T.i === 'christian') bigs.push(s); s += x.n; });
    else if (T.i === 'islam' && p.n % 33 === 0) for (s = 33; s < p.n; s += 33) sep.push(s);
    mala.set({ n: p.n, ml: p.ml, thread: bead(p.ml).th, big: bigs, sep, end: T.i === 'islam' ? 'imam' : T.i === 'christian' ? 'cross' : 'meru', ground: c });
  }
  if (shownFor !== p.id) { shownFor = p.id; mala.jump(p.p, dir(p)); }
  text(p);
}
/** Where there is no picture (or none may be shown) the name itself is the image. */
function seat(e: Entity, c: string): string {
  let o = ''; const n = e.T === 'islam' ? 8 : 12;
  for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) {
    const a = (i + r / 2) * 360 / n, R = 92 - r * 24;
    o += e.T === 'islam' ? (i < 2 ? '<rect x="' + (100 - R * .7) + '" y="' + (100 - R * .7) + '" width="' + R * 1.4 + '" height="' + R * 1.4 + '" transform="rotate(' + (i * 45 + r * 22.5) + ' 100 100)"/>' : '')
      : e.A ? (i ? '' : '<circle cx="100" cy="100" r="' + R + '"/>') : '<path d="M100 ' + (100 - R) + 'q' + (17 - r * 3) + ' 18 0 40q-' + (17 - r * 3) + ' -22 0 -40" transform="rotate(' + a + ' 100 100)"/>';
  }
  const w = e.m[0] ? e.m[0][0].split('•')[0] : '', own = e.T === 'islam' || e.T === 'sikh' ? w : nameOf(e), sz = own.length > 22 ? 5.2 : own.length > 12 ? 7 : own.length > 6 ? 9.5 : 13;
  return '<svg viewBox="0 0 200 200" fill="none" stroke="' + rgba(c, 1, 1.9) + '" stroke-width="1">' + o + '</svg><b' + (e.T === 'islam' ? ' class="ar" dir="rtl"' : '') + ' style="font-size:' + sz + 'vmin;font-size:calc(var(--u)*' + sz + ')">' + esc(e.T === 'sikh' || e.T === 'islam' ? own : script(own)) + '</b>';
}
let lastM = '';
function text(p: Practice): void {
  const ph = phases(p), k = dayKey(Date.now()), d = (st.LOG[k] || {})[p.id] || [0, 0];
  let m = p.t, la = p.la || '', big = p.p, of = p.n;
  if (ph) { const a = phaseAt(ph, p.p); m = ph[a.i].t; la = ph[a.i].la || ''; big = a.at; of = ph[a.i].n; }
  $('num').innerHTML = num(big) + '<i>/' + num(of) + '</i>';
  if (m + la + lang() !== lastM) {
    lastM = m + la + lang(); const el = $('mantra'), s = script(m), rtl = /[\u0600-\u06ff]/.test(s);
    el.className = (s.length > 110 ? 'xs' : s.length > 60 ? 'sm' : s.length > 30 ? 'md' : 'lg') + (rtl ? ' ar' : ''); el.dir = rtl ? 'rtl' : 'ltr';
    const need = lang() === 'en' || lang() === 'ur' || !/[\u0900-\u097f]/.test(m);
    el.innerHTML = esc(s) + (need && la && la !== m ? '<small dir="ltr">' + esc(la) + '</small>' : '');
  }
  let g = '';
  if (p.g && p.g <= 11) { for (let i = 0; i < p.g; i++) g += '<u' + (i < d[1] ? ' class="on"' : '') + '></u>'; if (d[1] > p.g) g += ' ' + num(d[1]); }
  else g = IC.mala + num(d[1]) + (p.g ? '<i>/' + num(p.g) + '</i>' : '');
  $('rounds').innerHTML = g;
  if (dark) $('dnum').innerHTML = num(big);
  $('stage').setAttribute('aria-label', pname(p) + ' ' + big + ' / ' + of);
}
function session(): void {
  const p = st.cur(); if (!p || p.x) { nat.session(null); return; }
  const ph = phases(p), marks: number[] = []; let s = 0; if (ph) ph.forEach(x => { s += x.n; if (s < p.n) marks.push(s); });
  const d = (st.LOG[dayKey(Date.now())] || {})[p.id] || [0, 0];
  nat.session({ id: p.id, name: pname(p), sub: script(p.t).slice(0, 80), n: p.n, p: p.p, today: d[0], marks, vol: st.S.vol, swap: st.S.swap, lock: st.S.lock, vib: st.S.vib, jr: st.S.jr, at: Date.now(), here: view ? 0 : 1 });
}
let lastTap = 0;
/** `at` = when the finger touched, by the event's own clock. A slow phone handles several real taps at once, so the time of handling says nothing. */
function count(d: number, at?: number): void {
  const p = st.cur(); if (!p || view) return;
  const now = Date.now(); if (at) { const gap = at - lastTap; lastTap = at; if (gap >= 0 && gap < 45) return; }       // a bouncing contact is not two beads
  const was = p.p, ph = phases(p), a = ph ? phaseAt(ph, was).i : 0, res = step(p, st.LOG, d, now);
  if (!res) { if (st.S.vib) nat.buzz([12, 40, 12]); mala.go(p.p); return; }
  st.saveCount(p, dayKey(now)); session();
  const S = st.S, sec = ph && res === 1 && phaseAt(ph, p.p).i !== a && ph[a].n > 1;
  if (res === 2) {
    mala.go(p.n); mala.turn(dir(p), !!tr(p).rev);
    if (S.vib) nat.buzz([260, 90, 260]); if (S.snd) snd.bell();
    const r = st.LOG[dayKey(now)][p.id][1]; if (p.g && r === p.g) petals(p);
  } else {
    if (res === -2) mala.jump(p.p, dir(p)); else mala.go(p.p);
    if (S.vib) nat.buzz(d < 0 ? [10, 50, 10] : sec ? [60, 60, 60] : [22]); if (S.snd) { if (sec) snd.bell(); else snd.tick(); }
  }
  busyTill = now + 900; document.body.className = document.body.className.replace(/ ?busy/, '') + ' busy';
  clearTimeout(busyT); busyT = window.setTimeout(() => { document.body.className = document.body.className.replace(/ ?busy/, ''); }, 1500);
  if (!S.seen) { S.seen = 1; st.saveS(); $('hint').style.display = 'none'; }
  text(p); if (st.failed) toast('⚠ ' + t('backup'));
}
let busyT = 0;
/** The day's goal is offered: marigold petals fall once. Not for traditions without imagery. */
function petals(p: Practice): void {
  if (tr(p).A || (!!(window as any).matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) return;
  const b = document.createElement('div'); b.className = 'petals'; let h = '';
  for (let i = 0; i < 22; i++) h += '<i style="left:' + (i * 4.5 + Math.random() * 4) + '%;-webkit-animation-delay:' + (Math.random() * 1.4).toFixed(2) + 's;animation-delay:' + (Math.random() * 1.4).toFixed(2) + 's;background:' + ['#f7a41d', '#ffc23d', '#e9541f', '#ffd97a'][i % 4] + '"></i>';
  b.innerHTML = h; $('stage').appendChild(b); setTimeout(() => $('stage').removeChild(b), 5200);
}

/* ---------- dark, touch-anywhere screen ---------- */
let dark = false, wake: any = null, holdT = 0;
function setDark(on: boolean): void {
  dark = on; $('dark').style.display = on ? 'block' : 'none'; const p = st.cur(); if (on && p) text(p);
  const n: any = navigator; if (on && n['wakeLock']) n['wakeLock'].request('screen').then((x: any) => { if (dark) wake = x; else x.release(); }, () => { }); else if (wake) { wake.release(); wake = null; }
  nat.awake(on);
  $('dhint').style.opacity = '1'; if (on) setTimeout(() => { $('dhint').style.opacity = '.35'; }, 2600);
}

/* ---------- views ---------- */
function theme(c: string): void {
  $('theme').textContent = 'html,body,.top,#nav,.foot{background-color:' + c + '}.p1{background:' + rgba(c, 1, .74) + '}.fg{color:' + c + '}';
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', c);
}
const top = (title: string, right?: string, noBack?: boolean) => '<div class="top">' + (noBack ? '<span class="tb"></span>' : '<button class="tb flip" data-a="back" aria-label="' + t('cancel') + '">' + IC.back + '</button>') + '<h1>' + title + '</h1>' + (right || '<span class="tb"></span>') + '</div>';

function vLang(): string {
  return (st.S.lang ? top(t('lang')) : '<div class="hero">' + IC.mala + '</div>') + '<div class="grid g2">' + LANGS.map(l => '<button class="cell' + (l[0] === st.S.lang ? ' on' : '') + '" lang="' + l[0] + '" data-a="lang:' + l[0] + '">' + l[1] + '</button>').join('') + '</div>';
}
function tile(e: Entity, cls: string): string { return '<button class="tile ' + cls + '" data-a="deity:' + e.i + '">' + arch(e.i) + '<span>' + esc(nameOf(e)) + '</span></button>'; }
function vPick(): string {
  const T = pickT || st.S.trad || 'hindu', first = !st.shelf().length;
  return (first ? '<h1 class="ask">' + t('choose') + '</h1>' : top(t('choose'))) + '<div class="tabs">' + TRAD.map(x => '<button class="tab' + (x.i === T ? ' on' : '') + '" data-a="trad:' + x.i + '">' + MARK[x.i] + '<span>' + esc(nameOf(x)) + '</span></button>').join('') + '</div>' +
    '<label class="find">' + IC.search + '<input id="q" type="search" autocomplete="off" placeholder="' + t('search') + '" value="' + esc(q) + '"></label><div id="res">' + results() + '</div>';
}
function results(): string {
  const T = pickT || st.S.trad || 'hindu', s = q.trim().toLowerCase(), l = latin(s);
  if (s) {
    const hit = ENT.map(e => { const n = nameOf(e).toLowerCase(), h = e.s, en = latin(e.e), a = latin(e.a + ' ' + (e.mean || '')); let v = 0; if (n.indexOf(s) === 0 || h.indexOf(s) === 0 || (e.u || '').indexOf(s) === 0) v = 9; else if (l && en.indexOf(l) === 0) v = 8; else if (n.indexOf(s) > 0 || h.indexOf(s) > 0 || (l && (' ' + a).indexOf(' ' + l) >= 0)) v = 6; else if (l && en.indexOf(l) > 0) v = 4; return { e, v: v ? v + (e.T === T ? 2 : 0) + (3 - e.k) * .5 : 0 }; }).filter(x => x.v > 0);
    hit.sort((a, b) => b.v - a.v); return '<div class="grid g3">' + hit.slice(0, 60).map(x => tile(x.e, '')).join('') + ownTile() + '</div>';
  }
  const all = ENT.filter(e => e.T === T), r = (k: number) => all.filter(e => e.k === k);
  return '<div class="grid g3">' + r(1).map(e => tile(e, '')).join('') + '</div><div class="grid g4">' + r(2).map(e => tile(e, 'sm')).join('') + (more ? r(3).map(e => tile(e, 'sm')).join('') : '') + ownTile() + '</div>' + (!more && r(3).length ? '<button class="wide" data-a="more">' + t('more') + ' · ' + num(r(3).length) + '</button>' : '');
}
const ownTile = () => adding ? '' : '<button class="tile sm" data-a="deity:"><span class="arch add">' + IC.photo + '</span><span>' + t('own') + '</span></button>';

function draft(id: string): Practice {
  const e = ent(id), T = trad(id ? e.T : st.S.trad || 'hindu'), mine = e.m.filter(x => x[3] === lang())[0], m = (e.T !== 'hindu' && mine) || e.m[0] || ['', '', T.n], ph = m[4];
  const n = ph ? m[2] : T.ns.indexOf(m[2]) >= 0 || m[2] >= 27 ? m[2] : T.n;
  return { id: st.newId(), d: [id], t: m[0], la: m[1], ph: ph ? e.m.indexOf(m as any) + 1 : 0, ml: e.b[0] || T.b, n, f: fold.length > 1 ? fold : '', g: 1, v: 0, p: 0, r: 0, c: 0, u: Date.now() };
}
const chips = (a: number[], v: number, act: string, f?: (n: number) => string) => a.map(n => '<button class="chip' + (n === v ? ' on' : '') + '" data-a="' + act + ':' + n + '">' + (f ? f(n) : num(n)) + '</button>').join('');
function vEdit(): string {
  const p = E!, e = ent(p.d[0]), T = tr(p), own = !e.m.some(m => m[0] === p.t) && !p.ph;
  const ids = e.b.concat(BEADS.map(b => b.i).filter(b => e.b.indexOf(b) < 0));
  const sizes = T.ns.slice(); if (sizes.indexOf(p.n) < 0) sizes.push(p.n); sizes.sort((a, b) => a - b);
  const vows = [0, 11000, 125000, 1100000]; if (vows.indexOf(p.v) < 0) vows.push(p.v);
  return top(esc(pname(p)), isNew ? '' : '<button class="tb" data-a="del" aria-label="' + t('del') + '">' + IC.bin + '</button>') +
    '<div class="who">' + p.d.map((d, i) => '<button data-a="' + (i ? 'drop:' + i : 'photo') + '">' + arch(d, i ? '' : p.im, true) + (i ? '' : '<em>' + IC.photo + '</em>') + '</button>').join('') + (p.d[0] && p.d.length < 4 ? '<button data-a="adddeity" aria-label="' + t('deity') + ' +"><span class="arch add">' + IC.plus + '</span></button>' : '') + '</div>' +
    '<label class="fld">' + t('name') + '<input id="nm" maxlength="40" value="' + esc(p.nm || '') + '" placeholder="' + esc(pname(p)) + '"></label>' +
    '<h2>' + t('mantra') + '</h2><div class="ms">' + e.m.map((m, i) => m[0] ? '<button class="m' + (p.ph ? (p.ph === i + 1 ? ' on' : '') : !m[4] && m[0] === p.t ? ' on' : '') + (/[\u0600-\u06ff]/.test(m[0]) ? ' ar' : '') + '" data-a="mantra:' + i + '">' + (m[4] ? m[4].filter((x, j, a) => !a.slice(0, j).some(y => y.t === x.t)).map(x => esc(clip(script(x.t))) + ' <i>' + num(m[4]!.reduce((s, y) => s + (y.t === x.t ? y.n : 0), 0)) + '</i>').join('<br>') : esc(script(m[0]))) + (lang() === 'en' || !/[\u0900-\u097f]/.test(m[0]) ? '<small dir="ltr">' + esc(m[1] || '') + '</small>' : '') + '</button>' : '').join('') +
    '<textarea id="own" class="m' + (own ? ' on' : '') + '" rows="2" maxlength="600" placeholder="' + t('own') + ' ✎">' + (own ? esc(p.t) : '') + '</textarea></div>' +
    '<h2>' + t('bead') + '</h2><div class="sc">' + ids.map(b => '<button class="bd' + (b === p.ml ? ' on' : '') + '" data-a="ml:' + b + '"><span style="background-image:url(beads/' + b + '.webp)"></span>' + esc(nameOf(bead(b))) + '</button>').join('') + '</div>' +
    (p.ph ? '' : '<h2>' + t('beads') + '</h2><div class="row">' + chips(sizes, p.n, 'n') + '<input class="chip" id="cn" type="number" inputmode="numeric" min="1" max="1008" placeholder="…"></div>') +
    '<h2>' + t('goal') + '</h2><div class="row">' + chips([0, 1, 3, 5, 11, 16], p.g, 'g', n => n ? num(n) + ' ' + IC.mala : '–') + '</div>' +
    '<h2>' + t('vow') + '</h2><div class="row">' + chips(vows, p.v, 'v', n => n ? num(n) : '–') + '<input class="chip" id="cv" type="number" inputmode="numeric" min="1" max="99999999" placeholder="…"></div>' +
    '<h2>' + t('folder') + '</h2><div class="row"><button class="chip' + (p.f ? '' : ' on') + '" data-a="f:">–</button>' + st.S.fs.map(f => '<button class="chip' + (f.id === p.f ? ' on' : '') + '" data-a="f:' + f.id + '">' + IC['f' + f.ic] + esc(f.nm) + '</button>').join('') + '<button class="chip" data-a="newf">' + IC.plus + '</button></div>' +
    '<div class="foot"><button class="go" data-a="save">' + (isNew ? t('begin') : t('save')) + '</button></div><input id="file" type="file" accept="image/*" hidden>';
}
function vShelf(): string {
  const k = dayKey(Date.now()), all = st.shelf(); if (fold.length > 1 && !st.S.fs.some(f => f.id === fold)) fold = '*';
  const list = fold === '*' ? all : all.filter(p => p.f === fold);
  return top(t('shelf'), '<button class="tb" data-a="go:set" aria-label="' + t('settings') + '">' + IC.gear + '</button>', true) +
    '<div class="sc folders"><button class="chip' + (fold === '*' ? ' on' : '') + '" data-a="fold:*">' + t('all') + '</button>' + st.S.fs.map(f => '<button class="chip' + (fold === f.id ? ' on' : '') + '" data-a="fold:' + f.id + '">' + IC['f' + f.ic] + esc(f.nm) + '</button>').join('') + '<button class="chip" data-a="newf" aria-label="' + t('newf') + '">' + IC.plus + (st.S.fs.length ? '' : ' ' + t('folder')) + '</button>' + (fold.length > 1 ? '<button class="chip" data-a="delf" aria-label="' + t('del') + '">' + IC.bin + '</button>' : '') + '</div>' +
    '<div class="grid g2 cards">' + list.map(p => { const d = (st.LOG[k] || {})[p.id] || [0, 0], f = Math.min(1, p.g ? (d[1] + p.p / p.n) / p.g : 0); return '<div class="card' + (p.id === st.S.cur ? ' on' : '') + '"><button data-a="use:' + p.id + '">' + arch(p.d[0], p.im) + '<b>' + esc(pname(p)) + '</b><span class="bar"><i style="width:' + Math.round(f * 100) + '%"></i></span><small>' + IC.mala + num(d[1]) + (p.g ? '/' + num(p.g) : '') + '</small></button><button class="more" data-a="edit:' + p.id + '" aria-label="' + t('edit') + '">' + IC.edit + '</button></div>'; }).join('') +
    '<div class="card"><button data-a="new"><span class="arch add">' + IC.plus + '</span><b>' + t('mala') + '</b></button></div></div>';
}
function vDays(): string {
  const now = new Date(), y = +mon.slice(0, 4), m = +mon.slice(4) - 1, today = dayKey(Date.now()), n = new Date(y, m + 1, 0).getDate(), off = new Date(y, m, 1).getDay();
  const ok = (id: string) => { if (!who) return true; const p = st.byId(id); return !!p && p.d.indexOf(who) >= 0; };
  const ds: string[] = []; st.P.forEach(p => { if (p.c > 0 || !p.x) p.d.forEach(d => { if (ds.indexOf(d) < 0) ds.push(d); }); });
  const loc = lang() + '-IN'; let title = num(m + 1) + ' / ' + num(y, true); try { title = new Date(y, m, 1).toLocaleDateString(loc + '-u-ca-gregory-nu-latn', { month: 'long' }) + ' ' + num(y, true); } catch (e) { /* old browser */ }
  let max = 1; for (let i = 1; i <= n; i++) max = Math.max(max, sum(st.LOG, key(i), key(i), ok).c);
  function key(i: number) { return mon + (i < 10 ? '0' : '') + i; }
  let g = ''; for (let i = 0; i < 7; i++) { let w = ''; try { w = new Date(2023, 0, 1 + i).toLocaleDateString(loc, { weekday: 'narrow' }); } catch (e) { w = ''; } g += '<i>' + w + '</i>'; }
  for (let i = 0; i < off; i++) g += '<span></span>';
  for (let i = 1; i <= n; i++) { const c = sum(st.LOG, key(i), key(i), ok).c, z = c ? .55 + .45 * Math.sqrt(c / max) : 0; g += '<button class="day' + (key(i) === sel ? ' sel' : '') + (key(i) === today ? ' now' : '') + '" data-a="day:' + key(i) + '">' + (c ? '<em style="-webkit-transform:scale(' + z.toFixed(2) + ');transform:scale(' + z.toFixed(2) + ')"></em>' : '') + '<b' + (c ? ' class="lit"' : '') + '>' + num(i) + '</b></button>'; }
  const line = (l: string, x: { c: number; r: number }) => '<div><small>' + l + '</small><b>' + num(x.r) + '</b><small>' + num(x.c) + '</small></div>';
  const T = sum(st.LOG, '0', '99999999', ok), dd = st.LOG[sel] || {}; let rows = '';
  const vows = st.P.filter(p => p.v && ok(p.id) && !p.x);
  st.P.forEach(p => { const v = dd[p.id] || (p.id === st.S.cur && sel <= today ? [0, 0] : null); if (v && ok(p.id)) rows += '<div class="li">' + arch(p.d[0], p.im) + '<span>' + esc(pname(p)) + '</span><b>' + num(v[1]) + IC.mala + '</b><small>' + num(v[0]) + '</small>' + (p.x ? '' : '<button class="tb" data-a="addr:' + p.id + '" aria-label="+1">' + IC.plus + '</button>') + '</div>'; });
  return top(t('days'), '', true) + (ds.length > 1 ? '<div class="sc faces"><button class="face' + (who ? '' : ' on') + '" data-a="who:"><span class="arch add">' + IC.mala + '</span></button>' + ds.map(d => '<button class="face' + (who === d ? ' on' : '') + '" data-a="who:' + d + '" aria-label="' + esc(nameOf(ent(d))) + '">' + arch(d) + '</button>').join('') + '</div>' : '') +
    '<div class="tot">' + line(t('today'), sum(st.LOG, today, today, ok)) + line(mon === today.slice(0, 6) ? t('month') : title, sum(st.LOG, mon + '00', mon + '99', ok)) + line(t('total'), T) + '</div>' +
    '<div class="mon"><button class="tb flip" data-a="mon:-1">' + IC.back + '</button><b>' + title + '</b>' + (mon < today.slice(0, 6) ? '<button class="tb flip" data-a="mon:1">' + IC.next + '</button>' : '<span class="tb"></span>') + '</div><div class="cal">' + g + '</div>' +
    (T.c ? rows : '<p class="empty">' + t('empty') + '</p>') +
    vows.map(p => '<div class="li vow">' + arch(p.d[0], p.im) + '<span>' + t('vow') + '<i class="bar"><i style="width:' + Math.min(100, p.c / p.v * 100) + '%"></i></i></span><small>' + num(p.c) + ' / ' + num(p.v) + '</small></div>').join('') + (now ? '' : '');
}
function vSet(): string {
  const S = st.S, sw = (k: string, ic: string, l: string, on: any) => '<button class="set" role="switch" aria-checked="' + !!on + '" data-a="tog:' + k + '">' + IC[ic] + '<span>' + l + '</span><i class="sw' + (on ? ' on' : '') + '"></i></button>';
  return top(t('settings')) + '<button class="set" data-a="go:lang">' + IC.lang + '<span>' + t('lang') + '</span><b>' + LANGS.filter(l => l[0] === lang())[0][1] + '</b></button>' +
    (hasDigits() ? sw('dig', 'dig', t('dig'), digitsOn()).replace('१२', script('१२')) : '') + sw('vib', 'vib', t('vib'), S.vib) + sw('snd', 'sound', t('sound'), S.snd) +
    (nat.shell === 'web' ? '' : sw('vol', 'vol', t('vol'), S.vol) + (S.vol ? sw('swap', 'swap', t('swap'), S.swap) + sw('lock', 'lock', t('lock'), S.lock) + (S.lock && nat.shell === 'android' ? '<button class="set" data-a="bg">' + IC.gear + '<span>' + t('bg') + '</span></button>' : '') : '')) +
    '<h2>' + t('sound') + '</h2><div class="row">' + ['', 'tanpura', 'rain'].map(a => '<button class="chip' + (S.amb === a ? ' on' : '') + '" data-a="amb:' + a + '">' + (a ? t(a) : t('silent')) + '</button>').join('') + '</div>' +
    '<h2>&nbsp;</h2><button class="set" data-a="export">' + IC.up + '<span>' + t('backup') + '</span></button><button class="set" data-a="import">' + IC.down + '<span>' + t('restore') + '</span></button><input id="file" type="file" accept=".json,application/json,text/plain" hidden><p class="ver">' + '__VERSION__' + '</p>';
}
const VIEWS: { [k: string]: () => string } = { lang: vLang, pick: vPick, edit: vEdit, shelf: vShelf, days: vDays, set: vSet };

function render(keep?: boolean): void {
  const h = location.hash.slice(1); let v = VIEWS[h] ? h : '';
  if (!st.S.lang) v = 'lang'; else if (!st.cur() && v !== 'pick' && v !== 'edit' && v !== 'lang' && v !== 'set' && v !== 'shelf' && v !== 'days') v = st.shelf().length ? 'shelf' : 'pick';
  if (v === 'edit' && !E) v = 'shelf';
  if (v !== 'pick') { q = ''; more = false; if (v !== 'edit') adding = false; }
  if (v === 'days' && !keep) { sel = dayKey(Date.now()); mon = sel.slice(0, 6); }      // the app may have been open since yesterday
  view = v; const o = $('view'), y = o.scrollTop;
  document.documentElement.lang = lang(); document.documentElement.dir = lang() === 'ur' ? 'rtl' : 'ltr';
  $('nav').innerHTML = [['', 'mala', 'mala'], ['shelf', 'shelf', 'shelf'], ['days', 'days', 'days']].map(n => '<button class="' + (v === n[0] ? 'on' : '') + '" data-a="go:' + n[0] + '">' + IC[n[1]] + '<span>' + t(n[2]) + '</span></button>').join('');
  $('nav').style.display = v === 'lang' || v === 'pick' || v === 'edit' || v === 'set' ? 'none' : '';
  document.body.className = v ? 'inview v-' + v + ($('nav').style.display ? ' nonav' : '') : '';
  $('hint').textContent = t('tap'); $('hint').style.display = st.S.seen ? 'none' : ''; $('dhint').textContent = t('hold');
  $('undo').setAttribute('aria-label', t('undo')); $('pocket').setAttribute('aria-label', t('dark'));
  const p = st.cur();
  if (v) { theme(E && v === 'edit' ? ground(E) : ground(p)); o.innerHTML = '<div class="in">' + VIEWS[v]() + '</div>'; o.scrollTop = keep ? y : 0; }
  else if (p) { $('title').textContent = pname(p); $('amb').innerHTML = st.S.amb ? IC.sound : IC.mute; gkey = ''; lastM = ''; showCount(); mala.resize(); }
  session();
}
const go = (h: string) => { if (location.hash.slice(1) === h) render(); else location.hash = h; };
let undoAdd = () => { };
function toast(s: string, un?: boolean): void { const e = $('toast'); e.innerHTML = esc(s) + (un ? ' <button data-a="unadd">' + IC.undo + t('undo') + '</button>' : ''); e.className = un ? 'on un' : 'on'; clearTimeout(toastT); toastT = window.setTimeout(() => { e.className = ''; }, un ? 6000 : 2600); }
function dialog(html: string, yes: () => void): void { const d = $('dlg'); d.innerHTML = '<div class="p1">' + html + '<div class="row end"><button class="chip" data-a="dno">' + t('cancel') + '</button><button class="chip on" data-a="dyes">' + IC.check + '</button></div></div>'; d.style.display = 'block'; dyes = yes; const i = d.querySelector('input'); if (i) i.focus(); }
let dyes: () => void = () => { }, ficon = 0, p0 = 0;
function keepFields(): void {
  if (!E || view !== 'edit') return; const v = (i: string) => (($(i) as HTMLInputElement) || { value: '' }).value.trim();
  E.nm = v('nm') || undefined; const o = v('own'); if (o) { if (o !== E.t) E.la = ''; E.t = o; E.ph = 0; } else if (E.t && !E.ph && !ent(E.d[0]).m.some(m => m[0] === E!.t)) E.t = E.la = '';   // own words wiped out
  const n = parseInt(v('cn'), 10); if (n > 0) setN(Math.min(1008, n)); const w = parseInt(v('cv'), 10); if (w > 0) E.v = Math.min(99999999, w);
}
function setN(n: number): void { if (!E) return; E.n = n; if (E.p >= n) E.p = 0; }

const ACT: { [k: string]: (a: string) => void } = {
  back: () => { if (history.length > 1 && location.hash) history.back(); else go(''); },
  go: a => go(a),
  lang: a => { const first = !st.S.lang; st.S.lang = a; st.S.dig = -1; setLang(a); if (first && a === 'ur') pickT = 'islam'; if (first && a === 'pa') pickT = 'sikh'; st.saveS(); if (first) render(); else ACT.back(''); },
  trad: a => { pickT = a; more = false; q = ''; st.S.trad = a; st.saveS(); render(); },
  more: () => { more = true; $('res').innerHTML = results(); },
  new: () => { adding = false; go('pick'); },
  deity: a => {
    if (adding && E) { if (E.d.indexOf(a) < 0) E.d.push(a); adding = false; history.back(); return; }
    E = draft(a); isNew = true; if (!st.shelf().length && a) ACT.save(''); else go('edit');
  },
  adddeity: () => { keepFields(); adding = true; pickT = ent(E!.d[0]).T; go('pick'); },
  drop: a => { keepFields(); E!.d.splice(+a, 1); render(true); },
  photo: () => { keepFields(); ($('file') as HTMLInputElement).click(); },
  mantra: a => { const m = ent(E!.d[0]).m[+a]; keepFields(); E!.ph = m[4] ? +a + 1 : 0; E!.t = m[0]; E!.la = m[1]; if (m[4]) setN(m[2]); ($('own') as HTMLTextAreaElement).value = ''; render(true); },
  ml: a => { keepFields(); E!.ml = a; const sc = document.querySelector('.sc') as HTMLElement, x = sc ? sc.scrollLeft : 0; render(true); const s2 = document.querySelector('.sc') as HTMLElement; if (s2) s2.scrollLeft = x; },
  n: a => { keepFields(); setN(+a); render(true); }, g: a => { keepFields(); E!.g = +a; render(true); }, v: a => { keepFields(); E!.v = +a; render(true); }, f: a => { keepFields(); E!.f = a; render(true); },
  save: () => {
    keepFields(); const p = E!; if (!p.t && !p.nm) p.nm = p.d[0] ? undefined : t('mala');
    if (isNew) st.P.unshift(p); else for (let i = 0; i < st.P.length; i++) if (st.P[i].id === p.id) { const o = st.P[i]; if (o.p !== p0) p.p = o.p; if (p.p >= p.n) p.p = 0; p.r = o.r; p.c = o.c; p.u = o.u; st.P[i] = p; }   // beads counted since the editor was opened stay
    st.S.cur = p.id; st.saveP(p); st.saveS(); shownFor = ''; E = null; isNew = false;
    if (location.hash) { history.replaceState(null, '', location.pathname + location.search); render(); } else render();
  },
  del: () => dialog('<p>' + t('delq') + '</p>', () => { const p = st.byId(E!.id)!; p.x = 1; st.saveP(p); if (st.S.cur === p.id) { const s = st.shelf()[0]; st.S.cur = s ? s.id : ''; st.saveS(); } E = null; shownFor = ''; go('shelf'); }),
  use: a => { st.S.cur = a; const p = st.byId(a)!; p.u = Date.now(); st.saveP(p); st.saveS(); shownFor = ''; go(''); },
  edit: a => { const p = a ? st.byId(a) : st.cur(); if (!p) return; E = JSON.parse(JSON.stringify(p)); p0 = p.p; isNew = false; go('edit'); },
  fold: a => { fold = a; render(true); },
  newf: () => {
    if (view === 'edit') keepFields(); ficon = st.S.fs.length % 8;
    dialog('<h2>' + t('newf') + '</h2><div class="row fi">' + [0, 1, 2, 3, 4, 5, 6, 7].map(i => '<button class="chip' + (i === ficon ? ' on' : '') + '" data-a="fi:' + i + '">' + IC['f' + i] + '</button>').join('') + '</div><input id="fn" maxlength="24" placeholder="' + t('name') + '">', () => {
      const f = { id: st.newId(), nm: ($('fn') as HTMLInputElement).value.trim(), ic: ficon }; st.S.fs.push(f); st.saveS(); if (view === 'edit') E!.f = f.id; else fold = f.id; render(true);
    });
  },
  fi: a => { ficon = +a; const b = document.querySelectorAll('.fi .chip'); for (let i = 0; i < b.length; i++) b[i].className = 'chip' + (i === ficon ? ' on' : ''); },
  delf: () => dialog('<p>' + t('folder') + ' · ' + t('del') + '?</p>', () => { st.S.fs = st.S.fs.filter(f => f.id !== fold); st.P.forEach(p => { if (p.f === fold) { p.f = ''; st.saveP(p); } }); fold = '*'; st.saveS(); render(); }),
  dno: () => { $('dlg').style.display = 'none'; }, dyes: () => { dyes(); $('dlg').style.display = 'none'; },
  day: a => { sel = a; render(true); }, who: a => { who = a; render(true); },
  /** A mala done on real beads can be written in by hand. It adds to history, not to the bead you are holding. */
  addr: a => {
    const k = sel, n = st.byId(a)!.n, add = (s: number) => { const p = st.byId(a), d = st.LOG[k] || (st.LOG[k] = {}), v = d[a] || (d[a] = [0, 0]); if (!p) return; v[0] = Math.max(0, v[0] + s * n); v[1] = Math.max(0, v[1] + s); p.c = Math.max(0, p.c + s * n); if (!v[0]) delete d[a]; st.saveCount(p, k); if (view === 'days') render(true); };
    add(1); undoAdd = () => add(-1); toast('+' + num(n), true);
  },
  unadd: () => { undoAdd(); undoAdd = () => { }; $('toast').className = ''; },
  mon: a => { const d = new Date(+mon.slice(0, 4), +mon.slice(4) - 1 + +a, 1); mon = dayKey(d.getTime()).slice(0, 6); render(true); },
  tog: a => { const S = st.S as any; S[a] = a === 'dig' ? (digitsOn() ? 0 : 1) : S[a] ? 0 : 1; if (a === 'dig') setLang(S.lang, S.dig); if (a === 'vib' && S.vib) nat.buzz([30]); if (a === 'snd' && S.snd) snd.bell(); st.saveS(); render(true); },
  amb: a => { st.S.amb = a; st.saveS(); snd.setAmbient(a); render(true); },
  bg: () => nat.background(),
  export: () => nat.saveFile('mala-' + dayKey(Date.now()) + '.json', st.exportAll()),
  import: () => ($('file') as HTMLInputElement).click(),
  undo: () => count(-1), dark: () => setDark(true)
};
let ambLast = 'tanpura';

/* ---------- input ---------- */
document.addEventListener('click', ev => {
  let el = ev.target as HTMLElement | null; while (el && el !== document.body && !(el.getAttribute && el.getAttribute('data-a'))) el = el.parentElement;
  const a = el && el.getAttribute && el.getAttribute('data-a'); if (!a) return;
  if (el!.parentElement === $('nav') && Date.now() < busyTill) return;            // a stray touch while counting must not leave the mala
  const i = a.indexOf(':'), k = i < 0 ? a : a.slice(0, i); if (ACT[k]) ACT[k](i < 0 ? '' : a.slice(i + 1));
});
document.addEventListener('input', ev => { const e = ev.target as HTMLInputElement; if (e.id === 'q') { q = e.value; $('res').innerHTML = results(); } });
document.addEventListener('change', ev => {
  const e = ev.target as HTMLInputElement; if (e.id !== 'file' || !e.files || !e.files[0]) return; const r = new FileReader();
  if (view === 'set') { r.onload = () => { if (st.importAll(r.result as string)) { setLang(st.S.lang, st.S.dig); shownFor = ''; gkey = ''; toast(t('restore') + ' ✓'); render(); } else toast('✕'); }; r.readAsText(e.files[0]); return; }
  r.onload = () => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = 420; c.height = 560; const k = Math.max(420 / im.width, 560 / im.height); c.getContext('2d')!.drawImage(im, (420 - im.width * k) / 2, (560 - im.height * k) * .3, im.width * k, im.height * k); if (E) { const id = st.newId(); st.savePic(id, c.toDataURL('image/jpeg', .74)); if (st.failed) toast('✕'); else E.im = id; render(true); } }; im.onerror = () => toast('✕'); im.src = r.result as string; };
  r.readAsDataURL(e.files[0]);
});
/** Touch: tap = one bead; drag a bead along the cord = one bead per bead-width; drag it back = undo. */
function pad(el: HTMLElement, isDark: boolean): void {
  let x0 = 0, y0 = 0, live = false, moved = false, touch = 0;
  const btn = (n: any) => { while (n && n !== el) { if (n.tagName === 'BUTTON') return true; n = n.parentNode; } return false; };
  const down = (x: number, y: number) => { x0 = x; y0 = y; live = true; moved = false; if (isDark) holdT = window.setTimeout(() => { live = false; setDark(false); }, 900); };
  const move = (x: number, y: number) => {
    if (!live) return; const dx = (x - x0) * mala.flip(), w = isDark ? 90 : mala.beadWidth() * .8;
    if (Math.abs(x - x0) + Math.abs(y - y0) > 14) { moved = true; clearTimeout(holdT); }
    if (Math.abs(dx) >= w) { x0 = x; mala.pull(0); count(dx > 0 ? 1 : -1); } else if (moved && !isDark) mala.pull(dx / w * .8);
  };
  const up = (at: number) => { clearTimeout(holdT); if (!live) return; live = false; if (!moved) count(1, at); else { const p = st.cur(); if (p && !isDark) { mala.pull(0); mala.go(p.p); } } };
  el.addEventListener('touchstart', e => { touch = Date.now(); if (btn(e.target)) return; if (e.touches.length > 1) { live = false; clearTimeout(holdT); return; } down(e.touches[0].clientX, e.touches[0].clientY); });
  el.addEventListener('touchmove', e => { if (live) { e.preventDefault(); move(e.touches[0].clientX, e.touches[0].clientY); } }, { passive: false } as any);
  el.addEventListener('touchend', e => { touch = Date.now(); if (live) { e.preventDefault(); up(e.timeStamp); } });
  el.addEventListener('touchcancel', () => { live = false; clearTimeout(holdT); });
  el.addEventListener('mousedown', e => { if (Date.now() - touch > 800 && !btn(e.target) && e.button === 0) down(e.clientX, e.clientY); });
  el.addEventListener('mousemove', e => { if (Date.now() - touch > 800) move(e.clientX, e.clientY); });
  el.addEventListener('mouseup', e => { if (Date.now() - touch > 800) up(e.timeStamp); });
}
pad($('stage'), false); pad($('dark'), true);
document.addEventListener('keydown', e => {
  if ((e as any).repeat || /INPUT|TEXTAREA/.test((e.target as HTMLElement).tagName)) return; const k = e.key || '', c = e.keyCode, s = st.S.swap ? -1 : 1;
  let d = 0; if (k === 'AudioVolumeUp' || k === 'VolumeUp' || c === 183) d = s; else if (k === 'AudioVolumeDown' || k === 'VolumeDown' || c === 182) d = -s;
  else if (!view && (c === 38 || c === 39 || c === 34 || c === 107 || c === 187 || ((c === 32 || c === 13) && (e.target as HTMLElement).tagName !== 'BUTTON'))) d = 1; else if (!view && (c === 40 || c === 37 || c === 33 || c === 109 || c === 189 || c === 8)) d = -1;
  if (c === 27) { if (dark) setDark(false); else if ($('dlg').style.display === 'block') ACT.dno(''); else if (view) ACT.back(''); return; }
  if (d && !view) { e.preventDefault(); count(d, e.timeStamp); }
});
window.addEventListener('hashchange', () => { $('dlg').style.display = 'none'; render(); });
let rz = 0; window.addEventListener('resize', () => { clearTimeout(rz); rz = window.setTimeout(() => { unit(); if (!view) mala.resize(); }, 80); });
window.addEventListener('storage', ev => { if (ev.key && ev.key.indexOf('m.')) return; st.load(); if (st.S.lang) setLang(st.S.lang, st.S.dig); shownFor = ''; if (view !== 'edit') render(true); });   // counted in another tab
function unit(): void { document.documentElement.style.setProperty('--u', Math.min($('app').clientWidth, $('app').clientHeight) / 100 + 'px'); }

/* ---------- called by the shells ---------- */
const w = window as any;
/** A hardware key while the app is open. */
w.MalaKey = (d: number) => { count(d * (st.S.swap ? -1 : 1)); return true; };
/** Beads counted while the phone was locked; true tells the shell it may forget them. */
w.MalaJournal = (id: string, j: string) => { keepFields(); st.takeJournal(id, j); shownFor = ''; if (st.S.lang) render(true); return true; };
/** Android back button. Returns false when the app should close. */
w.MalaBack = () => { if (dark) { setDark(false); return true; } if ($('dlg').style.display === 'block') { ACT.dno(''); return true; } if (location.hash) { history.back(); return true; } return false; };

$('undo').innerHTML = IC.undo; $('pocket').innerHTML = IC.moon; $('edit').innerHTML = IC.edit;
$('amb').onclick = () => { if (st.S.amb) ambLast = st.S.amb; else if (tr(st.cur()!).A) ambLast = 'rain'; ACT.amb(st.S.amb ? '' : ambLast); };
const nv: any = navigator; let shown = '';
st.recover(() => {
  st.load(); st.tidy(); setLang(st.S.lang || guess((navigator as any).languages || [navigator.language || 'hi']), st.S.dig);
  if (st.S.amb) { ambLast = st.S.amb; st.S.amb = ''; st.saveS(); }             // a fresh start is silent; the icon must say so
  nat.ambient(''); shown = sel = dayKey(Date.now()); mon = sel.slice(0, 6); unit(); render(); nat.ready();
  if (nv.storage && nv.storage.persist && st.P.length) nv.storage.persist();
});
/** Back on screen: a new day may have begun, and browsers drop the "stay awake" lock whenever the page is hidden. */
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !st.S.lang) return; if (dark) setDark(true);
  const k = dayKey(Date.now()); if (k !== shown) { shown = k; if (view !== 'edit') render(); else session(); }
});
if (nat.shell === 'web' && nv.serviceWorker && location.protocol === 'https:' || location.hostname === 'localhost' && nv.serviceWorker) nv.serviceWorker.register('sw.js');
