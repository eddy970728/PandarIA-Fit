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
  // empezar desde el reloj con la app del iPhone en segundo plano: gratis no
  w.eval('S.active=null; save(true); LAYERS.length=0; renderLayers();'); await espera(300);
  ok('Al descartar, el reloj recibe «descartado» (no guarda nada en Salud)', R.vivo.some(x => x && x.fin === 'descartado'), JSON.stringify(R.vivo.slice(-2)));
  Object.defineProperty(w.document, 'visibilityState', {get: () => 'hidden', configurable: true});
  await ord({c: 'empezar', rid});
  ok('Gratis con el iPhone en segundo plano: no empieza desde el reloj y avisa', w.eval('!S.active') && R.vivo.some(x => x && /iPhone/.test(x.aviso || '')), JSON.stringify(R.vivo.slice(-3)));
  Object.defineProperty(w.document, 'visibilityState', {get: () => 'visible', configurable: true});
  w.eval('S.settings.checkin=true'); const antes = R.abrir; await ord({c: 'empezar', rid});
  ok('Desde el reloj se empieza sin el «¿Cómo llegas hoy?» del iPhone', !/Cómo llegas hoy/.test(w.document.getElementById('modals').textContent), w.document.getElementById('modals').textContent.slice(0, 120));
  ok('Gratis con la app abierta: empieza desde el reloj (sin volver a abrir el reloj)', w.eval('!!S.active') && R.abrir === antes, 'abrir ' + antes + '→' + R.abrir);
  // Ajustes
  w.eval('A.hcMenu ? A.hcMenu() : openLayer("hcMenu")'); await espera(300);
  ok('Ajustes › Salud tiene la fila «Apple Watch»', /Apple Watch/.test(w.document.getElementById('layers').textContent));
  w.eval('A.reloj()'); await espera(300);
  const t = w.document.getElementById('layers').textContent;
  ok('Pantalla Apple Watch: estado y opciones gratis', /Apple Watch conectado/.test(t) && /Entreno en vivo en el reloj/.test(t) && /Números grandes/.test(t), t.slice(0, 200));
  ok('Pantalla Apple Watch: lo Premium con candado', (t.match(/🔒/g) || []).length >= 5);
  w.eval(`A.relojTog('grandes')`); await espera(1800);
  ok('Cambiar un ajuste lo manda al reloj', R.ctx[R.ctx.length - 1].numerosGrandes === true);
  ok('Sin errores de JavaScript (iPhone gratis)', !errs.length, errs.join(' | ')); }

// 2) Premium: editar desde el reloj y empezar con el iPhone en segundo plano
{ const {w, R, errs, ord, ult} = await app('ios', {premium: true});
  const rid = w.eval('S.routines[1].id');
  Object.defineProperty(w.document, 'visibilityState', {get: () => 'hidden', configurable: true});
  await ord({c: 'empezar', rid});
  ok('Premium: empieza desde el reloj aunque el iPhone esté en segundo plano', w.eval('!!S.active') && R.abrir === 0);
  const v = ult(), e = v.ejercicios.find(x => !x.porTiempo), s = e.series.find(x => !x.calent);
  await ord({c: 'hecha', uid: e.id, i: s.i, kg: 42.5, reps: 7});
  ok('Premium: kilos y repeticiones del reloj se guardan', w.eval(`(()=>{ const x=S.active.items.find(y=>y.uid==='${e.id}'); const q=x.sets[${s.i}]; return q.done && q.reps===7 && (getEx(x.exId).mode!=='p' || q.kg===42.5); })()`));
  await ord({c: 'corregir', uid: e.id, i: s.i, reps: 9});
  ok('Premium: corregir una serie hecha desde el reloj', w.eval(`S.active.items.find(y=>y.uid==='${e.id}').sets[${s.i}].reps`) === 9);
  const n = e.series.length; await ord({c: 'anadirSerie', uid: e.id});
  ok('Premium: añadir una serie desde el reloj', w.eval(`S.active.items.find(y=>y.uid==='${e.id}').sets.length`) === n + 1);
  ok('Premium: el reloj sabe que es Premium', R.ctx[R.ctx.length - 1].premium === true);
  await ord({c: 'sesion', on: true});
  ok('El reloj avisa de su sesión de Salud: el iPhone no escribirá calorías estimadas', w.eval('window.__pfRelojSesion === true && S.active.reloj === true'));
  w.eval(`S.active.items.forEach(it=>it.sets.forEach(s=>{ s.done=true; if(s.reps==null) s.reps=s.sr||8; if(s.time==null) s.time=s.st||30; if(s.kg==null) s.kg=s.sk||0; })); finishWorkout('normal'); LAYERS.length=0; MODALS.length=0; renderLayers(); renderModals();`); await espera(600);
  ok('Al guardar el entreno, el reloj recibe «guardado» (guarda su sesión en Salud)', R.vivo.some(x => x && x.fin === 'guardado'), JSON.stringify(R.vivo.slice(-2)));
  ok('Sin errores de JavaScript (Premium)', !errs.length, errs.join(' | ')); }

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
  ok('Entreno hecho solo con el reloj: llega aunque sea horas después y entra en el historial', w.eval('S.sessions.length') === n0 + 2 && w.eval(`S.sessions.some(x=>x.relojId==='abc-123' && x.reloj && x.items.every(i=>i.sets.length===1))`));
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

// 6) Complemento nativo
const sw = leer('plugins/pandaria-watch/ios/Sources/PFWatchPlugin/PFWatchPlugin.swift'), pk = JSON.parse(leer('package.json'));
ok('Complemento: WatchConnectivity + abrir el reloj con HealthKit', /WCSession/.test(sw) && /startWatchApp/.test(sw) && /@objc\(PFWatchPlugin\)/.test(sw));
ok('Complemento instalado como paquete local', pk.dependencies['pandaria-watch'] === 'file:plugins/pandaria-watch');

res.forEach(l => console.log(l));
console.log(mal ? `\n✗ ${mal} fallo(s)` : '\n✓ Todo correcto');
process.exit(mal ? 1 : 0);
