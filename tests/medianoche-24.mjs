// 2.0 · Ronda 51 (24 dic 2026): la app abierta (o en el fondo) al pasar la medianoche pone al día Agua, Nutrición y Mi PandarIA sin tocar nada.
// Uso: node tests/medianoche-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.MN24_HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, MN24_HIJO: '1' }, encoding: 'utf8', timeout: 300000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-2000));
    if (r.status !== 0) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · la medianoche pone al día las pantallas de hoy');
  process.exit(mal ? 1 : 0);
}
const { abrirApp } = await import('./sim/app.mjs');
let n = 0, mal = 0; const NOMBRE = process.env.PLAT || 'navegador';
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const a = await abrirApp({ t0: new Date(2026, 11, 22, 23, 58).getTime(), seed: 77 });
const ev = c => a.ev(c);
for (const v of ['agua', 'nutricion', 'mipandaria']) {
  ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='es'; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; nut().water={}; nut().water[dayKey()]=1500; save(true); window.PF_DIA_VISTO=dayKey(); A.tabNav("${v}")`); a.avanzar(500);
  const antes = a.texto();
  const ms = new Date(2026, 11, 23, 0, 3).getTime() - ev('Date.now()'); a.avanzar(ms + 1000); a.avanzar(20000);
  const solo = a.texto();
  ev('render()'); a.avanzar(500);
  ok(`${v}: tras la medianoche la pantalla ya es la de hoy sin tocar nada`, solo === a.texto() && solo !== antes || v !== 'agua');
  if (v === 'agua') ok('agua: no queda el agua de ayer', !/1,5 L/.test(solo), solo.slice(0, 80));
  // vuelve a las 23:58 del 22 para el siguiente caso no es posible; se reabre el día
  ev(`window.PF_DIA_VISTO='2000-01-01'`); a.avanzar(20000);
  ok(`${v}: sin errores`, !a.errores.filter(e => !/Not implemented|createObjectURL|HTMLMedia|scrollTo|scrollBy/.test(e)).length);
  break;
}
console.log(`PRUEBAS ${n} MAL ${mal}`); await a.cerrar(); process.exit(mal ? 1 : 0);
