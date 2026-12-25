// Ray-marches every bead material once, at build time, into small sprite strips.
// The phone then only draws images: no shaders, no 3D library, works on 2014 hardware.
// Frames 0..FRAMES-1: rotation around the thread. usage: node scripts/bake-beads.mjs [ids...]
import { createRequire } from 'module';
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { execSync } from 'child_process';
import M from './materials.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); }
catch { ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright')); }
const SIZE = 192, FRAMES = 8, ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(M);
const frag = fs.readFileSync(path.join(root, 'scripts/bead.glsl'), 'utf8');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
fs.mkdirSync(path.join(root, 'web/beads'), { recursive: true });
const out = {};
await Promise.all([0, 1, 2, 3].map(async w => {
  const p = await b.newPage(); await p.setContent('<canvas id=c></canvas>');
  p.on('console', m => /GL Driver/.test(m.text()) || console.log(m.text()));
  for (const id of ids.filter((_, i) => i % 4 === w)) {
    const url = await p.evaluate(({ frag, m, SIZE, FRAMES, id }) => {
      const c = document.createElement('canvas'); c.width = c.height = SIZE;
      const g = c.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true });
      const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.log(g.getShaderInfoLog(o)); return o; };
      const pr = g.createProgram(); g.attachShader(pr, sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); g.attachShader(pr, sh(g.FRAGMENT_SHADER, frag)); g.linkProgram(pr); g.useProgram(pr);
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
      g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(pr, 'a'), 2, g.FLOAT, false, 0, 0);
      const U = n => g.getUniformLocation(pr, n), hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
      const strip = document.createElement('canvas'); strip.width = SIZE * FRAMES; strip.height = SIZE; const x = strip.getContext('2d');
      const nava = [['#d02a3c','#a51527'],['#f5f0e4','#e4dccb'],['#e2492f','#c4301f'],['#2c9a58','#157040'],['#f0c22e','#cf9a12'],['#eef4fa','#d8e4ee']];
      for (let f = 0; f < FRAMES; f++) {
        g.viewport(0, 0, SIZE, SIZE); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
        g.uniform1f(U('uRot'), f / FRAMES * Math.PI * 2); g.uniform1f(U('uSeed'), .37); g.uniform1i(U('uShape'), m.shape); g.uniform1i(U('uSurf'), m.surf);
        const a = id === 'navaratna' ? nava[f % 6][0] : m.a, bb = id === 'navaratna' ? nava[f % 6][1] : m.b;
        g.uniform3fv(U('uA'), hex(a)); g.uniform3fv(U('uB'), hex(bb)); g.uniform3fv(U('uC'), hex(m.c)); g.uniform1f(U('uGloss'), m.gloss); g.uniform1f(U('uVein'), m.vein); g.uniform1f(U('uAlpha'), m.alpha); g.uniform1f(U('uGrain'), m.grain); g.uniform2f(U('uRes'), SIZE, SIZE);
        g.drawArrays(g.TRIANGLES, 0, 3); x.drawImage(c, f * SIZE, 0);
      }
      return strip.toDataURL('image/webp', .78);
    }, { frag, m: M[id], SIZE, FRAMES, id });
    const buf = Buffer.from(url.split(',')[1], 'base64'); fs.writeFileSync(path.join(root, 'web/beads', id + '.webp'), buf); out[id] = buf.length;
  }
}));
await b.close(); console.log(Object.values(out).reduce((a, b) => a + b, 0), 'bytes', JSON.stringify(out));
