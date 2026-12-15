// 1.15 (15 dic 2026) · Prueba de rendimiento fija. Usuario veterano de 3 años (1100 entrenos, 300 pesajes, 900 días de
// diario y 300 ayunos, como herramientas/rendimiento/vet.js del repo privado) y se mide lo que más pesa: guardar, leer los
// datos, estimar pesos y abrir cada pestaña. Solo en memoria: no toca ningún dato de nadie.
// Los límites son la base del 15 dic multiplicada por 3 (jsdom es más lento que el teléfono, pero es estable para comparar):
// si un cambio vuelve a hacer lento algo de esto, la prueba falla y la batería no deja subir.
// Uso: node tests/rendimiento.mjs        BASE=1 → solo imprime los números (para fijar una base nueva)
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
  w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300);
w.eval(`window.confetti=()=>{}; window.isPremium=()=>true; S.settings.onboarded=true; S.settings.checkin=false;
  S.profile=Object.assign(S.profile||{},{name:'E',age:35,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]});
  S.settings.equip=['maq','pol','bar','man','ban','smi','ez'];
  const prog=generateProgram({goal:'musculo',days:3,minutes:60,level:LEVELS[1]||1,priorities:[],equip:S.settings.equip});
  prog.forEach(d=>S.routines.push(newRoutine({name:d.name,items:d.items,pandaria:true,goal:'musculo',source:'pandaria'})));
  (()=>{ const r=S.routines[0]; const now=Date.now(); const n=nut(); n.diario=n.diario||{}; n.fast.history=n.fast.history||[];
    for (let i=0;i<1100;i++){ const end=now-(i+1)*Math.round(DAY*0.95)-3600e3;
      S.sessions.push({id:'v'+i,routineId:r.id,routineName:r.name,start:end-3600e3,end,intensity:6+(i%4),
        items:r.items.slice(0,6).map(it=>({exId:it.exId,uid:it.uid,sets:(it.sets||[{}]).map(x=>({t:x.t||'n',kg:20+(i%10),reps:10,done:true}))}))}); }
    S.sessions.sort((x,y)=>x.start-y.start);
    for (let i=0;i<300;i++) S.measures.push({id:'vm'+i,date:now-(i+1)*3.5*DAY,peso:80+(i%7)*0.2});
    S.measures.sort((x,y)=>x.date-y.date);
    for (let i=1;i<=900;i++){ const k=diaMenos(i); n.diario[k]=[{id:'vd'+i,fid:'01077',n:'Leche',gr:250,m:'desayuno',k:150,p:8,c:12,g:8,t:now-i*DAY},{id:'ve'+i,fid:'05062',n:'Pollo',gr:180,m:'almuerzo',k:300,p:55,c:0,g:7,t:now-i*DAY}]; }
    for (let i=0;i<300;i++){ const e=now-(i+1)*3*DAY; n.fast.history.push({start:e-16*3600e3,end:e,goalH:16,ok:true}); }
    n.fast.history.sort((x,y)=>x.start-y.start); save(true); render(); })();`);
await espera(200);
const med = code => JSON.parse(w.eval(`(()=>{ const t=[]; for (let i=0;i<7;i++){ const a=performance.now(); ${code}; t.push(performance.now()-a); } t.sort((x,y)=>x-y); return JSON.stringify(t[3]); })()`));
const R = {};
R.kb = +w.eval(`Math.round(datosJSON().length/1024)`);
R.guardar = med(`save(true)`);
R.datosJSON = med(`datosJSON()`);
R.estimar = med(`S.routines[0].items.forEach(it=>estimateKg(it.exId))`);
for (const k of ['nutricion', 'historial', 'rutinas', 'ajustes']) R['tab_' + k] = med(`A.tab('${k}')`);
// base del 15 dic 2026 (ms, mediana de 7, jsdom en la máquina de Claude); límite = base × 3, y nunca menos de base + 25 ms
// (las máquinas de GitHub varían)
const BASE = {guardar: 8.3, datosJSON: 7.5, estimar: 0.7, tab_nutricion: 6.3, tab_historial: 5.3, tab_rutinas: 5.2, tab_ajustes: 27.4};
const out = Object.entries(R).map(([k, v]) => `${k} ${typeof v === 'number' ? Math.round(v * 10) / 10 : v}`).join(' · ');
console.log(out);
if (process.env.BASE) process.exit(0);
let mal = 0;
for (const [k, b] of Object.entries(BASE)) { const lim = Math.max(b * 3, b + 25); if (R[k] > lim) { mal++; console.log(`✗ ${k}: ${Math.round(R[k])} ms (base ${b} ms, límite ${Math.round(lim)} ms)`); } }
if (R.kb > 2500) { mal++; console.log(`✗ datos del veterano: ${R.kb} KB (límite 2500; base 1219)`); }
if (errs.length) { mal++; console.log('✗ errores: ' + errs.slice(0, 3).join(' | ')); }
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(mal ? 1 : 0);
