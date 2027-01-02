/*
 * The ear: hears a mantra being said and counts it. One file for the web (WebAssembly), Android and the iPhone.
 * No libraries, no files, no network, no clock: samples go in, counts come out. Nothing that is heard is kept.
 *
 *   16 kHz sound -> 40 bands every 10 ms, less the slow mean of each band (a soft voice and a loud one look alike)
 *                -> a small network that says which speech sound is heard, 50 times a second (ear.bin, made by scripts/ear)
 *                -> the cheapest path through  [anything | the mantra | the mantra | anything ...]
 *
 * Why this way, with sources and measurements: docs/research/counting-by-voice.md
 */
#include "ear.h"
#ifdef EAR_BARE                        /* WebAssembly without a C library */
#define sqrtf __builtin_sqrtf
#define floorf __builtin_floorf
static float expo(float x) { if (x < -80) return 0; if (x > 80) x = 80; float n = floorf(x * 1.442695041f + .5f), r = x - n * .693147181f; union { int i; float f; } u; u.i = ((int)n + 127) << 23; return u.f * (1 + r * (1 + r * (.5f + r * (.166666667f + r * (.041666667f + r * .008333333f))))); }
static float lnf(float x) { union { float f; int i; } u; u.f = x; int e = (u.i >> 23) - 127; u.i = (u.i & 0x7fffff) | 0x3f800000; float m = u.f; if (m > 1.41421356f) { m *= .5f; e++; } float y = (m - 1) / (m + 1), z = y * y; return e * .693147181f + 2 * y * (1 + z * (.333333333f + z * (.2f + z * (.142857143f + z * .111111111f)))); }
static float cosp(float x) { /* 0..2 pi */ x = x > 3.14159265f ? 6.28318531f - x : x; int s = x > 1.57079633f; if (s) x = 3.14159265f - x; float z = x * x, c = 1 - z * (.5f - z * (.0416666667f - z * (.00138888889f - z * (2.48015873e-5f - z * 2.75573192e-7f)))); return s ? -c : c; }
static float sinp(float x) { x -= 1.57079633f; return cosp(x < 0 ? -x : x); }
void *memset(void *p, int c, unsigned long n) { unsigned char *q = p; while (n--) *q++ = (unsigned char)c; return p; }
void *memcpy(void *d, const void *s, unsigned long n) { unsigned char *a = d; const unsigned char *b = s; while (n--) *a++ = *b++; return d; }
void *memmove(void *d, const void *s, unsigned long n) { unsigned char *a = d; const unsigned char *b = s; if (a < b) while (n--) *a++ = *b++; else while (n--) a[n] = b[n]; return d; }
#else
#include <math.h>
#include <string.h>
#define expo expf
#define lnf logf
#define cosp cosf
#define sinp sinf
#endif

#define W 400                          /* 25 ms window */
#define H 160                          /* 10 ms step */
#define NF 512
#define NB 40
#define FIRST 30                       /* the mean starts as that of the first 0.3 s */
#define MAXC 320
#define MAXL 12
#define MAXK 11
#define MAXP 32
#define INF 1e9f
#define RING 2048                      /* 40 s of loudness */

/* ---------- the network, weights unpacked from ear.bin ---------- */
static int C, L, K, R, P, ready;
static float stem[MAXC][NB * 5], stemb[MAXC], dw[MAXL][MAXC][MAXK], dwb[MAXL][MAXC], pw[MAXL][MAXC * MAXC], pwb[MAXL][MAXC], out[MAXP][MAXC], outb[MAXP];
static float win[W], co[NF / 2], si[NF / 2]; static int bf[NB + 2]; static float mel[NB][NF / 2 + 1];

static const unsigned char *rd;
static float rf(void) { float f; memcpy(&f, rd, 4); rd += 4; return f; }
static void row(float *w, int n) { float s = rf(); for (int i = 0; i < n; i++) w[i] = s * (signed char)rd[i]; rd += n; }

int ear_load(const unsigned char *b, int n) {
  ready = 0; if (n < 12 || b[0] != 'E' || b[1] != 'A' || b[2] != 'R' || b[3] != '1') return 0;
  C = b[4] | b[9] << 8; L = b[5]; K = b[6]; R = b[7]; P = b[8]; if (C > MAXC || L > MAXL || K > MAXK || P > MAXP) return 0;
  if (n != 12 + C * (8 + NB * 5) + L * C * (8 + K) + L * C * (8 + C) + P * (8 + C)) return 0;
  rd = b + 12;
  for (int c = 0; c < C; c++) { row(stem[c], NB * 5); stemb[c] = rf(); }
  for (int l = 0; l < L; l++) { for (int c = 0; c < C; c++) { row(dw[l][c], K); dwb[l][c] = rf(); } for (int c = 0; c < C; c++) { row(&pw[l][c * C], C); pwb[l][c] = rf(); } }
  for (int p = 0; p < P; p++) { row(out[p], C); outb[p] = rf(); }
  for (int i = 0; i < W; i++) win[i] = .5f - .5f * cosp(6.28318531f * i / W);
  for (int i = 0; i < NF / 2; i++) { co[i] = cosp(6.28318531f * i / NF); si[i] = -sinp(6.28318531f * i / NF); }
  float lo = 1127 * lnf(1 + 100 / 700.f), hi = 1127 * lnf(1 + 7600 / 700.f), st = (hi - lo) / (NB + 1);
  for (int m = 0; m < NB; m++) for (int i = 0; i <= NF / 2; i++) { float x = (1127 * lnf(1 + i * 31.25f / 700) - lo) / st - m, v = x < 1 ? x : 2 - x; mel[m][i] = v > 0 ? v : 0; }
  for (int m = 0; m < NB + 2; m++) bf[m] = 0;
  ready = 1; ear_reset(); return 1;
}

/* ---------- state ---------- */
static float pcm[W], last; static int np, nfr, pre; static float fb[FIRST][NB], mean[NB];
static float sx[5][NB]; static int sn;                                   /* last five frames before the first layer */
static float hist[MAXL][MAXK][MAXC]; static int hn[MAXL];                  /* what each layer remembers */
static float lev[RING], lnow; static int T;                              /* T = 20 ms steps so far */

/* ---------- the mantra and the path ---------- */
typedef struct { float c; int n, at, beg, from, gone; } Tok;                   /* cost, mantras so far, where the last one ended and began, where the one under way began, how many of its sounds were not there */
typedef struct { int N; unsigned char s[EAR_MAX], o[EAR_MAX]; Tok G[EAR_MAX], S[EAR_MAX]; } Way;
static Way way[EAR_WAYS]; static int nw; static Tok F; static int shown;
static float LAM = 1.f, usual, lasts; static int heard, until;
#ifndef EAR_LAB
#define SUB 4.f                       /* another sound in its place */
#define DEL 1.5f                       /* a sound left out */
#define INS 4.f                        /* a sound too many */
#define WAIT .05f                      /* each 20 ms of silence after the last sounds: the mantra is over, even if its last sound was not heard */
#define MORE 1.f                       /* a sound that does not belong costs at least this, or crowd noise hides any mantra */
#define LOST .4f                       /* of its sounds so many may be missing, not more */
#define HOLD 12                        /* 0.24 s: the path must be sure that the mantra has ended */
#define EASY 2.2f                     /* in the middle of japa the next mantra is expected: a hurried one counts too */
#define HARD 1.2f                       /* before the first one, and after a pause, it must be clearer */
#else
float SUB = 4.f, DEL = 1.5f, INS = 4.f, WAIT = .05f, EASY = 2.2f, HARD = 1.2f, LOST = .4f, MORE = 1.f; int HOLD = 12;
#endif
#define DOWN 1.73f                     /* 15 dB below this person's usual voice: somebody else, further away (natural log of amplitude) */

static char spel[1024]; static int spn; static int lastp; static int took[64][3];
void ear_reset(void) {
  np = nfr = pre = sn = T = 0; last = 0; lnow = 0; spn = 0; lastp = 0; spel[0] = 0; heard = 0; usual = 0; lasts = 0; until = 0;
  memset(sx, 0, sizeof sx); memset(hist, 0, sizeof hist); memset(hn, 0, sizeof hn); memset(lev, 0, sizeof lev); ear_again();
}
void ear_again(void) { Tok z = { INF, 0, -999, T, T, 0 }; F = z; F.c = 0; shown = 0; for (int w = 0; w < EAR_WAYS; w++) for (int k = 0; k < EAR_MAX; k++) way[w].G[k] = way[w].S[k] = z; }
void ear_strict(float x) { LAM = x; }
void ear_clear(void) { nw = 0; ear_again(); }
int ear_add(const unsigned char *s, const unsigned char *o, int n) {
  if (nw >= EAR_WAYS || n < 2 || n > EAR_MAX) return 0; Way *w = &way[nw++]; w->N = n; for (int i = 0; i < n; i++) { w->s[i] = s[i] < P ? s[i] : 0; w->o[i] = o ? o[i] : 0; } ear_again(); return 1;
}

static int path(const float *lp) {
  float best = -INF, nb = -INF; for (int p = 0; p < P; p++) { if (lp[p] > best) best = lp[p]; if (p && lp[p] > nb) nb = lp[p]; }
  float blank = best - lp[0], pb = lp[0] < 0 ? expo(lp[0]) : 1, gap = blank <= 0 ? 0 : blank + MORE < INS ? blank + MORE : INS, fl = blank <= 0 ? 0 : LAM * (T < until ? EASY : HARD) * (1 - pb), miss = (best - nb > 0 ? best - nb : 0) + SUB, lg = fl < gap ? fl : gap;
  Tok nF = F; nF.c += fl; float m = INF; Tok top = { INF, 0, 0, 0, 0, 0 };
  for (int w = 0; w < nw; w++) {
    Way *y = &way[w]; int N = y->N; Tok src = F, ps = { INF, 0, 0, 0, 0, 0 }, pg, *S = y->S, *G = y->G; src.from = T; src.gone = 0; float v = 0; int u = 0, most = (int)(LOST * N);
    for (int k = N - 1; k >= 0 && k > N - 4; k--) { if (k < N - 1) { v += y->o[k + 1] ? .25f * DEL : DEL; u += !y->o[k + 1]; } if (S[k].c + v + lg < nF.c && S[k].gone + u <= most) { nF = S[k]; nF.c += v + lg; nF.n++; nF.at = T; nF.beg = nF.from; } }
    for (int k = 0; k < N; k++) {
      Tok s0 = S[k], g0 = G[k]; float e = best - lp[y->s[k]]; if (e > miss) e = miss;
      if (k) { /* from the silence before it, from the sound before it, or over a missing sound */
        float d = y->o[k - 1] ? .25f * DEL : DEL, jump = src.c + d, a = g0.c, b = ps.c + (y->s[k] == y->s[k - 1]);
        src.c = jump; src.gone += !y->o[k - 1]; if (a <= b && a < jump) src = g0; else if (b < jump) { src = ps; src.c = b; }
        pg = a <= ps.c ? g0 : ps; pg.c += k > N - 4 ? gap + WAIT : gap; G[k] = pg;
      }
      S[k] = s0.c <= src.c ? s0 : src; S[k].c += e; ps = s0;
      if (S[k].c < top.c) top = S[k]; if (G[k].c < top.c) top = G[k];
    }
  }
  F = nF; if (F.c <= top.c) top = F; m = top.c; F.c -= m;
  for (int w = 0; w < nw; w++) for (int k = 0; k < way[w].N; k++) { way[w].S[k].c -= m; way[w].G[k].c -= m; if (way[w].S[k].c > INF) way[w].S[k].c = INF; if (way[w].G[k].c > INF) way[w].G[k].c = INF; }
  int r = 0; if (top.n > shown && T - top.at >= HOLD) {
    float a = -INF; for (int t = top.beg > T - RING + 1 ? top.beg : T - RING + 1; t <= top.at; t++) if (lev[t & (RING - 1)] > a) a = lev[t & (RING - 1)];
    if (heard < 4 || a > usual - DOWN) { r = top.n - shown; heard++; usual += (a - usual) / (heard < 8 ? heard : 8); lasts += (top.at - top.beg - lasts) / (heard < 8 ? heard : 8); until = top.at + 100 + (int)(1.5f * lasts); took[0][0] = top.at; } shown = top.n;
  }
  return r;
}

#ifdef EAR_LAB
static float *lab; static int labn, labm; void lab_to(float *p, int n) { lab = p; labm = n; labn = 0; } int lab_n(void) { return labn; }
int lab_path(const float *x, int n, int *o) { int r = 0; for (int i = 0; i < n; i++, x += P + 1) { lnow = x[P]; lev[T & (RING - 1)] = lnow; int k = path(x); while (k--) o[r++] = T; T++; } return r; }
#endif

/* one frame of 40 bands for the network; every second one gives an answer */
static int frame(const float *x) {
  static float a[MAXC], b[MAXC], lp[MAXP];
  memcpy(sx[sn % 5], x, sizeof(float) * NB); sn++; if (sn < 3 || !(sn & 1)) return 0;   /* centred on even frames, two frames ahead */
  for (int c = 0; c < C; c++) { float v = stemb[c]; for (int j = 0; j < 5; j++) { if (sn - 5 + j < 0) continue; const float *q = sx[(sn - 5 + j) % 5], *w = stem[c] + j * NB; for (int i = 0; i < NB; i++) v += w[i] * q[i]; } a[c] = v > 0 ? v : 0; }
  for (int l = 0; l < L; l++) {          /* x + point(relu(depth(x))); each layer sees R steps ahead, so its answer comes R steps later */
    memcpy(hist[l][hn[l] % K], a, sizeof(float) * C); int n = ++hn[l]; if (n <= R) return 0;
    for (int c = 0; c < C; c++) { float v = dwb[l][c]; for (int j = 0; j < K; j++) { int i = n - K + j; if (i >= 0) v += dw[l][c][j] * hist[l][i % K][c]; } b[c] = v > 0 ? v : 0; }
    const float *q = hist[l][(n - 1 - R) % K];
    for (int c = 0; c < C; c++) { float v = pwb[l][c]; const float *w = &pw[l][c * C]; for (int i = 0; i < C; i++) v += w[i] * b[i]; a[c] = q[c] + v; }
  }
  float m = -INF, s = 0; int top = 0; for (int p = 0; p < P; p++) { float v = outb[p]; for (int c = 0; c < C; c++) v += out[p][c] * a[c]; lp[p] = v; if (v > m) { m = v; top = p; } }
  for (int p = 0; p < P; p++) s += expo(lp[p] - m); s = m + lnf(s); for (int p = 0; p < P; p++) lp[p] -= s;
  lev[T & (RING - 1)] = lnow; if (top && top != lastp && spn < 1023) { spel[spn++] = (char)top; spel[spn] = 0; } lastp = top;
#ifdef EAR_LAB                          /* scripts/ear/lab.py: the network once, then many searches */
  if (labn < labm) { memcpy(lab + labn * (P + 1), lp, sizeof(float) * P); lab[labn++ * (P + 1) + P] = lnow; }
#endif
  int r = nw ? path(lp) : 0; T++; return r;
}

static int band(void) {                 /* the window is full: 40 bands */
  static float re[NF], im[NF]; float e[NB], y[NB], en = 0;
  for (int i = 0; i < NF; i++) { re[i] = i < W ? pcm[i] * win[i] : 0; im[i] = 0; } for (int i = 0; i < W; i++) en += re[i] * re[i];
  for (int i = 1, j = 0; i < NF; i++) { int bit = NF >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { float t = re[i]; re[i] = re[j]; re[j] = t; } }
  for (int len = 2; len <= NF; len <<= 1) { int h = len / 2, st = NF / len; for (int i = 0; i < NF; i += len) for (int k = 0; k < h; k++) { float wr = co[k * st], wi = si[k * st], *ar = re + i + k, *ai = im + i + k, *br = ar + h, *bi = ai + h, tr = *br * wr - *bi * wi, ti = *br * wi + *bi * wr; *br = *ar - tr; *bi = *ai - ti; *ar += tr; *ai += ti; } }
  for (int i = 0; i <= NF / 2; i++) re[i] = re[i] * re[i] + im[i] * im[i];
  for (int m = 0; m < NB; m++) { float v = 0; for (int i = 0; i <= NF / 2; i++) v += mel[m][i] * re[i]; e[m] = lnf(v + 1e-10f); }
  lnow = .5f * lnf(en / W + 1e-12f);
  if (pre < FIRST) { memcpy(fb[pre++], e, sizeof e); if (pre < FIRST) return 0;
    for (int m = 0; m < NB; m++) { float v = 0; for (int t = 0; t < FIRST; t++) v += fb[t][m]; mean[m] = v / FIRST; }
    int r = 0; for (int t = 0; t < FIRST; t++) { for (int m = 0; m < NB; m++) { mean[m] += (fb[t][m] - mean[m]) / 300; y[m] = (fb[t][m] - mean[m]) / 4; } r += frame(y); } return r; }
  for (int m = 0; m < NB; m++) { mean[m] += (e[m] - mean[m]) / 300; y[m] = (e[m] - mean[m]) / 4; }
  return frame(y);
}

int ear_hear(const short *x, int n) {
  int r = 0; if (!ready) return 0;
  for (int i = 0; i < n; i++) { float v = x[i] / 32768.f; if (!nfr && !np) last = v; pcm[np++] = v - .97f * last; last = v; if (np == W) { r += band(); nfr++; np = W - H; memmove(pcm, pcm + H, sizeof(float) * np); } }
  return r;
}
float ear_level(void) { return lnow; }
int ear_sounds(unsigned char *o, int max) { int n = spn < max ? spn : max; for (int i = 0; i < n; i++) o[i] = (unsigned char)spel[i]; spn = 0; spel[0] = 0; return n; }
int ear_ended(void) { return took[0][0]; }
int ear_time(void) { return T; }
#ifdef EAR_BARE
static unsigned char room_[3 << 19]; unsigned char *ear_room(void) { return room_; }        /* where the page puts the file, the sounds and the sound */
#endif
