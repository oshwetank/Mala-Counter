// A mantra to listen to: the recording inside the app, or one the person made in its place, their own voice or their Guru's.
// It stays on this phone: a file of the shell on Android and the iPhone, a block in IndexedDB in a browser. It is not in the saved copy.
import { blob, rec, shell } from './native';
import { has, nameFor, sing } from './voice';
import * as st from './store';
const w = window as any, key = (t: string) => nameFor('m', t), file = (t: string) => (st.me().id || '0') + '-' + key(t);
export const own = (t: string): boolean => !!st.S.rc[key(t)];
export const can = (t: string): boolean => own(t) || has('m', t);
/** Is there a way to record at all? */
export const able = (): boolean => shell !== 'web' || !!(w.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
export function play(t: string, end: () => void): void {
  if (!own(t)) { sing('voice/m/' + key(t), null, end); return; } if (shell !== 'web') { sing('own/' + file(t), null, end); return; }
  blob(file(t), undefined, b => { if (!b) { end(); return; } const r = new FileReader(); r.onload = () => sing('', r.result as ArrayBuffer, end); r.onerror = end; r.readAsArrayBuffer(b); });
}
let mr: any = null, over: ((ok: boolean) => void) | null = null, limit = 0;
/** Begins to record. `done` comes when it is kept (true), or when nothing came of it (false). */
export function begin(t: string, done: (ok: boolean) => void): void {
  stop(); const name = file(t); over = ok => { over = null; clearTimeout(limit); if (ok) { st.S.rc[key(t)] = 1; st.saveS(); } done(ok); }; limit = window.setTimeout(stop, 120000);
  if (shell !== 'web') { if (!rec('on:' + name)) over(false); return; }
  const end = over; navigator.mediaDevices.getUserMedia({ audio: true }).then(s => {
    const off = () => s.getTracks().forEach(x => x.stop()); if (over !== end) { off(); return; } const a: Blob[] = []; try { mr = new w.MediaRecorder(s, { audioBitsPerSecond: 48000 }); } catch (e) { off(); end(false); return; }
    mr.ondataavailable = (e: any) => { if (e.data && e.data.size) a.push(e.data); }; mr.onstop = () => { off(); mr = null; const b = new Blob(a, { type: a[0] ? a[0].type : '' }); if (b.size < 800) { if (over === end) end(false); return; } blob(name, b, x => { if (over === end) end(!!x); }); }; mr.start();
  }, () => { if (over === end) end(false); });
}
export function stop(): void { if (mr) { mr.stop(); return; } if (over && shell !== 'web') rec('off'); else if (over) over(false); }
w.MalaRec = (ok: number) => { if (over) over(!!ok); return true; };
/** Somebody leaves the phone: what they recorded goes with them. */
export function wipe(id: string): void { st.recsOf(id).forEach(k => { const f = (id || '0') + '-' + k; if (shell === 'web') blob(f, null, () => { }); else rec('del:' + f); }); }
export function drop(t: string): void { delete st.S.rc[key(t)]; st.saveS(); if (shell === 'web') blob(file(t), null, () => { }); else rec('del:' + file(t)); }
