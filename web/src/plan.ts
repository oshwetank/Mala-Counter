// A long sankalp, cut into days. Pure arithmetic, tested in test/plan.test.mjs.
import { Practice, Log, dayKey } from './engine';
/** Whole days from one yyyymmdd to another. */
export function days(a: string, b: string): number { const d = (k: string) => Date.UTC(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6)); return Math.round((d(b) - d(a)) / 864e5); }
export function plusDays(k: string, n: number): string { return dayKey(new Date(+k.slice(0, 4), +k.slice(4, 6) - 1, +k.slice(6) + n, 12).getTime()); }
export interface Plan { done: number; left: number; day: number; of: number; malas: number; today: number; end: string; step: number; steps: number[] }
/** Malas needed each day for `count` repetitions in `d` days. */
export const perDay = (count: number, n: number, d: number) => Math.max(1, Math.ceil(count / n / Math.max(1, d)));
/**
 * Where a vow stands today. What is left is always spread over the days that are left, so a missed day makes the next ones a little longer
 * and never breaks anything. Today's share is fixed in the morning: it does not shrink while you count.
 */
export function plan(p: Practice, log: Log, today: string): Plan | null {
  if (!p.v) return null;
  const start = p.vs ? '' + p.vs : today, of = p.vd || 0, gone = Math.max(0, days(start, today)), done = Math.max(0, p.c - (p.v0 || 0)), t = ((log[today] || {})[p.id] || [0, 0])[0], now = Math.min(t, done);
  const before = Math.max(0, p.v - (done - now)), rest = Math.max(1, of - gone), malas = of ? Math.ceil(before / p.n / rest) : p.g || 1;
  const left = Math.max(0, p.v - done), steps = ladder(p.v); let step = 0; while (step < steps.length && done >= steps[step]) step++;
  return { done, left, day: gone + 1, of, malas: Math.max(before ? 1 : 0, malas), today: now, end: of ? plusDays(start, Math.max(of, gone + 1) - 1) : left ? plusDays(today, Math.ceil(left / p.n / Math.max(1, p.g || 1))) : today, step, steps };
}
/** Resting places on the way: round numbers people already count in, never more than nine. */
export function ladder(v: number): number[] {
  const o: number[] = [], c = [108, 1008, 5000, 11000, 25000, 50000, 75000, 100000, 125000, 250000, 500000, 700000, 1000000, 2400000, 5000000, 10000000, 35000000, 130000000];
  for (let i = 0; i < c.length; i++) if (c[i] < v * .95) o.push(c[i]);
  while (o.length > 8) o.shift(); o.push(v); return o;
}
/** Seconds for one repetition: the user's own pace once it is known, until then a guess from the length of the text. */
export function pace(p: Practice): number { return p.sp && p.sp > 0 ? p.sp / 1000 : Math.max(.8, Math.min(60, .5 + p.t.replace(/[\s\u0300-\u036f\u093e-\u094d।॥•]/g, '').length * .17)); }
/** Learns the pace from the gap between two beads; pauses are left out. */
export function learn(p: Practice, gap: number): void { if (gap < 250 || gap > 45000) return; const s = p.sp || pace(p) * 1000; if (gap < s * 4) p.sp = Math.round(s + (gap - s) * .06); }
