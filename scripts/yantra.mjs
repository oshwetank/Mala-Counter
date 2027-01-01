// Draws the yantras of docs/research/yantra.md -> assets/yantra/<entity id>.svg. `node scripts/yantra.mjs` needs no packages and always gives the same files.
// The figures come from texts (data/yantra.json names them). Colours are ours, not prescribed. No seed syllables: see the document.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'yantra');
const GOLD = '#f2cf7e', GROUND = '#3b0c0a', LOTUS = '#a8321f', HEART = '#58130f', C = 200;
const n = x => String(+x.toFixed(2)), P = (x, y) => n(x) + ' ' + n(y), poly = a => 'M' + a.map(p => P(p[0], p[1])).join('L') + 'Z';
const at = (r, t) => [C + r * Math.sin(t), C - r * Math.cos(t)]; // t = 0 is up, clockwise
const pathEl = (d, w, fill) => `<path d="${d}" fill="${fill || 'none'}" stroke="${GOLD}" stroke-width="${w}" stroke-linejoin="round"/>`;
const circle = (r, w, fill) => `<circle cx="${C}" cy="${C}" r="${n(r)}" fill="${fill || 'none'}" stroke="${GOLD}" stroke-width="${w}"/>`;
const dot = (r = 3.2) => `<circle cx="${C}" cy="${C}" r="${r}" fill="${GOLD}"/>`;

// A lotus of k pointed petals, the first one up, between the circles r0 and r1.
function lotus(k, r0, r1, w = 1.6) {
  const h = Math.PI / k, d = r1 - r0; let s = 'M' + P(...at(r0, -h));
  for (let i = 0; i < k; i++) { const t = 2 * h * i;
    s += 'C' + [at(r0 + d * .55, t - h * 1.02), at(r0 + d * .78, t - h * .26), at(r1, t)].map(p => P(...p)).join(' ');
    s += 'C' + [at(r0 + d * .78, t + h * .26), at(r0 + d * .55, t + h * 1.02), at(r0, t + h)].map(p => P(...p)).join(' ');
  }
  return pathEl(s + 'Z', w, LOTUS);
}
// The earth square with a gate in each of the four directions, drawn with `lines` parallel lines, each inside the one before.
function bhupura(lines) {
  let out = ''; const S = 158, gate = 24, neck = 12, bar = 64, top = lines > 1 ? 22 : 15, step = 4;
  for (let i = 0; i < lines; i++) { const d = i * step, a = [];
    for (let q = 0; q < 4; q++) {
      const side = [[-S + d, -S + d], [-gate + d, -S + d], [-gate + d, -S - neck - d], [-bar + d, -S - neck - d], [-bar + d, -S - neck - top + d]];
      for (const p of side.concat(side.slice(1).reverse().map(([x, y]) => [-x, y]))) { let [x, y] = p; for (let k = 0; k < q; k++) [x, y] = [-y, x]; a.push([C + x, C + y]); }
    }
    out += pathEl(poly(a), lines > 1 ? 1.5 : 2, i ? 'none' : GROUND);
  }
  return out;
}
const tri = (r, down) => [0, 1, 2].map(i => at(r, (down ? Math.PI : 0) + i * 2 * Math.PI / 3)); // equilateral, its corners on the circle r
const triangle = (r, down, w = 2) => pathEl(poly(tri(r, down)), w);
const star = (r, w = 2) => triangle(r, false, w) + triangle(r, true, w); // the hexagon (shatkona) is two crossed triangles
const svg = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">${body}</svg>\n`;

// --- Sri Yantra ---------------------------------------------------------------------------------------------------------
// Five numbers fix the nine triangles (G. Huet, Sri Yantra Geometry, 2002; circle of diameter 1, y upward from its lowest point).
// Two conditions remain: the line through P and E must meet the axis where the base through G does, and the centre of the
// innermost triangle must be the centre of the circle. Newton's method from Huet's own values finds the nearest figure.
const on = (p, q) => y => p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]);              // x of the line at height y
const axis = (p, q) => p[1] - p[0] * (q[1] - p[1]) / (q[0] - p[0]);                         // height where it meets the axis
const meet = (l, m) => { const a = l(0), b = m(0), y = (b - a) / (l(1) - a - m(1) + b); return [l(y), y]; };
function nine([yq, xf, yp, xa, yj]) {
  const rim = y => Math.sqrt(y * (1 - y)), Q = [rim(yq), yq], J = [rim(yj), yj], e = on([0, 0], Q), h = on([0, 1], J);
  const A = [xa, yq * xa / Q[0]], F = [xf, yq], H = [e(yj), yj], I = [h(yq), yq], f = on([0, yq], A), g = on(F, H), Cc = [f(yp), yp], B = [f(yj), yj];
  const a = on([0, yp], F), D = meet(a, f), G = meet(a, h), c = on([0, A[1]], Cc), M = meet(c, g), d = on(I, B), Pp = [d(yp), yp], E = [a(M[1]), M[1]], i = on(Pp, E), yv = axis(F, H), yl = axis(I, B);
  const w = D[0], t = D[1] - yp, r = w * t / (w + Math.hypot(w, t)); // innermost triangle: half width, height, radius of its inner circle
  return { miss: [axis(Pp, E) - G[1], D[1] - r - .5],
    down: [[0, Q], [yl, [d(G[1]), G[1]]], [A[1], M], [yp, [a(yv), yv]], [yj, [i(D[1]), D[1]]]], // [height of the point, corner of the base]
    up: [[1, J], [yv, [g(A[1]), A[1]]], [G[1], Pp], [yq, [f(yl), yl]]] };
}
function solve(p) {
  for (let k = 0; k < 60; k++) {
    const r = nine(p).miss, e = 1e-7, J = [0, 1].map(j => p.map((_, i) => (nine(p.map((x, z) => x + (z === i ? e : 0))).miss[j] - r[j]) / e));
    const dot2 = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), a = dot2(J[0], J[0]), b = dot2(J[0], J[1]), c = dot2(J[1], J[1]), det = a * c - b * b;
    const u = (c * r[0] - b * r[1]) / det, v = (a * r[1] - b * r[0]) / det; p = p.map((x, i) => x - u * J[0][i] - v * J[1][i]);
  }
  return p;
}
// Checks the finished triangles from scratch, without the equations above.
function check(T) {
  const L = []; T.forEach((t, k) => t.forEach((p, i) => L.push([p, t[(i + 1) % 3], k])));
  const dist = (p, [a, b]) => Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / Math.hypot(b[0] - a[0], b[1] - a[1]);
  const pts = []; // vertices: crossings nearer than 1 % of the radius are meant to be one point
  L.forEach((l, i) => L.forEach((m, j) => { if (j <= i) return;
    const [a, b] = l, [c, d] = m, D = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]); if (Math.abs(D) < 1e-9) return;
    const s = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / D, t = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / D;
    if (s < -.002 || s > 1.002 || t < -.002 || t > 1.002) return;
    const p = [a[0] + s * (b[0] - a[0]), a[1] + s * (b[1] - a[1])]; let v = pts.find(v => Math.hypot(v.p[0] - p[0], v.p[1] - p[1]) < .01);
    if (!v) pts.push(v = { p, l: new Set() }); v.l.add(i); v.l.add(j); }));
  const triple = pts.filter(v => v.l.size > 2), error = Math.max(...triple.map(v => Math.max(...[...v.l].map(i => dist(v.p, L[i])))));
  // Small cells: walk round every face of the net of lines.
  const nb = pts.map(() => []); L.forEach((_, i) => { const on = pts.map((v, k) => k).filter(k => pts[k].l.has(i)).sort((x, y) => pts[x].p[0] - pts[y].p[0] || pts[x].p[1] - pts[y].p[1]); for (let k = 1; k < on.length; k++) { nb[on[k]].push(on[k - 1]); nb[on[k - 1]].push(on[k]); } });
  const ang = (a, b) => Math.atan2(pts[b].p[1] - pts[a].p[1], pts[b].p[0] - pts[a].p[0]), seen = new Set(), faces = [];
  nb.forEach((s, a) => s.forEach(b => { if (seen.has(a + '>' + b)) return; const f = []; let x = a, y = b;
    do { seen.add(x + '>' + y); f.push(x); const back = ang(y, x), turn = z => { let t = back - ang(y, z); while (t <= 1e-9) t += 2 * Math.PI; return t; }, z = nb[y].slice().sort((p, q) => turn(p) - turn(q))[0]; x = y; y = z; } while (x !== a || y !== b);
    faces.push(f); }));
  const corners = f => f.filter((v, i) => { const t = ang(f[(i + f.length - 1) % f.length], v) - ang(v, f[(i + 1) % f.length]); return Math.abs(Math.sin(t)) > 1e-3; });
  const holds = (t, o) => { const s = t.map((p, i) => { const q = t[(i + 1) % 3]; return (q[0] - p[0]) * (o[1] - p[1]) - (q[1] - p[1]) * (o[0] - p[0]); }); return s.every(x => x > 0) || s.every(x => x < 0); };
  // A cell of the chakras lies under an odd number of the nine triangles; what lies under an even number is the field between two rings.
  const all = faces.map(f => corners(f).map(v => pts[v].p)).filter(f => f.length < 9), mid = f => [0, 1].map(i => f.reduce((s, p) => s + p[i], 0) / f.length);
  const odd = all.filter(f => T.filter(t => holds(t, mid(f))).length % 2), cells = odd.filter(f => f.length === 3);
  return { triple: triple.length, error, cells, other: odd.length - cells.length, inside: cells.filter(t => holds(t, [0, 0])).length };
}
function sri() {
  const s = nine(solve([.6677, .126, .4627, .187, .398])), R = 101;
  const T = s.down.map(([y, [x, b]]) => [[0, y], [x, b], [-x, b]]).concat(s.up.map(([y, [x, b]]) => [[0, y], [x, b], [-x, b]])).map(t => t.map(([x, y]) => [2 * x, 1 - 2 * y])); // circle of radius 1, y downward
  const k = check(T);
  if (!(k.error < .001)) throw new Error('Sri Yantra: lines miss each other by ' + k.error);
  // 43 = 14 + 10 + 10 + 8 around, and the innermost one, which holds the bindu. The bindu itself is not counted.
  if (k.cells.length !== 43 || k.other || k.inside !== 1) throw new Error('Sri Yantra: ' + k.cells.length + ' small triangles, ' + k.inside + ' round the bindu');
  if (T.length !== 9 || T.flat().some(p => Math.hypot(...p) > 1.0000001)) throw new Error('Sri Yantra: a corner lies outside the circle');
  console.log(`tripura-sundari: ${k.triple} points where three lines meet, largest error ${(k.error * 100).toExponential(1)} % of the radius, ${k.cells.length} small triangles`);
  const big = t => t.map(([x, y]) => [C + R * x, C + R * y]), cells = k.cells.map(t => poly(big(t))).join('');
  return svg(bhupura(3) + circle(147, 1.2) + circle(144, 1.2) + circle(141, 1.2) + lotus(16, 124, 140, 1.2) + circle(124, 1.2, GROUND) + lotus(8, R, 123, 1.3) + circle(R, 1.4, HEART)
    + `<path d="${cells}" fill="${LOTUS}"/>` + pathEl(T.map(t => poly(big(t))).join(''), 1.15) + dot(2.2));
}

// --- The others -----------------------------------------------------------------------------------------------------------
// One lotus of eight petals round the heart of the figure, inside the square.
const eight = (heart, lines = 1, r = 98) => svg(bhupura(lines) + lotus(8, r, 146) + circle(r, 2, HEART) + heart);
const nested = (k, r, gap, w) => Array.from({ length: k }, (_, i) => triangle(r - i * gap, true, w)).join('');
const plain = () => eight(star(98));
const FIGURES = {
  'tripura-sundari': sri,
  kali: () => svg(bhupura(1) + circle(147, 1.8) + lotus(8, 100, 145) + circle(100, 1.6, HEART) + circle(95, 1.6) + circle(90, 1.6) + nested(5, 90, 15, 2) + dot()),
  tara: plain, dhumavati: plain, kamalatmika: plain, lakshmi: plain, shiva: plain, vishnu: plain,
  bhuvaneshwari: () => svg(bhupura(1) + lotus(16, 113, 147) + circle(113, 1.8, GROUND) + lotus(8, 76, 111) + circle(76, 2, HEART) + star(76)),
  'tripura-bhairavi': () => eight(nested(9, 98, 9.6, 1.6)),
  chhinnamasta: () => eight(triangle(98, true) + circle(49, 1.5) + circle(45, 1.5) + circle(41, 1.5) + triangle(41, true), 3),
  bagalamukhi: () => svg(bhupura(1) + lotus(16, 113, 147) + circle(113, 1.8, GROUND) + lotus(8, 76, 111) + circle(76, 2, HEART) + star(76) + triangle(30, true)),
  matangi: () => svg(bhupura(1) + lotus(16, 122, 148) + circle(122, 1.7, GROUND) + lotus(8, 92, 120) + circle(92, 1.7, GROUND) + lotus(8, 62, 90) + circle(62, 1.8, HEART) + triangle(62, true)),
  durga: () => svg(bhupura(1) + lotus(24, 118, 148, 1.5) + circle(118, 1.8, GROUND) + lotus(8, 80, 116) + circle(80, 2, HEART) + star(80) + triangle(31, true)),
  ganesha: () => eight(star(98) + triangle(38, false)),
};
fs.mkdirSync(OUT, { recursive: true });
for (const id in FIGURES) { const s = FIGURES[id](); if (s.length >= 12288) throw new Error(id + ': ' + s.length + ' bytes'); fs.writeFileSync(path.join(OUT, id + '.svg'), s); console.log(id, s.length); }
