// Auditoría nocturna 1.13 · memoria al repetir acciones que guardan datos (entrenos completos, diario, agua) muchas veces sin cerrar la app
// node --expose-gc tests/auditoria/memoria-acciones.mjs   (ACC=entreno|diario|agua|todo, N=150)
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const ACC = process.env.ACC || 'entreno', N = +process.env.N || 150;
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
  w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; w.speechSynthesis = {speak(){}, cancel(){}, getVoices: () => []}; }});
const w = dom.window; await espera(300);
w.eval(`window.isPremium=()=>true; window.confetti=()=>{}; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'A',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]});
  S.routines=[newRoutine({name:'R',pandaria:true,items:['press_banca','sentadilla','remo_barra','press_militar'].map(id=>buildItem(id,'musculo',3))})]; save(); MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); render();`);
const mb = () => { global.gc && global.gc(); return Math.round(process.memoryUsage().heapUsed / 1048576); };
const serie = [];
for (let i = 0; i <= N; i++){
  if (ACC === 'entreno' || ACC === 'todo'){
    w.eval(`_startWorkout(S.routines[0].id); S.active.items.forEach(it=>it.sets.forEach(s=>{ s.kg=(s.kg??40)+0.5; s.reps=s.reps??8; s.done=true; })); S.active.start=Date.now()-3000e3; finishWorkout('save'); MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); render();`);
  }
  if (ACC === 'diario' || ACC === 'todo'){
    w.eval(`const f=Object.values(ALIM)[${i}%600]; const k=dayKey(); nd().diario[k]=(nd().diario[k]||[]).concat([Object.assign(alimMac(f,120),{id:uid(),fid:f.id,n:f.n,gr:120,m:'almuerzo',t:Date.now()})]); save(); A.tab('nutricion'); render();`);
  }
  if (ACC === 'agua' || ACC === 'todo'){ w.eval(`A.water(250); render();`); }
  if (i % 10 === 0) await espera(5);
  if (i % 25 === 0){ await espera(30); serie.push([i, mb(), w.eval('S.sessions.length'), Math.round(w.eval('datosJSON().length') / 1024), w.document.getElementsByTagName('*').length]); }
}
console.log(`acción: ${ACC} · pasos · heap MB · entrenos · datos KB · elementos`); serie.forEach(x => console.log(x.join(' · ')));
process.exit(0);
