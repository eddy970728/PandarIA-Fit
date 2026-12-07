// Auditoría nocturna 1.13 · paso de 2026 a 2027 (2026 tiene semana 53) y fin de la Temporada 0 (31-01-2027).
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message).slice(0, 150)));
const T0 = new Date(2026, 10, 30, 19, 0).getTime();
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
  w.__pfSinSalida = true; w.PF_REGION = 'UY'; let now = T0; const RD = w.Date;
  class FD extends RD { constructor(...a){ if (a.length === 0) super(now); else super(...a); } static now(){ return now; } }
  w.Date = FD; w.__setNow = t => { now = t; }; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; }});
const w = dom.window; await espera(300); if (process.env.META) w.__META = true;
w.eval(`window.confetti=()=>{}; window.isPremium=()=>true; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'Ana',age:30,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]});
  const prog=generateProgram({goal:'musculo',days:3,minutes:45,level:LEVELS[1]||1,priorities:[],equip:S.settings.equip}); prog.forEach(d=>S.routines.push(newRoutine({name:d.name,items:d.items,pandaria:true,goal:'musculo',source:'pandaria'}))); save();`);
const out = [];
const hoyTxt = () => w.eval('dayKey()');
// cada día: lunes, miércoles y viernes entrena (1 h, a las 19:00) y bebe 2,5 L; se mira cada día la racha de semanas, Mi PandarIA y el inicio
for (let d = 0; d < 70; d++){
  const t = new Date(2026, 10, 30 + d, 19, 0).getTime(); w.__setNow(t);
  const dow = new Date(t).getDay();
  w.eval(`(()=>{ const k=dayKey(); nut().water[k]=2500; if (window.__META) wGuardaMeta(); if ([1,3,5].includes(${dow})){ const r=S.routines[S.sessions.length%S.routines.length]; const items=r.items.map(it=>{ const ex=getEx(it.exId); return {exId:it.exId,note:'',sets:it.sets.filter(s=>s.t!=='c').map(s=>ex.mode==='t'?{t:'n',time:30,done:true}:{t:'n',kg:ex.mode==='p'?30:null,reps:10,done:true,rir:2})}; });
    const s={id:'s'+Date.now(),routineId:r.id,routineName:r.name,start:Date.now()-3600000,end:Date.now(),intensity:7,items}; s.vol=sessionVolume(s); s.prs=[]; S.sessions.push(s); } save(); })()`);
  const k = hoyTxt();
  if (['2026-12-27','2026-12-28','2026-12-31','2027-01-01','2027-01-03','2027-01-04','2027-01-05','2027-01-11','2027-01-31','2027-02-01','2027-02-07'].includes(k)){
    let r; try{ r = JSON.parse(w.eval(`(()=>{ const m=mpCalc(); let mpTxt=''; try{ A.tab('mipandaria'); mpTxt=document.getElementById('view').textContent.replace(/\\s+/g,' ').slice(0,700); }catch(e){ mpTxt='ERROR '+e.message; }
      let hist=''; try{ A.tab('historial'); hist=document.getElementById('view').textContent.replace(/\\s+/g,' '); }catch(e){ hist='ERROR '+e.message; }
      return JSON.stringify({semanas:streakWeeks(), mejor:rachaMejor(), wk:new Date(weekKey(Date.now())).toDateString(), mpPts:m&&m.total, mpDias:m&&m.dias, terminada:mpTerminada(), temp:(mpTempAct()||{}).id, mpTxt, histBad:/NaN|undefined|Invalid Date/.test(hist)}); })()`)); }
    catch(e){ r = {error: e.message}; }
    out.push(`${k} (${['dom','lun','mar','mié','jue','vie','sáb'][dow]}): semanas seguidas=${r.semanas} mejor=${r.mejor} semana desde ${r.wk} · MP pts=${r.mpPts} temporada=${r.temp}${r.terminada?' (terminada)':''}${r.histBad?' · HISTORIAL CON NaN/Invalid':''}${r.error?' · ERROR '+r.error:''}\n     MP: ${(r.mpTxt||'').slice(0,600)}`);
  }
}
console.log(out.join('\n'));
if (process.env.DIFF){ const snap=t=>{ w.__setNow(t); return JSON.parse(w.eval(`(()=>{ MP_MEMO=null; const m=mpCalc(); const o={}; Object.entries(m.dias).forEach(([k,x])=>o[k]=[x.base,x.bono]); return JSON.stringify({total:m.total,racha:m.racha,meta:waterGoal(),base:waterGoalBase(),o,retos:m.retos.map(r=>r.id+':'+r.v+'/'+r.meta+(r.ok?'ok':''))}); })()`)); };
  const [a,b]=process.env.DIFF.split(','); const A=snap(new Date(a+'T20:00').getTime()), B=snap(new Date(b+'T20:00').getTime());
  console.log("total",a,A.total,"racha",A.racha,"meta",A.meta,A.base,"→",b,B.total,"racha",B.racha,"meta",B.meta,B.base, '| retos', A.retos.join(' '), '→', B.retos.join(' '));
  Object.keys(A.o).forEach(k=>{ if (JSON.stringify(A.o[k])!==JSON.stringify(B.o[k])) console.log('  ',k,A.o[k],'→',B.o[k]); }); }
if (errs.length) console.log('errores: ' + [...new Set(errs)].slice(0, 5).join(' | '));
process.exit(0);
