// Auditoría nocturna 1.13 · referencias del código que deben existir: pantallas (openLayer), iconos (I y icon:) y ejercicios citados por id
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const W0 = new URL('../../www/', import.meta.url).pathname; const L = {lay: new Set(), ico: new Set(), ex: new Set()};
for (const f of ['index.html', 'native.js', 'premium.js', 'watch.js', 'glass.js']){ const s = fs.readFileSync(W0 + f, 'utf8');
  for (const m of s.matchAll(/openLayer\('([A-Za-z0-9_]+)'/g)) L.lay.add(m[1]); for (const m of s.matchAll(/\bI\('([A-Za-z0-9_]+)'/g)) L.ico.add(m[1]);
  for (const m of s.matchAll(/icon:'([A-Za-z0-9_]+)'/g)) L.ico.add(m[1]); for (const m of s.matchAll(/\bic:'([a-z][A-Za-z0-9_]+)'/g)) L.ico.add(m[1]);
  for (const m of s.matchAll(/(?:getEx|buildItem)\('([a-z0-9_]+)'/g)) L.ex.add(m[1]); }
L.lay = [...L.lay]; L.ico = [...L.ico]; L.ex = [...L.ex];
const espera = ms => new Promise(r => setTimeout(r, ms));
const plug = n => new Proxy({}, {get: (t, m) => m === 'then' ? undefined : m === 'addListener' ? (() => Promise.resolve({remove(){}})) : (() => Promise.resolve({}))});
const D = new URL('../../www/', import.meta.url).pathname; const html = fs.readFileSync(D + 'index.html', 'utf8');
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){
  w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {};
  w.Capacitor = {isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: new Proxy({}, {get: (t, n) => plug(n)}), registerPlugin: n => plug(n)}; }});
const w = dom.window; await espera(400);
for (const f of ['premium.js', 'native.js', 'watch.js', 'glass.js']) try{ w.eval(fs.readFileSync(D + f, 'utf8')); }catch(e){}
await espera(300);
const sinPant = L.lay.filter(k => w.eval(`typeof SCREENS[${JSON.stringify(k)}]!=='function'`));
const sinIco = L.ico.filter(k => { const h = w.eval(`(()=>{ try{ return String(I(${JSON.stringify(k)},20)); }catch(e){ return ''; } })()`); return !/<(svg|path|circle|rect|polyline|line)/.test(h) || /<svg[^>]*>\s*<\/svg>/.test(h); });
const sinEx = L.ex.filter(k => w.eval(`!EX[${JSON.stringify(k)}]`));
console.log(`${L.lay.length} pantallas, ${L.ico.length} iconos y ${L.ex.length} ejercicios citados`);
console.log('pantallas que no existen:', sinPant.join(', ') || 'ninguna');
console.log('iconos vacíos o que no existen:', sinIco.join(', ') || 'ninguno');
console.log('ejercicios que no existen:', sinEx.join(', ') || 'ninguno');
process.exit(0);
