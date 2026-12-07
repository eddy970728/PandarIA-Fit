// Auditoría nocturna 1.13 · tamaño del contexto que el iPhone manda al Apple Watch (WCSession) con muchos datos:
// 40 rutinas largas, 2 años de entrenos, comidas y bebidas. El contexto de aplicación tiene un límite práctico de unos 65 KB.
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const leer = f => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
const html = leer('www/index.html'), watch = leer('www/watch.js'); const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message).slice(0, 150)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
  w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}});
  w.PF_IOS = true; w.Capacitor = {isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: {PFWatch: {estado: async () => ({emparejado: true, instalada: true}), enVivo: async () => {}, contexto: async () => {}, addListener: () => ({remove(){}})}}}; }});
const w = dom.window; await espera(400); w.eval(watch); await espera(300);
const medir = (nR, nEx, nSes) => JSON.parse(w.eval(`(()=>{ window.isPremium=()=>true; S.settings.onboarded=true; S.routines=[]; S.sessions=[];
  const ids=Object.keys(EX).filter(id=>EX[id].mode==='p'); for (let r=0;r<${nR};r++){ const items=[]; for (let i=0;i<${nEx};i++) items.push(buildItem(ids[(r*7+i)%ids.length],'musculo',userLevel())); S.routines.push(newRoutine({name:'Rutina con un nombre bastante largo '+r,items,pandaria:true,goal:'musculo'})); }
  for (let k=0;k<${nSes};k++){ const r=S.routines[k%S.routines.length], end=Date.now()-k*DAY; const items=r.items.map(it=>({exId:it.exId,note:'',sets:it.sets.filter(s=>s.t!=='c').map(s=>({t:'n',kg:50,reps:10,done:true}))})); const s={id:'s'+k,routineId:r.id,routineName:r.name,start:end-3600000,end,intensity:7,items}; s.vol=sessionVolume(s); s.prs=[]; S.sessions.push(s); }
  save(); const c=PF_watchDebug().contexto; const j=JSON.stringify(c); const partes={}; for (const k in c) partes[k]=JSON.stringify(c[k]).length;
  return JSON.stringify({j, partes}); })()`));
for (const [nR, nEx, nSes] of [[3, 8, 50], [10, 10, 200], [20, 12, 400], [40, 12, 730], [40, 20, 730], [60, 15, 730]]){
  const r = medir(nR, nEx, nSes); r.bytes = Buffer.byteLength(r.j, "utf8"); const top = Object.entries(r.partes).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k} ${Math.round(v / 1024)} KB`).join(', ');
  console.log(`${nR} rutinas × ${nEx} ejercicios, ${nSes} entrenos → ${Math.round(r.bytes / 1024)} KB (${top})`);
}
if (errs.length) console.log('errores: ' + [...new Set(errs)].slice(0, 3).join(' | '));
process.exit(0);
