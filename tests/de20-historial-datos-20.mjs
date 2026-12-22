// 1.15.1: prueba traída de la rama 2.0 (tests/historial-datos-20.mjs) para comprobar el mismo arreglo en la 1.15.1; A.tabNav es de la 2.0 y aquí se usa A.tab o A.irAgua
// 2.0 · Ronda 15 (21 dic 2026): datos desordenados y fechas en Historial: metas nulas, logros que no son un objeto, «nutri» como texto, volumen o medidas
// que no son números, entrenos sin hora; y Día a día con el cambio de hora y de madrugada (no puede saltarse días ni perder el primero).
// Uso: node tests/historial-datos-20.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.HD20_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, TZ: 'Europe/Madrid', HD20_HIJO: '1', HD20_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Historial con datos desordenados 2.0');
  process.exit(mal ? 1 : 0);
}

const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.HD20_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const H = 3600000;
// lunes 30 mar 2026 a las 0:30: el día anterior tuvo 23 horas
const T = new Date(2026, 2, 30, 0, 30).getTime();
const a = await abrirApp({ t0: T, seed: 41 });
const ev = c => a.ev(c);
const limpio = lang => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${lang}'; applyLang&&applyLang(); S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',injuries:[]}; window.isPremium=()=>true; save(true); render();`);
const cerrar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers();');
const casos = {
  'metas nulas': { goals: [null, 7] },
  'logros nulos': { achievements: null },
  'logros como lista': { achievements: [1, 2] },
  'nutri como texto': { nutri: 'x' },
  'volumen como texto': { sessions: [{ id: 'a', start: T - H, end: T, vol: 'mucho', items: [] }] },
  'entreno sin ninguna hora': { sessions: [{ id: 'a', start: 'x', end: null, items: [], routineName: 'R' }] },
  'medidas que no son números': { measures: [{ date: T, peso: 'abc' }, { date: 'z', peso: 70 }, { date: T - H, peso: -5 }, { date: T, grasa: {} }] },
  'plan de ayuno que no es texto': { nutri: { water: {}, fast: { plan: {}, history: [{ start: T - 20 * H, end: T - H, plan: {} }] } } },
};
const MALO = /Invalid|undefined|NaN|\[object|\bnull\b/;
for (const lang of ['es', 'en', 'pt']) {
  for (const [nombre, f] of Object.entries(casos)) {
    limpio(lang);
    ev(`S=sanearDatos(Object.assign(DEF(),S,${JSON.stringify(f)})); save(true)`);
    for (const g of ['resumen', 'dias', 'informes', 'progreso', 'records', 'metas', 'cuerpo', 'logros', 'retos']) {
      const e0 = a.errores.length; let lanzado = '';
      cerrar();
      try { ev('(A.tabNav||(v=>v==="agua"?A.irAgua():v==="ayuno"&&A.irAyuno?A.irAyuno():A.tab(v)))("historial")'); ev(`A.hseg("${g}")`); if (g === 'resumen') ev('(S.sessions||[]).forEach(s=>A.openSession(s.id))'); } catch (e) { lanzado = e.message; }
      a.avanzar(300); const t = a.texto(), errs = a.errores.slice(e0).filter(e => !/Not implemented/.test(e));
      const m = RAROS.exec(t) || MALO.exec(t);
      ok(`${lang}: ${nombre} · ${g}`, !lanzado && !m && !errs.length, lanzado || (m ? t.slice(Math.max(0, m.index - 50), m.index + 30) : errs.join('|')));
    }
  }
}
// Día a día: con el cambio de hora y de madrugada salen todos los días, uno cada uno, también el primero
limpio('es'); cerrar();
ev(`S.nutri={goal:'mantener',water:{'2026-03-30':300,'2026-03-29':700,'2026-03-28':500},fast:{plan:'14:10',history:[],active:null}}; save(true)`);
ev('(A.tabNav||(v=>v==="agua"?A.irAgua():v==="ayuno"&&A.irAyuno?A.irAyuno():A.tab(v)))("historial")'); ev('A.hseg("dias")'); a.avanzar(300);
const t = a.texto();
// 1.15.1: «Día a día» es de la 2.0; en la 1.15 no existe esa pestaña
if (typeof t === 'string' && /Día a día/.test(t)) ok('30, 29 y 28 de marzo salen una vez', ['30', '29', '28'].every(d => t.split(`, ${d} de marzo`).length === 2), t.slice(-300));
// Reto de agua del mes del cambio de hora (octubre tiene un día de 25 horas): cada día cuenta una sola vez
for (let d = 1; d <= 31; d++) ev(`nut().water[dayKey(new Date(2026,9,${d},12).getTime())]=9000`);
const reto = hoy => ev(`(()=>{ const R=Date.now; Date.now=()=>new Date(2026,9,${hoy},23,30).getTime(); try{ const [d0,d1]=mesRango('2026-10'); return retoValor('agua',d0,d1); } finally{ Date.now=R; } })()`);
ok('octubre entero: 31 días de agua', reto(31) === 31, reto(31));
ok('a 26 de octubre: 26 días de agua', reto(26) === 26, reto(26));
console.log(`PRUEBAS ${n} MAL ${mal}`);
process.exit(mal ? 1 : 0);
