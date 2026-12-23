// 2.0 · Batería 5, entrega 4 · nada de la IA de PandarIA va en gratis (checklist 3): lo que se escapaba pasa a Premium en silencio,
// lo que ya tenían se queda congelado, el fundador gratis conserva F1 a F6 y los avisos de seguridad siguen para todos.
//  1. peso de partida: mínimo fijo según el equipo (kg y lb) y el aviso solo al crear o editar rutinas; Premium lo calcula
//  2. series, repeticiones y descanso: 3 de 10 y 90 s, con los topes de seguridad para todos
//  3. «prueba a subir el peso» con candado; dolor rojo y lesiones: el aviso sí, elegir y cambiar el ejercicio no
//  4. informe semanal: los números sí, el análisis con candado
//  5. calorías y macros: candado (nuevo) o su meta congelada (quien ya tenía la app), sin recalcular; los avisos de seguridad sí
//  6. agua: 2 L o la congelada, a mano, con lo del embarazo; sin extras ni día de calor. Cafeína: solo el aviso al pasarse
//  7. ayuno: seguridad sí, consejos para progresar con candado. Cuerpo y ciclo: números sí, interpretación con candado
//  8. Mi despensa: cuántas recetas podría hacer, con candado; su despensa la sigue cambiando
//  9. fundador gratis: F1 a F6 con «Ventaja de fundador»; F7 sigue con candado. Premium: todo como antes
// 10. en inglés y portugués, sin español
import { spawnSync } from 'node:child_process';
if (!process.env.B5I_HIJO) { const r = spawnSync(process.execPath, ['--max-old-space-size=3072', new URL(import.meta.url).pathname], { stdio: 'inherit', env: { ...process.env, B5I_HIJO: '1' } }); process.exit(r.status == null ? 1 : r.status); }
const { abrir, espera } = await import('./b5-comun.mjs');
let mal = 0; const ok = (n, c, x) => { console.log(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + String(x || '').slice(0, 400)}`); if (!c) mal++; };
const D = 864e5;
const prem = (a, si) => a.ev(`window.isPremium=()=>${si}`);
const fundador = (a, si) => a.ev(`S.masc=S.masc||{}; S.masc.pio=S.masc.pio||{n:0,base:0}; S.masc.pio.ok=${si ? 'Date.now()' : '0'}`);
const capa = a => a.ev("(document.getElementById('layers').lastElementChild||{}).innerHTML||''");
const texto = a => a.ev("(document.getElementById('layers').lastElementChild||{}).textContent||''").replace(/\s+/g, ' ');
const vista = a => a.ev("document.getElementById('view').textContent").replace(/\s+/g, ' ');
const modal = a => a.ev("(document.querySelector('#modals .scrim:last-child')||{}).textContent||''").replace(/\s+/g, ' ');
const cerrarModales = a => a.ev('while (MODALS.length) closeModal()');
function base(a, extra = '') {
  return a.ev(`(()=>{ S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'P',age:30,height:178,weight:80,sex:'h'}); const ahora=Date.now();
    S.measures=[{id:'m0',date:ahora-${D}*25,peso:80,cintura:84},{id:'m1',date:ahora-${D}*2,peso:80,cintura:80}]; S.sessions=[];
    for (let i=0;i<10;i++){ const t=ahora-(10-i)*3*${D}; S.sessions.push({id:'s'+i,start:t-3e6,end:t,intensity:6,prs:i>6?[{exId:'press_banca'}]:[],items:[{exId:'press_banca',sets:[{kg:60+i*2.5,reps:8,done:true},{kg:60+i*2.5,reps:8,done:true}]}]}); }
    ${extra} save(true); })()`);
}

// =============== 1 a 4 · entreno ===============
{
  const a = await abrir({ B: null, sinArchivos: true }); prem(a, false); await espera(300); a.ev("LAYERS.length=0; renderLayers()"); base(a);
  const kg = id => a.ev(`estimateKg('${id}',10)`);
  ok('peso de partida en gratis: barra olímpica vacía, mancuernas de 2 kg, máquina 5 kg, polea 2,5 kg', kg('sentadilla') === 20 && kg('press_banca_man') === 2 && kg('prensa') === 5 && kg('jalon_pecho') === 2.5, [kg('sentadilla'), kg('press_banca_man'), kg('prensa'), kg('jalon_pecho')].join());
  a.ev("S.settings.exUnit={sentadilla:'lb'}"); ok('en libras: barra de 45 lb', Math.abs(kg('sentadilla') - 45 / 2.20462) < 1e-9); a.ev('S.settings.exUnit={}');
  ok('lo que ya hizo se respeta (su último peso)', kg('press_banca') === 82.5, kg('press_banca'));
  prem(a, true); const kp = kg('sentadilla'); prem(a, false);
  ok('Premium lo calcula (no es el mínimo)', kp > 20, kp);
  const it = JSON.parse(a.ev("JSON.stringify(buildItem('sentadilla','fuerza',3))"));
  ok('series en gratis: 3 de 10 y 90 s (aunque el objetivo sea fuerza)', it.sets.filter(x => x.t !== 'c').length === 3 && it.sets.every(x => x.t === 'c' || x.reps === 10) && it.rest === 90 && it.sets[0].kg === 20, JSON.stringify(it));
  a.ev('S.profile.age=70'); const it70 = JSON.parse(a.ev("JSON.stringify(buildItem('sentadilla','fuerza',3))"));
  a.ev('S.profile.age=15'); const it15 = JSON.parse(a.ev("JSON.stringify(buildItem('flexiones','fuerza',3))")); a.ev('S.profile.age=30');
  ok('los topes de seguridad, para todos (mayores: más descanso; menores: más repeticiones)', it70.rest > 90 && it15.range[0] >= a.ev("kb('seguridad.menores').repsMin"), JSON.stringify([it70.rest, it15.range]));
  prem(a, true); const itp = JSON.parse(a.ev("JSON.stringify(buildItem('sentadilla','fuerza',3))")); prem(a, false);
  ok('Premium: según objetivo y nivel', itp.range[0] < 10 || itp.sets.length !== 3 || itp.rest !== 90, JSON.stringify(itp));
  // rutina nueva en el editor: el aviso de referencia (solo ahí)
  a.ev("openLayer('editor',{isNew:true,draft:newRoutine({name:'X',items:[buildItem('sentadilla','musculo',1)]})})"); await espera(40);
  ok('al crear una rutina: «Es solo un peso de referencia…»', /Es solo un peso de referencia\. Con Premium, PandarIA te ajusta los pesos/.test(texto(a)), texto(a).slice(0, 300));
  prem(a, true); a.ev('renderLayers()'); await espera(30); ok('Premium: sin ese aviso', !/Es solo un peso de referencia/.test(texto(a))); prem(a, false);
  a.ev('LAYERS.length=0; renderLayers()');
  const r = "(()=>{ const r=newRoutine({name:'Y',items:[buildItem('sentadilla','musculo',1)]}); r.pandaria=false; return r; })()";
  ok('sin historia, la serie dice «Peso de referencia»', a.ev(`(()=>{ const r=${r}; return suggestSet(r,r.items[0],0).why; })()`) === 'Peso de referencia');
  // prueba a subir el peso
  const sub = a.ev("(()=>{ const r=newRoutine({name:'Z',items:[buildItem('press_banca','musculo',1)]}); r.pandaria=false; r.items[0].sets=[{t:'n',reps:8},{t:'n',reps:8}]; return suggestSet(r,r.items[0],0).why; })()");
  ok('«prueba a subir el peso» va con candado', /🔒 PandarIA sabe cuánto subirte/.test(sub), sub);
  prem(a, true); ok('Premium: «prueba a subir el peso»', /prueba a subir el peso/.test(a.ev("(()=>{ const r=newRoutine({name:'Z',items:[buildItem('press_banca','musculo',1)]}); r.pandaria=false; r.items[0].sets=[{t:'n',reps:8},{t:'n',reps:8}]; return suggestSet(r,r.items[0],0).why; })()"))); prem(a, false);
  // dolor rojo
  a.ev("S.routines=[newRoutine({name:'R',items:[buildItem('press_banca','musculo',1)]})]; dolorGuardar('press_banca',9,null,false)"); await espera(30);
  let m = modal(a);
  ok('dolor rojo en gratis: «hoy no sigas» y −25 %, sin cambiar de ejercicio', /Hoy no sigas con él: la próxima vez la carga baja un 25 %/.test(m) && !/Cambiar por otro ejercicio/.test(m) && /Bajar la carga un 25 %/.test(m), m.slice(0, 400));
  cerrarModales(a); prem(a, true); a.ev("S.settings.dolor={}; dolorGuardar('press_banca',9,null,false)"); await espera(30); m = modal(a);
  ok('Premium: se ofrece cambiarlo', /Cambiar por otro ejercicio/.test(m), m.slice(0, 300)); cerrarModales(a); prem(a, false);
  // lesión: el aviso con la lista, sin cambiar
  a.ev("S.settings.dolor={}; S.settings.avoid={}; S.routines=[newRoutine({name:'L',items:[buildItem('press_militar','musculo',1)]})]; S.profile.injuries=['hombro']; lesionRevisar()"); await espera(30); m = modal(a);
  const antes = a.ev('S.routines[0].items[0].exId');
  ok('lesión en gratis: el aviso con la lista y el botón a Premium, sin cambiar nada', /Ejercicios que no te convienen/.test(m) && /Ver Premium/.test(m) && antes === 'press_militar', m.slice(0, 300));
  cerrarModales(a); a.ev('S.profile.injuries=[]');
  // informe semanal
  a.ev("HSEG='informes'; TAB='historial'; render()"); await espera(40); let v = vista(a);
  ok('informe semanal en gratis: los números y el análisis con candado', /Entrenos/.test(v) && /El análisis de PandarIA de tu semana · Premium/.test(v), v.slice(0, 400));
  prem(a, true); a.ev('render()'); await espera(30); v = vista(a); ok('Premium: el análisis', !/El análisis de PandarIA de tu semana/.test(v)); prem(a, false);
  ok('sin errores', !a.errores.length, a.errores.join(' | '));
  a.cerrar();
}

// =============== 5 a 8 · nutrición, agua, ayuno, cuerpo, despensa ===============
{
  const a = await abrir({ B: null, sinArchivos: true }); prem(a, false); await espera(300); a.ev("LAYERS.length=0; renderLayers()"); base(a);
  // usuario nuevo en gratis (sin nada que congelar)
  a.ev("S.settings.ia20={t:Date.now(),previo:0}; iaCongelar()");
  ok('nuevo en gratis: agua 2 L', a.ev('waterGoal()') === 2000, a.ev('waterGoal()'));
  a.ev("openLayer('objetivo')"); await espera(30); let t = texto(a);
  ok('nuevo en gratis: calorías y macros con candado', /Tus calorías y macros 🔒/.test(t) && !/kcal/.test(t), t.slice(0, 300));
  a.ev('LAYERS.length=0; renderLayers()');
  // quien ya tenía la app: lo congela una vez y no lo recalcula
  prem(a, true); const kcalP = a.ev('calcNutrition().kcal'), aguaP = a.ev('aguaBaseCalc()'); prem(a, false);
  a.ev("S.settings.ia20={t:Date.now(),previo:1}; iaCongelar()");
  ok('quien ya tenía la app: su meta de agua y de calorías, congeladas', a.ev('S.settings.ia20.agua') === aguaP && a.ev('S.settings.ia20.nut.kcal') === kcalP && a.ev('waterGoal()') === aguaP, JSON.stringify(a.ev('S.settings.ia20')));
  a.ev("S.measures.push({id:'m9',date:Date.now(),peso:95}); iaCongelar()");
  ok('al cambiar de peso, no se recalcula', a.ev('S.settings.ia20.nut.kcal') === kcalP && a.ev('waterGoal()') === aguaP);
  a.ev("openLayer('objetivo')"); await espera(30); t = texto(a);
  ok('Objetivo nutricional: su meta tal como estaba y el candado', t.includes(kcalP.toLocaleString('es')) && /Tu meta tal como estaba el/.test(t) && /Con Premium, PandarIA la recalcula/.test(t), t.slice(0, 400));
  a.ev('LAYERS.length=0; renderLayers()');
  prem(a, true); ok('Premium: recalculado al momento', a.ev('calcNutrition().kcal') !== kcalP && a.ev('waterGoal()') !== aguaP);
  a.ev('iaCongelar()'); ok('y con Premium lo guardado se pone al día (por si deja de serlo)', a.ev('S.settings.ia20.nut.kcal') === a.ev('calcNutrition().kcal'));
  prem(a, false); a.ev("S.measures.pop(); S.settings.ia20={t:Date.now(),previo:1}; iaCongelar()");
  // a mano, extras y embarazo
  a.ev('S.settings.ia20.aguaMano=2500'); ok('la meta a mano manda', a.ev('waterGoal()') === 2500);
  a.ev("S.nutri=S.nutri||{}; nut().waterExtra={[dayKey()]:500}; S.sessions.push({id:'hoy',start:Date.now()-5e6,end:Date.now()-1e6,intensity:6,prs:[],items:[]})");
  ok('sin agua extra por entreno ni día de calor', a.ev('waterGoal()') === 2500, a.ev('waterGoal()'));
  a.ev("S.profile.sex='m'; S.profile.embarazo=true"); ok('el embarazo suma también en gratis (seguridad)', a.ev('waterGoal()') === 2500 + a.ev("kb('agua.embarazo').embarazo"), a.ev('waterGoal()'));
  a.ev("S.profile.sex='h'; delete S.profile.embarazo; NSEG='agua'; TAB='nutricion'; render()"); await espera(40); let v = vista(a), hv = a.ev("document.getElementById('view').innerHTML");
  ok('pantalla del agua: día de calor con candado y la meta se cambia a mano', /Día de calor o de mucho sudor 🔒/.test(v) && /data-a="aguaMano"/.test(hv) && !/Cómo se calcula tu meta/.test(v), v.slice(0, 500));
  // cafeína
  ok('cafeína en gratis: nada si no se pasa', a.ev('cafLine(150)') === '');
  ok('y el aviso si se pasa', /Te pasaste del límite de cafeína/.test(a.ev('cafLine(600)')));
  prem(a, true); ok('Premium: el contador', /Cafeína de hoy: unos 150 mg/.test(a.ev('cafLine(150)'))); prem(a, false);
  // ayuno
  a.ev("nut().fast=Object.assign(nut().fast||{},{plan:'23:1',history:[],screened:true})");
  ok('ayuno en gratis: consejos para progresar con candado', /Consejos de PandarIA para avanzar en tu ayuno · Premium/.test(a.ev('fastAdvice()')) && !/Antes de un 23:1/.test(a.ev('fastAdvice()')));
  a.ev("S.profile.weight=40; S.measures=[{id:'mm',date:Date.now(),peso:40}]");
  ok('ayuno en gratis: los avisos de seguridad sí (peso bajo)', /no recomendamos ayunar/.test(a.ev('fastAdvice()')), a.ev('fastAdvice()').slice(0, 200));
  a.ev("S.profile.weight=80; S.measures=[{id:'m0',date:Date.now()-25*864e5,peso:80,cintura:84},{id:'m1',date:Date.now()-2*864e5,peso:80,cintura:80}]");
  prem(a, true); ok('Premium: los consejos', /Para empezar te sugiero 12:12|Antes de un 23:1/.test(a.ev('fastAdvice()')), a.ev('fastAdvice()').slice(0, 200)); prem(a, false);
  // cuerpo
  let c = a.ev('cuerpoIndicesHtml()');
  ok('cuerpo en gratis: sus números, sin nivel de riesgo, nota ni recomposición', /Cintura \/ altura/.test(c) && !/sano|riesgo/.test(c) && !/Recomposición/.test(c) && /Qué dicen tus números y tu recomposición · Premium/.test(c), c.slice(0, 400));
  prem(a, true); c = a.ev('cuerpoIndicesHtml()'); ok('Premium: el nivel y la recomposición', /sano|riesgo/.test(c) && /Recomposición/.test(c), c.slice(0, 300)); prem(a, false);
  // ciclo
  a.ev("S.profile.sex='m'; S.ciclo={on:true,inicios:[Date.now()-90*864e5,Date.now()-62*864e5,Date.now()-34*864e5,Date.now()-6*864e5]}");
  ok('ciclo en gratis: anotar sí, el análisis con candado', /Cómo rindes en cada fase · Premium/.test(a.ev('cicloHtml()')));
  a.ev("S.profile.sex='h'; S.ciclo={}");
  ok('sin errores', !a.errores.length, a.errores.join(' | '));
  a.cerrar();
}

// =============== 8 · Mi despensa ===============
{
  const { abrirApp } = await import('./sim/app.mjs');
  const app = await abrirApp({ t0: Date.parse('2026-12-21T15:00:00-03:00') });
  app.ev(`closeAllLayers(); S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{sex:'m',age:32,height:176,weight:78}); save(true); rdCargar(); window.isPremium=()=>false;`);
  for (let i = 0; i < 60 && !app.ev('!!RD'); i++) { await espera(20); app.avanzar(100); }
  app.ev(`rdS().pais='UY'; ['11282','11215','11529','11352','01077','01001','20044','05062','11124','01026'].forEach(i=>dsS().tengo[i]={t:1}); save(); TAB='nutricion'; A.nsub('despensa'); DS_CALC.k=null; render();`); app.avanzar(400);
  const v = app.ev('$("#view").textContent').replace(/\s+/g, ' '), hv = app.ev('$("#view").innerHTML');
  ok('Mi despensa en gratis: cuántas recetas podría hacer, con candado, y sin «Ver mi receta de hoy»', /podrías hacer \d+ recetas? 🔒/.test(v) && !/dsGratisVer/.test(hv) && /data-a="openPremium"/.test(hv), v.slice(0, 500));
  ok('y su despensa la sigue cambiando', app.ev('dsPuedeEditar()'));
  app.ev('window.isPremium=()=>true; render()'); app.avanzar(300);
  ok('Premium: las recetas con lo que tiene', !/podrías hacer/.test(app.ev('$("#view").textContent')));
}

// =============== 9 · fundador gratis (F1 a F6) ===============
{
  const a = await abrir({ B: null, sinArchivos: true }); prem(a, false); await espera(300); a.ev("LAYERS.length=0; renderLayers()"); base(a); fundador(a, true);
  a.ev("S.settings.ia20={t:Date.now(),previo:1}; iaCongelar()");
  ok('F1: peso de partida calculado', a.ev("estimateKg('sentadilla',10)") > 20);
  ok('F2: series según objetivo', JSON.stringify(a.ev("buildItem('sentadilla','fuerza',3).range")) !== '[10,10]');
  ok('F3: meta de agua personalizada (con extras)', a.ev('waterGoal()') === a.ev("(()=>{ window.isPremium=()=>true; const v=waterGoal(); window.isPremium=()=>false; return v; })()"));
  ok('F4: contador de cafeína', /Cafeína de hoy/.test(a.ev('cafLine(150)')));
  { const fa = a.ev("(nut().fast=Object.assign(nut().fast||{},{plan:'23:1',history:[],screened:true}), fastAdvice())"); ok('F5: consejos de ayuno, con la etiqueta', /Para empezar te sugiero 12:12|Antes de un 23:1/.test(fa) && /Ventaja de fundador/.test(fa), fa.slice(0, 300)); }
  ok('F6: cuerpo con su interpretación y la etiqueta «Ventaja de fundador»', /sano|riesgo/.test(a.ev('cuerpoIndicesHtml()')) && /Ventaja de fundador/.test(a.ev('cuerpoIndicesHtml()')));
  a.ev("openLayer('editor',{isNew:true,draft:newRoutine({name:'X',items:[buildItem('sentadilla','musculo',1)]})})"); await espera(30);
  ok('en el editor, la etiqueta «Ventaja de fundador» y no el aviso de referencia', /Ventaja de fundador/.test(texto(a)) && !/Es solo un peso de referencia/.test(texto(a)));
  a.ev('LAYERS.length=0; renderLayers()');
  ok('F7 sigue con candado: prueba a subir, calorías, despensa', /🔒/.test(a.ev("(()=>{ const r=newRoutine({name:'Z',items:[buildItem('press_banca','musculo',1)]}); r.pandaria=false; r.items[0].sets=[{t:'n',reps:8},{t:'n',reps:8}]; return suggestSet(r,r.items[0],0).why; })()")) && !a.ev("iaOK('nutricion')") && !a.ev("iaOK('cambiarEj')"));
  fundador(a, false); ok('sin la insignia de fundador, un gratis normal', a.ev("estimateKg('sentadilla',10)") === 20);
  ok('sin errores', !a.errores.length, a.errores.join(' | '));
  a.cerrar();
}

// =============== 10 · inglés y portugués ===============
for (const L of ['en', 'pt']) {
  const a = await abrir({ B: null, sinArchivos: true }); prem(a, false); await espera(300); a.ev(`S.settings.lang='${L}'; LAYERS.length=0; renderLayers()`); base(a);
  a.ev("S.settings.ia20={t:Date.now(),previo:0}");
  const es = /(Es solo un peso|Con Premium|Tus calorías|Día de calor|Te pasaste|Consejos de PandarIA|Qué dicen tus|Cómo rindes|Peso de referencia|sabe cuánto subirte|Ejercicios que no te convienen|El análisis de PandarIA)/;
  const partes = [a.ev('cafLine(600)'), a.ev('cuerpoIndicesHtml()'), a.ev("(nut().fast=Object.assign(nut().fast||{},{plan:'23:1',history:[],screened:true}), fastAdvice())"), a.ev("(()=>{ const r=newRoutine({name:'Z',items:[buildItem('press_banca','musculo',1)]}); r.pandaria=false; r.items[0].sets=[{t:'n',reps:8},{t:'n',reps:8}]; return suggestSet(r,r.items[0],0).why; })()"), a.ev("aguaMetaGratis({n:0})"), a.ev('aguaCalorCandado()'), a.ev("objetivoGratis(null)")];
  const malas = partes.filter(p => es.test(p));
  ok(`${L}: lo nuevo de gratis sin español`, !malas.length, malas.map(p => p.slice(0, 160)).join(' || '));
  a.ev("openLayer('editor',{isNew:true,draft:newRoutine({name:'X',items:[buildItem('sentadilla','musculo',1)]})})"); await espera(30);
  ok(`${L}: el aviso de referencia del editor, traducido`, !/Es solo un peso de referencia/.test(texto(a)) && (L === 'en' ? /It is only a reference weight/ : /É só um peso de referência/).test(texto(a)), texto(a).slice(0, 300));
  a.cerrar();
}

// 11 · 23 dic (pruebas nocturnas): «Borrar todos los datos» y restaurar copias no cambian quién «ya tenía la app»
{ const { lsDe } = await import('./b5-comun.mjs');
  const confirmar = async a => { await espera(30); const fu = a.w.document.querySelector('#fundM [data-a="cbm"]'); if (fu) { fu.click(); await espera(800); } const b = a.w.document.querySelector('#modals .scrim:last-child [data-a="cbm"]'); if (b) b.click(); await espera(300); };
  // a) un gratis nuevo de la 2.0 (sin agua ni calorías de la IA) borra todo en otra apertura y vuelve a empezar
  const a1 = await abrir({ B: null, sinArchivos: true }); prem(a1, false); base(a1); await espera(50);
  const nuevo = a1.ev('JSON.stringify(S.settings.ia20)'); const ls = lsDe(a1); a1.cerrar();
  const a2 = await abrir({ B: null, sinArchivos: true, ls }); prem(a2, false); await espera(50);
  a2.ev('A.wipeData()'); await confirmar(a2); cerrarModales(a2);
  a2.ev(`S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'P',age:30,height:178,weight:80,sex:'h'}); S.sessions.push({id:'n1',start:Date.now()-4e6,end:Date.now()-1e6,items:[]}); save(true);`);
  const c2 = a2.ev('iaCongelar()'), z2 = JSON.parse(a2.ev('JSON.stringify(S.settings.ia20)'));
  ok('Un gratis nuevo que borra todos los datos sigue siendo nuevo: ni agua ni calorías de la IA congeladas', JSON.parse(nuevo).previo === 0 && z2.previo === 0 && z2.agua == null && z2.nut == null && !c2 && a2.ev('aguaGratis()') === 2000, JSON.stringify({ nuevo, z2, c2 }));
  // b) una copia de la 1.15 (sin ia20, con historia) restaurada en un teléfono recién instalado: ya tenía la app
  const copia = a2.ev(`(()=>{ const d=JSON.parse(datosJSON()); delete d.settings.ia20; for (let i=0;i<5;i++) d.sessions.push({id:'v'+i,start:Date.now()-(40+i)*864e5-3e6,end:Date.now()-(40+i)*864e5,items:[]}); return JSON.stringify(d); })()`);
  a2.cerrar();
  const a3 = await abrir({ B: null, sinArchivos: true }); prem(a3, false); await espera(50);
  a3.ev(`importText(${JSON.stringify(copia)})`); await confirmar(a3); cerrarModales(a3);
  const z3 = JSON.parse(a3.ev('JSON.stringify(S.settings.ia20||null)')) || {}, c3 = a3.ev('iaCongelar()'), z3b = JSON.parse(a3.ev('JSON.stringify(S.settings.ia20||null)')) || {};
  ok('Una copia de antes de la 2.0 restaurada en un teléfono recién instalado: ya tenía la app y congela su agua y sus calorías', z3.previo === 1 && c3 && z3b.agua > 0, JSON.stringify({ z3, c3, z3b }));
  // c) una copia de la 2.0 restaurada: se queda con su marca tal cual
  a3.ev(`importText(${JSON.stringify(JSON.stringify(Object.assign(JSON.parse(copia), { settings: Object.assign(JSON.parse(copia).settings, { ia20: { t: 1, previo: 0 } }) })))})`); await confirmar(a3); cerrarModales(a3);
  ok('Una copia de la 2.0 restaurada conserva su marca (nuevo sigue nuevo)', a3.ev('S.settings.ia20.previo') === 0 && a3.ev('S.settings.ia20.t') === 1, a3.ev('JSON.stringify(S.settings.ia20)'));
  a3.cerrar(); }

console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(mal ? 1 : 0);
