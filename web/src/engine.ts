// Pure counting logic. No DOM, no storage: the same rules are mirrored in Counter.java and Counter.swift.
export interface Practice {
  id: string; d: string[];          // deities this japa is offered to
  t: string; la?: string;           // mantra text, romanisation
  ph?: number;                      // k+1 = follows the ordered phases of the deity's k-th prayer (tasbih, rosary); 0 = one mantra throughout
  ml: string; n: number;            // bead material, beads per round
  f: string;                        // folder id, '' = none
  g: number;                        // daily goal in rounds, 0 = none
  v: number;                        // sankalp: lifetime target in counts, 0 = none
  vd?: number; vs?: number; v0?: number; // sankalp: in how many days (0 = open), its first day yyyymmdd, lifetime count when it began
  sp?: number;                      // own pace, ms for one bead
  p: number;                        // position in the current round, 0..n-1
  r: number;                        // rounds completed, lifetime (its parity gives the pulling direction)
  c: number;                        // counts, lifetime
  nm?: string; im?: string;         // own name, own picture key (the one that stands for this mala in lists)
  ims?: string[]; sl?: string;      // all own pictures; what the counting screen shows when it is neither `im` nor the deity: 'y0' = yantra of the first deity, 'd1' = second deity
  wd?: number;                      // weekdays it is offered on, bit 0 = Sunday; 0 or none = every day
  col?: number; to?: number;        // ground colour chosen for it (0 = the deity's own); which direction the compass shows: 0 = the custom, 1 .. = a temple of the deity
  x?: number;                       // 1 = removed from the shelf; history is kept
  u: number;                        // last used, ms
}
export type Day = { [practiceId: string]: [number, number] }; // [counts, rounds]
export type Log = { [yyyymmdd: string]: Day };

export function dayKey(ms: number): string {
  const d = new Date(ms), z = (n: number) => (n < 10 ? '0' : '') + n;
  return '' + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate());
}

/** One bead forward or back. Returns 0 = nothing, 1 = bead, 2 = round completed, -1 = bead back, -2 = back across the guru bead. */
export function step(q: Practice, log: Log, dir: number, ms: number): number {
  const k = dayKey(ms);
  if (dir > 0) {
    const e = (log[k] || (log[k] = {}))[q.id] || (log[k][q.id] = [0, 0]);
    e[0]++; q.c++; q.u = ms;
    if (++q.p >= q.n) { q.p = 0; q.r++; e[1]++; return 2; }
    return 1;
  }
  const e = log[k] && log[k][q.id];
  if (!e || e[0] <= 0) return 0;            // undo never reaches into an earlier day
  e[0]--; q.c--;
  let res = -1;
  if (q.p === 0) { q.p = q.n - 1; q.r--; if (e[1] > 0) e[1]--; res = -2; } else q.p--;
  if (!e[0] && !e[1]) { delete log[k][q.id]; let any = false; for (const _ in log[k]) { any = true; break; } if (!any) delete log[k]; }
  return res;
}

/** Applies counts made natively while the screen was locked: "ms:+1" items, in order. */
export function replay(q: Practice, log: Log, journal: string): number {
  let n = 0;
  const a = journal.split(',');
  for (let i = 0; i < a.length; i++) {
    const m = /^(\d+):([+-])$/.exec(a[i]);
    if (m && step(q, log, m[2] === '+' ? 1 : -1, +m[1])) n++;
  }
  return n;
}

export interface Phase { t: string; la?: string; n: number }
export function phaseAt(ph: Phase[], pos: number): { i: number; left: number; at: number } {
  let s = 0;
  for (let i = 0; i < ph.length; i++) { if (pos < s + ph[i].n) return { i, left: s + ph[i].n - pos, at: pos - s }; s += ph[i].n; }
  return { i: ph.length - 1, left: 0, at: 0 };
}

export interface Tally { c: number; r: number }
export function sum(log: Log, from: string, to: string, ok?: (id: string) => boolean): Tally {
  const o = { c: 0, r: 0 };
  for (const k in log) if (k >= from && k <= to) for (const id in log[k]) if (!ok || ok(id)) { o.c += log[k][id][0]; o.r += log[k][id][1]; }
  return o;
}
