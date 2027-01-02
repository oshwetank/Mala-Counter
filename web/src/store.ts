import { Practice, Log, replay, dayKey } from './engine';
import { keep, kept } from './native';
export interface Folder { id: string; nm: string; ic: number }
export interface Settings { lang: string; trad: string; dig: number; snd: number; vib: number; vol: number; swap: number; lock: number; amb: string; cur: string; fs: Folder[]; jr: number; seen: number; city: string; hij: number; mas: number; tour: number; mute: number; trads: string; ps: { [T: string]: string }; la: number; lo: number; h1: number; h2: number; h3: number; th: number; vc: number; er: { [h: string]: string[] }; rc: { [h: string]: number } }          // trads = several faiths, joined by commas ('' = only the one in trad); ps = the traditions within each faith, 'all' or joined by commas; la, lo = the place of the phone, kept here and nowhere else; h3 = direction put away; h1, h2 = "special today" put away: of the own tradition, of the others
const D: Settings = { lang: '', trad: '', dig: -1, snd: 0, vib: 1, vol: 1, swap: 0, lock: 1, amb: '', cur: '', fs: [], jr: 0, seen: 0, city: '', hij: 0, mas: 0, tour: 0, mute: 0, trads: '', ps: {}, la: 0, lo: 0, h1: 0, h2: 0, h3: 0, th: 0, vc: 0, er: {}, rc: {} };
export let S: Settings = D, P: Practice[] = [], LOG: Log = {};
export let failed = false;                                          // storage refused a write
const ls = (): Storage | null => { try { return window.localStorage; } catch (e) { return null; } };
/** Order of writing, stored beside the data (not in backups): tells which of the two copies is the newer one. */
function next(): number { let n = Date.now(); try { const l = ls()!; n = Math.max(n, (+l.getItem('mseq')! || 0) + 1); l.setItem('mseq', '' + n); } catch (e) { /* full */ } return n; }
/* ---- several people on one phone ----
 * The first person keeps the names used before there were profiles: s, p.*, l.*, i.*. Everybody else has the same names behind "u<id>.".
 * "u" is the list of people and who was here last; it exists only once there are two. */
export interface Person { id: string; nm: string; s: number; im?: string }          // s = which of the ready-made faces
export let U: { l: Person[]; cur: string } = { l: [], cur: '' };
let pre = '';
const preOf = (id: string) => id ? 'u' + id + '.' : '';
export const me = (): Person => U.l.filter(x => preOf(x.id) === pre)[0] || { id: '', nm: '', s: 0 };
function raw(k: string, v: any): void { const s = typeof v === 'string' ? v : JSON.stringify(v); try { ls()!.setItem('m.' + k, s); failed = false; } catch (e) { failed = true; } keep(k, s, next()); }
const put = (k: string, v: any) => raw(pre + k, v);
/** Before anything is shown: if the app was killed before the browser wrote its data down, the second copy is newer and comes back. */
export function recover(done: () => void): void {
  kept(K => {
    const l = ls(); if (K && l) try {
      let top = 0; for (const k in K) top = Math.max(top, K[k][0]);
      if (!top) { const n = next(); every().forEach(k => keep(k, l.getItem('m.' + k), n)); }
      else if (top > (+l.getItem('mseq')! || 0)) { every().forEach(k => { if (!K[k]) l.removeItem('m.' + k); }); for (const k in K) l.setItem('m.' + k, K[k][1]); l.setItem('mseq', '' + top); }
    } catch (e) { failed = true; }
    done();
  });
}
/** Own pictures that no mala uses any more would slowly fill the phone's small store. */
export function tidy(): void { const used: { [k: string]: 1 } = {}; if (me().im) used['i.' + me().im] = 1; P.forEach(p => { if (p.im) used['i.' + p.im] = 1; (p.ims || []).forEach(k => { used['i.' + k] = 1; }); }); keys('i.').forEach(k => { if (!used[k]) drop(pre + k); }); }
function drop(k: string): void { ls()!.removeItem('m.' + k); keep(k, null, 0); }
function get(k: string): any { try { const s = ls()!.getItem('m.' + pre + k); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
/** Everything of this app, of all people. */
function every(): string[] { const o: string[] = [], l = ls(); if (l) for (let i = 0; i < l.length; i++) { const k = l.key(i)!; if (k.indexOf('m.') === 0) o.push(k.slice(2)); } return o; }
const OTHER = /^u(\w+\.|$)/;
/** What belongs to the person who is here, without the person's prefix. */
function keys(p: string): string[] { return every().filter(k => (pre || !OTHER.test(k)) && k.indexOf(pre + p) === 0).map(k => k.slice(pre.length)); }

/** Who is on this phone. Another tab may have changed the list, but never who sits at this page. */
function people(): void {
  let u: any = null; try { u = JSON.parse(ls()!.getItem('m.u') || 'null'); } catch (e) { /* none */ }
  U = u && u.l && u.l.length ? { l: u.l.slice(), cur: u.cur || '' } : { l: [{ id: '', nm: '', s: 0 }], cur: '' };
}
export const savePeople = () => raw('u', U);
/** At the start: the person who was here last. */
export function begin(): void { people(); const c = U.l.filter(x => x.id === U.cur)[0] || U.l[0]; U.cur = c.id; pre = preOf(c.id); load(); tidy(); }
export function open(id: string): void { U.cur = id; if (U.l.length > 1) savePeople(); pre = preOf(id); load(); }
/** A new person starts with nothing but a language. */
export function addPerson(nm: string, s: number): Person { const x: Person = { id: newId(), nm, s }, l = S.lang; U.l.push(x); savePeople(); open(x.id); S.lang = l; saveS(); return x; }
/** The recordings of one person, by the hash of each mantra. */
export const recsOf = (id: string): string[] => { try { return Object.keys(JSON.parse(ls()!.getItem('m.' + preOf(id) + 's') || '{}').rc || {}); } catch (e) { return []; } };
export function dropPerson(id: string): void {
  if (U.l.length < 2) return; const q = preOf(id); every().forEach(k => { if (q ? k.indexOf(q) === 0 : !OTHER.test(k)) drop(k); });
  U.l = U.l.filter(x => x.id !== id); if (!U.l.some(x => x.id === U.cur)) U.cur = U.l[0].id; savePeople(); if (pre === q) { pre = preOf(U.cur); load(); }
}
export const face = (x: Person): string => { try { return x.im ? ls()!.getItem('m.' + preOf(x.id) + 'i.' + x.im) || '' : ''; } catch (e) { return ''; } };
export function saveFace(x: Person, id: string, url: string): void { raw(preOf(x.id) + 'i.' + id, url); if (!failed) { if (x.im) drop(preOf(x.id) + 'i.' + x.im); x.im = id; savePeople(); } }

const copy = (x: any): any => { const o: any = {}; for (const k in x) o[k] = x[k]; return o; };
export function load(): void {
  people(); if (!U.l.some(x => preOf(x.id) === pre)) pre = preOf(U.l[0].id);
  const s = get('s') || {}; S = {} as Settings; for (const k in D) (S as any)[k] = s[k] !== undefined ? s[k] : (D as any)[k]; S.fs = (S.fs || []).slice(); { const q: { [T: string]: string } = {}; for (const k in S.ps) q[k] = S.ps[k]; if (s.path && !q.hindu) q.hindu = s.path; S.ps = q; } S.er = copy(S.er); S.rc = copy(S.rc);       // up to 1.1 one tradition of Hindus stood in `path`
  P = []; LOG = {};
  keys('p.').forEach(k => { const p = get(k); if (p && p.id) P.push(p); });
  keys('l.').forEach(k => { const m = get(k); for (const d in m) LOG[d] = m[d]; });
  P.sort((a, b) => b.u - a.u);
}
export const saveS = () => put('s', S);
export const saveP = (p: Practice) => put('p.' + p.id, p);
/** Called on every bead: writes one practice and one month, never the whole history. */
export function saveCount(p: Practice, day: string): void {
  saveP(p); const m = day.slice(0, 6), o: Log = {}; for (const d in LOG) if (d.slice(0, 6) === m) o[d] = LOG[d]; put('l.' + m, o);
}
export const cur = (): Practice | null => byId(S.cur);
export function byId(id: string): Practice | null { for (let i = 0; i < P.length; i++) if (P[i].id === id) return P[i]; return null; }
export const shelf = () => P.filter(p => !p.x);
export function newId(): string { return Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); }
export const pic = (k: string): string => { try { return ls()!.getItem('m.' + pre + 'i.' + k) || ''; } catch (e) { return ''; } };
export const savePic = (k: string, url: string) => put('i.' + k, url);

/** Beads counted while locked. Entries carry their own time, so a repeated delivery is harmless. */
export function takeJournal(id: string, journal: string): number {
  const p = byId(id);
  if (!p) {                                                         // somebody else's mala: counted locked, then another person took the phone
    const was = { pre, S, P, LOG, U }; let n = 0;
    for (let i = 0; i < U.l.length; i++) { const q = preOf(U.l[i].id); if (q === was.pre || ls()!.getItem('m.' + q + 'p.' + id) === null) continue; pre = q; load(); if (byId(id)) n = takeJournal(id, journal); pre = was.pre; S = was.S; P = was.P; LOG = was.LOG; U = was.U; break; }
    return n;
  }
  const a = journal.split(',').filter(x => parseInt(x, 10) > S.jr); if (!a.length || !a[0]) return 0;
  const n = replay(p, LOG, a.join(',')); S.jr = parseInt(a[a.length - 1], 10); saveS();
  const seen: { [m: string]: 1 } = {};                             // the months touched, also one that an undo has emptied
  a.forEach(x => { const d = dayKey(parseInt(x, 10)), m = d.slice(0, 6); if (!seen[m]) { seen[m] = 1; saveCount(p, d); } });
  return n;
}
/** The whole phone when several people use it; a single person's copy looks as it always did. */
/** The saved file may be passed on, so the exact place is left out of it. */
const noPlace = (k: string, v: string | null) => { if (!v || !/(^|\.)s$/.test(k)) return v; try { const s = JSON.parse(v); delete s.la; delete s.lo; delete s.rc; if (s.city === 'here') delete s.city; return JSON.stringify(s); } catch (e) { return v; } };
export function exportAll(): string { const o: any = { app: 'mala', v: 1 }, l = ls()!; if (U.l.length > 1) every().forEach(k => { o[k] = noPlace(k, l.getItem('m.' + k)); }); else keys('').forEach(k => { o[k] = noPlace(k, l.getItem('m.' + pre + k)); }); return JSON.stringify(o); }
const WORD = /^[\w-]{0,60}$/, LIST = /^[\w,-]{0,400}$/, KEY = /^m\.(u|(?:u[A-Za-z0-9]{1,20}\.)?(?:s|p\.[\w-]{1,60}|l\.\d{6}|i\.[\w-]{1,60}))$/;
/** A backup is a file from outside: anything that is not exactly our own shape is refused, because parts of it end up in the page. */
function sound(k: string, v: any): boolean {
  if (typeof v !== 'string') return false; const all = k === 'u'; k = k.replace(/^u\w+\./, '');
  if (k.charAt(0) === 'i') return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(v);
  const o = JSON.parse(v); if (!o || typeof o !== 'object') return false;
  const words = (a: any[]) => a.every(x => x === undefined || (typeof x === 'string' && WORD.test(x))), nums = (a: any[]) => a.every(x => x === undefined || (typeof x === 'number' && isFinite(x)));
  if (all) return Array.isArray(o.l) && o.l.length > 0 && words([o.cur]) && o.l.every((x: any) => x && /^[A-Za-z0-9]{0,20}$/.test(x.id) && words([x.im]) && nums([x.s]) && typeof x.nm === 'string');
  if (k === 's') return words([o.lang, o.trad, o.amb, o.cur, o.city, o.path]) && (o.trads === undefined || (typeof o.trads === 'string' && LIST.test(o.trads))) && (o.ps === undefined || (!!o.ps && typeof o.ps === 'object' && Object.keys(o.ps).every(x => WORD.test(x) && typeof o.ps[x] === 'string' && LIST.test(o.ps[x])))) && (o.er === undefined || (!!o.er && typeof o.er === 'object' && Object.keys(o.er).every(x => WORD.test(x) && Array.isArray(o.er[x]) && o.er[x].every((y: any) => typeof y === 'string' && /^[A-[]{2,400}$/.test(y))))) && nums([o.vc, o.la, o.lo, o.h3, o.tour, o.mute, o.h1, o.h2, o.dig, o.snd, o.vib, o.vol, o.swap, o.lock, o.jr, o.seen, o.hij, o.mas]) && (!o.fs || (Array.isArray(o.fs) && o.fs.every((f: any) => words([f.id]) && nums([f.ic]) && typeof f.nm === 'string')));
  if (k.charAt(0) === 'p') return 'p.' + o.id === k && Array.isArray(o.d) && (o.ims === undefined || Array.isArray(o.ims)) && words(o.d.concat([o.ml, o.f, o.im, o.sl], o.ims || [])) && nums([o.col, o.to, o.wd, o.n, o.g, o.v, o.p, o.r, o.c, o.u, o.x, o.ph, o.vd, o.vs, o.v0, o.sp]) && o.n >= 1 && o.n <= 1008 && o.n % 1 === 0 && o.p >= 0 && o.p < o.n && o.p % 1 === 0 && typeof o.t === 'string' && (!o.la || typeof o.la === 'string') && (!o.nm || typeof o.nm === 'string');
  for (const d in o) { if (!/^\d{8}$/.test(d)) return false; for (const id in o[d]) if (!WORD.test(id) || !Array.isArray(o[d][id]) || !nums(o[d][id])) return false; }
  return true;
}
/** All or nothing: if the phone refuses a write half-way, the old data comes back. */
export function importAll(text: string): boolean {
  let o: any, whole = false; const l = ls(); if (!l) return false;
  try { o = JSON.parse(text); if (o.app !== 'mala' || !(o.s || o.u)) return false; whole = !!o.u; if (whole && !JSON.parse(o.u).l.every((x: any) => !!o[preOf(x.id) + 's'])) return false; if (!whole) for (const k in o) if (OTHER.test(k)) return false; for (const k in o) if (k !== 'app' && k !== 'v' && (!KEY.test('m.' + k) || !sound(k, o[k]))) return false; } catch (e) { return false; }
  const q = whole ? '' : pre, mine = () => whole ? every() : keys('').map(k => pre + k); if (!whole) { const n: any = { app: 1, v: 1 }; for (const k in o) if (k !== 'app' && k !== 'v') n[q + k] = o[k]; o = n; }
  const old: { [k: string]: string } = {}, wipe = () => mine().forEach(k => l.removeItem('m.' + k)); mine().forEach(k => { old[k] = l.getItem('m.' + k)!; });
  let ok = true;
  try { wipe(); for (const k in o) if (k !== 'app' && k !== 'v') l.setItem('m.' + k, o[k]); } catch (e) { ok = false; wipe(); for (const k in old) l.setItem('m.' + k, old[k]); }
  if (ok) { const n = next(); for (const k in old) if (o[k] === undefined) keep(k, null, 0); for (const k in o) if (k !== 'app' && k !== 'v') keep(k, o[k], n); }
  if (ok && whole) begin(); else load(); return ok;
}
