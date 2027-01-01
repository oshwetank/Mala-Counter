// What is special today inside the person's own tradition, and what in the others. Facts and sources: data/paths.json, docs/research/traditions.md
import * as cal from './cal';
import * as sky from './sky';
import { Path, PathDay, PATHS, ent } from './data';
import { Named, lang } from './i18n';
import { FEST } from './days';
import { S } from './store';
/** One thing to show: its name (none = the weekday itself), the deities it belongs to, its weight, 0 for a weekday. */
export interface Special { nm: Named | null; d: string[]; big: number }
/** The path the person chose; "all" stands for everybody who did not choose. */
export const path = (id?: string): Path | undefined => { const k = id || S.path || 'all'; return PATHS.filter(p => p.i === k)[0]; };
export const inside = (p: Path, id: string) => p.i === 'all' || p.m.indexOf(id) >= 0 || p.o.indexOf(id) >= 0;
/** Days of all Hindus, whatever deity our calendar draws beside them. */
const SHARED = /^(Diwali|Vijayadashami|Mesha|Makar|Holi|Raksha|Guru Purnima|Sarva|Pitru|Amavasya)/;
export function special(T: string, noon: number): { own: Special[]; other: Special[] } {
  const F = cal.fests(T, noon), own: Special[] = [], other: Special[] = [], P = T === 'hindu' ? path() : undefined;
  if (!P) { F.forEach(f => own.push({ nm: f, d: f.d && ent(f.d).i ? [f.d] : [], big: f.big })); return { own, other }; }
  const p = cal.pan(noon), i = p.tithi[0].i, day = new Date(noon).getDay(), has = (ids: string[]) => ids.filter(x => !!ent(x).i);
  F.forEach(f => {
    const r = P.d.filter(x => x.f === f.e)[0], z: Special = { nm: r ? { s: r.s, e: r.e, u: f.u, N: f.N } : f, d: has(r ? r.d : f.d ? [f.d] : []), big: f.big };
    (r || !f.d || SHARED.test(f.e) || inside(P, f.d) ? own : other).push(z);
  });
  if ((p.m === 0 || p.m === 6) && i > 0 && i < 9 && !p.adhik) {                 // the nine nights go on after the day that begins them
    const n = FEST.filter(f => f.T === 'h' && f.t === 0 && f.m === p.m)[0], cut = (s: string) => s.split(' · ')[0]; (P.i === 'shakta' || P.i === 'smarta' || P.i === 'all' ? own : other).push({ nm: { s: cut(n.s), e: cut(n.e), u: n.u }, d: ['durga'], big: 2 });
  }
  const wd = (r: PathDay) => r.w === 5 && r.d[0] === 'lakshmi' && lang() === 'bn' ? 4 : r.w;                // in Bengal her day is Thursday: docs/research/traditions.md
  const same = (d: string[], a: Special[]) => a.some(x => x.d.some(y => d.indexOf(y) >= 0));
  P.d.forEach(r => { const d = has(r.d); if (r.t && r.t.indexOf(i) >= 0 && !same(d, own)) own.push({ nm: r, d, big: 1 }); });
  own.sort((a, b) => b.big - a.big); other.sort((a, b) => b.big - a.big);
  P.d.forEach(r => { const d = has(r.d); if (wd(r) === day && !same(d, own)) own.push({ nm: null, d, big: 0 }); });
  if (P.i !== 'all' && !other.length) { const w = path('all')!.d.filter(r => wd(r) === day)[0]; if (w && !inside(P, w.d[0])) other.push({ nm: null, d: has(w.d), big: 0 }); }
  return { own, other };
}
/** The next day that belongs to one of these deities, a weekday of theirs as well; for other faiths the next festival of theirs. */
export function coming(T: string, noon: number, ids: string[]): { in: number; s: Special } | null {
  const x = new Date(noon); for (let i = 1; i < 32; i++) { const a = special(T, sky.noonOf(x.getFullYear(), x.getMonth(), x.getDate() + i)), o = a.own.concat(a.other).filter(y => y.d.some(d => ids.indexOf(d) >= 0))[0]; if (o) return { in: i, s: o }; }
  return null;
}
