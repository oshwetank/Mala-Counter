package app.mala;

import java.nio.ByteBuffer;
import java.nio.ByteOrder;

/**
 * The ear for Android: the same rules as ear/ear.c, line for line, in Java, so that the app needs no machine code for each kind of processor.
 * test/ear.test.mjs runs both on the same sound and asks for the same count. Nothing that is heard is kept.
 * Why and how: docs/research/counting-by-voice.md
 */
final class Ear {
    static final int MAX = 400, WAYS = 4;
    private static final int W = 400, H = 160, NF = 512, NB = 40, FIRST = 30, RING = 2048, HOLD = 12;
    private static final float INF = 1e9f, SUB = 4f, DEL = 1.5f, INS = 4f, WAIT = .05f, EASY = 2.2f, HARD = 1.2f, MORE = 1f, LOST = .4f, DOWN = 1.73f;

    private int C, L, K, R, P; private boolean ready;
    private float[][] stem, dw, pw, out; private float[] stemb, outb; private float[][] dwb, pwb;
    private final float[] win = new float[W], co = new float[NF / 2], si = new float[NF / 2]; private final float[][] mel = new float[NB][]; private final int[] m0 = new int[NB];

    boolean load(byte[] file) {
        ready = false; if (file.length < 12 || file[0] != 'E' || file[1] != 'A' || file[2] != 'R' || file[3] != '1') return false;
        C = file[4] & 255 | (file[9] & 255) << 8; L = file[5]; K = file[6]; R = file[7]; P = file[8];
        if (file.length != 12 + C * (8 + NB * 5) + L * C * (8 + K) + L * C * (8 + C) + P * (8 + C)) return false;
        ByteBuffer b = ByteBuffer.wrap(file).order(ByteOrder.LITTLE_ENDIAN); b.position(12);
        stem = new float[C][NB * 5]; stemb = new float[C]; for (int c = 0; c < C; c++) { row(b, stem[c], 0, NB * 5); stemb[c] = b.getFloat(); }
        dw = new float[L][C * K]; dwb = new float[L][C]; pw = new float[L][C * C]; pwb = new float[L][C];
        for (int l = 0; l < L; l++) { for (int c = 0; c < C; c++) { row(b, dw[l], c * K, K); dwb[l][c] = b.getFloat(); } for (int c = 0; c < C; c++) { row(b, pw[l], c * C, C); pwb[l][c] = b.getFloat(); } }
        out = new float[P][C]; outb = new float[P]; for (int p = 0; p < P; p++) { row(b, out[p], 0, C); outb[p] = b.getFloat(); }
        for (int i = 0; i < W; i++) win[i] = (float) (.5 - .5 * Math.cos(2 * Math.PI * i / W));
        for (int i = 0; i < NF / 2; i++) { co[i] = (float) Math.cos(2 * Math.PI * i / NF); si[i] = (float) -Math.sin(2 * Math.PI * i / NF); }
        double lo = 1127 * Math.log(1 + 100 / 700.), hi = 1127 * Math.log(1 + 7600 / 700.), st = (hi - lo) / (NB + 1);
        for (int m = 0; m < NB; m++) {                                                  // only the part of each band that is not nothing
            float[] v = new float[NF / 2 + 1]; int a = -1, z = 0; for (int i = 0; i <= NF / 2; i++) { double x = (1127 * Math.log(1 + i * 31.25 / 700) - lo) / st - m, y = x < 1 ? x : 2 - x; if (y > 0) { v[i] = (float) y; if (a < 0) a = i; z = i; } }
            m0[m] = Math.max(a, 0); mel[m] = java.util.Arrays.copyOfRange(v, m0[m], z + 1);
        }
        hist = new float[L][K][C]; hn = new int[L]; a = new float[C]; d = new float[C]; lp = new float[P]; ready = true; reset(); return true;
    }
    private static void row(ByteBuffer b, float[] w, int at, int n) { float s = b.getFloat(); for (int i = 0; i < n; i++) w[at + i] = s * b.get(); }

    /* ---------- state ---------- */
    private final float[] pcm = new float[W], mean = new float[NB], lev = new float[RING], re = new float[NF], im = new float[NF]; private final float[][] fb = new float[FIRST][NB], sx = new float[5][NB];
    private float last, lnow, usual, lasts; private int np, nfr, pre, sn, T, heard, until, shown; private float[][][] hist; private int[] hn; private float[] a, d, lp;
    private final StringBuilder spel = new StringBuilder(); private int lastp;

    /* ---------- the mantra and the path ---------- */
    private static final class Toks {                                                    // what one place on the path has cost, how many mantras lie behind it, when the last ended and began
        final float[] c; final int[] n, at, beg, from, gone; Toks(int k) { c = new float[k]; n = new int[k]; at = new int[k]; beg = new int[k]; from = new int[k]; gone = new int[k]; }
        void put(int i, Toks o, int j) { c[i] = o.c[j]; n[i] = o.n[j]; at[i] = o.at[j]; beg[i] = o.beg[j]; from[i] = o.from[j]; gone[i] = o.gone[j]; }
        void set(int i, float x, int t) { c[i] = x; n[i] = 0; at[i] = -999; beg[i] = from[i] = t; gone[i] = 0; }
    }
    private static final class Way { final int n; final byte[] s, o; final Toks G, S; Way(byte[] s, byte[] o) { n = s.length; this.s = s; this.o = o; G = new Toks(n); S = new Toks(n); } }
    private final java.util.ArrayList<Way> way = new java.util.ArrayList<>(); private final Toks F = new Toks(1), z = new Toks(8);   // z: nF, top, src, ps, pg, s0, g0

    void reset() {
        np = nfr = pre = sn = T = heard = until = lastp = 0; last = lnow = usual = lasts = 0; spel.setLength(0); for (float[] x : sx) java.util.Arrays.fill(x, 0); java.util.Arrays.fill(lev, 0); java.util.Arrays.fill(hn, 0);
        for (float[][] x : hist) for (float[] y : x) java.util.Arrays.fill(y, 0); again();
    }
    void again() { F.set(0, 0, T); shown = 0; for (Way w : way) for (int k = 0; k < w.n; k++) { w.G.set(k, INF, T); w.S.set(k, INF, T); } }
    void clear() { way.clear(); again(); }
    boolean add(byte[] s, byte[] o) { if (way.size() >= WAYS || s.length < 2 || s.length > MAX) return false; for (int i = 0; i < s.length; i++) if (s[i] < 0 || s[i] >= P) s[i] = 0; way.add(new Way(s, o)); again(); return true; }

    private int path() {
        float best = -INF, nb = -INF; for (int p = 0; p < P; p++) { if (lp[p] > best) best = lp[p]; if (p > 0 && lp[p] > nb) nb = lp[p]; }
        float blank = best - lp[0], pb = lp[0] < 0 ? (float) Math.exp(lp[0]) : 1, gap = blank <= 0 ? 0 : Math.min(blank + MORE, INS), fl = blank <= 0 ? 0 : (T < until ? EASY : HARD) * (1 - pb), miss = Math.max(best - nb, 0) + SUB, lg = Math.min(fl, gap);
        final int nF = 0, top = 1, src = 2, ps = 3, pg = 4, s0 = 5, g0 = 6; z.put(nF, F, 0); z.c[nF] += fl; z.set(top, INF, 0);
        for (Way y : way) {
            int N = y.n; Toks S = y.S, G = y.G; z.put(src, F, 0); z.from[src] = T; z.gone[src] = 0; z.set(ps, INF, 0); float v = 0; int w = 0, most = (int) (LOST * N);
            for (int k = N - 1; k >= 0 && k > N - 4; k--) { if (k < N - 1) { v += y.o[k + 1] != 0 ? .25f * DEL : DEL; if (y.o[k + 1] == 0) w++; } if (S.c[k] + v + lg < z.c[nF] && S.gone[k] + w <= most) { z.put(nF, S, k); z.c[nF] += v + lg; z.n[nF]++; z.at[nF] = T; z.beg[nF] = z.from[nF]; } }
            for (int k = 0; k < N; k++) {
                z.put(s0, S, k); z.put(g0, G, k); float e = best - lp[y.s[k]]; if (e > miss) e = miss;
                if (k > 0) {
                    float q = y.o[k - 1] != 0 ? .25f * DEL : DEL, jump = z.c[src] + q, u = z.c[g0], b = z.c[ps] + (y.s[k] == y.s[k - 1] ? 1 : 0);
                    z.c[src] = jump; if (y.o[k - 1] == 0) z.gone[src]++; if (u <= b && u < jump) z.put(src, z, g0); else if (b < jump) { z.put(src, z, ps); z.c[src] = b; }
                    z.put(pg, z, u <= z.c[ps] ? g0 : ps); z.c[pg] += k > N - 4 ? gap + WAIT : gap; G.put(k, z, pg);
                }
                S.put(k, z, z.c[s0] <= z.c[src] ? s0 : src); S.c[k] += e; z.put(ps, z, s0);
                if (S.c[k] < z.c[top]) z.put(top, S, k); if (G.c[k] < z.c[top]) z.put(top, G, k);
            }
        }
        F.put(0, z, nF); if (F.c[0] <= z.c[top]) z.put(top, F, 0); float m = z.c[top]; F.c[0] -= m;
        for (Way y : way) for (int k = 0; k < y.n; k++) { y.S.c[k] = Math.min(y.S.c[k] - m, INF); y.G.c[k] = Math.min(y.G.c[k] - m, INF); }
        int r = 0; if (z.n[top] > shown && T - z.at[top] >= HOLD) {
            float l = -INF; for (int t = Math.max(z.beg[top], T - RING + 1); t <= z.at[top]; t++) if (lev[t & (RING - 1)] > l) l = lev[t & (RING - 1)];
            if (heard < 4 || l > usual - DOWN) { r = z.n[top] - shown; heard++; usual += (l - usual) / Math.min(heard, 8); lasts += (z.at[top] - z.beg[top] - lasts) / Math.min(heard, 8); until = z.at[top] + 100 + (int) (1.5f * lasts); } shown = z.n[top];
        }
        return r;
    }

    private static float dot(float[] x, int at, float[] y, int n) {
        float a = 0, b = 0, c = 0, d = 0; int i = 0; for (; i + 3 < n; i += 4) { a += x[at + i] * y[i]; b += x[at + i + 1] * y[i + 1]; c += x[at + i + 2] * y[i + 2]; d += x[at + i + 3] * y[i + 3]; } for (; i < n; i++) a += x[at + i] * y[i]; return a + b + c + d;
    }
    private int frame(float[] x) {
        System.arraycopy(x, 0, sx[sn % 5], 0, NB); sn++; if (sn < 3 || (sn & 1) == 0) return 0;
        for (int c = 0; c < C; c++) { float v = stemb[c]; for (int j = 0; j < 5; j++) if (sn - 5 + j >= 0) v += dot(stem[c], j * NB, sx[(sn - 5 + j) % 5], NB); a[c] = v > 0 ? v : 0; }
        for (int l = 0; l < L; l++) {
            System.arraycopy(a, 0, hist[l][hn[l] % K], 0, C); int n = ++hn[l]; if (n <= R) return 0;
            System.arraycopy(dwb[l], 0, d, 0, C); float[] w = dw[l]; for (int j = 0; j < K; j++) { int i = n - K + j; if (i < 0) continue; float[] q = hist[l][i % K]; for (int c = 0; c < C; c++) d[c] += w[c * K + j] * q[c]; }
            for (int c = 0; c < C; c++) if (d[c] < 0) d[c] = 0;
            float[] q = hist[l][(n - 1 - R) % K]; for (int c = 0; c < C; c++) a[c] = q[c] + pwb[l][c] + dot(pw[l], c * C, d, C);
        }
        float m = -INF, s = 0; int top = 0; for (int p = 0; p < P; p++) { lp[p] = outb[p] + dot(out[p], 0, a, C); if (lp[p] > m) { m = lp[p]; top = p; } }
        for (int p = 0; p < P; p++) s += (float) Math.exp(lp[p] - m); s = m + (float) Math.log(s); for (int p = 0; p < P; p++) lp[p] -= s;
        lev[T & (RING - 1)] = lnow; if (top != 0 && top != lastp && spel.length() < 1023) spel.append((char) ('A' + top)); lastp = top;
        int r = way.isEmpty() ? 0 : path(); T++; return r;
    }
    private final float[] e = new float[NB], y = new float[NB];
    private int band() {
        float en = 0; for (int i = 0; i < NF; i++) { re[i] = i < W ? pcm[i] * win[i] : 0; im[i] = 0; } for (int i = 0; i < W; i++) en += re[i] * re[i];
        for (int i = 1, j = 0; i < NF; i++) { int bit = NF >> 1; for (; (j & bit) != 0; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { float t = re[i]; re[i] = re[j]; re[j] = t; } }
        for (int len = 2; len <= NF; len <<= 1) { int h = len / 2, st = NF / len; for (int i = 0; i < NF; i += len) for (int k = 0; k < h; k++) { float wr = co[k * st], wi = si[k * st]; int p = i + k, q = p + h; float tr = re[q] * wr - im[q] * wi, ti = re[q] * wi + im[q] * wr; re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti; } }
        for (int i = 0; i <= NF / 2; i++) re[i] = re[i] * re[i] + im[i] * im[i];
        for (int m = 0; m < NB; m++) { float v = 0; float[] w = mel[m]; int o = m0[m]; for (int i = 0; i < w.length; i++) v += w[i] * re[o + i]; e[m] = (float) Math.log(v + 1e-10f); }
        lnow = .5f * (float) Math.log(en / W + 1e-12f);
        if (pre < FIRST) {
            System.arraycopy(e, 0, fb[pre++], 0, NB); if (pre < FIRST) return 0; for (int m = 0; m < NB; m++) { float v = 0; for (float[] f : fb) v += f[m]; mean[m] = v / FIRST; }
            int r = 0; for (float[] f : fb) { for (int m = 0; m < NB; m++) { mean[m] += (f[m] - mean[m]) / 300; y[m] = (f[m] - mean[m]) / 4; } r += frame(y); } return r;
        }
        for (int m = 0; m < NB; m++) { mean[m] += (e[m] - mean[m]) / 300; y[m] = (e[m] - mean[m]) / 4; } return frame(y);
    }
    /** 16 kHz sound, one channel. Answers how many mantras have just been completed. */
    int hear(short[] x, int n) {
        int r = 0; if (!ready) return 0;
        for (int i = 0; i < n; i++) { float v = x[i] / 32768f; if (nfr == 0 && np == 0) last = v; pcm[np++] = v - .97f * last; last = v; if (np == W) { r += band(); nfr++; np = W - H; System.arraycopy(pcm, H, pcm, 0, np); } }
        return r;
    }
    float level() { return lnow; }
    /** The sounds heard since the last call, as letters from 'A': so a mantra of one's own is learned. */
    String sounds() { String s = spel.toString(); spel.setLength(0); return s; }
}
