// Draws every icon file from the mark in web/src/icons.ts. Needs Playwright: node scripts/icons.mjs
import { buildSync } from 'esbuild'; import { createRequire } from 'module'; import { writeFileSync } from 'fs';
const js = buildSync({ entryPoints: ['web/src/icons.ts'], bundle: true, write: false, format: 'esm' }).outputFiles[0].text, m = await import('data:text/javascript,' + encodeURIComponent(js));
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire('/')('playwright'); }
const b = await pw.chromium.launch(), ground = '<path fill="url(#lD)" d="M0 0h108v108H0z"/>', res = 'android/app/src/main/res/mipmap-xxhdpi/';
// k = how large the mark is drawn: launchers cut circles and other shapes out of the square, so there it stays nearer to the middle.
const draw = async (file, size, k, bg, round) => {
  const p = await b.newPage({ viewport: { width: size, height: size } }), z = 54 * (1 - k);
  await p.setContent(`<style>body{margin:0;background:none}svg{display:block}</style><svg width="${size}" height="${size}" viewBox="0 0 108 108">${m.MARK_ART}<clipPath id="r"><rect width="108" height="108" rx="${round}"/></clipPath><g clip-path="url(#r)">${bg ? ground : ''}<g transform="translate(${z} ${z}) scale(${k})">${m.MARK_BEADS}</g></g></svg>`);
  writeFileSync(file, await p.screenshot({ omitBackground: true })); await p.close();
};
await draw('web/icon-192.png', 192, 1, true, 24); await draw('web/icon-512.png', 512, .8, true, 0);
await draw(res + 'ic.png', 144, 1, true, 24); await draw(res + 'icf.png', 324, .66, false, 0);
await draw('ios/App/Assets.xcassets/AppIcon.appiconset/icon.png', 1024, .92, true, 0); await b.close();
