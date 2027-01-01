import { bar } from './native';
// One paper-light world per faith. Colours and their reasons: docs/research/design.md
export interface Look { bg: string; bg2: string; card: string; ink: string; soft: string; acc: string; on: string; gold: string; line: string; deep: string; two: string }
const L = (a: string): Look => { const x = a.split(' ').map(s => '#' + s); return { bg: x[0], bg2: x[1], card: x[2], ink: x[3], soft: x[4], acc: x[5], on: x[6], gold: x[7], line: x[8], deep: x[9], two: x[10] }; };
export const LOOK: { [t: string]: Look } = {
  //        page   page2  card   ink    soft   accent on     glow   line   japa   second (glow is for ornament only: on paper it is too pale to read)
  hindu: L('fff6e6 fbe3c4 fffdf7 3b1a12 75503f b3261e fffdf7 e9a52f eed6b4 6b1f10 8a5a00'),
  islam: L('f2f7f0 ddebdc ffffff 12291f 4b6357 1b6b4a ffffff cda64c cadccb 0b3324 7d5a12'),
  sikh: L('fff9df fcedb4 fffffa 16213f 4f587a 25396f fffffa f0bb22 e9ddaf 16244f 8a6100'),
  jain: L('fbfaf6 f1ece1 ffffff 2c2520 655b52 a62b26 ffffff ddb03c e2dacb 4a1613 2f6b3f'),
  buddhist: L('fbf3e4 f3dfc0 fffcf5 34161a 6f4f4d 7b2331 fffcf5 e39e2f e8d3b2 4d1420 8f5600'),
  christian: L('f1f5fb dfe8f6 ffffff 17243d 51607a 2b5597 ffffff d3ae58 cdd9ec 162a55 7a5717'),
  other: L('eef5f4 dcebe9 fcfefd 17302f 4c6564 1f6a6a fcfefd 7fbcae c8dbd8 123c3f 7a5a3a')
};
/** The same in every faith: what a colour means, not what it looks like. */
const FIX: { [n: string]: string } = { ok: '#1c7a3f', bad: '#b3261e', lit: '#ffc23d', sky: '#f7a41d', lamp: '#fff6e6', tipbg: '#33180a', tip: '#fff4e0', tipact: '#ffcb57' };
let sheet = '';
/** The style sheet names its colours as var(--x). They are filled in here, because the WebViews of 2015 cannot. */
export function paint(t: string, japa?: string): void {
  const k: any = LOOK[t] || LOOK.other, el = document.getElementById('theme')!; if (!sheet) sheet = document.getElementById('css')!.textContent || '';
  const c = sheet.replace(/var\(--(\w+)\)/g, (all, n) => n === 'u' ? all : (n === 'japa' ? japa || k.deep : k[n] || FIX[n]) || 'inherit'); if (el.textContent !== c) el.textContent = c;
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', japa || k.bg); bar(japa || k.bg);
}
