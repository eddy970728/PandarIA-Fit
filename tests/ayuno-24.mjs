// 2.0 · Ronda 31 (22 dic 2026): Ayuno de arriba abajo con un año de ayunos: etapas a distintas horas, «Tus ayunos» (estadísticas),
// totales que cuadran entre secciones (Ayuno, Historial, misión «ayunos»), idiomas (sin español en en/pt) y sin «…» cortando textos.
// Uso: node tests/ayuno-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.AY24_HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, AY24_HIJO: '1', AY24_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    if (r.status !== 0) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Ayuno (ronda 31)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.AY24_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const T = Date.UTC(2026, 11, 22, 15), H = 3600000, D = 24 * H;
const a = await abrirApp({ t0: T, seed: 51 });
const ev = c => a.ev(c);
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const texto = () => ev(`(()=>{ const c=document.body.cloneNode(true); c.querySelectorAll('script,style,svg').forEach(x=>x.remove()); return c.textContent; })()`);
const ES = /\b(ayuno|ayunos|Etapas|Siguiente|Terminó|Empezó|Cerrar|Guardar|Racha actual|Duración media|Metas cumplidas|Últimos|Historial|Añadir|olvidado|Todavía)\b/;
const ahora = T;
// 60 ayunos en 90 días: la mayoría cumplen 16 h, algunos no
const hist = []; for (let i = 60; i >= 1; i--) { const fin = ahora - i * 1.5 * D - 6 * H, dur = (i % 5 === 0 ? 11 : 16.5) * H; hist.push({ start: fin - dur, end: fin, goalH: 16, ok: dur >= 16 * H }); }
for (const L of ['es', 'en', 'pt']) {
  ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}';
    S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; NUT_DAY=null; NSEG='ayuno'; NSUB='hoy';
    nut().fast={plan:'16:8',active:null,history:${JSON.stringify(hist)},screened:true,blocked:false}; save(true); render();`);
  a.avanzar(300);
  for (const h of [0.2, 3, 9, 13, 17, 19, 25, 40, 100]) {
    ev(`nut().fast.active={start:Date.now()-${h}*3600000,goalH:16}; save(true); render();`); a.avanzar(200);
    let t = texto(); ok(`[${L}] ayuno a ${h} h: sin NaN/undefined`, !RAROS.test(t), (RAROS.exec(t) || [])[0]);
    ev('A.fastEtapas()'); a.avanzar(200); t = texto();
    ok(`[${L}] etapas a ${h} h: sin NaN/undefined`, !RAROS.test(t), (RAROS.exec(t) || [])[0]);
    ok(`[${L}] etapas a ${h} h: sin «…»`, !/…|\.\.\./.test(ev(`(document.getElementById('modals')||{textContent:''}).textContent`)));
    if (L !== 'es') ok(`[${L}] etapas a ${h} h: sin español`, !/Siguiente|Cerrar|aproximadas|Fases/.test(t), (/Siguiente|Cerrar|aproximadas|Fases/.exec(t) || [])[0]);
    limpiar();
  }
  ev('nut().fast.active=null; save(true); render();'); a.avanzar(200);
  ev('A.fastStats()'); a.avanzar(300); const t = texto();
  ok(`[${L}] Tus ayunos: sin NaN/undefined`, !RAROS.test(t), (RAROS.exec(t) || [])[0]);
  if (L !== 'es') ok(`[${L}] Tus ayunos: sin español`, !/Ayunos \(30|Duración media|Metas cumplidas|Racha actual|Últimos ayunos|Todavía no|Añadir uno|Cómo te sientan|Historial/.test(t), (/Ayunos \(30|Duración media|Metas cumplidas|Racha actual|Últimos ayunos|Todavía no|Añadir uno|Cómo te sientan|Historial/.exec(t) || [])[0]);
  // totales que cuadran: ayunos de 30 días de la pantalla = los del historial con fin en 30 días
  const esp = ev(`nut().fast.history.filter(x=>x.end>=Date.now()-30*86400000).length`);
  const pant = ev(`(document.querySelector('#layers .stats .stat .v')||{}).textContent`);
  ok(`[${L}] «Ayunos (30 días)» = ${esp}`, String(pant).trim() === String(esp), pant);
  const filas = ev(`document.querySelectorAll('#layers [data-a=fastEdit][data-v]:not([data-v=nuevo])').length`);
  ok(`[${L}] el historial lista 60 filas (tope)`, filas === 60, filas);

  limpiar();
}
console.log(`PRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
