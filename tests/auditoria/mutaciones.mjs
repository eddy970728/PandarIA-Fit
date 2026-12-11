// Auditoría 2 (dic 2026) · Romper la app a propósito para medir si las pruebas sirven (pruebas de mutación).
// Cambia una cosa pequeña en las funciones de salud y de números (un «<» por «<=», un «&&» por «||», un número por otro…),
// pasa las pruebas rápidas y mira si alguna lo nota. Lo que ninguna nota («sobrevive») es un sitio sin prueba de verdad.
// Cada noche elige mutaciones distintas (semilla = fecha). Trabaja sobre www/index.html y lo deja como estaba.
//   node tests/auditoria/mutaciones.mjs <parte> <de cuántas partes> <mutaciones por parte>
import fs from 'node:fs'; import path from 'node:path'; import { execFile } from 'node:child_process'; import { promisify } from 'node:util';
const run = promisify(execFile);
const RAIZ = new URL('../../', import.meta.url).pathname, IDX = path.join(RAIZ, 'www/index.html');
const [PARTE = 0, PARTES = 1, N = 10] = process.argv.slice(2).map(Number);
const ORIG = fs.readFileSync(IDX, 'utf8');
const FUNCIONES = ['calcNutrition', 'ayunoVetado', 'fastCard', 'fastRiesgoAntes', 'waterGoal', 'pesoRefNut', 'profileBlocks', 'finPreguntar', 'sessionVolume', 'bmi', 'embarazada', 'saludPerfil',
  'riesgoPeso', 'mayorSinObesidad', 'derivaPeso', 'streakWeeks', 'weekKey', 'dayKey', 'diaMenos', 'nutAdapt', 'bodyWeight', 'fastStartYa', 'dia52Bajo', 'ingestaMedia',
  'embEtapa', 'embExtraKcal', 'rapidoCard', 'riesgoCard', 'waterGoalBase', 'weightTrend', 'subeA'];
const PRUEBAS = ['tests/auditoria/nutricion-casos.mjs', 'tests/auditoria/correcciones-t3.mjs', 'tests/auditoria/ayuno-seguridad.mjs', 'tests/auditoria/macros-suma.mjs', 'tests/auditoria/salud-casillas.mjs', 'tests/auditoria/embarazo-rutinas.mjs', 'tests/auditoria/consistencia.mjs',
  'tests/auditoria/perfil-peso.mjs', 'tests/auditoria/lesiones-explorar.mjs', 'tests/auditoria/impacto-explorar.mjs', 'tests/auditoria/calorias-salud.mjs', 'tests/auditoria/notas-nutricion.mjs',
  'tests/auditoria/entreno-medianoche.mjs', 'tests/auditoria/limites-114.mjs', 'tests/mayores-deficit.mjs', 'tests/auditoria/tiempo-raro.mjs', 'tests/auditoria/correcciones-b2.mjs',
  ['oráculo', 'tests/sim/dos-anios.mjs', ['21'], { LISTA: '1,31,134,137', AUDIT: '1', INICIO: '2026-12-07', OUTF: '/tmp/mut-oraculo.jsonl' }]];

// candidatas: operadores dentro del cuerpo de cada función (fuera de textos entre comillas, de forma aproximada)
function cuerpo(src, nombre) {
  const m = src.match(new RegExp(`(function ${nombre}\\s*\\(|const ${nombre}\\s*=\\s*(\\([^)]*\\)|[a-z]+)\\s*=>)`)); if (!m) return null;
  let i = src.indexOf('{', m.index); if (i < 0 || i - m.index > 200) { const fin = src.indexOf(';\n', m.index); return [m.index, fin]; }
  let d = 0, j = i; for (; j < src.length; j++) { const c = src[j]; if (c === '{') d++; else if (c === '}') { d--; if (!d) break; } } return [m.index, j];
}
const OPS = [[/(?<![<>=!])<(?![=<])/g, '<='], [/<=/g, '<'], [/(?<![=>-])>(?![=>])/g, '>='], [/>=/g, '>'], [/&&/g, '||'], [/\|\|/g, '&&'], [/===/g, '!=='], [/!==/g, '==='],
  [/(?<![\w.])(1[0-9]|[2-9])(?![\w.])/g, n => String(+n + 1)], [/(?<![\w.])0\.(\d)(?!\d)/g, n => '0.' + Math.min(9, +n.slice(2) + 1)]];
// máscara de código: true donde hay código, false dentro de textos ('…', "…", `…` fuera de ${…}), comentarios y expresiones regulares simples
function mascara(t) {
  const m = new Array(t.length).fill(true), pila = []; let i = 0;
  const texto = (q) => { const ini = i++; while (i < t.length && t[i] !== q) { if (t[i] === '\\') i++; if (q === '`' && t[i] === '$' && t[i + 1] === '{') { for (let k = ini; k <= i + 1; k++) m[k] = false; pila.push('`'); i += 2; return 'abre'; } i++; } for (let k = ini; k <= i && k < t.length; k++) m[k] = false; i++; return 'cierra'; };
  while (i < t.length) { const c = t[i];
    if (c === '/' && t[i + 1] === '/') { const j = t.indexOf('\n', i); const f = j < 0 ? t.length : j; for (let k = i; k < f; k++) m[k] = false; i = f; continue; }
    if (c === '/' && t[i + 1] === '*') { const j = t.indexOf('*/', i + 2); const f = j < 0 ? t.length : j + 2; for (let k = i; k < f; k++) m[k] = false; i = f; continue; }
    if (c === "'" || c === '"' || c === '`') { texto(c); continue; }
    if (c === '{' && pila.length) { pila.push('{'); i++; continue; }
    if (c === '}' && pila.length) { const x = pila.pop(); if (x === '`') { m[i] = false; i++; const ini = i - 1; while (i < t.length && t[i] !== '`') { if (t[i] === '\\') i++; if (t[i] === '$' && t[i + 1] === '{') { pila.push('`'); i += 2; break; } m[i] = false; i++; } if (t[i] === '`') { m[i] = false; i++; } continue; } i++; continue; }
    i++; }
  return m;
}
const cand = [];
for (const f of FUNCIONES) {
  const r = cuerpo(ORIG, f); if (!r) continue; const [a, b] = r, txt = ORIG.slice(a, b), MK = mascara(txt);
  for (const [re, to] of OPS) { re.lastIndex = 0; let m; while ((m = re.exec(txt))) {
    if (!MK[m.index] || !MK[m.index + m[0].length - 1]) continue; // dentro de un texto o un comentario: no cambia nada del cálculo
    cand.push({ f, pos: a + m.index, de: m[0], a: typeof to === 'function' ? to(m[0]) : to }); } }
}
// semilla = fecha: cada noche, otras mutaciones
let s = Math.floor(Date.now() / 864e5) * 7919 + 17; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let i = cand.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cand[i], cand[j]] = [cand[j], cand[i]]; }
const mias = cand.slice(PARTE * N, PARTE * N + N);
const norm = t => String(t).replace(/\d+([.,]\d+)?\s?(ms|s|seg|segundos)\b/g, '#').replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, '#').replace(/\/tmp\/[^\s'"]+/g, '#');
async function pasar(solo) {
  const out = {}; const cola = PRUEBAS.filter(p => !solo || solo.includes(Array.isArray(p) ? p[0] : path.basename(p, '.mjs')));
  await Promise.all([0, 1, 2, 3].map(async () => { while (cola.length) { const p = cola.shift(); const [nom, file, args, env] = Array.isArray(p) ? p : [path.basename(p, '.mjs'), p, [], {}];
    try { const r = await run(process.execPath, [path.join(RAIZ, file), ...args], { cwd: RAIZ, env: { ...process.env, ...env }, timeout: 240000, maxBuffer: 1e8 }); out[nom] = 'exit 0\n' + norm(r.stdout); }
    catch (e) { out[nom] = 'exit ' + (e.code ?? 'x') + '\n' + norm(e.stdout || ''); } } }));
  return out;
}
const sintaxis = async src => { const i = src.indexOf('<script>'), j = src.lastIndexOf('</script>'); fs.writeFileSync('/tmp/mut-chk.js', src.slice(i + 8, j)); try { await run(process.execPath, ['--check', '/tmp/mut-chk.js']); return true; } catch (e) { return false; } };
try {
  console.log(`${cand.length} mutaciones posibles en ${FUNCIONES.length} funciones · esta parte prueba ${mias.length}`);
  const b1 = await pasar(), b2 = await pasar(); const estables = Object.keys(b1).filter(k => b1[k] === b2[k]);
  console.log(`pruebas estables: ${estables.length} de ${Object.keys(b1).length}${estables.length < Object.keys(b1).length ? ' (inestables: ' + Object.keys(b1).filter(k => !estables.includes(k)).join(', ') + ')' : ''}`);
  let muertas = 0, vivas = 0, malas = 0;
  for (const m of mias) {
    const src = ORIG.slice(0, m.pos) + m.a + ORIG.slice(m.pos + m.de.length); const ctx = ORIG.slice(Math.max(0, m.pos - 40), m.pos + m.de.length + 30).replace(/\s+/g, ' ');
    if (!(await sintaxis(src))) { malas++; continue; }
    fs.writeFileSync(IDX, src); const r = await pasar(); fs.writeFileSync(IDX, ORIG);
    let quien = estables.filter(k => r[k] !== b1[k]);
    if (quien.length) { const o = await pasar(quien); const flojas = quien.filter(k => o[k] !== b1[k]); // con la app sin tocar, ¿sale igual? si no, la prueba es inestable
      if (flojas.length) { flojas.forEach(k => estables.splice(estables.indexOf(k), 1)); console.log(`   · inestables (se dejan fuera): ${flojas.join(', ')}`); quien = quien.filter(k => !flojas.includes(k)); } }
    if (quien.length) { muertas++; console.log(`   · detectada por ${quien.slice(0, 3).join(', ')}: ${m.f}: «${m.de}» → «${m.a}»`); }
    else { vivas++; console.log(` - sobrevive (ninguna prueba lo nota): ${m.f}: «${m.de}» → «${m.a}» en …${ctx}…`); }
  }
  console.log(`${muertas} detectadas · ${vivas} sobreviven · ${malas} no válidas · puntuación ${muertas + vivas ? Math.round(muertas / (muertas + vivas) * 100) : 0} %`);
} finally { fs.writeFileSync(IDX, ORIG); }
process.exit(0);
