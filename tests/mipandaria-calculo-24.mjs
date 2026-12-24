// 2.0 · Ronda 42 (23 dic 2026): Mi PandarIA contra un cálculo aparte. 26 días (27 nov → 22 dic) con entrenos largos, cortos, escritos a mano,
// actividades, agua justa y escasa, comidas, ayunos y contenido; los puntos de cada día (entreno, plan, descanso, extra, agua, comida, ayuno,
// contenido), si el día cumple y la racha con comodín (gratis 1 al mes · Premium 1 por semana) se recalculan aquí desde los datos crudos y deben
// coincidir con `mpCalc()`; la pantalla (puntos de hoy, racha, retos, calendario y detalle de un día) sale con esas mismas cifras en es/en/pt.
// Uso: node tests/mipandaria-calculo-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.MC42_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, TZ: 'America/Montevideo', MC42_HIJO: '1', MC42_NOMBRE: nombre }, encoding: 'utf8', timeout: 900000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} comprobaciones en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Mi PandarIA contra un cálculo aparte (ronda 42)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.MC42_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const T = new Date(2026, 11, 22, 15).getTime(), H = 3600000, D = 24 * H, M = 60000;
const a = await abrirApp({ t0: T, seed: 42 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const ES = /\b(Misiones de hoy|Puntos de hoy|Tu semana|Retos|Resumen de hoy|Calendario|Moverte|Actividades de hoy|Mejor racha|días de racha|puntos para)\b/;
const PTS = { entreno: 40, plan: 10, descanso: 30, extra: 15, agua: 10, comida: 10, ayuno: 10, checkin: 5, contenido: 5, max: 150 };
const sumar = (k, i) => { const [y, m, d] = k.split('-').map(Number); const f = new Date(y, m - 1, d + i, 12); return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`; };
const INI = '2026-11-27', HOY = '2026-12-22';
for (const PREM of [false, true]) for (const L of ['es', 'en', 'pt']) {
  const et = `[${L}${PREM ? ' Premium' : ' gratis'}]`;
  ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}'; S.settings.unit='kg';
    S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>${PREM}; MP_MEMO=null; applyLang&&applyLang();
    S.plan={days:[1,3,5],order:[]}; nut().water={}; nut().waterLog={}; nut().diario={}; nut().fast.history=[]; nut().fast.active=null; S.sessions=[]; S.measures=[]; S.mp={unl:'2026-11-27',vis:{},bienvenida:0,nivelVisto:99};`);
  const metaBase = ev('waterGoalBase()'), exp = {};
  const dias = []; for (let k = INI, i = 0; k <= HOY; k = sumar(k, 1), i++) dias.push([k, i]);
  for (const [k, i] of dias) {
    const e = exp[k] = { norm: 0, acts: 0, agua: 0, comidas: 0, ayuno: false, vis: false, plan: [1, 3, 5].includes(new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8), 12).getDay()), rutina: false };
    const ses = (ini, min, extra) => ev(`S.sessions.push(Object.assign({id:uid(),routineName:'R',start:new Date('${k}T${ini}').getTime(),end:new Date('${k}T${ini}').getTime()+${min}*60000,items:[],vol:0},${extra || '{}'}))`);
    if (i % 3 !== 2) { ses('18:00', 35 + i, "{routineId:'r1'}"); e.norm++; e.rutina = true; }
    if (i % 7 === 4) { ses('09:00', 6, "{routineId:'r1'}"); }                       // demasiado corto: no cuenta
    if (i % 11 === 5) { ses('10:00', 45, "{ext:{manual:true}}"); }                  // escrito a mano: no cuenta
    if (i % 5 === 2) { ses('12:00', 7, "{mp:{ok:1,k:'core'}}"); ses('12:30', 7, "{mp:{ok:1,k:'cardio'}}"); ses('13:00', 7, "{mp:{ok:1,k:'yoga'}}"); e.acts = 3; }
    if (i % 4 !== 1) { ev(`nut().water['${k}']=${metaBase + 100}`); e.agua = metaBase + 100; } else if (i % 8 === 1) { ev(`nut().water['${k}']=${Math.round(metaBase / 3)}`); e.agua = Math.round(metaBase / 3); }
    if (i % 2 === 0) { for (const m of ['desayuno', 'cena']) ev(`(()=>{ const n=nd(); (n.diario['${k}']=n.diario['${k}']||[]).push({id:uid(),fid:'x',n:'C',m:'${m}',gr:100,k:300,p:10,c:30,g:5,f:1,a:0,na:50,t:new Date('${k}T13:00').getTime()}); })()`); e.comidas = 2; }
    if (i % 6 === 0) { ev(`nut().fast.history.push({start:new Date('${k}T08:00').getTime()-16*3600000,end:new Date('${k}T08:00').getTime(),plan:'16:8',goalH:16,ok:true})`); e.ayuno = true; }
    if (i % 9 === 0) { ev(`S.mp.vis['${k}']=1`); e.vis = true; }
  }
  ev('S.mp.plan=[{desde:"2026-11-27",days:[1,3,5]}]; save(true)'); a.avanzar(400); a.errores.splice(0);
  // —— cálculo aparte ——
  const usaAgua = true, base = {}, cumple = {};
  for (const [k] of dias) {
    const e = exp[k], norm = e.norm, acts = e.acts;
    const P = { entreno: norm ? 40 : 0, plan: e.plan && e.rutina ? 10 : 0, descanso: !e.plan && !norm && acts ? 30 : 0, extra: Math.min(2, acts) * 15, agua: e.agua > 0 && e.agua >= (k === HOY ? ev('waterGoal()') : ev(`wGoalDia('${k}')`)) ? 10 : 0, comida: e.comidas >= 2 ? 10 : 0, ayuno: e.ayuno ? 10 : 0, contenido: e.vis ? 5 : 0 };
    base[k] = Math.min(150, Object.values(P).reduce((x, y) => x + y, 0));
    const moverte = e.plan ? norm > 0 : (norm > 0 || acts > 0);
    cumple[k] = moverte && (!usaAgua || P.agua > 0);
  }
  let racha = 0, mejor = 0; const usados = {}, com = {};
  for (const [k] of dias) { if (k === HOY && !cumple[k]) break; if (cumple[k]) racha++; else { const per = PREM ? (() => { const f = new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8), 12); const d = (f.getDay() + 6) % 7; return sumar(k, -d); })() : k.slice(0, 7); if (!usados[per] && racha > 0) { usados[per] = 1; com[k] = 1; } else racha = 0; } mejor = Math.max(mejor, racha); }
  const C = J('(()=>{ const c=mpCalc(); return {dias:Object.fromEntries(Object.entries(c.dias).map(([k,x])=>[k,{base:x.base,bono:x.bono,total:x.total,cumple:x.cumple,P:x.P}])), racha:c.racha, mejor:c.mejor, total:c.total, comodines:c.comodines}; })()');
  let malDia = 0;
  for (const [k] of dias) {
    const x = C.dias[k]; if (!x) { ok(`${et} ${k}: existe en mpCalc`, false); continue; }
    if (x.base !== base[k]) { malDia++; ok(`${et} ${k}: puntos base`, false, `app ${x.base} · aparte ${base[k]} · ${JSON.stringify(x.P)} · ${JSON.stringify(exp[k])}`); }
    if (x.cumple !== cumple[k]) { malDia++; ok(`${et} ${k}: día cumplido`, false, `app ${x.cumple} · aparte ${cumple[k]}`); }
  }
  ok(`${et} los 26 días coinciden (puntos y cumplido)`, malDia === 0, malDia);
  ok(`${et} racha`, C.racha === racha, `app ${C.racha} · aparte ${racha}`);
  ok(`${et} mejor racha`, C.mejor === mejor, `app ${C.mejor} · aparte ${mejor}`);
  ok(`${et} comodines usados`, JSON.stringify(Object.keys(C.comodines).sort()) === JSON.stringify(Object.keys(com).sort()), `app ${Object.keys(C.comodines)} · aparte ${Object.keys(com)}`);
  const sumaDias = Object.values(C.dias).reduce((s, x) => s + x.total, 0);
  ok(`${et} total = suma de los días`, sumaDias === C.total, `${sumaDias} / ${C.total}`);
  ok(`${et} cada día entre 0 y 150 de base, bono ≥ 0`, Object.values(C.dias).every(x => x.base >= 0 && x.base <= 150 && x.bono >= 0));
  // —— pantalla ——
  limpiar(); ev(`A.tabNav('mipandaria')`); a.avanzar(500); limpiar(); ev(`A.tabNav('mipandaria')`); a.avanzar(500);
  const t = a.texto(), hoy = C.dias[HOY];
  ok(`${et} pantalla: puntos de hoy ${hoy.total} de 150, en el anillo`, new RegExp(`(?<!\\d)${hoy.total}(de|of) 150 (hoy|today|hoje)`).test(t.replace(/\s+(?=(de|of) 150)/g, '')), (/\d+\s*(de|of) 150/.exec(t) || [''])[0]);
  ok(`${et} pantalla: racha ${C.racha}`, C.racha ? new RegExp(`(Racha|Streak|Sequência): ${C.racha} (día|días|day|days|dia|dias)(?![a-zí])`).test(t) : true, '');
  ok(`${et} pantalla: mejor racha ${C.mejor}`, new RegExp(`(?<!\\d)${C.mejor} (días|days|dias)`).test(t), '');
  ok(`${et} sin NaN/undefined`, !RAROS.test(t), (RAROS.exec(t) || [])[0]);
  ok(`${et} sin «…»`, !/…|\.\.\./.test(t), (/.{15}(…|\.\.\.).{8}/.exec(t) || [])[0]);
  if (L !== 'es') ok(`${et} sin español`, !ES.test(t), (ES.exec(t) || [])[0]);
  const rangoTxt = J('(()=>{ const R=mpRango(mpCalc().total); return R.txt; })()'); ok(`${et} el rango mostrado (${rangoTxt}) está en pantalla`, t.includes(rangoTxt));
  // detalle de días y calendario
  for (const k of ['2026-11-27', '2026-12-01', '2026-12-10', '2026-12-21', HOY]) {
    limpiar(); ev(`A.mpDia('${k}')`); a.avanzar(300); const td = a.texto(), x = C.dias[k]; 
    ok(`${et} detalle ${k}: muestra ${x.total} puntos`, new RegExp(`${x.total}(?=\\s*(puntos|points|pontos))`).test(td), td.slice(-300));
    { const kc = ev(`dayTotals('${k}').k`), pr = Math.round(ev(`dayTotals('${k}').p`)); if (kc > 0) ok(`${et} detalle ${k}: el resumen de la comida dice ${kc} kcal`, new RegExp(`(?<!\\d)${kc.toLocaleString('es').replace('.', '\\.')}|${kc.toLocaleString('en')}`).test(td.slice(td.indexOf('kcal') - 8, td.indexOf('kcal') + 4)) && !/(?<!\d)0 kcal/.test(td), td.slice(-120)); }
    ok(`${et} detalle ${k}: sin NaN ni «…»`, !RAROS.test(td) && !/…/.test(td));
    if (L !== 'es') ok(`${et} detalle ${k}: sin español`, !ES.test(td), (ES.exec(td) || [])[0]);
  }
  limpiar(); ev('A.mpCal()'); a.avanzar(300); const tc = a.texto(); ok(`${et} calendario: sin NaN/undefined`, !RAROS.test(tc));
  if (L !== 'es') ok(`${et} calendario: sin español`, !ES.test(tc), (ES.exec(tc) || [])[0]);
  limpiar(); ev('A.mpLiga()'); a.avanzar(300); const tl = a.texto(); ok(`${et} liga: sin NaN/undefined`, !RAROS.test(tl)); ok(`${et} liga: sin «…»`, !/…/.test(tl));
  // los rangos nunca bajan: borrar todos los entrenos no baja el rango
  const antes = ev('mpRango(mpCalc().total).txt'); ev('S.sessions=[]; MP_MEMO=null; save(true)'); const desp = ev('mpRango(mpCalc().total).txt');
  ok(`${et} los rangos nunca bajan (${antes} → ${desp})`, antes === desp);
  const err = a.errores.splice(0).filter(e => !/Not implemented|createObjectURL|HTMLMediaElement|scrollTo|scrollBy/.test(String(e)));
  ok(`${et} sin errores de consola`, !err.length, err.join(' | '));
}
console.log(`PRUEBAS ${n} MAL ${mal}`); await a.cerrar(); process.exit(mal ? 1 : 0);
