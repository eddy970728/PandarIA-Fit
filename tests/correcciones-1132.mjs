// 1.13.2 · Correcciones de la auditoría 5 (300 combinaciones durante 3 años): nota fija con el entreno ya terminado,
// ayuno reanudado después de corregir su fin, carbohidratos mínimos con pocas calorías y puntos de Mi PandarIA que
// cambiaban con el tiempo (check-in de hoy tapado por entrenos posteriores y registros recortados a los 120 días).
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
const espera = ms => new Promise(r => setTimeout(r, ms));
async function app(){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
    w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
  const w = dom.window; await espera(300);
  w.eval(`window.confetti=()=>{}; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'E',age:29,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]}); MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); render();`);
  return {w, errs};
}
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + (x || '')}`); if (!c) mal++; };
const clic = (w, el) => el && el.dispatchEvent(new w.MouseEvent('click', {bubbles: true}));
const boton = (w, re) => [...w.document.querySelectorAll('#modals button')].find(b => re.test(b.textContent));
const limpiar = w => w.eval(`MODALS.length=0; renderModals();`);

// 1) Nota fija: si el entreno termina (p. ej. desde el reloj) con la ventana abierta, guardar no da error y la nota queda en la rutina
{ const {w, errs} = await app();
  w.eval(`S.routines.push({id:'rp',name:'Pecho',items:[{uid:'u1',exId:Object.keys(EX)[0],sets:[{t:'n',reps:10,kg:20}],rest:90}]}); save(); _startWorkout('rp');`); await espera(500);
  limpiar(w);
  const u = w.eval(`S.active&&S.active.items[0]&&S.active.items[0].uid`);
  w.eval(`A.wkMenu('${u}')`); await espera(30);
  clic(w, boton(w, /Añadir nota fija/)); await espera(250);   // cbm cierra la hoja y llama 90 ms después
  const pbx = w.document.querySelector('#pbx'); if (pbx) pbx.value = 'Codo pegado al cuerpo';
  w.eval(`S.active=null;`);   // el entreno se termina mientras la ventana sigue abierta
  clic(w, [...w.document.querySelectorAll('#modals .btn.pri')].pop()); await espera(250);
  const nota = w.eval(`(findR('rp').items.find(x=>x.uid==='${u}')||{}).sticky||''`);
  ok('Nota fija con el entreno ya terminado: se guarda en la rutina', !!pbx && nota === 'Codo pegado al cuerpo', `pbx ${!!pbx} · nota «${nota}»`);
  ok('Nota fija con el entreno ya terminado: sin errores', !errs.length, errs.join(' | ')); }

// 2) Ayuno: reanudar después de corregir la hora de fin no deja dos ayunos cruzados
{ const {w, errs} = await app();
  const H = 3600000, t0 = Date.now() - 100 * H;
  w.eval(`(()=>{ const f=nut().fast; f.history=[]; f.active={start:${t0},goalH:16}; A.fastEndNow(); })()`); await espera(700);
  const pide = boton(w, /Corregir la hora/); clic(w, pide); await espera(300);   // «¿Ayuno de 100 h?» › Corregir la hora
  const fe = w.document.querySelector('#feE'); if (fe) fe.value = w.eval(`toLocalInput(${t0 + 72 * H})`);
  clic(w, [...w.document.querySelectorAll('#modals .btn.pri')].pop()); await espera(300); limpiar(w);
  ok('Ayuno de 100 h: pregunta si corregir la hora de fin y abre el editor', !!pide && !!fe);
  const hayBoton = w.eval(`fastReanudarHtml()!==''`);
  w.eval(`A.fastReanudar()`); await espera(30); limpiar(w);
  if (w.eval(`!!nut().fast.active`)) { w.eval(`A.fastEndNow()`); await espera(30); limpiar(w); }
  const h = JSON.parse(w.eval(`JSON.stringify(nut().fast.history)`));
  const cruzados = h.some((x, i) => h.some((y, j) => i !== j && x.start < y.end && y.start < x.end));
  ok('Ayuno corregido a mano: ya no ofrece «Reanudar»', !hayBoton);
  ok('Ayuno corregido y luego «Reanudar»: un solo ayuno guardado, sin cruces', h.length === 1 && !cruzados && Math.abs(h[0].end - h[0].start - 72 * H) < 60000, JSON.stringify(h));
  // copia de una versión anterior: el aviso de deshacer quedó con un fin distinto al guardado → reanudar lo encuentra por su inicio
  w.eval(`(()=>{ const f=nut().fast; f.history=[{start:${t0},end:${t0 + 72 * H},goalH:16,ok:true}]; f.active=null; f.deshacer={a:{start:${t0},goalH:16},end:${t0 + 90 * H},guardado:true}; fastReanudar(); A.fastEndNow(); })()`); await espera(30); limpiar(w);
  const h2 = JSON.parse(w.eval(`JSON.stringify(nut().fast.history)`));
  ok('Reanudar con el fin cambiado (datos viejos): quita el guardado y al terminar queda uno solo', h2.length === 1 && h2[0].start === t0, JSON.stringify(h2));
  // un ayuno ya repetido (mismo inicio) no se guarda otra vez al terminar
  w.eval(`(()=>{ const f=nut().fast; f.history=[{start:${t0},end:${t0 + 20 * H},goalH:16,ok:true}]; f.active={start:${t0},goalH:16}; A.fastEndNow(); })()`); await espera(30); limpiar(w);
  const h3 = JSON.parse(w.eval(`JSON.stringify(nut().fast.history)`));
  ok('Terminar un ayuno con el mismo inicio que uno guardado: queda uno solo', h3.length === 1, JSON.stringify(h3));
  ok('Ayuno: sin errores', !errs.length, errs.join(' | ')); }

// 3) Carbohidratos mínimos con una meta de calorías baja (el caso de la auditoría: 85 años, 86,5 kg, 167 cm, bajar grasa)
{ const {w, errs} = await app();
  const KC = JSON.parse(w.eval(`JSON.stringify(kb('nut.carb_min'))`));
  for (const [edad, kg, cm, sex] of [[85, 86.5, 167, 'm'], [85, 75.9, 167, 'm'], [70, 95, 158, 'm'], [30, 60, 150, 'm'], [45, 120, 170, 'h']]){
    w.eval(`S.profile=Object.assign(S.profile||{},{age:${edad},height:${cm},weight:${kg},sex:'${sex}',fitness:'sedentario',injuries:[]}); S.measures.length=0; S.measures.push({id:'m',date:Date.now()-DAY,peso:${kg}}); nut().goal='bajar';`);
    const c = JSON.parse(w.eval(`JSON.stringify(calcNutrition())`)), wr = c.wr || c.w;
    const fMin = Math.max(Math.round(wr * KC.grasaGkg), Math.round(c.kcal * KC.grasaPct / 100 / 9)), pMin = Math.round(wr * KC.protMayor);
    const cuadra = Math.abs(c.prot * 4 + c.fat * 9 + c.carbs * 4 - c.kcal) <= 12;
    const llega = c.carbs >= KC.g - 2 || (c.fat <= fMin && (edad < KC.edadMayor || c.prot <= pMin));
    ok(`${edad} años, ${kg} kg: ${c.kcal} kcal → ${c.carbs} g de carbohidratos (grasa ${c.fat} g, proteína ${c.prot} g)`, llega && cuadra && c.fat >= fMin - 1 && (edad < KC.edadMayor || c.prot >= pMin - 1), JSON.stringify({kcal: c.kcal, prot: c.prot, fat: c.fat, carbs: c.carbs, fMin, pMin}));
  }
  ok('Carbohidratos: la regla tiene sus fuentes (IOM 2005 y ESPEN 2022)', w.eval(`JSON.stringify(KB['nut.carb_min'].src)`) === '["iom2005","espen2022geri"]');
  ok('Carbohidratos: sin errores', !errs.length, errs.join(' | ')); }

// 4) Mi PandarIA: el check-in de hoy sigue contando aunque después entren otros entrenos (Salud, reloj…)
{ const {w, errs} = await app();
  const r = JSON.parse(w.eval(`(()=>{ const t=Date.now(), m0=new Date(t).setHours(0,0,0,0), e=t-m0, at=f=>Math.round(m0+e*f); S.checkinDia=null; S.sessions.push({id:'c1',routineId:'__cardio',routineName:'Cardio',start:at(.1),end:at(.2),items:[],vol:0,checkin:{sleep:2,energy:2,sore:1,mood:2}});
    MP_MEMO=null; const a=mpCalc().dias[dayKey()].P.checkin;
    S.sessions.push({id:'h1',routineId:'__cardio',routineName:'Caminata',start:at(.3),end:at(.4),items:[],vol:0,ext:{app:'Salud'}}, {id:'h2',routineId:'__cardio',routineName:'Bici',start:at(.5),end:at(.6),items:[],vol:0,ext:{app:'Salud'}});
    MP_MEMO=null; const b=mpCalc().dias[dayKey()].P.checkin; return JSON.stringify({a,b,ck:!!v3Checkin()}); })()`));
  ok('Check-in de hoy: cuenta antes y después de que entren 2 entrenos más', r.a === 5 && r.b === 5 && r.ck, JSON.stringify(r));
  ok('Check-in: sin errores', !errs.length, errs.join(' | ')); }

// 5) Mi PandarIA: los puntos de días pasados no cambian al recortarse los registros de 120 días (check-in y meta de agua)
{ const {w, errs} = await app();
  const r = JSON.parse(w.eval(`(()=>{ const n=nut(); S.diaLog={}; n.waterGoalDia={}; n.water=n.water||{};
    for (let i=0;i<10;i++) n.waterGoalDia[mpSum('2026-10-01',i)]=2000;            // antes de Mi PandarIA: se pueden recortar
    for (let i=0;i<125;i++){ const k=mpSum(MP_INI,i); S.diaLog[k]={ck:{sleep:2,energy:2,mood:2}}; n.waterGoalDia[k]=3000; }
    n.water[MP_INI]=2500;                                                         // 2,5 L con meta de 3 L: no cumple
    MP_MEMO=null; const m0=mpCalc(), d0=JSON.stringify(m0.dias[MP_INI].P), t0=m0.total;
    v3Log(); wGuardaMeta();
    MP_MEMO=null; const m1=mpCalc(), d1=JSON.stringify(m1.dias[MP_INI].P), t1=m1.total;
    return JSON.stringify({d0,d1,t0,t1,ini:!!S.diaLog[MP_INI],ck:!!(S.mp.ck&&S.mp.ck[MP_INI]),meta:n.waterGoalDia[MP_INI],viejas:Object.keys(n.waterGoalDia).filter(k=>k<MP_INI).length}); })()`));
  ok('Registro diario recortado a 120 días: el check-in del primer día queda apuntado para Mi PandarIA', !r.ini && r.ck, JSON.stringify(r));
  ok('Metas de agua: las de Mi PandarIA no se recortan; las de antes, sí', r.meta === 3000 && r.viejas === 0, JSON.stringify(r));
  ok('Puntos del primer día y total iguales antes y después del recorte', r.d0 === r.d1 && r.t0 === r.t1, `${r.d0} → ${r.d1} · ${r.t0} → ${r.t1}`);
  ok('Recorte: sin errores', !errs.length, errs.join(' | ')); }

// 5b) «Limpiar datos de prueba» no marca los entrenos de otras apps (Salud / Health Connect), ni el cardio ni las clases
{ const {w, errs} = await app();
  const r = JSON.parse(w.eval(`(()=>{ const t=Date.now(), M=60000; S.sessions.push(
    {id:'aw',routineId:'__cardio',routineName:'Correr',start:t-90*M,end:t-50*M,items:[],vol:0,ext:{app:'Salud',fuente:'Apple Watch'}},
    {id:'cd',routineId:'__cardio',routineName:'Cardio',start:t-200*M,end:t-170*M,items:[],vol:0,cardio:{act:'correr_cinta'}},
    {id:'rv',routineId:'r1',routineName:'Pierna',start:t-300*M,end:t-260*M,items:[{exId:'sentadilla',uid:'u',sets:[{t:'n',kg:50,reps:8,done:false}]}],vol:0},
    {id:'co',routineId:'r1',routineName:'Pierna',start:t-400*M,end:t-399*M,items:[{exId:'sentadilla',uid:'u',sets:[{t:'n',kg:50,reps:8,done:true}]}],vol:0});
    const ids=pruebasDatos().ent.map(s=>s.id); return JSON.stringify(ids); })()`));
  ok('Limpiar datos de prueba: no marca el entreno del Apple Watch (Salud) ni el cardio', !r.includes('aw') && !r.includes('cd'), JSON.stringify(r));
  ok('Limpiar datos de prueba: sí marca la rutina sin ninguna serie hecha y el entreno de 1 minuto', r.includes('rv') && r.includes('co'), JSON.stringify(r));
  ok('Limpiar: sin errores', !errs.length, errs.join(' | ')); }

// 6) Versión e historial de cambios
{ const {w} = await app();
  ok('Versión 1.15.2 (la 1.13.2 queda en el historial)', w.eval('verTxt()') === '1.15.2');
  const c = JSON.parse(w.eval(`JSON.stringify(CHANGELOG.find(x => x.v === '1.13.2'))`));
  ok('Historial: la 1.13.2 sigue ahí y no nombra plataformas (sale en iPhone y en Android)', c.v === '1.13.2' && c.items.length === 5 && !w.eval(`OTRA_PLAT`).test(c.t + c.items.join(' ')), JSON.stringify(c).slice(0, 200)); }

console.log(res.join('\n'));
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(0);
