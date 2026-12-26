// 2.0 · Ronda 74 (25 dic 2026): widgets y reloj en distintas zonas horarias y alrededor del cambio de hora:
// los 7 días de «luego» son 7 fechas seguidas y distintas, empiezan mañana, y el agua/ayuno del widget son los de hoy.
// Uso: node tests/widgets-zonas-25.mjs  (lanza un hijo por zona y plataforma)
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ZONAS = ['Europe/Madrid', 'America/Havana', 'America/Santiago', 'Pacific/Auckland', 'America/Los_Angeles', 'Asia/Kolkata'];
if (!process.env.WZ_HIJO) {
  let mal = 0;
  for (const tz of ZONAS) for (const [nombre, env] of [['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, TZ: tz, WZ_HIJO: '1' }, encoding: 'utf8', timeout: 280000, maxBuffer: 64 * 1024 * 1024 });
    const m = (r.stdout || '').match(/PRUEBAS (\d+) MAL (\d+)/);
    if (!m || m[2] !== '0') { mal++; console.log(`[${tz} · ${nombre}]\n` + (r.stdout || '').split('\n').filter(l => /^MAL/.test(l)).slice(0, 8).join('\n') + (r.stderr || '').slice(-600)); }
  }
  console.log(mal ? `✗ ${mal} combinaciones con fallos` : '✓ Todo correcto · widgets en distintas zonas horarias'); process.exit(mal ? 1 : 0);
}
const { abrirApp } = await import('./sim/app.mjs');
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
// Fechas alrededor de los cambios de hora de 2026 y 2027 (primavera/otoño en cada hemisferio) y un día normal
const FECHAS = [[2026, 2, 28, 22], [2026, 2, 29, 1], [2026, 2, 29, 23], [2026, 9, 24, 23], [2026, 9, 25, 0], [2026, 10, 1, 12], [2026, 11, 25, 23], [2027, 2, 13, 23], [2027, 3, 3, 23], [2027, 3, 4, 23]];
const p2 = x => String(x).padStart(2, '0');
const clave = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
for (const [y, mo, d, h] of FECHAS) {
  const t0 = new Date(y, mo, d, h, 30).getTime();
  const a = await abrirApp({ t0, seed: 74 });
  const ev = c => a.ev(c);
  try {
    ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='es'; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; save(true); render();`);
    const W = JSON.parse(ev('JSON.stringify(pfWidgetData())'));
    const hoy = clave(new Date(t0)), tag = `${process.env.TZ} ${hoy} ${h}h`;
    ok(`[${tag}] hoy = fecha local`, W.today.day === hoy && W.water.day === hoy, `${W.today.day} ${W.water.day} esperado ${hoy}`);
    const L = W.today.luego || [];
    ok(`[${tag}] luego trae 7 días`, L.length === 7, L.length);
    for (let i = 0; i < L.length; i++) {
      const e = new Date(y, mo, d + i + 1, 12); // mediodía local de cada día siguiente
      ok(`[${tag}] luego[${i}] = ${clave(e)}`, L[i].day === clave(e), L[i].day);
    }
    ok(`[${tag}] 7 días distintos`, new Set(L.map(x => x.day)).size === L.length);
  } catch (e) { ok(`[${process.env.TZ} ${y}-${mo + 1}-${d}] no falla`, false, e.message); }
  if (a.cerrar) a.cerrar();
}
console.log(`PRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
