// The web app as a private claude.ai page with few files: node scripts/dev/artifact-page.mjs <folder>, after `npm run build`.
// Such a page allows no service worker and only a limited number of files, so beads, fonts and small pictures travel in one pack; the large pictures follow in three more while the person already uses the app.
import fs from 'fs'; import path from 'path'; const O = process.argv[2]; if (!O) throw Error('folder?'); fs.mkdirSync(O, { recursive: true });
const list = (d, sub) => fs.readdirSync('dist/' + d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (sub ? list(d + '/' + e.name, sub) : []) : [d + '/' + e.name]), b64 = f => fs.readFileSync('dist/' + f).toString('base64');
const pack = (n, L) => { fs.writeFileSync(path.join(O, n), JSON.stringify(Object.fromEntries(L.map(f => [f, b64(f)])))); console.log(n, L.length, fs.statSync(path.join(O, n)).size); };
pack('first.json', [...list('deity/s'), ...['beads', 'fonts', 'places', 'yantra', 'audio'].flatMap(d => list(d))]);
const big = list('deity'); for (let i = 0; i < 3; i++) pack('large' + (i + 1) + '.json', big.filter((_, k) => k % 3 === i));
const shim = `(function(){var U={},T={webp:'image/webp',svg:'image/svg+xml',woff2:'font/woff2',mp3:'audio/mpeg',png:'image/png',jpg:'image/jpeg'},Q=/data-bg="[^"]*"|(?:deity|beads|fonts|places|yantra|audio)\\/[\\w\\/.-]+\\.(?:webp|svg|woff2|mp3|png|jpg)/g;
function fix(s){return typeof s==='string'?s.replace(Q,function(m){return m.indexOf('data-bg')===0?m: U[m]||(m.indexOf('deity/')===0&&U[m.replace('deity/','deity/s/')])||m}):s}
function patch(P,k){var d=Object.getOwnPropertyDescriptor(P,k);if(!d||!d.set)return;Object.defineProperty(P,k,{configurable:true,enumerable:d.enumerable,get:d.get,set:function(v){d.set.call(this,fix(v))}})}
patch(Element.prototype,'innerHTML');patch(Node.prototype,'textContent');patch(HTMLImageElement.prototype,'src');
var bi=CSSStyleDeclaration.prototype;['backgroundImage','background'].forEach(function(k){patch(bi,k);var n=k==='background'?'background':'background-image',h=Object.getOwnPropertyDescriptor(bi,k);if(!h||!h.set)Object.defineProperty(bi,k,{configurable:true,get:function(){return this.getPropertyValue(n)},set:function(v){this.setProperty(n,fix(v))}})});
var A=window.Audio;window.Audio=function(s){return new A(fix(s))};
function load(n){return fetch(n).then(function(r){return r.json()}).then(function(j){for(var k in j){var b=atob(j[k]),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);U[k]=URL.createObjectURL(new Blob([a],{type:T[k.split('.').pop()]}))}})}
function run(s){return new Promise(function(ok,no){var e=document.createElement('script');e.src=s;e.onload=ok;e.onerror=no;document.body.appendChild(e)})}
load('first.json').then(function(){return run('data.js')}).then(function(){return run('app.js')}).then(function(){return load('large1.json')}).then(function(){return load('large2.json')}).then(function(){return load('large3.json')});
})();`;
let h = fs.readFileSync('dist/index.html', 'utf8'); const tags = h.match(/<script[^>]*src="(data|app)\.js"[^>]*><\/script>/g); if (!tags || tags.length !== 2) throw Error('script tags changed: ' + tags);
tags.forEach((t, i) => { h = h.replace(t, i ? '<script src="shim.js"></script>' : ''); });
h = h.replace(/<link rel="manifest"[^>]*>/, '').replace('<title>Mala Counter</title>', '<title>Mala Counter</title><meta name="claude:search" content="A japa mala, tasbih and rosary counter. Tap to move one realistic bead; shows the deity or the holy place behind the mala, goals, calendar, compass and totals, in 15 languages.">');
fs.writeFileSync(path.join(O, 'index.html'), h); fs.writeFileSync(path.join(O, 'shim.js'), shim); for (const f of ['app.js', 'data.js', 'credits.js', 'icon-192.png']) fs.copyFileSync('dist/' + f, path.join(O, f));
