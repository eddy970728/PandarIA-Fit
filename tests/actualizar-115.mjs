// 1.15.1 (22 dic 2026) · Actualizar de la 1.15 a la 1.15.1 no puede cambiar ni perder ningún dato del usuario (copia de actualizar-114.mjs).
// Se abre la versión vieja (sacada de git), se llena como un usuario de 3 años (entrenos, rutinas, pesajes, diario, recetas y
// alimentos propios, favoritos, agua, ayunos, Mi PandarIA, ajustes, un ayuno y un entreno en marcha), se guarda, y con ese mismo
// almacenamiento se abre la 1.15.1. Todo lo que había tiene que seguir igual, también después de guardar y volver a abrir.
// Lo único que puede añadir la 1.15.1 son campos nuevos (tVisto, regDesde y tReg en lo nuevo). Uso: node tests/actualizar-115.mjs
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs'; import { execSync } from 'node:child_process';
const espera = ms => new Promise(r => setTimeout(r, ms));
const nuevo = fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
const viejaDe = ref => { for (const r of [ref, 'origin/' + ref, 'github/' + ref]) { try { return execSync(`git show ${r}:www/index.html`, {maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore']}).toString(); } catch (_) {} } return null; };
function abrir(html, store){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 160)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
    w.__pfSinSalida = true; w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.scrollTo = () => {};
    w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}});
    if (store) for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v); }});
  return {w: dom.window, errs};
}
const guardado = w => { const o = {}; for (let i = 0; i < w.localStorage.length; i++){ const k = w.localStorage.key(i); o[k] = w.localStorage.getItem(k); } return o; };
// diferencias: lo que estaba y cambió o desapareció (lo nuevo que añade la 1.15 no cuenta)
function difs(a, b, ruta, out){
  if (out.length > 20) return out;
  if (a === b) return out;
  if (a && b && typeof a === 'object' && typeof b === 'object'){
    if (Array.isArray(a) !== Array.isArray(b)) { out.push(ruta + ': cambió de tipo'); return out; }
    if (Array.isArray(a) && a.length !== b.length) out.push(`${ruta}: ${a.length} → ${b.length} elementos`);
    for (const k of Object.keys(a)) { if (!(k in b)) { if (a[k] != null) out.push(ruta + '.' + k + ': desapareció'); } else difs(a[k], b[k], ruta + '.' + k, out); }
    return out;
  }
  if (typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 1e-9) return out;
  out.push(`${ruta}: ${JSON.stringify(a)?.slice(0, 60)} → ${JSON.stringify(b)?.slice(0, 60)}`); return out;
}
const LLENAR = `window.confetti=()=>{}; window.isPremium=()=>true; S.settings.onboarded=true; S.settings.checkin=false; S.settings.lang='es';
  S.profile=Object.assign(S.profile||{},{name:'Vera',age:41,height:166,weight:68,sex:'m',fitness:'activo',injuries:['lumbar']});
  S.settings.equip=['maq','pol','bar','man','ban','smi','ez']; S.settings.unit='kg'; S.settings.rest=90;
  const prog=generateProgram({goal:'musculo',days:4,minutes:60,level:LEVELS[1]||1,priorities:[],equip:S.settings.equip});
  prog.forEach(d=>S.routines.push(newRoutine({name:d.name,items:d.items,pandaria:true,goal:'musculo',source:'pandaria'})));
  S.routines.push(newRoutine({name:'Mi rutina en libras',items:S.routines[0].items.slice(0,3).map(x=>Object.assign({},x,{enLb:true}))}));
  const now=Date.now(), n=nut(); n.diario=n.diario||{}; n.fast=n.fast||{}; n.fast.history=n.fast.history||[]; n.water=n.water||{};
  for (let i=0;i<900;i++){ const r=S.routines[i%S.routines.length], end=now-(i+1)*Math.round(DAY*1.1)-3600e3;
    S.sessions.push({id:'v'+i,routineId:r.id,routineName:r.name,start:end-3600e3,end,intensity:5+(i%5),notes:i%50?'':'Buen día ñandú',
      items:r.items.slice(0,6).map(it=>({exId:it.exId,uid:it.uid,sets:(it.sets||[{}]).map((x,j)=>({t:x.t||'n',kg:20+(i%10)+j*2.5,reps:8+(j%3),done:true,pr:!(i%97)}))}))}); }
  S.sessions.sort((x,y)=>x.start-y.start);
  for (let i=0;i<300;i++) S.measures.push({id:'vm'+i,date:now-(i+1)*3.5*DAY,peso:68+(i%9)*0.3,cintura:i%5?undefined:80});
  S.measures.sort((x,y)=>x.date-y.date);
  nd().alim.push({id:'p1',n:'Barrita de mi marca',k:380,p:20,c:45,g:12,por:[['1 barrita',40]]});
  nd().recetas.push({id:'rc1',n:'Guiso de mamá',rac:4,items:[{f:'16015',g:300},{f:'18375',g:7},{f:'p1',g:40}]});
  nd().fav.push('18375','01077','p1');
  for (let i=1;i<=900;i++){ const k=diaMenos(i); n.diario[k]=[{id:'vd'+i,fid:'01077',n:'Leche',gr:250,m:'desayuno',k:150,p:8,c:12,g:8,t:now-i*DAY},
    {id:'ve'+i,fid:i%3?'18375':'rc1',n:i%3?'Levadura de cerveza':'Guiso de mamá',gr:i%3?7:250,m:'almuerzo',k:23,p:3,c:3,g:0.5,t:now-i*DAY+3600e3}];
    n.water[k]=1500+(i%7)*250; }
  for (let i=0;i<300;i++){ const e=now-(i+1)*3*DAY; n.fast.history.push({start:e-16*3600e3,end:e,goalH:16,ok:true}); }
  n.fast.history.sort((x,y)=>x.start-y.start); n.fast.active={start:now-5*3600e3,goalH:16};
  save(true);`;
const refs = ['6defa1f', 'v1.15']; let mal = 0, probadas = 0;
for (const ref of refs){
  const viejo = viejaDe(ref); if (!viejo){ console.log(`· ${ref}: no está en git, se omite`); continue; } probadas++;
  const A = abrir(viejo); await espera(400); A.w.eval(LLENAR);
  // un entreno a medias, con una serie hecha
  A.w.eval(`A.startWorkout(S.routines[1].id)`); await espera(200);
  A.w.eval(`try{ const it=S.active.items[0]; it.sets[0].kg=42.5; it.sets[0].reps=9; A.wkCheck(it.uid+'|0'); S.active.rest=null; }catch(e){}; save(true)`); await espera(150);
  const antes = JSON.parse(A.w.eval('JSON.stringify(S)')); const store = guardado(A.w);
  const B = abrir(nuevo, store); await espera(900);
  const despues = JSON.parse(B.w.eval('JSON.stringify(S)'));
  const d1 = difs(antes, despues, 'S', []);
  B.w.eval('save(true)'); await espera(150);
  const C = abrir(nuevo, guardado(B.w)); await espera(900);
  const d2 = difs(antes, JSON.parse(C.w.eval('JSON.stringify(S)')), 'S', []);
  const vista = C.w.eval(`(()=>{ const f=alimGet('18375'), r=nd().recetas[0]; return JSON.stringify({capas:LAYERS.map(l=>l.t).join(),modales:MODALS.length,entrenoAbierto:!!S.active&&LAYERS.some(l=>l.t==='workout'), serie:S.active&&S.active.items[0].sets[0].done, ayuno:!!nut().fast.active, levadura:f&&f.n, receta:r&&Math.round(recetaFood(r).k), fav:nd().fav.length}); })()`);
  const errs = [...A.errs, ...B.errs, ...C.errs].filter(e => !/navigation|Not implemented/.test(e));
  console.log(`${ref} → 1.15.1: ${antes.sessions.length} entrenos, ${antes.routines.length} rutinas, ${antes.measures.length} pesajes, ${Object.keys(antes.nutri.diario).length} días de diario · ${vista}`);
  for (const [n, d] of [['al abrir', d1], ['tras guardar y volver a abrir', d2]]) if (d.length){ mal++; console.log(`✗ ${ref} ${n}: ${d.length} diferencias`); d.slice(0, 12).forEach(x => console.log('   ' + x)); }
  const v = JSON.parse(vista); if (!v.entrenoAbierto || !v.serie || !v.ayuno){ mal++; console.log(`✗ ${ref}: no se retomó lo que estaba en marcha`); }
  if (errs.length){ mal++; console.log(`✗ ${ref}: errores ${errs.slice(0, 3).join(' | ')}`); }
}
if (!probadas) console.log('· No hay versiones viejas en git: nada que comparar');
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(mal ? 1 : 0);
