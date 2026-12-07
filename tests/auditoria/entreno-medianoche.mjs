// Auditoría nocturna 1.13 · entreno que empieza antes de medianoche y termina después: a qué día va en cada pantalla
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
let now = new Date('2026-12-15T08:00:00').getTime();   // martes 15, a la mañana siguiente
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 150)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
  const RD = w.Date; class FD extends RD { constructor(...a){ if (a.length === 0) super(now); else super(...a); } static now(){ return now; } } w.Date = FD;
  w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
const w = dom.window; await espera(300);
const ini = new Date('2026-12-14T23:20:00').getTime(), fin = new Date('2026-12-15T00:40:00').getTime();   // lunes 23:20 → martes 00:40
w.eval(`window.isPremium=()=>true; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'A',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]});
  S.routines=[newRoutine({name:'Fuerza A',pandaria:true,items:[buildItem('press_banca','musculo',3)]})];
  S.sessions=[{id:'s1',routineId:S.routines[0].id,routineName:'Fuerza A',start:${ini},end:${fin},intensity:6,items:[{exId:'press_banca',sets:[{kg:60,reps:8,done:true},{kg:60,reps:8,done:true}]}],prs:[]}];
  save(); MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); render();`);
const r = JSON.parse(w.eval(`JSON.stringify({ hoyEntrene: trainedToday().length, historial: fmtDateL(S.sessions[0].end), csv: buildCSV().split('\\n')[1].split(/[,;]/).slice(0,2).join(' '),
  mpLunes: (()=>{ try{ const c=mpCalc(); const d=c.dias||{}; return JSON.stringify({lunes:d['2026-12-14']&&d['2026-12-14'].pts, martes:d['2026-12-15']&&d['2026-12-15'].pts}); }catch(e){ return 'err '+e.message; } })() })`));
console.log('Entreno lunes 14 23:20 → martes 15 00:40. A las 8:00 del martes:');
console.log(' «entrenaste hoy» (martes):', r.hoyEntrene, '· historial muestra:', r.historial, '· CSV:', r.csv);
console.log(' Mi PandarIA puntos por día:', r.mpLunes);
console.log(' errores:', errs.join(' | ') || 'ninguno');
process.exit(0);
