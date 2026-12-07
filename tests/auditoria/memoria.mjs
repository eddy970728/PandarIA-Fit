// Auditoría nocturna 1.13 · ¿crece la memoria al usar la app mucho rato sin cerrarla? (cambiar de pestaña y abrir/cerrar pantallas miles de veces)
// node --expose-gc tests/auditoria/memoria.mjs
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
  w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
const w = dom.window; await espera(300);
w.eval(`window.isPremium=()=>true; window.confetti=()=>{}; S.settings.onboarded=true; A.setLang('${process.env.L || 'en'}'); S.profile=Object.assign(S.profile||{},{name:'A',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]});
  S.routines=[newRoutine({name:'R',pandaria:true,items:[buildItem('press_banca','musculo',3),buildItem('sentadilla','musculo',3)]})]; save(); MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); render();`);
const mb = () => { global.gc && global.gc(); w.gc && w.gc(); return Math.round(process.memoryUsage().heapUsed / 1048576); };
const pasos = [`A.tab('rutinas')`, `A.tab('historial')`, `A.tab('nutricion')`, `A.tab('mipandaria')`, `A.tab('ajustes')`, `A.ajGrupo('pantalla')`, `closeLayer()`, `openLayer('alimBuscar',{q:'pollo',tab:'todo',cat:''})`, `closeLayer()`,
  `A.openLib && A.openLib()`, `LAYERS.length=0; renderLayers()`, `nut().water[dayKey()]=(nut().water[dayKey()]||0)+250; save(); render()`];
const serie = [];
for (let i = 0; i <= +(process.env.N || 1200); i++){
  try{ w.eval(pasos[i % pasos.length] + '; render();'); }catch(e){}
  if (i % 10 === 0) await espera(0);
  if (i % 200 === 0){ await espera(50); serie.push([i, mb(), w.document.getElementsByTagName('*').length, w.eval('Object.keys(CB).length')]); }
}
console.log('pasos · heap MB · nodos en la página · acciones guardadas');
serie.forEach(x => console.log(x.join(' · ')));
process.exit(0);
