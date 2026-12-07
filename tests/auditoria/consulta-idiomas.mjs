// Auditoría nocturna 1.13 · «Pregunta a PandarIA»: cada respuesta, con datos de un usuario real, en inglés y en portugués,
// sin frases en español, sin NaN/undefined y sin errores.
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8');
const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message).slice(0, 150)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300);
w.eval(`window.confetti=()=>{}; window.isPremium=()=>true; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'Eddy',age:29,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]});
  const prog=generateProgram({goal:'musculo',days:3,minutes:60,level:LEVELS[1]||1,priorities:[],equip:S.settings.equip}); prog.forEach(d=>S.routines.push(newRoutine({name:d.name,items:d.items,pandaria:true,goal:'musculo',source:'pandaria'})));
  for (let k=0;k<20;k++){ const r=S.routines[k%S.routines.length], end=Date.now()-(1+k*2)*DAY; const items=r.items.map(it=>{ const ex=getEx(it.exId); return {exId:it.exId,note:'',sets:it.sets.filter(s=>s.t!=='c').map(s=>ex.mode==='t'?{t:'n',time:30,done:true}:{t:'n',kg:ex.mode==='p'?40+k:null,reps:8,done:true,rir:2})}; });
    const s={id:'s'+k,routineId:r.id,routineName:r.name,start:end-3600000,end,intensity:7,items}; s.vol=sessionVolume(s); s.prs=[]; S.sessions.push(s); }
  const n=nut(); n.waterLog=n.waterLog||{}; n.diario=n.diario||{}; for (let i=0;i<14;i++){ const k=dayKey(Date.now()-i*DAY); n.water[k]=1500+i*50; n.diario[k]=[{fid:'05062',gr:180,m:'almuerzo'},{fid:'14209',gr:240,m:'desayuno'}]; }
  S.measures.push({id:'m0',date:Date.now()-40*DAY,peso:82,cintura:88},{id:'m1',date:Date.now()-2*DAY,peso:80,cintura:85}); save(); render();`);
const ids = process.env.SOLO ? process.env.SOLO.split(',') : JSON.parse(w.eval('JSON.stringify(CQ.map(q=>q.id))'));
const ES = {en: /[ñ¿¡áéíóú]|(?<![A-Za-zÀ-ÿ-])(de|del|el|los|las|tu|tus|con|para|una|que|por|más|sin|hoy|semana|días|entreno|entrenos|ejercicio|rutina|peso|agua|comida)(?![A-Za-zÀ-ÿ-])/i,
  pt: /[ñ¿¡]|(?<![A-Za-zÀ-ÿ-])(del|los|las|hoy|aquí|también|ahora|qué|entreno|entrenos|ejercicio|ejercicios|rutina|rutinas|pierna|piernas|espalda|y|tu|tus|semana pasada)(?![A-Za-zÀ-ÿ-])/i};
const OKP = /PandarIA|Mi PandarIA|EFSA|ACSM|ISSN|OMS|WHO|Tanaka|Keytel|Schoenfeld|Helms|Lally|Pelland|Robinson|Noetel|McNulty|Colenso|Singer|Iraki|Morton|Ding|Paluch|Craven|Bosquet|Zourdos|Currier|López|Lopez|Mayhew/;
const hall = [];
for (const lang of ['en', 'pt']){
  w.eval(`A.setLang('${lang}'); S.settings.onboarded=true; save(); render();`); await espera(150);
  for (const id of ids){
    let txt = '';
    try{ w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); S.settings.onboarded=true; A.cqAbrir('${id}')`); await espera(30);
      txt = (w.document.querySelector('#layers .layer:last-child') || {textContent: ''}).textContent.replace(/\s+/g, ' ').trim(); }catch(e){ hall.push(`${lang} ${id}: error · ${e.message.slice(0, 100)}`); continue; }
    if (/\bNaN\b|\bundefined\b|\[object Object\]|Infinity/.test(txt)) hall.push(`${lang} ${id}: NaN/undefined · ${txt.slice(0, 120)}`);
    if (txt.length < 20) hall.push(`${lang} ${id}: respuesta vacía`);
    const ops = JSON.parse(w.eval(`(()=>{const q=CQ.find(x=>x.id==='${id}'); return JSON.stringify(q&&q.p?CQ_PARAMS[q.p].ops().map(o=>o[0]).slice(1,6):[])})()`));
    for (const v of ops){ try{ w.eval(`A.cqParam('${String(v).replace(/'/g,"\\'")}')`); await espera(20); const t2=(w.document.querySelector('#layers .layer:last-child')||{textContent:''}).textContent.replace(/\s+/g,' '); if (/\bNaN\b|\bundefined\b|\[object Object\]/.test(t2)) hall.push(`${lang} ${id}=${v}: NaN/undefined`); for (const fr of t2.split(/(?<=[.!?•])\s+/)){ const f2=fr.replace(OKP,''); if (ES[lang].test(f2)&&fr.length>12){ hall.push(`${lang} ${id}=${v}: en español · ${fr.slice(0,140)}`); break; } } }catch(e){ hall.push(`${lang} ${id}=${v}: error · ${e.message.slice(0,100)}`); } }
    if (process.env.SOLO) console.log(`[${lang} ${id}] ${txt.slice(0, 900)}`);
    // frases en español: se mira cada frase, quitando nombres propios de estudios
    for (const fr of txt.split(/(?<=[.!?•])\s+/)){ const f2 = fr.replace(OKP, ''); if (ES[lang].test(f2) && fr.length > 12) { hall.push(`${lang} ${id}: en español · ${fr.slice(0, 140)}`); break; } }
  }
}
console.log(`${ids.length} preguntas · ${hall.length} hallazgos`); [...new Set(hall)].slice(0, 60).forEach(h => console.log(' - ' + h));
if (errs.length) console.log('errores: ' + [...new Set(errs)].slice(0, 5).join(' | '));
process.exit(0);
