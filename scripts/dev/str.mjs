import { buildSync } from 'esbuild';
const o = buildSync({ stdin:{contents:"export * from './i18n'",resolveDir:'web/src',loader:'ts'}, bundle: true, write: false, format: 'esm' });
const m = await import('data:text/javascript;base64,' + Buffer.from(o.outputFiles[0].text).toString('base64'));
for (const l of (process.argv[3]||'en,hi').split(',')) { m.setLang(l); for (const k of process.argv[2].split(',')) console.log(l,k,'=',m.t(k)); }
