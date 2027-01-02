// What a day asks for, in one or two words, and which way to sit. Every line has a source in docs/research/practice.md.
// Rules kept here: speak only inside the chosen faith; show, never forbid; no lucky days and no directions for Sikhs.
import * as cal from './cal';
import * as sky from './sky';
import { ent } from './data';
import { SEASON } from './days';
import { IC } from './icons';
export interface Guide { color: string; who: string; do: string[]; no: string[]; care: boolean }
const NAVA = ['orange', 'white', 'red', 'blue', 'yellow', 'green', 'grey'];
export function guide(T: string, noon: number, sects?: string[]): Guide {
  const g: Guide = { color: '', who: '', do: [], no: [], care: false }, day = new Date(noon).getDay(), D = (...a: string[]) => { a.forEach(x => { if (g.do.indexOf(x) < 0) g.do.push(x); }); }, N = (...a: string[]) => { a.forEach(x => { if (g.no.indexOf(x) < 0) g.no.push(x); }); };
  if (T === 'hindu') {
    const p = cal.pan(noon), i = p.tithi[0].i, t = i % 15 + 1, w = cal.week(T, day), f = cal.fests(T, noon)[0]; g.color = w ? w.c : ''; g.who = w ? w.d[0] : '';
    if ((p.m === 0 || p.m === 6) && i < 7 && !p.adhik) { g.color = NAVA[day]; g.who = 'durga'; }                  // the popular nine colours follow the weekday for the first seven days
    if (t === 11) { D('fast', 'mjapa'); N('grain'); g.who = 'vishnu'; }
    else if (i === 18) { D('fast', 'moonv'); g.who = 'ganesha'; } else if (i === 3) g.who = 'ganesha'; else if (i === 5) g.who = 'kartikeya';
    else if (t === 13) { D('psun'); g.who = 'shiva'; } else if (i === 28) { D('mjapa'); g.who = 'shiva'; }
    else if (i === 14) { D('bath', 'give'); g.who = 'satyanarayan'; } else if (i === 29) { D('anc', 'give'); if (p.m !== 6) N('newb'); g.who = ''; }
    if (p.m === 5 && i >= 15 && !p.adhik) { D('anc'); N('newb'); }                                                     // the fortnight of the ancestors
    if (f && f.d && f.big > 1) g.who = f.d;
  } else if (T === 'jain') {
    const t = cal.pan(noon).tithi[0].i % 15 + 1; if (t === 5 || t === 8 || t === 14) { D('fast', 'mjapa'); N('green'); }
  } else if (T === 'buddhist') { const i = cal.pan(noon).tithi[0].i; if (i === 14 || i === 29) { D('prec', 'mjapa'); } }
  else if (T === 'islam') {
    const h = cal.hijri(noon); if (day === 5) D('durood'); if (h.m === 8 || (h.m === 11 && h.d === 9) || (h.m === 0 && (h.d === 9 || h.d === 10) && !!sects && sects.join() === 'sunni')) D('fast');            // Ashura is a fast for many Sunnis and a day of mourning for Shias: said only to whoever chose the first alone
    if ((h.m === 9 && h.d === 1) || (h.m === 11 && h.d >= 10 && h.d <= 13)) N('fast');
  } else if (T === 'christian') {
    const e = Math.round((noon - cal.easter(new Date(noon).getFullYear())) / sky.DAY); g.color = SEASON[cal.season(noon)][3]; if (e === -46 || e === -2) { D('fast'); N('meat'); } else if (e > -46 && e < 0 && day === 5) N('meat');
  }
  if (g.who && !ent(g.who).i) g.who = ''; g.care = g.do.indexOf('fast') >= 0; return g;
}
/** Degrees from north. Hindu: east by day, west toward sunset, north at night. Jain: east, or north late in the day. Islam: along the great circle to the Kaaba. */
export function facing(T: string, now: number, c: { la: number; lo: number }, noon: number): { deg: number; qibla?: boolean } | null {
  if (T === 'islam') return { deg: sky.bearing(c, { la: 21.4225, lo: 39.8262 }), qibla: true };
  if (T !== 'hindu' && T !== 'jain') return null;
  const p = cal.pan(noon), H = 3600000; if (T === 'jain') return { deg: now > p.set - 2 * H ? 0 : 90 };
  return { deg: now > p.set - 2 * H && now < p.set + H ? 270 : now >= p.set + H || now < p.rise - 2 * H ? 0 : 90 };
}
/** One or two customs of the faith, for the welcome page. */
export function HOW(T: string): [string, string][] {
  const o: { [t: string]: [string, string][] } = { hindu: [[IC.turn, 't_meru'], [IC.f5, 't_offer']], jain: [[IC.turn, 't_meru'], [IC.f5, 't_any']], islam: [[IC.f5, 't_any']], sikh: [[IC.f0, 't_every']], buddhist: [[IC.f5, 't_merit']], christian: [[IC.f7, 't_sil']], other: [[IC.f5, 't_any']] };
  return o[T] || o.other;
}
