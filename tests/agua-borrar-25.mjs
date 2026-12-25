// 2.0 · Ronda 70 (25 dic 2026): anotar, añadir con otra hora, borrar un vaso concreto y deshacer: el total del día
// (n.water) siempre es la suma del registro (waterLog) y nunca baja de 0 ni sale NaN. Con y sin datos desordenados.
// Uso: node tests/agua-borrar-25.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.AB25_HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, AB25_HIJO: '1', AB25_NOMBRE: nombre }, encoding: 'utf8', timeout: 300000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-2000));
    if (r.status !== 0) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · agua: borrar y deshacer (ronda 70)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp } = await import('./sim/app.mjs');
const NOMBRE = process.env.AB25_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 18), seed: 70 });
const ev = c => a.ev(c);
for (const lang of ['es', 'en', 'pt']) {
  ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${lang}';
    S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; applyLang&&applyLang(); A.tab('agua');`);
  a.avanzar(500); a.errores.splice(0);
  let sem = 70; const r = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
  for (let ronda = 0; ronda < 25; ronda++) {
    ev(`nut().water={}; nut().waterLog={}; save(true); render();`);
    const k = ev('dayKey()');
    for (let i = 0, m = 2 + Math.floor(r() * 8); i < m; i++) {
      const q = r();
      if (q < 0.55) ev(`A.water(${[150, 200, 250, 330, 500][Math.floor(r() * 5)]})`);
      else if (q < 0.7) ev(`wAdd(${[150, 250, 500][Math.floor(r() * 3)]}, Date.now()-${Math.floor(r() * 5) * 3600000 + 60000}); save(true); render();`);
      else if (q < 0.9) ev(`(()=>{ const L=wLog('${k}'); if (L.length) wDelYa(Math.floor(${r()}*L.length)); })()`);
      else ev('A.water(-1)');
      a.avanzar(60);
      const t = JSON.parse(ev(`JSON.stringify({w:nut().water['${k}']||0, s:wLog('${k}').reduce((p,x)=>p+x.ml,0), h:waterToday('${k}')})`));
      ok(`[${lang}] total del día = suma del registro (${t.w} / ${t.s})`, t.w === t.s && t.w >= 0 && Number.isFinite(t.h), JSON.stringify(t));
    }
    const txt = String(ev(`(()=>{const c=document.body.cloneNode(true); c.querySelectorAll("script,style,svg").forEach(e=>e.remove()); return c.textContent;})()`));
    ok(`[${lang}] pantalla sin NaN ni undefined`, !/NaN|undefined/.test(txt) && txt.length > 100);
  }
  ok(`[${lang}] sin errores de consola`, a.errores.length === 0, JSON.stringify(a.errores).slice(0, 200));
}
console.log(`PRUEBAS ${n} MAL ${mal}`);
process.exit(mal ? 1 : 0);
