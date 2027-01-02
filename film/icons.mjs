import { buildSync } from '/home/user/Mala-Counter/node_modules/esbuild/lib/main.js'; import fs from 'fs';
const o = buildSync({ entryPoints: ['/home/user/Mala-Counter/web/src/icons.ts'], bundle: true, write: false, format: 'esm' }); const m = await import('data:text/javascript;base64,' + Buffer.from(o.outputFiles[0].text).toString('base64'));
fs.writeFileSync('icons.js', 'var MARK=' + JSON.stringify(m.MARK) + ',ORN=' + JSON.stringify(m.ORN) + ',LOGO=' + JSON.stringify(m.logo()) + ',IC=' + JSON.stringify({ help: m.IC.help }) + ';');
