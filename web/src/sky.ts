// Where the Sun and the Moon are, and what the Hindu calendar makes of it. Pure arithmetic: no network, no tables to go out of date.
// Method: Meeus, Astronomical Algorithms (Sun ch. 25, Moon ch. 47, largest terms). Checked against an independent ephemeris and printed panchangs in test/sky.test.mjs.
const R = Math.PI / 180, sin = (d: number) => Math.sin(d * R), cos = (d: number) => Math.cos(d * R);
const mod = (a: number, m: number) => ((a % m) + m) % m, to180 = (a: number) => mod(a + 180, 360) - 180;
export const DAY = 864e5, jd = (ms: number) => ms / DAY + 2440587.5;
const cen = (ms: number) => (jd(ms) + 69 / 86400 - 2451545) / 36525;      // 69 s: the clock against the turning Earth, right to a few seconds for decades around 2025

const nut = (T: number) => -.00478 * sin(125.04 - 1934.136 * T) - .00037 * sin(2 * (280.4665 + 36000.7698 * T));
/** Apparent longitude of the Sun, degrees. */
export function sun(ms: number): number {
  const T = cen(ms), U = T + 1, M = 357.52911 + 35999.05029 * T - .0001537 * T * T;
  return mod(280.46646 + 36000.76983 * T + .0003032 * T * T + (1.914602 - .004817 * T - .000014 * T * T) * sin(M) + (.019993 - .000101 * T) * sin(2 * M) + .000289 * sin(3 * M) - .00569
    + .00134 * cos(153.23 + 22518.7541 * U) + .00154 * cos(216.57 + 45037.5082 * U) + .002 * cos(312.69 + 32964.3577 * U) + .00179 * sin(350.74 + 445267.1142 * U) + .00178 * sin(231.19 + 20.2 * U) + nut(T), 360);
}
// D, M, M', F, millionths of a degree
const ML = '0 0 1 0 6288774|2 0 -1 0 1274027|2 0 0 0 658314|0 0 2 0 213618|0 1 0 0 -185116|0 0 0 2 -114332|2 0 -2 0 58793|2 -1 -1 0 57066|2 0 1 0 53322|2 -1 0 0 45758|0 1 -1 0 -40923|1 0 0 0 -34720|0 1 1 0 -30383|2 0 0 -2 15327|0 0 1 2 -12528|0 0 1 -2 10980|4 0 -1 0 10675|0 0 3 0 10034|4 0 -2 0 8548|2 1 -1 0 -7888|2 1 0 0 -6766|1 0 -1 0 -5163|1 1 0 0 4987|2 -1 1 0 4036|2 0 2 0 3994|4 0 0 0 3861|2 0 -3 0 3665|0 1 -2 0 -2689|2 0 -1 2 -2602|2 -1 -2 0 2390|1 0 1 0 -2348|2 -2 0 0 2236|0 1 2 0 -2120|0 2 0 0 -2069|2 -2 -1 0 2048|2 0 1 -2 -1773|2 0 0 2 -1595|4 -1 -1 0 1215|0 0 2 2 -1110|3 0 -1 0 -892|2 1 1 0 -810|4 -1 -2 0 759|0 2 -1 0 -713|2 2 -1 0 -700|2 1 -2 0 691|2 -1 0 -2 596|4 0 1 0 549|0 0 4 0 537|4 -1 0 0 520|1 0 -2 0 -487';
const MB = '0 0 0 1 5128122|0 0 1 1 280602|0 0 1 -1 277693|2 0 0 -1 173237|2 0 -1 1 55413|2 0 -1 -1 46271|2 0 0 1 32573|0 0 2 1 17198|2 0 1 -1 9266|0 0 2 -1 8822|2 -1 0 -1 8216|2 0 -2 -1 4324|2 0 1 1 4200';
const split = (s: string) => s.split('|').map(r => r.split(' ').map(Number)), TL = split(ML), TB = split(MB);
/** Apparent longitude and latitude of the Moon, degrees. */
export function moon(ms: number): [number, number] {
  const T = cen(ms), L = 218.3164477 + 481267.88123421 * T - .0015786 * T * T, D = 297.8501921 + 445267.1114034 * T - .0018819 * T * T, M = 357.5291092 + 35999.0502909 * T - .0001536 * T * T, N = 134.9633964 + 477198.8675055 * T + .0087414 * T * T, F = 93.272095 + 483202.0175233 * T - .0036539 * T * T, E = 1 - .002516 * T;
  const add = (t: number[][]) => { let s = 0; for (let i = 0; i < t.length; i++) { const r = t[i], m = Math.abs(r[1]); s += r[4] * (m ? m > 1 ? E * E : E : 1) * sin(r[0] * D + r[1] * M + r[2] * N + r[3] * F); } return s; };
  return [mod(L + (add(TL) + 3958 * sin(119.75 + 131.849 * T) + 1962 * sin(L - F) + 318 * sin(53.09 + 479264.29 * T)) / 1e6 + nut(T), 360), add(TB) / 1e6];
}
/** Lahiri (Chitrapaksha) ayanamsa, with nutation, so that it can be taken straight from an apparent longitude. */
export const ayanamsa = (ms: number) => { const T = cen(ms); return 23.85709 + 1.396888 * T + .000307 * T * T + nut(T); };
export const sunSid = (ms: number) => mod(sun(ms) - ayanamsa(ms), 360), moonSid = (ms: number) => mod(moon(ms)[0] - ayanamsa(ms), 360);
/** Moon ahead of the Sun, 0..360: 0 = new, 180 = full. */
export const elong = (ms: number) => mod(moon(ms)[0] - sun(ms), 360);

/** The moment near `ms` when `f` (degrees, always growing, `speed` degrees a day) reaches `goal`. */
export function when(f: (ms: number) => number, goal: number, ms: number, speed: number): number { for (let i = 0; i < 9; i++) { const d = to180(goal - f(ms)) / speed * DAY; ms += d; if (Math.abs(d) < 500) break; } return ms; }
/** First moment after `ms` when it reaches `goal`. */
function next(f: (ms: number) => number, goal: number, ms: number, speed: number): number { return when(f, goal, ms + mod(goal - f(ms), 360) / speed * DAY, speed); }
export const newMoonBefore = (ms: number) => when(elong, 0, ms - elong(ms) / 12.19 * DAY, 12.19), newMoonAfter = (ms: number) => next(elong, 0, ms, 12.19);

/* ---- rising and setting ---- */
export interface Place { la: number; lo: number }
const equ = (l: number, b: number, ms: number): [number, number] => { const e = 23.43929 - .013 * cen(ms); return [Math.atan2(sin(l) * cos(e) - Math.tan(b * R) * sin(e), cos(l)) / R, Math.asin(sin(b) * cos(e) + cos(b) * sin(e) * sin(l)) / R]; };
const gst = (ms: number) => { const d = jd(ms) - 2451545; return mod(280.46061837 + 360.98564736629 * d, 360); };
/** Height above the horizon and compass bearing (0 north, 90 east). */
export function altaz(l: number, b: number, ms: number, p: Place): [number, number] {
  const q = equ(l, b, ms), h = gst(ms) + p.lo - q[0], a = Math.asin(sin(p.la) * sin(q[1]) + cos(p.la) * cos(q[1]) * cos(h)) / R;
  return [a, mod(Math.atan2(sin(h), cos(h) * sin(p.la) - Math.tan(q[1] * R) * cos(p.la)) / R + 180, 360)];
}
export const sunAt = (ms: number, p: Place) => altaz(sun(ms), 0, ms, p);
const moonAlt = (ms: number, p: Place) => { const m = moon(ms); return altaz(m[0], m[1], ms, p)[0]; };
/** Sunrise (up) or sunset near local noon of the day; 0 where the Sun does not rise. Upper edge on the horizon, with refraction. */
export function sunHorizon(noon: number, p: Place, up: boolean): number {
  let t = noon;
  for (let i = 0; i < 5; i++) {
    const q = equ(sun(t), 0, t), c = (sin(-.833) - sin(p.la) * sin(q[1])) / (cos(p.la) * cos(q[1])); if (c < -1 || c > 1) return 0;
    const H = Math.acos(c) / R; t += to180((up ? -H : H) - (gst(t) + p.lo - q[0])) / 360.9856 * DAY;
  }
  return t;
}
/** First moonrise (or moonset) after `from`, within 26 hours; 0 if there is none. */
export function moonHorizon(from: number, p: Place, up: boolean): number {
  const f = (t: number) => (moonAlt(t, p) - .125) * (up ? 1 : -1); let a = f(from);        // .125: parallax less refraction and half the disc
  for (let t = from + 6e5; t < from + 26 * 36e5; t += 6e5) { const b = f(t); if (a <= 0 && b > 0) return t - 6e5 * b / (b - a); a = b; } return 0;
}

/* ---- panchang ---- */
export interface Part { i: number; end: number }
export interface Panchang {
  rise: number; set: number; next: number;                          // this sunrise, sunset, next sunrise
  tithi: Part[]; nak: Part[]; yoga: Part[]; kar: Part[];            // what runs from sunrise on, each with its end; tithi 0..29, 14 = full, 29 = new
  m: number; adhik: boolean; pm: number;                            // month 0 = Chaitra; pm = its name where months end at the full moon
  vs: number; vsg: number; saka: number;                            // Vikram (from Chaitra), Vikram (Gujarat, from Kartik), Shaka
  day: number                                                       // weekday, 0 = Sunday
}
function run(f: (ms: number) => number, size: number, speed: number, from: number, to: number): Part[] {
  const o: Part[] = [], n = Math.round(360 / size); let i = Math.floor(f(from) / size) % n, t = from;
  do { t = next(f, ((i + 1) % n) * size, t + 1000, speed); o.push({ i, end: t }); i = (i + 1) % n; } while (t < to && o.length < 5);
  return o;
}
/** Lunar month that contains `ms`: [name 0..11, extra month?]. The month is named after the sign the Sun enters in it; a month without such an entry is the extra one. */
export function month(ms: number): [number, boolean, number, number] {
  const a = newMoonBefore(ms), b = newMoonAfter(ms), s = Math.floor(sunSid(a) / 30), e = Math.floor(sunSid(b) / 30);
  return [(s + 1) % 12, s === e, a, b];
}
export const noonOf = (y: number, m: number, d: number) => new Date(y, m, d, 12).getTime();
/** The day runs from sunrise to sunrise; `noon` is any moment around the middle of the wanted civil day. */
export function panchang(noon: number, p: Place): Panchang {
  let rise = sunHorizon(noon, p, true), set = sunHorizon(noon, p, false), nx = sunHorizon(noon + DAY, p, true);
  if (!rise || !set || !nx) { rise = noon - DAY / 4; set = noon + DAY / 4; nx = rise + DAY; }     // polar day or night: a plain six-to-six day
  const mo = month(rise), g = new Date(noon), y = g.getFullYear(), gm = g.getMonth(), m = mo[0], ti = run(elong, 12, 12.19, rise, nx);
  const old = gm < 4 && m >= 8 ? 1 : 0, dark = ti[0].i >= 15;
  return {
    rise, set, next: nx, tithi: ti, nak: run(moonSid, 40 / 3, 13.18, rise, nx), yoga: run(t => mod(sunSid(t) + moonSid(t), 360), 40 / 3, 14.16, rise, nx), kar: run(elong, 6, 12.19, rise, nx),
    m, adhik: mo[1], pm: dark && !mo[1] ? (m + 1) % 12 : m, vs: y + 57 - old, vsg: y + 57 - (gm < 9 || (m !== 7 && m !== 8 && m !== 9) || (gm < 1) ? 1 : 0), saka: y - 78 - old, day: g.getDay()
  };
}
/** Karana: a half tithi, 0..59, as an index into the eleven names (7 moving ones, then the 4 fixed ones). */
export const karana = (i: number) => (i === 0 ? 10 : i < 57 ? (i - 1) % 7 : i - 50);
/** One of eight equal parts of the daylight: Rahu, Yamaganda, Gulika by weekday from Sunday. */
const EIGHTH = [[8, 2, 7, 5, 6, 4, 3], [5, 4, 3, 2, 1, 7, 6], [7, 6, 5, 4, 3, 2, 1]];
export function eighth(p: Panchang, which: number): [number, number] { const q = (p.set - p.rise) / 8, k = EIGHTH[which][p.day]; return [p.rise + q * (k - 1), p.rise + q * k]; }
export const abhijit = (p: Panchang): [number, number] => { const q = (p.set - p.rise) / 15; return [p.rise + 7 * q, p.rise + 8 * q]; };
/** The last two of the fifteen parts of the night before sunrise, less the very last one. */
export const brahma = (p: Panchang): [number, number] => { const q = (DAY - (p.set - p.rise)) / 15; return [p.rise - 2 * q, p.rise - q]; };
/** Solar month: sign the Sun is in at `ms` (0 = Mesha) and the moment it entered. */
export function solar(ms: number): [number, number] { const l = sunSid(ms), s = Math.floor(l / 30); return [s, when(sunSid, s * 30, ms - (l - s * 30) / .9856 * DAY, .9856)]; }
/** Compass bearing from a place to another, along the shortest way. */
export function bearing(a: Place, b: Place): number { const d = b.lo - a.lo; return mod(Math.atan2(sin(d) * cos(b.la), cos(a.la) * sin(b.la) - sin(a.la) * cos(b.la) * cos(d)) / R, 360); }
