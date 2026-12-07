// Auditoría nocturna 1.13 · accesibilidad: elementos que se tocan (data-a) pero no son botones ni enlaces ni tienen role="button"
// (VoiceOver y TalkBack los leen como texto, no como algo que se puede tocar)
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
  w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
const w = dom.window; await espera(300);
w.eval(`window.isPremium=()=>true; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'A',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]});
  S.routines=[newRoutine({name:'A',pandaria:true,items:[buildItem('press_banca','musculo',3),buildItem('sentadilla','musculo',3)]})];
  S.sessions=[{id:'s1',routineId:S.routines[0].id,routineName:'A',start:Date.now()-2*DAY,end:Date.now()-2*DAY+3600e3,intensity:6,items:[{exId:'press_banca',sets:[{kg:60,reps:8,done:true}]}],prs:[]}];
  S.plan={days:[1,3,5],order:[S.routines[0].id]}; save();`);
const pant = [['Rutinas', `A.tab('rutinas')`], ['Historial', `A.tab('historial')`], ['Nutrición', `A.tab('nutricion')`], ['Mi PandarIA', `A.tab('mipandaria')`], ['Ajustes', `A.tab('ajustes')`],
  ['Entreno', `_startWorkout(S.routines[0].id)`], ['Explorar', `A.openExplorar()`], ['Biblioteca', `A.openLib&&A.openLib()`]];
const tot = {};
for (const [nom, js] of pant){
  w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); S.active=null; ${js}; render();`); await espera(80);
  const root = w.document.querySelector('#layers .layer:last-child') || w.document.getElementById('view');
  const els = [...root.querySelectorAll('[data-a]')].filter(e => !/^(BUTTON|A|INPUT|SELECT|TEXTAREA|LABEL)$/.test(e.tagName) && !e.getAttribute('role') && e.textContent.trim());
  const ej = [...new Set(els.map(e => e.dataset.a))];
  tot[nom] = els.length; console.log(`${nom}: ${els.length} elementos tocables sin rol de botón · acciones: ${ej.slice(0, 10).join(', ')}`);
}
process.exit(0);
