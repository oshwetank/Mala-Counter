// Finding a deity, a mantra or a page, typed or spoken, in any of the scripts. Pure: no DOM. Tested in test/search.test.mjs
import { ENT, Entity } from './data';
import { nameOf, lang, t } from './i18n';
import { latin, translit } from './translit';
/** Words people put around a name when they speak. */
const AROUND = /(^|\s)(भगवान|श्री|जी|की|का|के|माता|मां|माँ|देवी|देव|मंत्र|मन्त्र|जप|माला|खोलो|खोलिए|खोजो|दिखाओ|ढूंढो|कैलेंडर खोलो|lord|god|goddess|shri|sri|ji|the|open|find|show|search|for|of|mantra|mala|japa|please)(?=\s|$)/g;
const clean = (s: string) => s.toLowerCase().replace(/[।॥,.!?،۔؟]/g, ' ').replace(/\s+/g, ' ').replace(/^ | $/g, '');
export function bare(s: string): string { let o = ' ' + clean(s) + ' ', b = ''; while (b !== o) { b = o; o = o.replace(AROUND, '$1'); } o = clean(o); return o || clean(s); }
/** Devanagari and its sisters without the signs that are written in more than one way; Arabic without vowel signs. */
export const plain = (s: string): string => clean(s).replace(/[\u064b-\u065f\u0670\u0640]/g, '').replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627').replace(/[\u0649\u06cc]/g, '\u064a').replace(/\u06a9/g, '\u0643').replace(/[\u06c1\u06c3\u0629]/g, '\u0647').replace(/[ःऽ़\u200c\u200d\u0951\u0952]/g, '').replace(/[ङञणनम]्(?=[क-म])/g, 'ं').replace(/ँ/g, 'ं').replace(/म्(?=\s|$)/g, 'ं').replace(/\s/g, '');
/** Only the bones of a word: gaytri = gayatri, mahamrutyunjay = mahamrityunjaya. Used when nothing else fits. */
const bones = (s: string): string => latin(s).replace(/ /g, '').replace(/[aeiouhy]/g, '').replace(/[wv]/g, 'b').replace(/(.)\1+/g, '$1');
export function deities(q: string, T: string): { e: Entity; v: number }[] { const a = find(clean(q), T); if (a.length) return a; const b = bare(q); return b !== clean(q) ? find(b, T) : a; }
function find(s: string, T: string): { e: Entity; v: number }[] {
  const l = clean(latin(s)); if (!s) return [];
  const hit = ENT.filter(e => e.T === T).map(e => {
    const n = nameOf(e).toLowerCase(), h = e.s, en = latin(e.e), a = latin(e.a + ' ' + (e.mean || '')); let v = 0;
    if (n.indexOf(s) === 0 || h.indexOf(s) === 0 || (e.u || '').indexOf(s) === 0) v = 9; else if (l && en.indexOf(l) === 0) v = 8; else if (n.indexOf(s) > 0 || h.indexOf(s) > 0 || (l && (' ' + a).indexOf(' ' + l) >= 0)) v = 6; else if (l && en.indexOf(l) > 0) v = 4;
    return { e, v: v ? v + (3 - e.k) * .5 : 0 };
  }).filter(x => x.v > 0); hit.sort((a, b) => b.v - a.v); return hit;
}
/** Names people give to a mantra that are not in its words. */
const NAMED: [string, string][] = [['mahamrityunjaya mahamrityunjay mrityunjaya tryambakam महामृत्युंजय मृत्युंजय मृत्युञ्जय महामृत्युञ्जय', 'त्र्यम्बकं'], ['gayatri savitri गायत्री', 'तत्सवितुर्'], ['panchakshari panchakshara पंचाक्षरी पञ्चाक्षर', 'नमः शिवाय'], ['ashtakshari ashtakshara अष्टाक्षरी अष्टाक्षर', 'नमो नारायणाय'], ['dwadashakshari dvadashakshara द्वादशाक्षरी द्वादशाक्षर', 'भगवते वासुदेवाय'], ['mahamantra harekrishna महामंत्र महामन्त्र', 'हरे कृष्ण'], ['navkar namokar navkar नवकार णमोकार नमोकार', 'णमो अरिहंताणं']];
/** The name a well-known mantra goes by. */
const TITLE: [string, { s: string; e: string; u: string }][] = [['त्र्यम्बकं', { s: 'महामृत्युंजय', e: 'Mahamrityunjaya', u: 'مہامرتیونجے' }], ['तत्सवितुर्', { s: 'गायत्री', e: 'Gayatri', u: 'گایتری' }], ['णमो अरिहंताणं', { s: 'नवकार', e: 'Navkar', u: 'نوکار' }]];
export const titled = (m: string) => { const a = TITLE.filter(x => m.indexOf(x[0]) >= 0)[0]; return a && a[1]; };
export interface MHit { e: Entity; i: number; v: number }
/** Mantras that hold these words; the same text under several deities is named once, under the best known. */
export function mantras(q: string, T: string, max: number): MHit[] { const a = among(q, T, max); if (a.length) return a; const b = bare(q); return b !== clean(q) ? among(b, T, max) : a; }
function among(q: string, T: string, max: number): MHit[] {
  const p = plain(q), l = latin(clean(q)).replace(/ /g, ''), o: MHit[] = [], seen: { [t: string]: 1 } = {}; if (p.length < 2) return o; const own = translit('क', lang()) !== 'क', w = bare(q).replace(/ /g, ''), wb = bones(w);
  const nick = NAMED.filter(x => x[0].split(' ').some(y => w.length > 3 && (y.indexOf(w) === 0 || latin(y) !== '' && latin(w).length > 3 && latin(y).indexOf(latin(w)) === 0 || wb.length > 2 && bones(y) === wb))).map(x => plain(x[1])), by: { [id: string]: 1 } = {}; deities(q, T).forEach(x => { if (x.v >= 6) by[x.e.i] = 1; });
  ENT.filter(e => e.T === T).sort((a, b) => a.k - b.k).forEach(e => e.m.forEach((m, i) => {
    if (!m[0] || seen[m[0]]) return; const a = plain(m[0]), at = a.indexOf(p), la = l.length > 2 ? latin(m[1] || '').replace(/ /g, '').indexOf(l) : -1, tr = own ? plain(translit(m[0], lang())).indexOf(p) : -1;
    const ph = m[4] ? m[4].some(x => plain(x.t).indexOf(p) >= 0 || (l.length > 2 && latin(x.la || '').replace(/ /g, '').indexOf(l) >= 0)) : false; const nk = nick.some(x => a.indexOf(x) >= 0); if (at < 0 && la < 0 && tr < 0 && !ph && !nk && !by[e.i]) return;
    seen[m[0]] = 1; o.push({ e, i, v: (nk ? 3 : at === 0 || la === 0 || tr === 0 ? 2 : at > 0 || la > 0 || tr > 0 || ph ? 1 : 0) + (4 - e.k) * .3 - m[0].length / 2000 });
  })); o.sort((a, b) => b.v - a.v); return o.slice(0, max);
}
/** Pages that can be asked for by name, in the reader's language, Hindi or English. */
const PAGES: [string, string, string][] = [['cal', 'cal', 'पंचांग कैलेंडर तिथि calendar panchang تقویم کیلنڈر'], ['set', 'settings', 'सेटिंग सेटिंग्स settings setting'], ['journey', 'jour', 'यात्रा इतिहास journey history'], ['', 'today', 'आज होम घर home today'], ['people', 'people', 'लोग परिवार people family profile'], ['lang', 'lang', 'भाषा language'], ['japa', 'cont', 'गिनती गिनो शुरू count start continue begin'], ['help', 'help', 'मदद सिखाओ सिखाइए help guide']];
export function page(q: string): string | null {
  const s = clean(q), b = bare(q); for (let i = 0; i < PAGES.length; i++) { const k = PAGES[i], w = (' ' + k[2] + ' '), own = clean(t(k[1])); if (s === own || b === own || w.indexOf(' ' + s + ' ') >= 0 || w.indexOf(' ' + b + ' ') >= 0) return k[0]; } return null;
}
/** The best reading of what the phone heard: a page, else the words that find something, else the first words as they are. */
export function heard(a: string[], T: string): { page?: string; q: string } {
  for (let i = 0; i < a.length; i++) { const p = page(a[i]); if (p !== null) return { page: p, q: '' }; }
  const good = (s: string) => deities(s, T).length || mantras(s, T, 1).length;
  for (let i = 0; i < a.length; i++) { if (good(clean(a[i]))) return { q: clean(a[i]) }; const b = bare(a[i]); if (good(b)) return { q: b }; }
  for (let i = 0; i < a.length; i++) { const w = bare(a[i]).split(' ').sort((x, y) => y.length - x.length); for (let j = 0; j < w.length; j++) if (w[j].length > 2 && good(w[j])) return { q: w[j] }; }
  return { q: a[0] ? bare(a[0]) : '' };
}
