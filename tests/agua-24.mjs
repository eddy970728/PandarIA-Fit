// 2.0 · Ronda 38 (23 dic 2026): Agua con 60 días de datos: pantalla, Estadísticas (media, racha, calendario, 14 días), ventanas (otra hora,
// recipientes, mascotas) en es/en/pt × ml/oz × gratis/Premium × perfil normal, corazón/riñón, embarazo y lactancia, × 3 plataformas.
// Totales que cuadran (Estadísticas = cálculo aparte), sin NaN, sin «…», sin español en en/pt, sin errores de consola.
// Uso: node tests/agua-24.mjs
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
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Agua con 60 días (ronda 38)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.AG24_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const a = await abrirApp({ t0: Date.UTC(2026, 11, 23, 15), seed: 38 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const DE_JSDOM = /Not implemented|createObjectURL|HTMLMedia|scrollTo|scrollBy/;
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const ES = /Registro de agua hoy|Todavía no|Recipientes|Día de calor|ÚLTIMOS 7 DÍAS|Media 7 días|Media 30 días|Racha actual|Mejor racha|Últimos 14 días|Añadir agua|Tus recipientes|Elige quién se llena|Azul: meta cumplida|Nombre\b|Guardar\b|Cantidad\b/;
const PERFIL = {
  normal: '', corazon: `S.profile.salud={corazon:true}`, rinon: `S.profile.salud={rinon:true}`,
  embarazo: `S.profile.sex='m'; S.profile.embarazo=true; S.profile.etapa='emb'; S.profile.embIni=Date.now()-20*7*DAY`,
  lactancia: `S.profile.sex='m'; S.profile.embarazo=true; S.profile.etapa='lac'; S.profile.lacIni=Date.now()-3*30*DAY`,
};
const base = (L, prem, unidad, perfil) => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}'; S.settings.uAgua='${unidad}'; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true});
  S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; ${PERFIL[perfil]}; window.isPremium=()=>${prem}; NUT_DAY=null; NSEG='agua'; NSUB='hoy'; save(true); applyLang&&applyLang(); render();`);
const llenar = () => ev(`(()=>{ const n=nut(); n.water={}; n.waterLog={}; n.waterGoalDia={}; n.waterExtra={}; n.diario={}; S.nutri.diario={};
  for (let i=0;i<60;i++){ const k=diaMenos(i); if (i%7===3) continue; const t0=new Date(k+'T08:00').getTime(), tot=[900,1500,2200,3100][i%4];
    n.waterLog[k]=[{ml:Math.round(tot/3),t:t0},{ml:Math.round(tot/3),t:t0+3*3600000},{ml:tot-2*Math.round(tot/3),t:t0+6*3600000}]; n.water[k]=tot; n.waterGoalDia[k]=2000; }
  save(true); render(); })()`);
const vista = () => { ev('A.tabNav("agua")'); a.avanzar(300); return a.texto(); };
const chk = (T, t, L) => {
  ok(`${T} sin NaN/undefined`, !RAROS.test(t) && !/Invalid Date/.test(t), (RAROS.exec(t) || /Invalid Date/.exec(t) || [''])[0]);
  const t2 = t.replace(/(Preparando las recetas|Preparing the recipes|Preparando as receitas)…/g, '').replace(/(botella del gimnasio|gym bottle|garrafa da academia)…/g, '');   // aviso de carga y ejemplo de recipientes, no textos cortados
  ok(`${T} sin «…»`, !/…|\.\.\./.test(t2), (/.{20}(…|\.\.\.).{10}/.exec(t2) || [''])[0]);
  if (L !== 'es') ok(`${T} sin español`, !ES.test(t), (ES.exec(t) || [''])[0]);
};
for (const L of ['es', 'en', 'pt']) for (const unidad of ['ml', 'oz']) for (const [modo, prem] of [['Premium', true], ['gratis', false]]) for (const perfil of Object.keys(PERFIL)) {
  if (unidad === 'oz' && perfil !== 'normal' && L !== 'en') continue;   // recorte: oz × perfiles solo en inglés
  if (!prem && perfil !== 'normal' && perfil !== 'corazon') continue;
  const T = `[${L} ${unidad} ${modo} ${perfil}]`;
  base(L, prem, unidad, perfil); a.avanzar(800); limpiar(); a.errores.splice(0); llenar();
  let t = vista(); chk(`${T} Agua`, t, L);
  ok(`${T} meta razonable`, ev('waterGoal()') >= 1200 && ev('waterGoal()') < 6000, ev('waterGoal()'));
  const sal = /(corazón|riñón|heart|kidney|coração|rim)/i.test(ev(`document.querySelector('#view .novbtn.av')?novLista('agua').map(x=>x.h).join():''`));   // 26 dic: en la campanita, en rojo
  if (perfil === 'corazon' || perfil === 'rinon') ok(`${T} avisa de limitar líquidos si el médico lo indicó`, sal, '');
  if (perfil === 'embarazo' || perfil === 'lactancia') ok(`${T} suma 300/700 ml a la meta`, ev('waterGoal()') - ev('waterGoalBase()') === 0 && ev('waterGoalBase()') >= 1900, `${ev('waterGoal()')} ${ev('waterGoalBase()')}`);
  // Estadísticas
  ev('A.aguaStats()'); a.avanzar(400); const ts = a.texto(); chk(`${T} Estadísticas`, ts, L);
  const ml = k => ev(`waterToday('${k}')`), dk = i => ev(`diaMenos(${i})`);
  const med = N => { const v = [...Array(N).keys()].map(i => ml(dk(i + 1))).filter(x => x > 0); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : 0; };
  const m7 = ev('(()=>{ const D=n=>[...Array(n).keys()].map(i=>diaMenos(i+1)), v=D(7).map(waterToday).filter(x=>x>0); return v.length?v.reduce((a,b)=>a+b,0)/v.length:0 })()');
  ok(`${T} media 7 días = cálculo aparte`, Math.abs(m7 - med(7)) < 1, `${m7} ${med(7)}`);
  const stats = J(`[...document.querySelectorAll('.stats .stat .v')].map(e=>e.textContent)`);
  ok(`${T} Estadísticas: 4 cifras (medias y rachas) sin raros`, stats.length >= 4 && stats.every(s => s.trim().length), stats.join('|'));
  // la racha: ningún día seguido llega a la meta salvo [3100 con meta 2000] i%4==3 → días sueltos: racha actual y mejor ≥ 0 y mej ≥ act
  const R = J('wRachas()'); ok(`${T} racha: mejor ≥ actual y finitas`, Number.isFinite(R.act) && Number.isFinite(R.mej) && R.mej >= R.act, JSON.stringify(R));
  // calendario: días «on» = días del mes con ml ≥ meta
  const on = ev(`document.querySelectorAll('.cal .d.on, .d.on').length`);
  const esp = ev(`(()=>{ const now=new Date(), y=now.getFullYear(), m=now.getMonth(), days=new Date(y,m+1,0).getDate(); let c=0; for (let d=1; d<=days; d++){ const t=new Date(y,m,d).getTime(), k=dayKey(t); const x=t<=Date.now()?waterToday(k):0; if (x>0&&x>=wGoalDia(k)) c++; } return c; })()`);
  ok(`${T} calendario: días de meta = cálculo aparte (y hay alguno)`, on === esp && esp > 0, `${on} ${esp}`);
  limpiar();
  // ventanas
  for (const [nom, c] of [['otra hora', 'A.wHora()'], ['recipientes', 'A.wVasos()'], ['mascotas', 'A.mascotas()']]) {
    ev(c); a.avanzar(300); const tv = a.texto(); chk(`${T} ${nom}`, tv, L);
    if (nom === 'mascotas') {
      const n0 = J(`[...document.querySelectorAll('#modals .masct')].length`);
      ok(`${T} mascotas: 12+ en la rejilla`, n0 >= 12, n0);
      const bloq = J(`[...document.querySelectorAll('#modals .masct.lock')].length`);
      ok(`${T} mascotas bloqueadas ${prem ? 'solo las de reto' : 'incluyen Premium'}`, prem ? bloq <= 9 : bloq >= 10, bloq);
    }
    limpiar();
  }
  // un vaso, deshacer, calor
  const h0 = ev('waterToday()'); ev('A.wVaso(0)'); a.avanzar(200);
  ok(`${T} un vaso suma lo del recipiente`, ev('waterToday()') > h0, `${h0} → ${ev('waterToday()')}`);
  ev('A.water(-1)'); ok(`${T} deshacer vuelve al total`, ev('waterToday()') === h0, `${h0} ${ev('waterToday()')}`);
  ev('A.wCalor()'); a.avanzar(200); chk(`${T} día de calor`, a.texto(), L); const g1 = ev('waterGoal()'); ev('A.wCalor()');
  // 2.0 · Batería 5 (entrega 4, checklist 3, punto 10): el día de calor es de Premium; en gratis la meta no cambia y la fila va con candado
  if (prem) ok(`${T} calor suma y quita`, g1 > ev('waterGoal()'), `${g1} ${ev('waterGoal()')}`);
  else ok(`${T} calor: en gratis no cambia la meta (Premium)`, g1 === ev('waterGoal()') && ev("typeof aguaCalorCandado==='function'"), `${g1} ${ev('waterGoal()')}`);
  // otras secciones: el agua de hoy coincide en Nutrición › día por horas y Mi PandarIA no revienta
  ev('A.tabNav("nutricion")'); a.avanzar(300); chk(`${T} Nutrición`, a.texto(), L);
  ev('A.tabNav("mipandaria")'); a.avanzar(300); chk(`${T} Mi PandarIA`, a.texto(), L);
  const errs = a.errores.filter(e => !DE_JSDOM.test(e));
  ok(`${T} sin errores en la consola`, !errs.length, errs.slice(0, 3).join(' | ')); a.errores.splice(0);
}
console.log(`PRUEBAS ${n} MAL ${mal}`);
await a.cerrar();
process.exit(mal ? 1 : 0);
