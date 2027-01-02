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
/** one mantra said eight times (a recording of our own, scripts/ear/testsound.py), heard by the ear of the web and by the ear of Android */
const RAW = 'test/ear/said.raw', need = fs.existsSync(RAW) ? {} : { skip: 'no sound' };
const wasm = async (ways, pcm) => {
  const X = (await WebAssembly.instantiate(fs.readFileSync('web/ear/ear.wasm'), {})).instance.exports, room = X.ear_room(), mem = () => new Uint8Array(X.memory.buffer), file = fs.readFileSync('web/ear/ear.bin'); mem().set(file, room); assert.equal(X.ear_load(room, file.length), 1);
  X.ear_clear(); for (const [s, o] of ways) { mem().set(s, room); mem().set(o, room + 500); X.ear_add(room, room + 500, s.length); } X.ear_reset(); const at = [];
  for (let i = 0; i + 640 <= pcm.length; i += 640) { mem().set(pcm.subarray(i, i + 640), room); for (let n = X.ear_hear(room, 320); n > 0; n--) at.push(i / 640); } return at;
};
test('the ear counts what was said, on the web and on Android alike', need, async () => {
  const { ways, soft } = await load('web/src/sounds.ts'), pcm = fs.readFileSync(RAW), W = t => ways(t, '').map(s => [Uint8Array.from(s), Uint8Array.from(soft(s))]), said = W('ॐ नमः शिवाय'), other = W('श्री राम जय राम जय जय राम');
  const a = await wasm(said, pcm); assert.equal(a.length, 8, 'counted at ' + a); assert.equal((await wasm(other, pcm)).length, 0, 'another mantra was counted');
  const { execFileSync } = await import('child_process'), os = await import('os'); let java = 1; try { execFileSync('javac', ['-version'], { stdio: 'ignore' }); } catch (e) { java = 0; } if (!java) return;
  const d = fs.mkdtempSync(os.tmpdir() + '/ear'); execFileSync('javac', ['-encoding', 'UTF-8', '-d', d, 'android/app/src/main/java/app/mala/Ear.java', 'test/ear/EarRun.java']); const L = b => String.fromCharCode(...[...b].map(c => 65 + c));
  const j = execFileSync('java', ['-cp', d, 'app.mala.EarRun', 'web/ear/ear.bin', RAW, ...said.map(([s, o]) => L(s) + '/' + L(o))]).toString().split('\n')[0].split(' ').map(Number); assert.deepEqual(j, a); fs.rmSync(d, { recursive: true });
});
