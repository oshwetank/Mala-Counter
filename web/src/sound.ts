import { ambient as nativeAmbient } from './native';
let ac: any = null, el: HTMLAudioElement | null = null, playing = '';
function ctx(): any { if (!ac) { const C = (window as any).AudioContext || (window as any).webkitAudioContext; if (C) ac = new C(); } if (ac && ac.state === 'suspended' && ac.resume) ac.resume(); return ac; }
/** Two beads touching: a very short, damped knock. */
export function tick(): void {
  const c = ctx(); if (!c) return; const t = c.currentTime, f = 1500 + Math.random() * 350;
  [[f, .10, .035], [f * 2.7, .05, .018]].forEach(p => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = p[0]; g.gain.setValueAtTime(p[1], t); g.gain.exponentialRampToValueAtTime(.0001, t + p[2]); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + p[2] + .01); });
}
/** A small hand bell for a completed mala. */
export function bell(): void {
  const c = ctx(); if (!c) return; const t = c.currentTime;
  [[1046, .10, 2.4], [2093 * 1.01, .06, 1.6], [2794, .045, 1.1], [4186 * 1.02, .02, .6]].forEach(p => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = p[0]; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(p[1], t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + p[2]); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + p[2]); });
}
export function setAmbient(name: string): void {
  if (name === playing) return; playing = name;
  if (nativeAmbient(name)) return;
  if (el) { el.pause(); el = null; }
  if (name) { el = new Audio('audio/' + name + '.mp3'); el.loop = true; el.volume = .5; const p: any = el.play(); if (p && p.catch) p.catch(() => { playing = ''; }); }
}
