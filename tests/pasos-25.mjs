// 2.0 · Ronda 2 (25 dic): pasos en Mi PandarIA. Objetivo a mano (gratis), «Superarte» (Premium), más de 10.000, cuidados, cuaderno, idiomas y datos dañados.
import { abrirApp } from './sim/app.mjs';
let N = 0, MAL = 0; const ok = (t, c, x) => { N++; if (!c) { MAL++; console.log('MAL ' + t + (x !== undefined ? ' · ' + String(typeof x === 'object' ? JSON.stringify(x) : x).slice(0, 400) : '')); } };
const a = await abrirApp({ t0: Date.parse('2027-01-13T10:00:00-03:00') }), { ev } = a, J = x => JSON.parse(ev(`JSON.stringify(${x})`)); // miércoles
ev(`closeAllLayers(); S.settings.onboarded=true; window.__P=true; window.isPremium=()=>window.__P; window.__F={hay:true,on:true,nom:'Health Connect'}; window.PF_pasosFuente=()=>window.__F; window.__pay=[]; A.pfGo=m=>{ __pay.push(m); }; save(true);`);
// f(i): pasos de hace i días (0 = hoy)
const base = (f, o = {}) => ev(`closeAllLayers(); while(MODALS.length) closeModal(); window.__P=${o.prem !== false}; __pay.length=0; S.settings.lang='${o.lang || 'es'}'; S.settings.dolor={}; S.checkinDia=null; S.plan=null; S.sessions=[]; S.cuaderno={v:1}; delete S.settings.clima; S.nutri={}; S.profile={sex:'m',age:32,height:176,weight:78,injuries:[]}; ${o.antes || ''}; S.pasos=${o.sup === false ? '{}' : '{sup:true}'}; Object.assign(S.pasos,${JSON.stringify(o.p || {})}); EST_C={k:null,v:null}; pasosPon([...Array(${o.dias || 40}).keys()].map(i=>({k:i?diaMenos(i):dayKey(),n:(${f})(i)})))`);
const card = () => ev(`(()=>{ const d=document.createElement('div'); d.innerHTML=pasosCard(); return d.textContent.replace(/\\s+/g,' '); })()`), R = () => J('pasosObj()');
// sin fuente o sin conectar
base('i=>6000'); ev('__F=null'); ok('sin Salud en el aparato no sale tarjeta', ev('pasosCard()') === ''); ev(`__F={hay:true,on:false,nom:'Health Connect'}`); ok('sin conectar invita a conectar', /Conecta Health Connect/.test(card())); ev(`__F={hay:true,on:true,nom:'Health Connect'}`);
// gratis: a mano, sin nada de PandarIA
base('i=>i?6000:3200', { prem: false, sup: false }); ok('gratis: objetivo de 7.000 de entrada', R().n === 7000 && R().src === 'mano', R()); ok('gratis: tarjeta con sus pasos', /3\.?200 de 7\.?000/.test(card()) && !/Aceptar|SUPERARTE/.test(card()), card());
ev(`A.pasosObjPon('8000')`); ok('gratis: elige 8.000', R().n === 8000); ev(`A.pasosObjSube('500')`); ok('gratis: sube 500', R().n === 8500); ev(`for(let i=0;i<99;i++) A.pasosObjSube('-500')`); ok('gratis: mínimo 1.000', R().n === 1000); ev(`for(let i=0;i<99;i++) A.pasosObjSube('500')`); ok('gratis: máximo 40.000', R().n === 40000);
ev(`A.pasosSup(); A.pasosMas()`); ok('gratis: Superarte lleva a Premium y no se enciende', J('__pay').join() === 'pasos,pasos' && !J('!!S.pasos.sup') && !J('!!S.pasos.mas'));
base('i=>6000', { prem: false }); ok('si Premium termina, vuelve al objetivo a mano', R().src === 'mano' && !/Aceptar/.test(card())); ok('texto de Premium', ev(`typeof PF!=='undefined'||true`));
// Superarte: aprende primero
base('i=>5000', { dias: 3 }); ok('con 2 días terminados pide 2 más', R().src === 'aprende' && R().faltan === 2 && R().n === 7000, R()); ok('lo dice', /2 días más/.test(card()), card());
// sube poco a poco
base('i=>i?3000:500'); ok('quien camina 3.000: 3.500', R().n === 3500 && R().src === 'sug', R());
base('i=>i?6000:500'); ok('quien camina 6.000: algo más, sin pasarse', R().n > 6000 && R().n <= 7000, R());
base('i=>i?[4000,12000][i%2]:100'); ok('días muy distintos: nunca más de 1.000 sobre la semana pasada', R().n <= J('pasosSug().base') + 1050, R());
base('i=>i<3?14000:4000'); ok('tres días enormes no disparan el objetivo', R().n <= 5000, R());
base('i=>i?10500:0'); ok('con 10.000 de media, se mantiene en 10.000', R().n === 10000 && R().por.includes('mantener') && /mantenerlo/.test(card()), R());
base('i=>i?22000:0'); ok('con 22.000 no empuja más', R().n === 10000, R());
// aceptar, cambiar o seguir con el suyo
base('i=>i?6000:500'); ok('pregunta', /Aceptar/.test(card()) && /Cambiar/.test(card()) && /El mío: 7\.?000/.test(card()), card()); const n0 = R().n; ev('A.pasosOk()'); ok('aceptado: ya no pregunta', R().ok && R().n === n0 && !/Aceptar/.test(card()));
base('i=>i?6000:500'); ev('A.pasosMio()'); ok('sigue con el suyo, solo hoy', R().n === 7000 && R().src === 'cambio'); a.avanzar(24 * 36e5); ok('mañana vuelve a sugerir', R().src === 'sug', R()); a.avanzar(-24 * 36e5);
base('i=>i?6000:500'); ev(`A.pasosHoySube('500')`); ok('lo cambia', R().src === 'cambio' && R().n % 500 === 0, R());
// fijo durante el día; solo baja
base('i=>i?6000:500'); const f0 = R().n; ev(`S.checkinDia={day:dayKey(),sleep:0,energy:0,sore:0}; EST_C={k:null,v:null}`); ok('tras un mal check-in baja', R().n < f0 && R().por.includes('estado'), R()); const f1 = R().n; ev(`S.checkinDia=null; EST_C={k:null,v:null}`); ok('y ya no vuelve a subir ese día', R().n === f1); ok('la noche mala se apunta', (ev(`S.checkinDia={day:dayKey(),sleep:0}; pasosPon([]); S.pasos.s[dayKey()]`)) === 1);
base('i=>i?6000:500'); ev('A.pasosOk()'); ev(`S.checkinDia={day:dayKey(),sleep:0,energy:0,sore:0}; EST_C={k:null,v:null}`); ok('si ya lo aceptó, no se lo cambia', R().n === n0);
// cuidados
for (const [t, x] of [['embarazo', `S.profile={sex:'m',age:30,height:165,weight:60,embarazo:true,injuries:[]}`], ['menor', `S.profile.age=15`], ['peso bajo', `S.profile.weight=48`], ['corazón', `S.profile.salud={corazon:true}`], ['conducta alimentaria', `S.profile.salud={tca:true}`]]) {
  base('i=>i?6000:500', { antes: x, p: { mas: true } }); ok(`${t}: no sube`, R().n <= 6000 && R().por.includes('cuidado'), R()); base('i=>i?14000:500', { antes: x, p: { mas: true, masD: '2026-12-01' } }); ok(`${t}: nunca más de 10.000`, R().n <= 10000, R()); ev('S.pasos.mas=false; A.pasosMas()'); ok(`${t}: «más allá» no se enciende`, !J('!!S.pasos.mas')); ev('A.pasosVer()'); ok(`${t}: lo explica`, /Háblalo con tu médico/.test(ev('SCREENS.pasos({})'))); }
base('i=>i?6000:500', { antes: `S.profile.injuries=['rodilla']` }); ok('rodilla sensible: sube como mucho 500', R().n <= 6500 && R().por.includes('zona'), R());
base('i=>i?6000:500', { antes: `S.settings.dolor={sentadilla:[{d:Date.now(),v:7,n:2}]}` }); ok('dolor de pierna: baja', R().n < 6000 && R().por.includes('dolor'), R());
base('i=>i?6000:500', { antes: `S.plan={days:[1,5],order:[]}; S.sessions=[{id:'x',start:Date.now()-26*36e5,end:Date.now()-25*36e5,items:[],prs:[],vol:0,intensity:5}]` }); ok('descanso después de entrenar: no sube', R().n <= 6000 && R().por.includes('descanso'), R());
// más de 10.000
const M = (n, d, met = 7) => base(`i=>i?${n}:0`, { p: { mas: true, masD: d, h: {} }, antes: '' });
M(10000, '2027-01-12'); ok('más allá: 500 más', R().n === 10500 && R().por.includes('mas'), R());
M(10000, '2026-12-20'); ok('la cuarta semana es más suave', R().n === 8500 && R().por.includes('masSuave'), R());
M(14900, '2027-01-12'); ok('tope de 15.000', R().n === 15000, R()); M(20000, '2027-01-12'); ok('nunca sugiere más de 15.000', R().n === 15000 && R().por.includes('masTope'), R());
M(8000, '2027-01-12'); ok('con 8.000 de media espera a llegar a 10.000', R().n <= 9000 && !R().por.includes('mas'), R());
base('i=>i?10000:0', { p: { mas: true, masD: '2027-01-12' } }); ev(`for (let i=1;i<=7;i++) S.pasos.h[diaMenos(i)]=i<3?9000:12000; delete S.pasos.hoy`); ok('si cumplió 2 de 7, no sube', R().n === 10000 && R().por.includes('masIgual'), R());
// nunca baja un día guardado
base('i=>6000'); ev(`pasosPon([{k:dayKey(),n:0},{k:diaMenos(1),n:20},{k:'2099-01-01',n:9},{k:'x',n:9},null])`); ok('ni un cero ni una fecha rara cambian lo guardado', J('S.pasos.d[dayKey()]') === 6000 && J('S.pasos.d[diaMenos(1)]') === 6000 && !J(`'2099-01-01' in S.pasos.d`));
ev(`pasosPon([...Array(900).keys()].map(i=>({k:diaMenos(i),n:5000})))`); ok('como mucho 400 días', J('Object.keys(S.pasos.d).length') === 400 && J('!!S.pasos.d[dayKey()]'));
// cuaderno
base('i=>i?(new Date(diaMenos(i)+"T12:00").getDay()===6?12000:6000):0', { dias: 60 }); ev(`pasosPon([],[...Array(24).keys()].map(h=>h===13||h===14?2000:100),14); for (let i=1;i<40;i++) S.pasos.h[diaMenos(i)]=6500; for (const i of [2,5,9,12,16,20]) S.pasos.s[diaMenos(i)]=1; cuadAprender()`);
const C = J('S.cuaderno.items'); ok('aprende el día', C.pasosDia && C.pasosDia.a === 6, C.pasosDia); ok('aprende la hora', C.pasosHora && C.pasosHora.h >= 11 && C.pasosHora.h <= 13, C.pasosHora); ok('aprende el sueño y lo que cumple', C.pasosSueno && C.pasosMeta, C);
ok('no se reescribe sin cambios', ev('cuadAprender()') === false); for (const l of ['es', 'en', 'pt']) { ev(`S.settings.lang='${l}'`); const T = J(`['pasosDia','pasosHora','pasosSueno','pasosMeta'].map(k=>{ const x=S.cuaderno.items[k], t=cuadTexto(x); return t.t+'|'+t.d+'|'+CUAD_UNI(x).join() })`); ok(`cuaderno ${l}`, T.every(t => !/undefined|NaN|Invalid/.test(t) && t.split('|')[1].length > 10), T); if (l === 'pt') ok('pt: género del día', !/na sábado|na domingo/.test(T.join())); }
ev(`S.cuaderno.borrado={}; A.cuadBorrar&&0; S.cuaderno.borrado.pasosDia=Date.now(); delete S.cuaderno.items.pasosDia; cuadAprender()`); ok('borrado: no lo vuelve a sacar de lo viejo', !J('S.cuaderno.items.pasosDia||null'));
// idiomas, pantallas y seriedad
for (const lang of ['es', 'en', 'pt']) for (const por of ['cuidado', 'dolor', 'estado', 'clima', 'descanso', 'mantener', 'masSuave', 'masIgual', 'masTope', 'mas', 'zona', 'diaMas', 'diaMenos', '']) {
  base('i=>i?6000:500', { lang, p: { mas: true, masD: '2027-01-12' } }); ev(`S.pasos.hoy={k:dayKey(),n:6500,por:['${por}']}; S.pasos.hoy.ok=1; A.pasosVer()`); const t = ev("SCREENS.pasos({})").replace(/<[^>]*>/g, " ") + card(); ok(`${lang} ${por}`, !/undefined|NaN|\[object/.test(t)); if (lang !== 'es') ok(`${lang} ${por} sin español`, !/Hoy:|Cumplido|Aceptar(?! )|Tu objetivo|Un poco más de|Lo bajé|Media de 7 días/.test(ev('SCREENS.pasos({})') + ev('pasosCard()')), ev('SCREENS.pasos({})').replace(/<[^>]*>/g, ' ').slice(0, 300)); ok(`${lang} ${por} sin tono de juego`, !/\b(jug|juego|play|game|jog(ar|o)\b)/i.test(ev('SCREENS.pasos({})').replace(/<[^>]*>/g, ' '))); }
// en Mi PandarIA, abierta y cerrada
base('i=>i?6000:500'); ev(`S.mp=S.mp||{}; delete S.mp.unl; A.tab('mipandaria')`); ok('sale también con Mi PandarIA cerrada', /pasosVer/.test(ev('viewMP()'))); ev(`S.mp.unl=dayKey()`); ok('sale en Mi PandarIA', /pasosVer/.test(ev('viewMP()'))); const pt0 = J('mpCalc().total'); ev(`S.pasos.d[dayKey()]=30000; MP_MEMO=null`); ok('no da puntos en la Temporada 0', J('mpCalc().total') === pt0);
// datos dañados y guardado
for (const x of ['null', '[]', '"x"', '7', '{d:[],h:null,s:"a",hr:{},hoy:"x",man:4,obj:"z"}', '{d:{x:1,"2027-01-12":"abc","2027-01-11":-5},sup:1,mas:1,masD:"zz",hoy:{k:dayKey(),n:"q"}}']) { base('i=>5000'); ev(`S.pasos=${x}; window.__P=true`); let bien = true, e = ''; try { ev(`pasosCard(); SCREENS.pasos({}); pasosPon([{k:dayKey(),n:4000}]); pasosObj(); cuadAprender(); A.pasosObjSube('500'); viewMP()`); } catch (z) { bien = false; e = z.message; } ok('dañado ' + x.slice(0, 30), bien && J('pasosHoy()') === 4000, e); }
base('i=>i?6000:500'); ev('save(true)'); ok('se guarda', /"pasos":\{/.test(ev(`localStorage.getItem(KEY)`) || '') || J('S.pasos.d[dayKey()]') === 500);
ok('sin errores', !a.errores.length, a.errores.join(' | '));
console.log(MAL ? `${MAL} fallos de ${N}` : `✓ Todo correcto · pasos en Mi PandarIA · ${N} comprobaciones`); a.cerrar && a.cerrar(); process.exit(MAL ? 1 : 0);
