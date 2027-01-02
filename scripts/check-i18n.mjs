// Every language must have every string, in order, with the same {0} places, without stray scripts.
import { buildSync } from 'esbuild';
const o = buildSync({ entryPoints: ['web/src/i18n.ts'], bundle: true, write: false, format: 'esm' });
const m = await import('data:text/javascript;base64,' + Buffer.from(o.outputFiles[0].text).toString('base64'));
const holes = s => (s.match(/\{\d\}/g) || []).sort().join(), EN = m.STRINGS.en.split('|'); let bad = 0; const R = { hi: '\u0900-\u097f', sa: '\u0900-\u097f', mr: '\u0900-\u097f', ne: '\u0900-\u097f', bn: '\u0980-\u09ff', as: '\u0980-\u09ff', pa: '\u0a00-\u0a7f', gu: '\u0a80-\u0aff', or: '\u0b00-\u0b7f', ta: '\u0b80-\u0bff', te: '\u0c00-\u0c7f', kn: '\u0c80-\u0cff', ml: '\u0d00-\u0d7f', ur: '\u0600-\u06ff' };
for (const [l] of m.LANGS) {
  const a = m.STRINGS[l].split('|'); if (a.length !== m.COUNT_OF_STRINGS) { bad++; console.log(l, 'has', a.length, 'of', m.COUNT_OF_STRINGS); }
  a.forEach((x, i) => { if (holes(x) !== holes(EN[i] || '')) { bad++; console.log(l, 'needs', holes(EN[i] || '') || 'no number', 'in', x); } });
  if (R[l]) for (const s of a) { const x = s.replace(/\{\d\}|\(CC0\)/g, '').replace(new RegExp(`[${R[l]}\u0964\u0965\u200c\u200d\\s+−?.,:/3’،؟۔]`, 'g'), ''); if (x) { bad++; console.log(l, 'stray', JSON.stringify(x), 'in', s); } }
}
console.log(bad ? bad + ' problems' : 'i18n ok: ' + m.LANGS.length + ' languages x ' + m.COUNT_OF_STRINGS); process.exit(bad ? 1 : 0);
