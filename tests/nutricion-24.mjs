// 2.0 · Ronda 37 (22 dic 2026): Nutrición › Hoy con TODOS sus apartados abiertos (Mis alimentos, Comido frente a gastado, El día por horas,
// Tendencias) con 14 días de diario, entrenos y agua, en es/en/pt × 3 plataformas × gratis/Premium/menor de edad: totales que cuadran entre
// anillos, cuadros, balance, día por horas y tendencias; sin NaN, sin «…», sin español en en/pt y sin errores de consola.
// Uso: node tests/nutricion-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.NT24_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, NT24_HIJO: '1', NT24_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Nutrición › Hoy con apartados (ronda 37)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.NT24_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 18), seed: 37 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const DE_JSDOM = /Not implemented|createObjectURL|HTMLMedia|scrollTo|scrollBy/;
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const ES = /Comido frente a gastado|El día por horas|Mis alimentos|Tendencias|Gastado hasta ahora|Previsto al final|Añadir comida|Anota tu primera|Calorías de la semana|Equilibrio de macros|Tus últimos 7 días|Repite lo de siempre|COMIDAS GUARDADAS|CALORÍAS|CALIDAD DE LA SEMANA|AGUA \(%|AYUNOS/;
const base = (L, prem, edad) => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}'; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true});
  S.profile={name:'Ana',age:${edad},height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>${prem}; NUT_DAY=null; NSEG='comida'; NSUB='hoy'; S.settings.fold={}; save(true); applyLang&&applyLang(); render();`);
const dia = m => ev(`dayKey(Date.now()-${m}*DAY)`);
const E = (k, m, nom, kc, p, c, g) => ev(`(()=>{ const n=nd(); (n.diario['${k}']=n.diario['${k}']||[]).push({id:uid(),fid:'x_${nom}',n:'${nom}',m:'${m}',gr:100,k:${kc},p:${p},c:${c},g:${g},f:1,a:0,na:50,t:horaEn('${k}','${m}')}); save(true); })()`);
const llenar = () => {
  ev('nd().diario={}; nd().comidas=[]; nd().fav=[]; S.sessions=[]; nut().waterLog={}; nut().water={}; save(true)');
  for (let i = 0; i < 14; i++) {
    const k = dia(i); E(k, 'desayuno', 'Avena' + i, 300 + i * 10, 10, 50, 6); E(k, 'almuerzo', 'Pollo' + i, 500, 40, 10, 12);
    if (i % 2 === 0) E(k, 'cena', 'Pasta' + i, 600, 15, 90, 8);
    ev(`(()=>{ const n=nut(), k='${k}'; n.waterLog=n.waterLog||{}; const t0=new Date(k+'T09:00').getTime(); n.waterLog[k]=[{ml:250,t:t0},{ml:250,t:t0+60000},{ml:500,t:t0+4*3600000}]; n.water[k]=1000; })()`);
    if (i % 3 === 1) ev(`S.sessions.push({id:uid(),routineName:'Rutina ${i}',name:'Rutina ${i}',start:new Date('${k}T07:00').getTime(),end:new Date('${k}T07:50').getTime(),sets:[],exercises:[],kcal:300})`);
  }
  ev('save(true); render()');
};
const abrirTodo = () => { ev('A.tabNav("nutricion")'); a.avanzar(300); if (!ev(`foldOpen('nMisAl')`)) ev(`A.fold('nMisAl')`); a.avanzar(300); };
const num = s => +String(s).replace(/[^\d]/g, '');
for (const L of ['es', 'en', 'pt']) for (const [modo, prem, edad] of [['Premium', true, 34], ['gratis', false, 34], ['menor', true, 15]]) {
  const T = `[${L} ${modo}]`;
  base(L, prem, edad); a.avanzar(1200); limpiar(); a.errores.splice(0); llenar();
  ev('nd().fav=[]'); // favoritos vacíos: el texto de ayuda
  abrirTodo();
  let t = a.texto();
  ok(`${T} sin NaN/undefined`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
  const t2 = t.replace(/(Preparando las recetas|Preparing the recipes|Preparando as receitas)…/g, '');   // aviso de carga, no un texto cortado
  ok(`${T} sin «…»`, !/…|\.\.\./.test(t2), (/.{20}(…|\.\.\.).{10}/.exec(t2) || [''])[0]);
  if (L !== 'es') ok(`${T} sin español`, !ES.test(t), (ES.exec(t) || [''])[0]);
  ok(`${T} Hoy: Mis alimentos, y lo de Análisis ya no`, ev('document.getElementById("view").innerHTML').includes('data-v="nMisAl"') && ev(`!document.querySelector('#view .nhoras')`), '');
  ev("A.nsub('analisis')"); a.avanzar(300); const html = ev('document.getElementById("view").innerHTML'), an = a.texto(); ok(`${T} Análisis sin NaN`, !RAROS.test(an), (RAROS.exec(an) || [''])[0]); if (L !== 'es') ok(`${T} Análisis sin español`, !ES.test(an), (ES.exec(an) || [''])[0]);
  { const B = { es: 'Comido frente a gastado', en: 'Eaten vs burned', pt: 'Comido x gasto' }[L]; ok(`${T} Análisis: calidad, horas, tendencias y comido frente a gastado (menos si es menor)`, html.includes('nhoras') && (edad < 18 ? !an.includes(B) : an.includes(B)), an.slice(0, 200)); }
  // totales: anillo de calorías = suma de los cuadros = dayTotals
  const hoy = dia(0), Tk = J(`dayTotals('${hoy}')`);
  ok(`${T} hoy suma 1400 (310+500+600 con i=0: 300+500+600)`, Tk.k === 1400, JSON.stringify(Tk));
  ev("A.nsub('hoy')"); a.avanzar(200);
  const tiles = J(`[...document.querySelectorAll('.mtile .mt')].map(b=>b.getAttribute('aria-label'))`);
  const sumT = tiles.map(s => { const m = /: ([\d.,]+) ?kcal/.exec(s); return m ? num(m[1]) : 0; }).reduce((x, y) => x + y, 0);
  ok(`${T} los cuadros de comida suman el total`, sumT === Tk.k, tiles.join(' | '));
  // día por horas: una fila por comida y el agua seguida junta
  ev("A.nsub('analisis')"); a.avanzar(200);
  const horas = J(`[...document.querySelectorAll('.nhoras .nh')].map(e=>e.textContent)`);
  ok(`${T} día por horas: 3 comidas + 2 grupos de agua (+ entreno si hay)`, horas.length >= 5 && horas.length <= 6, horas.join(' | '));
  const hh = J(`[...document.querySelectorAll('.nhoras .nh .nht')].map(e=>e.textContent)`);
  const min = x => { const m = /(\d+):(\d+)\s*(AM|PM)?/i.exec(x); if (!m) return null; let h = +m[1] % 12 + (/PM/i.test(m[3] || '') ? 12 : 0); if (!m[3]) h = +m[1]; return h * 60 + +m[2]; };
  ok(`${T} día por horas ordenado por hora`, hh.map(min).every((x, i, v) => i === 0 || x === null || v[i - 1] === null || v[i - 1] <= x), hh.join(','));
  const agua = horas.filter(x => /(Agua|Water|Água)/.test(x));
  ok(`${T} el agua del día por horas suma 1 L (0,5 + 0,5)`, agua.length === 2 && /500/.test(agua[0]) && /500/.test(agua[1]), agua.join(' | '));
  // tendencias: última barra = hoy
  const tend = ev(`(()=>{ const d=document.createElement('div'); d.innerHTML=nutTendencias('${hoy}'); const tx=[...d.querySelectorAll('svg.chart')][0]; return tx? [...tx.querySelectorAll('text')].map(x=>x.textContent).join('|') : ''; })()`);
  ok(`${T} tendencias: se ve el total de hoy`, tend.includes(Math.round(Tk.k).toLocaleString('es').replace(/\s/g, '')) || tend.includes('1400') || tend.includes('1.400') || tend.includes('1,400') || /1\D?400/.test(tend), tend);
  // balance
  if (edad >= 18 && prem) {
    const b = ev(`nutBalanceHtml('${hoy}')`), g = J(`nutGasto('${hoy}')`);
    ok(`${T} balance con números finitos`, g && Number.isFinite(g.previsto) && Number.isFinite(g.ahora) && g.ahora <= g.previsto && !RAROS.test(b), JSON.stringify(g));
    const d = Tk.k - g.previsto, esp = Math.abs(d) <= 150 ? /Equilib|Balance|Equilíb/ : d < 0 ? /Déficit|Deficit/ : /Superávit|Surplus/;
    ok(`${T} la etiqueta del balance coincide con el signo (${d})`, esp.test(b.replace(/<[^>]+>/g, ' ')), b.replace(/<[^>]+>/g, ' ').slice(0, 120));
    ok(`${T} «Comido» del balance = total de hoy`, new RegExp('(Comido|Eaten)[^0-9]*' + String(Tk.k).slice(0, 1) + '\\D?' + String(Tk.k).slice(1)).test(b.replace(/<[^>]+>/g, '')), b.replace(/<[^>]+>/g, ' ').slice(0, 200));
    // un entreno hoy suma al gasto previsto
    const antes = g.previsto; ev(`S.sessions.push({id:uid(),routineName:'Extra',name:'Extra',start:Date.now()-3600000,end:Date.now()-600000,sets:[],exercises:[],kcal:250}); save(true)`);
    const g2 = J(`nutGasto('${hoy}')`); ok(`${T} un entreno hoy no baja el gasto previsto`, g2.previsto >= antes, antes + ' → ' + g2.previsto);
  }
  // Mis alimentos: favoritos y comidas guardadas
  ev("A.nsub('hoy')"); a.avanzar(200);
  ev(`(()=>{ const n=nd(); n.fav=[]; n.comidas=[{id:'c1',n:'Mi desayuno',items:[]},{id:'c2',n:'',items:[]}]; save(true); render(); })()`);
  t = a.texto(); ok(`${T} Mis alimentos con una comida sin nombre usa «Comida/Meal/Refeição»`, /(Comida|Meal|Refeição)/.test(t) && !RAROS.test(t));
  if (L !== 'es') ok(`${T} Mis alimentos sin español`, !ES.test(t), (ES.exec(t) || [''])[0]);
  // tocar cada botón de Hoy
  const ac = J(`[...document.querySelectorAll('#view [data-a]')].map(b=>b.dataset.a+'|'+(b.dataset.v||''))`);
  const vistos = new Set();
  for (const kv of ac) { const [k, v] = kv.split('|'); if (vistos.has(k) || /^(del|dDel|reset|borrar|wipe|logout|cloud|sig|dPay|payOpen|premium|fold|dSaveMeal)/i.test(k)) continue; vistos.add(k);
    try { ev(`A['${k}'](${JSON.stringify(v || undefined)})`); } catch (e) { ok(`${T} tocar ${k} sin excepción`, false, e.message); }
    a.avanzar(120); t = a.texto(); if (RAROS.test(t)) ok(`${T} tras ${k} sin NaN`, false, (RAROS.exec(t) || [''])[0]); limpiar(); abrirTodo(); }
  ok(`${T} ${vistos.size} botones tocados`, vistos.size > 3);
  const errs = a.errores.splice(0).filter(e => !DE_JSDOM.test(e)); ok(`${T} sin errores de consola`, !errs.length, errs.slice(0, 3).join(' | '));
}
console.log(`PRUEBAS ${n} MAL ${mal}`);
await a.cerrar();
process.exit(mal ? 1 : 0);
