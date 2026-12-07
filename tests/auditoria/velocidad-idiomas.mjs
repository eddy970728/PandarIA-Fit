// Auditoría nocturna 1.13 · cuánto tarda cada pestaña en dibujarse en español, inglés y portugués con 2 años de datos
// (en inglés y portugués, el traductor recorre la pantalla después de dibujarla: aquí se mide ese coste)
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const TABS = ['hoy', 'rutinas', 'historial', 'nutricion', 'ayuno', 'mipandaria', 'ajustes', 'explorar'];
const out = {};
for (const lang of ['es', 'en', 'pt']){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 150)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = lang === 'en' ? 'US' : lang === 'pt' ? 'BR' : 'UY';
    w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
  const w = dom.window; await espera(300);
  w.eval(`window.isPremium=()=>true; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'A',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]});
    const ids=Object.keys(EX).slice(0,60); const now=Date.now(); S.routines=[0,1,2,3].map(k=>newRoutine({name:'R'+k,pandaria:true,items:ids.slice(k*6,k*6+6).map(id=>buildItem(id,'musculo',3))}));
    S.sessions=[]; for (let d=730; d>0; d-=2){ const st=now-d*DAY+18*3600e3; const r=S.routines[d%4]; S.sessions.push({id:'s'+d,routineId:r.id,routineName:r.name,start:st,end:st+3600e3,intensity:7,
      items:r.items.map(it=>({exId:it.exId,uid:uid(),sets:[0,1,2,3].map(i=>({kg:40+(730-d)/20,reps:8,done:true}))})),prs:[]}); }
    S.measures=[]; for (let d=730; d>0; d-=4) S.measures.push({id:'m'+d,date:now-d*DAY,peso:85-(730-d)/100,cintura:90-(730-d)/150});
    const fs=Object.values(ALIM).slice(0,40); const n=nut(); n.diario={}; for (let d=730; d>=0; d--){ const k=dayKey(now-d*DAY); n.diario[k]=[0,1,2,3,4,5].map(i=>({id:uid(),f:fs[(d+i)%40].id,g:150,m:['desayuno','almuerzo','merienda','cena','snack','snack'][i]})); }
    A.setLang('${lang}'); save(); MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); render();`);
  await espera(100);
  out[lang] = {};
  for (const t of TABS){
    const ms = [];
    for (let i = 0; i < 4; i++){ const t0 = Date.now(); try{ w.eval(`A.tab('${t}'); render();`); }catch(e){ errs.push(t + ': ' + e.message); } await espera(0); ms.push(Date.now() - t0); }
    ms.sort((a, b) => a - b); out[lang][t] = ms[1];
  }
  // cambio de idioma con la pantalla de Historial abierta
  w.eval(`A.tab('historial'); render();`); const t0 = Date.now(); w.eval(`A.setLang('${lang === 'es' ? 'en' : 'es'}')`); await espera(0); out[lang]['cambio de idioma'] = Date.now() - t0;
  out[lang].datosKB = Math.round(w.eval('datosJSON().length') / 1024);
  if (errs.length) out[lang].errores = errs.slice(0, 5);
}
console.log('ms (mediana de 4) por pestaña, con 2 años de datos (365 entrenos, 731 días de diario):');
for (const t of [...TABS, 'cambio de idioma']) console.log(t.padEnd(18), ['es', 'en', 'pt'].map(l => String(out[l][t]).padStart(6)).join(''));
for (const l of ['es', 'en', 'pt']) console.log(l, 'datos', out[l].datosKB, 'KB', out[l].errores ? 'errores: ' + out[l].errores.join(' | ') : '');
process.exit(0);
