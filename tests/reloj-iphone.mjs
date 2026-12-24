// 1.13 · Apple Watch, lado del iPhone (www/watch.js): simula el complemento PFWatch y comprueba lo que se manda al reloj,
// que las órdenes del reloj pasen por las mismas funciones de la app, el permiso de empezar desde el reloj (gratis / Premium),
// abrir el reloj al empezar, Ajustes › Salud › Apple Watch, idiomas y que en Android no haga nada.
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const leer = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const html = leer('www/index.html'), nat = leer('www/native.js'), rel = leer('www/watch.js');
const espera = ms => new Promise(r => setTimeout(r, ms));
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + (x || '')}`); if (!c) mal++; };

async function app(plataforma, {lang = 'es', premium = false, emparejado = true} = {}){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
    w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
  const w = dom.window; await espera(300);
  const R = {ctx: [], vivo: [], abrir: 0, oyentes: {}, usado: false};
  const PFWatch = {
    estado: async () => ({soportado: true, activo: true, emparejado, instalada: emparejado, alcanzable: emparejado}),
    contexto: async o => { R.ctx.push(JSON.parse(o.json)); return {enviado: true}; },
    enVivo: async o => { R.vivo.push(JSON.parse(o.json)); return {enviado: true}; },
    abrirReloj: async () => { R.abrir++; return {abierto: true}; },
    guardarEntreno: async o => { (R.salud = R.salud || []).push(o); return {guardado: true}; },
    addListener: (ev, fn) => { R.oyentes[ev] = fn; return {remove(){}}; }
  };
  const plug = new Proxy({}, {get: (t, k) => k === 'then' ? undefined : (...a) => Promise.resolve(k === 'addListener' ? {remove(){}} : {})});
  w.Capacitor = {isNativePlatform: () => true, getPlatform: () => plataforma,
    Plugins: new Proxy({}, {get: (t, k) => { if (k === 'PFWatch'){ R.usado = true; return PFWatch; } return plug; }}),
    registerPlugin: k => { if (k === 'PFWatch'){ R.usado = true; return PFWatch; } return plug; }};
  w.eval(`window.confetti=()=>{}; S.settings.onboarded=true; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true}); S.settings.lang='${lang}'; S.settings.checkin=false;
    S.profile=Object.assign(S.profile||{},{name:'E',age:29,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]});
    if (!S.routines.length){ const prog=generateProgram({goal:'musculo',days:3,minutes:60,level:LEVELS[1]||1,priorities:[],equip:S.settings.equip}); prog.forEach(d=>S.routines.push(newRoutine({name:d.name,items:d.items,pandaria:true,goal:'musculo',source:'pandaria'}))); }
    applyLang&&applyLang(); render();`);
  if (premium) w.eval(`window.isPremium=()=>true;`);
  try{ w.eval(nat); w.eval(rel); }catch(e){ errs.push('carga ' + e.message); }
  await espera(2000); w.eval('MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers();');
  return {w, R, errs, ord: async o => { R.oyentes.mensaje && R.oyentes.mensaje({m: JSON.stringify(o)}); await espera(250); }, ult: () => R.vivo[R.vivo.length - 1]};
}

// 1) iPhone gratis: lo que recibe el reloj
{ const {w, R, errs, ord, ult} = await app('ios');
  ok('Se usa el complemento PFWatch en iPhone', R.usado);
  const c = R.ctx[R.ctx.length - 1];
  ok('El reloj recibe las rutinas con sus ejercicios y series sugeridas', c && c.rutinas.length >= 3 && c.rutinas[0].ejercicios.length > 0 && c.rutinas[0].ejercicios[0].series.length > 0 && c.rutinas[0].ejercicios[0].series.every(s => s.reps > 0), JSON.stringify(c && c.rutinas[0]).slice(0, 300));
  ok('Cada ejercicio lleva el id de su animación (ficha del reloj)', c && c.rutinas[0].ejercicios.every(e => typeof e.ex === 'string' && e.ex.length > 1));
  ok('Idioma, Premium (no) y resumen del día', c && c.idioma === 'es' && c.premium === false && c.resumen && c.resumen.aguaObjetivo >= 1 && typeof c.resumen.racha === 'number', JSON.stringify(c && c.resumen));
  ok('Gratis: secciones fijas (ordenarlas es Premium)', c && c.secciones.join() === 'entreno,nutricion,agua,ayuno,mipandaria');
  // empezar en el iPhone → se abre el reloj y llega el entreno en vivo
  const rid = w.eval('S.routines[0].id');
  w.eval(`A.startWorkout('${rid}')`); await espera(500);
  ok('Al empezar en el iPhone se abre la app del reloj', R.abrir === 1, 'abrir=' + R.abrir);
  let v = ult();
  ok('El reloj recibe el entreno en vivo', v && v.rid === rid && v.ejercicios.length > 0 && v.ejercicios[0].series.length > 0, JSON.stringify(v).slice(0, 200));
  const e0 = v.ejercicios.find(e => e.series.some(s => !s.calent)), s0 = e0.series.find(s => !s.calent);
  await ord({c: 'hecha', uid: e0.id, i: s0.i, kg: 999, reps: 99});
  ok('«Serie hecha» desde el reloj marca la serie en el iPhone (completeSet)', w.eval(`S.active.items.find(x=>x.uid==='${e0.id}').sets[${s0.i}].done`) === true);
  ok('Gratis: el reloj no puede cambiar kilos ni repeticiones', w.eval(`(()=>{ const s=S.active.items.find(x=>x.uid==='${e0.id}').sets[${s0.i}]; return s.kg!==999 && s.reps!==99; })()`));
  v = ult();
  ok('Tras la serie, el reloj recibe el descanso', v && v.descanso && v.descanso.total > 0 && v.descanso.fin * 1000 > Date.now(), JSON.stringify(v && v.descanso));
  const fin0 = v.descanso.fin; await ord({c: 'mas30'});
  ok('+30 s desde el reloj alarga el descanso', ult().descanso && Math.round(ult().descanso.fin - fin0) === 30, JSON.stringify(ult().descanso));
  await ord({c: 'saltarDescanso'});
  ok('«Saltar» desde el reloj termina el descanso', ult().descanso === null);
  await ord({c: 'deshacer', uid: e0.id, i: s0.i});
  ok('«Deshacer» desde el reloj desmarca la serie', w.eval(`S.active.items.find(x=>x.uid==='${e0.id}').sets[${s0.i}].done`) === false);
  await ord({c: 'anadirSerie', uid: e0.id});
  ok('Gratis: el reloj no añade series', w.eval(`S.active.items.find(x=>x.uid==='${e0.id}').sets.length`) === e0.series.length);
  // 1.14 (Eddy): en modo viaje el reloj no ofrece «Guardar y actualizar rutina» y, aunque llegue «actualizar», la rutina de gym no cambia
  { w.eval('S.active=null; save(true); LAYERS.length=0; renderLayers();'); await espera(300);
    const rv = w.eval('S.routines[1].id'), antes = w.eval(`JSON.stringify(findR('${rv}').items.map(x=>x.exId))`);
    w.eval(`S.settings.viajeEq='pc'; WK_VIAJE={rid:'${rv}',eq:'pc',t:Date.now()}; A.startWorkout('${rv}')`); await espera(600);
    const vv = ult();
    ok('Modo viaje: el reloj sabe que es un entreno de viaje (sin «actualizar rutina»)', w.eval('!!(S.active&&S.active.viaje)') && vv && vv.viaje === true, JSON.stringify({act: w.eval('!!(S.active&&S.active.viaje)'), viaje: vv && vv.viaje}));
    if (w.eval('!!S.active')){ const e1 = vv.ejercicios.find(e => e.series.some(s => !s.calent)), s1 = e1.series.find(s => !s.calent);
      await ord({c: 'hecha', uid: e1.id, i: s1.i}); await ord({c: 'terminar', modo: 'actualizar'}); await espera(800); }
    ok('Modo viaje: «actualizar» desde el reloj no cambia la rutina de gimnasio', w.eval(`JSON.stringify(findR('${rv}').items.map(x=>x.exId))`) === antes);
    w.eval('S.active=null; save(true); LAYERS.length=0; renderLayers();'); await espera(300); }
  // empezar desde el reloj con la app del iPhone en segundo plano: gratis no
  w.eval('S.active=null; save(true); LAYERS.length=0; renderLayers();'); await espera(300);
  ok('Al descartar, el reloj recibe «descartado» (no guarda nada en Salud)', R.vivo.some(x => x && x.fin === 'descartado'), JSON.stringify(R.vivo.slice(-2)));
  Object.defineProperty(w.document, 'visibilityState', {get: () => 'hidden', configurable: true});
  await ord({c: 'empezar', rid});
  ok('Gratis con el iPhone en segundo plano: no empieza desde el reloj y avisa', w.eval('!S.active') && R.vivo.some(x => x && /Premium/.test(x.aviso || '')), JSON.stringify(R.vivo.slice(-3)));
  Object.defineProperty(w.document, 'visibilityState', {get: () => 'visible', configurable: true});
  const nAv = R.vivo.length; await ord({c: 'empezar', rid});
  ok('1.13 · Gratis: tampoco empieza desde el reloj con la app abierta (empieza en el iPhone y el reloj se abre solo)', w.eval('!S.active') && R.vivo.slice(nAv).some(x => x && /iPhone/.test(x.aviso || '')));
  // Ajustes
  w.eval('A.hcMenu ? A.hcMenu() : openLayer("hcMenu")'); await espera(300);
  ok('Ajustes › Salud tiene la fila «Apple Watch»', /Apple Watch/.test(w.document.getElementById('layers').textContent));
  w.eval('A.reloj()'); await espera(300);
  const t = w.document.getElementById('layers').textContent;
  ok('Pantalla Apple Watch: estado y opciones gratis', /Apple Watch conectado/.test(t) && /Entreno en vivo en el reloj/.test(t) && /Números grandes/.test(t), t.slice(0, 200));
  ok('Pantalla Apple Watch: lo Premium con candado', (t.match(/🔒/g) || []).length >= 5);
  w.eval(`A.relojTog('grandes')`); await espera(1800);
  ok('Cambiar un ajuste lo manda al reloj', R.ctx[R.ctx.length - 1].numerosGrandes === true);
  // 1.13 · aviso del candado y lo que no llega en gratis
  // 1.13 · últimos entrenos: gratis solo el último, sin detalle
  w.eval(`(()=>{ const r=S.routines[0], n=Date.now(); for (let i=0;i<3;i++){ S.sessions.push({id:'u'+i, routineId:r.id, routineName:r.name, start:n-(i+1)*864e5-3600e3, end:n-(i+1)*864e5, items:[{exId:r.items[0].exId, sets:[{t:'n',kg:40,reps:8,done:true}]}], prs:[], vol:320}); } save(true); })()`); await espera(4200);
  const ug = R.ctx[R.ctx.length - 1].ultimos;
  ok('Gratis: el reloj recibe solo el último entreno, sin detalle (nombre, cuándo y duración)', Array.isArray(ug) && ug.length === 1 && ug[0].id === 'u0' && ug[0].min === 60 && ug[0].ej === undefined && ug[0].series === undefined, JSON.stringify(ug));
  try{ w.eval(leer('www/premium.js')); }catch(e){ errs.push('premium.js ' + e.message); }
  w.eval(`S.settings.lang='es'; save();`); await espera(4200);
  const cg = R.ctx[R.ctx.length - 1];
  ok('Gratis: el reloj sabe que puede ofrecer la prueba de 3 días', cg.prueba === true);
  ok('Gratis: sin zonas de pulso en el reloj', cg.zonas === null);
  w.eval(`localStorage.setItem('pf-hubo-sub','1'); S.settings.lang='es'; save();`); await espera(4200);
  ok('Si ya tuvo una suscripción o una prueba, el reloj ya no ofrece los 3 días gratis', R.ctx[R.ctx.length - 1].prueba === false);
  w.eval(`localStorage.removeItem('pf-hubo-sub')`);
  await ord({c: 'mpExtraHecho', k: 'core', id: 'mpx-free', inicio: Date.now() / 1000 - 400, fin: Date.now() / 1000, work: 240, ejercicios: [{ex: 'plancha', s: 120}]});
  ok('Gratis: una actividad de Mi PandarIA del reloj no se guarda (es Premium)', !w.eval(`S.sessions.some(x=>x.relojId==='mpx-free')`));
  ok('Sin errores de JavaScript (iPhone gratis)', !errs.length, errs.join(' | ')); }

// 2) Premium: editar desde el reloj y empezar con el iPhone en segundo plano
{ const {w, R, errs, ord, ult} = await app('ios', {premium: true});
  const rid = w.eval('S.routines[1].id');
  Object.defineProperty(w.document, 'visibilityState', {get: () => 'hidden', configurable: true});
  await ord({c: 'empezar', rid});
  ok('Premium: empieza desde el reloj aunque el iPhone esté en segundo plano', w.eval('!!S.active') && R.abrir === 0);
  ok('Desde el reloj se empieza sin el «¿Cómo llegas hoy?» del iPhone', !/Cómo llegas hoy/.test(w.document.getElementById('modals').textContent), w.document.getElementById('modals').textContent.slice(0, 120));
  const v = ult(), e = v.ejercicios.find(x => !x.porTiempo), s = e.series.find(x => !x.calent);
  await ord({c: 'hecha', uid: e.id, i: s.i, kg: 42.5, reps: 7});
  ok('Premium: kilos y repeticiones del reloj se guardan', w.eval(`(()=>{ const x=S.active.items.find(y=>y.uid==='${e.id}'); const q=x.sets[${s.i}]; return q.done && q.reps===7 && (getEx(x.exId).mode!=='p' || q.kg===42.5); })()`));
  await ord({c: 'corregir', uid: e.id, i: s.i, reps: 9});
  ok('Premium: corregir una serie hecha desde el reloj', w.eval(`S.active.items.find(y=>y.uid==='${e.id}').sets[${s.i}].reps`) === 9);
  const n = e.series.length; await ord({c: 'anadirSerie', uid: e.id});
  ok('Premium: añadir una serie desde el reloj', w.eval(`S.active.items.find(y=>y.uid==='${e.id}').sets.length`) === n + 1);
  ok('Premium: el reloj sabe que es Premium', R.ctx[R.ctx.length - 1].premium === true);
  await ord({c: 'sesion', on: true});
  ok('El reloj avisa de su sesión de Salud: el iPhone no escribirá calorías estimadas', w.eval('window.__pfRelojSesion === true && S.active.relojAW === true'));
  w.eval(`S.active.items.forEach(it=>it.sets.forEach(s=>{ s.done=true; if(s.reps==null) s.reps=s.sr||8; if(s.time==null) s.time=s.st||30; if(s.kg==null) s.kg=s.sk||0; })); S.active.intensity=8; finishWorkout('normal'); LAYERS.length=0; MODALS.length=0; renderLayers(); renderModals();`); await espera(600);
  ok('Al guardar el entreno, el reloj recibe «guardado» (guarda su sesión en Salud)', R.vivo.some(x => x && x.fin === 'guardado'), JSON.stringify(R.vivo.slice(-2)));
  const fin = R.vivo.find(x => x && x.fin === 'guardado');
  ok('1.13.2: con «guardado» el reloj recibe el esfuerzo (1–10) para guardarlo en Fitness con su entreno', fin && fin.esf === 8, JSON.stringify(fin && fin.esf));
  ok('Premium: con «guardado» llega el resumen (puntos ganados, récords y comparación)', fin && fin.res && typeof fin.res.puntos === 'number' && Array.isArray(fin.res.prs) && fin.res.comp && fin.res.comp.min >= 0, JSON.stringify(fin && fin.res).slice(0, 200));
  // últimos entrenos (Premium): hasta 10 con detalle, y el pulso, las calorías y las zonas que mide el reloj
  w.eval(`(()=>{ const r=S.routines[0], n=Date.now(); for (let i=0;i<12;i++){ S.sessions.push({id:'p'+i, routineId:r.id, routineName:r.name, start:n-(i+2)*864e5-3000e3, end:n-(i+2)*864e5, items:[{exId:r.items[0].exId, sets:[{t:'c',kg:20,reps:10,done:true},{t:'n',kg:50,reps:8,done:true},{t:'n',kg:52.5,reps:6,done:true}]}], prs:[{exId:r.items[0].exId,kg:52.5,reps:6}], vol:820}); } save(true); })()`);
  const s0start = w.eval(`S.sessions.find(x=>x.id==='p0').start`);
  await ord({c: 'sesionDatos', inicio: s0start / 1000, kcal: 287.4, pulso: 131, zonas: [60, 300, 900, 600, 30]}); await espera(4200);
  const up = R.ctx[R.ctx.length - 1].ultimos, u0 = up[0];
  ok('Premium: el reloj recibe los 10 últimos entrenos', Array.isArray(up) && up.length === 10, String(up && up.length));
  ok('Premium: cada uno con series, volumen, récords y ejercicios con sus series (sin calentamiento)', up.every(u => u.series >= 1 && Array.isArray(u.ej) && u.ej.every(e => e.s.every(z => z.length === 3)))
    && up.some(u => u.prs && u.prs.length && u.ej[0].s.length === 2 && u.ej[0].s[0][0] === 50), JSON.stringify(up.find(u => /^p/.test(u.id))).slice(0, 220));
  ok('Premium: el pulso, las calorías y las zonas del reloj quedan en el entreno y salen en el detalle', u0.kcal === 287 && u0.pulso === 131 && u0.zonas && u0.zonas[2] === 900, JSON.stringify(u0).slice(0, 220));
  ok('Lo que se manda al reloj cabe holgado con los 10 entrenos (menos de 48 KB)', JSON.stringify(R.ctx[R.ctx.length - 1]).length < 48000, String(JSON.stringify(R.ctx[R.ctx.length - 1]).length));
  // zonas de pulso: Tanaka (2001) por la edad y Karvonen con pulso en reposo
  const z0 = R.ctx[R.ctx.length - 1].zonas;
  ok('Premium: zonas de pulso por la edad (Tanaka: 208 − 0,7 × 29 = 188; Z1 desde el 50 %)', z0 && z0.max === 188 && z0.lim.length === 5 && z0.lim[0] === 94 && z0.lim[4] === 169, JSON.stringify(z0));
  w.eval(`S.settings.watch.fcReposo=60; save();`); await espera(4200);
  const z1 = R.ctx[R.ctx.length - 1].zonas;
  ok('Premium: con pulso en reposo, zonas por Karvonen (60 + 50 % × 128 = 124)', z1 && z1.lim[0] === 124 && z1.lim[4] === 175, JSON.stringify(z1));
  w.eval(`A.reloj(); A.relojPro('zonas')`); await espera(300);
  const tz = w.document.getElementById('layers').textContent;
  ok('Ajustes › Apple Watch › Zonas de pulso: interruptor, pulsos, las 5 zonas y la fuente', /Zonas en el reloj/.test(tz) && /Z5/.test(tz) && /Tanaka/.test(tz) && /Karvonen/.test(tz), tz.slice(0, 160));
  w.eval(`A.relojZTog()`); await espera(4200);
  ok('Apagar las zonas: el reloj deja de recibirlas', R.ctx[R.ctx.length - 1].zonas === null);
  w.eval(`A.relojZTog(); LAYERS.length=0; renderLayers();`);
  // 1.13 · entrenos del iPhone a Salud como ENTRENO (Premium), y no si lo midió el reloj o vino de Salud
  w.eval(`S.settings.hc=Object.assign(S.settings.hc||{},{on:true,writeWorkouts:true}); window.__pfRelojSesion=false; save();`);
  const n0s = (R.salud || []).length, ahora = Date.now();
  w.eval(`PF_guardarEnSalud({id:'s1', routineId:'r', routineName:'Pierna', start:${ahora - 3600e3}, end:${ahora}, intensity:7, items:[]});
    PF_guardarEnSalud({id:'s2', routineId:'__int', routineName:'Mi PandarIA · Yoga', start:${ahora - 600e3}, end:${ahora}, intensity:5, mp:{k:'yoga'}, items:[]});
    PF_guardarEnSalud({id:'s3', routineId:'__cardio', routineName:'Correr', start:${ahora - 1800e3}, end:${ahora}, intensity:6, cardio:{act:'correr_cinta'}, items:[]});
    PF_guardarEnSalud({id:'s4', routineId:'r', routineName:'Reloj', start:${ahora - 3600e3}, end:${ahora}, relojAW:true, items:[]});
    PF_guardarEnSalud({id:'s5', routineId:'__cardio', routineName:'De Salud', start:${ahora - 3600e3}, end:${ahora}, ext:{src:'salud'}, items:[]});`);
  await espera(200);
  const gs = (R.salud || []).slice(n0s);
  ok('Premium en iPhone: el entreno se guarda en Salud como entreno (fuerza, yoga, correr) con calorías', gs.length === 3 && gs[0].tipo === 'fuerza' && gs[0].kcal > 0 && gs[0].id === 's1' && gs[1].tipo === 'yoga' && gs[2].tipo === 'correr', JSON.stringify(gs).slice(0, 220));
  ok('1.13.2: el esfuerzo de «¿Cómo te fue hoy?» (1–10) va con el entreno a Salud y Fitness', gs.length === 3 && gs[0].esfuerzo === 7 && gs[1].esfuerzo === 5 && gs[2].esfuerzo === 6, JSON.stringify(gs.map(x => x.esfuerzo)));
  ok('Lo que midió el Apple Watch o vino de Salud no se vuelve a guardar en Salud', !gs.some(x => x.id === 's4' || x.id === 's5'));
  w.eval(`window.__pfRelojSesion=true; PF_guardarEnSalud({id:'s6', routineId:'r', routineName:'Con reloj', start:${ahora - 3600e3}, end:${ahora}, items:[]}); window.__pfRelojSesion=false;`); await espera(100);
  ok('Con la sesión del reloj en marcha, el iPhone no guarda el entreno en Salud (lo guarda el reloj)', !(R.salud || []).some(x => x.id === 's6'));
  // 1.13 · el ayuno en violeta, como en el reloj
  w.eval(`const f=nut().fast; f.screened=true; f.blocked=false; f.active=null; save(); LAYERS.length=0; renderLayers(); A.tab('nutricion'); A.nseg('ayuno');`); await espera(400);
  const bAy = w.document.querySelector('[data-a="fastStart"]');
  ok('El ayuno usa el violeta (#B77AFF) en el botón de empezar', !!bAy && bAy.classList.contains('ayu') && /--ayu:#b77aff/.test(w.document.documentElement.outerHTML.slice(0, 20000)));
  w.eval(`nut().fast.active={start:Date.now()-3600e3, goalH:16}; save(); render();`); await espera(300);
  const ring = w.document.querySelector('.fring');
  ok('El anillo del ayuno en curso es violeta', !!ring && /var\(--ayu\)/.test(ring.getAttribute('style') || ''), ring && ring.getAttribute('style'));
  w.eval(`nut().fast.active=null; save(); A.tab('rutinas');`);
  // secciones del reloj (Premium): esconder y ordenar; Entreno siempre se ve
  w.eval(`A.reloj(); A.relojPro('secciones')`); await espera(300);
  ok('Ajustes › Apple Watch › Secciones del reloj: las 5 secciones con subir, bajar y mostrar', /Secciones del reloj/.test(w.document.getElementById('layers').textContent) && w.document.querySelectorAll('[data-a="relojSecMover"]').length === 10 && w.document.querySelectorAll('[data-a="relojSecVer"]').length === 4);
  w.eval(`A.relojSecVer('ayuno'); A.relojSecMover('agua|-1'); A.relojSecVer('entreno');`); await espera(4200);
  const sc = R.ctx[R.ctx.length - 1].secciones;
  ok('Premium: el reloj recibe las secciones en tu orden y sin las escondidas (Entreno no se puede esconder)', JSON.stringify(sc) === JSON.stringify(['entreno', 'agua', 'nutricion', 'mipandaria']), JSON.stringify(sc));
  w.eval(`LAYERS.length=0; renderLayers();`);
  ok('Sin errores de JavaScript (Premium)', !errs.length, errs.join(' | ')); }

// 2d) 1.13 · Mi PandarIA en el reloj (fase 5): lo que llega en gratis y en Premium, y actividades hechas en el reloj
for (const premium of [false, true]){
  const {w, R, errs, ord} = await app('ios', {premium});
  const pre = premium ? 'Premium' : 'Gratis';
  w.eval(`mpS().unl=dayKey(); MP_MEMO=null; save();`); await espera(4200);
  const m = R.ctx[R.ctx.length - 1].mipandaria || {};
  ok(`${pre}: Mi PandarIA llega al reloj con rango, escudo, progreso, puntos de hoy y racha`, m.abierta && m.rango && m.rango.txt && /^#/.test(m.rango.color) && m.rango.pct >= 0 && typeof m.puntos === 'number' && m.max === 150 && typeof m.racha === 'number', JSON.stringify(m).slice(0, 220));
  ok(`${pre}: las actividades de hoy llegan ${premium ? 'con sus fases para hacerlas en el reloj' : 'sin fases (se ven con candado)'}`, Array.isArray(m.actividades) && m.actividades.length >= 1 && m.actividades.every(a => premium ? Array.isArray(a.fases) && a.fases.some(f => f.t === 'work' && f.ex) : a.fases === undefined), String(JSON.stringify(m.actividades)).slice(0, 200));
  ok(`${pre}: misiones con su progreso ${premium ? 'llegan' : 'no llegan (Premium)'}`, premium ? (Array.isArray(m.retos) && m.retos.length >= 2 && Array.isArray(m.hoy) && m.hoy.some(x => x.k === 'entreno')) : (m.retos === undefined && m.hoy === undefined));
  if (premium){
    const a = m.actividades[0], work = a.fases.filter(f => f.t === 'work').reduce((x, f) => x + f.s, 0), n0 = w.eval('S.sessions.length'), nV = R.vivo.length;
    const ejs = a.fases.filter(f => f.t === 'work').map(f => ({ex: f.ex, s: f.s}));
    await ord({c: 'mpExtraHecho', k: a.k, id: 'mpx-1', inicio: Date.now() / 1000 - work - 60, fin: Date.now() / 1000, work, ejercicios: ejs});
    await ord({c: 'mpExtraHecho', k: a.k, id: 'mpx-1', inicio: Date.now() / 1000 - work - 60, fin: Date.now() / 1000, work, ejercicios: ejs});
    ok('Premium: la actividad hecha en el reloj entra una sola vez en el historial y cuenta para Mi PandarIA', w.eval('S.sessions.length') === n0 + 1 && w.eval(`(()=>{ const s=S.sessions.find(x=>x.relojId==='mpx-1'); return !!s && s.routineId==='__int' && s.mp && s.mp.ok && s.mp.k==='${a.k}' && s.items.length>0; })()`));
    ok('Premium: el reloj recibe los puntos ganados con la actividad', R.vivo.slice(nV).some(x => x && x.res && x.res.para === 'mpx-1' && x.res.puntos > 0), JSON.stringify(R.vivo.slice(nV)).slice(0, 200));
    w.eval(`MP_MEMO=null; save();`); await espera(4200);
    const m2 = R.ctx[R.ctx.length - 1].mipandaria;
    ok('Premium: la actividad sale como hecha en el reloj', m2.actividades.some(x => x.k === a.k && x.hecha), JSON.stringify(m2.actividades));
  }
  w.eval(`S.settings.mpOff=true; save();`); await espera(4200);
  ok(`${pre}: con Mi PandarIA oculta, el reloj lo sabe`, (R.ctx[R.ctx.length - 1].mipandaria || {}).visible === false);
  ok(`Sin errores de JavaScript (Mi PandarIA, ${pre})`, !errs.length, errs.join(' | '));
}

// 2b) 1.13 · terminar desde el reloj (con modo), órdenes viejas en cola y entrenos hechos solo con el reloj
{ const {w, R, errs, ord, ult} = await app('ios', {premium: true});
  const rid = w.eval('S.routines[0].id'), n0 = w.eval('S.sessions.length');
  await ord({c: 'empezar', rid, t: Date.now() / 1000 - 3600});
  ok('Un «empezar» que llega una hora tarde (en cola con la app cerrada) no arranca nada', !w.eval('!!S.active'));
  await ord({c: 'empezar', rid, t: Date.now() / 1000});
  ok('Un «empezar» reciente sí empieza', w.eval('!!S.active'));
  const v = ult(), e = v.ejercicios.find(x => !x.porTiempo), s = e.series.find(x => !x.calent);
  await ord({c: 'hecha', uid: e.id, i: s.i, kg: 40, reps: 8, t: Date.now() / 1000});
  await ord({c: 'terminar', modo: 'guardar', t: Date.now() / 1000}); await espera(300);
  ok('Terminar desde el reloj con «Guardar»: se guarda sin preguntar en el iPhone', !w.eval('!!S.active') && w.eval('S.sessions.length') === n0 + 1);
  await ord({c: 'empezar', rid, t: Date.now() / 1000});
  await ord({c: 'terminar', modo: 'descartar', t: Date.now() / 1000}); await espera(300);
  ok('Terminar desde el reloj con «Descartar»: no se guarda nada', !w.eval('!!S.active') && w.eval('S.sessions.length') === n0 + 1);
  const r = w.eval(`JSON.stringify((()=>{ const r=S.routines[0]; return {id:r.id, it:r.items.map(i=>({uid:i.uid, ex:getEx(i.exId).id, t:getEx(i.exId).mode}))}; })())`), RR = JSON.parse(r);
  const ses = {id: 'abc-123', rid: RR.id, nombre: 'X', inicio: Date.now() / 1000 - 3000, fin: Date.now() / 1000 - 600,
    ejercicios: RR.it.map(i => ({id: i.uid, ex: i.ex, nombre: i.ex, porTiempo: i.t === 't', series: [{kg: 20, reps: i.t === 't' ? 45 : 10, hecha: true, calent: false}, {kg: 20, reps: 10, hecha: false, calent: false}]}))};
  await ord({c: 'sesionReloj', s: ses, t: Date.now() / 1000 - 7200});
  ok('Entreno hecho solo con el reloj: llega aunque sea horas después y entra en el historial', w.eval('S.sessions.length') === n0 + 2 && w.eval(`S.sessions.some(x=>x.relojId==='abc-123' && x.relojAW && !x.reloj && x.items.every(i=>i.sets.length===1))`));
  await ord({c: 'sesionReloj', s: ses});
  ok('El mismo entreno del reloj no se guarda dos veces', w.eval('S.sessions.length') === n0 + 2);
  await ord({c: 'empezar', rid, t: Date.now() / 1000});
  const v2 = ult(), e2 = v2.ejercicios.find(x => !x.porTiempo && x.series.length > 1), s2 = e2.series.find(x => !x.calent);
  await ord({c: 'hecha', uid: e2.id, i: s2.i, kg: 30, reps: 9, t: Date.now() / 1000 - 600});
  ok('Una serie marcada en el reloj sin cobertura se guarda aunque llegue 10 min tarde', w.eval(`S.active.items.find(y=>y.uid==='${e2.id}').sets[${s2.i}].done===true`));
  const nS = e2.series.length; await ord({c: 'borrarSerie', uid: e2.id, i: nS - 1, t: Date.now() / 1000});
  ok('Premium: borrar una serie desde el reloj', w.eval(`S.active.items.find(y=>y.uid==='${e2.id}').sets.length`) === nS - 1);
  await ord({c: 'mas30', t: Date.now() / 1000 - 600});
  await ord({c: 'terminar', modo: 'descartar', t: Date.now() / 1000}); await espera(300);
  ok('Sin errores de JavaScript (terminar y sin iPhone)', !errs.length, errs.join(' | ')); }

// 2c) 1.13 · Agua, ayuno y comidas desde el reloj (gratis y Premium), con su hora real y sin repetirse
for (const premium of [false, true]){
  const {w, R, errs, ord} = await app('ios', {premium});
  const pre = premium ? 'Premium' : 'Gratis';
  const ctx = () => R.ctx[R.ctx.length - 1] || {};
  await espera(1700);
  const c0 = ctx();
  ok(`${pre}: el reloj recibe el agua (ml, meta, vaso), el ayuno y la nutrición del día`, c0.agua && c0.agua.meta > 0 && c0.agua.vaso && c0.agua.vaso.ml > 0 && c0.ayuno && Array.isArray(c0.ayuno.planes) && c0.nutricion && Array.isArray(c0.nutricion.comidas) && c0.nutricion.comidas.length === 5, JSON.stringify({a: c0.agua, n: !!c0.nutricion}).slice(0, 200));
  ok(`${pre}: calorías que quedan y comidas para apuntar solo en Premium`, premium ? (c0.nutricion.alimentos !== undefined) : (c0.nutricion.alimentos === undefined && c0.resumen.kcalQuedan === undefined && typeof c0.resumen.kcalHoy === 'number'));
  ok(`${pre}: otras bebidas para el reloj ${premium ? 'llegan (café, té…)' : 'no llegan (Premium)'}`, premium ? (Array.isArray(c0.agua.bebidas) && c0.agua.bebidas.length >= 4 && c0.agua.bebidas.every(b => b.id && b.n && b.pors.length)) : c0.agua.bebidas === undefined);
  ok(`${pre}: lo que se manda al reloj cabe holgado (menos de 48 KB)`, JSON.stringify(c0).length < 48000, String(JSON.stringify(c0).length));
  const ml0 = w.eval('waterToday()'), vaso = c0.agua.vaso.ml;
  // apuntado hace 30 min; cerca de la medianoche, menos (si no, cuenta para ayer, que es lo correcto, y la prueba fallaba de noche)
  const sm = +w.eval('(Date.now()-new Date(new Date().setHours(0,0,0,0)).getTime())/1000'), off = sm > 2000 ? 1800 : Math.max(5, Math.floor(sm / 2));
  await ord({c: 'agua', ml: vaso, id: 'a1', t: Date.now() / 1000 - off});
  await ord({c: 'agua', ml: vaso, id: 'a1', t: Date.now() / 1000 - off});
  ok(`${pre}: un vaso desde el reloj suma una sola vez aunque llegue repetido, con la hora en que se apuntó`, w.eval('waterToday()') === ml0 + vaso && w.eval(`(nut().waterLog[dayKey()]||[]).some(x=>x.w==='a1' && Date.now()-x.t>${off * 1000 - 100000})`));
  await ord({c: 'agua', ml: 333, id: 'a2', t: Date.now() / 1000});
  ok(`${pre}: otra cantidad desde el reloj ${premium ? 'sí se suma' : 'no se suma (es Premium)'}`, w.eval('waterToday()') === ml0 + vaso + (premium ? 333 : 0));
  await ord({c: 'aguaDeshacer', ref: 'a1', id: 'd1', t: Date.now() / 1000});
  ok(`${pre}: deshacer el vaso desde el reloj lo quita`, w.eval('waterToday()') === ml0 + (premium ? 333 : 0));
  // ayuno: preparado (cuestionario hecho), empezar gratis, terminar solo Premium
  w.eval(`const f=nut().fast; f.screened=true; f.blocked=false; f.plan='16:8'; f.active=null; save();`);
  await ord({c: 'ayunoEmpezar', id: 'f1', t: Date.now() / 1000 - 3600});
  ok(`${pre}: empezar el ayuno desde el reloj (con la hora en que se tocó)`, w.eval(`!!nut().fast.active && Math.abs(Date.now()-3600000-nut().fast.active.start)<5000 && nut().fast.active.goalH===16`));
  await ord({c: 'ayunoTerminar', id: 'f2', t: Date.now() / 1000});
  ok(`${pre}: terminar el ayuno desde el reloj ${premium ? 'lo guarda en el historial' : 'no se puede (solo en el iPhone)'}`, premium ? w.eval(`!nut().fast.active && nut().fast.history.length>0`) : w.eval(`!!nut().fast.active`));
  w.eval(`nut().fast.active=null; nut().fast.screened=false; save();`);
  const nAv = R.vivo.length; await ord({c: 'ayunoEmpezar', id: 'f3', t: Date.now() / 1000});
  ok(`${pre}: sin el cuestionario del ayuno hecho, el reloj avisa de configurarlo en el iPhone y no empieza`, !w.eval('!!nut().fast.active') && w.eval('PF_watchDebug().contexto').rechazos.some(x => x.id === 'f3' && x.txt));
  // comidas
  const fid = w.eval(`Object.values(ALIM).find(f=>/^Banana|^Plátano/.test(f.n)).id`), n0 = w.eval(`dayItems(dayKey()).length`);
  await ord({c: 'comida', fid, gr: 120, por: '1 unidad', q: 1, m: 'merienda', id: 'c1', t: Date.now() / 1000});
  await ord({c: 'comida', fid, gr: 120, por: '1 unidad', q: 1, m: 'merienda', id: 'c1', t: Date.now() / 1000});
  ok(`${pre}: apuntar una comida desde el reloj ${premium ? 'la añade una sola vez a la merienda' : 'no se puede (es Premium)'}`, premium ? (w.eval(`dayItems(dayKey()).length`) === n0 + 1 && w.eval(`dayItems(dayKey()).some(e=>e.w==='c1'&&e.m==='merienda'&&e.gr===120)`)) : w.eval(`dayItems(dayKey()).length`) === n0);
  if (premium){ await ord({c: 'comidaDeshacer', ref: 'c1', id: 'c2', t: Date.now() / 1000}); ok('Premium: deshacer la comida desde el reloj la quita', w.eval(`dayItems(dayKey()).length`) === n0);
    const a0 = w.eval('waterToday()'); await ord({c: 'comida', fid: '14209', gr: 240, por: '1 taza', q: 1, m: 'desayuno', id: 'b1', t: Date.now() / 1000});
    ok('Premium: un café apuntado desde el reloj cuenta como agua, igual que en el iPhone', w.eval('waterToday()') > a0, `${a0} → ${w.eval('waterToday()')}`); }
  ok(`Sin errores de JavaScript (agua, ayuno y comidas, ${pre})`, !errs.length, errs.join(' | '));
}

// 3) Inglés y portugués
for (const l of ['en', 'pt']){ const {w, R, errs} = await app('ios', {lang: l});
  const c = R.ctx[R.ctx.length - 1];
  ok(`${l}: el reloj recibe el idioma y los nombres traducidos`, c && c.idioma === l && c.rutinas[0].ejercicios.some(e => e.nombre !== w.eval(`getEx(S.routines[0].items[0].exId).n`)), JSON.stringify(c && c.rutinas[0].ejercicios.slice(0, 2)));
  w.eval('A.reloj()'); await espera(300);
  const t = w.document.getElementById('layers').textContent;
  ok(`${l}: pantalla Apple Watch traducida`, l === 'en' ? /Live workout on your watch/.test(t) : /Treino ao vivo no relógio/.test(t), t.slice(0, 160));
  ok(`${l}: sin errores`, !errs.length, errs.join(' | ')); }

// 4) Sin reloj emparejado: no se manda nada y se explica
{ const {w, R, errs} = await app('ios', {emparejado: false});
  ok('Sin reloj: no se mandan datos', R.ctx.length === 0);
  w.eval(`A.startWorkout(S.routines[0].id)`); await espera(400);
  ok('Sin reloj: no intenta abrirlo', R.abrir === 0);
  w.eval('LAYERS.length=0; renderLayers(); A.reloj()'); await espera(300);
  ok('Sin reloj: la pantalla lo explica', /No hay un Apple Watch emparejado/.test(w.document.getElementById('layers').textContent));
  ok('Sin reloj: sin errores', !errs.length, errs.join(' | ')); }

// 5) Android: nada
{ const {R, errs} = await app('android');
  ok('Android: no usa el complemento del reloj', !R.usado && !R.ctx.length);
  ok('Android: sin errores', !errs.length, errs.join(' | ')); }

// 5b) 1.13 · serie marcada en el reloj con el iPhone dormido: el descanso de cada serie viaja al reloj y, si la orden llega tarde,
// el descanso del iPhone cuenta desde que se marcó en el reloj (antes el reloj pasaba a la serie siguiente sin descanso)
{ const {w, R, errs, ord, ult} = await app('ios', {premium: true});
  const rid = w.eval('S.routines[0].id'); w.eval(`A.startWorkout('${rid}')`); await espera(500);
  let v = ult(); const e0 = v.ejercicios.find(e => e.series.filter(s => !s.calent).length >= 2), s0 = e0.series.find(s => !s.calent);
  const plan = w.eval(`restFor(S.active.items.find(x=>x.uid==='${e0.id}'), ${s0.i})`);
  ok('Cada serie lleva su descanso para el reloj (d)', v.ejercicios.every(e => e.series.every(s => typeof s.d === 'number')) && s0.d === plan, JSON.stringify(s0) + ' plan ' + plan);
  w.eval(`(()=>{ const it=S.active.items[0], sig=S.active.items[1]; if (sig){ it.superset='g1'; sig.superset='g1'; } save(); refreshTop(); })()`); await espera(400);
  v = ult(); ok('Dentro de una superserie el descanso para el reloj es 0', v.ejercicios[0].series.every(s => s.d === 0), JSON.stringify(v.ejercicios[0].series.map(s => s.d)));
  w.eval(`S.active.items.forEach(it=>delete it.superset); save(); refreshTop();`); await espera(400);
  const t0 = Date.now() / 1000 - 40; await ord({c: 'hecha', uid: e0.id, i: s0.i, t: t0});
  v = ult(); const queda = v.descanso ? v.descanso.fin - Date.now() / 1000 : null;
  ok('Orden «hecha» que llega 40 s tarde: el descanso cuenta desde que se marcó en el reloj', plan > 45 && v.descanso && Math.abs(queda - (plan - 40)) < 3, `plan ${plan} · queda ${queda}`);
  const s1 = e0.series.filter(s => !s.calent)[1]; await ord({c: 'hecha', uid: e0.id, i: s1.i, t: Date.now() / 1000 - plan - 60});
  ok('Si llega más tarde que todo el descanso, no queda descanso en el iPhone', ult().descanso === null, JSON.stringify(ult().descanso));
  ok('Sin errores', !errs.length, errs.join(' | ')); }

// 6) Complemento nativo
const sw = leer('plugins/pandaria-watch/ios/Sources/PFWatchPlugin/PFWatchPlugin.swift'), pk = JSON.parse(leer('package.json'));
ok('Complemento: WatchConnectivity + abrir el reloj con HealthKit', /WCSession/.test(sw) && /startWatchApp/.test(sw) && /@objc\(PFWatchPlugin\)/.test(sw));
ok('Complemento instalado como paquete local', pk.dependencies['pandaria-watch'] === 'file:plugins/pandaria-watch');

res.forEach(l => console.log(l));
console.log(mal ? `\n✗ ${mal} fallo(s)` : '\n✓ Todo correcto');
process.exit(mal ? 1 : 0);
