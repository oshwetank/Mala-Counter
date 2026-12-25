// Five real taps while the phone is stuck must be five beads; a bouncing contact must be one. Needs Playwright and "npm run serve -- 8099" running.
import { createRequire } from 'module'; import { execSync } from 'child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); const b = await chromium.launch(), x = await b.newContext({ hasTouch: true, viewport: { width: 360, height: 720 }, serviceWorkers: 'block' }), p = await x.newPage();
await p.goto('http://localhost:8099/'); await p.click('text=हिन्दी'); await p.click('[data-a="deity:shiva"]'); await p.waitForTimeout(500);
const c = await x.newCDPSession(p), n = () => p.evaluate(() => { for (const k in localStorage) if (k.startsWith('m.p.')) return JSON.parse(localStorage[k]).c; return 0; });
const tap = () => { const a = c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 180, y: 250 }] }), z = c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); return Promise.all([a, z]); };
p.evaluate(() => { setTimeout(() => { const t = Date.now(); while (Date.now() - t < 1500); }, 50); }); await new Promise(r => setTimeout(r, 200));
const all = []; for (let i = 0; i < 5; i++) { all.push(tap()); await new Promise(r => setTimeout(r, 200)); } await Promise.all(all); await p.waitForTimeout(400);
console.log('5 taps 200 ms apart during a 1.5 s stall ->', await n());
await p.evaluate(() => { MalaKey(1); MalaKey(1); MalaKey(1); }); console.log('+3 queued keys ->', await n());
await p.waitForTimeout(300); await tap(); await tap(); const last = await n(); console.log('+ a bouncing double contact ->', last); await b.close(); if (last !== 9) { console.error('expected 9'); process.exit(1); }
