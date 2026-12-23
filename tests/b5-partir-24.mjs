// 2.0 · Batería 5, entrega 1 (guardado en archivos): partir los datos en archivos y volver a unirlos da EXACTAMENTE los mismos
// datos, con perfiles al azar (datos raros incluidos), las copias viejas de prueba y 3 años de uso; una huella distinta o un
// archivo que falta nunca da datos a medias (error y se sigue con lo de siempre).
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs'; import path from 'node:path';
const DIR = path.dirname(new URL(import.meta.url).pathname);
const html = fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
  w.__pfSinSalida = true; w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.requestAnimationFrame = () => 0; }});
const w = dom.window; await espera(400);
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + (x || '')}`); if (!c) mal++; };
// ida y vuelta: partir → textos → leer → unir, comparado con el original (como JSON: mismo contenido)
// (los datos se guardan siempre como JSON: se comparan tal como quedarían guardados)
w.eval(`window.__vuelta=D0=>{ const D=JSON.parse(JSON.stringify(D0)); const {T,ind}=almTextos(D,7); const U=almLeerTextos(T,ind); return {igual:almIgual(D,U), mismoJSON:JSON.stringify(D).length===JSON.stringify(U).length, n:Object.keys(T).length}; };`);
// 1 · perfiles al azar con datos raros
w.eval(`window.__azar=(seed)=>{ let s=seed>>>0||1; const r=()=>{ s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x9e3779b9>>>0; return s/4294967296; };
  const T0=Date.UTC(2026,11,22), raro=()=>[null,'x',NaN,0,-5,1e20,'2026-01-01',undefined,{a:1},[1,2]][Math.floor(r()*10)];
  const D=JSON.parse(JSON.stringify(Object.assign(DEF(),{futuro:{algo:[1,{b:2}]}, otraCosa:r()<.5?'hola':null})));
  const ns=Math.floor(r()*120); for (let i=0;i<ns;i++){ const t=T0-Math.floor(r()*2000)*864e5; D.sessions.push(r()<.08?{id:'s'+i,start:raro(),end:raro()}:{id:'s'+i,start:t-3600000,end:r()<.1?undefined:t,items:[{exId:'sentadilla',sets:[{kg:60,reps:10,done:true}]}],x:raro()}); }
  for (let i=0;i<Math.floor(r()*40);i++) D.measures.push({id:'m'+i,date:T0-i*864e5,peso:70+r()*10,foto:r()<.2?'idb':undefined});
  if (r()<.7){ const n={goal:'mantener',diario:{},water:{},waterLog:{},fast:{plan:'16:8',active:null,history:[],days52:[1,4]},prefs:{x:1}};
    for (let d=0; d<Math.floor(r()*500); d++){ const k=r()<.03?['bad','','2026-13-40x',null][Math.floor(r()*4)]:new Date(T0-d*864e5).toISOString().slice(0,10); n.diario[k]=[{id:'d'+d,fid:'09003',gr:150,m:'cena',t:T0-d*864e5}]; n.water[k]=2000+d; if (r()<.5) n.waterLog[k]=[{t:T0-d*864e5,ml:300}]; }
    for (let i=0;i<Math.floor(r()*80);i++) n.fast.history.push(r()<.05?{start:raro(),end:raro()}:{start:T0-i*864e5-16*36e5,end:T0-i*864e5,goalH:16});
    if (r()<.2) delete n.fast; if (r()<.1) n.water=null; if (r()<.1) n.diario=[1,2];
    D.nutri=n; }
  if (r()<.6) D.mp={pts:Math.floor(r()*900),vis:{a:1},log:[1,2,3]};
  return D; };`);
let bien = 0, total = +process.env.AZAR_N || 400, malos = []; const desde = +process.env.AZAR_DESDE || 1;   // (AZAR_DESDE y AZAR_N: otros perfiles)
for (let k = desde; k < desde + total; k++){ const r = w.eval(`(()=>{ try{ return __vuelta(__azar(${k})); }catch(e){ return {error:e.message}; } })()`); if (r.igual) bien++; else malos.push(k + ':' + (r.error || 'distinto')); }
ok(`${total} perfiles al azar (datos raros, años sin fecha, campos futuros): unir(partir) da los mismos datos`, bien === total, malos.slice(0, 5).join(' | '));
// 2 · copias viejas de prueba
const copias = [path.join(DIR, 'copia-0.7.json'), ...(fs.existsSync(path.join(DIR, 'copias')) ? fs.readdirSync(path.join(DIR, 'copias')).filter(f => f.endsWith('.json')).map(f => path.join(DIR, 'copias', f)) : [])].filter(f => fs.existsSync(f));
let cb = 0; const cm = [];
for (const f of copias){ const raw = fs.readFileSync(f, 'utf8'); let D; try{ D = JSON.parse(raw); }catch(e){ continue; } if (!D || typeof D !== 'object' || Array.isArray(D)) continue;
  const r = w.eval(`(()=>{ try{ return __vuelta(${JSON.stringify(D)}); }catch(e){ return {error:e.message}; } })()`); if (r.igual) cb++; else cm.push(path.basename(f) + ':' + (r.error || 'distinto')); }
ok(`copias viejas de prueba (${copias.length}): entran completas al partir y unir`, cm.length === 0 && cb > 0, cm.slice(0, 4).join(' | '));
// 3 · tres años de uso, con los datos tal como se guardan (datosJSON)
const r3 = w.eval(`(()=>{ S.settings.onboarded=true; const D=864e5, rs=[newRoutine({name:'A',items:['press_banca','sentadilla'].map(id=>buildItem(id,'musculo',3))})]; S.routines=rs; const n=nut(); nd(); n.waterLog={};
  for (let d=3*365; d>=1; d--){ const t=Date.now()-d*D, k=dayKey(t); if (d%2) S.sessions.push({id:'s'+d,routineId:rs[0].id,start:t-36e5,end:t,items:[{exId:'sentadilla',sets:[{kg:60,reps:10,done:true}]}]});
    n.diario[k]=[{id:'d'+d,fid:'09003',n:'Manzana',gr:150,m:'cena',t}]; n.water[k]=2400; n.waterLog[k]=[{t,ml:300}]; n.fast.history.push({start:t-16*36e5,end:t,goalH:16}); }
  const Dj=JSON.parse(datosJSON()); const t0=performance.now(); const v=__vuelta(Dj); v.ms=Math.round(performance.now()-t0); return v; })()`);
ok(`3 años de uso: ${r3.n} archivos y vuelven idénticos (${r3.ms} ms ida y vuelta)`, r3.igual && r3.n >= 8, JSON.stringify(r3));
// 4 · un archivo dañado o que falta nunca da datos a medias
const r4 = w.eval(`(()=>{ const D=__azar(99); const {T,ind}=almTextos(D,1); const out={};
  const f=Object.keys(T).find(x=>/^entrenos-/.test(x)); const T2=Object.assign({},T); T2[f]=T2[f].slice(0,-3)+'99]}';
  try{ almLeerTextos(T2,ind); out.danado='sin error'; }catch(e){ out.danado=e.message; }
  const T3=Object.assign({},T); delete T3[f]; try{ almLeerTextos(T3,ind); out.falta='sin error'; }catch(e){ out.falta=e.message; }
  try{ almLeerTextos(T,null); out.sinIndice='sin error'; }catch(e){ out.sinIndice=e.message; }
  const T4=Object.assign({},T); T4['nucleo.json']=T4['nucleo.json'].slice(0,40); try{ almLeerTextos(T4,ind); out.cortado='sin error'; }catch(e){ out.cortado=e.message; }
  return out; })()`);
ok('un archivo con la huella distinta da error (no se usa)', /huella/.test(r4.danado), r4.danado);
ok('un archivo que falta da error', /falta/.test(r4.falta), r4.falta);
ok('sin índice da error', /índice/.test(r4.sinIndice), r4.sinIndice);
ok('un archivo cortado a la mitad da error', /huella/.test(r4.cortado), r4.cortado);
// 5 · la huella cambia con cualquier cambio de un carácter
ok('la huella cambia si cambia un carácter o el largo', w.eval(`almSuma('abc')!==almSuma('abd') && almSuma('abc')!==almSuma('abc ') && almSuma('')===almSuma('')`));
ok('Sin errores de JavaScript', !errs.length, errs.join(' | '));
console.log(res.join('\n'));
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(0);
