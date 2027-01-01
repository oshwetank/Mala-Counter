// Every sentence the guide can say, in every language, with the name its recording must have (nameFor in web/src/voice.ts).
//   node scripts/voice/list.mjs            what is missing or left over in web/voice
//   node scripts/voice/list.mjs out.json   also writes {language: {name: sentence}} for the recording
import { buildSync } from 'esbuild'; import fs from 'fs'; import { fileURLToPath } from 'url'; import path from 'path';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const o = buildSync({ stdin: { contents: "export * from './i18n'; export { nameFor } from './voice'; export { W3 } from './words3'", resolveDir: R + '/web/src', loader: 'ts' }, bundle: true, write: false, format: 'esm' });
globalThis.window = globalThis.window || { }; const m = await import('data:text/javascript;base64,' + Buffer.from(o.outputFiles[0].text).toString('base64'));
const K = Object.keys(m.W3).filter(k => /^g_/.test(k)).concat(['path', 'sectq', 'choose', 'nohr']); export const say = {};
for (const [l] of m.LANGS) { say[l] = {}; m.setLang(l); for (const f of ['', 'hindu', 'islam', 'sikh', 'jain', 'buddhist', 'christian', 'other']) { m.setFaith(f); for (const k of K) say[l][m.nameFor(l, m.t(k))] = m.t(k); } }
/** What is recorded: {language: {have, missing, stale, unpaired}} */
export function state() { const r = {}; for (const l in say) { const d = R + '/web/voice/' + l, F = fs.existsSync(d) ? fs.readdirSync(d) : [], n = e => F.filter(f => f.endsWith(e)).map(f => f.slice(0, -e.length)), a = n('.ogg'), b = n('.m4a'); r[l] = { have: a.filter(x => say[l][x]).length, missing: Object.keys(say[l]).filter(x => !a.includes(x)), stale: a.concat(b).filter(x => !say[l][x]), unpaired: a.filter(x => !b.includes(x)).concat(b.filter(x => !a.includes(x))), other: F.filter(f => !/^[0-9a-f]{8}\.(ogg|m4a)$/.test(f)) }; } return r; }
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(say, null, 1)); const s = state(); for (const l in s) console.log(l, s[l].have + ' of ' + Object.keys(say[l]).length, s[l].stale.length ? 'LEFT OVER ' + s[l].stale.join(' ') : '', s[l].missing.length && s[l].have ? 'missing: ' + s[l].missing.map(x => say[l][x]).join(' | ') : ''); }
