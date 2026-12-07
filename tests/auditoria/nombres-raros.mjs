// Auditoría nocturna 1.13 · nombres con caracteres especiales (<, >, &, comillas, emoji) en rutinas, ejercicios propios, alimentos propios
// y retos de amigos: ¿se ven tal cual o rompen la pantalla? (y ninguno debe ejecutar código)
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message).slice(0, 140)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; w.__xss = 0; }});
const w = dom.window; await espera(300);
const RAROS = 'Piernas <3 & "glúteos" <img src=x onerror="window.__xss++"> 💪';
w.eval(`window.isPremium=()=>true; window.confetti=()=>{}; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:${JSON.stringify(RAROS)},age:30,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]});
  const r=newRoutine({name:${JSON.stringify(RAROS)},items:[buildItem('press_banca','musculo',1)],pandaria:false,goal:'musculo'}); S.routines.push(r); S.plan={days:[0,1,2,3,4,5,6],order:[r.id]};
  try{ const ce={id:'c_x',n:${JSON.stringify(RAROS)},custom:true,prim:['pecho'],sec:[],eq:['man'],mode:'p',pat:'empuje'}; S.customEx=(S.customEx||[]).concat([ce]); loadExercises(S.customEx); r.items.push(buildItem('c_x','musculo',1)); }catch(e){}
  const n=nd(); n.alim.push({id:'p_x',n:${JSON.stringify(RAROS)},k:100,p:10,c:10,g:2,por:[['1 porción',100]],cat:'propio'});
  const end=Date.now()-3600e3; S.sessions.push({id:'sx',routineId:r.id,routineName:r.name,start:end-3600e3,end,intensity:7,items:r.items.map(it=>({exId:it.exId,note:${JSON.stringify(RAROS)},sets:[{t:'n',kg:40,reps:8,done:true}]})),vol:320,prs:[]});
  n.diario[dayKey()]=[{id:'d1',fid:'p_x',n:${JSON.stringify(RAROS)},gr:100,k:100,p:10,c:10,g:2,m:'almuerzo',t:Date.now()}];
  S.retos={logros:{},amigos:[{id:'rx',n:${JSON.stringify(RAROS)},t:'entrenos',m:12,d0:Date.now()-DAY,d1:Date.now()+20*DAY,rivales:[{n:${JSON.stringify(RAROS)},v:3,at:Date.now()}]}]}; save(); render();`);
const out = [];
const sitios = [['tab', 'rutinas'], ['tab', 'nutricion'], ['tab', 'historial'], ['tab', 'mipandaria'], ['tab', 'ajustes'], ['js', `openLayer('session',{id:'sx'})`], ['js', `openEditor(S.routines[0])`], ['js', `HSEG='retos'; A.tab('historial')`], ['js', `openLayer('alimBuscar',{q:'Piernas'})`], ['js', `A.openLib()`], ['js', `openLayer('profile',{})`], ['js', `_startWorkout(S.routines[0].id); MODALS.length=0; renderModals();`]];
for (const [t, v] of sitios){
  try{ w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); S.active=null;`); if (t === 'tab') w.eval(`A.tab('${v}')`); else w.eval(v); await espera(80); }catch(e){ out.push(`${v}: excepción ${e.message.slice(0, 80)}`); continue; }
  const raiz = w.document.querySelector('#layers .layer:last-child') || w.document.getElementById('view');
  const imgs = raiz.querySelectorAll('img[src="x"]').length; const txt = raiz.textContent;
  const visible = txt.includes('Piernas <3 & "glúteos"');
  out.push(`${t === 'tab' ? v : v.slice(0, 28)}: ${imgs ? 'ETIQUETA INYECTADA (' + imgs + ')' : 'sin etiquetas inyectadas'}${txt.includes('Piernas') ? (visible ? ', el nombre se ve tal cual' : ', el nombre se ve cambiado: «' + (txt.match(/Piernas.{0,40}/) || [''])[0] + '»') : ''}`);
}
await espera(200);
console.log(out.join('\n')); console.log('código ejecutado desde nombres: ' + w.__xss);
if (errs.length) console.log('errores: ' + [...new Set(errs)].slice(0, 4).join(' | '));
process.exit(0);
