// Auditoría nocturna 1.13 · datos raros guardados (de versiones viejas, copias editadas a mano o cortes al guardar):
// ejercicios que ya no existen, series vacías, números como texto, fechas imposibles… ¿se rompe alguna pestaña?
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const CASOS = {
  'ejercicio que ya no existe': `S.sessions.push({id:'x1',routineId:'r?',routineName:'Vieja',start:Date.now()-2*DAY-3600000,end:Date.now()-2*DAY,items:[{exId:'no_existe_123',sets:[{t:'n',kg:50,reps:8,done:true}]}]}); S.routines.push({id:'r?',name:'Vieja',items:[{exId:'no_existe_123',uid:'u1',sets:[{t:'n',kg:50,reps:8}]}]});`,
  'series vacías y nulos': `S.sessions.push({id:'x2',routineId:null,routineName:null,start:Date.now()-DAY-3600000,end:Date.now()-DAY,items:[{exId:'press_banca',sets:[]},{exId:'sentadilla',sets:[{t:'n',kg:null,reps:null,done:true}]}]});`,
  'números como texto': `S.sessions.push({id:'x3',routineId:'r1',routineName:'T',start:String(Date.now()-3*DAY-3600000),end:String(Date.now()-3*DAY),items:[{exId:'press_banca',sets:[{t:'n',kg:'60',reps:'8',done:true}]}]}); S.measures.push({id:'mm',date:String(Date.now()-DAY),peso:'80,5',cintura:'85'});`,
  'fechas imposibles': `S.sessions.push({id:'x4',routineId:'r1',routineName:'Futuro',start:Date.now()+30*DAY,end:Date.now()+30*DAY+3600000,items:[{exId:'press_banca',sets:[{t:'n',kg:60,reps:8,done:true}]}]}); S.sessions.push({id:'x5',routineId:'r1',routineName:'Cero',start:0,end:0,items:[]}); S.measures.push({id:'m0',date:NaN,peso:80});`,
  'sin nutrición ni ajustes de agua': `delete S.nutri; S.settings.uAgua=undefined;`,
  'perfil incompleto': `S.profile={name:'',age:'treinta',height:0,weight:null,sex:'?'};`,
  'objetivo y nivel desconocidos': `S.settings.level='experto'; S.nutri=S.nutri||{}; S.nutri.goal='volar';`,
  'muchísimas series': `S.sessions.push({id:'x6',routineId:'r1',routineName:'Larga',start:Date.now()-5*DAY-7200000,end:Date.now()-5*DAY,items:[{exId:'press_banca',sets:Array.from({length:300},()=>({t:'n',kg:40,reps:10,done:true}))}]});`,
};
const TABS = ['rutinas', 'nutricion', 'ayuno', 'mipandaria', 'historial', 'explorar', 'ajustes'];
for (const [nom, js] of Object.entries(CASOS)){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message).slice(0, 140)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; }});
  const w = dom.window; await espera(250);
  const mal = [];
  try{
    w.eval(`window.isPremium=()=>true; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'Ana',age:30,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}); S.routines.push(newRoutine({name:'T',items:[buildItem('press_banca','musculo',1)],pandaria:true,goal:'musculo'})); S.routines[0].id='r1';`);
    w.eval(js); w.eval(`save(true)`);
    // recargar desde lo guardado, como al abrir la app
    const raw = w.localStorage.getItem(w.eval('KEY'));
    const d2 = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(x){ x.__pfSinSalida = true; x.localStorage.setItem(w.eval('KEY'), raw); x.HTMLCanvasElement.prototype.getContext = () => null; x.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); x.scrollTo = () => {}; x.Element.prototype.scrollIntoView = () => {}; }});
    const x = d2.window; await espera(300); x.eval(`window.isPremium=()=>true`);
    for (const t of TABS){ const n0 = errs.length; try{ x.eval(`A.tab('${t}')`); await espera(30); const txt = x.document.getElementById('view').textContent; if (/\bNaN\b|undefined|Invalid Date/.test(txt)) mal.push(`${t}: ${txt.match(/.{0,40}(NaN|undefined|Invalid Date).{0,30}/)[0]}`); if (txt.trim().length < 30) mal.push(`${t}: vacía`); }catch(e){ mal.push(`${t}: excepción ${e.message.slice(0, 80)}`); } if (errs.length > n0) mal.push(`${t}: error ${errs[errs.length - 1]}`); }
    for (const a of [`openLayer('session',{id:S.sessions[S.sessions.length-1].id})`, `A.openReport&&A.openReport()`, `openLayer('profile',{})`, `A.exportCSV&&buildCSV()`]){ const n0 = errs.length; try{ x.eval(a); await espera(30); const L = x.document.querySelector('#layers .layer:last-child'); const txt = L ? L.textContent : ''; if (/\bNaN\b|undefined|Invalid Date/.test(txt)) mal.push(`${a.slice(0, 30)}: ${txt.match(/.{0,40}(NaN|undefined|Invalid Date).{0,30}/)[0]}`); }catch(e){ mal.push(`${a.slice(0, 30)}: excepción ${e.message.slice(0, 80)}`); } if (errs.length > n0) mal.push(`${a.slice(0, 30)}: error ${errs[errs.length - 1]}`); }
  }catch(e){ mal.push('preparación: ' + e.message.slice(0, 100)); }
  console.log(`${nom}: ${mal.length ? mal.length + ' problemas' : 'bien'}`); [...new Set(mal)].slice(0, 6).forEach(m => console.log('   - ' + m));
}
process.exit(0);
