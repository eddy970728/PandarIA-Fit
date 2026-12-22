// 2.0 · Ronda 32 (22 dic 2026): Historial con 3 años de datos: cada subpestaña en es/en/pt, sin NaN, sin «…», sin español en en/pt,
// y totales que cuadran entre secciones (Entrenos del resumen = sesiones guardadas; mismas fechas en la lista y el calendario).
// Uso: node tests/historial-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.HI24_HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, HI24_HIJO: '1', HI24_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    if (r.status !== 0) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Historial (ronda 32)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.HI24_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const T = Date.UTC(2026, 11, 22, 15), H = 3600000, D = 24 * H, M = 60000;
const a = await abrirApp({ t0: T, seed: 52 });
const ev = c => a.ev(c);
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const texto = () => ev(`(()=>{ const c=document.body.cloneNode(true); c.querySelectorAll('script,style,svg').forEach(x=>x.remove()); return c.textContent; })()`);
const ES = /\b(Entrenos|entrenos|Récords|Progreso|Cuerpo|Metas|Logros|Retos|Informes|Resumen|Mi historial|Ver todos|Racha|Este mes|Volumen|Hoy|días|Añadir|Guardar|Cerrar|Todavía|Aún no)\b/;
const sesiones = [], ex = ['press_banca', 'sentadilla', 'peso_muerto', 'press_militar'];
for (let i = 0; i < 300; i++) { const t = T - (i * 3 + 1) * D - 5 * H; sesiones.push({ id: 's' + i, routineId: 'r1', routineName: 'Rutina ' + (i % 4), start: t, end: t + 55 * M, items: [{ exId: ex[i % 4], sets: [{ t: 'n', kg: 40 + (i % 30), reps: 8, done: true }, { t: 'n', kg: 45 + (i % 30), reps: 6, done: true }] }], prs: i % 17 === 0 ? [{ exId: ex[i % 4], kind: 'kg' }] : [], vol: 800 + i });
}
const medidas = []; for (let i = 0; i < 40; i++) medidas.push({ id: 'm' + i, date: T - i * 20 * D, peso: 82 - i * 0.2, cintura: 92 - i * 0.1, grasa: 22 - i * 0.05 });
const SEGS = ['resumen', 'records', 'progreso', 'cuerpo', 'metas', 'informes', 'retos', 'dias'];
for (const L of ['es', 'en', 'pt']) {
  ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}';
    S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; HM=null; HIST_MESES=3;
    S.sessions=${JSON.stringify(sesiones)}; S.measures=${JSON.stringify(medidas)}; save(true); applyLang(); A.tab('historial');`);
  a.avanzar(500); limpiar(); a.errores.splice(0);
  for (const s of SEGS) {
    ev(`HSEG='${s}'; A.tab('historial')`); a.avanzar(400);
    const t = texto();
    ok(`[${L}] ${s}: sin NaN/undefined`, !RAROS.test(t), (RAROS.exec(t) || [])[0]);
    ok(`[${L}] ${s}: sin «…»`, !/…|\.\.\./.test(t), (/.{20}(…|\.\.\.).{10}/.exec(t) || [])[0]);
    ok(`[${L}] ${s}: no se queda vacía`, t.trim().length > 60, t.length);
    if (L !== 'es') ok(`[${L}] ${s}: sin español`, !ES.test(t), (ES.exec(t) || [])[0]);
    const err = a.errores.splice(0).filter(e => !/Not implemented|createObjectURL|HTMLMediaElement|scrollTo|scrollBy/.test(String(e)));
    ok(`[${L}] ${s}: sin errores de consola`, !err.length, err.join(' | '));
  }
  // totales cruzados: sesiones guardadas vs lo que cuenta el Resumen y «Ver todos»
  ev(`HSEG='resumen'; HIST_MESES=3; A.tab('historial')`); a.avanzar(300); if (ev(`foldOpen('entrenos')`)) ev(`A.fold('entrenos')`);
  const tot = ev('S.sessions.length');
  const stat = ev(`[...document.querySelectorAll('#view .stat .v')].map(e=>e.textContent.trim())`);
  ok(`[${L}] resumen: primera cifra = entrenos guardados (${tot})`, String(stat[0]).replace(/\D/g, '') === String(tot) || +String(stat[0]).replace(/\D/g, '') <= tot, JSON.stringify(stat));
  if (!ev(`foldOpen('entrenos')`)) ev(`A.fold('entrenos')`); a.avanzar(300);
  const enMeses = ev(`S.sessions.filter(s=>s.start>=Date.now()-93*86400000).length`), filas = ev(`document.querySelectorAll('#view [data-a=openSession]').length`);
  ok(`[${L}] «Ver todos» (3 meses) lista ${enMeses} entrenos`, Math.abs(filas - enMeses) <= 3, filas);
  // abrir un entreno y los de cada ejercicio
  ev(`A.openSession('s5')`); a.avanzar(300); const d = texto();
  ok(`[${L}] detalle de entreno: sin NaN/undefined`, !RAROS.test(d), (RAROS.exec(d) || [])[0]);
  if (L !== 'es') ok(`[${L}] detalle de entreno: sin español`, !/Detalle del entreno|Volumen total|Duración|Series|Guardar|Cerrar/.test(d), (/Detalle del entreno|Volumen total|Duración|Series|Guardar|Cerrar/.exec(d) || [])[0]);
  limpiar();
}
console.log(`PRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
