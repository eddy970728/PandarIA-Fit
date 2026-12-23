// 2.0 · Ronda 46 (23 dic 2026): Agua y mascotas como flujo de uso en es/en/pt × 3 plataformas: anotar agua, otra bebida, deshacer, meta cumplida,
// mascotas (gratis, Premium sin Premium, por reto, Pioneer), ventanitas que no se apilan, elegir y que se conserve.
// Cada paso: total del día = suma del registro, sin NaN, sin «…», sin español en en/pt, sin errores de consola.
// Uso: node tests/agua-flujo-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.AG24_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, AG24_HIJO: '1', AG24_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Agua y mascotas como flujo (ronda 46)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.AG24_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 18), seed: 46 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
// palabras solo españolas (no portuguesas) de Agua y Mascotas
const ES = /\b(Mascotas|Elige quién|Cerrar|Exclusivo de Premium|bloqueada|Gratis|Fundadores · con|Por reto|Meta de agua|Deshacer|Bebiste|Hoy bebiste|Agua de hoy|Otra bebida|días con la meta)\b/;
const base = (L, prem) => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}'; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>${prem}; S.masc=null; nut().water={}; nut().waterLog={}; nd().diario={}; save(true); applyLang&&applyLang(); render()`);
const aviso = () => ev(`[...document.querySelectorAll('.toast')].map(e=>e.textContent).join(' | ')`);
const revisa = (T, paso, soloEs) => { const t = a.texto() + ' ' + aviso();
  ok(`${T} ${paso}: sin NaN`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
  ok(`${T} ${paso}: sin «…»`, !/…|\.\.\./.test(t.replace(/(Preparando|Preparing)[^.…]*…/g, '')), (/.{20}(…|\.\.\.).{10}/.exec(t) || [''])[0]);
  if (T.startsWith('[en')) ok(`${T} ${paso}: sin español`, !ES.test(t), (ES.exec(t) || [''])[0]); };
const cuadra = (T, paso) => { const k = ev('dayKey()'), log = J(`wLog('${k}')`), dir = J(`(nut().water||{})['${k}']||0`), s = log.reduce((x, e) => x + (+e.ml || 0), 0);
  ok(`${T} ${paso}: agua anotada = suma del registro (${dir} / ${s})`, dir === s, JSON.stringify(log)); ok(`${T} ${paso}: waterToday finito (${ev('waterToday()')})`, Number.isFinite(+ev('waterToday()')) && +ev('waterToday()') >= dir); return { log, dir }; };
for (const [L, prem] of [['es', false], ['en', false], ['pt', false], ['es', true], ['en', true], ['pt', true]]) {
  const T = `[${L}${prem ? ' Premium' : ''}]`;
  base(L, prem); a.avanzar(1200); limpiar(); a.errores.splice(0);
  ev('A.tabNav("agua")'); a.avanzar(400); revisa(T, 'pantalla Agua vacía');
  ok(`${T} abre en Agua`, ev('TAB') === 'agua', ev('TAB'));
  // 1. anotar agua y deshacer
  ev('A.water(250)'); a.avanzar(200); let d = cuadra(T, 'tras 250'); ok(`${T} 250 ml`, d.dir === 250, d.dir);
  ev('A.water(500)'); a.avanzar(200); d = cuadra(T, 'tras 500'); ok(`${T} 750 ml y 2 registros`, d.dir === 750 && d.log.length === 2, JSON.stringify(d.log));
  ev('A.water(-1)'); a.avanzar(200); d = cuadra(T, 'tras deshacer'); ok(`${T} deshacer quita el último (250 ml)`, d.dir === 250 && d.log.length === 1, JSON.stringify(d.log));
  ev('A.water(-1)'); ev('A.water(-1)'); a.avanzar(200); d = cuadra(T, 'deshacer de más'); ok(`${T} deshacer sin registro no baja de 0`, d.dir === 0, d.dir);
  revisa(T, 'tras deshacer');
  // 2. meta cumplida: un aviso, no dos
  const meta = +ev('waterGoal()'); ok(`${T} meta entre 1200 y 5000 ml (${meta})`, meta >= 1200 && meta <= 5000);
  ev(`document.querySelectorAll('.toast').forEach(e=>e.remove())`); ev(`A.water(${meta - 100})`); a.avanzar(200);
  ev('A.water(200)'); a.avanzar(200); const av1 = aviso(); ok(`${T} al llegar a la meta sale el aviso`, /Meta de agua cumplida|Water goal reached|Meta de água cumprida/.test(av1), av1);
  ev(`document.querySelectorAll('.toast').forEach(e=>e.remove())`); ev('A.water(250)'); a.avanzar(200);
  ok(`${T} pasada la meta no repite el aviso`, !/Meta de agua cumplida|Water goal reached|Meta de água cumprida/.test(aviso()), aviso()); revisa(T, 'meta cumplida');
  cuadra(T, 'tras la meta');
  // 3. mascotas: abrir, no apilar
  limpiar(); ev('A.mascotas()'); ev('A.mascotas()'); a.avanzar(300);
  ok(`${T} abrir mascotas dos veces deja una sola ventana`, +ev('MODALS.length') === 1 && +ev(`document.querySelectorAll('#modals .sheet').length`) === 1, ev('MODALS.length')); revisa(T, 'ventana de mascotas');
  const ids = J(`[...document.querySelectorAll('#modals .masct')].map(b=>b.dataset.v)`);
  ok(`${T} hay 2 gratis + 10 Premium + 9 por reto (sin Pioneer: ${ids.length})`, ids.length === 21 && !ids.includes('bao-pionero'), ids.join());
  const bloq = J(`[...document.querySelectorAll('#modals .masct.lock')].length`);
  ok(`${T} bloqueadas: ${prem ? '9 (solo los retos)' : '19 (Premium y retos)'} (${bloq})`, bloq === (prem ? 9 : 19), bloq);
  // 4. mascota Premium: gratis → una ventanita; Premium → se elige
  ev(`A.mascElegir('bao-turbo')`); ev(`A.mascElegir('bao-turbo')`); a.avanzar(300);
  if (!prem) { ok(`${T} Premium sin Premium: una sola ventanita (${ev(`document.querySelectorAll('#mascPremM').length`)})`, +ev(`document.querySelectorAll('#mascPremM').length`) === 1); revisa(T, 'ventanita Premium');
    ok(`${T} la mascota no cambia`, ev('mascActual().id') === 'bao-sediento', ev('mascActual().id')); }
  else { ok(`${T} con Premium se elige Bao turbo`, ev('mascActual().id') === 'bao-turbo', ev('mascActual().id')); ok(`${T} elegir cierra la ventana`, +ev('MODALS.length') === 0, ev('MODALS.length')); }
  limpiar(); ev('A.mascotas()'); a.avanzar(200);
  // 5. mascota por reto sin ganar: ventana con progreso; no cambia
  ev(`A.mascElegir('botella')`); a.avanzar(300); revisa(T, 'reto bloqueado'); ok(`${T} reto bloqueado no cambia la mascota`, ev('mascActual().id') !== 'botella', ev('mascActual().id'));
  ok(`${T} reto con texto de progreso (con números)`, /\d/.test(a.texto()), a.texto().slice(0, 150));
  limpiar();
  // 6. elegir gratis y que se conserve tras guardar y recargar el estado
  ev(`A.mascotas()`); ev(`A.mascElegir('vaso')`); a.avanzar(300); ok(`${T} Vaso elegido`, ev('mascActual().id') === 'vaso', ev('mascActual().id'));
  ev('save(true)'); const sel = ev('JSON.parse(JSON.stringify(S.masc)).sel'); ok(`${T} la elegida queda guardada (${sel})`, sel === 'vaso');
  ev('A.tabNav("agua")'); a.avanzar(300); revisa(T, 'Agua con Vaso');
  // 7. ganada por reto: sí se elige; Pioneer solo con fundador
  ev(`mascS().got.botella=1; save(true)`); limpiar(); ev('A.mascotas()'); a.avanzar(200); ev(`A.mascElegir('botella')`); a.avanzar(300);
  ok(`${T} reto ganado se elige`, ev('mascActual().id') === 'botella', ev('mascActual().id'));
  ev(`mascS().pio.ok=1; save(true)`); limpiar(); ev('A.mascotas()'); a.avanzar(200);
  ok(`${T} con Pioneer aparece en la lista`, J(`[...document.querySelectorAll('#modals .masct')].map(b=>b.dataset.v)`).length === 22, ev(`document.querySelectorAll('#modals .masct').length`));
  revisa(T, 'mascotas con Pioneer'); limpiar();
  // 8. «Otra bebida» y color: no rompe el total
  ev(`nd().diario['${ev('dayKey()')}']=[{id:uid(),fid:'x_cafe',n:'Café',m:'desayuno',gr:200,k:2,p:0,c:0,g:0,f:0,a:0,na:2,t:Date.now()}]; save(true)`); ev('render()'); a.avanzar(300);
  revisa(T, 'con una bebida del diario'); ok(`${T} waterToday cuenta lo anotado + bebidas del diario`, +ev('waterToday()') >= d.dir, ev('waterToday()'));
  const err = a.errores.filter(e => !/Not implemented|createObjectURL|HTMLMedia|scrollTo|scrollBy/.test(e)); ok(`${T} sin errores de consola`, !err.length, err.join(' | '));
}
console.log(`\nPRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
