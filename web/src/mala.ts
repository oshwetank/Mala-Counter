// Draws the whole mala as one hanging loop: every bead is really there, tiny far away and large at the thumb.
// It only runs while something moves, so a resting screen costs no battery.
export interface Look { n: number; ml: string; thread: string; big?: number[]; sep?: number[]; end: string; ground: string }
const SIZE = 192, FR = 8;
type Lv = { s: number; on: HTMLCanvasElement; off: HTMLCanvasElement };
const cache: { [id: string]: Lv[] } = {};
function cv(w: number, h: number) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

function levels(id: string, ground: string, done: (l: Lv[]) => void): void {
  const key = id + ground; if (cache[key]) { done(cache[key]); return; }
  const im = new Image();
  im.onload = () => {
    const out: Lv[] = []; let src: any = im, ps = SIZE;
    for (let s = SIZE; s >= 12; s /= 2) {                       // halving keeps tiny beads crisp
      const on = cv(s * FR, s), a = on.getContext('2d')!;
      if (s === SIZE) { a.shadowColor = 'rgba(255,238,208,.75)'; a.shadowBlur = s * .05; } a.drawImage(src, 0, 0, ps * FR, ps, 0, 0, s * FR, s); a.shadowColor = 'transparent';            // a thin rim of light: a red bead stays a bead on a red ground
     
      const off = cv(s * FR, s), b = off.getContext('2d')!;
      b.drawImage(on, 0, 0); b.globalCompositeOperation = 'source-atop'; b.globalAlpha = .36; b.fillStyle = ground; b.fillRect(0, 0, s * FR, s);
      out.push({ s, on, off }); src = on; ps = s;
    }
    for (const k in cache) delete cache[k];                      // one mala in memory at a time
    cache[key] = out; done(out);
  };
  im.src = 'beads/' + id + '.webp';
}

export function createMala(canvas: HTMLCanvasElement) {
  const g = canvas.getContext('2d')!;
  let W = 0, H = 0, dpr = 1, L: Look | null = null, lv: Lv[] | null = null;
  let xs: number[] = [], ys: number[] = [], ds: number[] = [], as: number[] = [], U = 1, STEP = .25;
  let at = 0, goal = 0, flip = 1, glow = 0, raf = 0, last = 0, slow = 0, quality = 1, drag = 0;
  const GURU = 2;
  // The end of a round: the head bead comes to the thumb and rests there (1), then the mala is turned round (2). Counting on never waits for it.
  let act = 0, actT = 0, nextDir = 1, spin = 1, big0 = 60; const REST = 620, TURN = 520;
  const cap = new Image(); cap.src = 'beads/gold.webp'; cap.onload = () => draw();

  function layout() {
    if (!L || !W) return;
    const cx = W / 2, top = Math.max(H * .045, Math.min(54, H * .12)), bot = H * .885, cy = (top + bot) / 2, ry = (bot - top) / 2, rx = Math.min(W * .455, H * .6);
    const big = big0 = Math.min(W * .19, H * .125) * (L.n < 40 ? .8 : 1), need = L.n + GURU, M = 720; STEP = Math.min(.25, need / 200);
    const px: number[] = [], py: number[] = [], pt: number[] = [];
    for (let i = 0; i <= M; i++) {
      const a = i / M * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      px.push(cx - rx * s * (1 - .10 * (1 + c) * .5 + .02 * c)); py.push(cy + ry * (c > 0 ? c : c * 1)); pt.push(Math.pow((1 + c) / 2, 5));
    }
    let lo = 1, hi = big, u: number[] = [];
    for (let k = 0; k < 26; k++) {                               // find the far-bead size that makes exactly n beads fit
      const m = (lo + hi) / 2; u = [0];
      for (let i = 1; i <= M; i++) { const d = m + (big - m) * (pt[i] + pt[i - 1]) / 2, dx = px[i] - px[i - 1], dy = py[i] - py[i - 1]; u.push(u[i - 1] + Math.sqrt(dx * dx + dy * dy) / (d * .97)); }
      if (u[M] > need) lo = m; else hi = m;
    }
    const min = (lo + hi) / 2, k = need / u[M]; U = need; xs = []; ys = []; ds = []; as = [];
    for (let q = 0, i = 0; q <= U + STEP / 2; q += STEP) {
      while (i < M - 1 && u[i + 1] * k < q) i++;
      const f = Math.max(0, Math.min(1, (q - u[i] * k) / (u[i + 1] * k - u[i] * k || 1)));
      xs.push(px[i] + (px[i + 1] - px[i]) * f); ys.push(py[i] + (py[i + 1] - py[i]) * f);
      ds.push(Math.min(big, (min + (big - min) * (pt[i] + (pt[i + 1] - pt[i]) * f)) / k));          // a short mala has room between its beads
      let a = Math.atan2(py[i + 1] - py[i], px[i + 1] - px[i]); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI; as.push(a);
    }
  }
  function look(u: number, arr: number[]): number { u = ((u % U) + U) % U; const f = u / STEP, i = Math.floor(f), a = arr[i], b = arr[i + 1 < arr.length ? i + 1 : 0]; return a + (b - a) * (f - i); }

  function tassel(x: number, y: number, d: number, col: string, end: string) {
    g.save(); g.translate(x, y); g.lineCap = 'round';
    if (end === 'cross') {
      g.fillStyle = '#c9a24a'; g.strokeStyle = '#6d4d14'; g.lineWidth = d * .05;
      const w = d * .24, r = (a: number, b: number, c: number, e: number) => { g.fillRect(a, b, c, e); g.strokeRect(a, b, c, e); };
      r(-w / 2, d * .5, w, d * 1.7); r(-d * .55, d * .95, d * 1.1, w); g.fillRect(-w / 2 + d * .03, d * .9, w - d * .06, w + d * .1);
    } else {
      const sway = Math.sin(at * 1.7) * d * .10 + Math.max(-1, Math.min(1, goal - at)) * d * .4 * flip;
      g.strokeStyle = col; g.lineWidth = Math.max(1, d * .26); g.beginPath(); g.moveTo(0, d * .5); g.lineTo(0, d * .84); g.stroke();
      const k = d > 30 ? 9 : 4;
      for (let p = 0; p < 2; p++) for (let i = -k; i <= k; i++) {                    // dark strands first, lit ones over them
        const f = i / k; g.strokeStyle = p ? col : 'rgba(0,0,0,.42)'; g.lineWidth = Math.max(.7, d * (p ? .034 : .06)); g.beginPath(); g.moveTo(f * d * .12, d * .86);
        g.bezierCurveTo(f * d * .42, d * 1.05, f * d * .36 + sway * .4, d * 1.4, f * d * .33 + sway, d * (1.92 - Math.abs(f) * .1)); g.stroke();
      }
      g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = Math.max(.6, d * .03); for (let i = -2; i < 0; i++) { g.beginPath(); g.moveTo(i * d * .03, d * .9); g.bezierCurveTo(i * d * .11, d * 1.1, i * d * .09 + sway * .4, d * 1.4, i * d * .08 + sway, d * 1.8); g.stroke(); }
      if (cap.width) { g.save(); g.translate(0, d * .84); g.rotate(Math.PI / 2); g.drawImage(cap, 0, 0, cap.height, cap.height, -d * .27, -d * .27, d * .54, d * .54); g.restore(); }
    }
    g.restore();
  }

  function draw() {
    if (!L || !lv || !W) return;
    const t0 = Date.now(), n = L.n, pos = at + drag;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    if (flip * spin < 1) { g.translate(W / 2, 0); g.scale(flip * spin || .001, 1); g.translate(-W / 2, 0); }
    // cord, with a soft shadow under it
    for (let p = 0; p < 2; p++) {
      g.strokeStyle = p ? L.thread : 'rgba(0,0,0,.30)'; g.lineWidth = p ? 1.6 : Math.max(5, Math.min(12, look(U / 2, ds) * .9));
      g.beginPath(); for (let i = 0; i < xs.length; i += 2) { const o = p ? 0 : 2.5; if (i) g.lineTo(xs[i], ys[i] + o); else g.moveTo(xs[i], ys[i] + o); } g.stroke();
    }
    const list: number[] = []; for (let i = 0; i <= n; i++) list.push(i);
    const uOf = (i: number) => (i === n ? n - .5 + GURU / 2 : i) - pos;
    const yOf: number[] = []; for (let i = 0; i <= n; i++) yOf.push(look(uOf(i), ys));
    list.sort((a, b) => yOf[a] - yOf[b]);
    for (let j = 0; j <= n; j++) {
      const i = list[j], u = uOf(i), guru = i === n, x = look(u, xs), y = yOf[i]; let d = look(u, ds);
      let sx = 1, sy = 1;
      if (guru) { d = Math.max(d, big0 * .5); if (L.end === 'imam') { sx = 1.75; sy = .95; } else sx = sy = 1.42; tassel(flip < 0 ? x : x, y, d, L.thread, L.end); }
      else if (L.big && L.big.indexOf(i) >= 0) sx = sy = 1.22;
      const w = d * 1.24 * sx, h = d * 1.24 * sy;                   // the sprite leaves a margin around the bead
      if (d > 20) { g.fillStyle = 'rgba(0,0,0,.26)'; g.beginPath(); g.save(); g.translate(x, y + d * .44); g.scale(1, .34); g.arc(0, 0, d * .46, 0, 7); g.restore(); g.fill(); }
      let q = lv[0]; for (let k = 1; k < lv.length; k++) if (lv[k].s >= w * dpr * .9) q = lv[k];
      const done = guru || act > 0 || i < pos - .5 + 1e-6, roll = d > 16 && !guru ? pos * 2.6 : 0, fr = (i * 7 + ((i * i) % 5) + roll) % FR, f = (Math.floor(fr) + FR) % FR, mix = fr - Math.floor(fr);   // a bead rolls under the thumb as it passes
      const a = look(u, as);
      g.save(); g.translate(x, y); if (d > 9) g.rotate(a); if (flip < 0) g.scale(-1, 1);
      g.drawImage(done ? q.on : q.off, f * q.s, 0, q.s, q.s, -w / 2, -h / 2, w, h);
      if (mix > .04 && d > 16) { g.globalAlpha = mix; g.drawImage(done ? q.on : q.off, (f + 1) % FR * q.s, 0, q.s, q.s, -w / 2, -h / 2, w, h); g.globalAlpha = 1; }
      if (!done && d > 20) { g.globalAlpha = Math.max(0, 1 - Math.abs(u) * .30); g.drawImage(q.on, f * q.s, 0, q.s, q.s, -w / 2, -h / 2, w, h); g.globalAlpha = 1; } // beads near the thumb are lit
      if (guru && cap.width && L.end !== 'cross') for (let e = -1; e < 2; e += 2) g.drawImage(cap, 0, 0, cap.height, cap.height, e * w * .4 - d * .33, -d * .33, d * .66, d * .66);
      g.restore();
      if (L.sep && L.sep.indexOf(i) >= 0) { const v = u - .5; g.fillStyle = '#e6c36a'; g.beginPath(); g.arc(look(v, xs), look(v, ys), Math.max(1.6, d * .17), 0, 7); g.fill(); }
    }
    if (glow > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = glow * .55; g.strokeStyle = '#ffcf6b'; g.lineWidth = 14; g.beginPath(); for (let i = 0; i < xs.length; i += 2) if (i) g.lineTo(xs[i], ys[i]); else g.moveTo(xs[i], ys[i]); g.stroke(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    const ms = Date.now() - t0;                                      // step down resolution on slow phones
    if (ms > 22) { if (++slow > 6 && quality > .5) { quality -= .25; slow = 0; resize(); } } else if (slow > 0) slow -= .5;
  }
  function tick() {
    raf = 0; const now = Date.now(), dt = Math.min(48, now - last); last = now;
    const k = 1 - Math.exp(-dt / 70); at += (goal - at) * k; if (Math.abs(goal - at) < .004) at = goal;
    if (glow > 0) glow = Math.max(0, glow - dt / 1100);
    if (act) {
      const e = now - actT;
      if (act === 1 && e > REST) { act = 2; actT = now; if (nextDir === flip) { act = 0; at = goal - (L ? L.n + GURU : 0); goal = 0; } }
      else if (act === 2) { spin = Math.cos(Math.min(1, e / TURN) * Math.PI); if (e >= TURN / 2 && flip !== nextDir) { flip = nextDir; at = goal = -.9; } if (flip === nextDir) spin = -spin; if (e >= TURN) { act = 0; spin = 1; goal = 0; } }
    }
    draw(); if (at !== goal || glow > 0 || act) run();
  }
  /** A count that comes during the turn finishes it at once. */
  function settle() { if (!act) return; act = 0; spin = 1; flip = nextDir; at = goal = 0; }
  function run() { if (!raf) { if (Date.now() - last > 60) last = Date.now() - 16; raf = requestAnimationFrame(tick); } }
  function resize() {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W) return;
    dpr = Math.max(.75, Math.min(2, window.devicePixelRatio || 1) * quality);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); layout(); draw();
  }
  return {
    resize,
    set(l: Look) { L = l; lv = null; layout(); const want = l; levels(l.ml, l.ground, x => { if (L === want) { lv = x; draw(); } }); },
    /** pos = beads passed; parity decides which way the mala is being pulled. */
    jump(pos: number, dir: number) { settle(); flip = dir; at = goal = pos; drag = 0; draw(); },
    go(pos: number) { settle(); goal = pos; drag = 0; run(); },
    /** After the last bead: the head bead is touched, then the mala is turned; or it simply goes on, where that is the custom. */
    turn(dir: number) { settle(); const n = L ? L.n : 0; drag = 0; glow = 1; nextDir = dir; act = 1; actT = Date.now(); goal = n - .5 + GURU / 2; if (at < n - 3) at = n - 3; run(); },
    pull(f: number) { drag = f; draw(); },
    beadWidth: () => ds[0] || 60,
    flip: () => flip
  };
}
export type Mala = ReturnType<typeof createMala>;
