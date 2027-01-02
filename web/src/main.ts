import { t, f, num, setFaith, setLang, lang, LANGS, guess, nameOf, hasDigits, digitsOn, twelve, Named } from './i18n';
import { translit } from './translit';
import { ENT, TRAD, BEADS, PATHS, SHRINES, PLACES, Place0, Entity, ent, trad, bead } from './data';
import { path, offers, chosen, inside, special, coming, Special } from './paths';
import { Practice, step, dayKey, phaseAt, sum, Phase } from './engine';
import * as pl from './plan';
import * as st from './store';
import * as cal from './cal';
import * as sky from './sky';
import { createMala } from './mala';
import { paint, look as world, onNight, choose as chooseNight } from './theme';
import { IC, ICF, SIGN, MARK, ORN, logo, moonDisc } from './icons';
import { COLOR, DIRS, NAK, YOGA, KAR, CITY, GMON, GDAY } from './names';
import { SEASON, MYST } from './days';
import { guide, facing, HOW } from './guide';
import * as nat from './native';
import * as snd from './sound';
import * as find from './search';
import * as tour from './tour';
import * as comp from './compass';
import * as vo from './voice';
import * as ear0 from './ear';
import * as rc from './own';
import { mood, ambOf, AMBS } from './char';
import { GROUND, HUES } from './shades';

const $ = (id: string) => document.getElementById(id)!;
const esc = (s: string) => ('' + s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const mala = createMala($('beads') as HTMLCanvasElement);
let view = '', busyTill = 0, E: Practice | null = null, isNew = false, q = '', group = '', adding = false, allBeads = false, extra = false, full = false;
let mon = '', sel = '', cmon = 0, csel = 0, who = '', toastT = 0, first = false;

/* ---------- names, text ---------- */
const INDIC = 'hi sa mr ne bn as gu pa or ta te kn ml';
/** Mantras are kept in their own script; Devanagari ones are shown in the reader's script. */
function script(s: string): string { const l = lang(); return INDIC.indexOf(l) >= 0 && /[\u0900-\u097f]/.test(s) ? translit(s, l) : s; }
const T = () => st.S.trad || 'hindu', mine = (p: Practice) => !p.x && (!p.d[0] || ent(p.d[0]).T === T()), shelf = () => st.shelf().filter(mine);
const pname = (p: Practice) => p.nm || p.d.map(i => nameOf(ent(i))).join(' · ') || t('own');
const clip = (s: string, n: number): string => s.length <= n ? s : s.slice(0, n - 2).replace(/[\s,،…]+\S*$/, '') + '…';
const phases = (p: Practice): Phase[] | null => { const m = p.ph ? ent(p.d[0]).m[p.ph - 1] : null; return (m && m[4]) || null; };
const tr = (p: Practice) => trad(p.d[0] ? ent(p.d[0]).T : T());
const light = (h: string) => { const v = [1, 3, 5].map(i => { const x = parseInt(h.substr(i, 2), 16) / 255; return x <= .04 ? x / 12.9 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
/** A bright colour of a deity is kept in its hue and made deep enough for the beads to stand out. */
const deep = (h: string): string => { let x = h; for (let i = 0; i < 24 && light(x) > .052; i++) x = '#' + [1, 3, 5].map(j => ('0' + Math.round(parseInt(x.substr(j, 2), 16) * .93).toString(16)).slice(-2)).join(''); return x; };
const ground = (p: Practice | null) => p && p.col && GROUND[p.col] ? GROUND[p.col] : deep(p && p.d[0] ? ent(p.d[0]).c : world(T()).deep);
/** The faiths this person follows. One is in hand at a time; the others are one touch away. */
const faiths = (): string[] => { const a = st.S.trads ? st.S.trads.split(',').filter(x => TRAD.some(y => y.i === x)) : []; return a.length > 1 ? a : [T()]; };
/** How much, in words a child understands: so many malas, so many beads. */
const malas = (n: number, of?: number) => '<span dir="ltr">' + num(n) + (of ? ' / ' + num(of) : '') + '</span> ' + t('mala');
const unitOf = () => lang() === 'en' ? t('beads').toLowerCase() : t('beads');
const dir = (p: Practice) => (tr(p).rev && p.r % 2 ? -1 : 1);
const here = () => world(T());
const today = () => dayKey(Date.now()), dayOf = (p: Practice) => (st.LOG[today()] || {})[p.id] || [0, 0];
const noonNow = () => { const d = new Date(); return sky.noonOf(d.getFullYear(), d.getMonth(), d.getDate()); };
function rgba(h: string, a: number, k?: number): string { const g = k || 1; return 'rgba(' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(h.substr(i, 2), 16) * g))).join(',') + ',' + a + ')'; }
const three = (x: [string, string, string, ...any[]]): Named => ({ s: x[0], e: x[1], u: x[2] });
/** Dates in the reader's language, where the phone knows it; plain numbers otherwise. */
function date(ms: number, o: any): string {
  const l = lang(), x = new Date(ms), own = 'pa or as ne ur sa'.indexOf(l) >= 0, narrow = o.weekday === 'narrow'; let s = '';
  if (!own) try { s = x.toLocaleDateString(l + '-IN-u-ca-gregory-nu-latn', o); } catch (e) { /* no such dates on this phone */ }
  if (!s || /^\d+[\/.-]\d|^M\d|\dM/.test(s) || (l !== 'en' && !/[^\x00-\x7f]/.test(s))) {          // no names for this language here: ours
    const M = (GMON[l] || script2(GMON.hi)).split(','), D = (GDAY[l] || script2(GDAY.hi)).split(','), a: string[] = [];
    if (narrow) return firstLetter(D[x.getDay()]); if (o.weekday) a.push(D[x.getDay()] + (o.day ? (l === 'ur' ? '،' : ',') : '')); if (o.day) a.push('' + x.getDate()); if (o.month) a.push(M[x.getMonth()]); if (o.year) a.push('' + x.getFullYear()); s = a.join(' ');
  }
  return s.replace(/\d+/g, y => num(+y, true));
}
const script2 = (s: string) => translit(s, lang());
function clock(ms: number, base?: number): string { const d = new Date(ms + 3e4), h = d.getHours(), m = d.getMinutes(), z = (n: number) => (n < 10 ? num(0) : '') + num(n); return num(h % 12 || 12) + ':' + z(m) + (h < 12 ? ' am' : ' pm') + (base && new Date(base).getDate() !== d.getDate() ? ' <sup>+' + num(1) + '</sup>' : ''); }
const mins = (sec: number): string => { const m = Math.max(1, Math.round(sec / 60)); const h = Math.round(m / 30); return m < 100 ? f('min', num(m)) : f('hrs', num(Math.floor(h / 2)) + (h % 2 ? '½' : '')); };

/* ---------- pictures ---------- */
function firstLetter(s: string): string { const m = /^[^\u0300-\u036f\s](?:[\u093c\u09bc\u0a3c\u0abc\u0b3c\u0cbc]?[\u094d\u09cd\u0acd\u0b4d\u0c4d\u0ccd\u0d4d]\u200d?[\u0904-\u0939\u0985-\u09b9\u09f0\u09f1\u0a85-\u0ab9\u0b05-\u0b39\u0c05-\u0c39\u0c85-\u0cb9\u0d05-\u0d39])*[\u0900-\u0903\u093c\u093e-\u094c\u0951-\u0957\u0980-\u0983\u09bc-\u09cc\u0a01-\u0a03\u0a3c-\u0a4c\u0a81-\u0a83\u0abc-\u0acc\u0b01-\u0b03\u0b3c-\u0b4c\u0b56\u0b57\u0bbe-\u0bcd\u0c00-\u0c03\u0c3e-\u0c4c\u0c81-\u0c83\u0cbc-\u0ccc\u0d02\u0d03\u0d3e-\u0d4c]*/.exec(s); return m ? m[0] : s.charAt(0); }
/** Pictures are fetched when they come near the screen. Until then their own colours hold the place. WebViews before 51 have no observer and fetch all. */
const W0: any = window, got: { [u: string]: 1 } = {}, sharp = (window.devicePixelRatio || 1) >= 2;
const eye = W0.IntersectionObserver ? new W0.IntersectionObserver((a: any[]) => a.forEach(x => { if (x.isIntersecting) { const e = x.target, u = e.getAttribute('data-bg'); eye.unobserve(e); got[u] = 1; e.style.backgroundImage = u; } }), { rootMargin: '400px' }) : null;
function look(): void { if (!eye) return; eye.disconnect(); const a = document.querySelectorAll('[data-bg]'); for (let i = 0; i < a.length; i++) if (!got[a[i].getAttribute('data-bg')!]) eye.observe(a[i]); }
const blur = (e: Entity) => e.q ? 'linear-gradient(#' + e.q.split(' ').join(',#') + ')' : 'none';
function arch(id: string, im?: string, big?: boolean): string {
  const e = ent(id);
  if (im && st.pic(im)) return '<span class="arch" style="background-image:url(' + st.pic(im) + ')"></span>';
  if (e.art && !im) {
    const f = (e.p || id) + '.webp', u = (big ? 'url(deity/' + f + '),' : '') + 'url(deity/s/' + f + '),' + blur(e);
    return '<span class="arch" data-bg="' + u + '" style="background-image:' + (eye && !got[u] ? blur(e) : u) + aimAt(e.art, 1.24) + '"></span>';
  }
  const own = e.T === 'islam' && e.m[0] ? (e.m[0][0].split('•')[0].length < 34 ? e.m[0][0] : e.u || '') : '', c = id ? e.c : ground(null);
  return '<span class="arch name" style="background-color:' + c + '">' + ORN[id ? e.T : T()] + (own ? '<b class="ar" dir="rtl">' + esc(own.split('•')[0]) + '</b>' : '<b>' + esc(firstLetter(nameOf(e))) + '</b>') + '</span>';
}
/**
 * Every picture is placed by the face, not by its edges: the face stands on the middle line, a little above the middle (the optical centre), and the crown stays in sight.
 * f = [x, y of the face, half the width of the head, top of the crown], parts of the picture (data/focus.json). Answers the picture's width and its left and top corner inside a frame of w by h.
 */
function put(f0: number[], w: number, h: number, E0?: number): [number, number, number] {
  const R = 4 / 3, x = f0[0], y = f0[1], E1 = E0 || .45, least = Math.max(w, h / R), want = Math.max(least, w / 2 / Math.min(x, 1 - x), h * E1 / y / R, h * (1 - E1) / (1 - y) / R), i = Math.max(least, Math.min(want, least * 1.34, f0[2] ? Math.max(least, w * .44 / f0[2]) : 1e9)), j = i * R;
  const l = Math.max(w - i, Math.min(0, w / 2 - x * i)); let t0 = Math.max(h - j, Math.min(0, h * E1 - y * j)); if (f0[3] !== undefined) t0 = Math.max(t0, Math.min(0, h * .05 - f0[3] * j)); return [i, l, t0];
}
const pct = (n: number) => Math.round(n * 1000) / 10 + '%';
/** The same for a frame whose size is not known yet, only its shape (height to width). */
function aimAt(f0: number[] | undefined, shape: number): string { if (!f0) return ''; const a = put(f0, 1, shape), g = (l: number, all: number) => all < -.001 ? pct(l / all) : '50%'; return ';background-size:' + pct(a[0]) + ' auto;background-position:' + g(a[1], 1 - a[0]) + ' ' + g(a[2], shape - a[0] * 4 / 3); }
const beadImg = (id: string, c?: string) => '<span class="bead ' + (c || '') + '" style="background-image:url(beads/' + id + '.webp)"></span>';

/* ---------- the pictures of one mala: the deity, the yantra, the person's own ---------- */
interface Slide { k: string; u: string; e: Entity; own?: 1; y?: 1; pl?: number; px?: number; nm?: string }
/** In these faiths the photo of a holy place stands first and belongs to everyone; elsewhere a place follows the picture of its own deity. */
const ONLYPL = (T0: string) => T0 === 'islam' || T0 === 'sikh';
/** Islamic entries never show a being, only the holy places themselves; the words on a plain ground are an equal choice. */
function slides(p: Practice): Slide[] {
  const o: Slide[] = [], e9 = ent(p.d[0]), its = (x: Place0) => x.f ? x.f.indexOf(e9.i) + 1 : 0, all = ONLYPL(e9.T), at9 = PLACES.filter(x => x.T === e9.T && (its(x) || (all && !x.f)) && (!x.o || !chosen(x.T).length || chosen(x.T).some(k => x.o!.split(',').indexOf(k) >= 0))).sort((a, b) => (its(a) || 99) - (its(b) || 99)), put9 = () => at9.forEach(x => o.push({ k: 'l-' + x.i, u: 'places/' + x.i + '.webp', e: e9, pl: x.y, px: x.x, nm: nameOf(x) })); if (all) put9();
  if (e9.T === 'islam' && !e9.art) { o.push({ k: 'd0', u: '', e: e9 }); return o; }
  p.d.forEach((d, i) => { const e = ent(d); if (!i || e.art) o.push({ k: 'd' + i, u: e.art ? 'deity/' + (e.p || e.i) + '.webp' : '', e }); });
  p.d.forEach(d => { const e = ent(d); (e.x || []).forEach(a => { const v: any = {}; for (const k in e) v[k] = (e as any)[k]; v.p = a[0]; v.art = a[1]; v.q = a[2]; o.push({ k: 'm-' + a[0], u: 'deity/' + a[0] + '.webp', e: v }); }); });
  p.d.forEach((d, i) => { const e = ent(d); if (e.Y && !o.some(x => x.u === 'yantra/' + e.Y + '.svg')) o.push({ k: 'y' + i, u: 'yantra/' + e.Y + '.svg', e, y: 1 }); });
  (p.ims || (p.im ? [p.im] : [])).forEach(k => { const u = st.pic(k); if (u) o.push({ k, u, e: ent(p.d[0]), own: 1 }); }); if (!all) put9(); return o;
}
function slideAt(p: Practice, a: Slide[]): number { const k = p.sl || p.im || (a[0] && a[0].pl !== undefined ? a[0].k : 'd0'); for (let i = 0; i < a.length; i++) if (a[i].k === k) return i; return 0; }
/** An own picture or the deity then also stands for this mala in the lists; a yantra does not. */
function choose(p: Practice, x: Slide): void { if (x.own) { p.im = x.k; delete p.sl; } else { if (!x.y) delete p.im; if (x.k === 'd0' && !ONLYPL(x.e.T)) delete p.sl; else p.sl = x.k; } }
function addOwn(p: Practice, id: string): void { p.ims = (p.ims || (p.im ? [p.im] : [])).concat(id); p.im = id; delete p.sl; }
function dropOwn(p: Practice, id: string): void { p.ims = (p.ims || []).filter(x => x !== id); if (p.im === id) delete p.im; }
function turnPic(d: number): void {
  const p = st.cur(); if (!p) return; const a = slides(p), n = a.length; if (n < 2) return; tour.did('swipe'); choose(p, a[(slideAt(p, a) + d + n) % n]); st.saveP(p); gkey = ''; showCount();
  const z = [$('art'), $('yan')]; z.forEach(e => { e.style.animation = (e.style as any).webkitAnimation = 'none'; }); z[0].offsetWidth; z.forEach(e => { e.style.animation = (e.style as any).webkitAnimation = (d > 0 ? 'inl' : 'inr') + ' .3s ease-out'; });
}

/* ---------- counting ---------- */
let shownFor = '', gkey = '';
function showCount(): void {
  const p = st.cur(); if (!p) return;
  const c = ground(p), R = tr(p), ph = phases(p);
  const S0 = slides(p), sn = slideAt(p, S0), x0 = S0[sn], key = [p.id, x0.k, S0.length, p.ml, p.n, p.ph, c, p.d.join(), lang(), wide() ? 1 : 0].join();
  if (key !== gkey) {
    gkey = key; paint(T(), view === 'japa' ? c : '');
    $('pips').innerHTML = S0.length > 1 ? btn('turn:-1', '', IC.prev, t('picts') + ' −') + (S0.length > 6 ? '<span class="no" dir="ltr">' + num(sn + 1) + ' / ' + num(S0.length) : '<span>' + S0.map((_, i) => '<u' + (i === sn ? ' class="on"' : '') + '></u>').join('')) + '</span>' + btn('turn:1', '', IC.next, t('picts') + ' +') : '';
    $('bead').innerHTML = beadImg(p.ml) + '<b dir="ltr">+' + num(1) + '</b>';
    let sep: number[] = [], bigs: number[] = [], s = 0;
    if (ph) ph.forEach((x, i) => { if (i && x.n > 1 && ph[i - 1].n > 1) sep.push(s); if (x.n === 1 && R.i === 'christian') bigs.push(s); s += x.n; });
    else if (R.i === 'islam' && p.n % 33 === 0) for (s = 33; s < p.n; s += 33) sep.push(s);
    mala.set({ n: p.n, ml: p.ml, thread: bead(p.ml).th, big: bigs, sep, end: R.i === 'islam' ? 'imam' : R.i === 'christian' ? 'cross' : 'meru', ground: c });
    text(p); hang(p, x0, c);
  }
  if (shownFor !== p.id) { shownFor = p.id; mala.jump(p.p, dir(p)); }
  text(p); faceOn(); voiceShow(p); if (st.S.amb) snd.setAmbient(amb());
}
/** Wider than high: the deity stands on one side, the mala hangs on the other. */
const wide = () => $('app').clientWidth >= $('app').clientHeight;
/**
 * One middle for everything: the words stand below the mala (beside it on a wide screen), the mala fills what is left,
 * and the deity, the yantra or the name fills the inside of the mala exactly (`mala.hole`).
 */
function hang(p: Practice, x0: Slide, c: string): void {
  const st0 = $('stage'), W = st0.clientWidth, H = st0.clientHeight, w2 = wide(), tx = $('txt'), a = $('art'), ya = $('yan'), e0 = x0.e, src = x0.y ? '' : x0.u; if (!W || !H) return;
  tx.style.height = ''; const ph = phases(p); let most = 0;
  if (ph && !w2) { const el = $('mantra'), h0 = el.innerHTML, c0 = el.className, seen: { [k: string]: 1 } = {}; ph.forEach(x => { const k = x.t + (x.la || ''); if (seen[k]) return; seen[k] = 1; say0(x.t, x.la || ''); most = Math.max(most, tx.offsetHeight); }); el.innerHTML = h0; el.className = c0; lastM = ''; text(p); tx.style.height = most + 'px'; }      // a prayer of several parts: room for its longest words, so that the mala never moves
  const y0 = w2 ? 10 : ($('title').parentNode as HTMLElement).offsetHeight - 2, room = w2 ? H - y0 - 10 : tx.offsetTop - y0 - 2;
  mala.within({ x: w2 ? (D0.dir === 'rtl' ? W * .5 : 0) + 6 : 4, y: y0, w: (w2 ? W * .5 : W) - 8, h: room });
  const o = mala.hole(), w = o.a * 2, h = o.b * 2, box = (e: HTMLElement) => { e.style.left = o.x - o.a + 'px'; e.style.top = o.y - o.b + 'px'; e.style.width = w + 'px'; e.style.height = h + 'px'; };
  box(a); box(ya); a.className = src ? '' : 'plain';
  a.style.backgroundImage = src ? 'url(' + src + ')' + (x0.own || x0.pl !== undefined ? '' : ',url(deity/s/' + (e0.p || e0.i) + '.webp),' + blur(e0)) : 'none';   // the small one stands in until the large one arrives
  const f0 = x0.pl !== undefined ? [x0.px || .5, x0.pl] : x0.own ? [.5, .4] : e0.art || [.5, .4], z = put(f0, w, h, x0.pl !== undefined ? .5 : .45);
  a.style.backgroundSize = z[0] + 'px auto'; a.style.backgroundPosition = z[1] + 'px ' + z[2] + 'px';
  a.innerHTML = src || x0.y ? '' : seat(e0, c, w); ya.style.display = x0.y ? 'block' : 'none'; if (x0.y) { const k = 1.79 * Math.min(o.a, o.b) * (1 + .2 * (Math.max(o.a, o.b) / Math.min(o.a, o.b) - 1)); ya.style.backgroundImage = 'url(' + x0.u + '),radial-gradient(circle at 50% 42%,#7a2f1c,#4a130d 62%,#2c0907)'; ya.style.backgroundSize = k + 'px ' + k + 'px,100% 100%'; }
  box($('aura')); const pi = $('pips'); pi.style.left = o.x - o.a + 'px'; pi.style.width = w + 'px'; pi.style.top = o.y + o.b - 50 + 'px';
  const or = $('orn'), d = Math.max(w, h) * 1.75; if (or.getAttribute('data-t') !== e0.T) { or.setAttribute('data-t', e0.T); or.innerHTML = ORN[e0.T]; } or.style.left = o.x - d / 2 + 'px'; or.style.top = o.y - d / 2 + 'px'; or.style.width = or.style.height = d + 'px';
  const at9 = Math.round(o.x) + 'px ' + Math.round(o.y) + 'px', by = mala.foot();
  $('fade').style.background = 'radial-gradient(circle at ' + Math.round(by.x) + 'px ' + Math.round(by.y) + 'px,rgba(255,232,190,.24),rgba(255,232,190,.07) ' + Math.round(w * .32) + 'px,rgba(255,232,190,0) ' + Math.round(w * .6) + 'px)';      // a soft light under the near beads, so that dark ones are seen on dark ground
  $('japa').style.background = 'radial-gradient(circle at ' + at9 + ',' + rgba(c, 1, 1.5) + ' 0,' + rgba(c, 1, 1.18) + ' ' + Math.round(h * .55) + 'px,' + c + ' ' + Math.round(h * .95) + 'px,' + rgba(c, 1, .66) + ' ' + Math.round(h * 1.7) + 'px)';
}
const D0 = document.documentElement;
/** Where there is no picture (or none may be shown) the name itself is the image. */
function seat(e: Entity, c: string, w0: number): string {
  const w = e.m[0] ? e.m[0][0].split('•')[0] : '', own = (e.T === 'islam' || e.T === 'sikh') && w.length < 34 ? w : nameOf(e), sz = Math.round(w0 * (own.length > 22 ? .082 : own.length > 12 ? .11 : own.length > 6 ? .15 : .21));
  return '<div style="color:' + rgba(c, 1, 2.1) + '">' + ORN[e.T] + '</div><b' + (e.T === 'islam' ? ' class="ar" dir="rtl"' : '') + ' style="font-size:' + sz + 'px">' + esc(e.T === 'sikh' || e.T === 'islam' ? own : script(own)) + '</b>';
}
/** Malas offered today against today's share. */
function share(p: Practice): [number, number] { const v = pl.plan(p, st.LOG, today()); return [dayOf(p)[1], v ? v.malas : due(p) ? p.g : 0]; }
/** Somebody with several gods may keep each on days of their own. */
const due = (p: Practice) => !p.wd || !!(p.wd & 1 << new Date().getDay());
const offered = (p: Practice) => { const s = share(p); return s[1] ? s[0] >= s[1] : s[0] > 0; };
/** Opening the first page offers the mala that is next today: the one begun, else the first that is due and not finished. Never while the screen is off: locked beads would change their mala unseen. */
function pick(): void {
  if (document.hidden) return; const a = shelf(), c = st.cur(); if (!a.length) return; const ok = (p: Practice) => due(p) && !offered(p); if (c && mine(c) && !c.x && (ok(c) || (due(c) && c.p > 0))) return;
  const b = a.slice().sort((x, y) => x.id < y.id ? -1 : 1), n = b.filter(p => ok(p) && p.p > 0)[0] || b.filter(ok)[0]; const go1 = n || (c && mine(c) && !c.x ? (due(c) ? c : b.filter(due)[0]) : b.filter(due)[0]); if (go1 && (!c || go1.id !== c.id)) { st.S.cur = go1.id; st.saveS(); shownFor = ''; }
}
let lastM = '', lastD = '';
function say0(m: string, la: string): void {
  const el = $('mantra'), s = script(m), rtl = /[\u0600-\u06ff]/.test(s), need = lang() === 'en' || lang() === 'ur' || !/[\u0900-\u097f]/.test(m);
  el.className = (s.length > 110 ? 'xs' : s.length > 60 ? 'sm' : s.length > 30 ? 'md' : 'lg') + (rtl ? ' ar' : ''); el.dir = rtl ? 'rtl' : 'ltr';
  el.innerHTML = esc(s) + (need && la && la !== m ? '<small dir="ltr">' + esc(la) + '</small>' : '');
}
function text(p: Practice): void {
  const ph = phases(p); let m = p.t, la = p.la || '', big = p.p, of = p.n;
  if (ph) { const a = phaseAt(ph, p.p); m = ph[a.i].t; la = ph[a.i].la || ''; big = a.at; of = ph[a.i].n; }
  $('num').innerHTML = num(big) + '<i>/' + num(of) + '</i>';
  if (m + la + lang() !== lastM) {
    lastM = m + la + lang(); say0(m, la);
  }
  const md = ph && ent(p.d[0]).T === 'islam' ? $('art').querySelector('b') : null; if (md && md.textContent !== m) md.textContent = m;      // the medallion speaks the phrase of this bead
  const s = share(p); let dt = '<span class="pill' + (s[1] && s[0] >= s[1] ? ' full' : '') + '">' + IC.mala + '<b>' + num(s[0]) + (s[1] ? ' / ' + num(s[1]) : '') + '</b> ' + t('mala') + '</span>'; if (ph && tr(p).i === 'christian' && ph.filter(x => x.n === 10).length > 1) { const i = phaseAt(ph, p.p).i; let k = 0; for (let j = 0; j <= i; j++) if (ph[j].n === 10) k++; if (ph[i].n === 1 && ph[i + 1] && ph[i + 1].n === 10) k++; if (k) dt = '<span class="pill" dir="ltr">' + IC.bloom + ' ' + num(k) + ' / ' + num(ph.filter(x => x.n === 10).length) + '</span>' + dt; } if ($('tl').innerHTML !== dt) $('tl').innerHTML = dt;
  if (dark) { $('dnum').innerHTML = $('num').innerHTML; if (lastD !== lastM) { lastD = lastM; const b = $('dman'), a = $('mantra'); b.className = a.className; b.dir = a.dir; b.innerHTML = a.innerHTML; } $('dmal').innerHTML = dt; }
  $('stage').setAttribute('aria-label', pname(p) + ' ' + big + ' / ' + of);
}
function session(): void {
  const p = st.cur(); if (!p || p.x || ask) { nat.session(null); return; }
  const ph = phases(p), marks: number[] = []; let s = 0; if (ph) ph.forEach(x => { s += x.n; if (s < p.n) marks.push(s); });
  nat.session({ id: p.id, name: pname(p), sub: script(p.t).slice(0, 80), n: p.n, p: p.p, today: dayOf(p)[0], marks, vol: st.S.vol, swap: st.S.swap, lock: st.S.lock, vib: st.S.vib, jr: st.S.jr, at: Date.now(), here: view === 'japa' ? 1 : 0 });
}
let lastTap = 0, lastBead = 0, quiet = 0, how1 = 'tap';                      // how1: 'tap' or 'pull', for the guide
/** `at` = when the finger touched, by the event's own clock. A slow phone handles several real taps at once, so the time of handling says nothing. */
function count(d: number, at?: number): void {
  const p = st.cur(); if (!p || view !== 'japa') return;
  const now = Date.now(); if (at) { const gap = at - lastTap; lastTap = at; if (gap >= 0 && gap < 45) return; }       // a bouncing contact is not two beads
  const was = p.p, ph = phases(p), a = ph ? phaseAt(ph, was).i : 0, res = step(p, st.LOG, d, now);
  if (!res) { if (st.S.vib) nat.buzz([12, 40, 12]); mala.go(p.p); return; }
  if (d > 0) { pl.learn(p, now - lastBead); lastBead = now; }
  st.saveCount(p, dayKey(now)); session();
  const S = st.S, md = mood(ent(p.d[0])), sec = ph && res === 1 && phaseAt(ph, p.p).i !== a && ph[a].n > 1;
  if (res === 2) {
    mala.turn(dir(p)); quiet = now + nat.ROUND_MS;
    if (S.vib) nat.buzz(nat.ROUND); if (S.snd) snd.bell(md);
    const x = share(p), v = pl.plan(p, st.LOG, today()); if (v && !v.left) { petals(p); toast(t('vdone')); } else if (x[1] && x[0] === x[1]) { petals(p); toast(num(x[0]) + ' ' + t('mala') + ' ✓ ' + t('done')); } else toast(num(x[0]) + (x[1] ? ' / ' + num(x[1]) : '') + ' ' + t('mala') + ' ✓');
  } else {
    if (res === -2) mala.jump(p.p, dir(p)); else mala.go(p.p);
    if (S.vib && now > quiet) nat.buzz(d < 0 ? [10, 50, 10] : sec ? [60, 60, 60] : [22]); if (S.snd) { if (sec) snd.bell(md); else snd.tick(md); }     // the long buzz of a finished mala is not cut short by the next bead
  }
  const au = $('aura'); if (d > 0) au.className = res === 2 ? 'big' : au.className === 'a1' ? 'a2' : 'a1';
  const nu = $('num'); nu.className = nu.className === 'k1' ? 'k2' : 'k1'; if (ear0.active()) ear0.place(p.p);
  tour.did(d < 0 ? 'undo' : how1); busyTill = now + 300; const B = document.body; B.className = B.className.replace(/ ?busy/, '') + ' busy';
  clearTimeout(busyT); busyT = window.setTimeout(() => { B.className = B.className.replace(/ ?busy/, ''); }, 2500);
  if (!S.seen) { S.seen = 1; st.saveS(); $('hint').style.display = 'none'; }
  text(p); if (st.failed) toast('⚠ ' + t('backup'));
}
let busyT = 0;
const still = () => !!(window as any).matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
/** What falls when the day's share is offered: marigold for most, lotus, hibiscus, jasmine, bilva leaves, or quiet light, as is offered to that deity. */
const FALL: { [m: string]: string[] } = { calm: ['#f7a41d', '#ffc23d', '#e9541f', '#ffd97a'], heavy: ['#5f9a4b', '#7fb567', '#f3efe2', '#3f7a3a'], light: ['#ffe9f0', '#ffc23d', '#6fc3d6', '#f7a8c0'], fierce: ['#d4202a', '#ef3b3b', '#b3121f', '#ff8a3c'], soft: ['#f8a9c4', '#fbd3df', '#f27ba5', '#fff2f6'], still: ['#fff3d6', '#f6d98f', '#ffe9b8', '#ffffff'], church: ['#ffffff', '#ffeeba', '#dfe9ff', '#fff6dc'], plain: ['#fff3d6', '#ffe9b8', '#f6d98f', '#ffffff'] };
/** The day's share is offered: petals fall once. Not for traditions without imagery. */
function petals(p: Practice): void {
  if (tr(p).A || still()) return;
  const b = document.createElement('div'); b.className = 'petals'; let h = ''; const F = FALL[mood(ent(p.d[0]))];
  for (let i = 0; i < 22; i++) h += '<i style="left:' + (i * 4.5 + Math.random() * 4) + '%;-webkit-animation-delay:' + (Math.random() * 1.4).toFixed(2) + 's;animation-delay:' + (Math.random() * 1.4).toFixed(2) + 's;background:' + F[i % 4] + '"></i>';
  b.innerHTML = h; $('stage').appendChild(b); setTimeout(() => $('stage').removeChild(b), 5200);
}

/* ---------- what sounds behind the japa ---------- */
/** The sound that fits the deity in hand, and the one that plays now ('' = silence). */
function auto(): string { const p = st.cur(), e = ent(p && mine(p) ? p.d[0] : ''), a = e.i ? ambOf(e) : '', L = AMBS(T()); return L.indexOf(a) >= 0 ? a : T() === 'sikh' ? 'harmonium' : T() === 'buddhist' || T() === 'jain' ? 'bowl' : L[0]; }
const amb = (): string => { const a = st.S.amb; return !a ? '' : a !== 'auto' && AMBS(T()).indexOf(a) >= 0 ? a : auto(); };

/* ---------- counting by voice ---------- */
let learning = false, heardP = '';
const taught = (x: string) => st.S.er[vo.nameFor('m', x)];
function partsOf(p: Practice): ear0.Part[] { const ph = phases(p); let s = 0; return ph ? ph.map(x => ({ upto: s += x.n, w: ear0.saying(x.t, x.la || '', taught(x.t)) })) : [{ upto: 1e9, w: ear0.saying(p.t, p.la || '', taught(p.t)) }]; }
/** The two round buttons beside the words: to listen to the mantra, and to count it by voice. */
function voiceShow(p: Practice): void {
  const on = ear0.active() && !learning, a = $('vc'), b = $('lis'), ph = phases(p), m = ph ? ph[phaseAt(ph, p.p).i].t : p.t; a.style.visibility = m && ear0.able() ? 'visible' : 'hidden'; b.style.visibility = m && (rc.can(m) || rc.able()) ? 'visible' : 'hidden';
  if (a.className !== (on ? 'rb on' : 'rb')) a.className = on ? 'rb on' : 'rb'; a.setAttribute('aria-pressed', '' + on); a.setAttribute('aria-label', t(on ? 'vcon' : 'vc')); b.setAttribute('aria-label', t('listen'));
  if (on && heardP !== p.id + p.t + p.ph) { heardP = p.id + p.t + p.ph; const w1 = partsOf(p); if (w1.some(x => !x.w.length)) { ear0.stop(); voiceShow(p); } else ear0.change(w1, p.p); } else if (on) ear0.place(p.p);
}
/** The ring around the microphone swells with the voice: the person sees at once that they are heard. */
const swell = (level: number) => { const i = ($(learning ? 'lring' : 'vc') || $('vc')).firstChild as HTMLElement; if (i && i.style) { const k = 'scale(' + (1 + Math.max(0, Math.min(1, (level + 8.5) / 6)) * .55).toFixed(2) + ')'; i.style.transform = k; (i.style as any).webkitTransform = k; } };
function noEar(calm?: number): void { const p = st.cur(); if (learning) ACT.dno(''); else if (p) voiceShow(p); if (!calm) toast(t('nomic')); }
/** The first time a mantra is counted by voice, the person says it three times: that halves the mistakes, and more (docs/research/counting-by-voice.md). It can be skipped where the app knows the sounds from the letters. */
function hearOn(): void {
  const p = st.cur(); if (!p || view !== 'japa') return; const ph = phases(p), all = ph ? ph.map(x => [x.t, x.la || '']) : [[p.t, p.la || '']], few = all.filter((x, i) => all.map(y => y[0]).indexOf(x[0]) === i).length < 4, need = all.filter((x, i) => (!ear0.saying(x[0], x[1], taught(x[0])).length || few && !taught(x[0])) && all.map(y => y[0]).indexOf(x[0]) === i).map(x => x[0]);
  if (need.length) { learn(need, hearOn); return; } vo.hush(); heardP = p.id + p.t + p.ph;
  ear0.listen(partsOf(p), n => { const q1 = st.cur(); if (q1 && view === 'japa') while (n-- > 0) count(1); }, swell, noEar); voiceShow(p); toast(t('vcon') + ' …');
}
/** A mantra whose sounds the app does not know from its letters, or that this person says in their own way: said three times. */
const laOf = (m: string): string => { const p = st.cur(), x = p && phases(p); return !p ? '' : x ? x.filter(y => y.t === m).map(y => y.la || '')[0] || '' : p.la || ''; };
function learn(a: string[], done: () => void): void {
  const m = a[0]; if (!m) { done(); return; } if (ear0.active()) ear0.stop(); learning = true;
  dialog('<div class="bigic" id="lring"><i></i>' + IC.mic + '</div><p class="mid">' + t('vcl') + '</p><p class="mt mid">' + esc(script(m)) + '</p><div class="steps l3"><u></u><u></u><u></u></div>', ear0.saying(m, laOf(m)).length ? () => { st.S.er[vo.nameFor('m', m)] = []; st.saveS(); learn(a.slice(1), done); } : null, t('skip'));
  { const B = $('dlg').querySelectorAll('.end .chip'); if (B.length > 1) B[B.length - 1].className = 'chip'; }      // to go on teaching is the main thing here, not to skip
  const l = ear0.learner(n => { const u = $('dlg').querySelectorAll('.l3 u'); for (let i = 0; i < u.length; i++) u[i].className = i < n ? 'on' : ''; if (st.S.vib) nat.buzz([22]); });
  ear0.listen([], () => { }, (v, s) => { swell(v); const r = learning ? l(v, s) : null; if (!r) return; st.S.er[vo.nameFor('m', m)] = r; st.saveS(); ACT.dno(''); setTimeout(() => learn(a.slice(1), done), 250); }, noEar);
}
/** Whatever a sheet had going ends with it. */
function shut(): void { if (learning) { learning = false; ear0.stop(); const p = st.cur(); if (p && view === 'japa') voiceShow(p); } if (sheet) { if (sheet.rec >= 0) rc.stop(); sheet = null; vo.hush(); } }

/* ---------- a mantra to listen to ---------- */
let sheet: { a: [string, string][]; g: boolean; on: number; rec: number; tch: boolean } | null = null;
function listenTo(a: [string, string][], g: boolean, tch?: boolean): void { shut(); sheet = { a, g, on: -1, rec: -1, tch: !!tch && ear0.able() }; if (rc.can(a[0][0])) playIt(0); else sheetDraw(); }
function playIt(i: number): void { const me = sheet; if (!me) return; me.on = i; sheetDraw(); rc.play(me.a[i][0], () => { if (sheet === me && me.on === i) { me.on = -1; sheetDraw(); } }); }
function sheetDraw(): void {
  const x = sheet!, many1 = x.a.length > 1; dialog(x.a.map((m, i) => {
    const s = script(m[0]), mine1 = rc.own(m[0]), busy = x.rec === i; return '<div class="lsn' + (many1 ? ' row1' : '') + '"><p class="mt' + (s.length > 60 ? ' sm' : '') + (/[\u0600-\u06ff]/.test(s) ? ' ar' : '') + '">' + esc(s) + (m[1] && m[1] !== m[0] ? '<small dir="ltr">' + esc(m[1]) + '</small>' : '') + '</p>' +
      (busy ? btn('recoff', 'pl rec', IC.stop, t('recing')) + '<p class="mid">' + t('recing') + '</p>' : (rc.can(m[0]) ? btn('mplay:' + i, 'pl' + (x.on === i ? ' on' : ''), x.on === i ? IC.stop : IC.play, t('listen')) : '') + (mine1 ? '<div class="minr">' + IC.check + '<span>' + t('recmine') + '</span>' + btn('recx:' + i, 'tb', IC.bin, t('del')) + '</div>' : '') +
        (rc.able() && !many1 ? btn('rec:' + i, 'set rc', IC.rec + '<span>' + t('recown') + '</span>') : '')) + '</div>';
  }).join('') + (x.g ? guruNote() : '') + (x.tch && x.rec < 0 ? btn('teach', 'set rc', IC.mic + '<span>' + t('vcagain') + '</span>') : ''), null);
}

/* ---------- dark, touch-anywhere screen ---------- */
let dark = false, wake: any = null;
function setDark(on: boolean): void {
  if (on !== dark) tour.did(on ? 'dark' : 'light'); dark = on; lastD = ''; $('dark').style.display = on ? 'block' : 'none'; const p = st.cur(); if (on && p) text(p);
  const n: any = navigator; if (on && n['wakeLock']) n['wakeLock'].request('screen').then((x: any) => { if (dark) wake = x; else x.release(); }, () => { }); else if (wake) { wake.release(); wake = null; }
  if (on) faceOff(); else if (view === 'japa') faceOn(); nat.awake(on); nat.bar(on ? '#000000' : view === 'japa' && p ? ground(p) : here().bg);
}

/* ---------- parts ---------- */
const btn = (a: string, cls: string, html: string, label?: string) => '<button class="' + cls + '" data-a="' + a + '"' + (label ? ' aria-label="' + esc(label) + '"' : '') + '>' + html + '</button>';
const top = (title: string, right?: string, noBack?: boolean) => '<div class="top">' + (noBack ? '' : btn('back', 'tb flip', IC.back, t('cancel')) + (right ? '<i class="tb"></i>' : '')) + '<h1' + (noBack ? ' class="big"' : '') + '>' + title + '</h1>' + (right || '') + ear() + '</div>';
/** The speaker stands at the same place on every page: it shows and says what can be done here. */
const ear = () => btn('help:here', 'tb flip ear', IC.help, t('help'));
const chips = (a: number[], v: number, act: string, g?: (n: number) => string) => a.map(n => btn(act + ':' + n, 'chip' + (n === v ? ' on' : ''), g ? g(n) : num(n))).join('');
const bar = (x: number) => '<span class="bar"><i style="width:' + Math.round(Math.max(0, Math.min(1, x)) * 100) + '%"></i></span>';
function tile(e: Entity, cls: string): string { return btn('deity:' + e.i, 'tile ' + cls, arch(e.i, '', sharp && !cls) + '<span' + (nameOf(e).replace(/[\u0300-\u036f\u093a-\u094f\u0981-\u0983\u09bc-\u09cd\u0abc-\u0acd\u0b3c-\u0b4d\u0bbe-\u0bcd\u0c3e-\u0c4d\u0cbc-\u0ccd\u0d3e-\u0d4d]/g, '').split(' ').some(x => x.length > 10) ? ' class="ln"' : '') + '>' + esc(nameOf(e)) + '</span>'); }
/** What the faith itself calls it: japa, zikr, simran ... */
const term = (x: { w: { [l: string]: string } }) => esc(x.w[lang()] || script(x.w.hi || x.w.en));
/** The dots of the welcome, with an arrow to the page before it: a wrong touch on the first day must not be for ever. */
const steps = (n: number) => '<div class="steps">' + (n ? btn('wb:' + (n === 1 ? 'lang' : n === 2 && offers(T()).length ? 'sect' : 'path'), 'tb flip', IC.back, t('back')) : '') + (offers(T()).length ? [0, 1, 1.5, 2] : [0, 1, 2]).map(i => '<u' + (i === n ? ' class="on"' : '') + '></u>').join('') + (n ? ear() : '') + '</div>';

/* ---------- the date, as each faith writes it ---------- */
interface Own { big: string; small: string }
const paksha = (i: number) => (i < 15 ? t('shuk') : t('kris'));
function own(x: string, noon: number): Own {
  const g = date(noon, { day: 'numeric', month: 'long' });
  if (x === 'islam') { const h = cal.hijri(noon); return { big: num(h.d) + ' ' + nameOf(cal.hijriName(h)), small: num(h.y, true) + ' ' + t('ah') }; }
  if (x === 'sikh') { const h = cal.nanak(noon); return { big: num(h.d) + ' ' + nameOf(cal.nanakName(h)), small: t('nank') + ' ' + num(h.y, true) }; }
  if (x === 'christian') return { big: g, small: nameOf(three(SEASON[cal.season(noon)])) };
  if (x === 'other' || x === 'buddhist') return { big: g, small: num(new Date(noon).getFullYear(), true) };
  const p = cal.pan(noon), i = p.tithi[0].i, m = nameOf(cal.monthName(p, lang())), l = lang();
  const so = x === 'hindu' ? cal.region(l, noon) : null, yr = so ? num(so.d) + ' ' + so.n + (so.y ? ' ' + num(so.y, true) : '') : x === 'jain' ? t('vns') + ' ' + num(p.vsg + 470, true) : x === 'buddhist' ? '' : 'mr te kn'.indexOf(l) >= 0 ? t('shaka') + ' ' + num(p.saka, true) : t('vik') + ' ' + num(l === 'gu' ? p.vsg : p.vs, true);
  return { big: nameOf(cal.tithiName(i)), small: (p.adhik ? t('adh') + ' ' : '') + m + (i % 15 === 14 ? '' : ' ' + paksha(i)) + (yr ? ' · ' + yr : '') };
}
const topDate = (ms: number) => date(ms, T() === 'christian' || T() === 'other' || T() === 'buddhist' ? { weekday: 'long' } : { weekday: 'long', day: 'numeric', month: 'long' });
const lunarish = (x: string) => x !== 'christian' && x !== 'sikh' && x !== 'other';

/* ---------- several people on one phone ---------- */
const FACES: [string, string][] = [['deity', '#b3261e'], ['star', '#25396f'], ['f4', '#1b6b4a'], ['f1', '#a55208'], ['bird', '#1f6a6a'], ['bloom', '#9c2c6b'], ['f7', '#8f3b1b'], ['mala', '#5b3a8c'], ['f5', '#a3264f'], ['f2', '#33427a'], ['f0', '#7a5a00'], ['home', '#4f5a2a']];
let ask = false, PE: { x: st.Person | null; nm: string; s: number; im: string } | null = null;
const faceOf = (x: { s: number }, im: string) => { const q1 = FACES[x.s % FACES.length]; return im ? '<span class="pf" style="background-image:url(' + im + ')"></span>' : '<span class="pf" style="background-color:' + q1[1] + '">' + IC[q1[0]] + '</span>'; };
const called = (x: st.Person) => x.nm || f('pers', num(st.U.l.indexOf(x) + 1));
function vPeople(): string {
  return (ask ? '<div class="hero sml"><span class="lg">' + logo() + '</span></div>' : top(t('people'))) + '<h1 class="ask">' + t('whop') + '</h1><div class="grid g2 ppl">' +
    st.U.l.map(x => '<div' + (x.id === st.U.cur && !ask ? ' class="on"' : '') + '>' + btn('as:' + x.id, 'pp', faceOf(x, st.face(x)) + '<b>' + esc(called(x)) + '</b>') + (ask ? '' : btn('pedit:' + x.id, 'px', IC.edit, t('edit') + ' ' + called(x))) + '</div>').join('') +
    (st.U.l.length < 8 ? '<div>' + btn('pnew', 'pp', '<span class="pf add">' + IC.plus + '</span><b>' + t('addp') + '</b>') + '</div>' : '') + '</div>';
}
function vPerson(): string {
  const q1 = PE!; return top(q1.x ? esc(called(q1.x)) : t('addp'), q1.x && st.U.l.length > 1 ? btn('pdel', 'tb', IC.bin, t('del')) : '') + '<div class="pbig">' + faceOf(q1, q1.im) + '</div><label class="fld">' + t('name') + '<input id="pn" maxlength="24" autocomplete="off" value="' + esc(q1.nm) + '"></label><div class="faces0">' +
    FACES.map((_, i) => btn('pface:' + i, 'pfb' + (!q1.im && i === q1.s ? ' on' : ''), faceOf({ s: i }, ''), '' + (i + 1))).join('') + '</div>' + btn('pphoto', 'wide', IC.photo + ' ' + t('photo')) + '<input id="ffile" type="file" accept="image/*" hidden><div class="foot">' + btn('psave', 'go', IC.check + ' ' + t('save')) + '</div>';
}
const keepName = () => { const e = $('pn') as HTMLInputElement; if (e && PE) PE.nm = e.value.trim(); };
/** Another person's malas, language and faith, from here on. */
function fresh(): void { chooseNight(st.S.th || 0); shownFor = gkey = lastM = who = q = group = ''; E = null; isNew = adding = first = ask = false; PE = null; if (st.S.lang) setLang(st.S.lang, st.S.dig); st.S.amb = ''; snd.setAmbient(''); }

/* ---------- today ---------- */
/** The sky as it is outside now: its colour, and the Sun or Moon where it stands. */
function skyCard(): string {
  const now = Date.now(), noon = noonNow(), o = own(T(), noon), s = sky.sunAt(now, cal.city())[0], mode = s < -8 ? 'night' : s < 8 ? (now < noon ? 'dawn' : 'dusk') : 'noon', night = mode === 'night';
  const fs = cal.fests(T(), noon), nx = fs[0] ? null : cal.ahead(T(), noon, 1, 2)[0], plain = date(now, { weekday: 'long', day: 'numeric', month: 'long' });
  const second = fs[0] ? '<b class="fe">' + esc(nameOf(fs[0])) + '</b>' : '', low = [o.big !== date(noon, { day: 'numeric', month: 'long' }) ? o.big : '', T() === 'christian' || lunarish(T()) || T() === 'sikh' ? o.small.split(' · ')[0] : ''].filter(x => !!x).join(' · ');
  return btn('go:cal', 'sky', '<span class="orb ' + mode + '">' + (night ? moonDisc(sky.elong(now), 36) : '') + '</span><span class="when">' + (second || '<b>' + esc(plain) + '</b>') + '<small>' + (second ? esc(date(now, { weekday: 'short', day: 'numeric', month: 'short' })) + ' · ' : '') + esc(low || (nx ? nameOf(nx.f) + ' · ' + (nx.in === 1 ? t('tom') : f('ind', num(nx.in))) : o.small)) + '</small></span>', t('cal') + ': ' + plain);
}
/** The picture that stands inside the beads, for a round frame. */
function inner(p: Practice): string {
  const a = slides(p), x = a[slideAt(p, a)], e = x.e, sq = (f0: number[], E0?: number) => { const z = put(f0, 1, 1, E0); return 'background-size:' + pct(z[0]) + ' auto;background-position:' + (1 - z[0] < -.001 ? pct(z[1] / (1 - z[0])) : '50%') + ' ' + pct(z[2] / (1 - z[0] * 4 / 3)); };
  if (x.y) return '<span class="god yn" style="background-image:url(' + x.u + '),radial-gradient(circle at 50% 42%,#7a2f1c,#4a130d 62%,#2c0907)"></span>';
  if (x.pl !== undefined) return '<span class="god" style="background-image:url(' + x.u + ');' + sq([x.px || .5, x.pl], .5) + '"></span>';
  if (x.own) return '<span class="god" style="background-image:url(' + x.u + ');' + sq([.5, .4]) + '"></span>';
  if (e.art) return '<span class="god" style="background-image:url(' + x.u + '),url(deity/s/' + (e.p || e.i) + '.webp),' + blur(e) + ';' + sq(e.art) + '"></span>';
  return '<span class="god nm">' + arch(e.i) + '</span>';
}
/** So many malas of today's share, as beads: nobody has to read a number. */
const dots = (m: number, of: number) => of > 1 && of < 12 ? '<span class="dots" aria-hidden="true">' + Array.apply(null, Array(of)).map((_: any, i: number) => '<i' + (i < m ? ' class="on"' : '') + '></i>').join('') + '</span>' : '';
/**
 * The mala itself stands on the first page, with the deity inside and as many beads lit as are told. Touching any of it goes on counting.
 * The place of the picture is worked out from the same numbers as the ring in mala.ts (flat), so nothing moves when the ring is drawn.
 */
function altar(p: Practice): string {
  const s = share(p), v = pl.plan(p, st.LOG, today()), over = s[1] && s[0] >= s[1], left = Math.max(1, (s[1] || 1) * p.n - s[0] * p.n - p.p), one = Math.min(Math.PI * .9 / (p.n + 2), .058), d = 2 * (.45 - one / 2 - one * .55), y = .45 + one * .7 - d / 2, verb = p.p || s[0] ? t('cont') : t('begin');
  return '<div class="altar">' + btn('japa:' + p.id, 'face0', '<span class="ringb"><span class="halo" style="top:' + pct((.45 + one * .7 - .66) / 1.08) + '">' + ORN[T()] + '</span><span class="god0" style="width:' + pct(d) + ';height:' + pct(d / 1.08) + ';left:' + pct(.5 - d / 2) + ';top:' + pct(y / 1.08) + '">' + inner(p) + '</span><canvas id="ring"></canvas></span>', verb + ': ' + pname(p)) +
    '<div class="say"><h2>' + esc(pname(p)) + '</h2><p class="mt' + (/[\u0600-\u06ff]/.test(p.t) ? ' ar' : '') + '">' + esc(clip(script((phases(p) || [{ t: p.t, n: 0 }])[0].t), 44)) + '</p>' + dots(s[0], s[1]) +
    '<p class="tal" role="img" aria-label="' + num(s[0]) + (s[1] ? ' / ' + num(s[1]) : '') + ' ' + t('mala') + ', ' + p.p + ' / ' + p.n + '"><span><b>' + num(s[0]) + '</b>' + (s[1] ? '<i>/' + num(s[1]) + '</i>' : '') + ' ' + t('mala') + '</span><span><b>' + num(p.p) + '</b><i>/' + num(p.n) + '</i> ' + unitOf() + '</span><span>' + (v && !v.left ? t('vdone') : over ? '<i class="ok">' + IC.check + '</i> ' + t('done') : (v && v.of ? f('dayof', num(v.day), num(v.of)) + ' · ' : '') + mins(pl.pace(p) * left)) + '</span></p></div>' +
    btn('japa:' + p.id, 'go', IC.play + '<span>' + verb + '</span>', verb + ': ' + pname(p) + ' ' + p.p + ' / ' + p.n) + btn('edit:' + p.id, 'tb pen', IC.edit, t('edit')) + '</div>';
}
/** The ring is drawn by the same hand as the mala one counts on. */
let ringOf0 = '';
function ring(): void {
  const c = $('ring') as HTMLCanvasElement, p = st.cur() && mine(st.cur()!) ? st.cur()! : shelf()[0]; if (!c || !p) return; const m = createMala(c), R = tr(p), key = p.id + p.p;
  m.set({ n: p.n, ml: p.ml, thread: bead(p.ml).th, end: R.i === 'islam' ? 'imam' : R.i === 'christian' ? 'cross' : 'meru', ground: here().bg, flat: 1 }); m.resize(); m.fill(p.p, key !== ringOf0 && !still()); ringOf0 = key;
}
/** On the first page (`p` given) the tiles speak of the mala in hand: the colour of the day and which way to sit. The deity of the day stands in `specials` there. */
function good(noon: number, p?: Practice): string {
  const g = guide(T(), noon, chosen(T())), o: string[] = [];
  if (g.color && COLOR[g.color]) o.push('<div class="gd"><i class="sw0" style="background-color:' + COLOR[g.color][0] + '"></i><span><small>' + t('col') + '</small><b>' + esc(nameOf(COLOR[g.color][1])) + '</b></span></div>');
  if (!p && g.who && ent(g.who).i) o.push(btn('deity:' + g.who, 'gd', arch(g.who) + '<span><small>' + t('dayd') + '</small><b>' + esc(nameOf(ent(g.who))) + '</b></span>'));
  if (T() === 'christian') o.push(btn('deity:holy-rosary', 'gd', '<i class="sw0 ic0">' + IC.mala + '</i><span><small>' + t('x_christian') + '</small><b>' + esc(nameOf(three(MYST[new Date(noon).getDay()]))) + '</b></span>'));
  const fc = aim(p); if (fc) o.push(btn('compass', 'gd', '<i class="sw0 ic0"><span style="-webkit-transform:rotate(' + fc.deg + 'deg);transform:rotate(' + fc.deg + 'deg)">' + IC.arrow + '</span></i><span><small>' + t('face') + '</small><b>' + esc(fc.nm) + '</b></span>'));
  return o.length ? '<div class="goods">' + o.join('') + '</div>' : '';
}
function words(noon: number): string {
  const g = guide(T(), noon, chosen(T())), line = (k: string, a: string[]) => a.length ? '<p class="gw ' + k + '"><b>' + t(k) + '</b> ' + a.map(x => '<span>' + t(x) + '</span>').join('') + '</p>' : '';
  return g.do.length + g.no.length ? '<div class="card pad gws">' + line('do', g.do) + line('avoid', g.no) + (g.care ? '<small class="care">' + t('care') + '</small>' : '') + '</div>' : '';
}
const wname = (i: number, w1: string) => date(new Date(2023, 0, 1 + i, 12).getTime(), { weekday: w1 });
const wdays = (m: number) => [0, 1, 2, 3, 4, 5, 6].filter(i => m & 1 << i).map(i => wname(i, 'short')).join(' · ');
/** One occasion: whose it is, and straight to that mala. The deity the person already prays to comes first. */
function occasion(z: Special, cls: string, head: string, tail?: string): string {
  const l = shelf(), d = z.d.slice().sort((a, b) => (l.some(p => p.d.indexOf(b) >= 0) ? 1 : 0) - (l.some(p => p.d.indexOf(a) >= 0) ? 1 : 0))[0] || '', nm = z.nm ? nameOf(z.nm) : d ? nameOf(ent(d)) : '', sub = z.nm ? (d ? nameOf(ent(d)) : '') : date(Date.now(), { weekday: 'long' });
  return btn(d ? 'sp:' + d : 'go:cal', cls, (d ? arch(d, '', cls === 'sp1' && sharp) : '<span class="lamp">' + (T() === 'hindu' || T() === 'jain' ? IC.f7 : IC.star) + '</span>') + '<span>' + (head ? '<small>' + head + '</small>' : '') + '<b>' + esc(nm) + '</b><small>' + esc(tail || (sub === nm ? '' : sub)) + '</small></span>');
}
/**
 * The person's own deities come first: their day today, else the next day of the one in hand. Then what the own tradition keeps today.
 * What other traditions keep stands below it in another dress. Both can be put away.
 */
function specials(noon: number, p: Practice | undefined): string {
  const x = special(T(), noon), S = st.S, my: string[] = []; shelf().forEach(q1 => q1.d.forEach(d => { if (d && my.indexOf(d) < 0) my.push(d); })); let h = '';
  const is = (z: Special) => z.d.some(d => my.indexOf(d) >= 0), o = x.own.concat(x.other.filter(is)), a0 = o.filter(is).concat(o.filter(z => !is(z))), other = x.other.filter(z => !is(z));
  if (!S.h1) {
    const a: [Special, string, string][] = a0.slice(0, 3).map((z, i) => [z, i ? '' : t('spec'), ''] as [Special, string, string]), ids = p ? p.d : [], nx = ids[0] && !a0.some(z => z.d.some(d => ids.indexOf(d) >= 0)) ? coming(T(), noon, ids) : null;
    if (nx) { const z = nx.s, when = nx.in === 1 ? t('tom') : f('ind', num(nx.in)), who1 = nameOf(ent(ids[0])), day = z.nm ? nameOf(z.nm) : date(noon + nx.in * sky.DAY, { weekday: 'long' }); a.splice(o.filter(is).length, 0, [{ nm: three([day, day, day]), d: [ids[0]], big: 1 }, '', who1 + ' · ' + when]); }
    if (a.length) h += '<div class="card spc">' + a.map((z, i) => occasion(z[0], i ? 'sp2' : 'sp1', z[1], z[2])).join('') + btn('hide:1', 'hx', IC.cross, t('del') + ' ' + t('spec')) + '</div>';
  }
  if (!S.h2 && other.length) h += '<div class="spo">' + occasion(other[0], 'sp2', t('spec2')) + btn('hide:2', 'hx', IC.cross, t('del') + ' ' + t('spec2')) + '</div>';
  return h;
}
function row(p: Practice): string {
  const s = share(p), v = pl.plan(p, st.LOG, today()), d = due(p), x = v ? v.done / p.v : s[1] ? (s[0] + p.p / p.n) / s[1] : p.p / p.n, full1 = d && offered(p);
  return btn('japa:' + p.id, 'kin' + (d ? '' : ' off'), '<span class="pie">' + arcOf(d ? Math.min(1, x) : 0) + '<span class="god0">' + inner(p) + '</span>' + (full1 ? '<i class="ck on">' + IC.check + '</i>' : '') + '</span><b>' + esc(pname(p)) + '</b><small>' + (!d ? wdays(p.wd!) : v ? pct0(x) : num(s[0]) + (s[1] ? '/' + num(s[1]) : '') + ' ' + t('mala')) + '</small>', pname(p));
}
const pct0 = (x: number) => '<span dir="ltr">' + num(Math.floor(Math.min(1, x) * 100)) + '%</span>';
/** How far, as an arc around the picture. */
const arcOf = (x: number) => '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47"/>' + (x > 0 ? '<circle class="d" cx="50" cy="50" r="47" stroke-dasharray="' + (x * 295.3).toFixed(1) + ' 300" transform="rotate(-90 50 50)"/>' : '') + '</svg>';
function vToday(): string {
  const all = shelf(), c = st.cur(), p = c && mine(c) ? c : all[0], noon = noonNow(), rest = all.filter(x => x !== p).sort((x, y) => (due(y) ? 1 : 0) - (due(x) ? 1 : 0) || (x.id < y.id ? -1 : 1)); let list = '';
  const F = st.S.fs.filter(x => rest.some(y => y.f === x.id)); rest.filter(x => !F.some(y => y.id === x.f)).forEach(x => { list += row(x); });
  const plus = '<button class="kin add" data-a="go:explore"><span class="pie"><span class="god0">' + IC.plus + '</span></span><b>' + t('newm') + '</b></button>', line = (h: string) => '<div class="sc kins">' + h + '</div>';
  let sets = ''; F.forEach(x => { sets += '<h3 class="fo">' + IC['f' + x.ic] + ' ' + esc(x.nm) + '</h3>' + line(rest.filter(y => y.f === x.id).map(row).join('')); });
  const F0 = faiths(), sp = specials(noon, p) + good(noon, p), who1 = st.U.l.length > 1 || st.me().im;
  // the day above everything, small; then whom you sit with; on a wide screen the second half stands beside it
  return '<div class="bar0">' + skyCard() + (F0.length > 3 ? btn('faiths', 'tb', MARK[T()], t('path0')) : F0.length > 1 ? '<span class="fs">' + F0.map(x => btn('swf:' + x, x === T() ? 'on' : '', MARK[x], nameOf(trad(x)))).join('') + '</span>' : '') + ear() + btn('go:set', 'tb', who1 ? faceOf(st.me(), st.face(st.me())) : IC.gear, t('settings')) + '</div><div class="two"><div class="a">' + (p ? altar(p) : '') + '</div><div class="b">' +
    (rest.length ? '<h2 class="hd">' + t('shelf') + '</h2>' + line(list + plus) : btn('go:explore', 'wide', IC.plus + ' ' + t('newm'))) + sets + (sp ? '<h2 class="hd">' + t('today') + '</h2>' + sp : '') + spk() + '</div></div>';
}

/* ---------- deities ---------- */
function vExplore(): string {
  const w = cal.week(T(), new Date().getDay()), all = ENT.filter(e => e.T === T()), gs: string[] = []; all.forEach(e => { if (e.g && e.g !== 'main' && gs.indexOf(e.g) < 0 && all.filter(x => x.g === e.g).length > 2) gs.push(e.g); });
  return top(t('x_' + T()) + (adding ? ' +' : ''), '', !adding) + '<label class="find">' + IC.search + '<input id="q" type="search" autocomplete="off" placeholder="' + t('search') + '" value="' + esc(q) + '">' + mic() + '</label>' +
    (gs.length > 1 && t('g_' + gs[0]) !== 'g_' + gs[0] ? '<div class="sc">' + btn('group:', 'chip' + (group ? '' : ' on'), t('all')) + gs.filter(g => t('g_' + g) !== 'g_' + g).map(g => btn('group:' + g, 'chip' + (g === group ? ' on' : ''), t('g_' + g))).join('') + '</div>' : '') + '<div id="res">' + results(w ? w.d : []) + '</div>';
}
function results(day: string[]): string {
  const s = q.trim(), all = ENT.filter(e => e.T === T());
  if (s) {
    const M = find.mantras(s, T(), 12), D = find.deities(s, T()); return (D.length || !M.length ? '<div class="grid g3">' + D.slice(0, 60).map(x => tile(x.e, '')).join('') + ownTile() + '</div>' : '') + (D.length || M.length ? '' : '<p class="note">' + t('none') + '</p>') + (M.length && !adding ? '<h2 class="hd">' + (T() === 'hindu' || T() === 'jain' || T() === 'buddhist' ? t('mantra') : t('x_' + T())) + '</h2><div class="ms">' + M.map(x => mline(x.e, x.i, 'mq:' + x.e.i + ':' + x.i, true)).join('') + '</div>' : '');
  }
  if (group) return '<div class="grid g3">' + all.filter(e => e.g === group || (group === 'avatar' && (e.i === 'rama' || e.i === 'krishna'))).map(e => tile(e, '')).join('') + '</div>';
  const P = path(T());
  if (P && P.i !== 'all') {                                       // the own tradition first, everybody else below
    const rest = all.filter(e => !inside(P, e.i)).sort((x, y) => x.k - y.k); return '<h2 class="hd sgn">' + signs(P.i) + ' ' + esc(nameOf(P)) + '</h2><div class="grid g3">' + P.m.map(i => tile(ent(i), '')).join('') + '</div><div class="grid g4">' + P.o.map(i => tile(ent(i), 'sm')).join('') + ownTile() + '</div>' + (rest.length ? '<h2 class="hd">' + t(T() === 'hindu' ? 'othd' : 'more') + '</h2><div class="grid g4">' + rest.map(e => tile(e, 'sm')).join('') + '</div>' : '');
  }
  const r = (k: number) => all.filter(e => e.k === k), d = day.filter(x => ent(x).art).slice(0, 1);
  return (d[0] && !adding ? btn('deity:' + d[0], 'today1', arch(d[0], '', sharp) + '<span><small>' + t('dayd') + ' · ' + date(Date.now(), { weekday: 'long' }) + '</small><b>' + esc(nameOf(ent(d[0]))) + '</b></span>') : '') +
    '<div class="grid g3">' + r(1).map(e => tile(e, '')).join('') + '</div><div class="grid g4">' + r(2).map(e => tile(e, 'sm')).join('') + r(3).map(e => tile(e, 'sm')).join('') + ownTile() + '</div>';
}
/** The mouth that speaks: a picture known without reading, and the word beside it. Hidden where the phone cannot listen. */
const spk = () => nat.hears() ? btn('hear', 'wide spk', IC.speak + ' ' + t('speak')) : '';
const mic = () => nat.hears() ? btn('hear', 'tb', IC.speak, t('speak')) : '';
/** Name mantras first, then those for japa, the mool mantra, the gayatri, verses, and the rest. The places in the data never change: a mala remembers them. */
const inOrder = (e: Entity): number[] => { const k = (i: number) => (e.m[i][5] || 6) * 100 + i; return e.m.map((_, i) => i).sort((a, b) => k(a) - k(b)); };
const KIND = ['', 'k_nama', 'k_jap', 'k_mool', 'k_gayatri', 'k_stuti'];
const guruNote = () => '<small class="gu">' + IC.person + '<span>' + t('gurun') + '</span></small>';
/** One mantra in a list: the text, how to read it, whose it is, and how long a mala of it takes. */
function mline(e: Entity, i: number, act: string, whose: boolean, on?: boolean, good1?: boolean): string {
  const m = e.m[i], ph = m[4], n = m[2] || 108, sec = pl.pace({ t: m[0] } as Practice) * n;
  const say1 = (ph ? [ph[0].t] : [m[0]]).some(x => rc.can(x)) || on; return '<div class="mw' + (say1 ? ' sp' : '') + '">' + btn(act, 'm' + (on ? ' on' : '') + (/[\u0600-\u06ff]/.test(m[0]) ? ' ar' : ''), (good1 ? '<em>' + t('reco') + '</em>' : '') + (find.titled(m[0]) ? '<em class="kd">' + esc(nameOf(find.titled(m[0]))) + '</em>' : m[5] ? '<em class="kd">' + t(KIND[m[5]]) + '</em>' : '') + (ph ? ph.filter((x, j, a) => !a.slice(0, j).some(y => y.t === x.t)).map(x => esc(clip(script(x.t), 34)) + ' <i>' + num(ph.reduce((s, y) => s + (y.t === x.t ? y.n : 0), 0)) + '</i>').join('<br>') : esc(whose ? clip(script(m[0]), 120) : script(m[0]))) +
    (lang() === 'en' || !/[\u0900-\u097f]/.test(m[0]) ? '<small dir="ltr">' + esc(whose ? clip(m[1] || '', 90) : m[1] || '') + '</small>' : '') + '<small>' + (whose ? esc(nameOf(e)) + ' · ' : '') + (ph ? '' : num(n) + ' · ' + mins(sec)) + '</small>' + (m[6] ? guruNote() : '')) + (say1 ? btn('lis:' + e.i + ':' + i, 'lsb', IC.sound, t('listen')) : '') + '</div>';
}
/** Every mantra of the faith, the deity's own first. Opened from the mala that is being made. */
let mq = '';
function vMants(): string { return top(t('mantra')) + '<label class="find">' + IC.search + '<input id="mq" type="search" autocomplete="off" placeholder="' + t('search') + '" value="' + esc(mq) + '">' + mic() + '</label>' + '<div id="mres" class="ms">' + mlist() + '</div>'; }
function mlist(): string {
  const e0 = ent(E!.d[0]), ok = (e: Entity, i: number) => !e.m[i][4] || e === e0; if (mq.trim()) { const M = find.mantras(mq, T(), 60).filter(x => ok(x.e, x.i)); return M.map(x => mline(x.e, x.i, 'mp:' + x.e.i + ':' + x.i, true)).join('') || '<p class="note">' + t('none') + '</p>'; }
  const seen: { [t: string]: 1 } = {}; let h = ''; [e0].concat(ENT.filter(e => e.T === T() && e !== e0 && e.k < 3).sort((a, b) => a.k - b.k)).forEach(e => inOrder(e).forEach(i => { const m = e.m[i]; if (m[0] && !seen[m[0]] && ok(e, i)) { seen[m[0]] = 1; h += mline(e, i, 'mp:' + e.i + ':' + i, true); } })); return h;
}
const ownTile = () => adding ? '' : btn('deity:', 'tile sm', '<span class="arch add">' + IC.photo + '</span><span>' + t('own') + '</span>');

/* ---------- one mala: whose, which mantra, which beads, how much ---------- */
function draft(id: string): Practice {
  const e = ent(id), R = trad(id ? e.T : T()), mn = e.m.filter(x => x[3] === lang())[0], m = (e.T !== 'hindu' && mn) || e.m.filter(x => !x[6])[0] || e.m[0] || ['', '', R.n] as any, ph = m[4];
  const n = ph ? m[2] : R.ns.indexOf(m[2]) >= 0 || m[2] >= 27 ? m[2] : R.n;
  return { id: st.newId(), d: [id], t: m[0], la: m[1], ph: ph ? e.m.indexOf(m as any) + 1 : 0, ml: e.b[0] || R.b, n, f: '', g: 1, v: 0, p: 0, r: 0, c: 0, u: Date.now() };
}
const VOWS: { [T: string]: number[] } = { islam: [], sikh: [11000, 51000, 125000], christian: [], jain: [11000, 51000, 125000, 900000], buddhist: [10000, 100000, 111111, 1000000] };
function vEdit(): string {
  const p = E!, e = ent(p.d[0]), R = tr(p), own1 = !e.m.some(m => m[0] === p.t) && !p.ph && !!p.t; if (ownFor !== p.id) { ownFor = p.id; ownT = ''; } if (own1) ownT = p.t; const sec = pl.pace(p) * p.n;
  const rec = (e.b.length ? e.b : [R.b]).slice(); if (rec.indexOf(p.ml) < 0 && !allBeads) rec.push(p.ml);
  const ids = allBeads ? rec.concat(BEADS.map(b => b.i).filter(b => rec.indexOf(b) < 0)) : rec, sizes = R.ns.slice(); if (sizes.indexOf(p.n) < 0) sizes.push(p.n); sizes.sort((a, b) => a - b);
  const vows = (VOWS[R.i] || [11000, 51000, 125000, 150000, 1000000, 10000000]).slice(); if (p.v && vows.indexOf(p.v) < 0) vows.push(p.v);
  const left = p.v ? Math.max(1, p.v - Math.max(0, p.c - (p.v0 || 0))) : 0, d = p.vd || 40, per = pl.perDay(left, p.n, d);
  let much = '';
  if (!p.v) much = '<div class="step">' + btn('g:-1', 'rd', IC.minus, '-1') + '<div><b>' + (p.g ? num(p.g) : '∞') + '</b><small>' + (p.g ? num(p.g * p.n) + ' · ' + mins(sec * p.g) : t('free')) + '</small></div>' + btn('g:1', 'rd', IC.plus, '+1') + '</div><div class="row mid">' + chips(R.i === 'islam' || R.i === 'christian' ? [1, 2, 3, 5, 10] : R.i === 'hindu' ? [1, 3, 5, 11, 16, 21] : [1, 3, 5, 10, 20], p.g, 'g0', n => num(n)) + btn('g0:0', 'chip' + (p.g ? '' : ' on'), t('free')) + '</div><h3 class="mid">' + t('wdq') + '</h3><div class="row mid wds">' + btn('wd:', 'chip' + (p.wd ? '' : ' on'), t('wde')) + '<span>' + [0, 1, 2, 3, 4, 5, 6].map(i => btn('wd:' + i, 'chip' + (p.wd && p.wd & 1 << i ? ' on' : ''), wname(i, 'narrow'), wname(i, 'long'))).join('') + '</span></div>';
  else much = '<div class="row mid">' + chips(vows, p.v, 'v', n => num(n)) + '<input class="chip" id="cv" type="number" inputmode="numeric" min="1" max="99999999" placeholder="…"></div>' +
    '<div class="step">' + btn('vd:-1', 'rd', IC.minus, '-') + '<div><b>' + num(d) + '</b><small>' + t('ndays') + '</small></div>' + btn('vd:1', 'rd', IC.plus, '+') + '</div><div class="row mid">' + chips([11, 21, 40, 90, 108, 365], d, 'vd0') + '</div>' +
    '<div class="sum"><b>' + f('perd', num(per)) + '</b><span>' + mins(sec * per) + ' · ' + f('until', date(new Date().setHours(12) + (d - 1) * sky.DAY, { day: 'numeric', month: 'long', year: 'numeric' })) + '</span>' + ladder(p.v, p.v - left) + '</div>';
  return top(esc(pname(p)), isNew ? '' : btn('del', 'tb', IC.bin, t('del'))) +
    '<div class="two"><div class="a"><div class="who">' + p.d.map((x, i) => btn(i ? 'drop:' + i : 'photo', '', arch(x, i ? '' : p.im, true) + (i ? '<em>' + IC.minus + '</em>' : ''), i ? nameOf(ent(x)) + ' −' : t('photo'))).join('') + '</div>' +
    '<h2 class="hd">' + (R.i === 'hindu' || R.i === 'jain' || R.i === 'buddhist' ? t('mantra') : term(R)) + '</h2><div class="ms">' + inOrder(e).map(i => { const m = e.m[i]; return m[0] ? mline(e, i, 'mantra:' + i, false, p.ph ? p.ph === i + 1 : !m[4] && m[0] === p.t, i === 0 && e.m.length > 1 && !m[6]) : ''; }).join('') +
    '<textarea id="own" class="m' + (own1 ? ' on' : '') + '" rows="' + (ownT ? 2 : 1) + '" maxlength="600" placeholder="' + t('own') + ' ✎">' + esc(ownT) + '</textarea></div>' + btn('mants', 'wide', IC.search + ' ' + t('mans')) + '</div><div class="b">' +
    '<h2 class="hd">' + t('mala') + '</h2><div class="show">' + beadImg(p.ml, 'xl') + '<b>' + esc(nameOf(bead(p.ml))) + '</b></div><div class="sc beads">' + ids.map(b => btn('ml:' + b, 'bd' + (b === p.ml ? ' on' : ''), beadImg(b) + esc(nameOf(bead(b))))).join('') + (allBeads ? '' : btn('allb', 'bd', '<span class="bead more0">' + IC.plus + '</span>' + t('allb'))) + '</div>' +
    '<h2 class="hd">' + t('howm') + '</h2><div class="card pad">' + '<div class="seg">' + btn('mode:0', p.v ? '' : 'on', t('aday')) + btn('mode:1', p.v ? 'on' : '', t('vow')) + '</div>' + much + '</div>' +
    (extra ? '<div class="card pad">' + (p.ph ? '' : '<h3>' + t('beads') + '</h3><div class="row">' + chips(sizes, p.n, 'n') + '<input class="chip" id="cn" type="number" inputmode="numeric" min="1" max="1008" placeholder="…"></div>') +
      '<label class="fld">' + t('name') + '<input id="nm" maxlength="40" value="' + esc(p.nm || '') + '" placeholder="' + esc(pname(p)) + '"></label><h3>' + t('photo') + '</h3><div class="row">' + btn('photo', 'chip', IC.photo + ' ' + t('photo')) + (p.im ? btn('nophoto', 'chip', IC.bin, t('del')) : '') + (p.d[0] && p.d.length < 4 ? btn('adddeity', 'chip', IC.plus + ' ' + t('x_' + T())) : '') + '</div>' +
      '<h3>' + t('folder') + '</h3><div class="row">' + btn('f:', 'chip' + (p.f ? '' : ' on'), '–') + st.S.fs.map(x => btn('f:' + x.id, 'chip' + (x.id === p.f ? ' on' : ''), IC['f' + x.ic] + ' ' + esc(x.nm), t('folder') + ' ' + x.nm)).join('') + btn('newf', 'chip', IC.plus, t('folder') + ' +') + (p.f ? btn('delf', 'chip', IC.bin, t('del')) : '') + '</div></div>' : btn('extra', 'wide', IC.edit + ' ' + t('more'))) + '</div></div>' +
    '<div class="foot">' + btn('save', 'go', isNew ? IC.mala + ' ' + t('begin') : t('save')) + '</div><input id="file" type="file" accept="image/*" hidden>';
}
/** The way to a large number, as stepping stones. */
function ladder(v: number, done: number): string {
  const a = pl.ladder(v); let i = 0; while (i < a.length && done >= a[i]) i++; const b = Math.max(0, Math.min(i - 1, a.length - 5)), w = a.slice(b, b + 4).concat(a.slice(-1));          // five at a time: the last one passed, the next ones, and the end
  return '<div class="lad">' + (a.length < 6 ? a : w).map(x => '<span class="' + (done >= x ? 'on' : x === a[i] ? 'now' : '') + '"><u></u>' + num(x) + '</span>').join('') + '</div>';
}

/* ---------- calendar ---------- */
function vCal(): string {
  const x = T(), a = new Date(cmon), y = a.getFullYear(), m = a.getMonth(), n = new Date(y, m + 1, 0).getDate(), off = new Date(y, m, 1).getDay(), now = noonNow(); let g = '';
  for (let i = 0; i < 7; i++) g += '<i>' + date(new Date(2023, 0, 1 + i, 12).getTime(), { weekday: 'narrow' }) + '</i>';
  for (let i = 0; i < off; i++) g += '<span></span>';
  const span: string[] = [];
  for (let i = 1; i <= n; i++) {
    const d = sky.noonOf(y, m, i), f1 = cal.fests(x, d)[0], big = f1 && f1.big > 1; let sub = '';
    if (x === 'islam') { const h = cal.hijri(d), k = nameOf(cal.hijriName(h)); sub = num(h.d); if (span.indexOf(k) < 0) span.push(k); }
    else if (x === 'sikh') { const h = cal.nanak(d), k = nameOf(cal.nanakName(h)); sub = num(h.d); if (span.indexOf(k) < 0) span.push(k); }
    else if (lunarish(x)) { const p = cal.pan(d), k = (p.adhik ? t('adh') + ' ' : '') + nameOf(cal.monthName(p, lang())), ti = p.tithi[0].i; sub = ti === 14 || ti === 29 ? moonDisc(ti === 14 ? 180 : 0, 15) : x === 'buddhist' ? '' : num(ti % 15 + 1); if (x !== 'buddhist' && span.indexOf(k) < 0) span.push(k); }
    else if (x === 'christian') sub = '<u style="background:' + COLOR[SEASON[cal.season(d)][3]][0] + '"></u>';
    g += btn('cday:' + d, 'day' + (d === csel ? ' sel' : '') + (d === now ? ' now' : '') + (big ? ' f' + f1.big : f1 ? ' f1' : ''), '<b>' + num(i) + '</b><small>' + sub + '</small>', date(d, { day: 'numeric', month: 'long' }) + (f1 ? ' ' + nameOf(f1) : ''));
  }
  const up = soon(x, now, 5);
  return top(t('cal'), btn('city', 'tb cityb', IC.pin + ' ' + esc(cal.city().i ? nameOf(cal.city()) : ''), t('city')), true) + '<div class="two"><div class="a"><div class="card cal0"><div class="mon">' + btn('cmon:-1', 'tb flip', IC.prev, '-') + '<div><b>' + date(cmon, { month: 'long', year: 'numeric' }) + '</b><small>' + esc(span.join(' – ')) + '</small></div>' + btn('cmon:1', 'tb flip', IC.next, '+') + '</div><div class="cal">' + g + '</div></div></div><div class="b">' + dayCard(csel) + (up.length ? '<h2 class="hd">' + t('soon') + '</h2><div class="card">' + up.map(u => btn('cday:' + u.noon, 'li up', '<span class="dt"><b>' + num(new Date(u.noon).getDate()) + '</b><small>' + date(u.noon, { month: 'short' }) + '</small></span><span>' + esc(nameOf(u.f)) + '</span><small>' + (u.in === 1 ? t('tom') : f('ind', num(u.in))) + '</small>')).join('') + '</div>' : '') +
    (x === 'islam' ? '<div class="card pad"><h3>' + t('mdate') + '</h3><div class="seg">' + [-2, -1, 0, 1, 2].map(k => btn('hij:' + k, st.S.hij === k ? 'on' : '', (k > 0 ? '+' : k < 0 ? '−' : '') + num(Math.abs(k)))).join('') + '</div></div>' : '') + (x === 'other' ? '' : '<p class="note">' + (x === 'islam' ? t('moonv') + ' · ' : '') + t('est') + '</p>') + '</div></div>';
}
function dayCard(noon: number): string {
  const x = T(), o = own(x, noon), fs = cal.fests(x, noon), p = cal.pan(noon), ph = sky.elong(p.set), R = (l: string, v: string) => '<div class="kv"><span>' + l + '</span><b>' + v + '</b></div>', span = (a: [number, number]) => clock(a[0]) + ' – ' + clock(a[1]);
  const parts = (a: sky.Part[], nm: (i: number) => string) => a.filter((q1, i) => i === 0 || q1.end - (a[i - 1].end) > 0 && a[i - 1].end < p.next).map(q1 => esc(nm(q1.i)) + (q1.end < p.next ? ' <small>' + f('until', clock(q1.end, noon)) + '</small>' : '')).join('<br>');
  let h = '<div class="card pad dayc"><div class="dh"><div><small>' + topDate(noon) + '</small><h2>' + esc(o.big) + '</h2><p>' + esc(o.small) + '</p></div>' + (x === 'christian' || x === 'other' ? '' : moonDisc(ph, 74)) + '</div>' +
    fs.slice(0, 4).map(k => btn(k.d && ent(k.d).i ? 'deity:' + k.d : 'nop', 'fst b' + k.big, (k.d && ent(k.d).art ? arch(k.d) : '<span class="lamp">' + (x === 'hindu' || x === 'jain' ? IC.f7 : IC.star) + '</span>') + '<b>' + esc(nameOf(k)) + '</b>')).join('') + good(noon);
  h += '<div class="sun3">' + [['rise', p.rise, 'sunr'], ['set', p.set, 'suns']].map(k => '<div>' + IC[k[0]] + '<b>' + clock(k[1] as number) + '</b><small>' + t(k[2] as string) + '</small></div>').join('') + (lunarish(x) ? (() => { const mr = sky.moonHorizon(p.rise, cal.city(), true); return mr ? '<div>' + IC.moon + '<b>' + clock(mr, noon) + '</b><small>' + t('moonr') + '</small></div>' : ''; })() : '') + '</div></div>' + words(noon);
  if (x === 'hindu' || x === 'jain') h += full ? '<div class="card pad"><h3>' + t('full') + '</h3>' + R(t('tithi'), parts(p.tithi, i => paksha(i) + ' ' + nameOf(cal.tithiName(i)))) + R(t('nak'), parts(p.nak, i => nameOf(NAK[i]))) + R(t('yoga'), parts(p.yoga, i => nameOf(YOGA[i]))) + R(t('kar'), parts(p.kar, i => nameOf(KAR[sky.karana(i)]))) +
    '<h3>' + t('gtime') + '</h3>' + R(t('brah'), span(sky.brahma(p))) + (p.day === 3 ? '' : R(t('abh'), span(sky.abhijit(p)))) + '<h3>' + t('btime') + '</h3>' + R(t('rahu'), span(sky.eighth(p, 0))) + R(t('yama'), span(sky.eighth(p, 1))) + R(t('guli'), span(sky.eighth(p, 2))) +
    '<h3>' + t('year') + '</h3>' + R(t('vik'), num(p.vs, true) + '') + R(t('shaka'), num(p.saka, true)) + '</div>' : btn('full', 'wide', IC.days + ' ' + t('full'));
  return h;
}

/* ---------- journey ---------- */
function vJourney(): string {
  const y = +mon.slice(0, 4), m = +mon.slice(4) - 1, td = today(), n = new Date(y, m + 1, 0).getDate(), off = new Date(y, m, 1).getDay();
  const ok = (id: string) => { const p = st.byId(id); return who ? !!p && p.d.indexOf(who) >= 0 : !p || !p.d[0] || ent(p.d[0]).T === T(); };
  const ds: string[] = []; st.P.forEach(p => { if ((p.c > 0 || !p.x) && (!p.d[0] || ent(p.d[0]).T === T())) p.d.forEach(d => { if (ds.indexOf(d) < 0) ds.push(d); }); });
  const key = (i: number) => mon + (i < 10 ? '0' : '') + i; let max = 1; for (let i = 1; i <= n; i++) max = Math.max(max, sum(st.LOG, key(i), key(i), ok).c);
  let g = ''; for (let i = 0; i < 7; i++) g += '<i>' + date(new Date(2023, 0, 1 + i, 12).getTime(), { weekday: 'narrow' }) + '</i>';
  for (let i = 0; i < off; i++) g += '<span></span>';
  const ml = (st.cur() || { ml: trad(T()).b }).ml;
  for (let i = 1; i <= n; i++) { const c = sum(st.LOG, key(i), key(i), ok).c, z = c ? .6 + .4 * Math.sqrt(c / max) : 0; g += btn('day:' + key(i), 'day jd' + (key(i) === sel ? ' sel' : '') + (key(i) === td ? ' now' : ''), (c ? '<em style="-webkit-transform:scale(' + z.toFixed(2) + ');transform:scale(' + z.toFixed(2) + ')">' + beadImg(ml) + '</em>' : '') + '<b' + (c ? ' class="lit"' : '') + '>' + num(i) + '</b>', num(i) + ': ' + num(c)); }
  const line = (l: string, x: { c: number; r: number }) => '<div><small>' + l + '</small><b>' + num(x.r) + '</b><em>' + t('mala') + '</em><small>' + num(x.c) + ' ' + unitOf() + '</small></div>', A = sum(st.LOG, '0', '99999999', ok), dd = st.LOG[sel] || {}; let rows = '';
  st.P.forEach(p => { const v = dd[p.id] || (!p.x && mine(p) && sel <= td ? [0, 0] : null); if (v && ok(p.id) && (v[0] || p.id === st.S.cur || sel === td)) rows += '<div class="li">' + arch(p.d[0], p.im) + '<span><b>' + esc(pname(p)) + '</b><br><small>' + malas(v[1]) + ' · ' + num(v[0]) + ' ' + unitOf() + '</small></span>' + (p.x ? '' : btn('addr:' + p.id, 'chip', '+' + num(p.n), '+1 ' + t('mala'))) + '</div>'; });
  const vows = st.P.filter(p => p.v && ok(p.id) && !p.x);
  return top(t('jour'), '', true) + '<div class="two"><div class="a">' + (A.c ? '<div class="card tot">' + line(t('today'), sum(st.LOG, td, td, ok)) + line(mon === td.slice(0, 6) ? t('month') : date(new Date(y, m, 1, 12).getTime(), { month: 'long' }), sum(st.LOG, mon + '00', mon + '99', ok)) + line(t('total'), A) + '</div>' : '<div class="card pad none"><div>' + [0, 1, 2, 3, 4, 5, 6].map(() => beadImg(ml)).join('') + '</div><p>' + t('empty') + '</p></div>') +
    vows.map(p => { const v = pl.plan(p, st.LOG, td)!; return '<div class="card pad vow">' + btn('japa:' + p.id, 'rw', arch(p.d[0], p.im) + '<span><small>' + t('vow') + (v.of ? ' · ' + f('dayof', num(v.day), num(v.of)) : '') + '</small><b>' + num(v.done) + ' <i>/ ' + num(p.v) + '</i></b>' + bar(v.done / p.v) + '<small>' + (v.left ? f('perd', num(v.malas)) + ' · ' + f('until', date(sky.noonOf(+v.end.slice(0, 4), +v.end.slice(4, 6) - 1, +v.end.slice(6)), { day: 'numeric', month: 'long' })) : t('vdone')) + '</small></span>') + ladder(p.v, v.done) + '</div>'; }).join('') +
    (ds.length > 1 ? '<div class="sc faces">' + btn('who:', 'face' + (who ? '' : ' on'), '<span class="arch add">' + IC.mala + '</span>', t('all')) + ds.map(d => btn('who:' + d, 'face' + (who === d ? ' on' : ''), arch(d), nameOf(ent(d)))).join('') + '</div>' : '') + '</div><div class="b">' +
    '<div class="card cal0"><div class="mon">' + btn('mon:-1', 'tb flip', IC.prev, '-') + '<div><b>' + date(new Date(y, m, 1, 12).getTime(), { month: 'long', year: 'numeric' }) + '</b></div>' + (mon < td.slice(0, 6) ? btn('mon:1', 'tb flip', IC.next, '+') : '<span class="tb"></span>') + '</div><div class="cal">' + g + '</div></div>' +
    (rows ? '<div class="card">' + rows + '</div>' : '') + '</div></div>';
}

/* ---------- settings ---------- */
function vSet(): string {
  const S = st.S, sw = (k: string, ic: string, l: string, on: any) => '<button class="set" role="switch" aria-checked="' + !!on + '" data-a="tog:' + k + '">' + IC[ic] + '<span>' + l + '</span><i class="sw' + (on ? ' on' : '') + '"></i></button>', go1 = (a: string, ic: string, l: string, v?: string) => btn(a, 'set', ic + '<span>' + l + '</span>' + (v ? '<b>' + v + '</b>' : ''));
  const native = nat.shell !== 'web', C = cal.city();
  const F0 = faiths(), pk = chosen(T());
  return top(t('settings')) + '<div class="two"><div class="a"><div class="card fam">' + st.U.l.map(x => '<div' + (x.id === st.me().id ? ' class="on"' : '') + '>' + btn(x.id === st.me().id ? 'pedit:' + x.id : 'as:' + x.id, 'pp', faceOf(x, st.face(x)) + '<b>' + esc(x.nm || (st.U.l.length > 1 ? called(x) : t('name') + ' ✎')) + '</b>', called(x)) + '</div>').join('') + (st.U.l.length < 8 ? '<div>' + btn('pnew', 'pp', '<span class="pf add">' + IC.plus + '</span><b>' + t('addp') + '</b>') + '</div>' : '') + '</div>' +
    '<div class="card">' + go1('how', IC.help, t('how')) + go1('go:path', MARK[T()], t('path0'), F0.length === TRAD.length ? t('allh') : esc(F0.map(x => nameOf(trad(x))).join(', '))) + (offers(T()).length ? go1('go:sect', pk.length === 1 && SIGN[pk[0]] ? SIGN[pk[0]] : IC.star, t('sect'), pk.length ? esc(nameOf(path(T())!)) : t('allh')) : '') + go1('go:lang', IC.lang, t('lang'), LANGS.filter(l => l[0] === lang())[0][1]) + go1('city', IC.pin, t('city'), esc(C.i ? nameOf(C) : '')) + (hasDigits() ? sw('dig', 'dig', t('dig'), digitsOn()).replace('१२', twelve()) : '') + '</div>' +
    '<div class="card thm"><div class="seg">' + [['auto', 0, 'thA'], ['sun', 1, 'thL'], ['moon', 2, 'thD']].map(x => btn('th:' + x[1], (S.th || 0) === x[1] ? 'on' : '', IC[x[0] as string] + '<span>' + t(x[2] as string) + '</span>')).join('') + '</div></div><div class="card">' + sw('vib', 'vib', t('vib'), S.vib) + (S.vib ? go1('tryv', IC.mala, t('tryv')) : '') + sw('snd', 'sound', t('sound'), S.snd) + go1('sounds', IC[amb() || 'mute'], t('sounds'), amb() ? t(amb()) : t('quiet')) + sw('mute', 'speak', t('talk'), !S.mute) + '</div></div><div class="b">' +
    '<div class="card">' + (facing(T(), Date.now(), C, noonNow()) ? sw('h3', 'compass', t('face'), !S.h3) : '') + sw('h1', 'f7', t('spec'), !S.h1) + (T() === 'hindu' && pk.length ? sw('h2', 'f1', t('spec2'), !S.h2) : '') + '</div>' +
    (native ? '<h2 class="hd">' + t('locked') + '</h2><div class="card">' + sw('vol', 'vol', t('vol'), S.vol) + (S.vol ? sw('swap', 'swap', t('swap'), S.swap) + sw('lock', 'lock', t('lock'), S.lock) + (S.lock ? go1('test', IC.check, t('test')) + (nat.shell === 'android' ? go1('bg', IC.gear, t('bg')) : '') : '') : '') + '</div>' : '<p class="note">' + t('webl') + '</p>') +
    '<div class="card">' + go1('export', IC.up, t('backup')) + go1('import', IC.down, t('restore')) + (ENT.some(e => e.T === T() && !!e.art) || PLACES.some(x => x.T === T()) ? go1('go:src', IC.photo, t('pics')) : '') + go1('go:priv', IC.shield, t('priv')) + '</div></div></div><input id="file" type="file" accept=".json,application/json,text/plain" hidden><p class="note">' + '__VERSION__' + '</p>';
}

/** Who made each picture, and the licence it is shared under. The list is loaded only when someone opens it. */
type Credit = [string, string, string, string, string, string?]; let creds: { [id: string]: Credit } | null = null;
function vSrc(): string {
  if (!creds) { const s = document.createElement('script'); s.src = 'credits.js'; s.onload = () => { creds = (window as any).__CREDITS__; if (view === 'src') render(true); }; document.body.appendChild(s); }
  const a = (u: string, l: string) => u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(l) + '</a>' : esc(l), C = creds;
  const by = '<p class="note">' + t('voicen') + '<br><span dir="ltr">' + a('https://huggingface.co/maya-research/maya2-native', 'Maya 2 Native') + ' · Apache 2.0 · ' + a('https://huggingface.co/kyutai/mimi', 'Kyutai Mimi') + ' · ' + a('https://huggingface.co/datasets/google/fleurs', 'FLEURS') + ' · ' + a('https://huggingface.co/datasets/prathoshap/sushrota-sanskrit-asr-data', 'Sushrota') + ' · ' + a('https://www.openslr.org/17/', 'MUSAN') + ' · ' + a('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0') + '</span></p>';
  return top(t('pics')) + by + ((window as any).__SOUNDS__ ? '<p class="note">' + t('sndn') + '<br>' + (window as any).__SOUNDS__.map((s: any) => t(s[0]) + ': <span dir="ltr">' + s[1].map((x: string[]) => a(x[2], x[1])).filter((x: string, i: number, l: string[]) => l.indexOf(x) === i || i === 0).join(', ') + '</span>').join(' · ') + '</p>' : '') + '<p class="note">' + t('picn') + '</p>' + (C ? '<div class="card">' + PLACES.filter(x => x.T === T() && !!C['places/' + x.i]).map(x => { const c = C['places/' + x.i]; return '<div class="li cr"><span class="arch" style="background-image:url(places/' + x.i + '.webp)"></span><span><b>' + esc(nameOf(x)) + '</b><small dir="ltr">' + a(c[3], c[0]) + (c[1] ? ' · ' + esc(c[1]) : '') + ' · ' + a(c[4], c[2]) + '</small></span></div>'; }).concat(T() === 'hindu' ? Object.keys(C).filter(k => k.indexOf('x/') === 0).map(k => { const c = C[k]; return '<div class="li cr"><span class="arch" style="background-image:url(deity/s/' + k.slice(2) + '.webp)"></span><span><b>' + esc(nameOf(ent(k.slice(2).replace(/-\d$/, '')))) + '</b><small dir="ltr">' + (c[5] ? esc(c[5]) + '<br>' : '') + a(c[3], c[0]) + (c[1] ? ' · ' + esc(c[1]) : '') + ' · ' + a(c[4], c[2]) + '</small></span></div>'; }) : []).concat(ENT.filter(e => e.T === T() && !!C[e.i]).map(e => { const c = C[e.i]; return '<div class="li cr">' + arch(e.i) + '<span><b>' + esc(nameOf(e)) + '</b><small dir="ltr">' + (c[5] ? esc(c[5]) + '<br>' : '') + a(c[3], c[0]) + (c[1] ? ' · ' + esc(c[1]) : '') + ' · ' + a(c[4], c[2]) + '</small></span></div>'; })).join('') + '</div>' : '');
}

/** Google Play wants the policy in the app as well as on the web. PRIVACY.md is the page behind the link. */
function vPriv(): string {
  return top(t('priv')) + '<div class="card pad"><p>' + t('privn') + '</p><p><a href="https://github.com/oshwetank/mala-counter/blob/HEAD/PRIVACY.md" target="_blank" rel="noopener">' + t('privf') + '</a></p>' + (ear0.able() || rc.able() ? '<p>' + t('privm') + '</p>' : '') + (nat.hears() ? '<p>' + t('privs') + '</p>' : '') + (nat.canLocate() ? '<p>' + t('locn') + '</p>' : '') + '</div>';
}

/* ---------- welcome ---------- */
function vLang(): string {
  return (st.S.lang && !first ? top(t('lang')) : (st.U.l.length > 1 ? steps(0).replace('">', '">' + btn('go:people', 'tb flip', IC.back, t('people'))) : steps(0)) + '<div class="hero"><span class="lg">' + logo() + '</span><h1>Mala Counter</h1><p class="scr">माला · মালা · માળા · ਮਾਲਾ · மாலை · మాల · ಮಾಲೆ · മാല · ମାଳା · تسبیح</p></div>') + '<div class="grid g3 cells">' + LANGS.map(l => btn('lang:' + l[0], 'cell' + (l[0] === st.S.lang ? ' on' : ''), l[1])).join('') + '</div>';
}
/** What is marked while several are being chosen; null = a single touch chooses and goes on. */
let many: string[] | null = null;
const signs = (k: string) => k.split(',').map(i => SIGN[i] || '').filter((x, i, a) => x && a.indexOf(x) === i).slice(0, 3).join(' ') || MARK[T()];
const ck = '<span class="ck">' + IC.check + '</span>';
function vPath(): string {
  const on = many || faiths(), all = on.length === TRAD.length, card = (i: string, x: { bg: string; bg2: string; ink: string; gold: string; acc: string }, cls: string, mark: string, orn1: string, nm: string, sub: string) => '<button class="path' + cls + '" data-a="trad:' + i + '" style="color:' + x.ink + ';background-color:' + x.bg2 + ';background-image:linear-gradient(120deg,' + x.bg + ',' + x.bg2 + ')"><span class="orn" style="color:' + x.gold + '">' + orn1 + '</span><span class="mk0" style="color:' + x.acc + '">' + mark + '</span><b>' + nm + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + (many && i !== 'all' ? ck : '') + '</button>';
  return (first ? steps(1) : top(t('path0'))) + '<h1 class="ask">' + t('path') + '</h1><p class="note">' + t('sectn') + '</p><div class="paths">' + card('all', world('other'), all && (many || st.S.trads) ? ' on' : '', IC.star, ORN.other, t('allh'), '') +
    TRAD.map(x => card(x.i, world(x.i), (many || st.S.trad) && on.indexOf(x.i) >= 0 && !all ? ' on' : '', MARK[x.i], ORN[x.i], esc(nameOf(x)), term(x))).join('') + '</div>' + (many ? '<div class="foot">' + btn('trads', 'go', t('cont')) + '</div>' : btn('many', 'wide', IC.check + ' ' + t('sevf')));
}
/** The traditions within a faith. "All" stands first and is a full answer; the others can be joined. */
function vSect(): string {
  const on = many || [], P = offers(T()), all = PATHS.filter(p => p.i === 'all')[0], five = T() === 'hindu' ? all.m.slice(0, 5) : ENT.filter(e => e.T === T() && e.k === 1).slice(0, 5).map(e => e.i);
  return (first ? steps(1.5) : top(t('sect'))) + '<h1 class="ask">' + t('sectq') + '</h1><p class="note">' + t('sectn') + '</p><div class="sects">' + btn('sect:all', 'se al' + (many && !on.length ? ' on' : ''), five.map(i => arch(i)).join('') + '<span class="txs"><b>' + t('allh') + '</b><small>' + t('alln') + '</small></span>' + ck) +
    P.map(p => btn('sect:' + p.i, 'se' + (on.indexOf(p.i) >= 0 ? ' on' : ''), arch(p.p) + '<span class="txs"><b>' + (SIGN[p.i] ? '<i>' + SIGN[p.i] + '</i> ' : '') + esc(nameOf(p)) + '</b><small>' + p.m.slice(0, 4).map(i => esc(nameOf(ent(i)))).join(', ') + '</small></span>' + ck)).join('') + '</div>' + (on.length ? '<div class="foot">' + btn('sects', 'go', first ? t('cont') : t('save')) + '</div>' : '');
}
const firstOnes = () => { const P = path(T()), a = (P ? P.m.map(ent) : []); if (a.length < 9) ENT.filter(e => e.T === T() && e.k === 1).forEach(e => { if (a.indexOf(e) < 0 && (!P || inside(P, e.i))) a.push(e); }); return a.slice(0, 12); };
const vWho = () => steps(2) + '<h1 class="ask">' + t('choose') + '</h1>' + (faiths().length > 1 ? '<div class="row mid">' + faiths().map(x => btn('swf:' + x, 'chip' + (x === T() ? ' on' : ''), MARK[x] + ' ' + esc(nameOf(trad(x))))).join('') + '</div>' : '') + '<div class="grid g3">' + firstOnes().map(e => tile(e, '')).join('') + '</div>' + btn('go:explore', 'wide', IC.search + ' ' + t('more'));
function how(): string {
  const n = nat.shell !== 'web', it = (ic: string, l: string) => '<div class="hw"><span>' + ic + '</span><p>' + l + '</p></div>';
  return it('<i class="tapi">' + beadImg(trad(T()).b) + '</i>', t('how1')) + it(IC.vol, n ? t('how2') : t('webl')) + it(IC.vib, t('how3')) + HOW(T()).map((h: [string, string]) => it(h[0], t(h[1]))).join('');
}

const VIEWS: { [k: string]: () => string } = { lang: vLang, path: vPath, sect: vSect, who: vWho, edit: vEdit, today: vToday, explore: vExplore, cal: vCal, journey: vJourney, set: vSet, src: vSrc, priv: vPriv, people: vPeople, person: vPerson, mants: vMants };
const TABS: [string, string, () => string][] = [['', 'home', () => t('today')], ['explore', 'deity', () => t('x_' + T())], ['cal', 'days', () => t('cal')], ['journey', 'path', () => t('jour')]];

function render(keep?: boolean): void {
  const h = location.hash.slice(1); let v = h === 'japa' ? 'japa' : VIEWS[h] ? h : 'today';
  if (st.U.l.length > 1 && (v === 'people' || v === 'person')) { /* whoever stands in a welcome can go back to the others */ } else if (!st.S.lang) { v = 'lang'; first = true; } else if (!st.S.trad && v !== 'lang') { v = 'path'; first = true; } else if (!shelf().length && (v === 'japa' || v === 'today')) { v = 'who'; first = !st.shelf().length || first; }
  if (v === 'person' && !PE) v = 'people'; if (ask && v !== 'person') v = 'people';
  setFaith(T()); if (v === 'sect' && !offers(T()).length) v = 'today'; if (v !== view) many = v === 'path' ? (st.S.trads && !first ? faiths() : null) : v === 'sect' ? chosen(T()) : null; if (v === 'today' && !keep) pick();
  if ((v === 'edit' || v === 'mants') && !E) v = 'today'; if (v === 'japa' && !st.cur()) v = 'today';
  if (v !== 'explore') { q = ''; group = ''; if (v !== 'edit') adding = false; } if (v !== 'mants') mq = ''; if (v !== 'edit' && v !== 'mants') { allBeads = extra = false; }
  if (v === 'journey' && !keep) { sel = today(); mon = sel.slice(0, 6); } if (v === 'cal' && !keep) { csel = noonNow(); const d = new Date(csel); cmon = sky.noonOf(d.getFullYear(), d.getMonth(), 1); full = false; }
  view = v; if (v !== 'japa' && ear0.active() && !learning) ear0.stop(); if (dark && v !== 'japa') setDark(false); if (v !== 'japa') faceOff(); const o = $('view'), y = o.scrollTop, tab = v === 'today' ? '' : v, nav = !first && TABS.some(x => x[0] === tab) && !adding;
  const D = document.documentElement; D.lang = lang(); D.dir = lang() === 'ur' ? 'rtl' : 'ltr'; document.title = t('app');
  $('nav').innerHTML = logo() + TABS.map(n => btn('go:' + n[0], tab === n[0] ? 'on' : '', (n[0] === 'explore' && (T() === 'islam' || T() === 'sikh' || T() === 'christian') ? IC.mala : (tab === n[0] && ICF[n[1]]) || IC[n[1]]) + '<span>' + n[2]() + '</span>')).join('');
  document.body.className = (v === 'japa' ? 'injapa' + (keep ? '' : ' come') : 'inview v-' + v) + (nav ? '' : ' nonav');
  $('hint').textContent = t('tap'); $('hint').style.display = 'none'; $('dhint').textContent = t('tap');
  const say = (i: string, l: string, h?: string) => { $(i).setAttribute('aria-label', l); if (h) $(i).innerHTML = h + '<span>' + esc(l) + '</span>'; };
  say('undo', t('undo'), IC.undo); say('dundo', t('undo'), IC.undo); say('dexit', t('light'), IC.lit); say('pocket', t('dark')); say('close', t('back')); say('bead', t('bead') + ' +1');
  const p = st.cur();
  if (v !== 'japa') { paint(T()); o.innerHTML = '<div class="in">' + VIEWS[v]() + '</div>'; o.scrollTop = keep ? y : 0; look(); if (v === 'today') ring(); if (!keep && !still()) enter(o); }
  else if (p) { $('title').innerHTML = esc(pname(p)) + (st.U.l.length > 1 ? '<small>' + esc(called(st.me())) + '</small>' : ''); say('pics', t('picts'), IC.pics); $('amb').innerHTML = st.S.amb ? IC.tune : IC.untune; $('ear').setAttribute('aria-label', t('help')); gkey = ''; lastM = ''; showCount(); }
  if (toChosen && v === 'edit') { toChosen = false; const c = o.querySelector('.m.on') as HTMLElement; if (c) o.scrollTop = Math.max(0, c.getBoundingClientRect().top + o.scrollTop - 90); }
  session(); if (v === 'today') tour.did('home'); if (tour.on()) tour.again(); else if (((v === 'japa' && st.S.tour < 2 && !dark) || (v === 'today' && st.S.tour === 2)) && p && !ask) guide1(); else if (/^(path|sect|who)$/.test(v) && first && !st.S.mute && !keep) voice(t(v === 'path' ? 'path' : v === 'sect' ? 'sectq' : 'choose'));
}

/** A page that was opened comes in softly: a tab fades, a deeper page slides from where it lies. Only opacity and transform move, and no touch waits for it. */
let wasTab = true;
function enter(o: HTMLElement): void { const e = o.firstChild as HTMLElement, tab = TABS.some(x => x[0] === (view === 'today' ? '' : view)); e.className = 'in ' + (tab && wasTab ? 'en0' : tab ? 'en2' : 'en1'); wasTab = tab; }

/* ---------- the guide ---------- */
/** Our own tanpura gives way to the voice. */
function voice(s: string, end?: () => void): void { vo.speak(lang(), s, end); }
const JAPA = (): tour.Step[] => { const p = st.cur()!, n = slides(p).length, A = !!tr(p).A; return [
  { k: 'g_tap', el: '#bead', v: 'japa', w: 'tap' }, { k: 'g_pull', el: '#beads', v: 'japa', w: 'pull', g: 'pull' }, { k: 'g_undo', el: '#undo', v: 'japa', w: 'undo' },
  n > 1 ? { k: 'g_swp', el: '#stage', v: 'japa', w: 'swipe', g: 'swipe' } : { k: 'g_pic', el: '#pics', v: 'japa', if: () => !A },
  { k: 'g_vol', el: '#bead', v: 'japa', if: () => nat.shell !== 'web' && !!st.S.vol }, { k: 'g_dark', el: '#pocket', v: 'japa', w: 'dark' }, { k: 'g_lit', el: '#dexit', v: 'dark', w: 'light' }, { k: 'g_back', el: '#close', v: 'japa', w: 'home' }]; };
/** One chapter for each page: a few steps, each on a thing that is really there. */
const BOOK: { [v: string]: () => tour.Step[] } = (() => {
  const c = (v: string, a: [string, string][]) => () => a.map(x => ({ k: x[0], el: x[1], v })), tab = (x: string) => '#nav [data-a="go:' + x + '"]';
  return {
    japa: () => JAPA(), today: c('today', [['g_home', '.altar .go'], ['g_edit', '.altar .pen'], ['g_face', '[data-a="compass"]'], ['g_new', tab('explore')], ['g_cal', tab('cal')], ['g_jour', tab('journey')], ['g_set', '[data-a="go:set"]'], ['g_ear', '.ear']]),
    explore: c('explore', [['g_ex1', '.find'], ['g_ex2', '.tile']]), edit: c('edit', [['g_e1', '.ms .m'], ['g_e2', '.beads'], ['g_e3', '.step'], ['g_e4', '.foot .go']]),
    cal: c('cal', [['g_c1', '.cal0'], ['g_c2', '.dayc']]), journey: c('journey', [['g_j1', '.tot'], ['g_j2', '.cal0']]), set: c('set', [['g_s1', '.thm'], ['g_s2', '[data-a="go:lang"]'], ['g_ear', '.ear']])
  };
})();
/**
 * The first time the guide tells counting and the first page; afterwards it speaks only when asked (`from` = the page it was asked on).
 * Wherever the person goes meanwhile, it goes along.
 */
function guide1(from?: string): void {
  const first1 = !from; $('hint').style.display = 'none';
  tour.start(BOOK, first1 ? (st.S.tour === 2 ? ['today'] : ['japa', 'today']) : [from!], {
    say: voice, hush: vo.hush, left: vo.left, where: () => $('dlg').style.display === 'block' ? '' : dark ? 'dark' : view, flip: () => mala.flip(), muted: () => !!st.S.mute,
    done: v => { if (first1 && v === 'japa') { st.S.tour = 2; st.saveS(); } }, end: () => { if (first1) { st.S.tour = 9; st.saveS(); } }
  });
}
const go = (h: string) => { if (location.hash.slice(1) === h) render(); else location.hash = h; };
/** The pages behind this one, as far as this app opened them itself. The browser's own history may hold a stranger's page. */
const trail: string[] = [];
/** Back to where the person came from. From one of the four main pages, and after a restart, that is the first page. */
/** Two quick touches on the arrow are one way back: the second must not leave the app while the first is still under way. */
let backT = 0;
function goBack(): void { adding = false; if (Date.now() - backT < 500) return; if (trail.length > 1 && !(TABS.some(x => x[0] === view) && view)) { backT = Date.now(); history.back(); } else swap(''); }
/** Leaves no step behind that the back button would return to. */
const swap = (h: string) => { trail[Math.max(0, trail.length - 1)] = h; history.replaceState(null, '', location.pathname + location.search + (h ? '#' + h : '')); render(); };
let undoAdd = () => { };
function toast(s: string, un?: string): void { const e = $('toast'); e.innerHTML = esc(s) + (un ? ' <button data-a="unadd">' + IC.undo + un + '</button>' : ''); e.className = un ? 'on un' : 'on'; $('japa').className = 'toasting'; clearTimeout(toastT); toastT = window.setTimeout(() => { e.className = $('japa').className = ''; }, un ? 12000 : 3200); }
function dialog(html: string, yes: (() => void) | null, verb?: string): void { const d = $('dlg'); d.innerHTML = '<div class="p1">' + html + '<div class="row end">' + (yes ? btn('dno', 'chip', t('cancel')) : '') + btn('dyes', 'chip on', verb ? esc(verb) : IC.check, verb ? '' : 'OK') + '</div></div>'; d.style.display = 'block'; look(); { const b = d.firstChild as HTMLElement, r = innerHeight - b.offsetHeight; b.style.marginTop = Math.max(16, Math.min(r / 2, innerHeight * .3)) + 'px'; } dyes = yes || (() => { }); const i = d.querySelector('input'); if (i && i.id === 'fn') i.focus(); }
let dyes: () => void = () => { }, ficon = 0, p0 = 0;
/** The person's own words stay in their field when another mantra is tried. */
let ownT = '', ownFor = '';
function keepFields(): void {
  if (!E || view !== 'edit') return; const has = (i: string) => !!$(i), v = (i: string) => (($(i) as HTMLInputElement) || { value: '' }).value.trim();
  if (has('nm')) E.nm = v('nm') || undefined; const o = v('own'); if (o && o !== ownT) { ownT = o; if (o !== E.t) E.la = ''; E.t = o; E.ph = 0; } else if (o) { /* written before; another one may be chosen now */ } else if (has('own') && ownT) { if (E.t === ownT) E.t = E.la = ''; ownT = ''; }   // own words wiped out
  const n = parseInt(v('cn'), 10); if (n > 0) setN(Math.min(1008, n)); const w = parseInt(v('cv'), 10); if (w > 0) E.v = Math.min(99999999, w);
}
function setN(n: number): void { if (!E) return; E.n = n; if (E.p >= n) E.p = 0; }
/** Leaving the editor of a mala keeps what was changed, and says so; one touch takes it back. */
function keepEdits(): void {
  if (!E || isNew) return; keepFields(); const o = st.byId(E.id); if (!o) return; const plain1 = (p: Practice) => { const q1: any = JSON.parse(JSON.stringify(p)); delete q1.p; delete q1.r; delete q1.c; delete q1.u; delete q1.sl; Object.keys(q1).forEach(k => { if (!q1[k]) delete q1[k]; }); return Object.keys(q1).sort().map(k => k + JSON.stringify(q1[k])).join(); };
  if (plain1(E) === plain1(o)) return; const old = JSON.parse(JSON.stringify(o)) as Practice, put = (p: Practice) => { const l = st.byId(p.id); if (!l) return; p.r = l.r; p.c = l.c; p.u = l.u; if (p.n === l.n) p.p = l.p; if (p.p >= p.n) p.p = 0; if (p.v && !p.vd) p.vd = 40; for (let i = 0; i < st.P.length; i++) if (st.P[i].id === p.id) st.P[i] = p; st.saveP(p); shownFor = ''; gkey = ''; };
  put(E); E = null; undoAdd = () => { put(old); render(true); }; toast(t('save') + ' ✓', t('back'));
}
/** The next days worth knowing: the festivals, and those of the person's own tradition and deities among them. */
function soon(x: string, noon: number, want: number): { in: number; f: cal.Fest; noon: number }[] {
  const a = cal.ahead(x, noon, want, 2), d0 = new Date(noon); if (x === 'hindu' && chosen(x).length) { let n = 0; for (let i = 1; i < 40 && n < 3; i++) { const d = sky.noonOf(d0.getFullYear(), d0.getMonth(), d0.getDate() + i), z = special(x, d).own.filter(q1 => q1.nm && q1.big > 0)[0]; if (z && !a.some(y => y.in === i || nameOf(y.f) === nameOf(z.nm!))) { a.push({ in: i, f: z.nm as cal.Fest, noon: d }); n++; } } }
  return a.sort((p, q1) => p.in - q1.in);
}
let toChosen = false;
const again = (fn: () => void) => { keepFields(); fn(); render(true); };
const fin = () => { const s = document.querySelector('.beads') as HTMLElement, x = s ? s.scrollLeft : 0; return () => { const z = document.querySelector('.beads') as HTMLElement; if (z) z.scrollLeft = x; }; };

/* ---------- which way to sit ---------- */
interface Aim { deg: number; nm: string; sub: string; k: number }
const wind = (d: number) => nameOf(DIRS[Math.round(((d % 360) + 360) % 360 / 45) % 8]);
/** Distance over the globe, in km. */
const far = (a: sky.Place, b: sky.Place) => { const R = Math.PI / 180, x = Math.sin((b.la - a.la) * R / 2), y = Math.sin((b.lo - a.lo) * R / 2); return 12742 * Math.asin(Math.sqrt(x * x + Math.cos(a.la * R) * Math.cos(b.la * R) * y * y)); };
const kms = (d: number) => f('km', num(d < 10 ? Math.max(1, Math.round(d)) : Math.round(d)));
/** All directions this mala may use: the custom of the faith first, then the main temples of its deity. Devotion, not a rule: docs/research/practice.md */
function aims(p?: Practice | null): Aim[] {
  const c = cal.city(), fc = facing(T(), Date.now(), c, noonNow()), o: Aim[] = []; if (!fc) return o; o.push({ deg: fc.deg, nm: fc.qibla ? t('qibla') : wind(fc.deg), sub: fc.qibla ? wind(fc.deg) + ' · ' + kms(far(c, { la: 21.4225, lo: 39.8262 })) : t('custm'), k: 0 });
  if (p) (SHRINES[p.d[0]] || []).forEach((x, i) => o.push({ deg: sky.bearing(c, x), nm: nameOf(x), sub: nameOf(x.p) + ' · ' + kms(far(c, x)), k: i + 1 })); return o;
}
function aim(p?: Practice | null): Aim | undefined { const a = aims(p), k = (p && p.to) || 0; return a.filter(x => x.k === k)[0] || a[0]; }
/** The small needle under the prayer: where to, and which way the person looks now. Without a sensor it stands still and names the direction. */
let fo = 0, now1: comp.Head | null = null;
function faceOn(): void {
  const p = st.cur(), e = $('way'), a = !st.S.h3 && p && p.d[0] !== undefined ? aim(p) : undefined; if (!a) { e.style.display = 'none'; faceOff(); return; }
  e.style.display = ''; e.setAttribute('data-k', '' + a.deg); const draw = () => { const h = now1, hit = !!h && comp.apart(a.deg, h.h) < 9, tx = h ? wind(h.h) : a.nm, cl = 'pill' + (hit ? ' hit' : ''), i = e.querySelector('i'); if (e.className !== cl || e.getAttribute('data-t') !== tx || !i) { e.className = cl; e.setAttribute('data-t', tx); e.setAttribute('aria-label', (h ? f('nowf', wind(h.h)) + '. ' : '') + t('face') + ': ' + a.nm); e.innerHTML = '<i>' + IC.arrow + '</i>' + esc(tx); } const q1 = e.querySelector('.ic') as any; if (q1) q1.style.transform = q1.style.webkitTransform = 'rotate(' + Math.round(a.deg - (h ? h.h : 0)) + 'deg)'; };
  draw(); if (dark || $('dlg').style.display === 'block') return; fo = 1; comp.watch(cal.city(), x => { now1 = x; draw(); });
}
function faceOff(): void { if (fo) { fo = 0; comp.stop(); } now1 = null; }
let stopC = () => { };
function compass(): void {
  if (view === 'japa' && Date.now() - lastBead < 1600) { count(1); return; }            // in the middle of counting a touch is a bead, wherever it falls
  const P0 = view === 'japa' ? st.cur() : (() => { const c = st.cur(); return c && mine(c) ? c : shelf()[0]; })(), A = aims(P0), a = aim(P0); if (!a) return; faceOff(); const c = cal.city(), s = sky.sunAt(Date.now(), c), up = s[0] > 0; let tick = '';
  for (let i = 0; i < 72; i++) tick += '<path d="M100 ' + (i % 18 ? i % 6 ? 15 : 12 : 9) + 'V20" transform="rotate(' + i * 5 + ' 100 100)"' + (i % 18 ? ' opacity=".5"' : '') + '/>';
  const n = [0, 2, 4, 6].map(i => '<text x="100" y="36" transform="rotate(' + i * 45 + ' 100 100)">' + esc(nameOf(DIRS[i])) + '</text>').join('');
  dialog('<h2>' + esc(a.nm) + '</h2><p class="note">' + esc(a.sub) + '</p><div class="cmp"><svg id="rose" viewBox="0 0 200 200"><g stroke="currentColor" stroke-width="1.4">' + tick + '</g><g class="ct">' + n + '</g>' + (up ? '<g transform="rotate(' + s[1].toFixed(1) + ' 100 100)"><circle cx="100" cy="7" r="7" fill="#f7a41d"/></g>' : '') + '<g transform="rotate(' + a.deg.toFixed(1) + ' 100 100)"><path class="ndl" d="M100 42l13 58h-26z"/></g><circle cx="100" cy="100" r="9" class="hub"/></svg></div><p id="cmpb"></p><p id="cmpt">' + (up ? t('sunh') : '') + '</p>' +
    (A.length > 1 ? '<div class="row mid aims">' + A.map(x => btn('aim:' + x.k, 'chip' + (x.k === a.k ? ' on' : ''), esc(x.nm) + '<small>' + esc(x.sub) + '</small>')).join('') + '</div>' : '') +
    (st.S.city !== 'here' && nat.canLocate() ? '<div class="row mid">' + btn('useloc:c', 'chip', IC.pin + ' ' + t('useloc')) + '</div><p class="note">' + t('locn') + '</p>' : ''), null);
  const turn = (x: comp.Head) => { const r1 = $('rose') as any; if (!r1) return; r1.style.transform = r1.style.webkitTransform = 'rotate(' + (-x.h).toFixed(1) + 'deg)'; r1.setAttribute('class', comp.apart(a.deg, x.h) < 6 ? 'hitc' : ''); $('cmpb').innerHTML = f('nowf', esc(wind(x.h))) + ' <span dir="ltr">' + num(Math.round(x.h) % 360) + '°</span>'; $('cmpt').innerHTML = (x.err ? '<span dir="ltr">± ' + num(Math.round(x.err)) + '°</span>' : '') + (x.bad ? (x.err ? ' · ' : '') + t('eight') : ''); };
  comp.watch(c, turn, true); stopC = () => { stopC = () => { }; comp.stop(); if (view === 'japa') setTimeout(faceOn, 0); };
}

/** The faith in hand from now on, with its own last mala. */
function toFaith(a: string): void { if (st.S.trad !== a) { st.S.trad = a; const s1 = shelf().slice().sort((x, y) => y.u - x.u)[0]; st.S.cur = s1 ? s1.id : ''; shownFor = ''; who = ''; } st.saveS(); }
function into(a: string): void { toFaith(a); const nx = offers(a).length && (first || !st.S.ps[a]) ? 'sect' : 'who'; if (first && !shelf().length) go(nx); else { first = !shelf().length; swap(shelf().length ? '' : nx); } }
/** Whoever follows all begins with the faith whose script or language is theirs; the others are one touch away. */
const guessFaith = () => lang() === 'ur' ? 'islam' : lang() === 'pa' ? 'sikh' : 'hindu';
const swatch = (i: number, c: string, on: boolean) => '<button class="co' + (on ? ' on' : '') + '" data-a="col:' + i + '" aria-label="' + t('colr') + ' ' + (i + 1) + '" style="background-color:' + c + '">' + IC.check + '</button>';
const ACT: { [k: string]: (a: string) => void } = {
  nop: () => { },
  back: () => goBack(),
  go: a => go(a),
  japa: a => { const p = st.byId(a); if (!p) return; if (st.S.cur !== a) { st.S.cur = a; p.u = Date.now(); st.saveP(p); st.saveS(); shownFor = ''; } go('japa'); },
  lang: a => { const f1 = first || !st.S.lang; st.S.lang = a; st.S.dig = -1; setLang(a); st.saveS(); if (f1) { if (!location.hash) { trail[trail.length - 1] = 'lang'; history.replaceState(null, '', location.pathname + location.search + '#lang'); } first = true; if (st.S.trad && shelf().length) { first = false; swap(''); } else go('path'); } else ACT.back(''); },
  wb: a => { first = true; go(a); },
  /** One touch takes this faith alone, or all; while several are being marked it only marks. */
  trad: a => { if (a === 'all') { st.S.trads = TRAD.map(x => x.i).join(); into(st.S.trad || guessFaith()); return; } if (many) { const i = many.indexOf(a); if (i >= 0) many.splice(i, 1); else many.push(a); render(true); return; } st.S.trads = ''; into(a); },
  many: () => { many = st.S.trad ? faiths().slice() : []; render(true); },
  trads: () => { const l = TRAD.map(x => x.i).filter(x => many!.indexOf(x) >= 0); if (!l.length) return; st.S.trads = l.length > 1 ? l.join() : ''; into(l.indexOf(st.S.trad) >= 0 ? st.S.trad : l[0]); },
  /** From one of the own faiths to the other. */
  swf: a => { ACT.dno(''); toFaith(a); if (view === 'who' || !shelf().length) { first = first || !st.shelf().length; if (view === 'who') render(); else go('who'); } else if (view === 'today') render(); else swap(''); },
  faiths: () => dialog('<div class="paths">' + faiths().map(x => '<button class="path' + (x === T() ? ' on' : '') + '" data-a="swf:' + x + '" style="color:' + world(x).ink + ';background-color:' + world(x).bg2 + '"><span class="mk0" style="color:' + world(x).acc + '">' + MARK[x] + '</span><b>' + esc(nameOf(trad(x))) + '</b></button>').join('') + '</div>', null),
  sect: a => { if (a !== 'all') { const m = many || (many = []), i = m.indexOf(a); if (i >= 0) m.splice(i, 1); else m.push(a); render(true); return; } many = []; ACT.sects(''); },
  sects: () => { st.S.ps[T()] = many && many.length ? offers(T()).map(p => p.i).filter(i => many!.indexOf(i) >= 0).join() : 'all'; st.saveS(); if (!shelf().length) { first = first || !st.shelf().length; if (first) go('who'); else swap('who'); } else goBack(); },
  /** To the mala of a deity: the one there is, or a new one. */
  sp: a => { const had = shelf().filter(p => p.d.indexOf(a) >= 0)[0]; if (had) ACT.japa(had.id); else ACT.deity(a); },
  hide: a => { const S = st.S as any, k = 'h' + a; S[k] = 1; st.saveS(); render(true); undoAdd = () => { S[k] = 0; st.saveS(); render(true); }; toast(t('hid'), t('back')); },
  group: a => { group = a; render(true); },
  deity: a => {
    if (adding && E) { if (E.d.indexOf(a) < 0) E.d.push(a); adding = false; history.back(); return; }
    const had = shelf().filter(p => p.d[0] === a && a)[0]; if (had && !first) { ACT.japa(had.id); return; }          // the pencil on the first page changes it
    E = draft(a); isNew = true; if (first && a) { first = false; ACT.save(''); } else go('edit');
  },
  adddeity: () => { keepFields(); adding = true; go('explore'); },
  drop: a => again(() => { E!.d.splice(+a, 1); }),
  photo: () => { keepFields(); ($('file') as HTMLInputElement).click(); }, nophoto: () => again(() => { dropOwn(E!, E!.im!); }),
  /** The sheet of pictures and of the colour behind the beads. Islamic entries offer the holy places and the plain words, never an own picture. */
  pics: () => {
    const p = st.cur(); if (!p) return; const a = slides(p), n = slideAt(p, a), A1 = ent(p.d[0]).T === 'islam', own0 = deep(ent(p.d[0]).c);
    dialog('<h2>' + t('picts') + '</h2><div class="grid g3 pcs">' + a.map((x, i) => '<div class="pc' + (i === n ? ' on' : '') + '">' + btn('pic:' + x.k, 'tile', (x.own ? arch(p.d[0], x.k) : x.pl !== undefined ? '<span class="arch" style="background-image:url(' + x.u + ')"></span>' : x.y ? '<span class="arch yn" style="background-color:' + ground(p) + ';background-image:url(' + x.u + ')"></span>' : arch(x.e.i)) + '<span>' + (x.own ? '' : x.nm ? esc(x.nm) : x.y ? t('yantra') : esc(nameOf(x.e))) + '</span>') + (x.own ? btn('picx:' + x.k, 'px', IC.bin, t('del')) : '') + '</div>').join('') +
      (A1 ? '' : '<div class="pc">' + btn('addpic', 'tile', '<span class="arch add">' + IC.photo + '</span><span>' + t('addph') + '</span>') + '</div>') + '</div><h3>' + t('colr') + '</h3><div class="cols0">' + swatch(0, own0, !p.col) + HUES.map(h => swatch(h[1], GROUND[h[1]], h.indexOf(p.col || -1) >= 0)).join('') + '</div>' + HUES.filter(h => h.indexOf(p.col || -1) >= 0).map(h => '<div class="shd">' + h.map(i => swatch(i, GROUND[i], p.col === i)).join('') + '</div>').join('') + '<input id="pfile" type="file" accept="image/*" hidden>', null);
  },
  pic: a => { const p = st.cur(); if (!p) return; const x = slides(p).filter(y => y.k === a)[0]; if (x) { choose(p, x); st.saveP(p); gkey = ''; showCount(); } ACT.dno(''); },
  picx: a => { const p = st.cur(); if (!p) return; dropOwn(p, a); st.saveP(p); st.tidy(); gkey = ''; showCount(); ACT.pics(''); },
  col: a => { const p = st.cur(); if (!p) return; if (+a) p.col = +a; else delete p.col; st.saveP(p); gkey = ''; showCount(); ACT.pics(''); },
  aim: a => { const c = view === 'japa' ? st.cur() : (st.cur() && mine(st.cur()!) ? st.cur() : shelf()[0]); if (!c) return; if (+a) c.to = +a; else delete c.to; st.saveP(c); compass(); if (view === 'today') render(true); },
  /** Only on a touch of the person, and the answer never leaves the phone. */
  useloc: a => { nat.locate((la, lo) => { if (!isFinite(la) || !isFinite(lo)) { toast(t('noloc')); return; } st.S.la = Math.round(la * 1000) / 1000; st.S.lo = Math.round(lo * 1000) / 1000; st.S.city = 'here'; st.saveS(); ACT.dno(''); if (view !== 'japa') render(true); if (a === 'c') compass(); }); },
  turn: a => turnPic(+a),
  addpic: () => ($('pfile') as HTMLInputElement).click(),
  mantra: a => { const m = ent(E!.d[0]).m[+a]; keepFields(); E!.ph = m[4] ? +a + 1 : 0; E!.t = m[0]; E!.la = m[1]; delete E!.sp; if (m[4]) setN(m[2]); ($('own') as HTMLTextAreaElement).value = ''; render(true); },
  ml: a => { const r = fin(); again(() => { E!.ml = a; }); r(); }, allb: () => again(() => { allBeads = true; }), extra: () => again(() => { extra = true; }),
  n: a => again(() => setN(+a)), g: a => again(() => { E!.g = Math.max(0, Math.min(999, E!.g + +a)); }), g0: a => again(() => { E!.g = +a; }), wd: a => again(() => { const b = a ? (E!.wd || 0) ^ 1 << +a : 0; if (b && b < 127) E!.wd = b; else delete E!.wd; }), f: a => again(() => { E!.f = a; }),
  mode: a => again(() => { const p = E!; if (+a && !p.v) { p.v = VOWS[tr(p).i] ? VOWS[tr(p).i][2] || p.n * (p.g || 1) * 40 : 125000; p.vd = 40; delete p.wd; p.vs = +today(); p.v0 = p.c - dayOf(p)[0]; } else if (!+a) { p.v = 0; p.vd = 0; if (!p.g) p.g = 1; } }),
  v: a => { ($('cv') as HTMLInputElement).value = ''; again(() => { E!.v = +a; }); }, vd: a => again(() => { E!.vd = Math.max(1, Math.min(9999, (E!.vd || 40) + +a)); }), vd0: a => again(() => { E!.vd = +a; }),
  save: () => {
    keepFields(); const p = E!; if (!p.t && !p.nm) p.nm = p.d[0] ? undefined : t('mala'); if (p.v && !p.vd) p.vd = 40;
    const wasNew = isNew; if (isNew) st.P.unshift(p); else for (let i = 0; i < st.P.length; i++) if (st.P[i].id === p.id) { const o = st.P[i]; if (o.p !== p0) p.p = o.p; if (p.p >= p.n) p.p = 0; p.r = o.r; p.c = o.c; p.u = o.u; st.P[i] = p; }   // beads counted since the editor was opened stay
    st.S.cur = p.id; st.saveP(p); st.saveS(); shownFor = ''; E = null; isNew = false;
    if (wasNew) { history.replaceState(null, '', location.pathname + location.search); trail[Math.max(0, trail.length - 1)] = ''; location.hash = 'japa'; } else goBack();
  },
  del: () => dialog('<p>' + t('delq') + '</p>', () => { const p = st.byId(E!.id)!; p.x = 1; st.saveP(p); if (st.S.cur === p.id) { const s = shelf()[0]; st.S.cur = s ? s.id : ''; st.saveS(); } E = null; shownFor = ''; swap(''); }, t('del')),
  edit: a => { const p = a ? st.byId(a) : st.cur(); if (!p) return; E = JSON.parse(JSON.stringify(p)); p0 = p.p; isNew = false; go('edit'); },
  newf: () => {
    keepFields(); ficon = st.S.fs.length % 8;
    dialog('<h2>' + t('newf') + '</h2><div class="row fi">' + [0, 1, 2, 3, 4, 5, 6, 7].map(i => btn('fi:' + i, 'chip' + (i === ficon ? ' on' : ''), IC['f' + i], t('folder') + ' ' + (i + 1))).join('') + '</div><input id="fn" maxlength="24" placeholder="' + t('name') + '">', () => {
      const x = { id: st.newId(), nm: ($('fn') as HTMLInputElement).value.trim(), ic: ficon }; st.S.fs.push(x); st.saveS(); if (E) E.f = x.id; render(true);
    });
  },
  fi: a => { ficon = +a; const b = document.querySelectorAll('.fi .chip'); for (let i = 0; i < b.length; i++) b[i].className = 'chip' + (i === ficon ? ' on' : ''); },
  delf: () => { keepFields(); const x = E!.f; dialog('<p>' + t('folder') + ' · ' + t('del') + '?</p>', () => { st.S.fs = st.S.fs.filter(y => y.id !== x); st.P.forEach(p => { if (p.f === x) { p.f = ''; st.saveP(p); } }); E!.f = ''; st.saveS(); render(true); }, t('del')); },
  dno: () => { shut(); stopC(); $('dlg').style.display = 'none'; }, dyes: () => { shut(); stopC(); $('dlg').style.display = 'none'; dyes(); },
  day: a => { sel = a; render(true); }, who: a => { who = a; render(true); },
  cday: a => { csel = +a; const d = new Date(csel); cmon = sky.noonOf(d.getFullYear(), d.getMonth(), 1); render(true); }, cmon: a => { const d = new Date(cmon); cmon = sky.noonOf(d.getFullYear(), d.getMonth() + +a, 1); const n = new Date(), here = n.getFullYear() === new Date(cmon).getFullYear() && n.getMonth() === new Date(cmon).getMonth(); csel = here ? noonNow() : cmon; render(true); },
  full: () => { full = true; render(true); }, hij: a => { st.S.hij = +a; st.saveS(); render(true); },
  city: () => { dialog('<h2>' + t('city') + '</h2>' + (nat.canLocate() ? btn('useloc', 'wide', IC.pin + ' ' + t(st.S.city === 'here' ? 'myloc' : 'useloc') + (st.S.city === 'here' ? ' ✓' : '')) + '<p class="note">' + t('locn') + '</p>' : '') + '<div class="cities">' + CITY.map(c => btn('setc:' + c.i, 'chip' + (c.i === cal.city().i ? ' on' : ''), esc(nameOf(c)))).join('') + '</div>', null); },
  setc: a => { st.S.city = a; st.saveS(); ACT.dno(''); render(true); },
  compass, how: () => dialog('<h2>' + t('how') + '</h2>' + how(), () => ACT.help('all'), t('help')),
  /** The guide of this screen; 'all' = from the beginning. */
  /** 'here' = the speaker of this page; 'all' = from the beginning. */
  help: a => { if (tour.on()) { tour.stop(false); if (a === 'here') return; } if (a !== 'here' && st.cur()) { st.S.tour = 1; st.saveS(); if (view === 'japa') guide1(); else go('japa'); } else if (BOOK[view]) guide1(view); else if (/^(path|sect|who)$/.test(view)) voice(t(view === 'path' ? 'path' : view === 'sect' ? 'sectq' : 'choose')); },
  tskip: () => tour.stop(false), tnext: () => { if (dark) setDark(false); else tour.next(); }, tsay: () => { st.S.mute = st.S.mute ? 0 : 1; st.saveS(); if (st.S.mute) voice(''); tour.voiced(); },
  hear: () => { voice(''); nat.hear(lang(), t('speakq')); },
  mants: () => { keepFields(); mq = ''; go('mants'); },
  mp: a => { const x = a.split(':'), m = ent(x[0]).m[+x[1]]; E!.ph = m[4] ? +x[1] + 1 : 0; E!.t = m[0]; E!.la = m[1]; delete E!.sp; if (m[4]) setN(m[2]); toChosen = true; history.back(); },
  mq: a => { const x = a.split(':'), m = ent(x[0]).m[+x[1]], had = shelf().filter(p => p.d[0] === x[0] && p.t === m[0])[0]; if (had) { ACT.japa(had.id); return; } E = draft(x[0]); isNew = true; E.ph = m[4] ? +x[1] + 1 : 0; E.t = m[0]; E.la = m[1]; if (m[4]) setN(m[2]); go('edit'); },
  /** A mala done on real beads can be written in by hand. It adds to history, not to the bead you are holding. */
  addr: a => {
    const k = sel, n = st.byId(a)!.n, add = (s: number) => { const p = st.byId(a), d = st.LOG[k] || (st.LOG[k] = {}), v = d[a] || (d[a] = [0, 0]); if (!p) return; v[0] = Math.max(0, v[0] + s * n); v[1] = Math.max(0, v[1] + s); p.c = Math.max(0, p.c + s * n); if (!v[0]) delete d[a]; st.saveCount(p, k); if (view === 'journey') render(true); };
    add(1); undoAdd = () => add(-1); toast('+1 ' + t('mala') + ' (' + num(n) + ')', t('back'));
  },
  as: a => { ask = false; if (a !== st.me().id) { st.open(a); fresh(); } swap(''); },
  pnew: () => { let free = 0; while (st.U.l.some(x => x.s === free) && free < FACES.length - 1) free++; PE = { x: null, nm: '', s: free, im: '' }; go('person'); },
  pedit: a => { const x = st.U.l.filter(y => y.id === a)[0]; if (!x) return; PE = { x, nm: x.nm, s: x.s, im: st.face(x) }; go('person'); },
  pface: a => { keepName(); PE!.s = +a; PE!.im = ''; render(true); }, pphoto: () => ($('ffile') as HTMLInputElement).click(),
  psave: () => {
    keepName(); const q1 = PE!; let x = q1.x; const neu = !x; if (x) { x.nm = q1.nm; x.s = q1.s; if (!q1.im) delete x.im; st.savePeople(); } else x = st.addPerson(q1.nm, q1.s);
    if (q1.im && q1.im !== st.face(x)) { st.saveFace(x, st.newId(), q1.im); if (st.failed) toast('✕ ' + t('photo')); } st.tidy(); if (neu) { fresh(); first = true; swap('lang'); } else { PE = null; goBack(); }
  },
  pdel: () => { const x = PE!.x!; dialog('<p>' + f('delp', esc(called(x))) + '</p>', () => { const mine1 = x.id === st.me().id; rc.wipe(x.id); st.dropPerson(x.id); if (mine1) fresh(); PE = null; if (st.U.l.length > 1) goBack(); else swap(''); }, t('del')); },
  unadd: () => { undoAdd(); undoAdd = () => { }; $('toast').className = ''; },
  mon: a => { const d = new Date(+mon.slice(0, 4), +mon.slice(4) - 1 + +a, 1); mon = dayKey(d.getTime()).slice(0, 6); render(true); },
  tog: a => { const S = st.S as any; S[a] = a === 'dig' ? (digitsOn() ? 0 : 1) : S[a] ? 0 : 1; if (a === 'dig') setLang(S.lang, S.dig); if (a === 'vib' && S.vib) nat.buzz([30]); if (a === 'snd' && S.snd) snd.bell(); st.saveS(); render(true); },
  amb: a => { st.S.amb = st.S.amb === a ? '' : a; st.saveS(); snd.setAmbient(amb()); render(true); if ($('dlg').style.display === 'block') ACT.sounds(''); },
  bsnd: () => { st.S.snd = st.S.snd ? 0 : 1; st.saveS(); const p = st.cur(); if (st.S.snd) snd.bell(mood(ent(p ? p.d[0] : ''))); render(true); ACT.sounds(''); },
  /** Everything that can be heard with the japa: what fits this deity first, then the others. */
  sounds: () => {
    const p = st.cur(), e = ent(p && mine(p) ? p.d[0] : ''), a = st.S.amb, au = auto(), now = amb(), one = (k: string, ic: string, l: string) => btn('amb:' + k, 'sn' + (k ? (a === k ? ' on' : '') : a ? '' : ' on'), ic + '<span>' + l + '</span>');
    dialog('<h2>' + t('sounds') + '</h2>' + btn('amb:auto', 'sn au' + (a === 'auto' ? ' on' : ''), IC[au] + '<span><b>' + t(au) + '</b><small>' + f('auton', esc(e.i ? nameOf(e) : nameOf(trad(T())))) + '</small></span>') + '<div class="sns">' + AMBS(T()).filter(k => k !== au).map(k => one(k, IC[k], t(k))).join('') + one('', IC.mute, t('quiet')) + '</div><div class="card in0"><button class="set" role="switch" aria-checked="' + !!st.S.snd + '" data-a="bsnd:">' + IC.mala + '<span>' + t('sound') + '</span><i class="sw' + (st.S.snd ? ' on' : '') + '"></i></button></div>', null); void now;
  },
  /* counting by voice */
  vc: () => {
    const p = st.cur(); if (!p) return; if (ear0.active()) { ear0.stop(); voiceShow(p); return; }
    if (!st.S.vc) { dialog('<div class="bigic">' + IC.mic + '</div><h2>' + t('vc') + '</h2><p class="mid">' + t('vcn') + '</p>', () => { st.S.vc = 1; st.saveS(); hearOn(); }, t('begin')); return; } hearOn();
  },
  teach: () => { const a = sheet; ACT.dno(''); if (a) learn(a.a.map(x => x[0]), hearOn); },
  /* a mantra to listen to */
  lis: a => { const x = a.split(':'), m = ent(x[0]).m[+x[1]], seen: { [k: string]: 1 } = {}; listenTo(m[4] ? m[4].filter(y => seen[y.t] ? false : !!(seen[y.t] = 1)).map(y => [y.t, y.la || ''] as [string, string]) : [[m[0], m[1]]], !!m[6]); },
  say: () => { const p = st.cur(); if (!p) return; const ph = phases(p), y = ph ? ph[phaseAt(ph, p.p).i] : p, m = ent(p.d[0]).m.filter(z => z[0] === y.t)[0]; listenTo([[y.t, y.la || '']], !!(m && m[6]), true); },
  mplay: a => { if (!sheet) return; if (sheet.on === +a) { vo.hush(); sheet.on = -1; sheetDraw(); } else playIt(+a); },
  rec: a => { if (!sheet) return; if (ear0.active()) ear0.stop(); vo.hush(); const me = sheet, i = +a; me.on = -1; me.rec = i; sheetDraw(); rc.begin(me.a[i][0], ok => { me.rec = -1; if (sheet !== me) return; if (ok) playIt(i); else { toast(t('nomic')); sheetDraw(); } }); },
  recoff: () => rc.stop(), recx: a => { if (!sheet) return; rc.drop(sheet.a[+a][0]); vo.hush(); sheet.on = -1; sheetDraw(); },
  bg: () => nat.background(), dusk: () => { ACT.dno(''); if (!st.cur()) return; go('japa'); setTimeout(() => setDark(true), 200); }, tryv: () => nat.buzz(nat.ROUND),
  test: () => dialog('<h2>' + t('test') + '</h2><p>' + t('test1') + '</p><p id="tst"></p>', () => nat.test(false)),
  export: () => nat.saveFile('mala-' + today() + '.json', st.exportAll()),
  import: () => ($('file') as HTMLInputElement).click(),
  th: a => { st.S.th = +a; chooseNight(+a); st.saveS(); render(true); },
  undo: () => count(-1), dark: () => setDark(true), light: () => setDark(false),
  /** Only for keyboards and screen readers: a finger on the bead button is handled by pad(), which knows when it touched. */
  bead: () => { if (Date.now() - padT > 800) count(1); }
};
const later = ACT.test; ACT.test = a => { later(a); nat.test(true); };

/* ---------- input ---------- */
let tapT = 0, tapX = 0, tapY = 0;
document.addEventListener('click', ev => {
  let el = ev.target as HTMLElement | null; if (el === $('dlg')) { ACT.dno(''); return; } while (el && el !== document.body && !(el.getAttribute && el.getAttribute('data-a'))) el = el.parentElement;
  const a = el && el.getAttribute && el.getAttribute('data-a'); if (!a) return;
  // An unsure finger taps twice: on the first pages the second tap would choose on the next page already
  if (/^(lang|path|sect|who)$/.test(view) && (ev.clientX || ev.clientY)) { const n = ev.timeStamp - tapT, near = Math.abs(ev.clientX - tapX) < 30 && Math.abs(ev.clientY - tapY) < 30; tapT = ev.timeStamp; tapX = ev.clientX; tapY = ev.clientY; if (near && n < 650) return; }
  // ... and one that misses "+1" by a little must not take a bead away
  if ((el!.id === 'undo' || el!.id === 'pics') && ev.clientX) { const r = el!.getBoundingClientRect(); if (Math.abs(ev.clientX - r.left - r.width / 2) > 38) return; }
  tour.hit(el!);
  if (el!.id === 'close' && Date.now() < busyTill) return;            // the second half of a double tap must not leave the mala
  if (view === 'edit' && !E) return;                                 // saved a moment ago, and the page is on its way out
  const i = a.indexOf(':'), k = i < 0 ? a : a.slice(0, i); if (ACT[k]) ACT[k](i < 0 ? '' : a.slice(i + 1));
});
document.addEventListener('input', ev => { const e = ev.target as HTMLInputElement; if (e.id === 'own') { const a = document.querySelectorAll('button.m.on'); for (let i = 0; i < a.length; i++) a[i].className = a[i].className.replace(' on', ''); e.className = 'm on'; } if (e.id === 'mq') { mq = e.value; $('mres').innerHTML = mlist(); } if (e.id === 'q') { q = e.value; $('res').innerHTML = results([]); look(); } });
document.addEventListener('change', ev => {
  const e = ev.target as HTMLInputElement; if (e.id === 'cv' || e.id === 'cn') { const v0 = E; setTimeout(() => { if (E && E === v0 && view === 'edit') again(() => { }); }, 260); return; }       /* later: the touch that ended the typing may be on a button */ if (e.id === 'pfile' && e.files && e.files[0]) { const p = st.cur(); ownPhoto(e.files[0], id => { if (p) { addOwn(p, id); st.saveP(p); gkey = ''; if (view === 'japa') showCount(); } ACT.dno(''); }); return; } if (e.id === 'ffile' && e.files && e.files[0]) { keepName(); photo(e.files[0], 240, 240, url => { if (PE) { PE.im = url; render(true); } }); return; } if (e.id !== 'file' || !e.files || !e.files[0]) return; const r = new FileReader();
  if (view === 'set') { const fl = e.files[0]; e.value = ''; r.onload = () => dialog('<h2>' + t('restore') + '</h2><p>' + t('restq') + '</p>', () => { if (st.importAll(r.result as string)) { fresh(); toast(t('added') + ' ✓'); render(); } else toast(t('badf')); }, t('restore')); r.readAsText(fl); return; }
  ownPhoto(e.files[0], id => { if (E) { addOwn(E, id); render(true); } });
});
/** One of the person's own pictures for a mala. */
function ownPhoto(file: File, done: (id: string) => void): void { photo(file, 420, 560, url => { const id = st.newId(); st.savePic(id, url); if (st.failed) toast('✕ ' + t('photo')); else done(id); }); }
/** An own picture, made small enough for the phone's store. */
function photo(file: File, W1: number, H1: number, done: (url: string) => void): void {
  const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => {
    const c = document.createElement('canvas'); c.width = W1; c.height = H1; const k = Math.max(W1 / im.width, H1 / im.height); c.getContext('2d')!.drawImage(im, (W1 - im.width * k) / 2, (H1 - im.height * k) * .3, im.width * k, im.height * k); done(c.toDataURL('image/jpeg', .74));
  }; im.onerror = () => toast('✕ ' + t('photo')); im.src = r.result as string; }; r.readAsDataURL(file);
}
/** When a finger or mouse last let go of a counting surface. The browser's own "click" may still follow it and must not count again. */
let padT = 0;
/**
 * Touch: a tap is one bead. A pull is one bead too, however long or fast it is: the next one needs a new touch.
 * `kind`: 0 the picture with the mala, 1 the bead button (any touch of it is one bead), 2 the black screen.
 * Where there are several pictures, a sideways swipe in the upper part of the picture turns to the next one; a tap there still counts.
 */
const inHole = (x: number, y: number) => { const o = mala.hole(), r0 = $('stage').getBoundingClientRect(), a = (x - r0.left - o.x) / (o.a || 1), b = (y - r0.top - o.y) / (o.b || 1); return a * a + b * b < 1; };
function pad(el: HTMLElement, kind: number): void {
  let way = '', x0 = 0, y0 = 0, t0 = 0, live = false, moved = false, side = false, dx0 = 0, touch = 0;
  const isBtn = (n: any) => { while (n && n !== el) { if (n.tagName === 'BUTTON') return true; n = n.parentNode; } return false; };
  const off = (n: any) => kind === 3 && (view !== 'japa' || (n !== document.body && n !== document.documentElement));
  const press = (on: boolean) => { if (kind === 1) el.className = on ? 'dn' : ''; };
  const down = (x: number, y: number, at: number) => { x0 = x; y0 = y; t0 = at; dx0 = 0; live = true; moved = side = false; press(true); if (kind === 0) { const p = st.cur(); side = !!p && inHole(x, y) && slides(p).length > 1; } };
  const move = (x: number, y: number) => {
    if (!live || kind === 1) return; dx0 = x - x0; const dx = dx0 * mala.flip(), dy = Math.abs(y - y0), w = kind === 2 ? 70 : mala.beadWidth() * .55;
    if (Math.abs(dx) + dy > 14) moved = true;
    if (y0 > 30 && y - y0 > 80 && y - y0 > Math.abs(dx0) * 1.6) { live = false; padT = Date.now(); how1 = 'pull'; count(1); how1 = 'tap'; return; }      // drawn towards oneself, as real beads are
    if (side) { if (Math.abs(dx0) > 48 && Math.abs(dx0) > dy) { live = false; turnPic(dx0 < 0 ? 1 : -1); } return; }
    if (Math.abs(dx) >= w && Math.abs(dx) > dy * .6) { live = false; padT = Date.now(); how1 = 'pull'; count(dx > 0 ? 1 : -1); how1 = 'tap'; } else if (moved && kind === 0) mala.pull(dx / w * .5);
  };
  const up = (at: number) => {
    press(false); if (!live) return; live = false;
    if (at - t0 > 700 && lastTap > t0) { const p = st.cur(); if (p && moved) mala.go(p.p); return; }        // a resting hand, while the other one counted
    if (!moved) { const padT0 = padT; padT = Date.now(); if (way === 'way') compass(); else if (way && Date.now() - padT0 > 900) { padT = padT0; ACT[way === 'vc' ? 'vc' : 'say'](''); } else count(1, at); } else { const p = st.cur(); if (p && kind === 0) mala.go(p.p); }
  };
  const stop = () => { live = false; press(false); };
  el.addEventListener('touchstart', e => { touch = Date.now(); way = ['way', 'lis', 'vc'].filter(i => $(i).contains(e.target as Node))[0] || ''; if (!way && isBtn(e.target) || off(e.target)) return; if (e.targetTouches.length > 1) { stop(); return; } const f = e.targetTouches[0]; down(f.clientX, f.clientY, e.timeStamp); });
  el.addEventListener('touchmove', e => { if (off(e.target)) return; if (way || !isBtn(e.target)) e.preventDefault(); if (live) move(e.targetTouches[0].clientX, e.targetTouches[0].clientY); }, { passive: false } as any);
  el.addEventListener('touchend', e => { touch = Date.now(); if (live) { e.preventDefault(); up(e.timeStamp); } });
  el.addEventListener('touchcancel', stop);
  el.addEventListener('mousedown', e => { way = ''; if (Date.now() - touch > 800 && !isBtn(e.target) && !off(e.target) && e.button === 0) down(e.clientX, e.clientY, e.timeStamp); });
  el.addEventListener('mousemove', e => { if (Date.now() - touch > 800) { if (live && (e as any).buttons === 0) stop(); else move(e.clientX, e.clientY); } });
  el.addEventListener('mouseup', e => { if (Date.now() - touch > 800) up(e.timeStamp); });
}
pad($('stage'), 0); pad($('bead'), 1); pad($('dark'), 2); pad(document.body, 3);        // 3 = beside the picture, on a phone held sideways: the thumbs rest there
document.addEventListener('keydown', e => {
  if ((e as any).repeat || /INPUT|TEXTAREA/.test((e.target as HTMLElement).tagName)) return; const k = e.key || '', c = e.keyCode, s = st.S.swap ? -1 : 1, on = view === 'japa';
  let d = 0; if (k === 'AudioVolumeUp' || k === 'VolumeUp' || c === 183) d = s; else if (k === 'AudioVolumeDown' || k === 'VolumeDown' || c === 182) d = -s;
  else if (on && (c === 38 || c === 39 || c === 34 || c === 107 || c === 187 || ((c === 32 || c === 13) && (e.target as HTMLElement).tagName !== 'BUTTON'))) d = 1; else if (on && (c === 40 || c === 37 || c === 33 || c === 109 || c === 189 || c === 8)) d = -1;
  if (c === 27) { if (dark) setDark(false); else if ($('dlg').style.display === 'block') ACT.dno(''); else if (location.hash) goBack(); return; }
  if (d && on) { e.preventDefault(); count(d, e.timeStamp); }
});
window.addEventListener('hashchange', () => { backT = 0;
  const h = location.hash.slice(1), was = trail[trail.length - 1] || '';
  if (trail.length > 1 && trail[trail.length - 2] === h && ($('dlg').style.display === 'block' || dark)) { history.pushState(null, '', location.pathname + location.search + (was ? '#' + was : '')); if (dark) setDark(false); else ACT.dno(''); return; }      // "back" puts away what lies on top, nothing else
  if (view === 'edit' && h !== 'mants' && h !== 'edit' && !adding) keepEdits();
  if (trail.length > 1 && trail[trail.length - 2] === h) trail.pop(); else trail.push(h); stopC(); if ($('dlg').style.display === 'block') ACT.dno(''); render(); });
let rz = 0; window.addEventListener('resize', () => { clearTimeout(rz); rz = window.setTimeout(() => { unit(); if (view === 'japa') { gkey = ''; showCount(); } }, 80); });
window.addEventListener('storage', ev => { if (ev.key && ev.key.indexOf('m.')) return; st.load(); if (st.S.lang) setLang(st.S.lang, st.S.dig); shownFor = ''; if (view !== 'edit') render(true); });   // counted in another tab
function unit(): void { document.documentElement.style.setProperty('--u', Math.min($('app').clientWidth, $('app').clientHeight) / 100 + 'px'); }

/* ---------- called by the shells ---------- */
const w = window as any;
/** A hardware key while the app is open. */
/** What the phone's speech app heard, best guess first. */
w.MalaHeard = (a: string[] | null) => {
  if (!a || !a.length) { toast(t('nohr')); if (!st.S.mute) voice(t('nohr')); return true; } const h = find.heard(a, T());
  if (view === 'mants' && !h.page) { mq = h.q; render(true); return true; }
  if (h.page !== undefined) { if (h.page === 'help') ACT.help('all'); else go(h.page); return true; }
  q = h.q; if (view === 'explore') render(true); else { const q1 = q; go('explore'); setTimeout(() => { q = q1; render(true); }, 60); } return true;
};
w.MalaKey = (d: number) => { count(d * (st.S.swap ? -1 : 1)); return true; };
/** Beads counted while the phone was locked; true tells the shell it may forget them. */
w.MalaJournal = (id: string, j: string) => { keepFields(); st.takeJournal(id, j); shownFor = ''; if (st.S.lang) render(true); return true; };
/** Result of the locked test: how many presses arrived, and the facts to photograph if none did. */
w.MalaTest = (n: number, facts: string) => { dialog('<h2>' + t('test') + '</h2><p class="' + (n ? 'yes' : 'no') + '">' + (n ? f('testok', num(n)) : t('testno')) + '</p>' + (n ? '' : '<div class="row">' + (nat.shell === 'android' ? btn('bg', 'chip on', IC.gear + ' ' + t('bg')) : '') + btn('dusk', 'chip on', IC.black + ' ' + t('dark')) + '</div>') + '<pre dir="ltr">' + esc(facts) + '</pre>', null); return true; };
/** Android back button. Returns false when the app should close. */
w.MalaBack = () => { if (dark) { setDark(false); return true; } if ($('dlg').style.display === 'block') { ACT.dno(''); return true; } if (location.hash && view !== 'today') { goBack(); return true; } return false; };

$('pocket').innerHTML = IC.black; $('lis').innerHTML = IC.sound; $('vc').innerHTML = '<i></i>' + IC.mic; $('close').innerHTML = IC.back; $('ear').innerHTML = IC.help;
$('amb').onclick = () => ACT.sounds('');
const nv: any = navigator; let shown = '', hid = 0;
/** After the first drawing, which brings the style sheet and with it the letters. The first page waits for the letters of its language, half a second at most: a page that is drawn twice jumps under the finger. */
function steady(): void {
  const F = (document as any).fonts, a = $('app').style; if (view !== 'today' || !st.S.lang || !F || !F.load || !w.Promise) return; const x = t('today') + t('cancel') + 'A1', go = () => { a.visibility = ''; }; if (F.check('400 16px Anek', x) && F.check('600 16px Anek', x)) return;
  a.visibility = 'hidden'; setTimeout(go, 500); w.Promise.all([F.load('400 16px Anek', x), F.load('600 16px Anek', x)]).then(go, go);
}
st.recover(() => {
  st.begin(); chooseNight(st.S.th || 0); onNight(() => { if (st.S.lang && !st.S.th) { if (view === 'japa') paint(T(), ground(st.cur())); else render(true); } }); if (st.S.seen && !st.S.tour) { st.S.tour = 9; st.saveS(); } setLang(st.S.lang || guess((navigator as any).languages || [navigator.language || 'en']), st.S.dig);
  if (!st.S.trad && st.shelf().length) { const p = st.cur() || st.shelf()[0]; st.S.trad = p.d[0] ? ent(p.d[0]).T : 'other'; st.saveS(); }        // came from 0.2, which had no home faith
  ask = st.U.l.length > 1 && !st.P.some(p => Date.now() - p.u < 180000);       // the page may have been rebuilt in the middle of counting: then nobody is asked
  if (st.S.amb) { st.S.amb = ''; st.saveS(); }             // a fresh start is silent; the icon must say so
  nat.ambient(''); shown = sel = today(); mon = sel.slice(0, 6); if (/^#(edit|mants|who|path|sect|person)$/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); trail[0] = location.hash.slice(1); unit(); render(); steady(); nat.ready();
  if (nv.storage && nv.storage.persist && st.P.length) nv.storage.persist();
});
/** Back on screen: a new day may have begun, and browsers drop the "stay awake" lock whenever the page is hidden. */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hid = Date.now(); faceOff(); vo.hush(); if (nat.shell === 'web' && ear0.active()) { ear0.stop(); const p = st.cur(); if (p) voiceShow(p); } return; } if (view === 'japa' && !dark) faceOn(); if (!st.S.lang) return; if (dark) setDark(true);
  if (st.U.l.length > 1 && hid && Date.now() - hid > 18e5 && view !== 'japa' && view !== 'edit' && view !== 'person') { ask = true; swap(''); return; }      // put away for half an hour: somebody else may have picked it up
  const k = today(); if (k !== shown) { shown = k; if (view !== 'edit') render(); else session(); } else if (view === 'today') render(true);
});
if (nat.shell === 'web' && nv.serviceWorker && location.protocol === 'https:' || location.hostname === 'localhost' && nv.serviceWorker) nv.serviceWorker.register('sw.js');
