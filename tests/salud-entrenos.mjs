// 1.12 · Entrenos de Salud en iPhone: los del Apple Watch u otras apps entran en Mi historial, sin duplicar ni meter lo que no toca.
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const leer = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const html = leer('www/index.html'), nat = leer('www/native.js');
const espera = ms => new Promise(r => setTimeout(r, ms));
const ahora = Date.now(), iso = t => new Date(t).toISOString(), H = h => ahora - h * 3600000;
async function app(plataforma, wks, hc, nHr){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
    w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
  const w = dom.window; await espera(300);
  const P = {pedidos: [], consultas: 0};
  const Health = {
    isAvailable: async () => ({available: true}),
    requestAuthorization: async o => { P.pedidos.push(o); return {}; },
    queryAggregated: async () => ({samples: []}),
    readSamples: async o => o.dataType === 'heartRate' ? ({samples: (nHr ? Array.from({length: nHr}, (_, i) => 98 + (i % 9)) : [150, 152, 148, 151]).map(v => ({startDate: o.startDate, endDate: o.startDate, value: v}))}) : ({samples: []}),
    queryWorkouts: async o => { P.consultas++; const a = Date.parse(o.startDate), b = Date.parse(o.endDate); return {workouts: (wks || []).filter(x => Date.parse(x.startDate) >= a && Date.parse(x.endDate) <= b)}; }
  };
  const plug = new Proxy({}, {get: (t, k) => k === 'then' ? undefined : (...a) => Promise.resolve(k === 'addListener' ? {remove(){}} : {})});
  w.Capacitor = {isNativePlatform: () => true, getPlatform: () => plataforma, Plugins: new Proxy({}, {get: (t, k) => k === 'Health' ? Health : plug}), registerPlugin: k => k === 'Health' ? Health : plug};
  w.eval(`window.confetti=()=>{}; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'E',age:29,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]}); S.settings.hc=${JSON.stringify(hc || {})};`);
  try{ w.eval(nat); }catch(e){ errs.push('native ' + e.message); }
  await espera(500);
  w.eval(`MODALS.length=0; renderModals();`);
  return {w, P, errs};
}
const wk = (tipo, hIni, min, fuente, extra) => Object.assign({workoutType: tipo, startDate: iso(H(hIni)), endDate: iso(H(hIni) + min * 60000), duration: min * 60, sourceName: fuente, sourceId: fuente === 'PandarIA Fit' ? 'com.pandaria.fit' : 'com.apple.health.' + fuente.replace(/\W/g, ''), platformId: 'id-' + tipo + '-' + hIni + '-' + fuente, totalEnergyBurned: min * 10, totalDistance: tipo === 'running' ? min * 170 : undefined}, extra || {});
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + (x || '')}`); if (!c) mal++; };

const WKS = [
  wk('running', 24, 45, 'Apple Watch de Eddy'),                       // carrera de ayer: entra
  wk('running', 24, 44, 'Strava'),                                     // la misma carrera desde Strava: no se duplica
  wk('walking', 30, 3, 'Apple Watch de Eddy'),                         // 3 min: fuera
  wk('traditionalStrengthTraining', 50, 40, 'PandarIA Fit'),           // de la propia app: fuera
  wk('cooldown', 48, 15, 'Apple Watch de Eddy'),                       // vuelta a la calma: fuera
  wk('yoga', 70, 30, 'Apple Watch de Eddy'),                           // yoga: entra
  wk('cycling', 100, 60, 'Salud', {metadata: {HKWasUserEntered: '1'}}), // escrito a mano: entra, sin puntos de Mi PandarIA
  wk('running', 2, 30, 'Mi Fitness', {endDate: iso(ahora + 20 * 60000)}), // aún sin terminar: fuera
];
// 1) iPhone, Salud ya conectada desde antes: banner, permiso nuevo y primera importación con los últimos 30 días
{ const {w, P, errs} = await app('ios', WKS, {on: true, perm13: true});
  w.eval(`A.hcMenu ? A.hcMenu() : openLayer('hcMenu')`); await espera(200);
  const txt = w.document.body.textContent;
  ok('iPhone: el panel de Salud ofrece activar los entrenos', /tus entrenos del Apple Watch u otras apps/.test(txt) && !!w.document.querySelector('[data-a="hcWkActivar"]'), txt.slice(0, 120));
  w.eval(`A.hcWkActivar()`); await espera(500);
  ok('iPhone: pide el permiso de entrenos (y el resto igual)', P.pedidos.some(o => o.read.includes('workouts') && o.read.includes('sleep')));
  const m = (w.document.querySelector('.modal') || {}).textContent || '';
  ok('Primera vez: pregunta por los entrenos de los últimos 30 días y los muestra', /Encontramos 3 entrenos/.test(m) && /Correr/.test(m) && /Yoga/.test(m), m.slice(0, 200));
  w.document.querySelector('.modal .btn.pri').dispatchEvent(new w.MouseEvent('click', {bubbles: true})); await espera(800);
  const S = JSON.parse(w.eval(`JSON.stringify(S.sessions)`));
  ok('Entran 3: carrera, yoga y bici escrita a mano (no el duplicado de Strava, ni el de 3 min, ni PandarIA, ni la vuelta a la calma, ni el que no terminó)', S.length === 3 && S.filter(x => /Correr/.test(x.routineName)).length === 1, JSON.stringify(S.map(x => x.routineName)));
  const r = S.find(x => /Correr/.test(x.routineName)) || {};
  ok('La carrera: cardio libre «Correr · Apple Watch de Eddy», 45 min, 450 kcal, distancia y pulso medio 150 (fuerte para 29 años)', r.routineId === '__cardio' && r.cardio.act === 'correr' && r.cardio.work === 2700 && r.ext.kcal === 450 && r.ext.dist === 7650 && r.ext.hr === 150 && r.cardio.int === 'fuerte' && /Apple Watch de Eddy/.test(r.routineName), JSON.stringify(r).slice(0, 300));
  ok('En orden de fecha dentro del historial', S.every((x, i) => !i || S[i - 1].end <= x.end));
  ok('La bici escrita a mano queda marcada como manual', S.some(x => x.ext.tipo === 'cycling' && x.ext.manual));
  const mp = JSON.parse(w.eval(`(()=>{ const C=mpCalc(); return JSON.stringify(Object.entries(C.dias).filter(([k,d])=>d.norm>0).map(([k,d])=>k)); })()`));
  ok('Mi PandarIA: la bici escrita a mano no da puntos de entreno', !mp.includes(w.eval(`dayKey(${H(100) + 3600000})`)), JSON.stringify(mp));
  // 2) sincronizar otra vez: no se repite nada
  w.eval(`window.PF_wk.hcWorkouts(Date.now())`); await espera(500);
  ok('Al volver a sincronizar no se repite ninguno', JSON.parse(w.eval(`S.sessions.length`)) === 3);
  // 3) se borra uno: no vuelve
  w.eval(`S.sessions=S.sessions.filter(x=>!/Yoga/.test(x.routineName))`); w.eval(`window.PF_wk.hcWorkouts(Date.now())`); await espera(500);
  ok('Si borras uno, no vuelve', JSON.parse(w.eval(`S.sessions.length`)) === 2);
  ok('Sin errores de JavaScript', !errs.length, errs.join(' | ')); }
// 4) «Solo desde hoy»: no entra nada antiguo
{ const {w, errs} = await app('ios', WKS, {on: true, perm13: true});
  w.eval(`A.hcWkActivar()`); await espera(500);
  w.document.querySelector('.modal .btn:not(.pri)').dispatchEvent(new w.MouseEvent('click', {bubbles: true})); await espera(500);
  w.eval(`window.PF_wk.hcWorkouts(Date.now())`); await espera(500);
  ok('«Solo desde hoy»: no entra ninguno antiguo', JSON.parse(w.eval(`S.sessions.length`)) === 0);
  ok('Sin errores (2)', !errs.length, errs.join(' | ')); }
// 5) Coincide con un entreno hecho en PandarIA: no se duplica, se le añaden las calorías del reloj
{ const {w} = await app('ios', [wk('traditionalStrengthTraining', 5, 50, 'Apple Watch de Eddy')], {on: true, perm13: true, wkPerm: true, wk: true, wkDesde: H(200)});
  w.eval(`S.sessions.push({id:'p1',routineId:'r1',routineName:'Pierna',start:${H(5) + 120000},end:${H(5) + 48 * 60000},intensity:7,items:[],prs:[],vol:0}); window.PF_wk.hcWorkouts(Date.now())`); await espera(500);
  const S = JSON.parse(w.eval(`JSON.stringify(S.sessions)`));
  ok('Si coincide con un entreno de PandarIA no se duplica y se le añaden las calorías del reloj', S.length === 1 && S[0].hk && S[0].hk.kcal === 500, JSON.stringify(S).slice(0, 200)); }
// 6) Android: no se pide el permiso de entrenos (pide otra declaración en Play)
{ const {w, P} = await app('android', WKS, {on: true, perm13: true});
  w.eval(`A.hcPerm13 && A.hcPerm13()`); await espera(300);
  const b = w.document.querySelector('.modal .btn.pri'); if (b){ b.dispatchEvent(new w.MouseEvent('click', {bubbles: true})); await espera(400); }
  ok('Android: nunca pide «workouts» ni muestra el aviso de entrenos', !P.pedidos.some(o => o.read.includes('workouts')) && !w.document.querySelector('[data-a="hcWkActivar"]'), JSON.stringify(P.pedidos)); }

// 7) 1.13 · El fallo de Eddy: si la pantalla se redibuja con el aviso abierto, «Añadirlos» se perdía y no entraba ningún entreno nuevo
{ const L = [wk('running', 72, 40, 'Apple Watch de Eddy')];
  const {w, errs} = await app('ios', L, {on: true, perm13: true});
  w.eval(`A.hcWkActivar()`); await espera(500);
  w.eval('render.keep=true; render(); calcNutrition(); A.hcMenu && A.hcMenu();'); await espera(300);
  w.eval(`renderModals()`); const b = [...w.document.querySelectorAll('.modal .btn.pri')].find(x => /Añadirlos/.test(x.textContent));
  b.dispatchEvent(new w.MouseEvent('click', {bubbles: true})); await espera(800);
  ok('Redibujar con el aviso abierto: la fecha «desde» se guarda igual', +w.eval('S.settings.hc.wkDesde') > 0, String(w.eval('S.settings.hc.wkDesde')));
  // después de conectar: carrera con otra app, entreno de fuerza en la app Entrenamiento del reloj y caminata larga de hoy
  L.push(wk('running', 30, 50, 'Strava'), wk('traditionalStrengthTraining', 26, 35, 'Apple Watch de Eddy'), wk('walking', 3, 95, 'Apple Watch de Eddy'));
  w.eval('window.PF_wk.hcWorkouts(Date.now())'); await espera(600);
  const N = JSON.parse(w.eval(`JSON.stringify(S.sessions.map(x=>x.routineName))`));
  ok('Los entrenos hechos después de conectar entran: carrera de Strava, fuerza del reloj y caminata de hoy', N.length === 4 && N.some(n => /Strava/.test(n)) && N.some(n => /Fuerza/.test(n)) && N.some(n => /Caminar/i.test(n)), JSON.stringify(N));
  ok('Sin errores (7)', !errs.length, errs.join(' | ')); }
// 8) Quien ya tenía la fecha perdida (instaló la 1.12 o la 1.13 anterior): se recupera solo, sin repetir lo ya visto
{ const L = [wk('running', 24 * 20, 30, 'Apple Watch de Eddy'), wk('running', 48, 45, 'Apple Watch de Eddy'), wk('walking', 2, 90, 'Apple Watch de Eddy')];
  const {w, errs} = await app('ios', L, {on: true, perm13: true, wkPerm: true, wk: true, wkDesde: 0});
  w.eval(`S.hkVistos=['${L[0].platformId}']; window.PF_wk.hcWorkouts(Date.now())`); await espera(600);
  const N = JSON.parse(w.eval(`JSON.stringify(S.sessions.map(x=>x.ext&&x.ext.pid))`));
  ok('Fecha perdida y aviso ya respondido: entran los nuevos (carrera de hace 2 días y caminata de hoy), no el ya visto', N.length === 2 && !N.includes(L[0].platformId), JSON.stringify(N));
  ok('…y la fecha queda guardada', +w.eval('S.settings.hc.wkDesde') > 0);
  ok('Sin errores (8)', !errs.length, errs.join(' | ')); }
// 9) Fecha perdida sin haber respondido nunca: se le vuelve a preguntar, una sola vez aunque se sincronice varias veces
{ const {w} = await app('ios', [wk('walking', 5, 60, 'Apple Watch de Eddy')], {on: true, perm13: true, wkPerm: true, wk: true, wkDesde: 0});
  w.eval('window.PF_wk.hcWorkouts(Date.now()); window.PF_wk.hcWorkouts(Date.now()); window.PF_wk.hcWorkouts(Date.now())'); await espera(600);
  const n = w.document.querySelectorAll('.modal').length, m = (w.document.querySelector('.modal') || {}).textContent || '';
  ok('Sin respuesta previa: pregunta otra vez por los últimos 30 días, con un solo aviso', n === 1 && /Encontramos 1 entreno/.test(m), n + ' · ' + m.slice(0, 80)); }
// 10) Entreno hecho con la app y el Apple Watch (marca antigua reloj:true): «Tu reloj» ya no sale vacío
{ const {w, errs} = await app('ios', [], {on: true, perm13: true, hr: true}, 40);
  w.eval(`S.sessions.push({id:'t1',routineId:'r1',routineName:'Tirón A',start:${H(34)},end:${H(34) + 40 * 60000},intensity:4,items:[],prs:[],vol:600,reloj:true,relojDatos:{kcal:226}}); relojMarcaMigrar(S.sessions);`);
  const m0 = JSON.parse(w.eval(`JSON.stringify(S.sessions[0])`));
  ok('Migración: la marca pasa a relojAW y se vuelve a leer de Salud aunque tenga más de 24 h', m0.relojAW === true && !('reloj' in m0) && m0.relojBack === 1, JSON.stringify(m0).slice(0, 160));
  w.eval('A.hcSyncNow()'); await espera(900);
  const x = JSON.parse(w.eval(`JSON.stringify(S.sessions[0])`));
  ok('Lee el pulso de Salud del rato del entreno (medio y máximo)', x.reloj && x.reloj.hr >= 98 && x.reloj.hr <= 106 && x.reloj.max === 106 && !x.relojBack, JSON.stringify(x.reloj));
  const h = w.eval(`relojHtml(S.sessions[0])`);
  ok('«Tu reloj» muestra pulso medio, máximo y las kcal que midió el reloj', /Pulso medio/.test(h) && /Pulso máximo/.test(h) && /226/.test(h) && /Kcal activas/.test(h), h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 160));
  ok('Con la marca relojAW no se escriben en Salud calorías estimadas (ya las guardó el reloj)', w.eval(`(()=>{ let n=0; const o=Capacitor.Plugins.Health.saveSample; Capacitor.Plugins.Health.saveSample=async()=>{n++;}; PF_guardarEnSalud({id:'z',routineId:'r',routineName:'R',start:${H(2)},end:${H(1)},relojAW:true,items:[]}); return n===0; })()`));
  ok('Sin errores (10)', !errs.length, errs.join(' | ')); }
console.log(res.join('\n'));
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(0);
