// Counting by voice: docs/research/counting-by-voice.md
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'fs'; import { buildSync } from 'esbuild';
const load = async f => { const o = buildSync({ stdin: { contents: fs.readFileSync(f, 'utf8'), resolveDir: 'web/src', loader: 'ts' }, bundle: true, write: false, format: 'esm', plugins: [] }); return import('data:text/javascript;base64,' + Buffer.from(o.outputFiles[0].text).toString('base64')); };
const SP = JSON.parse(fs.readFileSync('data/speech.json', 'utf8')), S = {}; for (const k in SP) S[k] = SP[k].ear || SP[k].full;
globalThis.window = globalThis; globalThis.__DATA__ = new Proxy({ S }, { get: (o, k) => k in o ? o[k] : [] });
test('the page reads the sounds of a mantra as the training did', async () => {
  const { ways } = await load('web/src/sounds.ts'), F = JSON.parse(fs.readFileSync('test/ear/sounds.json', 'utf8')); let bad = [];
  for (const t in F) { const w = ways(t, '').map(a => a.map(c => String.fromCharCode(65 + c)).join('')); if (w[0] !== F[t]) bad.push([t, F[t], w[0]]); }
  assert.deepEqual(bad.slice(0, 5), []); assert.ok(Object.keys(F).length > 400);
});
