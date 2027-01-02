// web/ + data/ + assets/ -> dist/ : ES5 script, one page, no framework, no network needed after install.
import { build } from 'esbuild'; import ts from 'typescript'; import fs from 'fs'; import path from 'path'; import crypto from 'crypto'; import { fileURLToPath } from 'url';
import MAT from './materials.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), at = (...a) => path.join(root, ...a), read = f => JSON.parse(fs.readFileSync(at(f), 'utf8'));
const dist = at('dist'); fs.rmSync(dist, { recursive: true, force: true }); fs.mkdirSync(at('dist/deity/s'), { recursive: true });
const credits = fs.existsSync(at('assets/deity/CREDITS.json')) ? read('assets/deity/CREDITS.json') : {};
// ---- data
const YAN = fs.existsSync(at('data/yantra.json')) ? read('data/yantra.json').filter(y => fs.existsSync(at('assets/yantra', y.id + '.svg'))) : [], BLUR = read('data/blur.json'), FOCUS = read('data/focus.json'), MORE = read('data/pictures-more.json'), T = read('data/traditions.json'), E = [], ids = new Set(), art = JSON.parse(fs.existsSync(at('data/art-map.json')) ? fs.readFileSync(at('data/art-map.json')) : '{}');
const KIND = { nama: 1, jap: 2, mool: 3, gayatri: 4, stuti: 5 }, SPEECH = read('data/speech.json');      // how a text is spoken where the letters alone do not say it
for (const tr of T) for (const e of read(`data/deities/${tr.id}.json`)) {
  if (ids.has(e.id)) throw Error('duplicate id ' + e.id); ids.add(e.id);
  for (const b of e.malas || []) if (!MAT[b]) throw Error(e.id + ': unknown bead ' + b);
  const o = { i: e.id, T: tr.id, s: e.sa, e: e.en, u: e.ur, a: e.alt || '', k: e.rank, g: e.group || '', c: e.color, b: e.malas || [], m: (e.mantras || []).map(m => { const a = [m.t, m.la || '', m.n || 108, m.lang || '', m.phases ? m.phases.map(p => ({ t: p.t, la: p.la || '', n: p.n })) : 0, KIND[m.k] || 0, m.guru ? 1 : 0]; while (!a[a.length - 1]) a.pop(); return a; }) };
  if (e.names && Object.keys(e.names).length) o.N = e.names; if (e.aniconic || tr.aniconic) o.A = 1; if (e.mean) o.mean = e.mean;
  for (const m of o.m) if (m[4] && m[4].reduce((a, p) => a + p.n, 0) !== m[2]) throw Error(e.id + ': phases do not add up');
  const same = credits[e.id] && credits[e.id].same_as; if (same) { o.p = same; o.art = credits[same].focus || [.5, .3]; } else
  if (fs.existsSync(at('assets/deity', e.id + '.jpg'))) { const c = credits[e.id]; if (c && c.license && c.source_url && fs.existsSync(at('assets/deity/s', e.id + '.webp'))) o.art = c.focus || [.5, .3]; else console.warn('left out, no licence record or thumbnail:', e.id); }
  if (o.art) { o.art = FOCUS[o.p || o.i]; if (!o.art) throw Error(e.id + ': no face point in data/focus.json'); o.q = BLUR[o.p || o.i]; if (!o.q) throw Error(e.id + ': no placeholder colours, run scripts/thumbs.py'); }
  if (MORE[e.id]) o.x = MORE[e.id].map(i => { if (!credits[i] || credits[i].same_as || !FOCUS[i] || !BLUR[i] || !fs.existsSync(at('assets/deity/s', i + '.webp'))) throw Error(i + ': no picture, licence, face point or colours'); return [i, FOCUS[i], BLUR[i]]; });
  const yn = YAN.find(y => y.id === e.id || (y.for || []).includes(e.id)); if (yn) o.Y = yn.id;
  E.push(o);
}
const trads = T.map(t => ({ i: t.id, s: t.sa, e: t.en, u: t.ur, N: t.names, y: t.symbol, c: t.color, w: t.terms.count, b: t.defaultMala, n: t.defaultBeads, ns: t.counts, rev: t.rounds === 'reverse' ? 1 : 0, ...(t.aniconic ? { A: 1 } : {}) }));
const beads = read('data/malas.json').filter(b => MAT[b.id]).map(b => ({ i: b.id, s: b.sa, e: b.en, u: b.ur, N: b.names || {}, th: MAT[b.id].thread }));
const NAMES = read('data/names.json'); // names by hand for the languages where turning Devanagari letter by letter gives wrong words
const paths = read('data/paths.json').map(p => ({ i: p.id, T: p.T || 'hindu', ...(p.names ? { N: p.names } : {}), s: p.sa, e: p.en, u: p.ur, p: p.tile, m: p.main, o: p.ids, d: p.days.map(d => ({ s: d.sa, e: d.en, ...(d.ur ? { u: d.ur } : {}), d: d.ids, ...(d.wd !== undefined ? { w: d.wd } : d.ti ? { t: d.ti.map(x => x - 1) } : { f: d.fest }) })) }));
for (const p of paths) for (const i of p.m.concat(p.o, p.p, ...p.d.map(d => d.d))) if (!ids.has(i)) throw Error('paths.json: no such deity ' + i);
// the main temples of a deity, and the photos of holy places that stand behind the words of a whole faith
const shr = fs.existsSync(at('data/temples.json')) ? read('data/temples.json') : {}, G = {}; for (const k in shr) { if (!ids.has(k)) throw Error('temples.json: no such deity ' + k); G[k] = shr[k].map(x => ({ s: x.s, e: x.e, u: x.u || x.e, p: { s: x.ps || x.p, e: x.p, u: x.pu || x.p }, la: x.la, lo: x.lo })); }
const PL = fs.existsSync(at('data/places.json')) ? read('data/places.json') : []; for (const p of PL) if (!p.source_url || !p.license || !fs.existsSync(at('assets/places', p.id + '.webp'))) throw Error(p.id + ': no picture or no licence record');
fs.writeFileSync(at('dist/data.js'), 'var __DATA__=' + JSON.stringify({ E, T: trads, B: beads, H: paths, W: NAMES, G, S: Object.fromEntries(Object.entries(SPEECH).filter(([, v]) => v.ear || v.full).map(([k, v]) => [k, v.ear || v.full])), L: PL.map(p => ({ i: p.id, T: p.T, s: p.sa, e: p.en, u: p.ur, N: p.names || {}, y: p.y, ...(p.x ? { x: p.x } : {}), ...(p.for ? { f: p.for } : {}), ...(p.only ? { o: p.only } : {}) })) }) + ';');
// ---- who made each picture: [title, maker, licence, page, licence text, place]
const cc = l => { const m = /^CC (BY(?:-SA)?) (\d\.\d)( \w\w)?$/.exec(l); return m ? `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/${m[3] ? m[3].trim().toLowerCase() + '/' : ''}` : /^GODL/.test(l) ? 'https://data.gov.in/government-open-data-license-india' : /^CC0/.test(l) ? 'https://creativecommons.org/publicdomain/zero/1.0/' : ''; };
const XP = [...new Set(E.flatMap(e => (e.x || []).map(x => x[0])))].filter(i => !ids.has(i));
fs.writeFileSync(at('dist/credits.js'), 'window.__CREDITS__=' + JSON.stringify(Object.fromEntries([...E.filter(e => e.art).map(e => [e.i, credits[e.p || e.i]]), ...XP.map(i => ['x/' + i, credits[i]]), ...PL.map(p => ['places/' + p.id, p])].map(([k, c]) => { if (/^CC BY/.test(c.license) && !(c.artist && !/unknown/i.test(c.artist) && cc(c.license))) throw Error(k + ': this licence needs a name and a known licence text'); return [k, [c.title, c.artist || '', c.license, c.source_url, cc(c.license), ...(c.place ? [c.place] : [])]]; }))) + ';');
// ---- script: TypeScript lowers to ES5 for the WebViews of 2015, esbuild bundles and minifies
await build({ entryPoints: [at('web/src/main.ts')], bundle: true, minify: true, target: 'es5', charset: 'utf8', outfile: at('dist/app.js'), legalComments: 'none',
  plugins: [{ name: 'es5', setup(b) { b.onLoad({ filter: /\.ts$/ }, a => ({ loader: 'js', contents: ts.transpileModule(fs.readFileSync(a.path, 'utf8'), { compilerOptions: { target: 'ES5', module: 'ESNext' } }).outputText.replace('__VERSION__', read('package.json').version) })); } }] });
const css = await build({ entryPoints: [at('web/app.css')], minify: true, write: false, target: ['chrome37', 'safari11'] });
// Link previews need a full address, so they are written only when the address is known: SITE_URL=https://example.org/ npm run build
const site = process.env.SITE_URL ? new URL('./', process.env.SITE_URL.replace(/\/?$/, '/')).href : '';
// The mark stands in the page itself, so that something is seen before any script has arrived.
const ic = await build({ entryPoints: [at('web/src/icons.ts')], bundle: true, write: false, format: 'esm' }), logoSvg = (await import('data:text/javascript,' + encodeURIComponent(ic.outputFiles[0].text))).logo().replace('class="lgo"', 'id="splash" aria-hidden="true"').replace(/\bl([A-E])\b/g, 's$1');
fs.writeFileSync(at('dist/index.html'), fs.readFileSync(at('web/index.html'), 'utf8').replace('/*CSS*/', () => css.outputFiles[0].text.trim()).replace('<!--SPLASH-->', () => logoSvg).replace('<!--SITE-->', site ? `<link rel="canonical" href="${site}"><meta property="og:url" content="${site}"><meta property="og:image" content="${site}og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Mala Counter: one touch, one bead"><meta name="twitter:card" content="summary_large_image">` : ''));
// ---- pictures
const cp = (a, b) => fs.existsSync(at(a)) && fs.cpSync(at(a), at(b), { recursive: true, filter: f => !/\.(json|md)$/.test(f) });
cp('web/beads', 'dist/beads'); cp('web/fonts', 'dist/fonts'); cp('web/audio', 'dist/audio'); cp("web/ear", "dist/ear");
for (const i of XP) cp(`assets/deity/w/${i}.webp`, `dist/deity/${i}.webp`), cp(`assets/deity/s/${i}.webp`, `dist/deity/s/${i}.webp`);
for (const e of E) if (e.art && !e.p) { cp(`assets/deity/w/${e.i}.webp`, `dist/deity/${e.i}.webp`); cp(`assets/deity/s/${e.i}.webp`, `dist/deity/s/${e.i}.webp`); }
for (const p of PL) cp(`assets/places/${p.id}.webp`, `dist/places/${p.id}.webp`);
for (const y of YAN) cp(`assets/yantra/${y.id}.svg`, `dist/yantra/${y.id}.svg`);
fs.appendFileSync(at('dist/credits.js'), ';window.__SOUNDS__=' + JSON.stringify(read('data/sounds.json').map(s => [s.id, s.frm.map(x => [x.title, x.by, x.page])])));
for (const f of ['icon-192.png', 'icon-512.png', 'manifest.webmanifest', 'og.jpg', 'grain.png']) cp('web/' + f, 'dist/' + f);
// ---- the recorded voice of the guide: web/voice/<language>/<hash of the sentence>.ogg (and .m4a for Apple)
const VO = {}; if (fs.existsSync(at('web/voice'))) for (const l of fs.readdirSync(at('web/voice'))) { if (!/^([a-z]{2}|m)$/.test(l)) continue; VO[l] = fs.readdirSync(at('web/voice', l)).filter(f => /\.ogg$/.test(f)).map(f => f.slice(0, -4)).sort().join(' '); } cp('web/voice', 'dist/voice');
fs.appendFileSync(at('dist/data.js'), 'var __VOICE__=' + JSON.stringify(VO) + ';');
// ---- offline copy: everything is cached on first visit, except the large pictures, which are kept once seen
const files = []; (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : files.push(path.relative(dist, p)); } })(dist);
const h = crypto.createHash('sha1'); files.sort().forEach(f => h.update(f).update(fs.readFileSync(path.join(dist, f))));
fs.writeFileSync(at('dist/sw.js'), fs.readFileSync(at('web/sw.js'), 'utf8').replace('__V__', h.digest('hex').slice(0, 10)).replace('__F__', JSON.stringify(['./', ...files.filter(f => f !== 'og.jpg' && !/^voice\//.test(f) && !/^deity\/[^\/]+\.webp$|^places\/|^fonts\/(?!la|tiro)/.test(f))])));
const kb = n => (n / 1024).toFixed(0) + ' KB', size = f => fs.statSync(path.join(dist, f)).size;
console.log(E.length, 'entities,', E.filter(e => e.art).length, 'with art | app.js', kb(size('app.js')), '| data.js', kb(size('data.js')), '| total', kb(files.reduce((a, f) => a + size(f), 0)));
