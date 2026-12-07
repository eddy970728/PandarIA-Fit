// Auditoría nocturna 1.13 · retos con amigos: códigos PFR (reto) y PFP (progreso) entre teléfonos, nombres repetidos, código propio, reto vencido
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
async function app(lang, nombre){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 150)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
    w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; w.__comp = []; }});
  const w = dom.window; await espera(300);
  w.eval(`S.settings.onboarded=true; A.setLang('${lang}'); S.profile=Object.assign(S.profile||{},{name:${JSON.stringify(nombre)},age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]}); compartirTexto=(t)=>{ window.__comp.push(t); return Promise.resolve(); }; save();`);
  return {w, errs, toasts: () => [...w.document.querySelectorAll('.toast')].map(t => t.textContent.trim())};
}
const cod = (t, p) => (String(t).match(new RegExp(p + '-[A-Za-z0-9_-]+')) || [])[0];
const A1 = await app('es', 'Eddy');
A1.w.eval(`A.retoNuevo(); const p=pkP(); p.n='Diciembre fuerte'; p.t='entrenos'; p.m=12; p.dias=30; A.retoCrear();`); await espera(100);
const msg = A1.w.eval('window.__comp[0]||""'); const pfr = cod(msg, 'PFR');
console.log('Mensaje para compartir (es):', msg.split('\n')[0]);
// dos amigos que se llaman igual
const B = await app('en', 'Juan'), C = await app('pt', 'Juan');
for (const X of [B, C]){ X.w.eval(`retoImportar(${JSON.stringify(msg)})`); X.w.eval(`S.sessions=[{id:'s',start:Date.now()-3600e3,end:Date.now()-60e3,routineName:'x',items:[],prs:[]}]; save(); A.retoProgreso(S.retos.amigos[0].id);`); await espera(50); }
const pB = cod(B.w.eval('window.__comp.slice(-1)[0]'), 'PFP'), pC = cod(C.w.eval('window.__comp.slice(-1)[0]'), 'PFP');
A1.w.eval(`retoImportar('${pB}'); retoImportar('${pC}');`);
console.log('Dos amigos llamados «Juan» mandan su progreso → rivales en el teléfono de Eddy:', A1.w.eval('JSON.stringify(S.retos.amigos[0].rivales.map(x=>x.n+":"+x.v))'));
// pegar el propio progreso
A1.w.eval(`A.retoProgreso(S.retos.amigos[0].id)`); const propio = cod(A1.w.eval('window.__comp.slice(-1)[0]'), 'PFP');
A1.w.eval(`retoImportar('${propio}')`);
console.log('Eddy pega su propio código de progreso → rivales:', A1.w.eval('JSON.stringify(S.retos.amigos[0].rivales.map(x=>x.n+":"+x.v))'));
// reto vencido hace 20 días
const D = await app('es', 'Ana');
const viejo = 'PFR-' + D.w.eval(`b64u.enc({v:1,id:'abc123',n:'Noviembre',t:'entrenos',m:10,d0:Date.now()-60*DAY,d1:Date.now()-20*DAY})`);
D.w.eval(`retoImportar('${viejo}'); HSEG='retos'; A.tab('historial'); render();`); await espera(50);
console.log('Reto que terminó hace 20 días: aviso', JSON.stringify(D.toasts()), '· se ve en Retos:', D.w.document.getElementById('view').textContent.includes('Noviembre'));
// zona horaria: el reto empieza a medianoche del que lo crea
console.log('Inicio del reto (hora del que lo crea, Montevideo):', new Date(A1.w.eval('S.retos.amigos[0].d0')).toISOString());
console.log('errores:', [A1, B, C, D].flatMap(x => x.errs).join(' | ') || 'ninguno');
process.exit(0);
