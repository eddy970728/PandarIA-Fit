// 1.15.1: prueba traída de la rama 2.0 (tests/nutricion-datos-20.mjs) para comprobar el mismo arreglo en la 1.15.1; A.tabNav es de la 2.0 y aquí se usa A.tab o A.irAgua
// 2.0 · Ronda 12 (20 dic 2026): datos desordenados en Nutrición. Un diario de copia vieja, editada a mano o unida de dos teléfonos
// (comidas nulas, días que no son lista, números como texto, alimentos propios y recetas rotos, ayunos y agua raros) pasa por `sanearDatos`
// como al cargar, importar o bajar de la nube; después se abren Nutrición › Hoy, Agua, Ayuno, Historial y Mi PandarIA en es/en/pt sin NaN ni errores.
// Uso: node tests/nutricion-datos-20.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.ND20_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, ND20_HIJO: '1', ND20_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Nutrición con datos desordenados 2.0');
  process.exit(mal ? 1 : 0);
}

const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.ND20_NOMBRE;
let n = 0, mal = 0;
const DE_JSDOM = /Not implemented|createObjectURL|HTMLMediaElement|scrollTo is not a function|scrollBy is not a function/;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 33 });
const ev = c => a.ev(c);
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const base = () => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='es'; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true});
  S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; NUT_DAY=null; NSEG='comida'; NSUB='hoy'; save(true); render();`);
base(); a.avanzar(2000); a.errores.splice(0); limpiar();
const hoy = ev('dayKey()');

const sucia = () => ({ nutri: {
  goal: 'mantener', water: { [hoy]: '750', '2026-12-20': 'abc', '2026-12-19': -300 },
  waterLog: { [hoy]: [null, { ml: '250', t: '2026-12-22T10:00:00' }, 7], '2026-12-20': 'texto' },
  diario: {
    [hoy]: [null, 5, 'x',
      { id: 'e1', fid: 'x', n: 'Avena', m: 'desayuno', gr: '100', k: '300', p: '10', c: '50', g: '6', f: 1, a: 0, na: 50, t: Date.UTC(2026, 11, 22, 8) },
      { id: 'e1', fid: 'x', n: 'Avena repetida', m: 'desayuno', gr: 100, k: 300, p: 10, c: 50, g: 6 },
      { id: 'e3', n: 'Sin macros', m: 'cena' },
      { id: 'e4', n: 'Texto raro', m: 'cena', gr: 'mucho', k: 'abc', p: null, c: undefined, g: -5, f: 'x' },
      { id: 'e5', n: 'Fecha mala', m: 'snack', gr: 50, k: 100, t: 'ayer' }],
    '2026-12-21': 'no soy una lista',
    '2026-12-20': null,
    '2026-12-19': { 0: { n: 'objeto en vez de lista', k: 10 } },
    'no-es-fecha': [{ id: 'z', n: 'Clave rara', m: 'desayuno', k: 50 }],
  },
  comidas: [null, 3, { id: 'c1', n: 'Mi desayuno', items: null }, { id: 'c2', n: 'Con nulos', items: [null, { n: 'A', k: 100, gr: 50 }, 'x'] }, { id: 'c1', n: 'Id repetido', items: [] }],
  alim: [null, { id: 'p1', n: 'Mi pan', k: '250', p: '8', c: '50', g: '2' }, { id: 'p2', n: '', k: 'abc' }, 7],
  recetas: [null, { id: 'r1', n: 'Receta rota', items: null, rac: 'x' }, { id: 'r2', n: 'Receta con nulos', items: [null, { f: 'p1', g: '100' }, { f: 'no_existe', g: 5 }], rac: 2 }],
  fav: [null, 'p1', 7, 'no_existe'],
  prefs: { dieta: 'todo', evitar: 'no es lista' },
  fast: { plan: '16:8', active: { start: 'ayer' }, history: [null, { start: 1, end: 2 }, { start: 'x', end: 3 }, 7], screened: true },
} });
const cargar = () => { base(); ev(`(()=>{ const d=Object.assign(DEF(),${JSON.stringify(sucia())}); const s=sanearDatos(d); S.nutri=s.nutri; save(true); NUT_DAY=null; render(); })()`); };

cargar(); a.avanzar(300);
const D = () => JSON.parse(ev('JSON.stringify(S.nutri.diario)'));
ok('cada día del diario es una lista (o no existe)', Object.values(D()).every(Array.isArray), JSON.stringify(Object.entries(D()).filter(([, v]) => !Array.isArray(v)).map(([k]) => k)));
ok('ninguna entrada del diario es nula ni un número suelto', Object.values(D()).every(L => Array.isArray(L) && L.every(e => e && typeof e === 'object')));
ok('las calorías y macros del diario son números', Object.values(D()).flat().filter(e=>e&&typeof e==='object').every(e => ['k', 'p', 'c', 'g'].every(m => e[m] == null || Number.isFinite(+e[m]))), JSON.stringify(Object.values(D()).flat().filter(e => e&&typeof e==='object').filter(e => ['k', 'p', 'c', 'g'].some(m => e[m] != null && !Number.isFinite(+e[m])))));
const ids = Object.values(D()).flat().filter(e=>e&&typeof e==='object').map(e => e.id).filter(Boolean);
ok('no hay dos entradas del diario con el mismo id', new Set(ids).size === ids.length, JSON.stringify(ids));
ok('comidas guardadas: sin huecos y sin ids repetidos', ev('nd().comidas.every(c=>c&&typeof c==="object"&&Array.isArray(c.items))') && ev('new Set(nd().comidas.map(c=>c.id)).size===nd().comidas.length'), ev('JSON.stringify(nd().comidas)'));
ok('alimentos propios y recetas: sin huecos', ev('nd().alim.every(x=>x&&typeof x==="object")') && ev('nd().recetas.every(x=>x&&typeof x==="object"&&Array.isArray(x.items))'), ev('JSON.stringify([nd().alim,nd().recetas])'));
const TT = JSON.parse(ev('JSON.stringify(dayTotals(dayKey()))'));
ok('los totales de hoy son números', Object.values(TT).every(Number.isFinite), JSON.stringify(TT));

const SOLO_ES = /\b(Desayuno|Almuerzo|Merienda|Calor[ií]as|Proteína|Grasas|Copiar ayer|Guardar comida)\b/;
for (const lang of ['es', 'en', 'pt']) {
  cargar(); ev(`S.settings.lang='${lang}'; applyLang&&applyLang()`);
  for (const v of ['nutricion', 'agua', 'ayuno', 'historial', 'mipandaria', 'rutinas']) {
    const e0 = a.errores.length; limpiar(); ev(`(A.tabNav||(v=>v==="agua"?A.irAgua():v==="ayuno"&&A.irAyuno?A.irAyuno():A.tab(v)))("${v}")`); a.avanzar(300); const t = a.texto();
    ok(`${lang}: ${v} con nutrición desordenada sin NaN ni errores`, !RAROS.test(t) && a.errores.slice(e0).filter(e => !DE_JSDOM.test(e)).length === 0, (RAROS.exec(t) || [''])[0] || a.errores.slice(e0).join('|'));
  }
  // cada día con datos se abre en el diario
  for (const k of ['2026-12-21', '2026-12-20', '2026-12-19', 'no-es-fecha', hoy]) {
    const e0 = a.errores.length; limpiar(); ev(`(A.tabNav||(v=>v==="agua"?A.irAgua():v==="ayuno"&&A.irAyuno?A.irAyuno():A.tab(v)))("nutricion"); NUT_DAY=${JSON.stringify(k)}; render()`); a.avanzar(300); const t = a.texto();
    ok(`${lang}: el día «${k}» se abre sin NaN ni errores`, !RAROS.test(t) && a.errores.slice(e0).filter(e => !DE_JSDOM.test(e)).length === 0, (RAROS.exec(t) || [''])[0] || a.errores.slice(e0).join('|'));
  }
  ev('NUT_DAY=null');
  // tocar cada botón de Hoy
  limpiar(); ev('(A.tabNav||(v=>v==="agua"?A.irAgua():v==="ayuno"&&A.irAyuno?A.irAyuno():A.tab(v)))("nutricion")'); a.avanzar(300);
  const ac = JSON.parse(ev(`JSON.stringify([...document.querySelectorAll('#view [data-a]')].map(b=>[b.dataset.a,b.dataset.v]))`)); const vistos = new Set();
  for (const [k, v] of ac) { if (vistos.has(k + '|' + v) || /^(del|reset|borrar|wipe|logout|cloud|sig|dPay|payOpen|premium)/i.test(k)) continue; vistos.add(k + '|' + v); const e0 = a.errores.length; a.tocar(k, v); a.avanzar(100); const t = a.texto(); ok(`${lang}: tocar «${k}${v ? ' ' + v : ''}» sin NaN ni errores`, !RAROS.test(t) && a.errores.slice(e0).filter(e => !DE_JSDOM.test(e)).length === 0, (RAROS.exec(t) || [''])[0] || a.errores.slice(e0).join('|')); limpiar(); a.avanzar(100); ev('(A.tabNav||(v=>v==="agua"?A.irAgua():v==="ayuno"&&A.irAyuno?A.irAyuno():A.tab(v)))("nutricion")'); a.avanzar(100); }
}
ev(`S.settings.lang='es'`);
console.log(`PRUEBAS ${n} MAL ${mal}`);
await a.cerrar();
process.exit(mal ? 1 : 0);
