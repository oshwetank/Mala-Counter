// Writes docs/catalogue/ from data/ and the picture records, so that everything the app holds can be read and searched on GitHub.
// "--check" writes nothing: it fails when the pages are out of date, when a number in the README is wrong, or when a link inside the documents leads nowhere.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), at = (...a) => path.join(root, ...a), text = f => fs.readFileSync(at(f), 'utf8'), read = f => JSON.parse(text(f)), check = process.argv.includes('--check');
const credits = read('assets/deity/CREDITS.json'), T = read('data/traditions.json'), beads = read('data/malas.json'), out = {}, all = [];
const cell = s => String(s || '').replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' '), link = (t, u) => `[${cell(t).replace(/[\[\]]/g, '')}](${u.replace(/\(/g, '%28').replace(/\)/g, '%29')})`, host = u => new URL(u).hostname.replace(/^www\./, '');
const note = '<!-- Made by scripts/catalogue.mjs from data/. Do not edit: change the data and run "npm run catalogue". -->\n';
const sum = {};
for (const t of T) {
  const E = read(`data/deities/${t.id}.json`), s = sum[t.id] = { n: E.length, m: 0, src: 0, pic: 0 }, rows = [], pics = [];
  for (const e of E) {
    all.push(e.id); const same = credits[e.id] && credits[e.id].same_as, c = same ? credits[same] : credits[e.id]; if (c) s.pic++;
    const M = (e.mantras || []).filter(m => m.note !== 'diksha');
    M.forEach((m, i) => { s.m++; if (m.src) s.src++; rows.push(`| ${i ? '' : `**${cell(e.en)}**`} | ${i ? '' : cell(e.sa)} | ${i ? '' : '`' + e.id + '`'} | ${cell(m.t)} | ${cell(m.la)} | ${m.n || 108} | ${m.src ? link(host(m.src), m.src) + (m.via ? `, in the list of \`${m.via}\`` : '') : 'none found'} |`); });
    if (c) pics.push(`| ${cell(e.en)} | ${same ? `same as \`${same}\`` : cell(c.place || c.title)} | ${same ? '' : cell(c.artist || 'not known')} | ${same ? '' : cell(c.license)} | ${same ? '' : link(host(c.source_url), c.source_url)} |`);
  }
  out[t.id + '.md'] = `${note}# ${t.en}: ${E.length} entries, ${s.m} mantras and prayers\n\n[All traditions](README.md) · data: [\`data/deities/${t.id}.json\`](../../data/deities/${t.id}.json)\n\n"Per round" is the customary number of beads. "none found" means that nobody has shown us a page that prints this text: treat it as unchecked.\n\n## Mantras and prayers\n\n| Name | Native name | Id | Text | In Latin letters | Per round | Source |\n|---|---|---|---|---|---|---|\n${rows.join('\n')}\n`
    + (pics.length ? `\n## Pictures\n\nFull records: [\`assets/deity/CREDITS.json\`](../../assets/deity/CREDITS.json). Method and doubts: [art.md](../research/art.md).\n\n| For | Shows | Maker | Licence | From |\n|---|---|---|---|---|\n${pics.join('\n')}\n` : '\n## Pictures\n\nNone.' + (t.aniconic ? ' This tradition is never pictured.' : '') + '\n');
}
const total = k => T.reduce((a, t) => a + sum[t.id][k], 0), files = fs.readdirSync(at('assets/deity')).filter(f => f.endsWith('.jpg')).length;
out['README.md'] = `${note}# Catalogue: everything the app holds\n\n**${total('n')} entries, ${total('m')} mantras and prayers (${total('src')} with a source), ${files} pictures shown for ${total('pic')} entries, ${beads.length} bead materials.**\n\n| Tradition | Entries | Mantras and prayers | With a source | Entries with a picture |\n|---|---|---|---|---|\n${T.map(t => `| [${t.en}](${t.id}.md) | ${sum[t.id].n} | ${sum[t.id].m} | ${sum[t.id].src} | ${sum[t.id].pic} |`).join('\n')}\n\n## Bead materials\n\n| Material | Native name | Id | Used for |\n|---|---|---|---|\n${beads.map(b => `| ${cell(b.en)} | ${cell(b.sa)} | \`${b.id}\` | ${cell(b.use)} |`).join('\n')}\n\nHow the beads and counts were researched: [malas.md](../research/malas.md). Data format: [SCHEMA.md](../../data/SCHEMA.md).\n`;
const bad = [];
if (!check) { fs.mkdirSync(at('docs/catalogue'), { recursive: true }); for (const f in out) fs.writeFileSync(at('docs/catalogue', f), out[f]); }
else for (const f in out) if (!fs.existsSync(at('docs/catalogue', f)) || text('docs/catalogue/' + f) !== out[f]) bad.push(`docs/catalogue/${f} is out of date: npm run catalogue`);
// ---- the documents: numbers and links
const ver = read('package.json').version, want = { 'README.md': [`**${total('n')}** deities`, `**${beads.length}** bead materials`, ver], 'llms.txt': [`${total('n')} entries`, ver], 'CHANGELOG.md': [`## ${ver}`], 'android/app/build.gradle': [`versionName '${ver}'`] };
for (const f in want) for (const w of want[f]) if (!text(f).includes(w)) bad.push(`${f} should say "${w}"`);
const docs = []; (function walk(d) { for (const f of fs.readdirSync(at(d))) { const p = path.join(d, f); if (/^(node_modules|dist|\.git|build|www)$/.test(f)) continue; fs.statSync(at(p)).isDirectory() ? walk(p) : /\.md$|^llms\.txt$/.test(f) && docs.push(p); } })('.');
for (const d of docs) for (const m of text(d).replace(/```[\s\S]*?```/g, '').matchAll(/(?:\]\(|src="|href=")([^)"\s]+)/g)) { const u = m[1].split('#')[0]; if (!u || /^[a-z]+:/.test(u)) continue; if (!fs.existsSync(path.resolve(at(path.dirname(d)), decodeURIComponent(u)))) bad.push(`${d}: ${u} does not exist`); }
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`catalogue ok: ${total('n')} entries, ${total('m')} mantras, ${total('src')} with a source, ${docs.length} documents`);
