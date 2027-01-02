import { ambient as nativeAmbient } from './native';
import { Mood } from './char';
let ac: any = null, el: HTMLAudioElement | null = null, playing = '';
function ctx(): any { if (!ac) { const C = (window as any).AudioContext || (window as any).webkitAudioContext; if (C) ac = new C(); } if (ac && ac.state === 'suspended' && ac.resume) ac.resume(); return ac; }
/** Partials of one struck thing: [Hz, loudness, seconds, Hz at the end, seconds later]. Low partials and slow decay sound heavy, high and short ones light. */
type Part = [number, number, number, number?, number?];
function strike(a: Part[], soft: number): void {
  const c = ctx(); if (!c) return; const t0 = c.currentTime;
  a.forEach(p => { const o = c.createOscillator(), g = c.createGain(), t = t0 + (p[4] || 0); o.frequency.setValueAtTime(p[0], t); if (p[3]) o.frequency.exponentialRampToValueAtTime(p[3], t + p[2] * .5); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(p[1], t + soft); g.gain.exponentialRampToValueAtTime(.0001, t + p[2]); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + p[2] + .02); });
}
const TICK: { [m: string]: (k: number) => Part[] } = {
  calm: k => [[1500 * k, .10, .035], [4050 * k, .05, .018]],                                 // two beads
  plain: k => [[980 * k, .11, .04], [2500 * k, .04, .016]],                                  // two beads of wood
  heavy: k => [[410 * k, .2, .07, 300], [1120 * k, .09, .03], [2300 * k, .03, .012]],        // rudraksha, a stone's weight
  light: k => [[2350 * k, .05, .11], [3920 * k, .035, .08], [6100 * k, .015, .04]],          // one small bell of an anklet
  fierce: k => [[230 * k, .26, .10, 140], [690 * k, .07, .04], [1900 * k, .035, .012]],      // a finger on the skin of a drum
  soft: k => [[587 * k, .09, .26], [1174 * k, .045, .17], [1761 * k, .025, .1], [2348 * k, .012, .06]],      // one string, plucked
  still: k => [[740 * k, .07, .3], [2010 * k, .025, .14]],                                   // the rim of a small bowl
  church: k => [[1250 * k, .09, .05], [3300 * k, .04, .02]]
};
const BELL: { [m: string]: Part[] } = {
  calm: [[1046, .10, 2.4], [2114, .06, 1.6], [2794, .045, 1.1], [4270, .02, .6]],                                                            // a hand bell
  plain: [[392, .10, .5], [1180, .05, .12], [392, .10, .9, 0, .26], [1180, .05, .12, 0, .26]],                                               // two soft knocks: no bell
  heavy: [[147, .17, 4.2], [295, .12, 3.4], [353, .07, 2.8], [442, .05, 2.2], [700, .035, 1.4], [1180, .02, .8]],                              // the great bell of a temple
  light: [[2093, .06, 1.5], [2117, .05, 1.5], [5230, .02, .5], [2093, .045, 1.8, 0, .22], [2117, .04, 1.8, 0, .22]],                           // manjira, twice
  fierce: [[120, .3, .5, 75], [380, .08, .12], [120, .3, .7, 75, .2], [380, .08, .12, 0, .2], [523, .08, 2.6, 0, .42], [1290, .045, 1.5, 0, .42], [1980, .02, .9, 0, .42]],     // two drum beats and a bell
  soft: [[587, .09, 1.5], [1174, .04, .9], [740, .09, 1.5, 0, .16], [1480, .04, .9, 0, .16], [880, .09, 2.4, 0, .32], [1760, .04, 1.4, 0, .32]],     // three strings
  still: [[262, .12, 5], [264, .08, 5], [724, .06, 3.4], [1390, .025, 1.8]],                                                                // a bowl
  church: [[262, .06, 3.6], [523, .10, 3.2], [622, .05, 2.4], [784, .045, 2], [1046, .06, 1.6]]                                              // a church bell
};
/** One bead. Never twice quite the same, as with a real mala. */
export const tick = (m?: Mood) => strike(TICK[m || 'calm'](.94 + Math.random() * .12), .002);
/** A completed mala. */
export const bell = (m?: Mood) => strike(BELL[m || 'calm'], .006);
export function setAmbient(name: string): void {
  if (name === playing) return; playing = name;
  if (nativeAmbient(name)) return;
  if (el) { el.pause(); el = null; }
  if (name) { el = new Audio('audio/' + name + '.mp3'); el.loop = true; el.volume = low ? .12 : .5; const p: any = el.play(); if (p && p.catch) p.catch(() => { playing = ''; }); }
}
/** While the app listens, what it plays itself is turned down. */
let low = false; export const quieter = (on: boolean) => { low = on; if (el) el.volume = on ? .12 : .5; };
