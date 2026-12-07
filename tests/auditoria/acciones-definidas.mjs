// Auditoría nocturna 1.13 · cada botón (data-a) y cada campo (data-in) escrito en el código tiene su función definida
// (con los complementos cargados como en iPhone y como en Android)
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const W = new URL('../../www/', import.meta.url).pathname; const L = {a: new Set(), in: new Set()};
for (const f of ['index.html', 'native.js', 'premium.js', 'watch.js', 'glass.js']){ const s = fs.readFileSync(W + f, 'utf8'); for (const m of s.matchAll(/data-a="([A-Za-z0-9_]+)"/g)) L.a.add(m[1]); for (const m of s.matchAll(/data-in="([A-Za-z0-9_]+)"/g)) L.in.add(m[1]); }
L.a = [...L.a].sort(); L.in = [...L.in].sort();
const espera = ms => new Promise(r => setTimeout(r, ms));
const plug = n => new Proxy({}, {get: (t, m) => m === 'then' ? undefined : m === 'addListener' ? (() => Promise.resolve({remove(){}})) : (() => Promise.resolve({}))});
const res = {};
for (const plat of ['ios', 'android']){
  const D = new URL('../../www/', import.meta.url).pathname;
  const html = fs.readFileSync(D + 'index.html', 'utf8');
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){
    w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {};
    w.Capacitor = {isNativePlatform: () => true, getPlatform: () => plat, Plugins: new Proxy({}, {get: (t, n) => plug(n)}), registerPlugin: n => plug(n)}; }});
  const w = dom.window; await espera(400);
  for (const f of ['premium.js', 'native.js', 'watch.js', 'glass.js']) try{ w.eval(fs.readFileSync(D + f, 'utf8')); }catch(e){ console.log(plat, f, 'error al cargar:', e.message.slice(0, 80)); }
  await espera(300);
  res[plat] = {a: L.a.filter(k => w.eval(`typeof A[${JSON.stringify(k)}]!=='function'`)), in: L.in.filter(k => w.eval(`typeof IN[${JSON.stringify(k)}]!=='function'`))};
}
console.log(`${L.a.length} acciones y ${L.in.length} campos en el código`);
for (const p of ['ios', 'android']) console.log(p, '· acciones sin función:', res[p].a.join(', ') || 'ninguna', '· campos sin función:', res[p].in.join(', ') || 'ninguno');
process.exit(0);
