// One small bridge for every shell. In a plain browser each call falls back to a web API or does nothing.
const w = window as any;
const A = w.MalaNative, I = w.webkit && w.webkit.messageHandlers && w.webkit.messageHandlers.mala;
export const shell: 'android' | 'ios' | 'web' = A ? 'android' : I ? 'ios' : 'web';
function send(fn: string, a: any[]): boolean {
  try { if (A && A[fn]) { A[fn].apply(A, a); return true; } if (I) { I.postMessage({ fn, a }); return true; } } catch (e) { /* shell older than the page */ }
  return false;
}
export interface Session { id: string; name: string; sub: string; n: number; p: number; today: number; marks: number[]; vol: number; swap: number; lock: number; vib: number; jr: number; at: number; here: number }
/** What the native side needs to go on counting alone while the screen is locked. '' = nothing to count. */
export const session = (s: Session | null) => { if (shell !== 'web') send('session', [s ? JSON.stringify(s) : '']); };
export const heading = (on: boolean): boolean => shell !== 'web' && send('heading', [on ? '1' : '']);
/** Where the phone is, asked only when the person touches the button. The shells answer through MalaPlace; nothing is sent anywhere. */
export const canLocate = (): boolean => shell === 'web' ? !!(navigator as any).geolocation && (location.protocol === 'https:' || location.hostname === 'localhost') : !A || !!A.locate;
export function locate(done: (la: number, lo: number) => void): void {
  w.MalaPlace = (la: number, lo: number) => { done(la, lo); return true; }; if (shell !== 'web') { if (!send('locate', [])) done(NaN, NaN); return; }
  (navigator as any).geolocation.getCurrentPosition((p: any) => done(p.coords.latitude, p.coords.longitude), () => done(NaN, NaN), { enableHighAccuracy: false, timeout: 20000, maximumAge: 6e5 });
}
export const ready = () => { send('ready', []); };
export function buzz(pattern: number[]): void { if (!send('buzz', [pattern.join(',')]) && (navigator as any).vibrate) try { (navigator as any).vibrate(pattern); } catch (e) { /* blocked */ } }
/** One mala done: long enough to be felt through a pocket. The same pattern is in CountService.java and Keys.swift. */
export const ROUND = [600, 150, 600, 150, 900], ROUND_MS = 2400;
/** Locked-count test: on = clear and start listening, off = stop. The answer comes to MalaTest in main.ts. */
export const test = (on: boolean) => { send('test', [on ? '1' : '']); };
/* ---- speaking and listening ---- docs/research/voice.md */
const TAG: { [l: string]: string } = { ur: 'ur-IN', ne: 'ne-NP' }, tag = (l: string) => TAG[l] || l + '-IN', syn = w.speechSynthesis;
/** Reads a sentence aloud with a voice of that very language, or stays silent: a Hindi voice never reads Tamil. '' = be quiet. */
export function say(l: string, text: string): void {
  if (shell !== 'web') { send('say', [tag(l), text]); return; } if (!syn || !w.SpeechSynthesisUtterance) return;
  try { syn.cancel(); if (!text) return; const V = syn.getVoices(), v = V.filter((x: any) => x.lang.replace('_', '-').slice(0, 2).toLowerCase() === l)[0]; if (V.length && !v) return; const u = new w.SpeechSynthesisUtterance(text); u.lang = tag(l); if (v) u.voice = v; u.rate = .92; syn.speak(u); } catch (e) { /* no voice on this phone */ }
}
/** iPhone only: plays one file of the app or of one's own recordings, '' = stop. */
export const clip = (file: string) => { if (shell === 'ios') send('clip', [file]); };
/** The tanpura of the shell gives way while a recorded sentence is heard. */
export const soften = (on: boolean) => { if (shell !== 'web') send('soften', [on ? '1' : '']); };
/** Can this phone turn speech into words without a permission of ours? On the iPhone the keyboard has its own microphone key. */
export const hears = (): boolean => { if (A) try { return !!A.hears && !!A.hears(); } catch (e) { return false; } return shell === 'web' && !!(w.webkitSpeechRecognition || w.SpeechRecognition); };
/** Opens the phone's own speech window. The words come to MalaHeard in main.ts; null = nothing heard. */
export function hear(l: string, ask: string): void {
  const a = l === 'sa' ? 'hi' : l; if (shell !== 'web') { send('hear', [tag(a), ask]); return; } const R = w.webkitSpeechRecognition || w.SpeechRecognition; if (!R) { w.MalaHeard(null); return; }
  try { const r = new R(); let out: string[] | null = null; r.lang = tag(a); r.maxAlternatives = 5; r.onresult = (e: any) => { out = []; for (let i = 0; i < e.results[0].length; i++) out.push(e.results[0][i].transcript); }; r.onend = () => w.MalaHeard(out); r.start(); } catch (e) { w.MalaHeard(null); }
}
export function ambient(name: string): boolean { return send('ambient', [name]); }
/** The ear of the shell: the parts of the sitting as text, '' = stop, '?' = is there one? It answers through MalaEar and MalaEarBad. */
export const earTo = (x: string): boolean => x === '?' ? !!(A ? A.ear : I && w.MalaHasEar) : shell !== 'web' && send('ear', [x]);
/** A recording of one's own, kept by the shell as a file: 'on:<name>', 'off', 'del:<name>'. The answer comes to MalaRec. */
export const rec = (x: string): boolean => shell !== 'web' && send('rec', [x]);
export const play = (file: string): boolean => shell === 'ios' && send('clip', [file]);
/** Keeps the display on while the dark counting screen is open. false = the shell cannot. */
export const awake = (on: boolean): boolean => shell !== 'web' && send('awake', [on ? '1' : '']);
/** Colour of the phone's own bars above and below the page. */
export const bar = (hex: string) => { if (shell !== 'web') send('bar', [hex]); };
/** Opens the phone's own page for this app, where makers hide their "run in background" switches. */
export const background = () => { send('background', []); };

/* ---- second copy ----
 * Browsers write localStorage to disk late: up to a minute during steady counting (measured: 30 beads in 30 s, then a kill, 0 left).
 * So every write also goes to a store that survives a killed process: a file on Android, IndexedDB on the web. */
export interface Kept { [k: string]: [number, string] }      // key -> [order of writing, value]
let db: any = null;
export function keep(k: string, v: string | null, seq: number): void {
  try {
    if (A && A.keep) { if (v === null) A.drop(k); else A.keep(k, v, '' + seq); }
    else if (db) { const o = db.transaction('k', 'readwrite').objectStore('k'); if (v === null) o['delete'](k); else o.put([seq, v], k); }
  } catch (e) { /* the first copy still stands */ }
}
export function kept(done: (k: Kept | null) => void): void {
  let over = false; const end = (k: Kept | null) => { if (!over) { over = true; done(k); } };
  if (A && A.kept) { let k = null; try { k = JSON.parse(A.kept()); } catch (e) { /* none */ } end(k); return; }
  if (shell !== 'web' || !w.indexedDB) { end(null); return; }
  setTimeout(() => end(null), 1500);                                      // a browser that never answers must not keep the page shut
  try {
    const r = w.indexedDB.open('mala', 1); r.onupgradeneeded = () => { r.result.createObjectStore('k'); }; r.onerror = () => end(null); r.onblocked = () => end(null);
    r.onsuccess = () => {
      const d = r.result, o: Kept = {}, q = d.transaction('k', 'readonly').objectStore('k').openCursor(); d.onversionchange = () => { d.close(); db = null; };
      q.onerror = () => end(null); q.onsuccess = () => { const c = q.result; if (c) { if (('' + c.key).slice(0, 2) !== 'r.') o[c.key] = c.value; c['continue'](); } else { db = d; end(o); } };
    };
  } catch (e) { end(null); }
}
export function saveFile(name: string, text: string): void {
  if (send('save', [name, text])) return;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); (a as any).download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(a.href); }, 500);
}

/* ---- a recording in the browser lies in the same store, as one block of sound ---- */
export function blob(k: string, v: Blob | null | undefined, done: (b: Blob | null) => void): void {
  if (!db) { done(null); return; } try { const o = db.transaction('k', v === undefined ? 'readonly' : 'readwrite').objectStore('k'); const q = v === undefined ? o.get('r.' + k) : v === null ? o['delete']('r.' + k) : o.put([0, v], 'r.' + k); q.onsuccess = () => done(v === undefined ? q.result ? q.result[1] : null : v); q.onerror = () => done(null); } catch (e) { done(null); }
}
