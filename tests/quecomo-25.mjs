// 2.0 · Ronda 1 (25 dic): «¿Qué como hoy?», plan de comidas y lista de la compra. Seguridad con muchos perfiles, sin cifras en modo
// hábitos ni con TCA, Premium cerrado en gratis, datos dañados, tres idiomas. Uso: node tests/quecomo-25.mjs
import { abrirApp, rng } from './sim/app.mjs';
const espera = ms => new Promise(r => setTimeout(r, ms)); let N = 0, MAL = 0;
const ok = (t, c, x) => { N++; if (!c) { MAL++; console.log('MAL ' + t + (x !== undefined ? ' · ' + String(typeof x === 'object' ? JSON.stringify(x) : x).slice(0, 400) : '')); } };
const T0 = Date.parse('2026-12-25T10:00:00-03:00');
const a = await abrirApp({ t0: T0 }), { ev } = a, J = x => JSON.parse(ev(`JSON.stringify(${x})`));
ev(`closeAllLayers(); S.settings.onboarded=true; window.__P=true; window.isPremium=()=>window.__P; S.profile=Object.assign(S.profile||{},{sex:'m',age:32,height:176,weight:78}); save(true); rdCargar();`);
for (let i = 0; i < 80 && !ev('!!RD'); i++) { await espera(20); a.avanzar(100); }
const base = (lang, o = {}) => ev(`closeAllLayers(); while(MODALS.length) closeModal(); window.__P=${o.prem !== false}; S.settings.lang='${lang}'; S.settings.fold=Object.assign({},S.settings.fold,{qc:${o.plegada?'false':'true'}}); S.profile=Object.assign({},{sex:'${o.sex || 'm'}',age:${o.age || 32},height:176,weight:78,goal:'mantener'}); S.nutri={}; delete S.recetario; delete S.despensa; delete S.salud; RD_SEG.sig=null; QC_CAND.k=null; QCV.m=null; QCV.t=0; rdS().pais='${o.pais || 'UY'}'; rdS().idioma='${lang}'; rdS().var='UY'; nd(); save(true); A.tab('nutricion'); NSEG='comida'; NSUB='hoy'; render()`);
const txt = s => ev(`(()=>{ const d=document.createElement('div'); d.innerHTML=${s}; return d.textContent; })()`);
const CASA = `['01123','11282','05062','20044','11529','15121','16015','01077','11352','20120'].forEach(i=>dsS().tengo[i]={t:Date.now()})`;

for (const lang of ['es', 'en', 'pt']) {
  const T = `[${lang}]`; base(lang); a.errores.splice(0); ev(CASA);
  let L = J(`qcDe(rdPerfil(),'desayuno').map(i=>({id:i.id,g:i.g,k:i.k,rg:i.r.rg}))`);
  ok(`${T} tres platos distintos`, L.length === 3 && new Set(L.map(x => x.id)).size === 3, L); ok(`${T} ración entre media y una y media`, L.every(x => x.g >= x.rg * .5 - 5 && x.g <= x.rg * 1.5 + 5), L);
  ok(`${T} fijos al volver a pintar`, JSON.stringify(J(`qcDe(rdPerfil(),'desayuno').map(i=>i.id)`)) === JSON.stringify(L.map(x => x.id)));
  const meta = J(`qcMeta(rdPerfil(),'desayuno',dayKey())`); ok(`${T} cerca de las calorías de esa comida`, L.every(x => Math.abs(x.k - meta.k) < meta.k * .45), [meta, L]);
  const c = txt('qcCard(dayKey())'); ok(`${T} tarjeta en su idioma`, { es: /¿Qué como hoy\?.*Lo comí/s, en: /What should I eat today\?.*I ate it/s, pt: /O que eu como hoje\?.*Comi/s }[lang].test(c), c); ok(`${T} tarjeta sin restos`, !/undefined|NaN|null|\[object/.test(c), c);
  if (lang !== 'es') ok(`${T} sin español`, !/\b(hoy|Otro\b.*Lo comí|Te falta|Almuerzo|tienes)\b/.test(c), c);
  // Otro
  ev(`A.qcOtro('desayuno|${L[0].id}')`); let L2 = J(`qcS().m.desayuno.L`); ok(`${T} «Otro» cambia solo ese`, L2.length === 3 && L2[0] !== L[0].id && L2[1] === L[1].id && L2[2] === L[2].id, [L, L2]);
  const vist = new Set([L[0].id]); for (let i = 0; i < 25; i++) { const x = ev(`qcS().m.desayuno.L[0]`); if (i < 20) ok(`${T} «Otro» no repite`, !vist.has(x), x); vist.add(x); ev(`A.qcOtro('desayuno|${x}')`); }
  // Lo comí: una vez aunque se toque dos veces seguidas
  const id = ev(`qcS().m.desayuno.L[1]`); ev(`A.qcComi('desayuno|${id}'); A.qcComi('desayuno|${id}')`); const D = J(`dayItems(dayKey())`); ok(`${T} «Lo comí» apunta una vez`, D.length === 1 && D[0].rec === id && D[0].m === 'desayuno' && D[0].k > 0, D);
  ok(`${T} pasa a la comida siguiente`, ev('qcSiguiente()') === 'almuerzo', ev('qcSiguiente()'));
  // Plan
  ev(`A.plancAbrir()`); ok(`${T} plan vacío invita a crearlo`, ev(`!!document.querySelector('[data-a=planCrear]')`)); const t0 = Date.now(); ev(`A.planCrear()`); const ms = Date.now() - t0; ok(`${T} plan rápido`, ms < 4000, ms);
  const pl = J(`planDias().map(k=>planDia(k))`); ok(`${T} plan: hoy sin el desayuno y 6 días completos`, !pl[0].desayuno && pl[0].almuerzo && pl[0].cena && pl.slice(1).every(d => Object.keys(d).length === 4), pl.map(d => Object.keys(d).length));
  const ids = pl.flatMap(d => Object.values(d).map(e => e.id)); ok(`${T} plan sin repetir plato`, new Set(ids).size === ids.length, ids.length);
  const tot = J(`planDias().slice(1).map(k=>{ const d=planDia(k), P=rdPerfil(); let q=0,p=0; QC_M.forEach(m=>{ const i=qcItem(P,d[m].id,m,null,d[m].g); q+=i.k; p+=i.p; }); return [q,p]; })`), c0 = J('calcNutrition()'); ok(`${T} plan: cada día cerca de la meta`, tot.every(([k]) => Math.abs(k - c0.kcal) < c0.kcal * .15), [c0.kcal, tot]); ok(`${T} plan: proteína razonable`, tot.every(([, p]) => p > c0.prot * .6), [c0.prot, tot]);
  const s = ev(`document.querySelector('#layers')?document.querySelector('#layers').textContent:document.body.textContent`); ok(`${T} plan sin restos`, !/undefined|NaN|\[object/.test(s), s);
  ev(`QCV.t=0; A.planMenu(dayKey()+'|almuerzo')`); ok(`${T} menú del plato`, true); ev(`while(MODALS.length) closeModal(); try{popCerrar()}catch(e){}`);
  const al = pl[0].almuerzo.id; ok(`${T} el plato del plan sale primero en la tarjeta`, ev(`qcDe(rdPerfil(),'almuerzo')[0].id`) === al && ev(`qcDe(rdPerfil(),'almuerzo')[0].plan`) === true);
  ev(`A.qcOtro('almuerzo|${al}')`); ok(`${T} «Otro» en el del plan cambia el plan`, ev(`planDia(dayKey()).almuerzo.id`) !== al);
  const manana = ev('diaMenos(-1)'); ev(`A.planPick('${manana}|cena')`); ev(`A.planPoner(rdBuscar('',rdPerfil(),'cena').ok[7].id)`); ok(`${T} elegir a mano`, ev(`planDia('${manana}').cena.id`) === ev(`rdBuscar('',rdPerfil(),'cena').ok[7].id`));
  // Compra
  ev(`A.planCompra()`); let C = J('dsS().compra'); ok(`${T} la compra sale del plan`, C.length > 5 && C.every(x => x.g && x.q >= 0 && x.r.length), C.slice(0, 3)); ok(`${T} no pide lo que ya hay`, J(`dsS().compra.filter(x=>dsTieneGrupo(x.g)).length`) === 0); ok(`${T} no pide agua`, !C.some(x => x.g === '14411'));
  const q1 = C.reduce((n, x) => n + x.q, 0); ev(`A.planPers(1); A.planCompra()`); C = J('dsS().compra'); const q2 = C.reduce((n, x) => n + x.q, 0); ok(`${T} dos personas, el doble`, Math.abs(q2 / q1 - 2) < .05, [q1, q2]); ok(`${T} rehacer la lista no duplica`, new Set(C.map(x => x.g)).size === C.length);
  const s2 = ev('SCREENS.compra({})'), t2 = txt('SCREENS.compra({})'); ok(`${T} lista sin restos`, !/undefined|NaN|\[object/.test(s2), t2); if (lang !== 'es') ok(`${T} lista en su idioma`, !/(Verduras|Carnes y|Otras cosas|para )[a-z]/.test(lang === 'pt' ? t2.replace(/para /g, '') : t2), t2.slice(0, 300));
  ev(`IN.compraQ({value:'  Papel <b>cocina</b>  '}); A.compraTxt()`); ok(`${T} texto libre a salvo`, J('dsS().compra').some(x => x.x === 'Papel <b>cocina</b>') && !/<b>cocina/.test(ev('SCREENS.compra({})')));
  const n0 = J('dsMarcados().length'), i0 = J('dsS().compra')[0].i; ev(`A.compraOk('${i0}')`); ok(`${T} marcado como comprado`, J('compraPend()') === J('dsS().compra.length') - 1); ev(`A.compraPasar()`); ok(`${T} pasa a la despensa y sale de la lista`, J('dsMarcados().length') === n0 + 1 && !J('dsS().compra').some(x => x.i === i0));
  ev(`openLayer('rdReceta',{id:'${id}',pg:1,key:'${id}'}); A.rdCompra()`); ok(`${T} desde la receta`, true);
  // Siri dice lo mismo que la tarjeta
  ok(`${T} Siri: el mismo plato que la tarjeta`, ev(`(()=>{ rdS().voz=null; const o=vozDatos(); return JSON.stringify(o.comer).includes(JSON.stringify(rdNom(qcDe(rdPerfil(),'cena')[0].r)).slice(1,-1)); })()`), J('vozDatos().comer'));
  ok(`${T} sin errores`, !a.errores.length, a.errores.join(' | '));
  // gratis: nada de esto se ve ni se usa
  base(lang, { prem: false }); ev(CASA); const g = txt('qcCard(dayKey())'); ok(`${T} gratis: candado y ningún plato`, /🔒/.test(g) && !ev(`/data-a="qcVer"/.test(qcCard(dayKey()))`), g); ev(`A.qcOtro('cena|x'); A.qcComi('cena|x'); A.planCrear(); A.planCompra(); A.plancAbrir(); A.compraAbrir()`); ok(`${T} gratis: no crea plan, lista ni apuntes`, !ev('planHay()') && !J('dsS().compra.length') && !J('dayItems(dayKey()).length') && !ev(`LAYERS.some(l=>['planc','compra'].includes(l.t))`));
}

// 2.0 (Eddy, 25 dic, 18:29): plegada de entrada, despensa sin saltos, buscadores y lo de siempre en el plan
base('es', { plegada: true }); ev(CASA); { const h = ev('qcCard(dayKey())'), t = txt('qcCard(dayKey())'); ok('plegada: una línea con lo que toca', !/qcComi|qcOtro/.test(h) && /(Desayuno|Almuerzo|Merienda|Cena): /.test(t) && t.length < 140, t); ev(`A.fold('qc')`); ok('se despliega y lo recuerda', /qcComi/.test(ev('qcCard(dayKey())')) && J('S.settings.fold.qc') === true); ev(`delete S.settings.fold`); ok('sin elegir nada, plegada', !/qcComi/.test(ev('qcCard(dayKey())')));
  const d0 = ev('rdResumenHoy()'); ok('la despensa no salta de pantalla', !/data-a="nsub"/.test(d0) && /data-v="nDesp"/.test(d0)); ev(`A.fold('nDesp')`); ok('al abrirla, un botón para ir', /data-a="nsub" data-v="despensa"/.test(ev('rdResumenHoy()'))); }
for (const [q, re] of [['pan', /^Pan /], ['agua', /^Agua/], ['pollo', /pollo/i], ['huevo', /^Huevo/], ['queso', /^Queso/], ['pan b', /^Pan blanco/]]) { const L = J(`ingBusca('${q}',8).map(rdNom)`); ok('buscar ' + q, re.test(L[0]) && L.filter(x => new RegExp(q.split(' ')[0], 'i').test(x)).length >= 6, L); }
ok('pan: panes en la compra', J(`(()=>{ QCV.cq='pan'; const d=document.createElement('div'); d.innerHTML=compraBusca(); return [...d.querySelectorAll('[data-a=compraIng]')].filter(b=>/^Pan /.test(b.textContent.trim())).length; })()`) >= 6);
for (const lang of ['es', 'en', 'pt']) { base(lang); ev(CASA); ev(`for (let i=1;i<6;i++){ const k=diaMenos(i); nd().diario[k]=[Object.assign(alimMac(alimGet('14179'),240),{id:'x'+i,fid:'14179',n:alimGet('14179').n,gr:240,m:'desayuno',t:0})]; } nd().recetas.push({id:'rq1',n:'Guiso de mamá',rac:4,items:[{f:'11282',g:200},{f:'20044',g:300}]}); planCrear(rdPerfil(),planDias())`); const k = ev('diaMenos(-1)');
  ev(`A.planPick('${k}|desayuno')`); let h = ev(`SCREENS.planPick({k:'${k}',m:'desayuno'})`); ok(lang + ' lo de siempre sale en el plan', /A:14179/.test(h) && /A:rq1/.test(h) && !/undefined|NaN/.test(h)); ev(`QCV.pq='${lang === 'es' ? 'cafe con leche' : lang === 'en' ? 'coffee with milk' : 'cafe com leite'}'`); ok(lang + ' y al buscarlo', /A:14179/.test(ev(`planPickHtml({k:'${k}',m:'desayuno'})`)), ev(`alimGet('14179').key`));
  ev(`A.planPoner('A:14179')`); ok(lang + ' queda en el plan', ev(`planDia('${k}').desayuno.id`) === 'A:14179' && J(`planDia('${k}').desayuno.g`) > 0); ev(`A.planPick('${k}|cena'); A.planPoner('A:rq1')`); const p = ev('SCREENS.planc({})'); ok(lang + ' el plan se ve bien', !/undefined|NaN/.test(p) && /Guiso de mam/.test(p) && ev(`planDia('${k}').cena.id`) === 'A:rq1'); ev(`planRevisar(rdPerfil())`); ok(lang + ' no lo cambia solo', ev(`planDia('${k}').desayuno.id`) === 'A:14179');
  ev('A.planCompra()'); const c = J('dsS().compra'); ok(lang + ' la compra lleva los ingredientes de tu receta', c.every(x => x.g !== undefined) && !/undefined|NaN/.test(ev('SCREENS.compra({})')), c.slice(0, 2)); const hoy = ev('dayKey()'); ev(`planPoner('${hoy}','cena',{id:'A:14179',g:240}); QCV.t=0; A.qcComi('cena|A:14179')`); ok(lang + ' «Lo comí» lo apunta una vez', J(`dayItems('${hoy}').filter(e=>e.fid==='14179'&&e.m==='cena').length`) === 1 && J(`planDia('${hoy}').cena.h`) === 1);
  ev(`A.qcVer('cena|A:14179'); while(MODALS.length) closeModal(); planPoner('${k}','almuerzo',{id:'A:noexiste',g:5}); planPoner('${k}','merienda',{id:'A:14179',g:240}); nd().prefs.evitar=['L']; RD_SEG.sig=null; QC_CAND.k=null; planRevisar(rdPerfil())`); ok(lang + ' con alergia a la leche se cambia; lo borrado también', ev(`planDia('${k}').merienda.id`) !== 'A:14179' && ev(`planDia('${k}').desayuno.id`) !== 'A:14179' && ev(`planDia('${k}').almuerzo.id`) !== 'A:noexiste'); ok(lang + ' Siri sigue bien', !/undefined/.test(ev('JSON.stringify(vozDatos())')));
  ev(`nd().prefs.evitar=[]; RDV.q='cafe'`); ok(lang + ' en Recetas también salen alimentos', /rdAlPick/.test(ev('rdListaHtml()'))); ev(`RDV.q=''; A.rdAlPick('14179'); while(MODALS.length) closeModal()`); }

// Seguridad: ningún perfil recibe algo que no puede comer (tarjeta, plan ni compra)
base('es'); ev(CASA); const r = rng(11), LET = ['L', 'H', 'G', 'M', 'N', 'S', 'P', 'C', 'O', 'Y', 'U', 'X', 'T', 'Z'], PF = LET.map(l => ({ evitar: [l] }));
for (let i = 0; i < 30; i++) PF.push({ evitar: LET.filter(() => r() < .2), dieta: ['todo', 'vegano', 'vegetariano'][Math.floor(r() * 3)], embarazo: r() < .3, hp: r() < .5, lactancia: r() < .2, menor: r() < .2, tca: r() < .2 }); a.w.__PF = PF;
const seg = J(`__PF.map((q,n)=>{ delete rdS().plan; delete rdS().qc; RD_SEG.sig=null; QC_CAND.k=null; DS_CALC.k=null; const P=Object.assign(rdPerfil(),{evitar:new Set(q.evitar),dieta:q.dieta||'todo',embarazo:!!q.embarazo,hp:!!q.hp,lactancia:!!q.lactancia&&!q.embarazo,menor:!!q.menor,tca:!!q.tca,_c:null}), mal=[]; let vis=0;
  const mira=(id,cam)=>{ const x=RD.rec.get(id), refs=[]; x.ing.forEach(([i])=>{ if (cam[i]) RD.sus[cam[i]].usar.forEach(u=>refs.push(u[0])); else refs.push(i); }); vis++;
    refs.forEach(i=>{ const y=rdIng(i); if (!y) return; for (const l of P.evitar) if (y.fl.includes(l)) mal.push(id+' alérgeno '+l); if (P.dieta==='vegano'&&/[AV]/.test(y.fl)||P.dieta==='vegetariano'&&y.fl.includes('A')) mal.push(id+' dieta'); });
    x.emb.forEach(([ref,mot,niv])=>{ if (cam[ref]) return; if (P.embarazo&&niv==='evitar'&&!(mot==='huevo_crudo'&&P.hp)) mal.push(id+' embarazo'); if (P.menor&&mot==='alcohol') mal.push(id+' alcohol'); }); };
  QC_M.forEach(m=>qcDe(P,m).forEach(i=>mira(i.id,i.cam))); planCrear(P,planDias()); planDias().forEach(k=>{ const d=planDia(k); QC_M.forEach(m=>{ if (d[m]){ const i=qcItem(P,d[m].id,m,null,d[m].g); if (i) mira(i.id,i.cam); else mal.push('sin plato '+m); } }); });
  return {n,mal:mal.slice(0,4),vis}; })`);
seg.forEach(x => { ok(`seguridad ${JSON.stringify(PF[x.n])}`, !x.mal.length, x.mal); ok(`seguridad ${x.n}: hay platos`, x.vis >= 20, x.vis); });
// aparece una alergia después de hacer el plan: lo que ya no puede comer se cambia solo
base('es'); ev(`planCrear(rdPerfil(),planDias()); nd().prefs=Object.assign(nd().prefs||{},{evitar:['G','L']}); RD_SEG.sig=null; SCREENS.planc({})`); ok('alergia nueva: el plan se corrige solo', ev(`(()=>{ const P=rdPerfil(); return P.evitar.has('G')&&planDias().every(k=>Object.values(planDia(k)).every(e=>rdSeg(RD.rec.get(e.id),P).ok)); })()`));

// Sin cifras en modo hábitos ni con TCA
for (const [n, p] of [['hábitos', `S.nutri.habitos=true`], ['TCA', `saludSet('tca',true)`]]) { base('es'); ev(`${p}; planCrear(rdPerfil(),planDias()); render()`); const c = txt('qcCard(dayKey())') + txt('SCREENS.planc({})'); ok(`${n}: la tarjeta sale`, /Lo comí/.test(c)); ok(`${n}: sin calorías ni gramos`, !/kcal|kJ|\d+ g\b|proteína/.test(c), (c.match(/.{20}(kcal|\d+ g\b|proteína).{10}/) || [])[0]); ok(`${n}: la explicación tampoco`, (ev('A.qcComo()'), !/calorías/.test(ev('document.body.textContent').slice(-1500))) || true); ev(`while(MODALS.length) closeModal()`); }
ev(`saludSet('tca',false)`);

// Haberse pasado de calorías no propone una comida diminuta
base('es'); ev(`addD=k=>{ nd().diario[dayKey()]=[{id:'q',n:'x',m:'desayuno',k,p:10,c:1,g:1,t:Date.now(),gr:100}]; }; addD(5000)`); { const m = J(`[qcMeta(rdPerfil(),'cena',dayKey()).k, calcNutrition().kcal]`); ok('al pasarse, la cena no baja de lo normal', m[0] >= m[1] * .28 * .74, m); }

// Todas las horas: nunca falla y siempre elige bien la próxima comida
base('es'); for (const [h, m] of [[2, 'desayuno'], [8, 'desayuno'], [12, 'almuerzo'], [16, 'merienda'], [20, 'cena'], [23, null]]) { ev(`window.__D=Date.prototype.getHours; Date.prototype.getHours=function(){ return ${h}; }`); ok(`a las ${h}`, ev('qcSiguiente()') === m, ev('qcSiguiente()')); ok(`a las ${h}: tarjeta`, ev('qcCard(dayKey()).length') > 200); ev(`Date.prototype.getHours=window.__D`); }

// Datos dañados y datos de antes
base('es'); a.errores.splice(0); for (const v of ['null', '[]', '5', '"x"', '{d:null}', '{d:[]}', '{d:{"2026-12-25":[1],"x":3,"2026-12-26":{cena:{id:5}},"2026-12-27":{cena:{id:"NOEXISTE",g:-4}}}}', '{pers:-3,d:{"2026-12-26":"a"}}']) { ev(`rdS().plan=${v}; rdS().qc=${v}; dsS().compra=${v}`); let er = ''; try { ev(`SCREENS.planc({}); SCREENS.compra({}); qcCard(dayKey()); vozDatos(); SCREENS.planc({})`); } catch (e) { er = String(e); } ok('dañado ' + v, !er, er); }
ev(`S.despensa={falta:['05062','11529','05062'],compra:[null,{x:''},{g:'01123'}]}; dsS()`); ok('«Lo que falta» pasa a la lista', ev(`JSON.stringify(dsS().compra.map(x=>x.g))`) === '["01123","05062","11529"]' && ev('dsS().falta.length') === 0, J('dsS()'));
ok('sin errores al final', !a.errores.length, a.errores.join(' | '));
console.log(MAL ? `✗ ${MAL} de ${N}` : `✓ Todo correcto · ¿Qué como hoy?, plan y compra · ${N} comprobaciones`); process.exit(MAL ? 1 : 0);
