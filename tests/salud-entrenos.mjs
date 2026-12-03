// 1.12 · Entrenos de Salud en iPhone: los del Apple Watch u otras apps entran en Mi historial, sin duplicar ni meter lo que no toca.
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const leer = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const html = leer('www/index.html'), nat = leer('www/native.js');
const espera = ms => new Promise(r => setTimeout(r, ms));
const ahora = Date.now(), iso = t => new Date(t).toISOString(), H = h => ahora - h * 3600000;
async function app(plataforma, wks, hc){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
    w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
  const w = dom.window; await espera(300);
  const P = {pedidos: [], consultas: 0};
  const Health = {
    isAvailable: async () => ({available: true}),
    requestAuthorization: async o => { P.pedidos.push(o); return {}; },
    queryAggregated: async () => ({samples: []}),
    readSamples: async o => o.dataType === 'heartRate' ? ({samples: [150, 152, 148, 151].map(v => ({startDate: o.startDate, endDate: o.startDate, value: v}))}) : ({samples: []}),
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
console.log(res.join('\n'));
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(0);
