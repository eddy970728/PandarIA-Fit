// Auditoría nocturna 1.13 · El mismo dato en pantallas distintas tiene que coincidir.
// El fallo del agua (anillo 4,66 L y Mi PandarIA 3,8 L) era justo esto. Se llenan días realistas y se compara
// cada dato que aparece en más de un sitio: anillo de Agua, Mi PandarIA, reloj, widgets, Pregunta a PandarIA,
// resumen semanal, estadísticas y tarjetas de Hoy.
//   node tests/auditoria/consistencia.mjs [es|en|pt] [UY|MX|US|BR] [kg|lb]
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const leer = f => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
const html = leer('www/index.html'), watch = leer('www/watch.js');
const LANG = process.argv[2] || 'es', REG = process.argv[3] || 'UY', UNIT = process.argv[4] || 'kg';
const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
  w.PF_REGION = REG; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}});
  w.PF_IOS = true; w.Capacitor = {isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: {PFWatch: {estado: async () => ({emparejado: true, instalada: true}), enVivo: async () => {}, contexto: async () => {}, addListener: () => ({remove(){}})}}}; }});
const w = dom.window; await espera(400);
try{ w.eval(watch); }catch(e){ errs.push('watch.js: ' + e.message); }
await espera(300);
w.eval(`window.confetti=()=>{}; window.isPremium=()=>true; S.settings.onboarded=true; S.settings.lang='${LANG}'; S.settings.unit='${UNIT}';
  S.profile=Object.assign(S.profile||{},{name:'Eddy',age:29,height:178,weight:80,sex:'h',fitness:'activo',injuries:[],goal:'musculo'});
  MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); render();`);
// 14 días de uso: vasos de agua, bebidas en el diario, comidas, entrenos, ayunos
w.eval(`(()=>{ const n=nut(); n.waterLog=n.waterLog||{}; n.diario=n.diario||{}; n.fast=n.fast||{history:[]}; n.fast.history=n.fast.history||[];
  for (let i=13;i>=0;i--){ const t0=Date.now()-i*DAY, k=dayKey(t0); const vasos=4+(i%5);
    n.waterLog[k]=Array.from({length:vasos},(_,j)=>({ml:250,t:t0-j*3600e3,m:'vaso'})); n.water[k]=vasos*250+(i%3===0?300:0);
    n.diario[k]=[{fid:'14148',gr:355,m:'almuerzo'},{fid:'14209',gr:240,m:'desayuno'},{fid:'05062',gr:180,m:'almuerzo'},{fid:'20045',gr:200,m:'cena'},{fid:'01077',gr:250,m:'desayuno'}].slice(0,2+(i%4));
    if (i%2===0){ const s=t0-5*3600e3; S.sessions.push({id:'a'+i,routineId:'r1',routineName:'Tirón A',start:s,end:s+45*60000,items:[{exId:'press_banca',sets:[{kg:60,reps:8,done:true},{kg:60,reps:8,done:true}]}],prs:[],vol:960,intensity:6}); }
    if (i%3===1) n.fast.history.push({start:t0-16*3600e3,end:t0,ok:true,plan:'16:8'}); }
  MP_MEMO=null; save(); })()`);
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + (x || '')}`); if (!c) mal++; };
const num = s => +String(s).replace(/\./g, '').replace(',', '.');

// --- Agua ---
const anillo = +w.eval('waterToday()'), meta = +w.eval('waterGoal()');
const mp = JSON.parse(w.eval('JSON.stringify((d=>({agua:d.agua,P:d.P}))(mpCalc().dias[dayKey()]))'));
ok('Agua: Mi PandarIA = anillo de Agua', mp.agua === anillo, `${mp.agua} vs ${anillo}`);
const ctx = JSON.parse(w.eval('JSON.stringify(window.PF_watchDebug?PF_watchDebug().contexto:null)') || 'null');
ok('Agua: reloj = anillo de Agua', ctx && ctx.agua && ctx.agua.ml === Math.round(anillo), ctx && ctx.agua ? `${ctx.agua.ml} vs ${anillo}` : 'sin contexto del reloj');
ok('Agua: meta del reloj = meta del anillo', ctx && ctx.agua && ctx.agua.meta === Math.round(meta), ctx && ctx.agua ? `${ctx.agua.meta} vs ${meta}` : '');
// estadísticas de los últimos 7 días (pantalla de estadísticas del agua) frente a waterToday de cada día
const sem = JSON.parse(w.eval('JSON.stringify([...Array(7).keys()].map(i=>waterToday(dayKey(Date.now()-i*DAY))))'));
const mpSem = JSON.parse(w.eval('JSON.stringify([...Array(7).keys()].map(i=>{ const d=mpCalc().dias[dayKey(Date.now()-i*DAY)]; return d?d.agua:null; }))'));
ok('Agua: los 7 días de Mi PandarIA = los 7 días del anillo', JSON.stringify(sem) === JSON.stringify(mpSem), JSON.stringify(sem) + ' vs ' + JSON.stringify(mpSem));
// misión de agua: el punto de Mi PandarIA se da exactamente cuando el anillo llega a la meta
ok('Agua: el punto de la misión coincide con llegar a la meta del anillo', (mp.P.agua > 0) === (anillo >= meta), `P.agua=${mp.P.agua} anillo=${anillo} meta=${meta}`);

// --- Comida ---
const T = JSON.parse(w.eval('JSON.stringify(dayTotals(dayKey()))'));
ok('Calorías: reloj = diario', ctx && ctx.nutricion && ctx.nutricion.kcal === Math.round(T.k), ctx && ctx.nutricion ? `${ctx.nutricion.kcal} vs ${T.k}` : '');
ok('Proteína: reloj = diario', ctx && ctx.nutricion && ctx.nutricion.p === Math.round(T.p), ctx && ctx.nutricion ? `${ctx.nutricion.p} vs ${T.p}` : '');
const c = JSON.parse(w.eval('JSON.stringify(calcNutrition())'));
ok('Meta de calorías: reloj = teléfono', ctx && ctx.nutricion && (ctx.nutricion.meta == null || ctx.nutricion.meta === Math.round(c.kcal)), ctx && ctx.nutricion ? `${ctx.nutricion.meta} vs ${c.kcal}` : '');
const comidasReloj = ctx && ctx.nutricion ? ctx.nutricion.comidas.reduce((a, x) => a + x.kcal, 0) : null;
ok('Calorías por comida del reloj suman el total del día', comidasReloj != null && Math.abs(comidasReloj - Math.round(T.k)) <= ctx.nutricion.comidas.length, `${comidasReloj} vs ${T.k}`);

// --- Mi PandarIA ---
const C = JSON.parse(w.eval('JSON.stringify((C=>({total:C.total,racha:C.racha,hoy:C.dias[dayKey()].total}))(mpCalc()))'));
ok('Mi PandarIA: puntos de hoy del reloj = teléfono', ctx && ctx.mipandaria && (ctx.mipandaria.puntos === undefined || ctx.mipandaria.puntos === C.hoy), ctx && ctx.mipandaria ? `${ctx.mipandaria.puntos} vs ${C.hoy}` : '');
ok('Mi PandarIA: racha del reloj = teléfono', ctx && ctx.mipandaria && (ctx.mipandaria.racha === undefined || ctx.mipandaria.racha === C.racha), ctx && ctx.mipandaria ? `${ctx.mipandaria.racha} vs ${C.racha}` : '');
ok('Mi PandarIA: puntos de hoy ≤ 150 + bonos', C.hoy >= 0 && C.hoy <= 150 + 200, String(C.hoy));
const liga = w.eval('(()=>{ const C=mpCalc(), x=C.semanas[C.semanas.length-1]; return x&&x.media?Math.round((x.pts/x.media-1)*100):null; })()');
ok('Liga: porcentaje razonable o «más del doble»', liga === null || liga < 1000 || /más del doble|more than double|mais do dobro/.test(w.eval('SCREENS.mipandaria?SCREENS.mipandaria():""')), String(liga));

// --- Pantallas: sin NaN, undefined, null ni [object Object] en lo que se dibuja ---
const pantallas = ['hoy', 'rutinas', 'nutricion', 'mipandaria', 'historial', 'ajustes'];
for (const t of pantallas){
  let h = ''; try{ w.eval(`S.tab='${t}'; render();`); h = w.document.getElementById('view') ? w.document.getElementById('view').textContent : ''; }catch(e){ h = 'ERR ' + e.message; }
  const malo = h.match(/\bNaN\b|\bundefined\b|\[object Object\]|\bnull\b|Infinity/);
  ok(`Pantalla ${t}: sin NaN, undefined, null ni Infinity`, !malo, malo ? h.slice(Math.max(0, malo.index - 60), malo.index + 40) : '');
}
ok('Sin errores de la app', !errs.length, errs.slice(0, 5).join(' | '));
console.log(`[${LANG}-${REG}-${UNIT}]`);
console.log(res.join('\n'));
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(0);
