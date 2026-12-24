// 2.0 (Eddy, 22 y 23 dic 2026): la Temporada 1 sale por sorpresa el 25 ene. Ni la app ni las tiendas la nombran antes:
// novedades, pantalla de lo nuevo, Mi PandarIA y notas de tienda en es/en/pt. Cuando salga esa versión, se cambia esta prueba.
// Uso: node tests/sorpresa-t1-24.mjs
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const R = /Temporada 1(?!\d)|Season 1(?!\d)/; let n = 0, mal = 0;
const ok = (t, c, d = '') => { n++; if (!c) { mal++; console.log('MAL ' + t + (d ? ' · ' + String(d).slice(0, 220) : '')); } };
if (!process.env.T1S_HIJO) {
  for (const f of fs.readdirSync('notas-tienda').filter(f => f.endsWith('.txt'))) { const t = fs.readFileSync('notas-tienda/' + f, 'utf8'), m = t.match(R); ok('notas-tienda/' + f, !m, m && t.slice(Math.max(0, m.index - 40), m.index + 40)); }
  for (const f of ['www/index.html', 'www/native.js', 'www/premium.js', 'www/watch.js']) fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => { if (R.test(l) && !/^\s*(\/\/|\/\*|\*)/.test(l)) ok(f + ' línea ' + (i + 1), false, l.match(R)[0]); });
  for (const env of [{}, { PLAT: 'android', NATIVO: '1' }, { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, T1S_HIJO: '1' }, encoding: 'utf8', timeout: 300000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-1500)); ok('plataforma ' + (env.PLAT || 'navegador'), r.status === 0); }
  console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto · la 2.0 no nombra la Temporada 1'); process.exit(mal ? 1 : 0);
}
const { abrirApp } = await import('./sim/app.mjs');
const a = await abrirApp({ t0: Date.UTC(2026, 11, 23, 18), seed: 24 }); const ev = c => a.ev(c);
for (const L of ['es', 'en', 'pt']) {
  ev(`S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.t1Visto=1; S.settings.lang='${L}'; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; applyLang&&applyLang(); A.tab('mipandaria');`); a.avanzar(400);
  ok(`${L}: Mi PandarIA`, !R.test(ev(`(()=>{const c=document.body.cloneNode(true); c.querySelectorAll('script,style').forEach(e=>e.remove()); return c.textContent})()`)));
  const N = +ev('t1Items().length'); ok(`${L}: hay novedades (${N})`, N > 20);
  ev('A.t1Abrir()'); a.avanzar(300);
  for (let i = 0; i <= N + 1; i++) { ev(`A.t1Ir(${i})`); a.avanzar(60); const h = ev(`document.getElementById('layers').textContent`); ok(`${L}: novedad ${i}`, !R.test(h) && h.length > 20, h);
    if (L !== 'es' && i > 0 && i <= N) { const es = ev(`OBJ_ES=changelogPlat()[0].items[${i - 1}]`); ok(`${L}: novedad ${i} traducida`, !h.includes(es), es); } }
  ev('closeAllLayers()'); a.avanzar(300);
}
ok('sin errores', !a.errores.length, a.errores.join(' | '));
console.log(`PRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
