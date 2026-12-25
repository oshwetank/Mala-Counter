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
export const ready = () => { send('ready', []); };
export function buzz(pattern: number[]): void { if (!send('buzz', [pattern.join(',')]) && (navigator as any).vibrate) try { (navigator as any).vibrate(pattern); } catch (e) { /* blocked */ } }
/** One mala done: long enough to be felt through a pocket. The same pattern is in CountService.java and Keys.swift. */
export const ROUND = [600, 150, 600, 150, 900], ROUND_MS = 2400;
/** Locked-count test: on = clear and start listening, off = stop. The answer comes to MalaTest in main.ts. */
export const test = (on: boolean) => { send('test', [on ? '1' : '']); };
export function ambient(name: string): boolean { return send('ambient', [name]); }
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
      q.onerror = () => end(null); q.onsuccess = () => { const c = q.result; if (c) { o[c.key] = c.value; c['continue'](); } else { db = d; end(o); } };
    };
  } catch (e) { end(null); }
}
export function saveFile(name: string, text: string): void {
  if (send('save', [name, text])) return;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); (a as any).download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(a.href); }, 500);
}
