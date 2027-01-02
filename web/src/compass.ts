// Which way the phone looks, as exactly as it can know it. Sources and limits: docs/research/compass.md
// A phone feels the magnetic north. Maps, the qibla and the Sun mean the true north. The difference comes from the World Magnetic Model 2025
// (NOAA / NCEI and British Geological Survey, public domain, good until the end of 2029), worked out here without any network.
import * as nat from './native';
const num = (s: string) => s.split(' ').map(Number), G = num('-29351.8 -1410.8 -2556.6 2951.1 1649.3 1361 -2404.1 1243.8 453.6 895 799.5 55.7 -281.1 12.1 -233.2 368.9 187.2 -138.7 -142 20.9 64.4 63.8 76.9 -115.7 -40.9 14.9 -60.7 79.5 -77 -8.8 59.3 15.8 2.5 -11.1 14.2 23.2 10.8 -17.5 2 -21.7 16.9 15 -16.8 0.9 4.6 7.8 3 -0.2 -2.5 -13.1 2.4 8.6 -8.7 -12.9 -1.3 -6.4 0.2 2 -1 -0.6 -0.9 1.5 0.9 -2.7 -3.9 2.9 -1.5 -2.5 2.4 -0.6 -0.1 -0.6 -0.1 1.1 -1 -0.2 2.6 -2 -0.2 0.3 1.2 -1.3 0.6 0.6 0.5 -0.1 -0.4 -0.2 -1.3 -0.7'), H = num('0 4545.4 0 -3133.6 -815.1 0 -56.6 237.5 -549.5 0 278.6 -133.9 212 -375.6 0 45.4 220.2 -122.9 43 106.1 0 -18.4 16.8 48.8 -59.8 10.9 72.7 0 -48.9 -14.4 -1 23.4 -7.4 -25.1 -2.3 0 7.1 -12.6 11.4 -9.7 12.7 0.7 -5.2 3.9 0 -24.8 12.2 8.3 -3.3 -5.2 7.2 -0.6 0.8 10 0 3.3 0 2.4 5.3 -9.1 0.4 -4.2 -3.8 0.9 -9.1 0 0 2.9 -0.6 0.2 0.5 -0.3 -1.2 -1.7 -2.9 -1.8 -2.3 0 -1.3 0.7 1 -1.4 0 0.6 -0.1 0.8 0.1 -1 0.1 0.2'), DG = num('12 9.7 -11.6 -5.2 -8 -1.3 -4.2 0.4 -15.6 -1.6 -2.4 -6 5.6 -7 0.6 1.4 0 0.6 2.2 0.9 -0.2 -0.4 0.9 1.2 -0.9 0.3 0.9 0 -0.1 -0.1 0.5 -0.1 -0.8 -0.8 0.8 -0.1 0.2 0 0.5 -0.1 0.3 0.2 0 0.2 0 -0.1 0.1 0.3 -0.3 0 0.3 -0.1 0.1 -0.1 0.1 0 0.1 0.1 0 -0.3 0 -0.1 -0.1 0 0 0 0 0 0 0 -0.1 0 0 -0.1 -0.1 -0.1 -0.1 0 0 0 0 0 0 0.1 0 0 0 -0.1 0 -0.1'), DH = num('0 -21.5 0 -27.7 -12.1 0 4 -0.3 -4.1 0 -1.1 4.1 1.6 -4.4 0 -0.5 2.2 0.4 1.7 1.9 0 0.3 -1.6 -0.4 0.9 0.7 0.9 0 0.6 0.5 -0.8 0 -1 0.6 -0.2 0 -0.2 0.5 -0.4 0.4 -0.5 -0.6 0.3 0.2 0 -0.3 0.3 -0.3 0.3 0.2 -0.1 -0.2 0.4 0.1 0 0 0 -0.2 0.1 -0.1 0.1 0 -0.1 0.2 0 0 0 0.1 0 0.1 0 0 0.1 0 0 0 0 0 0 0 -0.1 0.1 0 0 0 0 0 0 0 -0.1');
const R = Math.PI / 180;
/** Degrees to add to a magnetic heading to get the true one, at sea level. */
export function declination(la: number, lo: number, ms: number): number {
  const d = new Date(ms), y = d.getFullYear() + (d.getMonth() + d.getDate() / 31) / 12, dt = Math.max(0, Math.min(5, y - 2025)), a = 6378.137, f = 1 / 298.257223563, e2 = f * (2 - f);
  const ph = Math.max(-89.9, Math.min(89.9, la)) * R, sp = Math.sin(ph), N = a / Math.sqrt(1 - e2 * sp * sp), x = N * Math.cos(ph), z = N * (1 - e2) * sp, r = Math.sqrt(x * x + z * z), gc = Math.asin(z / r);      // from the ellipsoid of the maps to the sphere of the model
  const ct = Math.sin(gc), st = Math.cos(gc), P: number[][] = [[1]], Q: number[][] = [[0]]; let X = 0, Y = 0, Z = 0, i = 0, k = Math.pow(6371.2 / r, 2);
  for (let n = 1; n <= 12; n++) {                             // Schmidt's half-normalised functions and their slope, each from the two before it
    P[n] = []; Q[n] = []; k *= 6371.2 / r;
    for (let m = 0; m <= n; m++) {
      if (m === n) { const c = n === 1 ? 1 : Math.sqrt((2 * n - 1) / (2 * n)); P[n][m] = c * st * P[n - 1][m - 1]; Q[n][m] = c * (st * Q[n - 1][m - 1] + ct * P[n - 1][m - 1]); }
      else { const b = Math.sqrt(n * n - m * m), c = Math.sqrt((n - 1) * (n - 1) - m * m), p2 = m <= n - 2 ? P[n - 2][m] : 0, q2 = m <= n - 2 ? Q[n - 2][m] : 0; P[n][m] = ((2 * n - 1) * ct * P[n - 1][m] - (c || 0) * p2) / b; Q[n][m] = ((2 * n - 1) * (ct * Q[n - 1][m] - st * P[n - 1][m]) - (c || 0) * q2) / b; }
      const g = G[i] + DG[i] * dt, h = H[i] + DH[i] * dt, C = Math.cos(m * lo * R), S = Math.sin(m * lo * R); i++;
      X += k * (g * C + h * S) * Q[n][m]; Y += k * m * (g * S - h * C) * P[n][m] / st; Z -= k * (n + 1) * (g * C + h * S) * P[n][m];
    }
  }
  const t = ph - gc; return Math.atan2(Y, X * Math.cos(t) + Z * Math.sin(t)) / R;
}
/** North-based heading of the top edge of the screen from the three angles a browser gives, held at any slope. */
export function tilted(alpha: number, beta: number, gamma: number, turn: number): number {
  const a = alpha * R, b = beta * R, g = gamma * R, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g), t = turn * R;
  // the screen's own up and right, laid on the ground; upright, the back of the phone looks where the person looks
  const ux = -sa * cb, uy = ca * cb, rx = ca * cg - sa * sb * sg, ry = sa * cg + ca * sb * sg, bx = -(ca * sg + sa * sb * cg), by = -(sa * sg - ca * sb * cg), up = Math.abs(sb * Math.cos(t)) + Math.abs(cb * sg * Math.sin(t));
  let x = ux * Math.cos(t) + rx * Math.sin(t), y = uy * Math.cos(t) + ry * Math.sin(t); if (up > .7) { x = bx; y = by; }
  return (Math.atan2(x, y) / R + 360) % 360;
}
export const apart = (a: number, b: number) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
/** `h` = true heading, `err` = how far it may be off in degrees (0 = the phone does not say), `bad` = the phone asks for the figure of eight. */
export interface Head { h: number; err: number; bad: boolean }
let sx = 0, sy = 0, seen = 0, want: ((x: Head) => void) | null = null, place = { la: 0, lo: 0 }, dec = 0, last = -999, grant = false;
function feed(h: number, err: number, bad: boolean, isTrue: boolean): void {
  if (!want || !(h >= 0)) return; const t = ((isTrue ? h : h + dec) + 360) % 360, now = Date.now(), k = now - seen > 800 ? 1 : .25; seen = now;     // calm the needle, round the circle, not through zero
  sx += (Math.sin(t * R) - sx) * k; sy += (Math.cos(t * R) - sy) * k; const s = (Math.atan2(sx, sy) / R + 360) % 360; if (apart(s, last) < .7) return; last = s; want({ h: s, err, bad });
}
const turnOf = () => { const w: any = window, s = w.screen; return s && s.orientation ? s.orientation.angle || 0 : typeof w.orientation === 'number' ? (w.orientation + 360) % 360 : 0; };
const ev = (e: any) => {
  if (e.webkitCompassHeading >= 0) { feed((e.webkitCompassHeading + turnOf()) % 360, e.webkitCompassAccuracy > 0 ? e.webkitCompassAccuracy : 0, e.webkitCompassAccuracy < 0 || e.webkitCompassAccuracy > 20, false); return; }
  if ((e.type === 'deviceorientationabsolute' || e.absolute) && e.alpha !== null && e.alpha !== undefined) feed(tilted(e.alpha, e.beta || 0, e.gamma || 0, turnOf()), 0, false, false);
};
/** The shells send the heading of their own sensors: magnetic degrees, the possible error, 1 if the phone wants to be calibrated. */
(window as any).MalaHead = (h: number, err: number, bad: number) => { feed(h, err, !!bad, false); return true; };
/** Starts the sensor. In Safari the first start needs a touch of the person (`asked`), afterwards it runs by itself. */
export function watch(at: { la: number; lo: number }, cb: (x: Head) => void, asked?: boolean): void {
  const W: any = window; want = cb; last = -999; if (place.la !== at.la || place.lo !== at.lo || !dec) { place = { la: at.la, lo: at.lo }; dec = declination(at.la, at.lo, Date.now()); }
  if (nat.heading(true)) return; const on = () => { W.addEventListener('deviceorientationabsolute', ev); W.addEventListener('deviceorientation', ev); }, D = W.DeviceOrientationEvent;
  if (!D) return; on();       // adding a listener twice is one listener; where a permission is missing it simply hears nothing
  if (asked && D.requestPermission && !grant) try { D.requestPermission().then((x: string) => { if (x === 'granted') { grant = true; if (want) on(); } }, () => { }); } catch (e) { /* not after a touch */ }
}
export function stop(): void { if (!want) return; want = null; if (!nat.heading(false)) { window.removeEventListener('deviceorientationabsolute', ev); window.removeEventListener('deviceorientation', ev); } }
