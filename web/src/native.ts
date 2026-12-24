// One small bridge for every shell. In a plain browser each call falls back to a web API or does nothing.
const w = window as any;
const A = w.MalaNative, I = w.webkit && w.webkit.messageHandlers && w.webkit.messageHandlers.mala;
export const shell: 'android' | 'ios' | 'web' = A ? 'android' : I ? 'ios' : 'web';
function send(fn: string, a: any[]): boolean {
  try { if (A && A[fn]) { A[fn].apply(A, a); return true; } if (I) { I.postMessage({ fn, a }); return true; } } catch (e) { /* shell older than the page */ }
  return false;
}
export interface Session { id: string; name: string; sub: string; n: number; p: number; today: number; marks: number[]; vol: number; swap: number; lock: number; vib: number }
/** What the native side needs to go on counting alone while the screen is locked. '' = nothing to count. */
export const session = (s: Session | null) => { if (shell !== 'web') send('session', [s ? JSON.stringify(s) : '']); };
export const ready = () => { send('ready', []); };
export function buzz(pattern: number[]): void { if (!send('buzz', [pattern.join(',')]) && (navigator as any).vibrate) try { (navigator as any).vibrate(pattern); } catch (e) { /* blocked */ } }
export function ambient(name: string): boolean { return send('ambient', [name]); }
export function saveFile(name: string, text: string): void {
  if (send('save', [name, text])) return;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); (a as any).download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(a.href); }, 500);
}
