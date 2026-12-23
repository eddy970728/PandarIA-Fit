// 2.0 · Ronda 45 (23 dic 2026): el diario de comidas como flujo de uso en es/en/pt × 3 plataformas: abrir el buscador, buscar, elegir un alimento,
// cambiar ración y comida, añadir, corregir la cantidad, copiar el día anterior, guardar una comida, añadirla desde «Comidas guardadas», quitar y deshacer.
// Cada paso: totales del día = suma de entradas, sin NaN, sin «…», sin español en en/pt, sin errores de consola.
// Uso: node tests/diario-flujo-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.DF24_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, DF24_HIJO: '1', DF24_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Diario de comidas como flujo (ronda 45)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.DF24_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 18), seed: 45 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const DE_JSDOM = /Not implemented|createObjectURL|HTMLMedia|scrollTo|scrollBy/;
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
// Palabras que solo son españolas (no portugués): textos del buscador, de la ventana de cantidad y del diario
const ES = /\b(Cantidad|Gramos|Añadir|Añadido|Guardar cambios|Quitar del diario|Indica una cantidad|Tu diario no cambia|Revisa la etiqueta|Desayuno|Almuerzo|Merienda|Cena|Copiados|Registra algo|Nombre de la comida|Comida guardada|Comidas guardadas|Buscar alimento|quitado|Valores estimados|Por ejemplo)\b/;
const base = L => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}'; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; NUT_DAY=null; NSEG='comida'; NSUB='hoy'; nd().diario={}; nd().comidas=[]; nd().fav=[]; save(true); applyLang&&applyLang(); render()`);
const aviso = () => ev(`[...document.querySelectorAll('.toast')].map(e=>e.textContent).join(' | ')`);
const revisa = (T, paso) => { const t = a.texto() + ' ' + aviso();
  ok(`${T} ${paso}: sin NaN`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
  ok(`${T} ${paso}: sin «…»`, !/…|\.\.\./.test(t.replace(/(Preparando|Preparing)[^.…]*…/g, '')), (/.{20}(…|\.\.\.).{10}/.exec(t) || [''])[0]);
  if (T.startsWith('[en') || T.startsWith('[pt')) ok(`${T} ${paso}: sin español`, !ES.test(t), (ES.exec(t) || [''])[0]); };
const cuadra = (T, paso) => { const k = ev('dayKeyOf()'), items = J(`dayItems('${k}')`), tot = J(`dayTotals('${k}')`);
  const s = items.reduce((x, e) => x + (+e.k || 0), 0);
  ok(`${T} ${paso}: total del día = suma de entradas (${tot.k} / ${s})`, Math.abs(tot.k - s) <= items.length && Number.isFinite(tot.k), JSON.stringify(tot)); return { items, tot }; };
for (const L of ['es', 'en', 'pt']) {
  const T = `[${L}]`;
  base(L); a.avanzar(1200); limpiar(); a.errores.splice(0);
  ev('A.tabNav("nutricion")'); a.avanzar(300);
  // 1. buscador
  ev(`A.dAdd('almuerzo')`); a.avanzar(400); revisa(T, 'buscador abierto');
  const q = { es: 'arroz', en: 'rice', pt: 'arroz' }[L];
  const hay = J(`alimSearch('${q}').slice(0,5).map(f=>f.id)`);
  ok(`${T} buscar «${q}» da resultados`, hay.length > 0, JSON.stringify(hay));
  if (!hay.length) continue;
  const id = hay[0];
  // 2. elegir alimento: ventana de cantidad
  ev(`A.alPick(${JSON.stringify(id)})`); a.avanzar(300); revisa(T, 'ventana de cantidad');
  const aq = J(`AQ?{pi:AQ.pi,q:AQ.q,m:AQ.m}:null`); ok(`${T} la ventana empieza con comida «almuerzo»`, aq && aq.m === 'almuerzo', JSON.stringify(aq));
  ev(`A.aqStep(1)`); ev(`A.aqMeal('cena')`); a.avanzar(100); revisa(T, 'tras ración y comida');
  const prev = ev(`document.getElementById('aqprev').textContent`);
  ok(`${T} vista previa sin NaN y con kcal`, !RAROS.test(prev) && /\d/.test(prev), prev);
  const btn = ev(`(document.querySelector('.sheet [data-a=cbm].pri')||{}).dataset?.v||''`);
  ev(`A.cbm(${JSON.stringify(btn)})`); a.avanzar(500);
  let d = cuadra(T, 'tras añadir'); ok(`${T} se añadió 1 entrada en cena`, d.items.length === 1 && d.items[0].m === 'cena', JSON.stringify(d.items.map(e => e.m)));
  ok(`${T} la cantidad (1 + 1 paso = 2 raciones o más)`, d.items[0] && (d.items[0].q == null || d.items[0].q >= 1.5 || d.items[0].gr > 0), JSON.stringify(d.items[0]));
  revisa(T, 'diario tras añadir');
  const kc1 = d.tot.k, id1 = d.items[0].id;
  // 3. corregir cantidad
  ev(`A.dEdit(${JSON.stringify(id1)})`); a.avanzar(300); revisa(T, 'ventana de corregir');
  ok(`${T} corregir ofrece «Quitar del diario» traducido`, /(Quitar del diario|Remove from diary|Remove from log|Remover do diário|Tirar do diário|Remove)/i.test(a.texto()), a.texto().slice(0, 200));
  ev(`A.aqStep(1)`); const btn2 = ev(`(document.querySelector('.sheet [data-a=cbm].pri')||{}).dataset?.v||''`); ev(`A.cbm(${JSON.stringify(btn2)})`); a.avanzar(400);
  d = cuadra(T, 'tras corregir'); ok(`${T} corregir no duplica (1 entrada) y sube las kcal (${kc1} → ${d.tot.k})`, d.items.length === 1 && d.tot.k > kc1, JSON.stringify(d.items.map(e => e.k)));
  ok(`${T} corregir conserva la hora`, d.items[0] && d.items[0].t, JSON.stringify(d.items[0]));
  limpiar();
  // 4. copiar el día anterior
  const ayer = ev(`dayKey(Date.now()-DAY)`); ev(`(()=>{ const n=nd(); n.diario['${ayer}']=[{id:uid(),fid:'x_a',n:'Avena',m:'desayuno',gr:100,k:300,p:10,c:50,g:6,f:1,a:0,na:50,t:horaEn('${ayer}','desayuno')},{id:uid(),fid:'x_b',n:'Pollo',m:'almuerzo',gr:150,k:400,p:40,c:0,g:10,f:0,a:0,na:60,t:horaEn('${ayer}','almuerzo')}]; save(true); render(); })()`);
  const antes = d.tot.k; ev('A.dCopy()'); a.avanzar(300); revisa(T, 'tras copiar el día anterior');
  d = cuadra(T, 'tras copiar'); ok(`${T} copiar añade 2 entradas y 700 kcal (${antes} → ${d.tot.k})`, d.items.length === 3 && d.tot.k === antes + 700, JSON.stringify(d.items.map(e => e.n)));
  const ids = d.items.map(e => e.id); ok(`${T} copiar da ids nuevos, sin repetir`, new Set(ids).size === 3, ids.join());
  const ayerKcal = J(`dayTotals('${ayer}')`).k; ok(`${T} copiar no toca el día de ayer (${ayerKcal})`, ayerKcal === 700, ayerKcal);
  // 5. guardar una comida y volver a añadirla
  ev('A.dSaveMeal()'); a.avanzar(300); revisa(T, 'guardar comida (opciones)');
  ev(`nd().comidas.push({id:'cg1',n:'Mi almuerzo',items:[{f:${JSON.stringify(id)},gr:150,por:null,q:null}]}); save(true)`);
  limpiar(); ev(`A.dAdd('merienda')`); a.avanzar(300); ev(`A.alTab&&A.alTab('comidas')`); a.avanzar(300); revisa(T, 'comidas guardadas');
  ev(`A.alMealAdd('cg1')`); a.avanzar(400); const antes2 = d.items.length; d = cuadra(T, 'tras añadir comida guardada');
  ok(`${T} la comida guardada añade ${antes2}→${d.items.length} entradas`, d.items.length > antes2, JSON.stringify(d.items.map(e => e.m)));
  limpiar();
  // 6. quitar y deshacer
  const quitar = d.items[0]; const k0 = d.items.length; ev(`dDel(${JSON.stringify(quitar.id)})`); a.avanzar(300); revisa(T, 'tras quitar');
  d = cuadra(T, 'tras quitar'); ok(`${T} quitar baja una entrada`, d.items.length === k0 - 1, d.items.length);
  const ts = aviso(); ok(`${T} aviso de deshacer visible: «${ts}»`, /(quitado|removed|removido)/i.test(ts) && /(Deshacer|Undo|Desfazer)/i.test(ts), ts);
  ev(`document.querySelector('.toast button').click()`); a.avanzar(300); revisa(T, 'tras deshacer (aviso)');
  d = cuadra(T, 'tras deshacer'); ok(`${T} deshacer devuelve la entrada`, d.items.length === k0, d.items.length);
  const errs = a.errores.splice(0).filter(e => !DE_JSDOM.test(e)); ok(`${T} sin errores de consola`, !errs.length, errs.slice(0, 3).join(' | '));
}
console.log(`PRUEBAS ${n} MAL ${mal}`);
await a.cerrar();
process.exit(mal ? 1 : 0);
