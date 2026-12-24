// 2.0 · Ronda 49 (23 dic 2026): importar una copia (o volver a los datos de antes de actualizar) aplica idioma, texto grande,
// contraste y tema de la copia al momento (antes quedaban el «lang» del html, el zoom y el contraste del teléfono anterior).
// Uso: node tests/importar-ajustes-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.IA49_HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, IA49_HIJO: '1', IA49_NOMBRE: nombre }, encoding: 'utf8', timeout: 300000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-2000));
    if (r.status !== 0) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · importar aplica los ajustes de la copia (ronda 49)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.IA49_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 23, 15), seed: 49 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
for (const [lang, texto, contr] of [['pt', 'mg', true], ['en', 'g', false], ['es', 'n', false]]) {
  ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='es'; S.settings.betaVisto={en:1,pt:1};
    S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; applyLang(); applyA11y(); save(true); render(); confirmBox=o=>o.ok();`);
  a.avanzar(300); a.errores.splice(0);
  const d = JSON.parse(ev('datosParaExportar()'));
  Object.assign(d.settings, { lang, texto, bigText: texto !== 'n', contrast: contr });
  ev(`importText(${JSON.stringify(JSON.stringify(d))})`); a.avanzar(300);
  const z = J(`({lang:S.settings.lang, html:document.documentElement.lang, zoom:document.body.style.zoom, con:document.documentElement.dataset.contrast||''})`);
  ok(`importar (${lang}): el idioma de la página cambia`, z.html === lang, JSON.stringify(z));
  ok(`importar (${lang}): zoom del texto «${texto}»`, z.zoom === ({ n: '', g: '1.12', mg: '1.25' })[texto], JSON.stringify(z));
  ok(`importar (${lang}): contraste ${contr}`, z.con === (contr ? 'high' : ''), JSON.stringify(z));
  ok(`importar (${lang}): sin NaN ni errores`, !RAROS.test(a.texto()) && !a.errores.length, (a.errores[0] || '') + (RAROS.exec(a.texto()) || [''])[0]);
}
console.log(mal ? `✗ ${mal}/${n} fallos [${NOMBRE}]` : `✓ ${n} comprobaciones [${NOMBRE}]`);
process.exit(mal ? 1 : 0);
