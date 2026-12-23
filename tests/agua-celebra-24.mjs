// 2.0 · Ronda 48 (23 dic 2026): la celebración de la meta de agua (sonido) y el aviso «Meta de agua cumplida» cuentan lo mismo:
// agua anotada + bebidas del diario (waterToday). Antes la celebración solo miraba el agua anotada.
// Uso: node tests/agua-celebra-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.AC48_HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, AC48_HIJO: '1', AC48_NOMBRE: nombre }, encoding: 'utf8', timeout: 300000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-2000));
    if (r.status !== 0) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · celebración de la meta de agua (ronda 48)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp } = await import('./sim/app.mjs');
const NOMBRE = process.env.AC48_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 18), seed: 48 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const bebida = ev(`(()=>{ const f=Object.values(ALIM).find(x=>isDrink(x)&&!(x.c>5)&&!(x.p>2)&&!(x.g>2)); return f?f.id:null; })()`);
ok('hay una bebida sin calorías para la prueba', !!bebida, bebida);
// casos: [agua anotada, ml de bebidas del diario, ml que se suman]
for (const [anot, diario, suma, quien] of [[1900, 0, 250, 'solo anotada (cruza)'], [2400, 2000, 250, 'ya cumplida con el diario'], [1900, 500, 250, 'ya cumplida por el diario, anotada cruza'], [1000, 800, 250, 'cruza gracias al diario'], [100, 0, 250, 'lejos de la meta']]) {
  ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='es';
    S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; applyLang&&applyLang(); A.tab('agua');`);
  a.avanzar(500); limpiar(); a.errores.splice(0);
  const k = ev('dayKey()'), meta = ev('waterGoal()');
  ev(`nut().water={}; nut().waterLog={}; nut().water['${k}']=${anot}; nd().diario['${k}']=${diario ? `[{id:uid(),fid:'${bebida}',n:'Bebida',m:'almuerzo',gr:${diario},k:0,p:0,c:0,g:0,f:0,a:0,na:0,t:Date.now()-60000}]` : '[]'}; save(true); render();`);
  a.avanzar(300);
  const antes = ev('waterToday()');
  ev(`window.__celebra=0; window.__burst=0; (function(){ const s=SFX.success; SFX.success=function(){ window.__celebra++; }; })();`);
  ev(`document.querySelectorAll('.toast').forEach(e=>e.remove())`); ev(`A.water(${suma})`); a.avanzar(500);
  const despues = ev('waterToday()'), cruza = antes < meta && despues >= meta, celebra = ev('window.__celebra');
  ok(`${quien}: la suma entra (${antes} → ${despues}, meta ${meta})`, despues - antes === suma, `${antes} ${despues}`);
  ok(`${quien}: celebración ${cruza ? 'sí' : 'no'} (suena ${celebra})`, cruza ? celebra === 1 : celebra === 0, `${celebra}`);
  const toast = ev(`[...document.querySelectorAll('.toast')].map(e=>e.textContent).join(' | ')`);
  ok(`${quien}: el aviso de meta coincide con la celebración`, /Meta de agua cumplida/.test(toast) === (celebra > 0), toast);
  const err = a.errores.splice(0).filter(e => !/Not implemented|createObjectURL|HTMLMediaElement|scrollTo|scrollBy/.test(String(e)));
  ok(`${quien}: sin errores`, !err.length, err.join(' | '));
}
console.log(`PRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
