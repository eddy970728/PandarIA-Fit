// 2.0 (Batería 4) · Recetario y Mi despensa: seguridad con perfiles simulados, TCA sin calorías, receta gratis del día,
// buscador (nombres, sinónimos y nombres de otros países, con y sin tildes), datos de antes intactos, sin internet,
// pestañas y su memoria del día, «atrás» y rendimiento. Uso: node tests/recetario-20.mjs → «✓ Todo correcto» o la lista de fallos.
import { abrirApp, rng } from './sim/app.mjs';
const espera = ms => new Promise(r => setTimeout(r, ms));
const MAL = []; const ok = (c, m) => { if (!c) MAL.push(m); };
const T0 = Date.parse('2026-12-21T15:00:00-03:00');
async function nueva(prep) {
  const app = await abrirApp({ t0: T0 });
  app.ev(`closeAllLayers(); S.settings.lang='es'; applyLang(); S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{sex:'m',age:32,height:176,weight:78}); save(true); rdCargar();`);
  for (let i = 0; i < 60 && !app.ev('!!RD'); i++) { await espera(20); app.avanzar(100); }
  if (prep) app.ev(prep);
  return app;
}
const app = await nueva();
const { ev, tocar, avanzar, errores, w } = app;
ok(ev('!!RD'), 'los datos de alimentación no cargaron');
ok(ev('RD.ing.size') === 3013 && ev('RD.rec.size') === 2185, `datos incompletos: ${ev('RD.ing.size')} ingredientes, ${ev('RD.rec.size')} recetas`);

// ---------- 1. Seguridad: ningún perfil ve una receta, sustituto, sugerencia ni receta gratis prohibida ----------
const LETRAS = ['L', 'H', 'G', 'M', 'N', 'S', 'P', 'C', 'O', 'Y', 'U', 'X', 'T', 'Z'];
const perfiles = [];
LETRAS.forEach(l => perfiles.push({ n: 'alergia ' + l, evitar: [l] }));
const r = rng(7);
for (let i = 0; i < 40; i++) { const ev2 = LETRAS.filter(() => r() < 0.18); perfiles.push({ n: 'combinada ' + i, evitar: ev2, dieta: r() < 0.3 ? (r() < 0.5 ? 'vegano' : 'vegetariano') : 'todo', embarazo: r() < 0.25, hp: r() < 0.5, lactancia: r() < 0.15, menor: r() < 0.15 }); }
perfiles.push({ n: 'vegano', dieta: 'vegano' }, { n: 'vegetariano', dieta: 'vegetariano' }, { n: 'embarazo', embarazo: true }, { n: 'embarazo + pasteurizados', embarazo: true, hp: true },
  { n: 'lactancia', lactancia: true }, { n: 'menor', menor: true }, { n: 'riñón', rinon: true });
w.__PERF = perfiles;
const seg = JSON.parse(ev(`(()=>{ const out=[]; const AMPLIA=new Set(dsBasicos().concat(['01123','11282','11215','11529','11352','01077','01001','20044','05062','11124','01026','20120','01032','09150','14106','15121','07029','01228','16015','11821','12061','16398','19904','01053','18069','20081','16123','12036','12014','16139','04060','02069','12220','13327','11043','01095','09040']));
  for (const q of __PERF){ const P=Object.assign(rdPerfil(),{evitar:new Set(q.evitar||[]), dieta:q.dieta||'todo', embarazo:!!q.embarazo, hp:!!q.hp, lactancia:!!q.lactancia&&!q.embarazo, menor:!!q.menor, rinon:!!q.rinon, gustos:{}, _c:null});
    const E=RD.dsp.emb_ing, N=RD.dsp.emb_nivel; let malas=[], vistas=0;
    const finales=(r,cam)=>{ const refs=r.ing.map(x=>x[0]).filter(i=>!cam[i]); for (const k in cam){ const s=RD.sus[cam[k]]||cam[k]; s.usar.forEach(u=>refs.push(u[0])); } return refs; };
    const prohibe=(r,refs,cam)=>{ for (const i of refs){ const x=rdIng(i); if (!x) continue; for (const l of P.evitar) if (x.fl.includes(l)) return 'alérgeno '+l+' en '+i;
        if (P.dieta==='vegano'&&/[AV]/.test(x.fl)) return 'no vegano '+i; if (P.dieta==='vegetariano'&&x.fl.includes('A')) return 'no vegetariano '+i; }
      for (const [ref,mot,niv] of r.emb){ if (cam[ref]) continue; if (P.embarazo&&niv==='evitar'&&!(mot==='huevo_crudo'&&P.hp)) return 'embarazo '+mot; if (P.menor&&mot==='alcohol') return 'alcohol en menor'; }
      return null; };
    RD_SEG.sig=null;
    RD.rec.forEach(r=>{ const s=rdSegura(r,P); if (!s.ok) return; vistas++; const cam={}; for (const k in s.cambios) cam[k]=s.cambios[k].id; const m=prohibe(r,finales(r,cam),cam); if (m) malas.push(r.id+': '+m); });
    const c=rdCalcular(AMPLIA,P,{}); let ndes=0;
    for (const k in c.res) for (const n in c.res[k]) c.res[k][n].forEach(it=>{ ndes++; const r=RD.rec.get(it.id); const m=prohibe(r,finales(r,it.cambios),it.cambios); if (m) malas.push('despensa '+it.id+': '+m); });
    rdSugerencias(AMPLIA,P,['01123','11282','05062'],c.teFaltan,8).forEach(s=>{ if (!rdGrupoPermitido(s.grupo,P)) malas.push('sugerencia '+s.grupo); const G=RD.dsp.grupos[s.grupo], ms=G?G.miembros:[s.grupo];
      ms.forEach(i=>{ const x=rdIng(i); if (x) for (const l of P.evitar) if (x.fl.includes(l)) malas.push('sugerencia con alérgeno '+i); }); });
    S.recetario={pais:'UY',idioma:'es',var:'UY',fav:[],gratis:{}}; for (let d=0; d<3; d++){ rdS().gratis={}; const g=rdGratisHoy(P); if (g){ const r=RD.rec.get(g), s=rdSegura(r,P); if (!s.ok||Object.keys(s.cambios).length) malas.push('receta gratis '+g); } }
    const dg=rdRecetaGratisDespensa({},dayKey(),AMPLIA,P,'cena').receta; if (dg){ const r=RD.rec.get(dg); const it=['solo','sustituto','faltan'].flatMap(n=>RD_COMIDAS.flatMap(k=>c.res[k][n])).find(x=>x.id===dg); if (!it) malas.push('receta gratis de la despensa fuera del cálculo '+dg); }
    out.push({n:q.n, malas:malas.slice(0,5), nm:malas.length, vistas, ndes}); }
  return JSON.stringify(out); })()`));
ev('delete S.recetario; delete S.despensa; RD_SEG.sig=null;');
seg.forEach(s => { ok(!s.nm, `seguridad · ${s.n}: ${s.nm} fallos (${s.malas.join(' | ')})`); ok(s.vistas > 50, `seguridad · ${s.n}: solo ${s.vistas} recetas aptas`); });
ok(seg.find(s => s.n === 'embarazo').vistas < seg.find(s => s.n === 'embarazo + pasteurizados').vistas, 'con «Uso huevos pasteurizados» deberían aparecer más recetas');
// criterio de aceptación 4: el tiramisú no sale en el embarazo; con huevos pasteurizados, sí y con aviso
const tira = JSON.parse(ev(`(()=>{ const ids=[]; RD.rec.forEach(r=>{ if (/tiramis/i.test(r.n[0])) ids.push(r.id); }); const P=Object.assign(rdPerfil(),{embarazo:true,hp:false,_c:null}); const P2=Object.assign(rdPerfil(),{embarazo:true,hp:true,_c:null});
  return JSON.stringify(ids.map(id=>{ const r=RD.rec.get(id); const a=rdSegura(r,P), b=rdSegura(r,P2); return [id, a.ok, b.ok, b.ok?b.avisos:[]]; })); })()`));
ok(tira.length > 0, 'no hay tiramisú en los datos');
tira.forEach(([id, a, b, av]) => { ok(!a, `${id}: el tiramisú sale en el embarazo sin huevos pasteurizados`); if (b) ok(av.includes('huevo_pasteurizado'), `${id}: con huevos pasteurizados falta el aviso`); });
// criterio 3: con alergia al huevo, ninguna receta muestra huevo; las que se salvan salen con su sustituto
const huevo = JSON.parse(ev(`(()=>{ const P=Object.assign(rdPerfil(),{evitar:new Set(['H']),_c:null}); let con=0, malas=0; RD.rec.forEach(r=>{ const s=rdSegura(r,P); if (!s.ok) return; const cam=Object.keys(s.cambios); if (cam.length) con++; r.ing.forEach(([i])=>{ const x=rdIng(i); if (x&&x.fl.includes('H')&&!s.cambios[i]) malas++; }); }); return JSON.stringify({con,malas}); })()`));
ok(!huevo.malas && huevo.con > 10, `alergia al huevo: ${huevo.malas} con huevo, ${huevo.con} salvadas con sustituto`);
// mariscos marcados bloquean los moluscos hasta que se separan
ok(ev(`(()=>{ const n=nd(); n.prefs.evitar=['C']; delete n.prefs.molSep; const a=evitarSet().has('O'); n.prefs.molSep=true; const b=evitarSet().has('O'); delete n.prefs.molSep; n.prefs.evitar=[]; return a&&!b; })()`), '«mariscos» debería bloquear los moluscos hasta separarlos');
ok(ev(`alimConflicts(ALIM['15230']).length===0 && (()=>{ nd().prefs.evitar=['C']; const r=alimConflicts(ALIM['15230']).length>0; nd().prefs.evitar=[]; return r; })()`), 'el pulpo debería avisar con «mariscos» marcado');

// ---------- 2. Pestañas, país, recetario y ficha ----------
ev(`A.tab('nutricion'); NSEG='comida';`); avanzar(300);
tocar('nsub', 'recetas'); avanzar(300);
ok(/De qué país son tus recetas/.test(ev('$("#view").textContent')), 'la primera vez debería pedir el país');
tocar('rdPaisSet', 'UY'); avanzar(300);
ok(ev('document.querySelectorAll("#view .rdcard").length') >= 20, 'la lista de recetas no se pinta');
ok(/Tu receta de hoy/.test(ev('$("#view").textContent')), 'gratis: falta «Tu receta de hoy»');
const gratis1 = ev('rdS().gratis.receta');
ok(gratis1 && ev(`rdAcceso(${JSON.stringify(gratis1)})`), 'gratis: la receta del día debería verse completa');
const otra = ev(`[...RD.rec.keys()].find(id=>id!==rdS().gratis.receta)`);
ok(!ev(`rdAcceso(${JSON.stringify(otra)})`), 'gratis: las demás recetas deberían tener candado');
// el azar queda fijo el día aunque se reabra o cambie la despensa
ev(`dsS().tengo['01123']={t:1}; save();`);
ok(ev('rdGratisHoy()') === gratis1, 'gratis: la receta del día cambió en el mismo día');
ev(`rdS().gratis.dia='2026-12-20';`); const g2 = ev('rdGratisHoy()'); ok(ev('rdS().gratis.dia') === ev('dayKey()') && g2, 'gratis: al día siguiente no se eligió otra');
// búsqueda
for (const [q, esperado] of [['palta', /palta|aguacate/i], ['AGUACATE', /palta|aguacate/i], ['milanesa', /milanesa/i], ['ropa vieja', /ropa vieja/i], ['feijoada', /feijoada/i]]) {
  ev(`RDV.q=${JSON.stringify(q)}; RDV.n=30;`); const t = ev(`(()=>{ const L=rdBuscar(RDV.q,rdPerfil(),null).ok; return L.slice(0,8).map(r=>rdNom(r)+' '+r.n.join(' ')).join(' | '); })()`);
  ok(esperado.test(t), `recetario: «${q}» no encuentra lo esperado (${t.slice(0, 120)})`);
}
ev(`RDV.q='';`);
// buscador de comida: 3.013 ingredientes, nombres de otros países, sin tildes
for (const [q, re] of [['palta', /aguacate|palta/i], ['frutilla', /fresa|frutilla/i], ['caraotas', /frijol|poroto|caraota/i], ['porotos negros', /negro/i], ['feijao', /feij|frijol|poroto/i], ['quinoa', /quinoa|quinua/i]]) {
  const t = ev(`alimSearch(${JSON.stringify(q)}).slice(0,5).map(f=>f.n+' '+f.key).join(' | ')`);
  ok(re.test(t), `buscador de comida: «${q}» no encuentra lo esperado (${t.slice(0, 120)})`);
}
ok(ev(`alimSearch('arándanos secos').some(f=>f.id==='09294')`) === false, 'el duplicado 09294 sigue saliendo en el buscador');
ok(ev(`alimSearch('levadura').some(f=>f.id==='18375')`) === false, 'la levadura retirada 18375 sigue saliendo');
// ficha: 4 páginas, se pasa con las flechas
const rid = ev('rdS().gratis.receta'); tocar('rdAbrir', rid); await espera(30); avanzar(400);
ok(ev(`LAYERS.length&&LAYERS[LAYERS.length-1].t`) === 'rdReceta', 'la ficha no se abre');
ok(ev('document.querySelectorAll("#layers .rdpag").length') === 4, 'la ficha no tiene 4 páginas');
tocar('rdPg', 2); ok(ev('LAYERS[LAYERS.length-1].p.pg') === 2, 'las flechas no cambian de página');
ok(/Preparación|paso|min/i.test(ev('$("#layers").textContent')), 'la página de preparación está vacía');
// añadir al diario la receta gratis
const antes = ev('dayItems(dayKeyOf()).length'); tocar('rdDiario'); avanzar(300);
ok(ev('MODALS.length') > 0, '«Añadir al diario» no abre la ventana');
ev(`(()=>{ const b=[...document.querySelectorAll('#modals [data-a="cbm"]')].pop(); b&&b.click(); })()`); avanzar(600);
const desp = ev('dayItems(dayKeyOf()).length');
ok(desp === antes + 1, `«Añadir al diario» no añadió la receta (${antes} → ${desp})`);
ok(ev(`(()=>{ const e=dayItems(dayKeyOf()).slice(-1)[0]; return e && e.fid==='R:'+${JSON.stringify(rid)} && e.k>0 && alimGet(e.fid)!=null; })()`), 'lo añadido desde la receta no tiene id de receta, calorías o no se puede editar');
ev('while (MODALS.length) closeModal(); closeAllLayers();'); avanzar(600);
// «atrás» desde Recetas vuelve a Hoy (Android)
ev(`NSUB='recetas'; render();`); ok(ev(`typeof A.nsub==='function'`), 'falta A.nsub');
ev(`A.nsub('hoy')`); ok(ev('NSUB') === 'hoy', 'no vuelve a Hoy');
// memoria del día: la pestaña vuelve el mismo día y al día siguiente abre Hoy
ev(`A.nsub('despensa'); RD_TAB_INI=false; NSUB='hoy'; rdTabHoy();`); ok(ev('NSUB') === 'despensa', 'la pestaña del día no se recuerda');
ev(`rdS().tab.dia='2026-12-20'; rdTabHoy();`); ok(ev('NSUB') === 'hoy', 'al día siguiente debería abrir en Hoy');

// ---------- 3. Mi despensa ----------
ev(`A.nsub('despensa'); render();`); avanzar(300);
// 2.0 · Batería 5 (entrega 4, checklist 3, punto 16): emparejar recetas con la despensa es de Premium; en gratis, cuántas podría
// hacer con candado (ya no hay receta gratis de la despensa) y su despensa la sigue cambiando
ok(!/Ver mi receta de hoy/.test(ev('$("#view").textContent')), 'despensa gratis: no debería estar «Ver mi receta de hoy»');
ev(`['11282','11215','11529','11352','01077','01001','20044','05062','11124','01026'].forEach(i=>dsS().tengo[i]={t:1}); save(); DS_CALC.k=null; render();`); avanzar(400);
ok(/podrías hacer \d+ recetas? 🔒/.test(ev('$("#view").textContent')) && /data-a="openPremium"/.test(ev('$("#view").innerHTML')), 'despensa gratis: falta «podrías hacer N recetas» con candado');
ok(!/data-a="rdAbrir"/.test(ev('$("#view").innerHTML')), 'despensa gratis: no debería enseñar recetas');
ev(`dsS().tengo['16015']={t:1};`); ok(ev(`dsPuedeEditar()`) === true, 'despensa gratis: su despensa la sigue cambiando');
// Premium: los tres niveles y el resumen de Hoy coinciden (criterio 5)
ev(`window.isPremium=()=>true; dsS().gratis={}; DS_CALC.k=null; render();`); avanzar(400);
const niv = JSON.parse(ev(`(()=>{ const c=dsCalculo(); return JSON.stringify({u:dsUnicas(c,['solo','sustituto']), s:RD_COMIDAS.reduce((a,m)=>a+c.res[m].solo.length,0), t:RD_COMIDAS.reduce((a,m)=>a+c.res[m].sustituto.length,0), f:RD_COMIDAS.reduce((a,m)=>a+c.res[m].faltan.length,0), ms:c.ms}); })()`));
ok(niv.s > 0 && niv.f > 0, `despensa con 10 ingredientes: niveles vacíos ${JSON.stringify(niv)}`);
avanzar(300);
ok(ev(`(()=>{ const d=document.createElement('div'); d.innerHTML=rdResumenHoy(); return d.textContent; })()`).includes(`${niv.u} recetas con lo que tienes`), `el resumen de Hoy no coincide con la despensa (${niv.u})`);
// TCA: ni calorías ni macros en las pantallas nuevas
ev(`S.profile.salud=Object.assign(saludPerfil(),{tca:true}); RD_SEG.sig=null; DS_CALC.k=null; A.nsub('recetas'); render();`); avanzar(300);
const kcalRe = /\d\s?kcal|calorías|Calories|Calorias|proteína por ración/i;
ok(!kcalRe.test(ev('$("#view").textContent')), 'TCA: el recetario muestra calorías');
tocar('rdAbrir', ev('document.querySelector("#view [data-a=rdAbrir]").dataset.v')); await espera(30); avanzar(300);
ok(!kcalRe.test(ev('$("#layers").textContent')), 'TCA: la ficha muestra calorías o macros');
ev('closeAllLayers(); A.nsub("despensa"); render();'); avanzar(300);
ok(!kcalRe.test(ev('$("#view").textContent')), 'TCA: Mi despensa muestra calorías');
ev('A.nsub("hoy"); render();'); avanzar(300);
const hoyCard = ev(`(()=>{ const d=document.createElement('div'); d.innerHTML=rdResumenHoy(); return d.textContent; })()`);
ok(!kcalRe.test(hoyCard), 'TCA: el resumen de Hoy muestra calorías');
ok(ev('rdRacionAMedida(RD.rec.get("AR1"),"almuerzo",rdPerfil())') === null, 'TCA: hay ración a tu medida');
ev(`S.profile.salud.tca=false; RD_SEG.sig=null; DS_CALC.k=null;`);
// auditoría de los 3000 (Q733): el modo hábitos tampoco enseña calorías en Recetas, la ficha ni Mi despensa
ev(`nut().habitos=true; closeAllLayers(); NSEG='comida'; A.tab('nutricion'); A.nsub('recetas'); render();`); avanzar(200);
ok(!/\d\s?kcal/i.test(ev('$("#view").textContent')), 'modo hábitos: Recetas muestra calorías');
ev(`rdPasos(); openLayer('rdReceta',{id:'AR1',pg:0}); A.rdPg(3);`); avanzar(200);
ok(!/\d\s?kcal/i.test(ev(`($('#layers .layer:last-child')||{}).textContent||''`)), 'modo hábitos: la ficha muestra calorías');
ev(`closeAllLayers(); A.nsub('despensa'); render();`); avanzar(200);
ok(!/\d\s?kcal/i.test(ev('$("#view").textContent')), 'modo hábitos: Mi despensa muestra calorías');
ev(`nut().habitos=false; A.nsub('hoy'); render();`);

// ---------- 4. Datos de antes intactos ----------
ok(ev(`['09003','15038','15100','18375','09294','09434'].every(id=>ALIM[id])`), 'falta un alimento de la app');
ok(ev(`dNom({fid:'15038',n:'Mero'})`) === 'Mero cocido', 'un registro viejo de «Mero» no muestra el nombre nuevo');
ok(ev(`ALIM['09434'].k`) === 68, 'la pitahaya no tiene los valores corregidos');
ok(ev(`ALIM['11143'].fl.includes('Y') && ALIM['02046'].fl.includes('U') && ALIM['14096'].fl.includes('X')`), 'faltan los alérgenos nuevos (apio, mostaza, sulfitos)');
// una copia vieja sin despensa ni recetario se abre sin errores
ok(ev(`(()=>{ const s0=S.despensa, r0=S.recetario; delete S.despensa; delete S.recetario; try{ dsS(); rdS(); dsTengoSet(); rdPerfil(); return true; }catch(e){ return false; } finally{ S.despensa=s0; S.recetario=r0; } })()`), 'una copia vieja sin despensa da error');
// lo que no sale del teléfono: los gustos no van en la copia
ev(`rdGustoSet('AR1',1);`); ok(!ev('datosJSON()').includes('"AR1":1') && ev(`rdGustos().AR1`) === 1, '«me gustó» no debería ir en la copia de seguridad');

// ---------- 5. Rendimiento ----------
const ms = ev(`(()=>{ const T=new Set(dsBasicos().concat(['01123','11282','11215','11529'])); const P=rdPerfil(); rdCalcular(T,P,{}); const o=[]; for (let i=0;i<5;i++){ const t0=performance.now(); rdCalcular(T,Object.assign({},P,{_c:null}),{}); o.push(performance.now()-t0); } return Math.round(o.sort((a,b)=>a-b)[2]); })()`);
ok(ms < 60, `cálculo de recetas lento en el simulador: ${ms} ms`);
console.log(`Cálculo de recetas (mediana en el simulador): ${ms} ms · carga de datos ${ev('RD.ms')} ms`);

// ---------- 6. Sin internet ----------
{ process.env.PF_SIN_DATOS = '1'; const a2 = await abrirApp({ t0: T0 });
  a2.ev(`closeAllLayers(); S.settings.lang='es'; applyLang(); S.settings.onboarded=true; A.tab('nutricion'); NSEG='comida'; A.nsub('recetas');`); for (let i = 0; i < 10; i++) { await espera(20); a2.avanzar(200); }
  // los consejos de los libros también avisan sin datos, sin pedirlos una y otra vez
  a2.ev(`A.openConsejos();`); for (let i = 0; i < 6; i++) { await espera(20); a2.avanzar(200); }
  ok(/No se pudieron abrir los consejos/.test(a2.ev('$("#layers .layer:last-child").textContent')) && a2.ev('CS_ERR') === 1, `sin datos: los consejos no avisan o se piden de nuevo (${a2.ev('CS_ERR')})`);
  a2.ev(`closeAllLayers();`);
  delete process.env.PF_SIN_DATOS;
  ok(!a2.ev('!!RD') && /No se pudieron abrir las recetas|Preparando las recetas/.test(a2.ev('$("#view").textContent')), 'sin datos: no muestra el aviso');
  a2.ev(`A.nsub('hoy');`); a2.avanzar(300); ok(a2.ev('$("#view").textContent').length > 200, 'sin datos: Hoy no se pinta');
  ok(!a2.errores.length, 'sin datos: errores ' + a2.errores.slice(0, 3).join(' | ')); }

// ---------- 6b. El día que se mira en el diario (auditoría de los 3000, Q777) ----------
ev(`closeAllLayers(); NUT_DAY=null; NUT_DAY_DIA=null; A.dDay(-1);`);
const ayer = ev('dayKeyOf()'); ok(ayer !== ev('dayKey()'), 'A.dDay(-1) no cambia el día del diario');
ev(`window.isPremium=()=>true; rdPasos(); openLayer('rdReceta',{id:'AR1',pg:0}); A.rdDiario();`); avanzar(300);
ok(/Se añade al/.test(ev(`($('#modals')||{}).textContent||''`)), '«Añadir al diario» en otro día no dice a qué día va');
ev(`closeAllLayers(); MODALS.length=0; renderModals();`);
w.__T += 24 * 3600e3; avanzar(100);
ok(ev('dayKeyOf()') === ev('dayKey()'), 'al día siguiente el diario no vuelve a hoy');

// ---------- 7. Biblioteca: consejos de los libros fuente y dietas religiosas ----------
ev(`closeAllLayers(); A.openCiencia(); A.kbArea('alimentacion');`); avanzar(300);
ok(ev(`!!document.querySelector('#layers .layer:last-child [data-a="openConsejos"]')`), 'la biblioteca no enlaza los consejos de los libros');
ok(ev(`!!KB['alim.religiosas'] && /kosher/.test(KB_EN_T['alim.religiosas']||'')`), 'falta la regla de dietas religiosas o su inglés');
ev(`closeAllLayers(); A.openConsejos();`); for (let i = 0; i < 40 && !ev('!!CS'); i++) { await espera(20); avanzar(100); }
ok(ev('!!CS') && ev('CS.c.length') === 284 && ev('CS.c.filter(x=>x.nota).length') === 59, `consejos incompletos: ${ev('CS&&CS.c.length')}`);
ok(ev(`CS.c.every(x=>x.t.length===3&&x.t.every(t=>t&&t.length>8)&&(!x.nota||x.nota.every(t=>t&&t.length>8))&&CS.fuentes[x.f])`), 'un consejo sin traducir o sin fuente');
ok(ev(`CS.c.every(x=>CS_TIPOS.includes(x.tipo)&&x.paises.length)`), 'un consejo con un tipo desconocido o sin país');
const capa = () => ev('$("#layers .layer:last-child").textContent');
ok(/Matiz de PandarIA/.test(capa()) && /Fuente:/.test(capa()) && ev(`document.querySelectorAll('#cslista .card').length`) === 30, 'la lista de consejos no se pinta bien');
ev(`A.csMas();`); ok(ev(`document.querySelectorAll('#cslista .card').length`) === 70, '«Ver más consejos» no suma');
ev(`A.csTipo('higiene');`); avanzar(200); const nh = ev(`CS.c.filter(x=>x.tipo==='higiene').length`);
ok(ev(`document.querySelectorAll('#cslista .card').length`) === Math.min(30, nh), 'el filtro por tipo no funciona');
ev(`A.csTipo('all'); A.csPais('VE');`); avanzar(200); ok(new RegExp(`${ev(`CS.c.filter(x=>x.paises.includes('VE')).length`)} consejos`).test(capa()), 'el filtro por país no funciona');
ev(`A.csPais('all'); const el=document.querySelector('#layers .layer:last-child input[data-in="csQ"]'); el.value='quinoa'; IN.csQ(el);`); await espera(200); avanzar(200);
ok(ev(`document.querySelectorAll('#cslista .card').length`) >= 1 && /quinoa/i.test(ev('$("#cslista").textContent')), 'la búsqueda de consejos no encuentra «quinoa»');
for (const [l, rx] of [['en', /PandarIA’s note/], ['pt', /Observação do PandarIA/]]) {
  ev(`closeAllLayers(); S.settings.lang='${l}'; applyLang&&applyLang(); A.openConsejos();`); avanzar(300);
  const t = capa(); ok(rx.test(t) && t.includes(ev(`CS.c[0].t[${l === 'en' ? 1 : 2}]`)), `los consejos no salen en ${l}`);
}
ev(`closeAllLayers(); S.settings.lang='es'; applyLang&&applyLang();`);
// la pestaña Recetas también lleva a los consejos
ev(`A.tab('nutricion'); NSEG='comida'; RDV.q=''; A.nsub('recetas');`); avanzar(300);
ok(ev(`!!document.querySelector('#view [data-a="openConsejos"]')`), 'Recetas no enlaza los consejos de cocina');

// ---------- 8. Punto 26: los ingredientes que se cuentan dicen cuántos ----------
ev(`closeAllLayers(); S.settings.lang='es'; applyLang&&applyLang();`);
{ const c = JSON.parse(ev(`JSON.stringify({h:rdCuenta(RD.ing.get('01123'),100), a:rdCuenta(RD.ing.get('11215'),6), ce:rdCuenta(RD.ing.get('11282'),110), ce2:rdCuenta(RD.ing.get('11282'),200), l:rdCuenta(RD.ing.get('02004'),1), tt:rdCuenta(RD.ing.get('11531'),150), sal:rdCuenta(RD.ing.get('02047'),4), poco:rdCuenta(RD.ing.get('11282'),20)})`));
  ok(c.h === '2 unidades' && c.a === '2 dientes' && c.ce === '1 mediana' && c.ce2 === '≈ 2 medianas' && c.l === '≈ 1½ hojas', 'cuántos: ' + JSON.stringify(c));
  ok(c.tt === '' && c.sal === '' && c.poco === '', 'cuenta lo que no se cuenta (tomate triturado, sal, 20 g de cebolla): ' + JSON.stringify(c));
  const n = ev(`[...RD.ing.values()].filter(x=>x.cont).length`); ok(n >= 100 && n <= 160, 'ingredientes contables: ' + n);
  const raros = ev(`JSON.stringify([...RD.ing.values()].filter(x=>x.cont&&(!(x.cont.w>0)||x.cont.t.some(t=>!t||/\\d|\\(/.test(t)))).map(x=>x.id))`); ok(raros === '[]', 'medidas contables mal leídas: ' + raros);
  const huevo = ev(`[...RD.rec.values()].find(r=>r.ing.some(([ref,g])=>ref==='01123'&&g===100)).id`);
  ev(`rdPasos(); openLayer('rdReceta',{id:'${huevo}',pg:0}); A.rdPg(1);`); avanzar(200);
  ok(/2 unidades/.test(ev(`[...document.querySelectorAll('.rdcant')].map(e=>e.textContent).join(' | ')`)), 'la ficha no dice «2 unidades» de huevo: ' + ev(`[...document.querySelectorAll('.rdcant')].map(e=>e.textContent).join(' | ')`).slice(0, 200));
  for (const [l, h, a] of [['en', '2 units', '2 cloves'], ['pt', '2 unidades', '2 dentes']]) { ev(`S.settings.lang='${l}'; applyLang&&applyLang();`); const r = ev(`rdCuenta(RD.ing.get('01123'),100)+'|'+rdCuenta(RD.ing.get('11215'),6)`); ok(r === h + '|' + a, `cuántos en ${l}: ` + r); }
  ev(`closeAllLayers(); S.settings.lang='es'; applyLang&&applyLang();`); }

// auditoría de los 3000 (Q252, Q272): «Saltar» o la X de unos intervalos que ya terminaron no rompen nada
{ const n0 = errores.length; ev(`INT=null; A.intSkip(); A.intStop();`); avanzar(300); ok(errores.length === n0, 'intervalos terminados: «Saltar» o «Terminar» dan error'); ev(`closeAllLayers(); MODALS.length=0; renderModals();`); }

ok(!errores.length, 'errores de la app: ' + errores.slice(0, 5).join(' | '));
if (MAL.length) { MAL.forEach(m => console.log('MAL ' + m)); process.exit(1); }
console.log('✓ Todo correcto'); process.exit(0);
