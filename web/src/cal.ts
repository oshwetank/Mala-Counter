// The day as each faith counts it: its date, its observances, and what custom connects with it. Rules and sources: docs/research/calendars.md and practice.md
import * as sky from './sky';
import { Named, lang, t } from './i18n';
import { dayKey } from './engine';
import { TITHI, MASA, HIJRI, NANAK, CITY, City, SOLAR } from './names';
import { FEST, Lunar, STAR, GREG, HFEST, NFEST, WEEK, EASTER, ONLY } from './days';
import { S } from './store';

const hit: { [k: string]: any } = {}; let hits = 0;
/** Everything here is computed again and again while scrolling; a day never changes. */
function memo<T>(k: string, f: () => T): T { if (hit[k] === undefined) { if (++hits > 900) { for (const x in hit) delete hit[x]; hits = 0; } hit[k] = f(); } return hit[k]; }
/** Until a city is chosen, an Indian clock and the language say where the day is most likely reckoned. */
const HOME: { [l: string]: string } = { mr: 'mumbai', gu: 'ahmedabad', bn: 'kolkata', ta: 'chennai', te: 'hyderabad', kn: 'bengaluru', ml: 'kochi', or: 'bhubaneswar', as: 'guwahati', pa: 'amritsar' };
export function city(): City {
  if (S.city === 'here' && isFinite(S.la) && isFinite(S.lo)) { const n = t('myloc'); return { i: 'here', s: n, e: n, u: n, la: S.la, lo: S.lo, z: -new Date().getTimezoneOffset() / 60 } as City; }
  for (let i = 0; i < CITY.length; i++) if (CITY[i].i === S.city) return CITY[i];
  const home = HOME[lang()], z = -new Date(new Date().getFullYear(), 0, 1).getTimezoneOffset() / 60; for (let i = 0; i < CITY.length; i++) if (CITY[i].z === z && (z !== 5.5 || !home || CITY[i].i === home)) return CITY[i];
  return { i: '', s: '', e: '', la: 28.61, lo: z * 15, z };
}
const tag = (noon: number) => dayKey(noon) + city().i + city().la;
export const pan = (noon: number): sky.Panchang => memo('p' + tag(noon), () => sky.panchang(noon, city()));
export interface Fest extends Named { d: string; big: number }

/* ---- lunar observances: each belongs to the day on which its tithi rules a certain hour ---- */
type Tithi = { i: number; a: number; b: number };
const DAY = sky.DAY, plus = (noon: number, n: number) => { const x = new Date(noon); return sky.noonOf(x.getFullYear(), x.getMonth(), x.getDate() + n); };
/** Tithis that run between the day before yesterday and two days on, each with its first and last moment. */
function run(noon: number): Tithi[] {
  return memo('t' + tag(noon), () => {
    const o: Tithi[] = []; for (let k = -3; k < 3; k++) pan(plus(noon, k)).tithi.forEach(q => { const l = o[o.length - 1]; if (!l || l.i !== q.i) o.push({ i: q.i, a: l ? l.b : 0, b: q.end }); }); return o.slice(1);
  });
}
/** The part of a day that decides, from docs/research/calendars.md. A moment is given as [x, x]. */
function hour(noon: number, h: string): [number, number] {
  const p = pan(noon), d = p.set - p.rise, n = p.next - p.set;
  switch (h) {
    case 'd': return [p.rise - 96 * 6e4, p.rise - 96 * 6e4]; case 'v': return [p.rise, p.rise + d / 2]; case 'm': return [p.rise + d * .4, p.rise + d * .6]; case 'a': return [p.rise + d * .6, p.rise + d * .8];
    case 's': return [p.set, p.set]; case 'p': return [p.set, p.set + n / 5]; case 'n': return [p.set + n * 7 / 15, p.set + n * 8 / 15]; case 'c': { const c = sky.moonHorizon(p.set - 36e5, city(), true) || p.set + 9e6; return [c, c]; }
  }
  return [p.rise, p.rise];
}
/** The day on which an observance falls: the one whose deciding hour the tithi rules, or rules longest. */
function dayOf(q: Tithi, f: Lunar, after?: Tithi): number {
  const x = new Date(q.a), d0 = sky.noonOf(x.getFullYear(), x.getMonth(), x.getDate()), days = [-1, 0, 1, 2].map(k => plus(d0, k));
  const began = () => days.filter(d => pan(d).rise <= q.a && q.a < pan(d).next)[0], at = (h: string) => days.map(d => { const w = hour(d, h); return w[0] === w[1] ? (w[0] >= q.a && w[0] < q.b ? 1 : 0) : Math.max(0, Math.min(w[1], q.b) - Math.max(w[0], q.a)) / (w[1] - w[0]); });
  if (f.h === 'e') { const r = at('r'), l = r.lastIndexOf(1); if (l < 0) return began(); if (after && !days.concat(plus(d0, 3)).some(d => { const y = pan(d).rise; return y >= after.a && y < after.b; })) return days[l - 1]; return days[l]; }     // when the twelfth touches no sunrise, the fast is a day earlier so that it can be broken
  const s = at(f.h === 'k' ? 'v' : f.h); let best = -1, n = 0; s.forEach((v, i) => { if (v > 0) { n++; if (best < 0 || (f.two ? true : v > s[best] + 1e-6)) best = i; } });
  if (f.h === 'k' && n > 1) { const last = days[best = s.lastIndexOf(Math.max(s[0], s[1], s[2], s[3]))], i2 = s.map(v => v > 0).lastIndexOf(true), p = pan(days[i2]); return q.b - p.rise >= (p.set - p.rise) / 5 ? days[i2] : days[i2 - 1] || last; }
  if (best >= 0) return days[best];
  const r = at('r').indexOf(1); return r >= 0 ? days[r] : began();
}
/** Years in which the published almanacs leave the plain rule (docs/research/calendars.md): rule -> day. */
const EXC: { [k: string]: number } = { '11|14|2026': 20260303, '4|22|2027': 20270825, '2|9|2026': 20260525 };
function lunar(noon: number, T: string): Fest[] {
  return memo('l' + T + tag(noon), () => {
    const o: Lunar[] = [], y = new Date(noon).getFullYear();
    FEST.forEach(f => {
      if (f.T.indexOf(T) < 0) return; const e = f.m >= 0 && EXC[f.m + '|' + f.t + '|' + y]; if (e) { if (+dayKey(plus(noon, -f.next)) === e) o.push(f); return; }
      const R = run(f.next < 0 ? plus(noon, -f.next) : noon);
      R.forEach((q, j) => {
        if (q.i !== f.t) return; if (dayOf(q, f, R[j + 1]) !== plus(noon, -f.next)) return;
        const mo = sky.month((q.a + q.b) / 2); if (f.m >= 0 ? mo[0] === f.m && !mo[1] : f.adh || !mo[1]) o.push(f);
      });
    });
    return o.filter(f => !f.low || !o.some(g => !g.low && g.t === f.t && !g.next && (!f.its || g.d === f.d)));
  });
}

/* ---- days of the Moon's star, for Murugan ---- */
/** The day of one passage of the Moon through a star. */
function starDay(a: number, b: number, rule: string): number {
  const x = new Date(a), d0 = sky.noonOf(x.getFullYear(), x.getMonth(), x.getDate()), days = [-1, 0, 1, 2].map(k => plus(d0, k)), has = (at: number) => at >= a && at < b, first = (ok: (d: number) => boolean) => days.filter(ok)[0];
  const began = first(d => pan(d).rise <= a && a < pan(d).next);
  if (rule === 's') return first(d => has(pan(d).set)) || began;
  return first(d => { const p = pan(d); return p.tithi[0].i === 14 && a < p.set && b > p.rise; }) || first(d => has(pan(d).rise)) || began;
}
function stars(noon: number): Fest[] {
  return memo('s' + tag(noon), () => {
    const Q: Tithi[] = []; for (let k = -3; k < 3; k++) pan(plus(noon, k)).nak.forEach(q => { const l = Q[Q.length - 1]; if (!l || l.i !== q.i) Q.push({ i: q.i, a: l ? l.b : 0, b: q.end }); }); Q.shift(); const o: Fest[] = [];
    const sign = (q: Tithi, turn: number) => Math.floor(sky.sunSid((q.a + q.b) / 2 + turn * 27.32 * DAY) / 30);
    STAR.forEach(f => Q.forEach(q => { if (q.i === f.k && !o.some(x => x.d === f.d) && (f.z < 0 || (sign(q, 0) === f.z && sign(q, 1) !== f.z)) && starDay(q.a, q.b, f.r) === noon) o.push(f); })); return o;
  });
}

/* ---- Islamic month: begins on the evening the new crescent can be seen from here ---- */
/** Yallop's test (HM Nautical Almanac Office, 1997), "easily visible", at Mumbai: this fits what India announced in 2025-26 and 36 of 38 months of the government almanac. */
const MUMBAI = { la: 19.08, lo: 72.88 };
function crescent(noon: number): boolean {
  const c = MUMBAI, set = sky.sunHorizon(noon, c, false) || noon + DAY / 4, moonset = sky.moonHorizon(set - 6e5, c, false), lag = moonset - set; if (!moonset || lag <= 0 || lag > 3 * 36e5) return false;          // the Moon went down before the Sun
  const t = set + lag * 4 / 9, m = sky.moon(t), s = sky.sun(t), A = sky.altaz(m[0], m[1], t, c), B = sky.altaz(s, 0, t, c), r = Math.PI / 180, arcl = Math.acos(Math.cos(m[1] * r) * Math.cos((m[0] - s) * r));
  const w = 15.6 * (1 - Math.cos(arcl)), v = A[0] - B[0]; return (v - (11.8371 - 6.3226 * w + .7319 * w * w - .1018 * w * w * w)) / 10 > .216;
}
export interface HDate { d: number; m: number; y: number }
export function hijri(noon0: number): HDate {
  const noon = noon0 + S.hij * DAY;
  return memo('h' + S.hij + tag(noon0), () => {
    const first = (nm: number) => { const a = new Date(nm); let e = sky.noonOf(a.getFullYear(), a.getMonth(), a.getDate()); if (nm > e + DAY / 4) e += DAY; for (let i = 0; i < 3 && !crescent(e); i++) e = sky.noonOf(new Date(e).getFullYear(), new Date(e).getMonth(), new Date(e).getDate() + 1); const x = new Date(e); return sky.noonOf(x.getFullYear(), x.getMonth(), x.getDate() + 1); };
    let nm = sky.newMoonBefore(noon + DAY / 2), a = first(nm); if (a > noon + 1000) { nm = sky.newMoonBefore(nm - 5 * DAY); a = first(nm); }
    const k = Math.round((nm - Date.UTC(2023, 6, 17, 18, 32)) / (29.530588 * DAY)), n = ((k % 12) + 12) % 12;          // the new moon of 17 July 2023 opened Muharram 1445
    return { d: Math.round((noon - a) / DAY) + 1, m: n, y: 1445 + Math.floor(k / 12) };
  });
}

/* ---- fixed calendars ---- */
/** Nanakshahi in the form the SGPC prints now, which gurdwaras in India follow: a month opens on the day, sunrise to sunrise, in which the Sun enters a sign. Year from 1 Chet. */
export function nanak(noon: number): HDate {
  const p = pan(noon), q = sky.solar(p.next), x = new Date(q[1]); let d1 = sky.noonOf(x.getFullYear(), x.getMonth(), x.getDate()); if (pan(d1).rise > q[1]) d1 = plus(d1, -1);
  const m = (q[0] + 1) % 12, y = new Date(noon).getFullYear(); return { d: Math.round((noon - d1) / DAY) + 1, m, y: y - 1468 - (new Date(noon).getMonth() < 3 && m > 0 && m > 8 ? 1 : 0) };
}
/** First civil day of the solar month opened by a sankranti, as each region counts it. */
function opens(l: string, at: number): number {
  const x = new Date(at), d = sky.noonOf(x.getFullYear(), x.getMonth(), x.getDate()), p = pan(d);
  if (l === 'or') return p.rise > at ? plus(d, -1) : d; if (l === 'ta') return at < p.set ? d : plus(d, 1); if (l === 'ml') return at < p.rise + (p.set - p.rise) * .6 ? d : plus(d, 1); return plus(d, 1);
}
/** The date by the Sun, where people date by it: Tamil, Malayalam, Bengali, Assamese, Odia. Year 0 = the region counts by names or not at all. */
export function region(l: string, noon: number): { d: number; n: string; y: number; m: number } | null {
  const names = SOLAR[l]; if (!names) return null;
  return memo('r' + l + tag(noon), () => {
    let q = sky.solar(noon + 1.5 * DAY), a = opens(l, q[1]); if (a > noon + 1000) { q = sky.solar(q[1] - 5 * DAY); a = opens(l, q[1]); }
    const m = q[0], x = new Date(noon), Y = x.getFullYear(), early = x.getMonth() < 4 && m > 7;
    return { d: Math.round((noon - a) / DAY) + 1, n: names.split(',')[m], m, y: l === 'bn' ? Y - 593 - (early ? 1 : 0) : l === 'ml' ? Y - 824 - (early || m < 4 ? 1 : 0) : 0 };
  });
}
/** Easter Sunday of the western churches (Meeus, Jones, Butcher). */
export function easter(y: number): number {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 19 * l) / 433), q = Math.floor((h + l - 7 * m + 90) / 25);
  return sky.noonOf(y, q - 1, (h + l - 7 * m + 33 * q + 19) % 32);
}
const gap = (a: number, b: number) => Math.round((a - b) / DAY);
/** Season of the western church: index into SEASON in days.ts. */
export function season(noon: number): number {
  const x = new Date(noon), y = x.getFullYear(), g = gap(noon, easter(y)), xm = sky.noonOf(y, 11, 25), adv = sky.noonOf(y, 11, 25 - (new Date(xm).getDay() || 7) - 21), ep = sky.noonOf(y, 0, 6), bap = ep + (7 - new Date(ep).getDay()) * DAY;
  if (noon >= xm - 1000 || noon <= bap + 1000) return 1; if (noon >= adv - 1000) return 0; if (g >= -46 && g < -3) return 2; if (g >= -3 && g < 0) return 3; if (g >= 0 && g < 49) return 4; if (g === 49) return 5; return 6;
}

/** What is kept on this day, the greatest first. */
export function fests(T: string, noon: number): Fest[] {
  const ta = T === 'hindu' && (((S.ps && S.ps.hindu) || '').indexOf('kaumara') >= 0 || lang() === 'ta');
  const mine = (S.ps && S.ps[T]) || 'all'; return memo('f' + T + mine + S.hij + (ta ? 'k' : '') + 'ml bn'.indexOf(lang()) + tag(noon), () => {
    let o: Fest[] = T === 'hindu' || T === 'jain' || T === 'buddhist' || T === 'sikh' ? lunar(noon, T.charAt(0)).slice() : []; const x = new Date(noon), md = (x.getMonth() + 1) * 100 + x.getDate();
    if (T === 'islam') { const h = hijri(noon); o = HFEST.filter(f => f.t === (h.m + 1) * 100 + h.d); }
    if (T === 'christian') { const g = gap(noon, easter(x.getFullYear())); o = EASTER.filter(f => f.t === g); }
    if (T === 'sikh') { const h = nanak(noon); o = o.concat(NFEST.filter(f => f.t === (h.m + 1) * 100 + h.d || (f.t === 0 && h.d === 1))); }
    o = o.concat(GREG.filter(f => f.T.indexOf(T.charAt(0)) >= 0 && f.t === md));
    if (ta) o = o.concat(stars(noon)); else o = o.map(f => f.e === 'Soorasamharam' ? FEST.filter(x => x.e === 'Skanda Shashthi')[0] : f);
    if (T === 'hindu') { // The day of a sankranti: after sunset it is the next one (Makar Sankranti and Pongal 2027: 15 January); Kerala has its own hour; Bengal keeps the last day of the old month, and Vishwakarma's day stays with the date
      const e = sky.solar(noon + DAY / 2), x1 = new Date(e[1]), civil = sky.noonOf(x1.getFullYear(), x1.getMonth(), x1.getDate()), l = lang(); GREG.forEach(f => { if (f.t === -1 - e[0] && (f.t === -6 || l === 'bn' ? civil : opens(l === 'ml' ? 'ml' : 'ta', e[1])) === noon) o.push(f); });
    }
    return o.filter(f => { const k = ONLY[f.e]; if (!k) return true; if (mine === 'all') return k.charAt(0) !== '!'; return k.replace('!', '').split(',').some(i => mine.split(',').indexOf(i) >= 0); }).sort((a, b) => b.big - a.big);
  });
}
/** The next few observances after this day; one that returns every fortnight is named once. */
export function ahead(T: string, noon: number, want: number, big: number): { in: number; f: Fest; noon: number }[] {
  const o: { in: number; f: Fest; noon: number }[] = []; for (let i = 1; i < 60 && o.length < want; i++) { const x = new Date(noon), n = sky.noonOf(x.getFullYear(), x.getMonth(), x.getDate() + i), f = fests(T, n)[0]; if (f && f.big >= big && !o.some(z => z.f.e === f.e)) o.push({ in: i, f, noon: n }); } return o;
}
/** Tithi number as people say it: 1..15 in each half. */
export const tithiName = (i: number): Named => TITHI[i === 29 ? 15 : i % 15];
/** Months that end at the full moon in the north, at the new moon in the west and south; the setting overrules the language. */
export const purnimanta = (l: string) => (S.mas ? S.mas === 2 : 'hi pa ur ne or sa en'.indexOf(l) >= 0);
export const monthName = (p: sky.Panchang, l: string): Named => MASA[purnimanta(l) ? p.pm : p.m];
export const hijriName = (h: HDate) => HIJRI[h.m], nanakName = (h: HDate) => NANAK[h.m];
export const week = (T: string, day: number) => (WEEK[T] || {})[day];
