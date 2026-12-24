import { Practice, Log, replay } from './engine';
export interface Folder { id: string; nm: string; ic: number }
export interface Settings { lang: string; trad: string; dig: number; snd: number; vib: number; vol: number; swap: number; lock: number; amb: string; cur: string; fs: Folder[]; jr: number; seen: number }
const D: Settings = { lang: '', trad: '', dig: -1, snd: 0, vib: 1, vol: 1, swap: 0, lock: 1, amb: '', cur: '', fs: [], jr: 0, seen: 0 };
export let S: Settings = D, P: Practice[] = [], LOG: Log = {};
export let failed = false;                                          // storage refused a write
const ls = (): Storage | null => { try { return window.localStorage; } catch (e) { return null; } };
function put(k: string, v: any): void { try { ls()!.setItem('m.' + k, typeof v === 'string' ? v : JSON.stringify(v)); failed = false; } catch (e) { failed = true; } }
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
  const seen: { [m: string]: 1 } = {};
  for (const d in LOG) if (!seen[d.slice(0, 6)]) { seen[d.slice(0, 6)] = 1; saveCount(p, d); }
  return n;
}
export function exportAll(): string { const o: any = { app: 'mala', v: 1 }; const l = ls()!; keys('').forEach(k => { o[k] = l.getItem('m.' + k); }); return JSON.stringify(o); }
export function importAll(text: string): boolean {
  try {
    const o = JSON.parse(text); if (o.app !== 'mala' || !o.s) return false;
    for (const k in o) if (/^(s$|[pli]\.)/.test(k) && typeof o[k] === 'string') { if (!/^i\./.test(k)) JSON.parse(o[k]); }
    const l = ls()!; keys('').forEach(k => l.removeItem('m.' + k));
    for (const k in o) if (/^(s$|[pli]\.)/.test(k) && typeof o[k] === 'string') l.setItem('m.' + k, o[k]);
    load(); return true;
  } catch (e) { return false; }
}
