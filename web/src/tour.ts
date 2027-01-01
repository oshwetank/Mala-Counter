// The guide: one thing at a time on the real screen, with a moving hand and a voice. It never takes a touch away from the app, so every bead made during it is a real bead.
import { t } from './i18n';
import { IC } from './icons';
/** k = sentence, el = what it points at, v = on which screen, w = what ends the step (none: the Next button), g = what the hand does. */
export interface Step { k: string; el: string; v: string; w?: string; g?: 'tap' | 'pull' | 'swipe'; if?: () => boolean }
let S: Step[] = [], at = -1, timer = 0, box: HTMLElement | null = null, fin: (all: boolean) => void = () => { }, say: (s: string) => void = () => { }, where: () => string = () => '', flip: () => number = () => 1, said = -1, muted: () => boolean = () => false, last = '';
const off = (k: string) => () => { const e = document.getElementById('tour'); if (e) e.className = k; };
export const on = () => at >= 0;
const q = (s: Step): HTMLElement | null => { const a = document.querySelectorAll(s.el); for (let i = 0; i < a.length; i++) { const e = a[i] as HTMLElement; if (e.offsetWidth) return e; } return null; };
const HAND = '<svg viewBox="0 0 48 60"><path d="M17 4a5 5 0 0 1 10 0v20l12 3c4 1 6 4 5 8l-3 15c-1 5-4 8-9 8H21c-3 0-5-1-7-3L3 41c-4-5 2-10 7-7l7 5z" fill="#fff" stroke="#3a1c08" stroke-width="2.500" stroke-linejoin="round"/></svg>';
export function start(steps: Step[], o: { say: (s: string) => void; where: () => string; flip: () => number; muted: () => boolean; end: (all: boolean) => void }): void {
  S = steps.filter(x => !x.if || x.if()); say = o.say; where = o.where; flip = o.flip; fin = o.end; muted = o.muted; box = document.getElementById('tour'); at = -1; if (!timer) timer = window.setInterval(place, 250); next();
}
export function next(): void { const s0 = S[at]; calm(); if (s0 && s0.w === 'dark' && where() !== 'dark' && S[at + 1] && S[at + 1].v === 'dark') at++;            // the black screen was passed over, so there is no way out of it to show
  at++; said = -1; last = ''; if (at >= S.length) { stop(true); return; } place(); }
export function stop(all: boolean): void { if (at < 0) return; at = -1; clearInterval(timer); timer = 0; off('')(); if (box) box.innerHTML = ''; say(''); fin(all); }
/** The person did something; if it is what the step asks for, the next one comes after a moment to see what happened. */
export function did(w: string): void { const s = S[at]; if (at < 0 || !s || s.w !== w) return; const a = at; if (box) box.className = 'ok1'; setTimeout(() => { if (at === a) next(); }, 650); s.w = '-'; }
/** A quick second touch on "Next" must not fall on a bead that has just come to lie under the finger. */
let calmT = 0; function calm(): void { const e = box; if (!e || at < 0) return; e.style.pointerEvents = 'auto'; clearTimeout(calmT); calmT = window.setTimeout(() => { e.style.pointerEvents = ''; }, 400); }
/** On a page, touching the thing that is pointed at is the step itself. */
export function hit(el: HTMLElement): void { const s = S[at]; if (at >= 0 && s && !s.w && s.v !== 'japa' && s.v !== 'dark' && q(s) === el) next(); }
export const again = () => { said = -1; last = ''; place(); };
/** Follows the thing it points at; the screen may scroll, turn or be drawn anew. */
function place(): void {
  const s = S[at]; if (at < 0 || !s || !box) return; const el = where() === s.v ? q(s) : null;
  if (!el) { if (box.className !== 'ok1') box.className = ''; if (where() === s.v && ++miss > 8) { miss = 0; next(); } return; } miss = 0;      // on another screen the guide waits; a thing that is not there is passed over
  if (said !== at) { if (s.v !== 'japa' && s.v !== 'dark' && !(el.parentNode as HTMLElement).id) { const sc = document.getElementById('view')!, r0 = el.getBoundingClientRect(), r1 = sc.getBoundingClientRect(); if (r0.top < r1.top + 60 || r0.bottom > r1.bottom - 250) sc.scrollTop += r0.top - r1.top - 90; } }
  // the mala is pulled where it hangs, the picture is turned above it
  const r = el.getBoundingClientRect(), H = window.innerHeight, W = window.innerWidth, pull = s.g === 'pull', part = s.g === 'swipe' || pull, y = part ? r.top + r.height * (pull ? .7 : .16) : r.top, h = part ? r.height * (pull ? .28 : .2) : r.height, x = part ? r.left + 20 : r.left, w = part ? r.width - 40 : r.width, key = [at, Math.round(x), Math.round(y), Math.round(w), Math.round(h), W, H, muted()].join();
  if (key === last) return; last = key; const low = y + h / 2 > H / 2, pad = 6, round = Math.abs(w - h) < 30 ? '50%' : '20px';
  box.className = 'on'; box.innerHTML = '<div class="ring" style="left:' + (x - pad) + 'px;top:' + (y - pad) + 'px;width:' + (w + 2 * pad) + 'px;height:' + (h + 2 * pad) + 'px;border-radius:' + round + '"></div>' +
    '<div class="hnd ' + (s.g || 'tap') + (s.g === 'pull' && flip() < 0 || s.g === 'swipe' ? ' lft' : '') + '" style="left:' + Math.min(W - 48, x + w / 2 + 4) + 'px;top:' + Math.min(H - 54, y + h * .55) + 'px">' + HAND + '</div>' +
    '<div class="tip" style="' + (low ? 'bottom:' + Math.max(8, H - y + 22) : 'top:' + Math.min(H - 190, y + h + (s.g ? 30 : 66))) + 'px"><p><button class="tb" data-a="tsay" aria-label="' + t('talk') + '">' + (muted() ? IC.mute : IC.sound) + '</button><span>' + t(s.k) + '</span></p><div><button class="chip" data-a="tskip">' + t('skip') + '</button><u>' + S.map((_, i) => '<i' + (i <= at ? ' class="on"' : '') + '></i>').join('') + '</u><button class="chip on" data-a="tnext">' + t('nxt') + '</button></div></div>';
  if (said !== at) { said = at; if (!muted()) say(t(s.k)); }
}
let miss = 0;
