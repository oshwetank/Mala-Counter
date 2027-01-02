// Counting by voice, the page's side: docs/research/counting-by-voice.md. What is heard goes through the ear (ear/ear.c) and is gone; nothing is kept and nothing is sent.
// Android and the iPhone run the ear in the shell (Ear.java, Ear.swift), so that it also works while the phone is locked. A browser runs the same C as WebAssembly.
import { shell, earTo } from './native';
import { soft, ways } from './sounds';
import { left } from './voice';
import * as snd from './sound';
/** One prayer of a sitting: up to which bead it is said, and the ways of saying it. */
export interface Part { upto: number; w: number[][] }
const w = window as any, L = (a: number[]) => a.map(x => String.fromCharCode(65 + x)).join(''), N = (s: string) => s.split('').map(c => c.charCodeAt(0) - 65);
let on = false, parts: Part[] = [], at = -1, told: (n: number) => void = () => { }, seen: (level: number, sounds: string) => void = () => { }, bad: (calm?: number) => void = () => { };
export const active = () => on;
export const able = (): boolean => shell === 'web' ? typeof w.WebAssembly === 'object' && !!(w.AudioContext || w.webkitAudioContext) && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) : earTo('?');
/** The ways of saying one text: from its letters, and as this person said it when the app learned it. */
export function saying(t: string, la: string, learned?: string[]): number[][] { const a = (learned || []).slice(0, 3).map(N); return ways(t, la).slice(0, 4 - a.length).concat(a); }
/** Very short words (Ram, Om, Waheguru) are found in ordinary talk too: the page says so nowhere, the ear is only stricter with them. */
const code = (p: Part[]) => JSON.stringify(p.map(x => ({ u: x.upto, w: x.w.map(s => [L(s), L(soft(s))]) })));

/* ---------- the browser: microphone -> 16 kHz -> WebAssembly ---------- */
let ac: any = null, node: any = null, src: any = null, stream: any = null, X: any = null, room = 0, out = new Int16Array(320), on16 = 0, tail: Float32Array | null = null, pos = 0, kern: Float32Array[] = [], rate = 0, turn = 0;
const mem = () => new Uint8Array(X.memory.buffer);
/** A low-pass and a change of rate in one step: 32 taps, 32 places between two samples. */
function kernels(r: number): void { rate = r; kern = []; const fc = Math.min(1, 16000 / r) * .92; for (let p = 0; p < 32; p++) { const k = new Float32Array(32); let s = 0; for (let i = 0; i < 32; i++) { const x = i - 15 - p / 32, a = Math.PI * x * fc; k[i] = (Math.abs(a) < 1e-6 ? 1 : Math.sin(a) / a) * (.5 + .5 * Math.cos(Math.PI * Math.max(-1, Math.min(1, x / 16)))); s += k[i]; } for (let i = 0; i < 32; i++) k[i] /= s; kern.push(k); } }
export function resample(x: Float32Array, r: number, each: (v: number) => void): void {
  if (r !== rate) { kernels(r); tail = new Float32Array(32); pos = 0; } const st = r / 16000, all = new Float32Array(32 + x.length); all.set(tail!); all.set(x, 32);
  for (; pos + 32 < all.length; pos += st) { const i = Math.floor(pos), k = kern[Math.floor((pos - i) * 32)]; let v = 0; for (let j = 0; j < 32; j++) v += all[i + j] * k[j]; each(v); } pos -= x.length; tail = all.subarray(all.length - 32);
}
function setWays(p: Part): void { X.ear_clear(); p.w.forEach(s => { const o = soft(s); mem().set(s, room); mem().set(o, room + 500); X.ear_add(room, room + 500, s.length); }); }
let blocks = 0;
function feed(x: Float32Array): void {
  resample(x, ac.sampleRate, v => {
    out[on16++] = Math.max(-1, Math.min(1, v)) * 32767; if (on16 < 320) return; on16 = 0; mem().set(new Uint8Array(out.buffer), room); const n = X.ear_hear(room, 320); if (n > 0) heard(n);
    if (++blocks % 5 === 0) { const k = X.ear_sounds(room, 1024); let s = ''; const m = mem(); for (let i = 0; i < k; i++) s += String.fromCharCode(65 + m[room + i]); seen(X.ear_level(), s); }
  });
}
function file(u: string, done: (b: ArrayBuffer | null) => void): void { const x = new XMLHttpRequest(); x.open('GET', u); x.responseType = 'arraybuffer'; x.onload = () => done(x.response); x.onerror = () => done(null); x.send(); }
function engine(done: (ok: boolean) => void): void {
  if (X) { done(true); return; }
  file('ear/ear.wasm', a => file('ear/ear.bin', b => { if (!a || !b) { done(false); return; } w.WebAssembly.instantiate(a, {}).then((r: any) => { X = r.instance.exports; room = X.ear_room(); mem().set(new Uint8Array(b), room); done(!!X.ear_load(room, b.byteLength)); }, () => done(false)); }));
}
/** The plain microphone: a phone's own noise filter cuts soft voices away as if they were noise. */
export const MIC = { audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, channelCount: 1 } };
function open(): void {
  const me = ++turn, C = w.AudioContext || w.webkitAudioContext; if (!ac) ac = new C(); if (ac.state === 'suspended' && ac.resume) ac.resume();   // inside the touch, or the browser keeps it asleep
  const no = () => { if (me === turn) { stop(); bad(); } };
  navigator.mediaDevices.getUserMedia(MIC as any).then(s => {
    if (me !== turn) { s.getTracks().forEach(t => t.stop()); return; } stream = s; engine(ok => {
      if (me !== turn) return; if (!ok) { no(); return; } X.ear_reset(); tail = null; rate = 0; on16 = 0; at = -1; place(0);
      src = ac.createMediaStreamSource(s); node = ac.createScriptProcessor(2048, 1, 1); node.onaudioprocess = (e: any) => { if (me === turn) feed(e.inputBuffer.getChannelData(0)); }; src.connect(node); node.connect(ac.destination);
    });
  }, no);
}
/* ---------- the same for every shell ---------- */
function heard(n: number): void { if (on && !left()) told(n); }                                          // the app does not count its own voice
/** From the shell, ten times a second while the page is in sight: mantras completed, loudness, sounds. */
w.MalaEar = (n: number, level: number, sounds: string) => { if (!on) return true; if (n > 0) heard(n); seen(level, sounds); return true; };
/** The shell has stopped listening: the microphone was refused (say so), or the person had gone to another app (1: say nothing). */
w.MalaEarBad = (calm?: number) => { if (on) { stop(); bad(calm); } return true; };
export function listen(p: Part[], count: (n: number) => void, show: (level: number, sounds: string) => void, fail: (calm?: number) => void): void {
  if (on) stop(); on = true; parts = p; at = -1; told = count; seen = show; bad = fail; snd.quieter(true); if (shell === 'web') open(); else if (!earTo(code(p))) { stop(); fail(); }
}
/** Another prayer of the same rosary may begin on this bead. */
export function place(bead: number): void { let i = 0; while (i < parts.length - 1 && bead >= parts[i].upto) i++; if (shell !== 'web') { if (on && parts.length > 1) earTo('@' + bead); return; } if (i === at || !parts[i]) return; at = i; if (X) setWays(parts[i]); }
export function change(p: Part[], bead: number): void { if (!on) return; parts = p; at = -1; if (shell === 'web') { if (X) place(bead); } else earTo(code(p)); }
export function stop(): void {
  if (!on) return; on = false; turn++; snd.quieter(false); if (shell !== 'web') { earTo(''); return; }
  if (node) { node.disconnect(); node.onaudioprocess = null; node = null; } if (src) { src.disconnect(); src = null; } if (stream) { stream.getTracks().forEach((t: any) => t.stop()); stream = null; }
}

/* ---------- learning a mantra by ear: said three times, a pause after each ---------- */
const far = (a: string, b: string): number => { let p: number[] = []; for (let j = 0; j <= b.length; j++) p.push(j); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q.push(Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))); p = q; } return p[b.length]; };
/** Do two sayings belong to the same mantra? Half of the sounds may differ; a cough or a word to somebody else does not pass. */
export const alike = (a: string, b: string): boolean => far(a, b) <= Math.max(a.length, b.length) * .5;
/** Collects sayings out of the stream of sounds. `got` after each good one; answers true when there are three that belong together. */
export function learner(got: (n: number) => void): (level: number, sounds: string) => string[] | null {
  let now = '', quiet = 0, floor = 99, a: string[] = []; return (level, s) => {
    floor = Math.min(floor + .01, Math.max(level, -12)); now += s; quiet = s ? 0 : quiet + 1; if (quiet < 8 || now.length < 2) return null;              // 0.8 s without a sound
    const one = now.slice(0, 380); now = ''; a.push(one); const k = a.filter(x => alike(x, one)); if (k.length < a.length && k.length < 2 && a.length > 1) { if (a.length > 3) a = [one]; got(1); return null; } a = k; got(a.length); return a.length >= 3 ? a.slice(-3) : null;
  };
}
