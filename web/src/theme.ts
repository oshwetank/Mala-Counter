import { bar } from './native';
// One world of colour per faith, by day and by night. Sources, contrast and reasons: docs/research/design-2.md
export interface Look { bg: string; bg2: string; card: string; ink: string; soft: string; acc: string; on: string; gold: string; line: string; deep: string; two: string; hi: string }
const L = (a: string): Look => { const x = a.split(' ').map(s => '#' + s); return { bg: x[0], bg2: x[1], card: x[2], ink: x[3], soft: x[4], acc: x[5], on: x[6], gold: x[7], line: x[8], deep: x[9], two: x[10], hi: x[11] }; };
//        page   soft   card   ink    second accent on     glow   line   japa   two    partner of the accent (glow is for ornament only: on paper it is too pale to read)
const DAY: { [t: string]: Look } = {
  hindu: L('fdf3e8 fadfbf fffcf8 371b16 704f42 a72120 fefbf7 e3a641 e0c8ad 491112 335b2e c43512'),
  islam: L('eff8f5 ceede2 fbfefd 082a25 425f5a 10603c fbfefd d3af5d b9d3cb 023124 204c96 00736b'),
  sikh: L('fcf8e4 f9e8ac fefdf7 16213a 49566c 253b69 fefdf7 f4af2d dbcea2 112144 964609 2b5693'),
  jain: L('f7f6f3 ece6dd fefdfc 28201b 61554e a3490f fefdfc e3b03d d4cec5 3e1e11 225a39 ae5f0a'),
  buddhist: L('fdf2ec f2ddd3 fefbf9 33171b 6c4b4c 75192c fefbf9 e9ad37 ddc5bc 3e0e18 7b5318 9e312b'),
  christian: L('f2f6fc d8e6fb fcfdfe 18213b 4a5770 224aad fcfdfe d7b05e c0cde0 132154 86223c 006fb9'),
  other: L('f1f7f9 d3e9ee fcfdfe 0f2931 445d64 01606e fcfdfe d6ac72 bdd0d5 022e3a 8a4a26 12766d')
};
const NIGHT: { [t: string]: Look } = {
  hindu: L('1e110e 3c231a 2b1b16 f2eade c6b29f f0775c 1b0a08 eab358 53382e 2b0707 93c88c f6925c'),
  islam: L('0b1814 163029 11231e e5f0ea a4bcb5 62c795 02140d dfbc6e 2b4640 011d14 89b6ef 64d4c5'),
  sikh: L('0e1523 1f2a41 171f31 f2eddd a9b7c9 e6b557 0b1326 f5b845 324058 08132f 8eb6e8 e8cb60'),
  jain: L('191512 2f2923 241f1b efece8 bbb5ac e9a05e 190f09 ecbd57 473f37 24110a 88c99e edb963'),
  buddhist: L('1e1113 3b2225 2c191c f4e9e1 c9afa8 e49082 1d090c eeb950 533738 27070d dcb970 eea770'),
  christian: L('101421 202a3f 181f2f e9edf4 abb7c9 80aef2 0a1023 e0be75 344056 091235 ea98a6 81c7f4'),
  other: L('0d171a 1a2d34 142226 e7eef0 a5babf 72c1cd 041318 e1ba82 2f444a 001b23 e7a57d 7fd3c5')
};
/** Named by what they mean, not by what they look like: the same in every faith. */
const FIX: { [n: string]: string } = { lit: '#ffc23d', sky: '#f7a41d', lamp: '#fff6e6', tipbg: '#33180a', tip: '#fff4e0', tipact: '#ffcb57' };
const FIXD: { [n: string]: string } = { ok: '#17693a', bad: '#b3261e', sh: 'rgba(70,35,10,.10)', sh2: 'rgba(70,35,10,.22)', veil: 'rgba(40,18,4,.5)' }, FIXN: { [n: string]: string } = { ok: '#7fcf97', bad: '#ff9d8f', sh: 'rgba(0,0,0,.35)', sh2: 'rgba(0,0,0,.5)', veil: 'rgba(0,0,0,.62)' };
let sheet = '', wish = 0;
const W: any = window, mq = W.matchMedia ? W.matchMedia('(prefers-color-scheme:dark)') : null;
/** 0 = as the phone is set, 1 = always light, 2 = always dark. */
export const choose = (n: number) => { wish = n; };
/** An Android page is not told whether the phone is dark, so the shell is asked. */
export const night = (): boolean => { if (wish) return wish === 2; const A = W.MalaNative; try { if (A && A.night) return !!A.night(); } catch (e) { /* older shell */ } return !!(mq && mq.matches); };
export function onNight(f: () => void): void { if (mq) { if (mq.addEventListener) mq.addEventListener('change', f); else if (mq.addListener) mq.addListener(f); } W.MalaNight = () => { f(); return true; }; }
export const look = (t: string): Look => { const a = night() ? NIGHT : DAY; return a[t] || a.other; };
/** The style sheet names its colours as var(--x). They are filled in here, because the WebViews of 2015 cannot. */
export function paint(t: string, japa?: string): void {
  const n = night(), k: any = look(t), F = n ? FIXN : FIXD, el = document.getElementById('theme')!; if (!sheet) sheet = document.getElementById('css')!.textContent || '';
  const mix = (a: string, b: string, x: number) => '#' + [1, 3, 5].map(i => ('0' + Math.round(parseInt(a.substr(i, 2), 16) * (1 - x) + parseInt(b.substr(i, 2), 16) * x).toString(16)).slice(-2)).join('');
  const own: any = { top: mix(k.bg2, k.bg, .19), bg0: 'rgba(' + [1, 3, 5].map(i => parseInt(k.bg.substr(i, 2), 16)).join(',') + ',0)' };       // the wash behind a header that stays; the page's own colour, clear
  const c = sheet.replace(/var\(--(\w+)\)/g, (all, v) => v === 'u' ? all : (v === 'japa' ? japa || k.deep : k[v] || own[v] || F[v] || FIX[v]) || 'inherit'); if (el.textContent !== c) el.textContent = c;
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', japa || k.bg); bar(japa || k.bg);
}
