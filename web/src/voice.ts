// The voice of the guide: recorded clips inside the app (docs/research/voice.md), the phone's own voice where there is no clip.
// A clip is named by the hash of its language and sentence: a sentence that was changed can never be read by an old clip.
import { clip, say as phone, shell, soften } from './native';
declare const __VOICE__: { [l: string]: string } | undefined;
const V: { [l: string]: string } = typeof __VOICE__ === 'undefined' ? {} : __VOICE__ as any, w = window as any;
/** FNV-1a over the UTF-16 units. scripts/voice/list.mjs works out the same name. */
export function nameFor(l: string, s: string): string { let h = 0x811c9dc5; const a = l + '|' + s; for (let i = 0; i < a.length; i++) { h ^= a.charCodeAt(i); h = (h + (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24)) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
export const has = (l: string, s: string) => (' ' + (V[l] || '') + ' ').indexOf(' ' + nameFor(l, s) + ' ') >= 0;
let ac: any = null, src: any = null, gain: any = null, turn = 0, endAt = 0, got: { [u: string]: any } = {};
/** Apple cannot open Ogg everywhere; its copy of the app carries .m4a instead. */
const ext = () => { if (shell === 'android') return '.ogg'; if (shell === 'ios') return '.m4a'; const a = document.createElement('audio'); return a.canPlayType && a.canPlayType('audio/ogg; codecs="opus"') ? '.ogg' : '.m4a'; };
function load(u: string, done: (b: any) => void): void {
  if (got[u]) { done(got[u]); return; } const x = new XMLHttpRequest(); x.open('GET', u); x.responseType = 'arraybuffer'; x.onerror = () => done(null);
  x.onload = () => { if (!x.response || (x.status && x.status >= 400)) { done(null); return; } try { ac.decodeAudioData(x.response, (b: any) => { const k = Object.keys(got); if (k.length > 5) delete got[k[0]]; got[u] = b; done(b); }, () => done(null)); } catch (e) { done(null); } }; x.send();
}
/** Falls silent the way a person does: within a fifth of a second, not in the middle of a sound. */
export function hush(): void { turn++; endAt = 0; if (away) { away = null; clip(''); soften(false); } if (src) { const s = src, t = ac.currentTime; src = null; try { gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + .18); s.stop(t + .2); } catch (e) { /* ended by itself */ } soften(false); } phone('', ''); }
/** On an iPhone the shell plays the clip: what to do when it tells that it has ended (1) or could not begin (0). */
let away: ((ok: number) => void) | null = null; w.MalaClip = (ok: number) => { const f = away; away = null; if (f) { endAt = 0; soften(false); f(ok); } };
/** Milliseconds until the sentence ends, as far as known. */
export const left = () => endAt ? Math.max(0, endAt - Date.now()) : 0;
/** Says the sentence; `end` comes when a recorded clip has been heard to its end (the phone's own voice does not tell). */
export function speak(l: string, s: string, end?: () => void): void {
  const was = !!src || !!away; hush(); if (!s) return; if (!has(l, s) || (!(w.AudioContext || w.webkitAudioContext) && shell !== 'ios')) { phone(l, s); return; }
  run('voice/' + l + '/' + nameFor(l, s), null, was, 800 + s.length * 75, () => phone(l, s), end);
}
/** A recorded mantra, by the name of its file (without the ending) or as it lies in the store. */
export function sing(u: string, data: ArrayBuffer | null, end: () => void): void { const was = !!src || !!away; hush(); run(u, data, was, 6e4, end, end); }
function run(u: string, data: ArrayBuffer | null, was: boolean, guess: number, fail: () => void, end?: () => void): void {
  const me = turn, C = w.AudioContext || w.webkitAudioContext;
  if (shell === 'ios') { const play = () => { if (me !== turn) return; away = ok => { if (!ok) fail(); else if (me === turn && end) end(); }; endAt = Date.now() + guess; soften(true); clip(u + '.m4a'); }; if (was) setTimeout(play, 260); else play(); return; }
  try { if (!ac) ac = new C(); if (ac.state === 'suspended' && ac.resume) ac.resume(); } catch (e) { fail(); return; }
  const on = (b: any) => {
    if (me !== turn) return; if (!b) { fail(); return; }
    src = ac.createBufferSource(); gain = ac.createGain(); src.buffer = b; src.connect(gain); gain.connect(ac.destination); soften(true); const mine = src; endAt = Date.now() + b.duration * 1000;
    src.onended = () => { if (src !== mine) return; src = null; endAt = 0; soften(false); if (me === turn && end) end(); }; src.start(0);
  }, go = () => { if (data) try { ac.decodeAudioData(data, on, () => on(null)); } catch (e) { on(null); } else load(u + (u.slice(0, 4) === 'own/' ? '.m4a?' + Date.now() : ext()), on); };
  if (was) setTimeout(() => { if (me === turn) go(); }, 260); else go();      // a breath between two sentences
}
