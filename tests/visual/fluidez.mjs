// 2.0 · Medición de fluidez (pedido de Eddy, 22 dic): abre la app en Chrome como un teléfono Android de gama media
// (CPU 4 veces más lenta), con 3 años de datos, y mide lo que se nota al usarla: arranque, cambiar de pestaña,
// abrir y cerrar pantallas y ventanitas, desplazarse y guardar. Para cada gesto cuenta los fotogramas: a 60 fps
// cada uno dura 16,7 ms; los que pasan de 33 ms se ven como un tirón.
// Uso: node tests/visual/fluidez.mjs [ios|android] [lento=4] [salida.json]   (necesita Playwright y Chrome)
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PW || '/opt/npm-tools/node_modules/playwright');
import fs from 'fs'; import path from 'path';
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const PLAT = process.argv[2] || 'android', LENTO = +(process.argv[3] || 4), OUT = process.argv[4] || '/tmp/fluidez.json';
const VP = PLAT === 'ios' ? {width: 393, height: 852} : {width: 412, height: 915};
const nav = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox']});
const ctx = await nav.newContext({viewport: VP, deviceScaleFactor: 2, isMobile: true, hasTouch: true});
const pag = await ctx.newPage();
const cdp = await ctx.newCDPSession(pag);
const errores = []; pag.on('pageerror', e => errores.push(String(e.message).slice(0, 200)));
await pag.addInitScript(p => { window.PF_REGION = 'UY'; if (p === 'ios') document.addEventListener('DOMContentLoaded', () => document.documentElement.classList.add('native-ios')); }, PLAT);
await cdp.send('Emulation.setCPUThrottlingRate', {rate: LENTO});
const R = {plat: PLAT, lento: LENTO, arranque: {}, gestos: [], render: {}, guardar: {}, dom: {}};

// ---------- arranque en frío (sin datos) ----------
const t0 = Date.now();
await pag.goto('file://' + path.join(RAIZ, 'www/index.html'));
await pag.waitForFunction(() => typeof S === 'object' && document.getElementById('nav'));
R.arranque.vacioMs = Date.now() - t0;
const met = await cdp.send('Performance.getMetrics').catch(() => null);
await cdp.send('Performance.enable');
const m0 = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
R.arranque.scriptS = Math.round(m0.ScriptDuration * 1000); R.arranque.layoutS = Math.round(m0.LayoutDuration * 1000); R.arranque.estiloS = Math.round(m0.RecalcStyleDuration * 1000);
R.arranque.htmlMB = Math.round(fs.statSync(path.join(RAIZ, 'www/index.html')).size / 1048576 * 100) / 100;

// ---------- 3 años de datos (como la prueba «3 años de uso» de la batería) ----------
await pag.evaluate(() => {
  window.isPremium = () => true; window.sfx = () => {};
  S.settings.onboarded = true; S.settings.notif = Object.assign(S.settings.notif || {}, {asked: true});
  S.profile = Object.assign(S.profile || {}, {name: 'Eddy', age: 30, height: 178, weight: 80, sex: 'h', fitness: 'activo', injuries: []});
  const D = 86400000;
  const rs = [0, 1, 2].map(i => newRoutine({name: 'Rutina ' + 'ABC'[i], items: ['press_banca', 'sentadilla', 'remo_barra', 'press_militar', 'peso_muerto', 'curl_barra'].map(id => buildItem(id, 'musculo', 3))}));
  S.routines = rs; S.plan = {days: [1, 3, 5], order: rs.map(r => r.id)};
  const n = nut(); nd(); n.waterLog = {};
  for (let d = 3 * 365; d >= 1; d--){ const t = Date.now() - d * D, k = dayKey(t);
    if ([1, 3, 5].includes(new Date(t).getDay())){ const r = rs[d % 3]; S.sessions.push({id: 's' + d, routineId: r.id, routineName: r.name, start: t - 3600000, end: t, intensity: 7, checkin: {sleep: 2, energy: 1, sore: 2}, items: r.items.map(it => ({exId: it.exId, note: '', sets: [1, 2, 3].map(() => ({t: 'n', kg: 60, reps: 10, done: true, rir: 2}))})), prs: [], vol: 5400}); }
    n.diario[k] = [1, 2, 3, 4, 5, 6].map(j => ({id: 'd' + j, fid: '09003', n: 'Manzana con piel', gr: 150, m: 'desayuno', t: t + j * 3600000, k: 78, p: 0.5, c: 20, g: 0.3, f: 3, a: 15, na: 2}));
    n.water[k] = 2400; n.waterLog[k] = [1, 2, 3, 4, 5, 6, 7, 8].map(j => ({t: t + j * 3600000, ml: 300}));
    if (d % 7 === 0) S.measures.push({id: 'm' + d, date: t, peso: 80 + Math.sin(d / 30)});
    n.fast.history.push({start: t - 16 * 3600000, end: t, goalH: 16, ok: true}); }
  n.fast.history = n.fast.history.slice(-400);
  save(true); TAB = 'rutinas'; render();
});
await pag.waitForTimeout(800);
R.guardar.datosMB = await pag.evaluate(() => Math.round(datosJSON().length / 1048576 * 100) / 100);
R.guardar.saveMs = await pag.evaluate(() => { const ms = []; for (let i = 0; i < 5; i++){ const t = performance.now(); save(true); ms.push(performance.now() - t); } return Math.round(ms.sort((a, b) => a - b)[2]); });
R.guardar.datosJSONms = await pag.evaluate(() => { const t = performance.now(); datosJSON(); return Math.round(performance.now() - t); });

// ---------- arranque con 3 años de datos ----------
const t1 = Date.now(); await pag.reload(); await pag.waitForFunction(() => typeof S === 'object' && document.getElementById('nav') && document.querySelector('#view').children.length > 0);
R.arranque.conDatosMs = Date.now() - t1;
await pag.evaluate(() => { window.isPremium = () => true; window.sfx = () => {}; });
await pag.waitForTimeout(1500);

// medidor de fotogramas: guarda el tiempo de cada fotograma mientras dura un gesto
await pag.evaluate(() => {
  window.__fr = null;
  window.__medir = ms => new Promise(res => { const ts = []; let t0 = performance.now(); const paso = t => { ts.push(t); if (t - t0 < ms) requestAnimationFrame(paso); else { const d = ts.slice(1).map((x, i) => x - ts[i]); res({n: d.length, max: Math.round(Math.max(0, ...d)), tirones: d.filter(x => x > 33).length, largos: d.filter(x => x > 50).length, med: Math.round(d.sort((a, b) => a - b)[Math.floor(d.length / 2)] || 0)}); } }; requestAnimationFrame(paso); });
});
// un gesto: lanza la acción y mide 600 ms de fotogramas; también el tiempo de JavaScript que bloquea al tocar
const PERFIL = process.env.PERFIL ? new RegExp(process.env.PERFIL) : null; if (PERFIL) await cdp.send('Profiler.enable');
// con PERFIL=«expresión», de los gestos que coinciden se guarda qué funciones gastaron más tiempo
function topFunciones(prof){ const self = new Map(), byId = new Map(prof.nodes.map(n => [n.id, n])); const dt = prof.timeDeltas || [];
  (prof.samples || []).forEach((id, i) => { const n = byId.get(id); const f = n.callFrame; const k = (f.functionName || '(anónima)') + ':' + f.lineNumber; self.set(k, (self.get(k) || 0) + (dt[i] || 0)); });
  return [...self.entries()].filter(([k]) => !/^\(idle|program|garbage collector\)/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => k + ' ' + Math.round(v / 1000) + 'ms'); }
async function gesto(nombre, js, ms = 600){
  const perf = PERFIL && PERFIL.test(nombre); if (perf) await cdp.send('Profiler.start');
  const r = await pag.evaluate(async ([js, ms]) => { const med = __medir(ms); const t = performance.now(); try { (0, eval)(js); } catch (e) { return {error: String(e.message)}; } const bloqueo = Math.round(performance.now() - t); const f = await med; return Object.assign({bloqueo}, f); }, [js, ms]);
  if (perf){ const {profile} = await cdp.send('Profiler.stop'); r.top = topFunciones(profile); console.log('PERFIL', nombre, '\n  ' + r.top.join('\n  ')); }
  R.gestos.push(Object.assign({nombre}, r)); await pag.waitForTimeout(250); return r;
}
const rid = await pag.evaluate(() => S.routines[0].id);
const RONDAS = +(process.env.RONDAS || 3);
for (let ronda = 0; ronda < RONDAS; ronda++){
for (const t of ['nutricion', 'agua', 'ayuno', 'historial', 'mipandaria', 'ajustes', 'rutinas']) await gesto('pestaña ' + t, `A.tab('${t}')`);
if (ronda === 0) for (const t of ['rutinas', 'nutricion', 'historial', 'ajustes']){ await pag.evaluate(t => { TAB = t; }, t); R.render[t] = await pag.evaluate(() => { const ms = []; for (let i = 0; i < 3; i++){ const t = performance.now(); document.getElementById('view')._firma = null; render(); ms.push(performance.now() - t); } return Math.round(ms.sort((a, b) => a - b)[1]); }); R.dom[t] = await pag.evaluate(() => document.getElementById('view').querySelectorAll('*').length); }
await pag.evaluate(() => { TAB = 'rutinas'; render(); });
await gesto('abrir rutina', `openLayer('routine',{id:'${rid}'})`);
await gesto('cerrar rutina', `goBack()`);
await gesto('abrir ejercicio', `openLayer('exercise',{id:'sentadilla'})`);
await gesto('cerrar ejercicio', `goBack()`);
await gesto('abrir perfil', `openLayer('profile')`);
await gesto('cerrar perfil', `goBack()`);
await gesto('abrir menú de rutina (ventanita)', `A.routineMenu ? A.routineMenu('${rid}') : 0`);
await gesto('cerrar ventanita', `goBack()`);
await gesto('abrir guía del panda', `A.guiaAbrir()`);
await gesto('cerrar guía', `goBack()`);
await gesto('empezar entreno', `A.startWorkout('${rid}')`, 900);
await gesto('marcar serie', `(()=>{ const b=document.querySelector('#layers .layer:last-child [data-a=wkCheck]'); if(b) b.click(); })()`);
await gesto('cerrar entreno (atrás)', `goBack()`);
await pag.evaluate(() => { TAB = 'historial'; render(); });
await gesto('Historial › abrir sesión', `openLayer('session',{id:S.sessions[S.sessions.length-1].id})`);
await gesto('cerrar sesión', `goBack()`);
await pag.evaluate(() => { TAB = 'nutricion'; render(); });
await gesto('Nutrición › añadir comida', `A.dAdd('almuerzo')`);
await gesto('cerrar buscador', `goBack()`);
await gesto('Nutrición › pestaña Recetas', `A.nsub && A.nsub('recetas')`, 1200);
await gesto('Nutrición › pestaña Despensa', `A.nsub && A.nsub('despensa')`, 1200);
await gesto('Nutrición › pestaña Hoy', `A.nsub && A.nsub('comida')`);
await pag.evaluate(() => { TAB = 'agua'; render(); });
await gesto('Agua › sumar vaso', `(()=>{ const b=document.querySelector('#view [data-a^=wAdd],#view [data-a=waterAdd],#view [data-a=aguaMas]'); if(b) b.click(); })()`);
// desplazamiento: Historial y Rutinas con la rueda (como un dedo)
for (const t of ['historial', 'nutricion']){
  await pag.evaluate(t => { TAB = t; render(); document.getElementById('view').scrollTop = 0; }, t);
  const med = pag.evaluate(() => __medir(1500));
  for (let i = 0; i < 12; i++){ await pag.mouse.move(200, 500); await pag.mouse.wheel(0, 300); await pag.waitForTimeout(60); }
  R.gestos.push(Object.assign({nombre: 'desplazar ' + t, bloqueo: 0}, await med));
}
await pag.evaluate(() => { TAB = 'rutinas'; LAYERS.length = 0; renderLayers(); render(); });
}
// mediana de las rondas por gesto
{ const por = new Map(); for (const g of R.gestos){ if (!por.has(g.nombre)) por.set(g.nombre, []); por.get(g.nombre).push(g); }
  const med = a => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
  R.rondas = R.gestos; R.gestos = [...por.entries()].map(([nombre, L]) => ({nombre, bloqueo: med(L.map(g => g.bloqueo || 0)), n: med(L.map(g => g.n || 0)), tirones: med(L.map(g => g.tirones || 0)), max: med(L.map(g => g.max || 0)), largos: med(L.map(g => g.largos || 0)), error: L.find(g => g.error)?.error, top: L.find(g => g.top)?.top})); }
// qué hace trabajar de más
R.css = await pag.evaluate(() => { const all = [...document.querySelectorAll('*')]; const cs = el => getComputedStyle(el);
  return {nodos: all.length, blur: all.filter(e => { const s = cs(e); return (s.backdropFilter && s.backdropFilter !== 'none') || (s.webkitBackdropFilter && s.webkitBackdropFilter !== 'none'); }).length,
    sombras: all.filter(e => cs(e).boxShadow !== 'none').length, filtros: all.filter(e => cs(e).filter !== 'none').length,
    animaInfinita: all.filter(e => cs(e).animationIterationCount === 'infinite' && cs(e).animationName !== 'none').length }; });
R.errores = errores;
fs.writeFileSync(OUT, JSON.stringify(R, null, 1));
console.log(JSON.stringify(R.arranque), JSON.stringify(R.guardar), JSON.stringify(R.render), JSON.stringify(R.dom), JSON.stringify(R.css));
for (const g of R.gestos) console.log(`${g.nombre.padEnd(36)} bloqueo ${String(g.bloqueo).padStart(5)} ms · fotogramas ${g.n} · tirones ${g.tirones} · peor ${g.max} ms${g.error ? ' · ERROR ' + g.error : ''}`);
if (errores.length) console.log('Errores:', errores.slice(0, 5).join(' | '));
// Requisito para subir versiones (Eddy, 22 dic): 50 ms de bloqueo como máximo por gesto y ningún fotograma de más de 50 ms
// al abrir o cerrar pantallas y ventanitas (medianas de 3 rondas). Con LIMITES=1 la prueba falla si no se cumple.
const LIM = +(process.env.LIM_MS || 50);
const fallos = R.gestos.filter(g => (g.bloqueo || 0) > LIM || (/^(abrir|cerrar)|Historial ›|añadir comida|buscador/.test(g.nombre) && (g.max || 0) > LIM));
R.limites = {ms: LIM, fallos: fallos.map(g => `${g.nombre}: bloqueo ${g.bloqueo} ms, peor fotograma ${g.max} ms`)};
fs.writeFileSync(OUT, JSON.stringify(R, null, 1));
console.log(fallos.length ? `✗ ${fallos.length} gestos pasan de ${LIM} ms:\n  ` + R.limites.fallos.join('\n  ') : `✓ Fluidez dentro de los límites (${LIM} ms)`);
await nav.close();
if (process.env.LIMITES === '1' && fallos.length) process.exit(1);
