import test from 'node:test'; import assert from 'node:assert/strict'; import { state } from '../scripts/voice/list.mjs';
test('recorded voice: whole languages only, no clip for a sentence that is gone, both formats', () => {
  const s = state(); for (const l in s) { assert.deepEqual([s[l].stale, s[l].unpaired, s[l].other], [[], [], []], l); if (s[l].have) assert.equal(s[l].missing.length, 0, l + ': two voices would take turns; ' + s[l].missing.length + ' sentences are missing'); }
});
import fs from 'fs'; import { said } from '../scripts/voice/list.mjs';
test('recorded mantras: every clip belongs to a mantra of the data, in both formats', () => {
  const d = 'web/voice/m', F = fs.existsSync(d) ? fs.readdirSync(d) : [], n = [...new Set(F.map(f => f.replace(/\..*/, '')))];
  assert.deepEqual(n.filter(x => !said[x]), [], 'no such mantra'); assert.deepEqual(n.filter(x => !F.includes(x + '.ogg') || !F.includes(x + '.m4a')), [], 'one format is missing'); assert.equal(F.length, 2 * n.length);
});
