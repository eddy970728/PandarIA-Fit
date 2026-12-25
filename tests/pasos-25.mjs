// 2.0 (Eddy, 25 dic 2026) · 84 fichas con pasos propios (antes eran generales o de otro ejercicio), en es/en/pt, en la app y en el reloj; el nombre secundario
// «vallitas cubanas» se ve y se encuentra también escrito «bayitas». Uso: node tests/pasos-25.mjs
import { readFileSync } from 'node:fs'; const { abrirApp } = await import('./sim/app.mjs');
let n = 0, mal = 0; const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 25, 15), seed: 4 }), ev = c => a.ev(c), J = c => JSON.parse(ev(`JSON.stringify(${c})`)); ev(`S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; save(true); render()`);
const W = JSON.parse(readFileSync(new URL('../watch/PandarIAWatch/ejercicios.json', import.meta.url), 'utf8')), P = J('PASOS_EX'), ids = Object.keys(P); ok('84 fichas', ids.length === 84, ids.length); ok('396 ejercicios', Object.keys(W).length === 396);
const ES = /\b(brazos|piernas|rodillas|suelo|espalda|cadera|hombros|despacio|Aguanta|Baja|Sube el)\b/, ESPT = /\b(rodillas|suelo|hombros|despacio|Aguanta|codos|piernas|hacia|espalda)\b/;
for (const [k, l] of ['es', 'en', 'pt'].entries()) { ev(`S.settings.lang='${l}'; save(true); applyLang(); render()`);
  for (const id of ids) { const q = P[id][k]; ok(`${id} ${l}: 4 pasos con punto final`, q.length === 4 && q.every(x => /^[A-ZÁÉÍÓÚ].{8,110}\.$/.test(x)), q.join('|')); if (l === 'en') ok(`${id}: en inglés`, !ES.test(q.join(' ')), q.join('|')); if (l === 'pt') ok(`${id}: en portugués`, !ESPT.test(q.join(' ')), q.join('|'));
    ok(`${id} ${l}: el reloj lleva los mismos`, JSON.stringify(W[id][l].steps) === JSON.stringify(q), W[id][l].steps.join('|')); }
  for (const id of ids) { ev(`LAYERS.length=0; renderLayers(); openLayer('exercise',{id:'${id}',key:'${id}'})`); a.avanzar(300); const t = ev(`document.getElementById('layers').textContent`); ok(`${id} ${l}: se ven en la ficha`, P[id][k].every(x => t.includes(x)), t.slice(0, 250)); } }
ok('los generales de abdomen ya no salen en ninguna ficha', !J(`Object.values(EX).filter(e=>!e.custom&&/recibir un golpe/.test(exTecnica(e).steps.join(' '))).map(e=>e.id)`).length, J(`Object.values(EX).filter(e=>!e.custom&&/recibir un golpe/.test(exTecnica(e).steps.join(' '))).map(e=>e.id)`).join());
ev(`S.settings.lang='es'; save(true); applyLang()`); ok('vallitas cubanas en el nombre', /\(vallitas cubanas\)$/.test(ev(`getEx('ext_triceps_cuerpo').n`)));
ok('sin errores', !a.errores.length, a.errores.join(' | ')); console.log(`PRUEBAS ${n} MAL ${mal}`); console.log(mal ? `✗ ${mal}` : `✓ Todo correcto · pasos de los ejercicios · ${n}`); process.exit(mal ? 1 : 0);
