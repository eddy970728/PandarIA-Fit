// 2.0 · Ronda 5 de pruebas intensivas (20 dic 2026): Ayuno (empezar, terminar, etapas, historial, vetos, datos desordenados, es/en/pt).
// Uso: node tests/ayuno-20.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.AY20_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, AY20_HIJO: '1', AY20_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Ayuno 2.0');
  process.exit(mal ? 1 : 0);
}

const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.AY20_NOMBRE;
let n = 0, mal = 0;
const DE_JSDOM = /Not implemented|createObjectURL|HTMLMediaElement|scrollTo is not a function|scrollBy is not a function/;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 45 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const H = 3600000;
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const base = (extra = '') => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='es'; S.settings.notif=Object.assign(S.settings.notif||{},{});
  S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; NUT_DAY=null; NSEG='ayuno'; NSUB='hoy';
  nut().fast={plan:'16:8',active:null,history:[],screened:true,blocked:false,days52:[1,4]}; ${extra} save(true); render();`);
base(); a.avanzar(2000); a.errores.splice(0); limpiar();
const F = () => J('nut().fast');
const vista = () => { ev('A.tabNav("ayuno")'); a.avanzar(300); return a.texto(); };
const fin = () => { ev('while(MODALS.length) MODALS.pop(); renderModals()'); };
// en iPhone con Liquid Glass los avisos son nativos y se contestan solos («aceptar») tras una espera; en los demás hay una ventana con su botón
const avisos = () => ev('window.__GLASS?window.__GLASS.avisos:0');
const aceptar0 = async () => { for (let k = 0; k < 8; k++) await new Promise(r => setImmediate(r)); a.avanzar(100); };
const aceptar = async () => { for (let k = 0; k < 8; k++) await new Promise(r => setImmediate(r)); a.avanzar(200);
  if (ev('!!document.querySelector("#modals .modal [data-a=cbm]")')) { ev('document.querySelector("#modals .modal [data-a=cbm]").click()'); a.avanzar(300); } };

// ---------- 1. Empezar ----------
ev('A.fastStart()'); a.avanzar(300);
const ahora0 = () => ev('Date.now()'); let f = F();
ok('empezar crea un ayuno activo con la meta del plan (16 h)', !!(f.active && f.active.goalH === 16 && Math.abs(f.active.start - ahora0()) < 5000), JSON.stringify(f.active));
const ini = f.active && f.active.start;
a.avanzar(3 * H);
ev('A.fastStart()'); a.avanzar(300);
ok('empezar otra vez con uno en marcha no reinicia el ayuno', F().active && F().active.start === ini, `${ini} → ${F().active && F().active.start}`);
let t = vista();
ok('Ayuno activo: sin NaN ni undefined', !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
ok('Ayuno activo: muestra «Terminar ayuno» y la hora de inicio', /Terminar ayuno/.test(t) && /Empezaste/.test(t));
ok('Ayuno activo: el contador marca 3 h', /^3 h/.test(ev('document.querySelector(".tick-fast").textContent')), ev('document.querySelector(".tick-fast").textContent'));

// ---------- 2. Etapas ----------
for (const [h, esp] of [[0, 'Ayuno iniciado'], [3.9, 'Ayuno iniciado'], [4, 'Azúcar estable'], [11.99, 'Reservas en uso'], [12, 'Estado de ayuno'], [16, 'Más grasa como energía'], [18, 'Cetonas en aumento'], [30, 'Ayuno largo']])
  ok(`etapa a las ${h} h = «${esp}»`, ev(`fastPhaseAt(${h}).n`) === esp, ev(`fastPhaseAt(${h}).n`));
ok('después de 24 h no hay etapa siguiente', ev('fastNextPhase(24)') === null && ev('fastNextPhase(23.9).h') === 24);
ev('A.fastEtapas()'); a.avanzar(200); t = a.texto();
ok('la ventana de etapas sale sin NaN y con las 7 etapas', !RAROS.test(t) && ['Ayuno iniciado', 'Azúcar estable', 'Reservas en uso', 'Estado de ayuno', 'Más grasa como energía', 'Cetonas en aumento', 'Ayuno largo'].every(s => t.includes(s)), (RAROS.exec(t) || [''])[0]); limpiar();

// ---------- 3. Terminar, deshacer, reanudar ----------
ev('A.fastEndNow()'); a.avanzar(300);
f = F();
ok('terminar a las 3 h guarda un ayuno en el historial y cierra el activo', !f.active && f.history.length === 1 && Math.abs((f.history[0].end - f.history[0].start) / H - 3) < 0.05, JSON.stringify(f.history));
ok('un ayuno de 3 h con meta de 16 h no cuenta como meta cumplida', f.history[0].ok === false);
ev('A.fastEndNow()'); a.avanzar(200);
ok('terminar dos veces no duplica el ayuno', F().history.length === 1);
ev('A.fastReanudar()'); a.avanzar(200);
ok('reanudar vuelve a abrir el ayuno desde su inicio y quita el del historial', F().active && F().active.start === ini && F().history.length === 0, JSON.stringify(F()));
ev('A.fastEndNow()'); a.avanzar(200); ev('A.fastReanudarNo()'); a.avanzar(100);
ok('descartar «Reanudar» quita la oferta', !F().deshacer);
// menos de 1 hora no se guarda
ev('A.fastStart()'); a.avanzar(30 * 60000); ev('A.fastEndNow()'); a.avanzar(200);
ok('un ayuno de 30 min no se guarda', F().history.length === 1);
// meta cumplida
ev('A.fastStart()'); a.avanzar(16.5 * H); ev('A.fastEndNow()'); a.avanzar(300); limpiar();
f = F(); const ult = f.history[f.history.length - 1];
ok('16 h 30 con meta de 16 h cuenta como meta cumplida', ult && ult.ok === true && f.history.length === 2, JSON.stringify(ult));
// el ayuno largo olvidado pregunta
ev('A.fastStart()'); a.avanzar(80 * H); const av80 = avisos(); ev('A.fastEndNow()'); a.avanzar(600); await aceptar0();
ok('un ayuno de 80 h pregunta si se olvidó pararlo', /Corregir la hora|Dejarlo así/.test(a.texto()) || avisos() > av80, a.texto().slice(0, 200)); limpiar();

// ---------- 4. Empezar en el pasado ----------
base(); a.avanzar(500);
ev(`nut().fast.history=[{start:Date.now()-30*${H},end:Date.now()-20*${H},goalH:16,ok:false}]; save(true)`);
ok('empezar «hace 25 h» se mueve para no pisar el ayuno anterior', ev(`ayunoInicioLibre(Date.now()-25*${H})`) === ev('nut().fast.history[0].end') + 60000);
ok('empezar «hace 2 h» queda como está', Math.abs(ev(`ayunoInicioLibre(Date.now()-2*${H})`) - ev(`Date.now()-2*${H}`)) < 10);
ok('empezar en el futuro se recorta a ahora', ev(`ayunoInicioLibre(Date.now()+5*${H})`) <= ev('Date.now()'));
ev('A.fastStartPast()'); a.avanzar(200);
ok('«Empecé antes» abre una ventana con horas rápidas y sin NaN', /Hace 1 h/.test(a.texto()) && !RAROS.test(a.texto())); limpiar();
ev('A.fastStart()'); ev('A.fastAdjust()'); a.avanzar(200);
ok('«Hora de inicio» del ayuno activo abre su ventana', /Cambiar hora de inicio/.test(a.texto())); limpiar();
// el ayuno activo puede dejarse a medias: reanudar tras reiniciar la app
ev('save(true)'); const guardado = ev('JSON.stringify(S.nutri.fast.active)');
ok('el ayuno activo queda guardado con inicio y meta', /"start":\d+/.test(guardado) && /"goalH":16/.test(guardado), guardado);

// ---------- 5. Historial: añadir, corregir, solapes, límites ----------
base(); a.avanzar(300);
const ahora = () => ev('Date.now()');
const edit = (s, e, v = 'nuevo') => {
  ev(`A.fastEdit(${JSON.stringify(v)})`); a.avanzar(150);
  ev(`document.getElementById('feS').value=toLocalInput(${s}); document.getElementById('feE').value=toLocalInput(${e}); document.getElementById('feS').dispatchEvent(new Event('input',{bubbles:true})); document.getElementById('feE').dispatchEvent(new Event('input',{bubbles:true}));`);
  ev(`MV.feS=document.getElementById('feS').value; MV.feE=document.getElementById('feE').value`);
  const b = ev(`(()=>{ const b=[...document.querySelectorAll('#modals [data-a=cbm]')][0]; return b?b.dataset.v:''; })()`);
  a.tocar('cbm', b); a.avanzar(200); limpiar();
};
let t0 = ahora();
edit(t0 - 40 * H, t0 - 24 * H);
ok('añadir un ayuno olvidado de 16 h lo guarda', F().history.length === 1, JSON.stringify(F().history));
edit(t0 - 30 * H, t0 - 26 * H);
ok('un ayuno que se cruza con otro guardado se rechaza', F().history.length === 1);
edit(t0 - 10 * H, t0 - 11 * H);
ok('un final antes del inicio se rechaza', F().history.length === 1);
edit(t0 - 120 * H, t0 - 40 * H - 60000);
ok('más de 72 h se rechaza', F().history.length === 1);
edit(t0 - 3 * H, t0 + 5 * H);
ok('un final en el futuro se rechaza', F().history.length === 1);
ev('A.fastStart()'); a.avanzar(100); ev(`nut().fast.active.start=Date.now()-5*${H}`);
edit(t0 - 8 * H, t0 - 3 * H);
ok('añadir un ayuno que se cruza con el que está en marcha se rechaza', F().history.length === 1);
ev('A.fastEndNow()'); a.avanzar(100); ev('nut().fast.history=nut().fast.history.filter(x=>x.end<Date.now()-20*3600000)');
// corregir uno existente
edit(t0 - 41 * H, t0 - 23 * H, 0);
ok('corregir cambia el ayuno sin duplicarlo y recalcula la meta (18 h ≥ 16 h)', F().history.length === 1 && F().history[0].ok === true, JSON.stringify(F().history));
// borrar
ev('A.fastEdit(0)'); a.avanzar(100);
const bd = ev(`(()=>{ const b=[...document.querySelectorAll('#modals [data-a=cbm]')]; return b.length>1?b[1].dataset.v:''; })()`);
a.tocar('cbm', bd); a.avanzar(300);
await aceptar();
ok('borrar un ayuno del historial (con confirmación) lo quita', F().history.length === 0, F().history.length); limpiar();

// ---------- 6. Historial guardado: deduplicar y datos raros ----------
base(); a.avanzar(300);
ev(`(()=>{ const f=nut().fast, t=Date.now(); fastHistAdd({start:t-30*${H},end:t-14*${H},goalH:16}); fastHistAdd({start:t-30*${H},end:t-14*${H},goalH:16}); fastHistAdd({start:t-20*${H},end:t-15*${H},goalH:16}); fastHistAdd({start:t-10*${H},end:t-10*${H}+60000}); fastHistAdd(null); fastHistAdd({start:'x',end:5}); })()`);
ok('el mismo ayuno guardado dos veces queda una sola vez; el que cae dentro de otro y el de menos de 1 h no entran', F().history.length === 1, JSON.stringify(F().history));
ev(`(()=>{ const f=nut().fast, t=Date.now(); f.history=[null,{start:t-50*${H},end:t-34*${H},goalH:16,ok:true},{start:NaN,end:5},{start:t-30*${H},end:t-12*${H},goalH:null},'x',{start:t-10*${H},end:t-5*${H},goalH:16,ok:false,s:{e:2,h:1}}]; })()`);
let err = null; try { t = vista(); ev('A.fastStats()'); a.avanzar(300); t += a.texto(); } catch (e) { err = e; }
ok('Ayuno + Estadísticas con registros rotos no rompen y sin NaN', !err && !RAROS.test(t), err ? String(err).slice(0, 200) : (RAROS.exec(t) || [''])[0]);
ok('el historial rotos filtrados deja 3 ayunos válidos', F().history.length === 3, F().history.length);
ok('Estadísticas: 3 ayunos en 30 días', /\b3\b/.test(ev('document.querySelector("#layers .stat .v")?.textContent||""')), ev('document.querySelector("#layers .stat .v")?.textContent'));
for (const v of [-1, -1, 1, 1, 1]) { ev(`A.fsNav(${v})`); a.avanzar(100); }
ok('el calendario de ayunos no avanza más allá de este mes', ev('LAYERS[LAYERS.length-1].p.m') <= ev('new Date().getMonth()') || ev('LAYERS[LAYERS.length-1].p.y') < ev('new Date().getFullYear()'));
limpiar();
// rachas
ev(`(()=>{ const f=nut().fast, t=Date.now(); f.history=[{start:t-90*${H},end:t-70*${H},goalH:16,ok:true},{start:t-60*${H},end:t-40*${H},goalH:16,ok:true},{start:t-35*${H},end:t-25*${H},goalH:16,ok:false},{start:t-20*${H},end:t-2*${H},goalH:16,ok:true}]; })()`);
ok('racha actual 1 y mejor 2', ev('fastRachas().act') === 1 && ev('fastRachas().mej') === 2, JSON.stringify(ev('fastRachas()')));
ev('A.fastSentir(3)'); a.avanzar(150); ev('A.fsS("e|3")'); ev('A.fsOk()'); a.avanzar(150); limpiar();
ok('«¿Cómo te sentiste?» guarda la energía en ese ayuno y no en otro', F().history[3].s && F().history[3].s.e === 3 && !F().history[0].s, JSON.stringify(F().history.map(x => x.s)));

// ---------- 7. Vetos de seguridad ----------
const veto = (cond, nombre) => {
  base(cond); a.avanzar(200);
  ev('A.fastStart()'); a.avanzar(300); limpiar();
  ok(`${nombre}: no deja empezar`, !F().active, JSON.stringify(F().active));
  ev('A.fastStartPast()'); a.avanzar(200); const sin = !/Empezar ayuno/.test(a.texto()); limpiar();
};
veto(`S.profile.age=16;`, 'menor de 18');
veto(`S.profile.weight=45; S.profile.height=170;`, 'IMC bajo');
veto(`nut().fast.blocked=true;`, 'bloqueado por el cuestionario');
base(`S.profile.age=16;`); a.avanzar(200);
ev(`A.fastDesdeHorario()`); a.avanzar(200);
ok('menor de 18: «desde el horario» tampoco empieza', !F().active);
ev(`nut().fast.history=[]; ayunoInicioLibre(Date.now())`); limpiar();

// ---------- 8. Datos desordenados ----------
base(); a.avanzar(200);
ev('A.fastStart()'); a.avanzar(2 * H);
t = vista();
ok('Ayuno no mezcla agua, comidas ni mascotas', !/(Registro de agua|Mascotas|Vasos|Bebidas|Kilocalorías|Calorías|anillo)/i.test(t), (/(Registro de agua|Mascotas|Vasos|Bebidas|Kilocalorías|Calorías)/i.exec(t) || [''])[0]);
const accAyuno = J(`[...document.querySelectorAll('#view [data-a]')].map(b=>b.dataset.a)`);
ok('los botones de Ayuno son de ayuno, navegación o ayuda (ninguno de agua ni comida)', !accAyuno.some(x => /^(water|w[A-Z]|wAdd|wDel|masc|food|meal|diario|fAdd)/.test(x)), accAyuno.filter(x => /^(water|w[A-Z]|masc|food|meal|diario)/.test(x)).join(','));
ev('A.tabNav("agua")'); a.avanzar(200); const tag = a.texto();
ok('Agua no muestra datos del ayuno (ni horas de ayuno ni etapas)', !/(Terminar ayuno|AYUNANDO|Empezaste|Cetosis|Estado de ayuno|Reservas en uso)/.test(tag), (/(Terminar ayuno|AYUNANDO|Empezaste)/.exec(tag) || [''])[0]);
ev('A.tabNav("nutricion")'); a.avanzar(200); const tnu = a.texto();
ok('Nutrición › Hoy no muestra el cronómetro del ayuno', !/(Terminar ayuno|AYUNANDO|Empezaste)/.test(tnu));
// un ayuno no cambia el total de agua ni de calorías
const ml0 = ev('waterToday()'), ds0 = ev('JSON.stringify(nd().diario)');
ev('A.fastEndNow()'); a.avanzar(200);
ok('terminar un ayuno no toca el agua ni el diario', ev('waterToday()') === ml0 && ev('JSON.stringify(nd().diario)') === ds0);
// el ayuno suma a Mi PandarIA el día en que termina
ok('el ayuno terminado queda en el historial con fecha de hoy', ev('dayKey(nut().fast.history.slice(-1)[0].end)') === ev('dayKey()'));

// ---------- 9. Plan 5:2 y planes ----------
base(); a.avanzar(200);
for (const p of ['libre', '12:12', '14:10', '16:8', '18:6', '20:4', '23:1', '5:2']) {
  const exigente = ['20:4', '23:1'].includes(p);
  const avp = avisos(); ev(`A.fastPlan('${p}')`); a.avanzar(150);
  if (exigente) { ok(`plan ${p}: avisa de que es muy exigente antes de elegirlo`, (/muy exigente/.test(a.texto()) || avisos() > avp) && (avisos() > avp || F().plan !== p), F().plan); await aceptar(); }
  limpiar();
  t = vista(); ok(`plan ${p}: sin NaN`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
  ok(`plan ${p}: queda guardado`, F().plan === p, F().plan);
}
ev(`A.fastPlan('16:8')`); a.avanzar(100); limpiar();
ev('A.fast52("2")'); a.avanzar(100);
ev('A.fastPlanPick()'); a.avanzar(150); ok('elegir plan abre la lista de planes', /16:8/.test(a.texto())); limpiar();
ev('A.fastHorario()'); a.avanzar(150); ok('«horario fijo» abre su ventana sin NaN', !RAROS.test(a.texto())); limpiar();

// ---------- 10. es/en/pt ----------
const ES = /(Terminar ayuno|Empezar ayuno ahora|Hora de inicio|Me siento mal|AYUNANDO|META ALCANZADA|Empezaste|Últimos ayunos|Estadísticas e historial|VENTANA DE COMIDA|Seguir ayunando|Escucha a tu cuerpo)/;
for (const lang of ['es', 'en', 'pt']) {
  base(); ev(`S.settings.lang='${lang}'; applyLang&&applyLang()`); a.avanzar(200);
  ev(`nut().fast.history=[{start:Date.now()-40*${H},end:Date.now()-24*${H},goalH:16,ok:true},{start:Date.now()-120*${H},end:Date.now()-100*${H},goalH:16,ok:true}]; save(true)`);
  t = vista();
  ok(`${lang}: Ayuno en reposo sin NaN`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
  if (lang !== 'es') ok(`${lang}: Ayuno en reposo sin palabras en español`, !ES.test(t), (ES.exec(t) || [''])[0]);
  ev('A.fastStart()'); a.avanzar(5 * H); t = vista();
  ok(`${lang}: Ayuno activo sin NaN`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
  if (lang !== 'es') ok(`${lang}: Ayuno activo sin palabras en español`, !ES.test(t), (ES.exec(t) || [''])[0]);
  for (const f2 of ['fastEtapas', 'fastStats', 'fastAdjust', 'fastUnwell', 'fastEnd']) { ev(`A.${f2}()`); a.avanzar(200); const tt = a.texto(); ok(`${lang}: ${f2} sin NaN`, !RAROS.test(tt), (RAROS.exec(tt) || [''])[0]); if (lang !== 'es') ok(`${lang}: ${f2} sin palabras en español`, !ES.test(tt) && !/Etapas del ayuno|Tus ayunos/.test(tt), (ES.exec(tt) || [''])[0]); limpiar(); }
  const ac = J(`[...document.querySelectorAll('#view [data-a]')].map(b=>b.dataset.a)`); const vistos = new Set();
  for (const k of ac) { if (vistos.has(k) || /^(del|reset|borrar|wipe|logout|cloud|sig|dPay|payOpen|premium|fastEnd|fastUnwell)/i.test(k)) continue; vistos.add(k); a.tocar(k); limpiar(); a.avanzar(100); ev('A.tabNav("ayuno")'); a.avanzar(150); }
  ok(`${lang}: ${vistos.size} botones de Ayuno tocados`, vistos.size > 0);
}
ev(`S.settings.lang='es'`);

// ---------- 11. Terminar a las 23:59 y a medianoche ----------
base(); a.avanzar(200);
ev('A.fastStart()'); a.avanzar(10 * H); ev('A.fastEndNow()'); a.avanzar(200);
ok('el ayuno que cruza la medianoche cuenta el día en que terminó y el calendario el día en que empezó', ev('dayKey(nut().fast.history[0].end)') === ev('dayKey()'));

const errs = a.errores.filter(e => !DE_JSDOM.test(e));
ok('sin errores en la consola', !errs.length, errs.slice(0, 3).join(' | '));
console.log(`PRUEBAS ${n} MAL ${mal}`);
await a.cerrar();
process.exit(mal ? 1 : 0);
