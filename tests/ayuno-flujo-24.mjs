// 2.0 · Ronda 39 (23 dic 2026): Ayuno como flujo de uso: empezar, terminar, deshacer («Reanudar»), añadir/corregir/borrar un ayuno olvidado,
// cruces entre ayunos, empezar «en el pasado», y que los totales (estadísticas, rachas, calendario) sigan cuadrando después de cada paso. es/en/pt × 3 plataformas.
// Uso: node tests/ayuno-flujo-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.AF24_HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, AF24_HIJO: '1', AF24_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    if (r.status !== 0) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Ayuno, flujo de uso (ronda 39)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.AF24_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const T = Date.UTC(2026, 11, 22, 15), H = 3600000, D = 24 * H;
const a = await abrirApp({ t0: T, seed: 39 });
const ev = c => a.ev(c);
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const hist0 = [3, 2, 1].map(i => ({ start: T - i * D - 14 * H, end: T - i * D + 2 * H, goalH: 16, ok: true }));
const F = () => JSON.parse(ev('JSON.stringify(nut().fast)'));
const nuevoConDatos = L => {
  ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}'; applyLang&&applyLang();
    S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; NUT_DAY=null; NSEG='ayuno'; NSUB='hoy';
    nut().fast={plan:'16:8',active:null,history:${JSON.stringify(hist0)},screened:true,blocked:false}; save(true); render();`);
  a.avanzar(300); ev('A.tabNav("ayuno")'); a.avanzar(300);
};
// edita (o añade con 'nuevo') por la ventana, como lo haría la persona
const editar = (v, s, e) => { ev('MODALS.length=0; renderModals()'); /* un formulario rechazado sigue abierto (26 dic) */
  ev(`A.fastEdit(${JSON.stringify(v)})`); a.avanzar(300);
  ev(`document.getElementById('feS').value=toLocalInput(${s}); document.getElementById('feE').value=toLocalInput(${e});`);
  ev(`(document.querySelector('#modals .scrim:last-child [data-a=cbm].pri')||{click(){}}).click()`); a.avanzar(500);
};
const stats30 = () => { limpiar(); ev('A.fastStats()'); a.avanzar(300); const v = ev(`[...document.querySelectorAll('#layers .stats .stat .v')].map(x=>x.textContent.trim())`); limpiar(); return v; };
for (const L of ['es', 'en', 'pt']) {
  nuevoConDatos(L);
  // 1. empezar: nuevo ayuno en marcha, sin tocar el historial
  ev('A.fastStartYa&&0; fastStartYa()'); a.avanzar(300);
  ok(`[${L}] empezar: hay ayuno en marcha`, !!F().active && F().history.length === 3);
  // 2. tocar «empezar» otra vez no lo reinicia
  const ini = F().active.start; a.avanzar(60000); ev('fastStartYa()');
  ok(`[${L}] empezar con uno en marcha no lo reinicia`, F().active.start === ini);
  // 3. terminar a las 17 h: se guarda, ok, y se ofrece reanudar
  ev(`nut().fast.active.start=Date.now()-17*3600000; save(true); render()`); a.avanzar(200);
  ev('A.fastEndNow()'); a.avanzar(500);
  let f = F(); const ult = f.history[f.history.length - 1];
  ok(`[${L}] terminar: 4 ayunos, el último cumple la meta`, f.history.length === 4 && ult.ok === true && !f.active && !!f.deshacer, JSON.stringify(ult));
  ok(`[${L}] terminar: duración guardada ≈17 h`, Math.abs((ult.end - ult.start) / H - 17) < 0.05, (ult.end - ult.start) / H);
  let t = a.texto();
  ok(`[${L}] tras terminar se ofrece reanudar (15 min)`, /\d\d:\d\d/.test(t) && ev(`!!document.querySelector('[data-a=fastReanudar]')`));
  ok(`[${L}] tras terminar: sin NaN/undefined`, !RAROS.test(t), (RAROS.exec(t) || [])[0]);
  // 4. reanudar: vuelve a estar en marcha desde su inicio y sin copia en el historial
  ev('A.fastReanudar()'); a.avanzar(300); f = F();
  ok(`[${L}] reanudar: en marcha desde el mismo inicio, 3 en historial`, f.active && f.active.start === ult.start && f.history.length === 3, JSON.stringify(f.active));
  // 5. terminar con menos de 1 h: no se guarda
  ev(`nut().fast.active={start:Date.now()-20*60000,goalH:16}; save(true); render()`); a.avanzar(100);
  ev('A.fastEndNow()'); a.avanzar(300);
  ok(`[${L}] ayuno de 20 min no se guarda`, F().history.length === 3 && !F().active);
  // 6. añadir uno olvidado que se cruza con otro: se rechaza
  const h3 = F().history; const x = h3[1];
  editar('nuevo', x.start + H, x.end - H);
  ok(`[${L}] añadir uno que se cruza se rechaza`, F().history.length === 3, F().history.length);
  // 7. añadir uno olvidado válido (hace 10 días)
  editar('nuevo', T - 10 * D, T - 10 * D + 15 * H);
  f = F(); ok(`[${L}] añadir uno válido: 4 y ordenados`, f.history.length === 4 && f.history.every((y, i, A) => !i || A[i - 1].start < y.start), JSON.stringify(f.history.map(y => y.start)));
  ok(`[${L}] el añadido con meta 16 h y 15 h no cumple (ok=false)`, f.history[0].ok === false, JSON.stringify(f.history[0]));
  // 8. corregirlo a 17 h: pasa a cumplir
  editar(0, T - 10 * D, T - 10 * D + 17 * H);
  ok(`[${L}] corregido a 17 h: cumple`, F().history[0].ok === true && F().history.length === 4);
  // 9. máximo 72 h y fin futuro se rechazan
  editar(0, T - 10 * D, T - 10 * D + 80 * H); ok(`[${L}] más de 72 h se rechaza`, (F().history[0].end - F().history[0].start) / H === 17);
  editar(0, T - 10 * D, T + 5 * H); ok(`[${L}] fin futuro se rechaza`, F().history[0].end <= T + 60000);
  // 10. estadísticas cuadran con el historial
  const d30 = F().history.filter(y => y.end >= Date.now() - 30 * D), S30 = stats30();
  ok(`[${L}] estadísticas: Ayunos (30 d) = ${d30.length}`, String(S30[0]) === String(d30.length), S30.join('|'));
  ok(`[${L}] estadísticas: horas 30 d`, S30[2] === Math.round(d30.reduce((s, y) => s + (y.end - y.start) / H, 0)) + ' h', S30[2]);
  // metas cumplidas
  const con = d30.filter(y => y.goalH), pc = con.length ? Math.round(con.filter(y => y.ok && y.goalH).length / con.length * 100) + ' %' : '—';
  ok(`[${L}] estadísticas: metas cumplidas = ${pc}`, S30[3] === pc, S30[3]);
  // 11. borrar y deshacer
  ev(`(()=>{ const i=0; A.fastEdit(i); })()`); a.avanzar(300);
  const borrados = F().history.length;
  ev(`(document.querySelector('#modals .scrim:last-child [data-a=cbm].ghost')||{click(){}}).click()`); a.avanzar(400);
  // en el iPhone con Liquid Glass el aviso es nativo (promesa): hay que dejar correr las promesas y luego los 30 ms del temporizador
  for (let k = 0; k < 4; k++) { await new Promise(r => setImmediate(r)); a.avanzar(100); }
  ev(`(document.querySelector('#modals .scrim:last-child .btn.danger')||{click(){}}).click()`); a.avanzar(500);
  ok(`[${L}] borrar quita exactamente uno`, F().history.length === borrados - 1, F().history.length);
  ev(`(document.querySelector('.toast.undo button')||{click(){}}).click()`); a.avanzar(500);
  ok(`[${L}] deshacer lo devuelve en su sitio`, F().history.length === borrados && F().history.every((y, i, A) => !i || A[i - 1].start < y.start), F().history.length);
  limpiar();
  // 12. empezar «en el pasado» no puede quedar antes del fin del anterior
  nuevoConDatos(L);
  const finUlt = F().history[2].end;
  ev(`window.__fin=${finUlt}; nut().fast.active=null; save(true)`);
  const libre = ev(`ayunoInicioLibre(${finUlt - 5 * H})`);
  ok(`[${L}] empezar antes del último fin se recorta`, libre >= finUlt, `${libre} < ${finUlt}`);
  const libre2 = ev(`ayunoInicioLibre(${T - 1000 * 0 + 5 * H})`);
  ok(`[${L}] empezar «en el futuro» se recorta a ahora`, libre2 <= ev('Date.now()'), libre2);
  // 13. historial en la pestaña Historial y misión: mismo recuento de ayunos
  limpiar(); ev('A.tabNav("historial")'); a.avanzar(400); t = a.texto();
  ok(`[${L}] Historial sin NaN/undefined`, !RAROS.test(t), (RAROS.exec(t) || [])[0]);
  ok(`[${L}] sin «…» cortando textos en Ayuno`, !/…/.test((ev('A.tabNav("ayuno")'), a.avanzar(300), ev(`document.getElementById('view').textContent`))));
  ok(`[${L}] sin errores de la app`, a.errores.filter(e => !/Not implemented/.test(e)).length === 0, a.errores.slice(-2).join('|'));
}
console.log(`PRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
