import { Practice, Log, replay, dayKey } from './engine';
import { keep, kept } from './native';
export interface Folder { id: string; nm: string; ic: number }
export interface Settings { lang: string; trad: string; dig: number; snd: number; vib: number; vol: number; swap: number; lock: number; amb: string; cur: string; fs: Folder[]; jr: number; seen: number; city: string; hij: number; mas: number }
const D: Settings = { lang: '', trad: '', dig: -1, snd: 0, vib: 1, vol: 1, swap: 0, lock: 1, amb: '', cur: '', fs: [], jr: 0, seen: 0, city: '', hij: 0, mas: 0 };
export let S: Settings = D, P: Practice[] = [], LOG: Log = {};
export let failed = false;                                          // storage refused a write
const ls = (): Storage | null => { try { return window.localStorage; } catch (e) { return null; } };
/** Order of writing, stored beside the data (not in backups): tells which of the two copies is the newer one. */
function next(): number { let n = Date.now(); try { const l = ls()!; n = Math.max(n, (+l.getItem('mseq')! || 0) + 1); l.setItem('mseq', '' + n); } catch (e) { /* full */ } return n; }
function put(k: string, v: any): void { const s = typeof v === 'string' ? v : JSON.stringify(v); try { ls()!.setItem('m.' + k, s); failed = false; } catch (e) { failed = true; } keep(k, s, next()); }
/** Before anything is shown: if the app was killed before the browser wrote its data down, the second copy is newer and comes back. */
export function recover(done: () => void): void {
  kept(K => {
    const l = ls(); if (K && l) try {
      let top = 0; for (const k in K) top = Math.max(top, K[k][0]);
      if (!K['s']) { const n = next(); keys('').forEach(k => keep(k, l.getItem('m.' + k), n)); }
      else if (top > (+l.getItem('mseq')! || 0)) { keys('').forEach(k => { if (!K[k]) l.removeItem('m.' + k); }); for (const k in K) l.setItem('m.' + k, K[k][1]); l.setItem('mseq', '' + top); }
    } catch (e) { failed = true; }
    done();
  });
}
/** Own pictures that no mala uses any more would slowly fill the phone's small store. */
export function tidy(): void { const used: { [k: string]: 1 } = {}; P.forEach(p => { if (p.im) used['i.' + p.im] = 1; (p.ims || []).forEach(k => { used['i.' + k] = 1; }); }); keys('i.').forEach(k => { if (!used[k]) { ls()!.removeItem('m.' + k); keep(k, null, 0); } }); }
function get(k: string): any { try { const s = ls()!.getItem('m.' + k); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
function keys(p: string): string[] { const o: string[] = [], l = ls(); if (l) for (let i = 0; i < l.length; i++) { const k = l.key(i)!; if (k.indexOf('m.' + p) === 0) o.push(k.slice(2)); } return o; }

export function load(): void {
  const s = get('s') || {}; S = {} as Settings; for (const k in D) (S as any)[k] = s[k] !== undefined ? s[k] : (D as any)[k]; S.fs = (S.fs || []).slice();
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
export const pic = (k: string): string => { try { return ls()!.getItem('m.i.' + k) || ''; } catch (e) { return ''; } };
export const savePic = (k: string, url: string) => put('i.' + k, url);

/** Beads counted while locked. Entries carry their own time, so a repeated delivery is harmless. */
export function takeJournal(id: string, journal: string): number {
  const p = byId(id); if (!p) return 0;
  const a = journal.split(',').filter(x => parseInt(x, 10) > S.jr); if (!a.length || !a[0]) return 0;
  const n = replay(p, LOG, a.join(',')); S.jr = parseInt(a[a.length - 1], 10); saveS();
  const seen: { [m: string]: 1 } = {};                             // the months touched, also one that an undo has emptied
  a.forEach(x => { const d = dayKey(parseInt(x, 10)), m = d.slice(0, 6); if (!seen[m]) { seen[m] = 1; saveCount(p, d); } });
  return n;
}
export function exportAll(): string { const o: any = { app: 'mala', v: 1 }; const l = ls()!; keys('').forEach(k => { o[k] = l.getItem('m.' + k); }); return JSON.stringify(o); }
const WORD = /^[\w-]{0,60}$/, KEY = /^m\.(s|p\.[\w-]{1,60}|l\.\d{6}|i\.[\w-]{1,60})$/;
/** A backup is a file from outside: anything that is not exactly our own shape is refused, because parts of it end up in the page. */
function sound(k: string, v: any): boolean {
  if (typeof v !== 'string') return false;
  if (k.charAt(0) === 'i') return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(v);
  const o = JSON.parse(v); if (!o || typeof o !== 'object') return false;
  const words = (a: any[]) => a.every(x => x === undefined || (typeof x === 'string' && WORD.test(x))), nums = (a: any[]) => a.every(x => x === undefined || (typeof x === 'number' && isFinite(x)));
  if (k === 's') return words([o.lang, o.trad, o.amb, o.cur, o.city]) && nums([o.dig, o.snd, o.vib, o.vol, o.swap, o.lock, o.jr, o.seen, o.hij, o.mas]) && (!o.fs || (Array.isArray(o.fs) && o.fs.every((f: any) => words([f.id]) && nums([f.ic]) && typeof f.nm === 'string')));
  if (k.charAt(0) === 'p') return 'p.' + o.id === k && Array.isArray(o.d) && (o.ims === undefined || Array.isArray(o.ims)) && words(o.d.concat([o.ml, o.f, o.im, o.sl], o.ims || [])) && nums([o.n, o.g, o.v, o.p, o.r, o.c, o.u, o.x, o.ph, o.vd, o.vs, o.v0, o.sp]) && o.n >= 1 && o.n <= 1008 && o.n % 1 === 0 && o.p >= 0 && o.p < o.n && o.p % 1 === 0 && typeof o.t === 'string' && (!o.la || typeof o.la === 'string') && (!o.nm || typeof o.nm === 'string');
  for (const d in o) { if (!/^\d{8}$/.test(d)) return false; for (const id in o[d]) if (!WORD.test(id) || !Array.isArray(o[d][id]) || !nums(o[d][id])) return false; }
  return true;
}
/** All or nothing: if the phone refuses a write half-way, the old data comes back. */
export function importAll(text: string): boolean {
  let o: any; const l = ls(); if (!l) return false;
  try { o = JSON.parse(text); if (o.app !== 'mala' || !o.s) return false; for (const k in o) if (k !== 'app' && k !== 'v' && (!KEY.test('m.' + k) || !sound(k, o[k]))) return false; } catch (e) { return false; }
  const old: { [k: string]: string } = {}, wipe = () => keys('').forEach(k => l.removeItem('m.' + k)); keys('').forEach(k => { old[k] = l.getItem('m.' + k)!; });
  let ok = true;
  try { wipe(); for (const k in o) if (k !== 'app' && k !== 'v') l.setItem('m.' + k, o[k]); } catch (e) { ok = false; wipe(); for (const k in old) l.setItem('m.' + k, old[k]); }
  if (ok) { const n = next(); for (const k in old) if (o[k] === undefined) keep(k, null, 0); for (const k in o) if (k !== 'app' && k !== 'v') keep(k, o[k], n); }
  load(); return ok;
}
