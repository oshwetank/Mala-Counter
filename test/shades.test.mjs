import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
test('colours behind the mala: seventy different ones, and white words can be read on each (WCAG AA, 4.5)', () => {
  const s = fs.readFileSync('web/src/shades.ts', 'utf8'), G = /GROUND = '([^']*)'/.exec(s)[1].split(',').slice(1), H = eval(/HUES = (\[\[[^;]*\]\]);/.exec(s)[1]).flat();
  const L = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4).reduce((a, x, i) => a + x * [.2126, .7152, .0722][i], 0);
  assert.equal(new Set(G).size, 70); assert.deepEqual([...H].sort((a, b) => a - b), G.map((_, i) => i + 1));
  for (const g of G) assert.ok(1.05 / (L(g) + .05) >= 4.5, g);
});
