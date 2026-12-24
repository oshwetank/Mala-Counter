// Devanagari -> other Indic scripts. The Brahmic Unicode blocks are laid out in parallel (ISCII order),
// so most letters map by a fixed offset; the tables below hold only the exceptions.
type Tab = { base: number; fix: { [c: string]: string }; post?: [RegExp, string][] };
const T: { [lang: string]: Tab } = {
  bn: { base: 0x980, fix: { 'व': 'ব', 'ळ': 'ল', 'ॐ': 'ওঁ', 'ॠ': 'ৠ', '।': '।', '॥': '॥' } },
  as: { base: 0x980, fix: { 'र': 'ৰ', 'व': 'ৱ', 'ळ': 'ল', 'ॐ': 'ওঁ', '।': '।', '॥': '॥' } },
  pa: { base: 0xa00, fix: { 'ॐ': 'ਓਂ', 'ष': 'ਸ਼', 'श': 'ਸ਼', 'ऋ': 'ਰਿ', 'ृ': '੍ਰਿ', 'ळ': 'ਲ਼', 'ः': 'ਃ', 'ँ': 'ਂ', 'ऽ': '', '।': '।', '॥': '॥' },
        post: [[/([\u0a3f\u0a41\u0a42]|[\u0a15-\u0a39]\u0a3c?)\u0a02/g, '$1\u0a70'], [/([\u0a15-\u0a39]\u0a3c?)\u0a4d(?![\u0a30\u0a39\u0a35])/g, '$1\u0a4d']] },
  gu: { base: 0xa80, fix: { 'ॐ': 'ૐ', '।': '।', '॥': '॥' } },
  or: { base: 0xb00, fix: { 'व': 'ବ', 'य': 'ଯ', 'ॐ': 'ଓଁ', '।': '।', '॥': '॥' } },
  te: { base: 0xc00, fix: { 'ॐ': 'ఓం', '।': '।', '॥': '॥' } },
  kn: { base: 0xc80, fix: { 'ॐ': 'ಓಂ', 'ँ': 'ಂ', '।': '।', '॥': '॥' } },
  ml: { base: 0xd00, fix: { 'ॐ': 'ഓം', 'ँ': 'ം', '।': '।', '॥': '॥' }, post: [[/മ്(?=\s|$)/g, 'ം'], [/ന്(?=\s|$)/g, 'ൻ'], [/ര്(?=\s|$)/g, 'ർ'], [/ല്(?=\s|$)/g, 'ൽ'], [/ത്(?=\s|$)/g, 'ത്']] },
  ta: { base: 0xb80, fix: { 'ॐ': 'ஓம்', 'ख': 'க', 'ग': 'க', 'घ': 'க', 'छ': 'ச', 'झ': 'ஜ', 'ठ': 'ட', 'ड': 'ட', 'ढ': 'ட', 'थ': 'த', 'द': 'த', 'ध': 'த', 'फ': 'ப', 'ब': 'ப', 'भ': 'ப', 'श': 'ஶ', 'ऋ': 'ரு', 'ृ': '்ரு', 'ः': 'ஹ', 'ं': 'ம்', 'ँ': 'ம்', 'ऽ': '', '।': '।', '॥': '॥' },
        post: [[/ம்(?=[க])/g, 'ங்'], [/ம்(?=[சஜ])/g, 'ஞ்'], [/ம்(?=[ட])/g, 'ண்'], [/ம்(?=[த])/g, 'ந்'], [/(^|\s)ன/g, '$1ந'], [/ன்(?=த)/g, 'ந்'], [/ந(?!்த)(?=[\u0bbe-\u0bcd]?\S)/g, 'ந']] }
};
export function translit(s: string, lang: string): string {
  const t = T[lang]; if (!t) return s;
  let o = '';
  for (let i = 0; i < s.length; i++) {
    const c = s.charAt(i), k = s.charCodeAt(i);
    if (c === '़') { if (lang === 'bn' || lang === 'as' || lang === 'pa' || lang === 'or') o += String.fromCharCode(t.base + 0x3c); continue; }
    if (t.fix[c] !== undefined) o += t.fix[c];
    else if (k >= 0x900 && k <= 0x963) o += String.fromCharCode(k - 0x900 + t.base);
    else o += c;
  }
  const p = t.post || [];
  for (let i = 0; i < p.length; i++) o = o.replace(p[i][0], p[i][1]);
  return o;
}
/** Devanagari -> plain Latin, for search only. */
export function latin(s: string): string { return s.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/sh/g, 's').replace(/aa/g, 'a').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/([bcdgkpt])h/g, '$1').replace(/w/g, 'v').replace(/(.)\1/g, '$1'); }
