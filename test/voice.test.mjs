import test from 'node:test'; import assert from 'node:assert/strict'; import { state } from '../scripts/voice/list.mjs';
test('recorded voice: whole languages only, no clip for a sentence that is gone, both formats', () => {
  const s = state(); for (const l in s) { assert.deepEqual([s[l].stale, s[l].unpaired, s[l].other], [[], [], []], l); if (s[l].have) assert.equal(s[l].missing.length, 0, l + ': two voices would take turns; ' + s[l].missing.length + ' sentences are missing'); }
});
