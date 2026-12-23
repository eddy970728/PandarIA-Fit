// 2.0 · Batería 5 (pruebas nocturnas, 23 dic): datos raros de la Batería 5 en localStorage (copias manipuladas o de una versión
// futura: cuaderno, marca de lo congelado, avisos «Aprendí…», fundador). La app abre y «Tu fuerza», Qué aprendió PandarIA, Mi PandarIA,
// Nutrición, Premium, aprender, congelar y la meta de agua no fallan, en Premium y en gratis.
import { abrir, prepara, espera, KEY } from './b5-comun.mjs';
const base = await prepara(1, 2);
const RAROS = [
  ['cuaderno texto', d => { d.cuaderno = 'basura'; }],
  ['cuaderno sin items', d => { d.cuaderno = { h: 'x', items: null }; }],
  ['cuaderno items raros', d => { d.cuaderno = { items: { a: null, b: 5, c: { tipo: 'fuerza', v: 'x' } }, borrados: 'no', pausa: 3 }; }],
  ['cuaderno lista', d => { d.cuaderno = [1, 2, 3]; }],
  ['ia20 lista', d => { d.settings.ia20 = [1, 2]; }],
  ['ia20 raro', d => { d.settings.ia20 = { previo: 'si', agua: 'mucha', nut: 'x', aguaMano: -5 }; }],
  ['ia20 nut raro', d => { d.settings.ia20 = { previo: 1, agua: 2500, nut: { kcal: null, prot: 'x' } }; }],
  ['aprAv objeto', d => { d.settings.aprAv = { x: 1 }; }],
  ['aprAv con nulos', d => { d.settings.aprAv = [null, 5, { sid: null, k: 'zz', dia: 3 }]; }],
  ['masc raro', d => { d.masc = { pio: 'x' }; }],
  ['masc pio nulo', d => { d.masc = { pio: null, imp: 'si' }; }],
];
let mal = 0;
for (const [n, f] of RAROS) {
  const d = JSON.parse(base.ls[KEY]); f(d);
  const ls = Object.assign({}, base.ls, { [KEY]: JSON.stringify(d) });
  for (const gratis of [false, true]) {
    const a = await abrir({ B: null, sinArchivos: true, ls, idb: new Map(base.IDB) });
    if (gratis) a.ev('window.isPremium=()=>false'); await espera(300);
    const errs = [];
    for (const c of ["TAB='historial'; render()", "A.fzAbrir()", "closeLayer()", "A.fzEj('sentadilla')", "closeLayer()", "A.cuadAbrir()", "closeLayer()", "TAB='mi'; render()", "TAB='nutricion'; render()", "openLayer('premium')", "closeLayer()", "cuadAprender()", "iaCongelar()", "aguaGratis()", "waterGoal()", "save(true)", "A.aguaMano()"]) {
      try { a.ev(c); } catch (e) { errs.push(c + ': ' + String(e.message).slice(0, 120)); } }
    await espera(7000);
    const todos = errs.concat(a.errores.filter(e => !/navigation|Not implemented/.test(e)));
    console.log(`${todos.length ? 'MAL' : 'OK '} ${n} · ${gratis ? 'gratis' : 'Premium'}${todos.length ? ' · ' + todos.slice(0, 3).join(' | ') : ''}`); if (todos.length) mal++;
    a.cerrar();
  }
}
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto'); process.exit(mal ? 1 : 0);
