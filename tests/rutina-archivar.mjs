// 1.12 · Encontrado en la simulación de 80 usuarios: con dos avisos de «¿Eliminar rutina?» abiertos, eliminar en uno y
// «Archivar en su lugar» en el otro daba un error (la rutina ya no existía). Ahora no hace nada y no rompe.
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
  w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.requestAnimationFrame = () => 0; }});
const w = dom.window; await espera(400);
const res = []; let mal = 0; const ok = (n, c, d) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + (d || '')}`); if (!c) mal++; };
w.eval(`S.settings.onboarded=true; S.routines.push({id:'rx',name:'Prueba',items:[]}); S.sessions.push({id:'sx',routineId:'rx',routineName:'Prueba',start:Date.now()-3600e3,end:Date.now()-3000e3,items:[],prs:[],vol:0});`);
let fallo = null;
try{ w.eval(`deleteRoutineAsk('rx'); deleteRoutineAsk('rx'); deleteRoutine('rx'); archiveRoutine('rx'); deleteRoutineAsk('rx');`); }catch(e){ fallo = String(e.message || e); }
await espera(200);
ok('Archivar una rutina que ya se eliminó no da error', !fallo && !errs.length, fallo || errs.join(' | '));
ok('La rutina y sus entrenos quedan eliminados', w.eval(`!findR('rx') && !S.sessions.some(s=>s.routineId==='rx')`));
// Tanda 2: una hoja del editor (descanso de una serie) que se pulsa cuando el editor ya se cerró daba error en edDirty
let f2 = null;
try{ w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; openEditor({id:'e1',name:'E',items:[{uid:'u1',exId:Object.keys(EX)[0],sets:[{t:'n',reps:10,kg:20}],rest:90}]},true); A.edSetRest('u1|0');`);
  await espera(50);
  const bs = [...w.document.querySelectorAll('#modals .scrim:last-child [data-a="cbm"]')];
  w.eval(`LAYERS.length=0; renderLayers();`);
  if (bs[2]) bs[2].dispatchEvent(new w.MouseEvent('click', {bubbles: true}));
  await espera(300); }catch(e){ f2 = String(e.message || e); }
ok('Cambiar el descanso desde una hoja con el editor ya cerrado no da error', !f2 && !errs.length, f2 || errs.join(' | '));
console.log(res.join('\n'));
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(0);
