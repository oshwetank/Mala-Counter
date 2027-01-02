// Text -> the speech sounds that the ear (ear/ear.c) knows. The same rules stand in scripts/ear/ph.py, which made the training texts; test/ear.test.mjs compares them.
import { SPEECH } from './data';
export const P = '_ a A i u e o k g c j T D t d p b m n y r l v s S h f'.split(' ');
const ix: { [p: string]: number } = {}; P.forEach((p, i) => { ix[p] = i; });
const map = (a: string, b: string) => { const o: { [k: string]: string } = {}, x = a.split(' '), y = b.split(' '); x.forEach((k, i) => { o[k] = y[i]; }); return o; };
const C = map('क ख ग घ ङ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न प ब भ म य र ल ळ व श ष स ह', 'k k g g n c c j j n T T D D n t t d d n p b b m y r l l v S S s h');
const V = map('अ आ इ ई उ ऊ ऋ ॠ ऌ ए ऐ ओ औ ऍ ऑ ऎ ऒ', 'a A i i u u ri ri li e e o o e o e o'), M = map('\u093e \u093f \u0940 \u0941 \u0942 \u0943 \u0944 \u0947 \u0948 \u094b \u094c \u0945 \u0949 \u0946 \u094a', 'A i i u u ri ri e e o o e o e o');
const vow = (x: string) => x.length === 1 && 'aAiueo@'.indexOf(x) >= 0, ODD: { [c: number]: string } = { 0x958: 'क', 0x959: 'ख', 0x95a: 'ग', 0x95b: 'ज', 0x95c: 'ड', 0x95d: 'ढ', 0x95e: 'फ\u093c', 0x95f: 'य', 0x929: 'न', 0x931: 'र', 0x934: 'ल', 0x971: 'य' };
/** Any Indian script, laid over Devanagari: the Unicode blocks follow one plan. */
function deva(s: string): string {
  let o = ''; for (let i = 0; i < s.length; i++) {
    let c = s.charCodeAt(i); if (c === 0xa70 || c === 0xa02) { o += '\u0902'; continue; } if (c === 0xa71) continue; if (c === 0xa74) { o += 'इक ओंकार'; continue; }
    for (const b of [0xa00, 0xa80, 0xb00, 0xc00, 0xc80, 0xd00]) if (c >= b && c < b + 0x80) { c += 0x900 - b; break; } o += ODD[c] || String.fromCharCode(c);
  }
  return o;
}
function word(w: string, drop: boolean): string[] {
  const o: string[] = [], put = (s: string) => { for (let k = 0; k < s.length; k++) o.push(s.charAt(k)); }; let i = 0;
  while (i < w.length) {
    const ch = w.charAt(i);
    if (C[ch] || ch === 'फ') { let c = C[ch] || 'p'; i++; if (w.charAt(i) === '\u093c') { if (ch === 'फ') c = 'f'; i++; } o.push(c); const n = w.charAt(i); if (n === '\u094d') i++; else if (M[n]) { put(M[n]); i++; } else o.push(n === '\u0903' ? 'a' : '@'); }
    else if (V[ch]) { put(V[ch]); i++; } else if (ch === 'ॐ') { put('om'); i++; }
    else if (ch === '\u0902' || ch === '\u0901') { const c = C[w.charAt(i + 1)] || ''; o.push(c ? ('pbm'.indexOf(c) >= 0 ? 'm' : 'n') : drop ? 'n' : 'm'); i++; }
    else if (ch === '\u0903') { const l = o[o.length - 1]; o.push('h'); if (l && vow(l)) o.push(l === '@' ? 'a' : l); i++; } else i++;
  }
  if (drop && o.filter(vow).length > 1) {
    if (o[o.length - 1] === '@' && !(o.length > 2 && !vow(o[o.length - 3]) && 'yrlv'.indexOf(o[o.length - 2]) >= 0)) o.pop();
    let k = o.length - 2; while (k > 1) { if (o[k] === '@' && k + 2 < o.length && !vow(o[k - 1]) && vow(o[k - 2]) && !vow(o[k + 1]) && vow(o[k + 2])) { o.splice(k, 1); k--; } k--; }
  }
  const r: string[] = []; o.forEach(x => { const y = x === '@' ? 'a' : x; if (r.length && r[r.length - 1] === y && !vow(y)) return; r.push(y); }); return r;
}
/** Latin letters, as our own transliteration writes them (Arabic words are read from it). */
function latin(s: string): string[] {
  const o: string[] = [], t = s.toLowerCase().replace(/[āá]/g, 'aa').replace(/[īí]/g, 'ii').replace(/[ūú]/g, 'uu').replace(/[ṃṁṅñṇ]/g, 'n').replace(/[śṣ]/g, 'sh').replace(/ṛ/g, 'ri').replace(/[ṭ]/g, 't').replace(/[ḍ]/g, 'd').replace(/ḥ/g, 'h').replace(/[^a-z ]/g, '');
  const two: { [k: string]: string } = { sh: 'S', ch: 'c', th: 't', ph: 'p', kh: 'k', gh: 'g', dh: 'd', bh: 'b', jh: 'j', aa: 'A', ee: 'i', ii: 'i', oo: 'u', uu: 'u', au: 'o', ai: 'e' }, one: { [k: string]: string } = { q: 'k', w: 'v', z: 'j', x: 'ks' };
  for (let i = 0; i < t.length; i++) { const d = two[t.substr(i, 2)], c = t.charAt(i); let x = d || one[c] || c; if (d) i++; if (x === ' ') continue; for (let k = 0; k < x.length; k++) { const y = x.charAt(k); if (ix[y] !== undefined && o[o.length - 1] !== y) o.push(y); } } return o;
}
const ids = (w: string[][]): number[] => { const r: number[] = []; w.forEach(a => a.forEach(x => { if (ix[x] !== undefined && r[r.length - 1] !== ix[x]) r.push(ix[x]); })); return r; };
const INDIC = /[\u0900-\u097f\u0a00-\u0aff\u0b00-\u0b7f\u0c00-\u0d7f]/, FOREIGN = /[\u0600-\u06ff\u0e80-\u0fff\u0980-\u09ff\u0b80-\u0bff\u3000-\u9fff]/;
/** The ways in which a text may be said: Sanskrit with every short a, and as a Hindi speaker says it. Nothing = it must be learned by ear. */
export function ways(t: string, la: string): number[][] {
  const x = SPEECH[t] || t, out: number[][] = [], add = (a: number[]) => { if (a.length > 1 && a.length <= 400 && !out.some(b => b.join() === a.join())) out.push(a); };
  if (INDIC.test(x)) { const w = deva(x).replace(/[।॥\-•,.…]/g, ' ').split(/\s+/).filter(y => !!y); add(ids(w.map(y => word(y, false)))); add(ids(w.map(y => word(y, true)))); }
  else if (la && FOREIGN.test(x)) { add(ids([latin(la)])); add(ids([latin(la.replace(/a/g, 'aa').replace(/aaaa/g, 'aa'))])); }
  return out;
}
/** Sounds that many people do not say: the om before, the last short a, the h that echoes. */
export function soft(s: number[]): number[] { const o = s.map(() => 0), n = s.length; if (n > 5 && s[0] === ix['o'] && s[1] === ix['m']) o[0] = o[1] = 1; if (n > 4 && s[n - 1] === ix['a']) o[n - 1] = 1; if (n > 6 && s[n - 2] === ix['h']) o[n - 2] = 1; return o; }
