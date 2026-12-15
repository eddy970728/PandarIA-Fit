// 1.14 · Correcciones de la prueba en el iPhone:
// - Modo viaje: al terminar, la rutina de gimnasio nunca se sustituye por los ejercicios sin equipo (ni pidiendo «Actualizar»).
// - Rendimiento: los números con formato reutilizan su formateador y dan exactamente el mismo texto que antes.
// Uso: node tests/correcciones-114.mjs
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
const espera = ms => new Promise(r => setTimeout(r, ms));
const res = []; let fallos = 0;
const ok = (n, c, d = '') => { res.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' · ' + d)); if (!c) fallos++; };

const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
  w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300);
w.eval(`window.confetti=()=>{}; window.isPremium=()=>true; S.settings.onboarded=true; S.settings.checkin=false;
  S.profile=Object.assign(S.profile||{},{name:'E',age:29,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]});
  S.settings.equip=['maq','pol','bar','man','ban','smi','ez']; save();
  const prog=generateProgram({goal:'musculo',days:3,minutes:60,level:LEVELS[1]||1,priorities:[],equip:S.settings.equip});
  prog.forEach(d=>S.routines.push(newRoutine({name:d.name,items:d.items,pandaria:true,goal:'musculo',source:'pandaria'}))); save(); render();`);

// Modo viaje con «Actualizar rutina»
for (const modo of ['update', 'keep']){
  const r0 = w.eval(`(()=>{ const r=S.routines[0]; window.__antes=JSON.stringify(r.items.map(x=>x.exId)); WK_VIAJE={rid:r.id,eq:'pc',t:Date.now()}; A.startWorkout(r.id); return !!(S.active&&S.active.viaje); })()`);
  ok(`modo viaje (${modo}): el entreno empieza en modo viaje`, r0);
  const cambiados = w.eval(`S.active.items.filter(x=>x.viajeDe).length`);
  ok(`modo viaje (${modo}): hay ejercicios cambiados por otros sin equipo`, cambiados > 0, String(cambiados));
  w.eval(`(()=>{ for (const it of S.active.items){ const i=it.sets.findIndex(x=>!x.done&&x.t!=='c'); if (i>=0){ const ex=getEx(it.exId); if (ex.mode==='t') it.sets[i].time=30; else { it.sets[i].kg=ex.mode==='p'?20:null; it.sets[i].reps=10; } A.wkCheck(it.uid+'|'+i); } } })()`);
  w.eval(`A.wkFinish()`);
  const hoja = w.eval(`document.getElementById('modals').innerHTML`);
  ok(`modo viaje (${modo}): al terminar no se ofrece «Actualizar rutina»`, !/data-v="update"/.test(hoja) && /modo viaje/i.test(hoja), hoja.slice(0, 200));
  w.eval(`closeModal(); finishWorkout('${modo}', Date.now())`); await espera(200);
  const despues = w.eval(`JSON.stringify(S.routines[0].items.map(x=>x.exId))`), antes = w.eval(`__antes`);
  ok(`modo viaje (${modo}): la rutina de gimnasio queda exactamente igual`, despues === antes, despues.slice(0, 120));
  ok(`modo viaje (${modo}): el entreno se guarda en el historial`, w.eval(`S.sessions.length`) >= 1);
  w.eval(`closeLayer&&closeLayer(); LAYERS.length=0; render();`);
}
// Sin modo viaje, «Actualizar rutina» sigue funcionando
{ w.eval(`(()=>{ const r=S.routines[1]; WK_VIAJE=null; A.startWorkout(r.id); const it=S.active.items.find(x=>getEx(x.exId).mode==='p'&&!x.warm&&!x.cool); const i=it.sets.findIndex(x=>x.t!=='c'); it.sets[i].kg=77.5; it.sets[i].reps=8; A.wkCheck(it.uid+'|'+i); window.__uid=it.uid; window.__i=i; })()`);
  w.eval(`A.wkFinish()`); const hoja = w.eval(`document.getElementById('modals').innerHTML`);
  ok('sin modo viaje: se ofrece «Actualizar rutina»', /data-v="update"/.test(hoja));
  w.eval(`closeModal(); finishWorkout('update', Date.now())`); await espera(200);
  ok('sin modo viaje: «Actualizar rutina» guarda el peso nuevo', w.eval(`(()=>{ const it=S.routines[1].items.find(x=>x.uid===__uid); return it&&it.sets[__i].kg===77.5; })()`)); }

// Descartar el entreno con la pantalla de entreno abierta dos veces (antes: pantalla negra «No hay entreno en curso»)
{ w.eval(`(()=>{ WK_VIAJE=null; LAYERS.length=0; render(); A.startWorkout(S.routines[0].id); openLayer('workout'); openLayer('workout'); })()`); await espera(100);
  ok('entreno: abrir el entreno otra vez no apila una segunda pantalla', w.eval(`LAYERS.filter(l=>l.t==='workout').length`) === 1, w.eval(`JSON.stringify(LAYERS.map(l=>l.t))`));
  w.eval(`A.wkFinish()`); w.eval(`(()=>{ const b=[...document.querySelectorAll('#modals [data-a="finDo"]')].find(x=>x.dataset.v==='discard'); if (b) b.click(); })()`); await espera(300);
  w.eval(`(()=>{ const b=[...document.querySelectorAll('#modals button')].find(x=>/Descartar/.test(x.textContent)); if (b) b.click(); })()`); await espera(300);
  ok('entreno: «Terminar › Descartar» cierra el entreno sin dejar una pantalla vacía', !w.eval(`!!S.active`) && w.eval(`LAYERS.filter(l=>l.t==='workout').length`) === 0 && !/No hay entreno en curso/.test(w.eval(`document.getElementById('layers').textContent`)), w.eval(`JSON.stringify([!!S.active, LAYERS.map(l=>l.t)])`)); }

// Formateador de números reutilizado: mismo texto que Intl.NumberFormat
{ const casos = [[1234.5, 'es-UY'], [0.333, 'en-US', {maximumFractionDigits: 2}], [1500, 'pt-BR'], [22.75, 'es-MX', {maximumFractionDigits: 1}], [-3.14159, 'en-DK', {maximumFractionDigits: 2}], [NaN, 'es'], [1e9, 'es-AR']];
  const mal = casos.filter(([n, l, o]) => w.eval(`(${n}).toLocaleString(${JSON.stringify(l)}${o ? ',' + JSON.stringify(o) : ''})`) !== new Intl.NumberFormat(l, o).format(n));
  ok('números con formato: mismo texto que antes en todos los idiomas y regiones', !mal.length, JSON.stringify(mal));
  ok('números con formato: sin idioma sigue usando el del sistema', w.eval(`(1234.5).toLocaleString()`) === (1234.5).toLocaleString());
  ok('números con formato: fmtNum da el texto de siempre', w.eval(`fmtNum(1234.567)`) === (1234.57).toLocaleString(w.eval('NLOC()'), {maximumFractionDigits: 2}), w.eval(`fmtNum(1234.567)`)); }

// Alérgenos corregidos (encontrados por el chat de Mi despensa): la salsa inglesa lleva anchoas; la crema de avellanas, soja
{ const fl = id => w.eval(`(ALIM['${id}']||{}).fl||''`);
  ok('alimentos: la salsa inglesa lleva pescado y no es vegetariana', /P/.test(fl('06971')) && /A/.test(fl('06971')), fl('06971'));
  ok('alimentos: la crema de avellanas lleva soja', /S/.test(fl('19125')), fl('19125')); }
// Auditoría de 1000: el repaso de la música de cada segundo no falla antes de que se carguen los datos
{ const r = w.eval(`(()=>{ const s0=S; try{ S=undefined; return musSesion()===null ? 'ok' : 'mal'; }catch(e){ return String(e); } finally{ S=s0; } })()`);
  ok('arranque: la música no da error mientras se cargan los datos', r === 'ok', r); }
// Auditoría de 1000 (semilla 14): reemplazar un ejercicio con el buscador abierto después de terminar el entreno no da error
{ const r = w.eval(`(()=>{ try{ while(MODALS.length) closeModal(); if (typeof cerrarHasta==='function') cerrarHasta(0);
    A.startWorkout(S.routines[0].id); while(MODALS.length) closeModal(); const it=S.active.items[0];
    const o=openLayer; let p=null; openLayer=function(t,x){ if (t==='picker') p=x; return o.apply(this,arguments); };
    A.wkMenu(it.uid); const f=Object.values(CB).reverse().find(f=>typeof f==='function'&&String(f.orig||f).includes("'picker'")); if (f) f(); openLayer=o; if (!p) return 'sin buscador';
    S.active=null; save(); p.onPick(S.routines[0].items[0].exId); return 'ok'; }catch(e){ return String(e); } })()`);
  ok('entreno: elegir en el buscador de «Reemplazar» con el entreno ya terminado no da error', r === 'ok', r); }
// Auditoría de 1000 (semilla 16): «Editar rutina» desde un menú de una rutina ya borrada no da error
{ const r = w.eval(`(()=>{ try{ A.editRoutine('no-existe-xyz'); return 'ok'; }catch(e){ return String(e); } })()`);
  ok('rutinas: editar una rutina que ya no existe no da error', r === 'ok', r); }
// Auditoría de 1000 (semilla 16): un ejercicio con solo series de calentamiento no hace que la sugerencia se llame a sí misma sin fin
{ const r = w.eval(`(()=>{ try{ const it={exId:'curl_bayesiano',uid:'zz',sets:[{t:'c',kg:10,reps:10},{t:'c',kg:12,reps:8}]}; const g=suggestSet({pandaria:true,items:[it]},it,0); return g&&typeof g==='object'?'ok':'mal'; }catch(e){ return String(e).slice(0,80); } })()`);
  ok('entreno: sugerencia con solo series de calentamiento sin error', r === 'ok', r); }
// Auditoría de 1000 (semilla 18): contestar «¿Está bien anotado?» cuando el entreno ya terminó (desde el reloj) no da error
{ const r = w.eval(`(()=>{ try{ S.active=null; completeSet('no-existe',0,true); return 'ok'; }catch(e){ return String(e); } })()`);
  ok('entreno: confirmar una serie con el entreno ya terminado no da error', r === 'ok', r); }
// Auditoría de 1000 (semilla 18): la clase guiada termina bien aunque haya otra pantalla encima (Premium, abierta desde un widget)
{ w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.HTMLMediaElement.prototype.pause = () => {};
  w.eval(`while(MODALS.length) closeModal(); LAYERS.length=0; renderLayers(); S.active=null; A.openTpl('yoga|0'); A.tplAdd();`); await espera(600);
  w.eval(`while(MODALS.length) closeModal(); LAYERS.length=0; renderLayers(); A.startWorkout(S.routines[S.routines.length-1].id);`);
  await espera(400); w.eval(`[...document.querySelectorAll('#modals .btn.pri[data-a="cbm"]')].slice(-1).forEach(b=>b.click())`); await espera(1500);
  const r = w.eval(`(()=>{ if (!LAYERS.some(l=>l.t==='guiado')) return 'no se abrió la clase: '+LAYERS.map(l=>l.t); openLayer('premium',{}); guiFin(); return LAYERS.map(l=>l.t).join(','); })()`);
  ok('clase guiada: al terminar con Premium encima se cierra la clase y no la de arriba', /premium/.test(r) && !/guiado/.test(r), r);
  await espera(800); const r2 = w.eval(`String(!LAYERS.some(l=>l.t==='guiado') && !(typeof GUI!=='undefined' && GUI))`);
  ok('clase guiada: no vuelve a empezar desde la primera postura', r2 === 'true', r2); }
// 14 dic (Eddy): «Siguiente» sigue el orden desde la serie hecha y «Pendiente» recuerda el ejercicio saltado de más arriba
{ const r = JSON.parse(w.eval(`(()=>{ while(MODALS.length) closeModal(); LAYERS.length=0; renderLayers(); S.active=null; S.settings.bigRest=true;
    const mk=(id,n)=>({exId:id,uid:'u'+id,rest:90,sets:Array.from({length:n},()=>({t:'n',kg:40,reps:10}))});
    S.active={start:Date.now(),routineId:null,name:'Prueba',items:[mk('press_banca',3),mk('press_militar',3),mk('curl_biceps',2)],rec:{}}; save();
    const out={};
    A.wkCheck('upress_militar|0');                       // se salta el press de banca y hace la 1.ª del militar
    const s1=wkSiguiente(), p1=wkPendiente(s1); out.sig1=s1&&s1.it.exId+'|'+s1.i; out.pend1=p1&&p1.it.exId+'|'+p1.i;
    out.ov=(document.getElementById('restov')||document.querySelector('.ovnext')?.parentElement||{}).textContent||'';
    A.wkCheck('upress_militar|1'); A.wkCheck('upress_militar|2');
    const s2=wkSiguiente(); out.sig2=s2&&s2.it.exId+'|'+s2.i;     // después del militar, el curl
    A.wkCheck('ucurl_biceps|0'); A.wkCheck('ucurl_biceps|1');
    const s3=wkSiguiente(), p3=wkPendiente(s3); out.sig3=s3&&s3.it.exId+'|'+s3.i; out.pend3=p3?'sí':'no';   // no queda nada abajo: vuelve al press de banca
    // superserie: A1, B1, A2, B2…
    S.active.items=[mk('press_banca',2),mk('remo_barra',2)]; S.active.items[0].superset='g'; S.active.items[1].superset='g'; S.active.pos=null; S.active.rest=null;
    A.wkCheck('upress_banca|0'); const s4=wkSiguiente(); out.sig4=s4&&s4.it.exId+'|'+s4.i;
    A.wkCheck('uremo_barra|0'); const s5=wkSiguiente(); out.sig5=s5&&s5.it.exId+'|'+s5.i;
    // desmarcar la última hecha: vuelve a ser la siguiente
    A.wkCheck('uremo_barra|0'); const s6=wkSiguiente(); out.sig6=s6&&s6.it.exId+'|'+s6.i;
    S.active=null; save(); return JSON.stringify(out); })()`));
  ok('descanso: tras saltarse el press de banca, «Siguiente» es la 2.ª del press militar', r.sig1 === 'press_militar|1', r.sig1);
  ok('descanso: «Pendiente» es el press de banca', r.pend1 === 'press_banca|0', r.pend1);
  ok('descanso: la pantalla grande enseña «Pendiente»', /Pendiente/.test(r.ov) && /Siguiente/i.test(r.ov), r.ov.slice(0, 160));
  ok('descanso: después del militar sigue el curl', r.sig2 === 'curl_biceps|0', r.sig2);
  ok('descanso: sin nada más abajo, «Siguiente» vuelve al ejercicio saltado y no hay «Pendiente»', r.sig3 === 'press_banca|0' && r.pend3 === 'no', r.sig3 + ' ' + r.pend3);
  ok('superserie: tras A1 viene B1 y tras B1 viene A2', r.sig4 === 'remo_barra|0' && r.sig5 === 'press_banca|1', r.sig4 + ' ' + r.sig5);
  ok('desmarcar la última serie hecha la vuelve a poner como siguiente', r.sig6 === 'remo_barra|0', r.sig6); }
ok('sin errores', !errs.length, errs.join(' | '));
console.log(res.join('\n'));
console.log(fallos ? `\n✗ ${fallos} fallos` : '\n✓ Todo correcto');
process.exit(fallos ? 1 : 0);
