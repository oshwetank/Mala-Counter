// What is special today inside the person's own tradition, and what in the others. Facts and sources: data/paths.json, docs/research/traditions.md
import * as cal from './cal';
import * as sky from './sky';
import { Path, PathDay, PATHS, ent } from './data';
import { Named, lang } from './i18n';
import { FEST } from './days';
import { S } from './store';
/** One thing to show: its name (none = the weekday itself), the deities it belongs to, its weight, 0 for a weekday. */
export interface Special { nm: Named | null; d: string[]; big: number }
/** The traditions a faith offers. Sikhs are not asked: the prayer is one, and a list would only divide (docs/research/sects.md). */
export const offers = (T: string): Path[] => PATHS.filter(p => p.T === T && p.i !== 'all');
/** What the person chose within this faith: [] = all, or nothing was asked. */
export const chosen = (T: string): string[] => { const k = (S.ps && S.ps[T]) || ''; return k && k !== 'all' ? k.split(',').filter(i => PATHS.some(p => p.i === i && p.T === T)) : []; };
/** One path out of the several that somebody follows: the first ones of each in turn, and the days of all. */
export function path(T: string): Path | undefined {
  const l = chosen(T), a = PATHS.filter(p => p.T === T && l.indexOf(p.i) >= 0); if (!a.length) return T === 'hindu' ? PATHS.filter(p => p.i === 'all')[0] : undefined; if (a.length < 2) return a[0];
  const m: string[] = [], o: string[] = [], d: PathDay[] = [], put = (x: string[], i: string) => { if (i && x.indexOf(i) < 0) x.push(i); };
  for (let i = 0; i < 14; i++) a.forEach(p => put(m, p.m[i])); a.forEach(p => p.o.forEach(i => { if (m.indexOf(i) < 0) put(o, i); }));
  a.forEach(p => p.d.forEach(x => { const had = d.filter(y => y.f ? y.f === x.f : y.w === x.w && '' + y.t === '' + x.t && y.s === x.s)[0]; if (had) had.d = had.d.concat(x.d.filter(i => had.d.indexOf(i) < 0)); else { const c: any = {}; for (const k in x) c[k] = (x as any)[k]; d.push(c); } }));
  return { i: a.map(p => p.i).join(), T, p: a[0].p, m, o, d, s: a.map(p => p.s).join(' · '), e: a.map(p => p.e).join(' · '), u: a.map(p => p.u || p.e).join(' · ') };
}
const has1 = (p: Path, k: string) => p.i.split(',').indexOf(k) >= 0;
export const inside = (p: Path, id: string) => p.i === 'all' || p.m.indexOf(id) >= 0 || p.o.indexOf(id) >= 0;
/** Days of all Hindus, whatever deity our calendar draws beside them. */
const SHARED = /^(Diwali|Vijayadashami|Mesha|Makar|Holi|Raksha|Guru Purnima|Sarva|Pitru|Amavasya)/;
export function special(T: string, noon: number): { own: Special[]; other: Special[] } {
  const F = cal.fests(T, noon), own: Special[] = [], other: Special[] = [], P = T === 'hindu' ? path(T) : undefined;
  if (!P) { F.forEach(f => own.push({ nm: f, d: f.d && ent(f.d).i ? [f.d] : [], big: f.big })); return { own, other }; }
  const p = cal.pan(noon), i = p.tithi[0].i, day = new Date(noon).getDay(), has = (ids: string[]) => ids.filter(x => !!ent(x).i);
  F.forEach(f => {
    const r = P.d.filter(x => x.f === f.e)[0], z: Special = { nm: r ? { s: r.s, e: r.e, u: f.u, N: f.N } : f, d: has(r ? r.d : f.d ? [f.d] : []), big: f.big };
    (r || !f.d || SHARED.test(f.e) || inside(P, f.d) ? own : other).push(z);
  });
  if ((p.m === 0 || p.m === 6) && i > 0 && i < 9 && !p.adhik) {                 // the nine nights go on after the day that begins them
    const n = FEST.filter(f => f.T === 'h' && f.t === 0 && f.m === p.m)[0], cut = (s: string) => s.split(' · ')[0]; (has1(P, 'shakta') || has1(P, 'smarta') || has1(P, 'all') ? own : other).push({ nm: { s: cut(n.s), e: cut(n.e), u: n.u }, d: ['durga'], big: 2 });
  }
  const wd = (r: PathDay) => r.w === 5 && r.d[0] === 'lakshmi' && lang() === 'bn' ? 4 : r.w;                // in Bengal her day is Thursday: docs/research/traditions.md
  const same = (d: string[], a: Special[]) => a.some(x => x.d.some(y => d.indexOf(y) >= 0));
  P.d.forEach(r => { const d = has(r.d); if (r.t && r.t.indexOf(i) >= 0 && !same(d, own)) own.push({ nm: r, d, big: 1 }); });
  own.sort((a, b) => b.big - a.big); other.sort((a, b) => b.big - a.big);
  P.d.forEach(r => { const d = has(r.d); if (wd(r) === day && !same(d, own)) own.push({ nm: null, d, big: 0 }); });
  if (P.i !== 'all' && !other.length) { const w = PATHS.filter(x => x.i === 'all')[0].d.filter(r => wd(r) === day)[0]; if (w && !inside(P, w.d[0])) other.push({ nm: null, d: has(w.d), big: 0 }); }
  return { own, other };
}
/** The next day that belongs to one of these deities, a weekday of theirs as well; for other faiths the next festival of theirs. */
export function coming(T: string, noon: number, ids: string[]): { in: number; s: Special } | null {
  const x = new Date(noon); for (let i = 1; i < 32; i++) { const a = special(T, sky.noonOf(x.getFullYear(), x.getMonth(), x.getDate() + i)), o = a.own.concat(a.other).filter(y => y.d.some(d => ids.indexOf(d) >= 0))[0]; if (o) return { in: i, s: o }; }
  return null;
}
