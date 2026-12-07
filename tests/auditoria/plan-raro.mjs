// Auditoría nocturna 1.13 · plan semanal y rutinas en casos raros: plan con rutinas borradas o archivadas, 7 días, sin días,
// rutina vacía, rutina con 60 ejercicios; empezar y terminar un entreno en cada caso, en los 3 idiomas
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const casos = {
  'plan con rutina borrada': `S.plan={days:[1,3,5],order:['noexiste',S.routines[0].id]};`,
  'plan solo con rutinas borradas': `S.plan={days:[1,3,5],order:['noexiste1','noexiste2']};`,
  'plan con rutina archivada': `S.routines[0].archived=true; S.plan={days:[1,3,5],order:[S.routines[0].id]};`,
  'plan 7 días': `S.plan={days:[0,1,2,3,4,5,6],order:[S.routines[0].id,S.routines[1].id]};`,
  'plan sin días': `S.plan={days:[],order:[S.routines[0].id]};`,
  'plan sin orden': `S.plan={days:[1,2],order:[]};`,
  'rutina vacía en el plan': `S.routines.push(newRoutine({name:'Vacía',items:[]})); S.plan={days:[1,2,3,4,5],order:[S.routines[2].id]};`,
  'rutina de 60 ejercicios': `S.routines.push(newRoutine({name:'Enorme',pandaria:true,items:Object.keys(EX).slice(0,60).map(id=>buildItem(id,'musculo',3))})); S.plan={days:[1,2,3,4,5],order:[S.routines[2].id]};`,
};
const out = [];
for (const lang of ['es', 'en', 'pt']) for (const [nom, js] of Object.entries(casos)){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 140)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
    w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; w.speechSynthesis = {speak(){}, cancel(){}, getVoices: () => []}; }});
  const w = dom.window; await espera(250);
  let fallo = '';
  try{
    w.eval(`window.isPremium=()=>true; window.confetti=()=>{}; S.settings.onboarded=true; A.setLang('${lang}'); S.profile=Object.assign(S.profile||{},{name:'A',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]});
      S.routines=[newRoutine({name:'A',pandaria:true,items:[buildItem('press_banca','musculo',3)]}),newRoutine({name:'B',pandaria:true,items:[buildItem('sentadilla','musculo',3)]})]; ${js} save(); MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); A.tab('rutinas'); render();`);
    await espera(60);
    const nx = w.eval(`(()=>{ const x=nextInPlan(); return x&&x.r?x.r.name:'ninguna'; })()`);
    const v = w.document.getElementById('view').textContent;
    if (/NaN|undefined|Invalid Date/.test(v)) fallo += ' NaN/undefined en Rutinas;';
    // empezar lo que toca (o la primera rutina) y terminar
    w.eval(`const x=nextInPlan(); const r=(x&&x.r)||S.routines.find(r=>!r.archived); if (r){ _startWorkout(r.id); } MODALS.length=0; renderModals(); render();`); await espera(60);
    const act = w.eval('!!S.active');
    if (act){ w.eval(`S.active.items.forEach(it=>it.sets.forEach(s=>{ s.kg=s.kg??20; s.reps=s.reps??8; s.done=true; })); S.active.start=Date.now()-1800e3; finishWorkout('save'); MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); render();`); await espera(60); }
    const v2 = w.document.getElementById('view').textContent;
    if (/NaN|undefined|Invalid Date/.test(v2)) fallo += ' NaN/undefined tras terminar;';
    out.push(`${lang} · ${nom}: toca «${nx}», entreno ${act ? 'empezado y guardado (' + w.eval('S.sessions.length') + ')' : 'no empezó'}${fallo ? ' ·' + fallo : ''}${errs.length ? ' · errores: ' + [...new Set(errs)].slice(0, 2).join(' | ') : ''}`);
  }catch(e){ out.push(`${lang} · ${nom}: EXCEPCIÓN ${e.message.slice(0, 120)}`); }
}
out.forEach(x => console.log(x));
process.exit(0);
