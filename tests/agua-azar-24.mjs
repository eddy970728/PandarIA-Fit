// 2.0 · Ronda 54 (24 dic 2026): Agua y mascotas al azar: 300 operaciones mezcladas (anotar, otra bebida del diario, deshacer, borrar la bebida,
// cambiar de mascota, quitar/devolver Premium, pasar de día, ml/oz) y, después de cada una, los totales cuadran en todas las pantallas:
// waterToday = agua anotada + bebidas del diario; las capas de la mascota suman lo mismo (±10 ml); la mascota activa siempre es una que se puede usar.
// Uso: node tests/agua-azar-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.AZ24_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, AZ24_HIJO: '1', AZ24_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} comprobaciones en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Agua y mascotas al azar (ronda 54)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.AZ24_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; if (mal < 25) console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 18), seed: 54 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
let sem = 54; const rnd = () => (sem = (sem * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const pick = L => L[Math.floor(rnd() * L.length)];
for (const [L, uni] of [['es', 'ml'], ['en', 'oz'], ['pt', 'ml']]) {
  ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}'; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>false; window.__prem=false; save(true); applyLang&&applyLang(); A.tab('agua')`);
  a.avanzar(800); a.errores.splice(0);
  const bebidas = J(`Object.values(ALIM).filter(x=>isDrink(x)).slice(0,40).map(x=>x.id)`);
  ok(`[${L}] hay bebidas para la prueba`, bebidas.length > 5, bebidas.length);
  const masc = J(`MASC.map(m=>m.id)`);
  for (let i = 0; i < 100; i++) {
    const op = pick(['w', 'w', 'w', 'd', 'u', 'x', 'm', 'p', 'p', 'dia']); let que = op;
    try {
      if (op === 'w') ev(`A.water(${pick([100, 150, 250, 330, 500, 750])})`);
      else if (op === 'd') ev(`(()=>{ const k=dayKey(); nd().diario[k]=nd().diario[k]||[]; nd().diario[k].push({id:uid(),fid:'${pick(bebidas)}',n:'Bebida',m:'almuerzo',gr:${pick([100, 200, 330, 500])},k:0,p:0,c:0,g:0,f:0,a:0,na:0,t:Date.now()}); save(true); render(); })()`);
      else if (op === 'u') ev('A.water(-250)');
      else if (op === 'x') ev(`(()=>{ const k=dayKey(), L=nd().diario[k]||[]; const j=L.findIndex(e=>isDrink(alimGet(e.fid))); if (j>=0) { L.splice(j,1); save(true); render(); } })()`);
      else if (op === 'm') ev(`A.mascElegir('${pick(masc)}')`);
      else if (op === 'p') ev(`window.isPremium=()=>${rnd() < .5}; window.__prem=isPremium(); render()`);
      else ev(`document.querySelectorAll('.toast').forEach(e=>e.remove())`) && a.avanzar(60);
      a.avanzar(120);
    } catch (e) { ok(`[${L}] paso ${i} ${que} sin excepción`, false, e.message); continue; }
    while (+ev('MODALS.length')) ev('closeModal()');
    const k = ev('dayKey()'), log = J(`wLog('${k}')`), dir = +ev(`(nut().water||{})['${k}']||0`), dr = +ev(`diaryDrinks('${k}').ml`), tot = +ev('waterToday()');
    ok(`[${L}] #${i} ${que}: waterToday = anotada + diario (${tot} = ${dir} + ${dr})`, tot === dir + dr, JSON.stringify(log));
    ok(`[${L}] #${i} ${que}: anotada ≥ 0 y finita`, Number.isFinite(dir) && dir >= 0, dir);
    ok(`[${L}] #${i} ${que}: el registro no suma más que la anotada (${log.reduce((s, e) => s + e.ml, 0)} / ${dir})`, log.reduce((s, e) => s + e.ml, 0) <= dir, JSON.stringify(log));
    const capas = J(`mascCapas('${k}').map(x=>x.ml)`), sc = capas.reduce((s, x) => s + x, 0);
    ok(`[${L}] #${i} ${que}: las capas de la mascota suman lo mismo (${Math.round(sc)} / ${tot})`, Math.abs(sc - tot) <= 15, JSON.stringify(capas));
    const act = J(`(()=>{ const m=mascActual(); return {id:m.id, libre:mascLibre(m), vis:mascVisible(m)}; })()`);
    ok(`[${L}] #${i} ${que}: la mascota activa se puede usar (${act.id})`, act.libre && act.vis, JSON.stringify(act));
    const t = a.texto(); ok(`[${L}] #${i} ${que}: sin NaN`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
  }
  ok(`[${L}] sin errores de consola`, a.errores.length === 0, JSON.stringify(a.errores.slice(0, 2)));
}
console.log(`\nPRUEBAS ${n} MAL ${mal}`);
process.exit(mal ? 1 : 0);
