// Auditoría nocturna 1.13 · Modo viaje: para cada ejercicio de la app y cada material de viaje, ¿el cambio usa solo ese material?
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
  w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
const w = dom.window; await espera(300);
w.eval(`window.isPremium=()=>true; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'A',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]}); save();`);
const r = JSON.parse(w.eval(`(()=>{ const out={}, malos={}, cambios={}, musc={};
  for (const k in VIAJE_EQ){ const eq=VIAJE_EQ[k]; out[k]={total:0,yaSirve:0,cambiado:0,sinCambio:0,otroMusculo:0,tiempoPorReps:0}; malos[k]=[];
    for (const id in EX){ const e=EX[id]; if (e.cardio||e.kind==='cardio'||e.pat==='cardio') continue; out[k].total++;
      if (hasEquip(e,eq)){ out[k].yaSirve++; continue; }
      const n=travelSwap(id,eq,[]); const o=getEx(n);
      if (n===id || !hasEquip(o,eq)){ out[k].sinCambio++; malos[k].push(e.n+' ('+(e.prim||[]).join('/')+')'); continue; }
      out[k].cambiado++; if (o.prim[0]!==e.prim[0]) out[k].otroMusculo++; if (e.mode!=='t'&&o.mode==='t') out[k].tiempoPorReps++;
      if (k==='pc' && ['press_banca','sentadilla','peso_muerto','dominadas','remo_barra','press_militar','curl_barra','jalon_pecho','prensa','hip_thrust'].includes(id)) cambios[e.n]=o.n; } }
  return JSON.stringify({out, malos:Object.fromEntries(Object.entries(malos).map(([k,v])=>[k,[v.length,v.slice(0,12)]])), cambios}); })()`));
console.log('Por material (ejercicios de fuerza y movilidad, sin cardio):'); for (const [k, v] of Object.entries(r.out)) console.log(' ', k, JSON.stringify(v));
console.log('Sin cambio posible (el ejercicio se queda aunque pida otro material):'); for (const [k, [n, L]] of Object.entries(r.malos)) console.log(' ', k, n, n ? '→ ' + L.join(', ') : '');
console.log('Ejemplos con solo peso corporal:'); for (const [a, b] of Object.entries(r.cambios)) console.log('  ', a, '→', b);
process.exit(0);
