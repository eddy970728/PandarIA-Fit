// Auditoría nocturna 1.13 · Calorías de un entreno: las que muestra la app (regla gasto.sesion, Compendio 2024) frente a las que se guardan en Salud
// como «energía activa» (guardarEnSalud en native.js). 80 kg, 1 hora, esfuerzo marcado de 3 a 10.
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const leer = f => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
const html = leer('www/index.html'), nat = leer('www/native.js'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){
  w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}});
  Object.defineProperty(w, 'crypto', {value: globalThis.crypto}); w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; }});
const w = dom.window; await espera(300);
const guardados = [];
const Health = {isAvailable: async () => ({available: true}), requestAuthorization: async () => ({}), queryAggregated: async () => ({samples: []}), readSamples: async () => ({samples: []}),
  saveSample: async o => { guardados.push(o); return {}; }};
const plug = new Proxy({}, {get: (t, k) => k === 'then' ? undefined : (...a) => Promise.resolve(k === 'addListener' ? {remove(){}} : {})});
w.Capacitor = {isNativePlatform: () => true, getPlatform: () => 'android', Plugins: new Proxy({}, {get: (t, k) => k === 'Health' ? Health : plug}), registerPlugin: k => k === 'Health' ? Health : plug};
w.eval(nat); await espera(300);
w.eval(`window.isPremium=()=>true; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'A',age:35,height:178,weight:80,sex:'h',fitness:'activo'}); S.measures=[{id:'m',date:Date.now()-86400000,peso:80}];
  S.settings.hc={on:true,perm13:true,writeWorkouts:true}; save();`);
const filas = [];
for (const it of [3, 5, 6, 7, 8, 10]){
  guardados.length = 0; const t1 = Date.now() - 60000, t0 = t1 - 3600000;
  const app = w.eval(`gastoSesion({start:${t0},end:${t1},intensity:${it},items:[]})`);
  w.eval(`PF_guardarEnSalud({id:'s${it}',start:${t0},end:${t1},intensity:${it},routineName:'Empuje A',items:[]})`); await espera(50);
  const g = guardados[0]; filas.push(`esfuerzo ${String(it).padStart(2)}: la app muestra ${app} kcal · a Salud van ${g ? g.value + ' kcal de ' + g.dataType : 'nada'}${g && app ? ' (+' + Math.round((g.value / app - 1) * 100) + ' %)' : ''}`);
}
console.log(filas.join('\n'));
// 6 horas olvidadas
guardados.length = 0; const t1 = Date.now() - 60000, t0 = t1 - 6 * 3600000;
console.log(`entreno olvidado 6 h, esfuerzo 6: la app muestra ${w.eval(`gastoSesion({start:${t0},end:${t1},intensity:6,items:[]})`)} · a Salud van ${(w.eval(`PF_guardarEnSalud({id:'x',start:${t0},end:${t1},intensity:6,routineName:'X',items:[]})`), await espera(50), guardados[0] && guardados[0].value)} kcal`);
process.exit(0);
