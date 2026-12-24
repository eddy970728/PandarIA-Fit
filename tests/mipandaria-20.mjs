// 2.0 · Ronda 1 de pruebas intensivas (19-20 dic 2026): Mi PandarIA y misiones (retos).
// Comprueba el desbloqueo, los puntos de cada día, los límites (150/día), que el total cuadre con la suma de los días,
// que el rango nunca baje, que el día de cada registro sea el suyo, que los datos de agua, comida y ayuno coincidan con
// sus secciones, y que la pantalla salga sin NaN ni textos sin traducir en es/en/pt.
// Uso: node tests/mipandaria-20.mjs   (lanza navegador, Android e iPhone+Glass+reloj)
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.MP20_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, MP20_HIJO: '1', MP20_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Mi PandarIA 2.0');
  process.exit(mal ? 1 : 0);
}

const { abrirApp, RAROS, rng } = await import('./sim/app.mjs');
const NOMBRE = process.env.MP20_NOMBRE;
let n = 0, mal = 0;
const DE_JSDOM = /Not implemented|createObjectURL|HTMLMediaElement|scrollTo is not a function|scrollBy is not a function/;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);

const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 21 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const base = () => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='es'; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true});
  S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; MP_MEMO=null; save(true); render();`);
base(); a.avanzar(2000); a.errores.splice(0); limpiar();
const H = 3600000, M = 60000;
// hora local del día k (AAAA-MM-DD) a las h:mm
const en = (k, h, m = 0) => ev(`new Date('${k}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00').getTime()`);
const hoy = ev('dayKey()');
const dia = d => ev(`dayKey(new Date(mpK(dayKey())).getTime()+(${d})*86400000)`);
const ses = (k, h, min = 40, extra = '') => { const t = en(k, h); ev(`S.sessions.push({id:'s'+${t},routineId:'r1',routineName:'F',start:${t},end:${t + min * M},items:[],prs:[],vol:1000${extra}}); MP_MEMO=null;`); };
const C = () => J('(()=>{ const c=mpCalc(); return {dias:c.dias,total:c.total,racha:c.racha,mejor:c.mejor,retos:c.retos}; })()');

// ---------- 1. Desbloqueo ----------
ok('hoy cae dentro de la Temporada 0', hoy >= '2026-12-01' && hoy <= '2027-01-31', hoy);
ok('recién instalada: Mi PandarIA cerrada', ev('mpAbierta()') === false);
ses(dia(-1), 8, 5); ses(dia(-2), 8, 40, ',ext:{manual:true}'); ses(dia(-3), 8, 9);
ok('entrenos de 5 y 9 min o escritos a mano no cuentan para abrirla', ev('mpProgreso().ent') === 0 && ev('mpAbierta()') === false, ev('JSON.stringify(mpProgreso())'));
ses(dia(-4), 8); ses(dia(-5), 8);
ok('dos entrenos de verdad: sigue cerrada', ev('mpProgreso().ent') === 2 && ev('mpAbierta()') === false);
ses(dia(-6), 8);
ok('tercer entreno de verdad: se abre y guarda el día', ev('mpAbierta()') === true && !!ev('S.mp.unl') && ev('S.mp.bienvenida') === 1);
base();
// 7 días con actividad distinta (agua, comida) también la abren
// (como A.water: apunta en water y en waterLog)
for (let i = 1; i <= 6; i++) ev(`(()=>{ const k=dayKey(Date.now()-${i}*86400000); nut().water[k]=250; nut().waterLog=nut().waterLog||{}; nut().waterLog[k]=[{t:Date.now()-${i}*86400000,ml:250}]; })()`);
ok('6 días con agua: cerrada', ev('mpProgreso().dias') === 6 && ev('mpAbierta()') === false);
ev(`(()=>{ const k=dayKey(Date.now()-8*86400000); nut().waterLog=nut().waterLog||{}; nut().waterLog[k]=[{t:Date.now()-8*86400000,ml:250}]; })()`);
ok('7 días con actividad: se abre', ev('mpAbierta()') === true);

// ---------- 2. Puntos de un día ----------
base(); ev('mpS().unl=dayKey()');
const d1 = dia(-1);
ses(d1, 9);
let c = C();
ok('un entreno de 40 min: 40 puntos de entreno', c.dias[d1].P.entreno === 40 && c.dias[d1].base >= 40, JSON.stringify(c.dias[d1].P));
const d2 = dia(-2);
ses(d2, 9, 40, ',ext:{manual:true}'); ses(d2, 10, 9);
c = C();
ok('entreno a mano y de 9 min: 0 puntos', c.dias[d2].P.entreno === 0 && c.dias[d2].norm === 0, JSON.stringify(c.dias[d2].P));
const d3 = dia(-3);
ev(`(()=>{ nut().water['${d3}']=wGoalDia('${d3}'); nut().diario=nut().diario||{}; nut().diario['${d3}']=[{id:'a',n:'Pan',kcal:200,t:1,ml:0},{id:'b',n:'Queso',kcal:100,t:2}]; nut().fast.history=nut().fast.history||[]; nut().fast.history.push({start:${en(d3, 20)},end:${en(d3, 20) + 16 * H}-0,ok:true,goalH:16}); MP_MEMO=null; })()`);
c = C();
const x3 = c.dias[d3];
ok('agua en la meta: 10 puntos; 2 comidas: 10', x3.P.agua === 10 && x3.P.comida === 10, JSON.stringify(x3.P));
const fd = dia(-2);   // el ayuno se anota el día en que termina
ok('ayuno ok: cuenta el día en que termina, no el de empezar', c.dias[fd].ayuno === true && c.dias[d3].ayuno === false, `${d3}: ${c.dias[d3].ayuno} ${fd}: ${c.dias[fd].ayuno}`);
ev(`nut().water['${d3}']=Math.round(wGoalDia('${d3}')/2); MP_MEMO=null;`);
ok('agua a medias: 0 puntos', C().dias[d3].P.agua === 0);
ev(`nut().water['${d3}']=0; MP_MEMO=null;`);
ok('agua en 0: 0 puntos y sin «cumple» por agua', C().dias[d3].P.agua === 0);

// ---------- 3. Límite de 150 al día, total = suma, rango que no baja ----------
base(); ev('mpS().unl=dayKey()');
const dm = dia(-1);
ses(dm, 7); ses(dm, 12); ses(dm, 18);
ev(`(()=>{ const k='${dm}'; nut().water[k]=99999; nut().diario=nut().diario||{}; nut().diario[k]=[1,2,3].map(i=>({id:'c'+i,n:'x'+i,kcal:100,t:i})); S.diaLog=S.diaLog||{}; S.diaLog[k]={ck:1}; mpS().vis[k]=1; mpS().ck=mpS().ck||{}; mpS().ck[k]=1;
  S.sessions.push({id:'a1',routineId:'__cardio',routineName:'Yoga',start:${en(dm, 20)},end:${en(dm, 21)},items:[],vol:0,mp:{ok:1,k:'yoga'}},{id:'a2',routineId:'__cardio',routineName:'Paseo',start:${en(dm, 21)},end:${en(dm, 22)},items:[],vol:0,mp:{ok:1,k:'paseo'}},{id:'a3',routineId:'__cardio',routineName:'Baile',start:${en(dm, 22)},end:${en(dm, 23)},items:[],vol:0,mp:{ok:1,k:'baile'}}); MP_MEMO=null; })()`);
c = C();
ok('día con de todo: 100 de base (40+30+10+10+5+5) y nunca más de 150', c.dias[dm].base === 100 && c.dias[dm].base <= 150, JSON.stringify(c.dias[dm].P));
ok('extra: tope de 2 actividades (30)', c.dias[dm].P.extra === 30, c.dias[dm].P.extra);
ok('tres entrenos en un día: solo 40 de entreno', c.dias[dm].P.entreno === 40);

// Estados al azar: invariantes
const R = rng(2026);
let tMax = 0;
for (let it = 0; it < 30; it++) {
  base(); ev('mpS().unl=dayKey()');
  const nd = 3 + Math.floor(R() * 25);
  for (let i = 1; i <= nd; i++) {
    const k = dia(-i);
    if (R() < 0.6) ses(k, 6 + Math.floor(R() * 16), 5 + Math.floor(R() * 80), R() < 0.1 ? ',ext:{manual:true}' : '');
    if (R() < 0.5) ev(`nut().water['${k}']=${Math.floor(R() * 4000)}; if(!nut().waterGoalDia) nut().waterGoalDia={}; nut().waterGoalDia['${k}']=${1500 + Math.floor(R() * 1500)};`);
    if (R() < 0.4) ev(`nut().diario=nut().diario||{}; nut().diario['${k}']=Array.from({length:${Math.floor(R() * 5)}},(_,i)=>({id:'q'+i,n:'a',kcal:100,t:i}));`);
    if (R() < 0.2) ev(`nut().fast.history=nut().fast.history||[]; nut().fast.history.push({start:${en(k, 20)},end:${en(k, 20) + 14 * H},ok:${R() < 0.7},goalH:14});`);
  }
  ev('MP_MEMO=null;');
  const r = J(`(()=>{ const c=mpCalc(), ks=Object.keys(c.dias); let suma=0, maxb=0, nan=0; ks.forEach(k=>{ const x=c.dias[k]; suma+=x.base+x.bono; maxb=Math.max(maxb,x.base); if(!isFinite(x.base)||!isFinite(x.bono)) nan++; });
    const R1=mpRango(c.total), R2=mpRango(0);
    return {total:c.total,suma,maxb,nan,racha:c.racha,mejor:c.mejor,primer:ks[0],ultimo:ks[ks.length-1],hoy:dayKey(),retos:c.retos.map(r=>[r.v,r.meta,r.ok]),r1:R1.r,r2:R2.r,pct:R1.pct,falta:R1.falta}; })()`);
  ok(`azar ${it}: total = suma de los días`, r.total === r.suma, `${r.total} vs ${r.suma}`);
  ok(`azar ${it}: ningún día pasa de 150 ni da NaN`, r.maxb <= 150 && r.nan === 0, `${r.maxb} ${r.nan}`);
  ok(`azar ${it}: racha ≤ mejor racha`, r.racha <= r.mejor && r.racha >= 0, `${r.racha} ${r.mejor}`);
  ok(`azar ${it}: del inicio de Mi PandarIA a hoy`, r.primer === ev('MP_INI') && r.ultimo <= r.hoy, `${r.primer} ${r.ultimo}`);
  ok(`azar ${it}: los retos no pasan de su meta`, r.retos.every(x => x[0] <= x[1] && (!x[2] || x[0] === x[1])), JSON.stringify(r.retos));
  ok(`azar ${it}: el rango nunca baja con un total menor`, r.r2 >= r.r1 || ev('S.mp.maxTot') >= r.total, `${r.r1} ${r.r2}`);
  ok(`azar ${it}: % y puntos que faltan válidos`, r.pct >= 0 && r.pct <= 100 && r.falta >= 0, `${r.pct} ${r.falta}`);
  tMax = Math.max(tMax, r.total);
}
// el rango sube y no baja aunque borres datos
base(); ev('mpS().unl=dayKey()');
for (let i = 1; i <= 14; i++) ses(dia(-i), 9);
const r1 = ev('mpRango(mpCalc().total).r'), tot1 = ev('mpCalc().total');
ev('S.sessions.length=0; MP_MEMO=null;');
ok('borrar entrenos no baja el rango (maxTot)', ev('mpRango(mpCalc().total).r') >= r1 && ev('S.mp.maxTot') >= tot1, `${r1} ${tot1}`);

// ---------- 4. Cada registro en su día ----------
base(); ev('mpS().unl=dayKey()');
const dB = dia(-2);
const tarde = en(dB, 23, 50);
ev(`S.sessions.push({id:'n1',routineId:'r1',routineName:'F',start:${tarde},end:${tarde + 20 * M},items:[],vol:10}); MP_MEMO=null;`);
c = C();
ok('entreno de las 23:50 cuenta ese día y no el siguiente', c.dias[dB].norm === 1 && c.dias[dia(-1)].norm === 0, `${c.dias[dB].norm} ${c.dias[dia(-1)].norm}`);
ev(`(()=>{ const t=${en(dB, 8)}; nut().waterLog=nut().waterLog||{}; nut().waterLog['${dB}']=[{t,ml:300}]; nut().water['${dB}']=300; MP_MEMO=null; })()`);
c = C();
ok('agua de un día: no aparece en el de al lado', c.dias[dB].agua === 300 && c.dias[dia(-1)].agua === 0 && c.dias[dia(-3)].agua === 0, `${c.dias[dB].agua} ${c.dias[dia(-1)].agua}`);
ok('el agua de Mi PandarIA es la misma que la de la sección Agua (waterToday)', c.dias[dB].agua === ev(`waterToday('${dB}')`));
ev(`nut().diario=nut().diario||{}; nut().diario['${dB}']=[{id:'z',n:'Zumo',kcal:100,t:1,ml:200,drink:true}]; MP_MEMO=null;`);
c = C();
ok('bebida del diario: mismo total en Mi PandarIA y en Agua', c.dias[dB].agua === ev(`waterToday('${dB}')`), `${c.dias[dB].agua} vs ${ev(`waterToday('${dB}')`)}`);
ok('las comidas de un día no se cuentan en otro', c.dias[dB].comidas === 1 && c.dias[dia(-1)].comidas === 0);
ok('un ayuno sin terminar bien no da puntos', (() => { ev(`nut().fast.history=[{start:${en(dia(-4), 20)},end:${en(dia(-4), 20) + 2 * H},ok:false,goalH:16}]; MP_MEMO=null;`); const x = C(); return x.dias[dia(-4)].P.ayuno === 0 && x.dias[dia(-3)].P.ayuno === 0; })());

// ---------- 5. Pausa y comodín ----------
base(); ev('mpS().unl=dayKey()');
for (const i of [6, 5, 4]) { ses(dia(-i), 9); ev(`nut().water['${dia(-i)}']=wGoalDia('${dia(-i)}'); MP_MEMO=null;`); }
const rach0 = C().racha;
ok('3 días seguidos: la mejor racha es ≥ 3', C().mejor >= 3, C().mejor);
ev(`mpS().pausa={a:'${dia(-3)}',b:'${dia(-1)}'}; MP_MEMO=null;`);
c = C();
ok('con pausa los días sin cumplir no rompen la racha', c.racha >= 3 && c.dias[dia(-2)].pausa === true, `${c.racha}`);

// ---------- 6. Pantalla en es/en/pt ----------
const SOLO_ES = /\b(entrenos?|Racha|Retos?|Puntos|Semana)\b/;   // («Temporada» se escribe igual en portugués)
for (const lang of ['es', 'en', 'pt']) {
  base(); ev(`S.settings.lang='${lang}'; mpS().unl=dayKey(); mpS().bienvenida=0; mpS().maxTot=0;`);
  for (let i = 1; i <= 10; i++) { ses(dia(-i), 9); if (i % 2) ev(`nut().water['${dia(-i)}']=wGoalDia('${dia(-i)}')`); }
  ev('MP_MEMO=null; A.tabNav("mipandaria")'); a.avanzar(300);
  const t = a.texto();
  ok(`${lang}: Mi PandarIA abre y tiene contenido`, ev('TAB') === 'mipandaria' && t.length > 200, t.length);
  ok(`${lang}: sin NaN, undefined ni [object]`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
  if (lang !== 'es') ok(`${lang}: sin palabras del español`, !SOLO_ES.test(t), (SOLO_ES.exec(t) || [''])[0]);
  // cada botón de la pantalla lleva a algo y no rompe
  const ac = J(`[...document.querySelectorAll('#view [data-a]')].map(b=>b.dataset.a)`);
  const vistos = new Set();
  for (const k of ac) { if (vistos.has(k) || /^(del|reset|borrar|wipe|logout|cloud|sig)/i.test(k)) continue; vistos.add(k); a.tocar(k); limpiar(); ev('A.tabNav("mipandaria")'); a.avanzar(150); }
  ok(`${lang}: ${vistos.size} botones tocados`, vistos.size > 0);
  // los retos
  const Rt = J('mpCalc().retos');
  ok(`${lang}: retos con texto en cada idioma`, Rt.every(r => r.t && r.t.length >= 1), JSON.stringify(Rt.map(r => r.t)));
}
ev(`S.settings.lang='es'`);
// ---------- 6b. Diseño nuevo (Eddy, 23 dic): se ve distinto y funciona igual ----------
for (const lang of ['es', 'en', 'pt']) {
  base(); ev(`S.settings.lang='${lang}'; mpS().unl=dayKey(); mpS().bienvenida=0; mpS().nivelVisto=99;`);
  for (let i = 1; i <= 12; i++) { ses(dia(-i), 9); ev(`nut().water['${dia(-i)}']=wGoalDia('${dia(-i)}')`); }
  ev('MP_MEMO=null; A.tabNav("mipandaria")'); a.avanzar(300);
  const v = J(`(()=>{ const q=s=>document.querySelector('#view '+s), C=mpCalc(), k=dayKey(), D=C.dias[k], R=mpRango(C.total), w=C.semanas[C.semanas.length-1];
    return {tot:D.total, anillo:(q('.mpanillo text')||{}).textContent, ab:(q('.mpanillo')||{dataset:{}}).dataset.a, rango:R.txt, ver:(q('.mprango')||{}).textContent, liga:(q('.mpliga')||{dataset:{}}).dataset.a, pts:fmtNum(w.pts), med:w.media==null?null:fmtNum(w.media), filas:[...document.querySelectorAll('#view .mpfila>span:last-child')].map(x=>x.textContent),
      mis:document.querySelectorAll('#view .mpm').length, ok:document.querySelectorAll('#view .mpm.ok').length, cab:document.querySelectorAll('#view .mpmis').length, op:[...document.querySelectorAll('#view [data-a="contacto"]')].length, orden:[...document.querySelectorAll('#view .mpcab,#view .mpliga,#view .mpmis,#view .banner')].map(e=>e.className.replace('card ','').split(' ')[0]), beta:!!mpTempAct().beta}; })()`);
  ok(`${lang}: el anillo lleva los puntos de hoy y abre el día`, v.anillo === String(v.tot) && v.ab === 'mpDia', JSON.stringify(v));
  ok(`${lang}: el rango es el de siempre`, v.ver === v.rango, v.ver);
  ok(`${lang}: la Liga compara tu semana con tu media y abre su pantalla`, v.liga === 'mpLiga' && v.filas[0] === v.pts && (v.med == null ? v.filas.length === 1 : v.filas[1] === v.med), JSON.stringify(v.filas));
  ok(`${lang}: 4 misiones en una lista`, v.cab === 1 && v.mis === 4, v.mis);
  ok(`${lang}: «Opinar» sigue al alcance mientras sea beta, al final`, !v.beta || (v.op === 1 && v.orden[v.orden.length - 1] === 'banner'), v.orden.join());
  ev(`document.querySelector('#view .mpanillo').click()`); a.avanzar(300); ok(`${lang}: tocar el anillo abre el resumen del día`, +ev('MODALS.length+LAYERS.length') === 1); ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers()');
  ev(`document.querySelector('#view .mpliga').click()`); a.avanzar(300); ok(`${lang}: tocar la Liga la abre`, +ev('MODALS.length+LAYERS.length') === 1); ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers()');
}
ev(`S.settings.lang='es'`);
// ---------- 7. Temporada terminada y menor de edad ----------
base(); ev(`mpS().unl=dayKey(); S.profile.age=15; MP_MEMO=null; A.tabNav('mipandaria')`); a.avanzar(300);
ok('menor de edad: la pantalla abre sin NaN', !RAROS.test(a.texto()) && ev('TAB') === 'mipandaria');
ev(`S.profile.age=34; MP_MEMO=null;`);

const errs = a.errores.filter(e => !DE_JSDOM.test(e));
ok('sin errores en la consola', !errs.length, errs.slice(0, 3).join(' | '));
console.log(`PRUEBAS ${n} MAL ${mal}`);
await a.cerrar();
process.exit(mal ? 1 : 0);
