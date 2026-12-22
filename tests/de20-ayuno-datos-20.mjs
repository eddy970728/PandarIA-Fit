// 1.15.1: prueba traída de la rama 2.0 (tests/ayuno-datos-20.mjs) para comprobar el mismo arreglo en la 1.15.1; A.tabNav es de la 2.0 y aquí se usa A.tab o A.irAgua
// 2.0 · Ronda 14 (21 dic 2026): datos desordenados en el Ayuno (copia dañada o editada a mano): horas como texto, vacías o al revés,
// «cómo te sentiste» fuera de rango, horario fijo sin hora, motivos que no son lista y un reloj atrasado. Sin NaN, «Invalid Date» ni duraciones negativas.
// Uso: node tests/ayuno-datos-20.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.AD20_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, AD20_HIJO: '1', AD20_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Ayuno con datos desordenados 2.0');
  process.exit(mal ? 1 : 0);
}

const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.AD20_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const T = Date.UTC(2026, 11, 22, 15), H = 3600000;
const a = await abrirApp({ t0: T, seed: 33 });
const ev = c => a.ev(c);
const base = { plan: '16:8', screened: true, history: [] };
const casos = {
  'horas como número en texto': { history: [{ start: String(T - 40 * H), end: String(T - 24 * H), goalH: '16', ok: true }] },
  'horas como fecha ISO': { history: [{ start: '2026-12-20T20:00:00', end: '2026-12-21T12:00:00', goalH: 16, ok: true }] },
  'ayuno en curso con hora en texto': { active: { start: String(T - 3 * H), goalH: '16' } },
  'inicio o fin vacío': { history: [{ start: null, end: T - H }, { start: T - 2 * H, end: null }, { start: 'x', end: T }, null, 7] },
  'fin antes del inicio': { history: [{ start: T - H, end: T - 20 * H, goalH: 16, ok: true }] },
  'sensaciones fuera de rango': { history: [{ start: T - 40 * H, end: T - 24 * H, s: { e: 7, h: 'x' } }] },
  'horario fijo con hora rara': { horario: { on: true, hora: 'abc' } },
  'horario fijo sin hora': { horario: { on: true } },
  'plan, días y motivos raros': { plan: '99:1', days52: 'x', motivos: 5 },
  'bloqueado con motivos que no son lista': { blocked: true, motivos: 5 },
  'reloj atrasado (inicio en el futuro)': { active: { start: T + 50 * H, goalH: 16 } },
};
const DE_JSDOM = /Not implemented/;
const MALO = /Invalid|undefined|-\d+ h|-\d+:\d\d/;
for (const lang of ['es', 'en', 'pt']) {
  for (const [nombre, f] of Object.entries(casos)) {
    ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${lang}'; applyLang&&applyLang(); S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',injuries:[]}; window.isPremium=()=>true; save(true); render();`);
    ev(`S.nutri=sanearDatos(Object.assign(DEF(),{nutri:{water:{},fast:${JSON.stringify({ ...base, ...f })}}})).nutri; save(true)`);
    for (const v of ['ayuno', 'historial', 'mipandaria', 'estadísticas']) {
      const e0 = a.errores.length; let lanzado = '';
      ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers();');
      try { ev(v === 'estadísticas' ? 'A.fastStats()' : `(A.tabNav||(v=>v==="agua"?A.irAgua():v==="ayuno"&&A.irAyuno?A.irAyuno():A.tab(v)))("${v}")`); } catch (e) { lanzado = e.message; }
      a.avanzar(300); const t = a.texto(), errs = a.errores.slice(e0).filter(e => !DE_JSDOM.test(e));
      const m = RAROS.exec(t) || MALO.exec(t);
      ok(`${lang}: ${nombre} · ${v}`, !lanzado && !m && !errs.length, lanzado || (m ? t.slice(Math.max(0, m.index - 50), m.index + 30) : errs.join('|')));
    }
  }
}
// no se pierde nada válido
ev(`S.nutri=sanearDatos(Object.assign(DEF(),{nutri:{water:{},fast:${JSON.stringify({ ...base, history: [{ start: String(T - 40 * H), end: String(T - 24 * H), goalH: '16', ok: true, s: { e: '2' } }], horario: { on: true, hora: '20:00' } })}}})).nutri`);
ok('un ayuno válido con texto se conserva como número', ev(`nut().fast.history.length===1&&nut().fast.history[0].start===${T - 40 * H}&&nut().fast.history[0].goalH===16&&nut().fast.history[0].s.e===2`), ev('JSON.stringify(nut().fast)'));
ok('el horario fijo válido se conserva', ev(`nut().fast.horario.hora==='20:00'`));
console.log(`PRUEBAS ${n} MAL ${mal}`);
process.exit(mal ? 1 : 0);
