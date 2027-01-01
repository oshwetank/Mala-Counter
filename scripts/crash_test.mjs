// Nothing counted may be lost: the browser is killed in mid-count, beads arrive while the editor is open, and more. Needs Playwright and "npm run serve -- 8099" running.
import { createRequire } from 'module'; import { execSync, spawnSync } from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'), D = fs.mkdtempSync(path.join(os.tmpdir(), 'mala-crash-')); let bad = 0;
const is = (name, got, want) => { const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', name, '->', got, ok ? '' : 'wanted ' + want); };
const total = p => p.evaluate(() => { for (const k in localStorage) if (k.startsWith('m.p.')) return JSON.parse(localStorage[k]).c; return 'none'; }), wait = ms => new Promise(r => setTimeout(r, ms));
const first = async p => { await p.goto('http://localhost:8099/'); for (const a of ['lang:hi', 'trad:hindu', 'sect:all', 'deity:shiva', 'tskip']) { await p.click(`[data-a="${a}"]`); await p.waitForTimeout(660); } await wait(400); }, id = p => p.evaluate(() => JSON.parse(localStorage['m.s']).cur);
const O = { hasTouch: true, viewport: { width: 360, height: 720 }, serviceWorkers: 'block' };
async function killed() {
  const open = () => chromium.launchPersistentContext(D, O); let x = await open(), p = x.pages()[0]; await first(p); await wait(6000);
  for (let i = 0; i < 20; i++) { await p.evaluate(() => { MalaKey(1); }); await wait(150); } await wait(300); spawnSync('pkill', ['-9', '-f', D]); await wait(1500);
  x = await open(); p = x.pages()[0]; await p.goto('http://localhost:8099/'); await wait(600); is('20 beads, then the browser is killed', await total(p), 20); is('and the first screen shows them', /20 \/ 108/.test(await p.innerHTML('#view')), true); await x.close();
}
async function rest() {
  const b = await chromium.launch(), page = async () => { const p = await (await b.newContext(O)).newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => { bad++; console.log('BAD  page error', e.message); }); await first(p); return p; };
  await Promise.all([async () => {
    const p = await page(), me = await id(p); await p.evaluate(() => { MalaKey(1); }); await wait(3500); await p.click('#close'); await p.click('.pen'); await wait(300); if (!await p.isVisible('#nm')) await p.click('[data-a="extra"]'); await p.fill('#nm', 'abc');
    await p.evaluate(me => { const t = Date.now(), j = []; for (let i = 1; i <= 20; i++) j.push((t + i) + ':+'); MalaJournal(me, j.join()); }, me);
    is('typed name survives an unlock', await p.inputValue('#nm'), 'abc'); await p.click('[data-a=save]'); await wait(200); is('beads counted behind the open editor', await total(p), 21); is('position too', JSON.parse(await p.evaluate(me => localStorage['m.p.' + me], me)).p, 21);
  }, async () => {
    const p = await page(), me = await id(p); await p.evaluate(me => { MalaKey(1); MalaJournal(me, (Date.now() + 5) + ':-'); }, me); is('a locked undo is on disk', await p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('m.l.')).map(k => localStorage[k])), ['{}']);
  }, async () => {
    const p = await page(); await p.click('#amb'); await p.reload(); await wait(500); is('after a restart the sound icon is off', await p.evaluate(() => JSON.parse(localStorage['m.s']).amb), '');
  }, async () => {
    const p = await page(); await p.evaluate(() => { MalaKey(1); location.hash = 'journey'; }); await wait(300); await p.click('[data-a^="addr:"]'); is('a mala added by hand', await total(p), 109); await p.click('[data-a=unadd]'); is('and taken back', await total(p), 1);
  }, async () => {
    const p = await page(), t = await p.evaluate(() => { MalaKey(1); localStorage['m.i.old'] = 'data:image/png;base64,AA=='; const o = { app: 'mala', v: 1 }; for (const k in localStorage) if (k.startsWith('m.') && k !== 'm.i.old') o[k.slice(2)] = localStorage[k]; return JSON.stringify(o); });
    await p.evaluate(() => { MalaKey(1); location.hash = 'set'; }); await wait(300); await p.setInputFiles('#file', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(t) }); await wait(300); await p.click('[data-a=dyes]'); await wait(300); is('restored backup', await total(p), 1);
    await p.reload(); await wait(500); is('restored backup after a restart', await total(p), 1); is('unused pictures are cleared', await p.evaluate(() => localStorage['m.i.old'] || ''), '');
  }, async () => {                                                   // two people: what the first one counted while locked must reach the first one
    const p = await page(), me = await id(p), c = k => p.evaluate(k => { for (const x in localStorage) if (x.endsWith('p.' + k)) return JSON.parse(localStorage[x]).c; return 'none'; }, k); await p.evaluate(() => { MalaKey(1); }); await wait(500); await p.click('#close');
    for (const a of ['go:people', 'pnew', 'psave', 'lang:hi', 'trad:sikh', 'deity:waheguru']) { await p.click(`[data-a="${a}"]`); await p.waitForTimeout(660); } await wait(300); const two = await p.evaluate(() => { const u = JSON.parse(localStorage['m.u']); return JSON.parse(localStorage['m.u' + u.cur + '.s']).cur; });
    await p.evaluate(me => { MalaKey(1); const t = Date.now(); MalaJournal(me, [t + 1, t + 2, t + 3].map(x => x + ':+').join()); MalaKey(1); }, me); is('locked beads of the other person', [await c(me), await c(two)], [4, 2]);
    await p.reload(); await wait(500); is('after a restart nothing has moved', [await c(me), await c(two)], [4, 2]);
  }, async () => {                                                   // several gods: the first page offers the next one, but never while the phone is locked
    const p = await page(), me = await id(p), cur = () => p.evaluate(() => JSON.parse(localStorage['m.s']).cur), T = new Date().getDay();
    await p.evaluate(([me, T]) => { const q = JSON.parse(localStorage['m.p.' + me]); [['zz1', 1 << (T + 1) % 7], ['zz2', 1 << T]].forEach(([i, wd]) => { localStorage['m.p.' + i] = JSON.stringify({ ...q, id: i, d: ['rama'], wd, n: 27 }); }); localStorage.mseq = +localStorage.mseq + 9e6; }, [me, T]);
    await p.reload(); await wait(500); await p.click('#close'); await wait(300); is('the mala in hand stays', await cur(), me); await p.evaluate(me => { const t = Date.now(); MalaJournal(me, Array.from({ length: 108 }, (_, i) => t + i + ':+').join()); }, me); is('locked beads finish it and nothing is switched', await cur(), me);
    await p.click('.altar .go'); await wait(200); await p.click('#close'); await wait(300); is('home then offers the one that is due today', await cur(), 'zz2'); is('and the day off is not offered', await p.locator('.li.off').count(), 1);
  }].map(f => f())); await b.close();
}
await Promise.all([killed(), rest()]); fs.rmSync(D, { recursive: true, force: true }); process.exit(bad ? 1 : 0);
