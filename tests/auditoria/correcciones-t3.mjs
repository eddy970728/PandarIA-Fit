// Auditoría 3 (dic 2026) · Correcciones de la noche de auditorías: que no vuelvan a aparecer.
//   node tests/auditoria/correcciones-t3.mjs
import { abrirApp } from '../sim/app.mjs';
const bien = [], mal = []; const ok = (c, m) => (c ? bien : mal).push(m);
const nueva = async ({ prem = true, sex = 'm', peso = 60, alto = 165, lesiones = [] } = {}) => {
  const a = await abrirApp({ t0: Date.UTC(2027, 1, 10, 15), seed: 4 });
  a.ev(`S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='es'; window.isPremium=()=>${prem};
    S.profile={name:'T3',age:30,height:${alto},weight:${peso},sex:'${sex}',fitness:'activo',injuries:${JSON.stringify(lesiones)}}; save(true); render();`);
  return a; };
const calc = a => JSON.parse(a.ev(`JSON.stringify(calcNutrition())`));

// 1) embarazo por trimestre (FAO/OMS/UNU 2004): mantenimiento + 85 / 285 / 475 kcal, nunca déficit ni superávit
{ const a = await nueva();
  for (const [sem, ex] of [[10, 85], [20, 285], [32, 475]]) {
    a.ev(`S.profile.embarazo=true; S.profile.etapa='emb'; S.profile.embIni=Date.now()-${sem}*7*DAY-3*DAY; nut().goal='bajar';`);
    const c = calc(a); ok(c.goal === 'mantener' && Math.abs(c.kcal - Math.round((c.tdee + ex) / 10) * 10) <= 10 && c.notes.some(n => new RegExp(`semana ${sem}.*\\+${ex} kcal`).test(n)),
      `embarazo semana ${sem}: mantenimiento + ${ex} kcal (${c.kcal} con gasto ${c.tdee}, objetivo ${c.goal})`); }
  a.ev(`nut().goal='ganar'`); ok(calc(a).goal === 'mantener', 'embarazo con objetivo «ganar»: sin superávit aparte');
  a.ev(`S.profile.embIni=Date.now()-44*7*DAY`); ok(calc(a).notes.some(n => /más de 42 semanas/.test(n)), 'embarazo de más de 42 semanas: pregunta si ya nació el bebé'); }

// 2) lactancia: 505 solo pecho < 6 meses, 675 con bajo peso, 460 después o con otros alimentos; agua +700 ml
{ const a = await nueva();
  const caso = (js) => { a.ev(`S.profile.embarazo=true; S.profile.etapa='lac'; ${js} nut().goal='mantener';`); const c = calc(a); return c.kcal - Math.round(c.tdee / 10) * 10; };
  ok(Math.abs(caso(`S.profile.lacIni=Date.now()-60*DAY; S.profile.lacExc=true;`) - 505) <= 10, 'lactancia exclusiva de 2 meses: +505 kcal');
  ok(Math.abs(caso(`S.profile.lacIni=Date.now()-250*DAY; S.profile.lacExc=true;`) - 460) <= 10, 'lactancia de 8 meses: +460 kcal');
  ok(Math.abs(caso(`S.profile.lacIni=Date.now()-60*DAY; S.profile.lacExc=false;`) - 460) <= 10, 'pecho y otros alimentos: +460 kcal');
  a.ev(`S.profile.weight=45; S.measures=[]`); ok(Math.abs(caso(`S.profile.lacIni=Date.now()-60*DAY; S.profile.lacExc=true;`) - 675) <= 10, 'lactancia exclusiva con bajo peso: +675 kcal');
  const ag = JSON.parse(a.ev(`(()=>{ const con=waterGoalBase(); S.profile.etapa='emb'; const emb=waterGoalBase(); return JSON.stringify([con,emb]); })()`));
  ok(ag[0] - ag[1] === 400, `agua: dando el pecho suma 700 ml y embarazada 300 ml (${ag})`); }

// 3) casilla marcada sin decir cuál: sin déficit y pide completar el perfil
{ const a = await nueva(); a.ev(`S.profile.embarazo=true; nut().goal='bajar';`); const c = calc(a);
  ok(c.goal === 'mantener' && c.kcal >= Math.round(c.tdee / 10) * 10 - 10 && c.notes.some(n => /Indica en tu perfil/.test(n)), 'embarazo sin etapa: mantenimiento y pide completar el perfil'); }

// 4) el ajuste automático del gasto (Premium) no se usa con embarazo o lactancia
{ const a = await nueva(); a.ev(`window.nutAdapt=()=>({ok:true,tdee:1500,days:14,intake:1500}); S.profile.embarazo=true; S.profile.etapa='emb'; S.profile.embIni=Date.now()-20*7*DAY;`);
  const c = calc(a); ok(!(c.adapt && c.adapt.ok) && c.kcal > 1600, `embarazo: sin ajuste automático que baje la meta (${c.kcal} kcal)`); }

// 5) formulario del perfil: elegir «Embarazada» y la semana, guardar
{ const a = await nueva(); a.ev(`A.openProfile ? A.openProfile() : openLayer('profile',{})`); a.avanzar(300);
  a.tocar('pfSet', 'embarazo|1'); a.tocar('pfSet', 'etapa|emb'); a.ev(`document.getElementById('pf_embSem').value='22'`); a.tocar('pfSave'); a.avanzar(300);
  const r = JSON.parse(a.ev(`JSON.stringify({e:embEtapa(), p:S.profile})`));
  ok(r.e && r.e.t === 'emb' && r.e.sem === 22 && r.e.tri === 2, `perfil: «Embarazada», semana 22 → segundo trimestre (${JSON.stringify(r.e)})`);
  a.ev(`A.openProfile ? A.openProfile() : openLayer('profile',{})`); a.avanzar(300); a.tocar('pfSave'); a.avanzar(300);
  ok(a.ev(`embEtapa().sem`) === 22, 'perfil: guardar otra vez sin tocar la semana no la cambia'); }

// 6) pérdida rápida (≥ 1 % por semana durante 3 semanas): aviso visible arriba en Comida también con Premium
{ const a = await nueva({ prem: true, peso: 80 }); a.ev(`nut().goal='bajar'; for (let i=0;i<4;i++) S.measures.push({id:'m'+i,date:Date.now()-(21-i*7)*DAY,peso:80*Math.pow(0.986,i)}); save(true); NSEG='comida'; A.tab('nutricion');`);
  ok(/Estás bajando un 1[.,]\d+ % de tu peso por semana/.test(a.ev(`(document.getElementById('view').textContent+' '+novLista('comida').map(x=>JSON.stringify(x)).join(' ')).replace(/<[^>]*>/g,'')`)), 'Premium: el aviso de pérdida rápida se ve sin abrir la tarjeta plegada');
  a.ev(`S.measures=[]; for (let i=0;i<3;i++) S.measures.push({id:'n'+i,date:Date.now()-(14-i*7)*DAY,peso:80*Math.pow(0.986,i)}); save(true); render();`);
  ok(!/Estás bajando un/.test(a.ev(`document.getElementById('view').textContent`)), 'con solo 2 semanas de datos todavía no avisa (regla: 3 semanas)'); }

// 7) dolor en rojo: −25 % también en rutinas sin PandarIA, y el aviso ofrece bajar la carga o cambiar el ejercicio
// 2.0 · B5 (entrega 4, aprobado por Eddy): elegir y cambiar el ejercicio es de Premium; en gratis el aviso y el −25 % siguen igual
for (const prem of [true, false]) { const a = await nueva({ prem });
  const r = JSON.parse(a.ev(`(()=>{ S.routines=[newRoutine({name:'D',items:[buildItem('press_banca','musculo',2)]})]; const R=S.routines[0], IT=R.items[0];
    S.sessions=[{id:'s1',start:Date.now()-3*DAY-3600e3,end:Date.now()-3*DAY,intensity:7,routineId:R.id,items:[{exId:'press_banca',sets:[{t:'n',kg:60,reps:8,done:true},{t:'n',kg:60,reps:8,done:true}]}]}];
    S.settings.dolor={press_banca:[{d:Date.now()-DAY,v:7,n:2}]}; const s1=suggestSet(R,IT,IT.sets.findIndex(x=>x.t!=='c'));
    S.settings.dolor={}; dolorGuardar('press_banca',8); const m=MODALS[MODALS.length-1]||{}; return JSON.stringify({kg:s1.kg, why:s1.why, html:m.html||''}); })()`));
  ok(r.kg === 45 && /Te dolía/.test(r.why), `${prem ? 'Premium' : 'gratis'} · rutina sin PandarIA: con dolor rojo baja de 60 a 45 kg (${r.kg})`);
  ok(/Bajar la carga un 25 %/.test(r.html) && /Cambiar por otro ejercicio/.test(r.html) === prem && /Hoy no (sigas con él|continúes)/.test(r.html), `${prem ? 'Premium: el aviso ofrece las dos opciones' : 'gratis: el aviso baja la carga y no promete un cambio que no hace'}`);
  a.ev(`(document.querySelector('#modals .scrim:last-child .btn:not(.pri)')||{click(){}}).click()`); a.avanzar(400);
  // 30 dic: con Premium, antes de cambiarlo pregunta qué duele y propone el cambio
  if (prem) { a.avanzar(800); a.ev(`[...document.querySelectorAll('#modals .chip')].find(b=>b.textContent.trim()==='Rodilla').click()`); a.avanzar(800); a.ev(`document.querySelector('#modals .scrim:last-child .btn.pri').click()`); a.avanzar(800); }
  const ids = JSON.parse(a.ev(`JSON.stringify(S.routines[0].items.map(x=>x.exId))`));
  ok(ids.length === 1 && ids.includes('press_banca') === !prem, prem ? `Premium: «Cambiar por otro ejercicio» lo cambia en la rutina (${ids})` : `gratis: «Cerrar» deja la rutina como estaba (${ids})`); }

// 8) menú de descanso abierto cuando el entreno ya terminó: sin error
{ const a = await nueva(); a.ev(`S.routines=[newRoutine({name:'R',items:[buildItem('press_banca','musculo',2)]})]; save(true);`);
  a.tocar('startWorkout', a.ev('S.routines[0].id')); a.avanzar(300);
  a.ev(`for (let k=0;k<3;k++){ const b=[...document.querySelectorAll('#modals .btn.pri[data-a="cbm"]')].pop(); if (b) b.click(); }`); a.avanzar(300);
  const u = a.ev(`S.active&&S.active.items[0].uid`); a.ev(`A.wkRestEdit('${u}')`); a.avanzar(200);
  const opc = a.ev(`(()=>{ const b=[...document.querySelectorAll('#modals [data-a="cbm"]')]; return b.length; })()`);
  a.ev(`S.active=null; save(true);`); const n0 = a.errores.length;
  a.ev(`try { const b=[...document.querySelectorAll('#modals [data-a="cbm"]')]; if (b[1]) b[1].click(); window.__e=''; } catch(e){ window.__e=e.message; }`); a.avanzar(300);
  ok(opc > 0 && a.errores.length === n0 && a.ev('window.__e') === '', `menú de descanso tras terminar el entreno: sin error (${a.errores.slice(n0).join(' ').slice(0, 120) || 'ok'})`); }

// 9) mancuernas en libras: desde 6 kg sube al siguiente peso de la escala (15 lb), no a 20 lb
{ const a = await nueva(); const r = JSON.parse(a.ev(`(()=>{ S.settings.unit='lb'; S.routines=[newRoutine({name:'L',pandaria:true,items:[buildItem('press_hombro_man','musculo',2)]})]; const R=S.routines[0], IT=R.items[0], rg=IT.range||[8,12];
    S.sessions=[{id:'s1',start:Date.now()-3*DAY-3600e3,end:Date.now()-3*DAY,intensity:6,routineId:R.id,items:[{exId:'press_hombro_man',sets:[{t:'n',kg:6,reps:rg[1],done:true},{t:'n',kg:6,reps:rg[1],done:true}]}]}];
    return JSON.stringify(suggestSet(R,IT,IT.sets.findIndex(x=>x.t!=='c'))); })()`));
  ok((r.kg > 6 && r.kg < 7) || (r.kg === 6 && /salto grande/.test(r.why)), `libras: desde 6 kg el siguiente peso es ${r.kg > 6 ? r.kg + ' kg (' + (r.kg * 2.20462).toFixed(1) + ' lb)' : '15 lb tras sumar repeticiones'} y no 20 lb (${r.why})`);
  const r2 = JSON.parse(a.ev(`(()=>{ return JSON.stringify([subeA(6,5/2.20462,5/2.20462), subeA(5/2.20462*3,5/2.20462,5/2.20462), subeA(20,2.5,2.5)]); })()`));
  ok(Math.abs(r2[0] * 2.20462 - 15) < 0.01 && Math.abs(r2[1] * 2.20462 - 20) < 0.01 && r2[2] === 22.5, `un paso de escala: 6 kg → 15 lb, 15 lb → 20 lb, 20 kg → 22,5 kg (${r2.map(x => x.toFixed(2))})`); }

// 10) volver tras más de 2 meses con un peso muy ligero: nunca más que la última vez
{ const a = await nueva(); const r = JSON.parse(a.ev(`(()=>{ S.routines=[newRoutine({name:'P',pandaria:true,items:[buildItem('ext_triceps_polea','musculo',2)]})]; const R=S.routines[0], IT=R.items[0], rg=IT.range||[10,15];
    S.sessions=[{id:'s1',start:Date.now()-62*DAY-3600e3,end:Date.now()-62*DAY,intensity:5,routineId:R.id,items:[{exId:'ext_triceps_polea',sets:[{t:'n',kg:2.5,reps:rg[1],done:true},{t:'n',kg:2.5,reps:rg[1],done:true}]}]}];
    return JSON.stringify(suggestSet(R,IT,IT.sets.findIndex(x=>x.t!=='c'))); })()`));
  ok(r.kg <= 2.5, `vuelve tras 62 días con 2,5 kg: sugiere ${r.kg} kg (no más)`); }

// 11) código de rutina: con muñeca o codo sensibles (primera serie de calentamiento) no se pierden las series
{ const a = await nueva({ lesiones: ['muneca', 'codo'] }); const r = JSON.parse(a.ev(`(()=>{ const it=buildItem('curl_man','musculo',2); const n=it.sets.filter(x=>x.t!=='c').length;
    const d=decodeRoutine(encodeRoutine({goal:'musculo',items:[it]}).code); return JSON.stringify([n, d.items[0].sets.filter(x=>x.t!=='c').length]); })()`));
  ok(r[0] === r[1] && r[1] > 0, `código de rutina: curl con mancuernas conserva sus series (${r[0]} → ${r[1]})`); }

// 13) bajo peso y además bajando rápido: la tarjeta de bajo peso también avisa de la pérdida rápida (antes la tapaba)
{ const a = await nueva({ prem: true, peso: 50, alto: 168 }); a.ev(`nut().goal='bajar'; for (let i=0;i<4;i++) S.measures.push({id:'b'+i,date:Date.now()-(21-i*7)*DAY,peso:50*Math.pow(0.986,i)}); save(true); NSEG='comida'; A.tab('nutricion');`);
  const t = a.ev(`(document.getElementById('view').textContent+' '+novLista('comida').map(x=>JSON.stringify(x)).join(' ')).replace(/<[^>]*>/g,'')`);
  ok(/bajo peso/.test(t) && /estás bajando un 1[.,]\d+ % de tu peso por semana/.test(t), 'bajo peso y pérdida rápida: el aviso dice las dos cosas'); }

// 14) dolor en rojo con mancuernas ligeras (2 kg) y tras una pausa en libras: nunca más que la última vez
{ const a = await nueva(); const r = JSON.parse(a.ev(`(()=>{ const out={}; const R=newRoutine({name:'L',pandaria:true,items:[buildItem('remo_kroc','musculo',2)]}); S.routines=[R]; const IT=R.items[0], rg=IT.range||[8,12], wi=IT.sets.findIndex(x=>x.t!=='c');
    S.sessions=[{id:'s1',start:Date.now()-3*DAY-3600e3,end:Date.now()-3*DAY,intensity:6,routineId:R.id,items:[{exId:'remo_kroc',sets:[{t:'n',kg:2,reps:rg[1],done:true},{t:'n',kg:2,reps:rg[1],done:true}]}]}];
    S.settings.dolor={remo_kroc:[{d:Date.now()-DAY,v:7,n:2}]}; out.dolor=suggestSet(R,IT,wi).kg; S.settings.dolor={};
    S.settings.unit='lb'; S.sessions[0].end=Date.now()-100*DAY; S.sessions[0].start=S.sessions[0].end-3600e3; out.pausa=suggestSet(R,IT,wi).kg; return JSON.stringify(out); })()`));
  ok(r.dolor <= 2 && r.pausa <= 2, `2 kg con dolor rojo → ${r.dolor} kg; tras 100 días en libras → ${r.pausa} kg (ninguno sube)`); }

// 12) sin embarazo, el aviso «tu peso se aleja de tu objetivo» sigue funcionando (y no rompe el cálculo)
{ const a = await nueva({ peso: 80 }); const r = a.ev(`(()=>{ try { nut().goal='mantener'; for (let i=0;i<5;i++) S.measures.push({id:'d'+i,date:Date.now()-(28-i*7)*DAY,peso:80*Math.pow(1.01,i)}); return JSON.stringify(calcNutrition().notes); } catch(e){ return 'ERROR '+e.message; } })()`);
  ok(/Tu objetivo es mantener, pero tu peso sube/.test(r), `mantener y el peso sube 1 % por semana: aviso de deriva (${r.slice(0, 90)})`);
  a.ev(`S.profile.embarazo=true; S.profile.etapa='emb'; S.profile.embIni=Date.now()-20*7*DAY;`);
  ok(!/Tu objetivo es mantener, pero/.test(a.ev(`JSON.stringify(calcNutrition().notes)`)), 'embarazada y el peso sube: no avisa de deriva (es lo esperado)'); }

for (const m of bien) console.log('  ✓ ' + m);
for (const m of mal) console.log('  ✗ ' + m);
console.log(`\n${bien.length} bien · ${mal.length} mal`);
process.exit(mal.length ? 1 : 0);
