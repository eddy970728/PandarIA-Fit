// 1.12 · Recorrido de idiomas: abre todas las pestañas y pantallas en es/en/pt con un usuario de prueba (plan de PandarIA,
// 6 entrenos y pesajes) y falla si una pantalla da error o si en inglés o portugués queda un texto en español.
// Uso: node tests/idiomas-recorrido.mjs
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const W = new URL('../www/', import.meta.url).pathname;
const html = fs.readFileSync(process.argv[2] || W + 'index.html', 'utf8');
const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 220)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
  w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}});
  w.requestAnimationFrame = () => 0; w.speechSynthesis = {speak(){}, cancel(){}, getVoices: () => []};
  // 2.0 (Batería 4): los datos de alimentación se piden con fetch (jsdom no lo trae): se sirven desde www/datos
  w.fetch = u => { const m = String(u).match(/datos\/([\w.-]+)$/); if (!m || !fs.existsSync(W + 'datos/' + m[1])) return Promise.reject(new TypeError('Failed to fetch'));
    const txt = fs.readFileSync(W + 'datos/' + m[1], 'utf8'); return Promise.resolve({ ok: true, status: 200, text: async () => txt, json: async () => JSON.parse(txt) }); }; }});
const w = dom.window; await espera(500);
w.eval(`window.isPremium=()=>true; window.confetti=()=>{}; window.sfx=()=>{};
S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'Eddy',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]});
S.measures.push({id:'m0',date:Date.now()-30*DAY,peso:81},{id:'m1',date:Date.now()-2*DAY,peso:80});
const prog=generateProgram({goal:'musculo',days:3,minutes:60,level:LEVELS[1]||1,priorities:[],equip:S.settings.equip});
prog.forEach(d=>S.routines.push(newRoutine({name:d.name,items:d.items,pandaria:true,goal:'musculo',source:'pandaria'})));
S.plan={days:[1,3,5],order:S.routines.map(r=>r.id)};
for(let k=0;k<6;k++){ const r=S.routines[k%S.routines.length]; const end=Date.now()-(1+k*2)*DAY;
  const items=r.items.map(it=>{const ex=getEx(it.exId); return {exId:it.exId,note:'',sets:it.sets.filter(s=>s.t!=='c').map(s=>ex.mode==='t'?{t:'n',time:30,done:true}:{t:'n',kg:ex.mode==='p'?40+k:null,reps:10,done:true,rir:2})};});
  const s={id:'s'+k,routineId:r.id,routineName:r.name,start:end-3600000,end,intensity:7,checkin:null,items}; s.vol=sessionVolume(s); s.prs=[]; S.sessions.push(s); }
save&&save(); render(); rdCargar();`);
await espera(300);
for (let i = 0; i < 50 && !w.eval('!!RD'); i++) await espera(50);
if (!w.eval('!!RD')) { console.log('✗ no cargaron los datos de alimentación'); process.exit(1); }
const NULOS = {en: new Map(), pt: new Map()}; let SITIO = '';
w.__nulo = (l, t) => { const x = String(t).replace(/\s+/g, ' ').trim(); if (x.length > 3 && /[a-záéíóú]/i.test(x) && !NULOS[l].has(x)) NULOS[l].set(x, SITIO); };
w.eval(`for (const l of ['en','pt']){ const T=TR[l], f=T.tr; T.tr=t=>{ const r=f(t); if(r==null) window.__nulo(l,t); return r; }; }`);
const sesId = w.eval('S.sessions[0].id'), rId = w.eval('S.routines[0].id');
const ES_EN = /[ñ¿¡]|(?<![A-Za-zÀ-ÿ-])(de|del|el|los|las|tu|tus|con|para|una|que|por|más|sin|hoy|semana|días|también|aquí|cómo|qué|entreno|entrenos|ejercicio|ejercicios|comida|agua|ajustes|añadir|quitar|foto)(?![A-Za-zÀ-ÿ-])/i;
const ES_PT = /[ñ¿¡]|(?<![A-Za-zÀ-ÿ-])(del|los|hoy|aquí|también|ahora|qué|cómo|entreno|entrenos|ejercicio|ejercicios|pesas|añadir|quitar|tus|mañana|pierna|piernas|espalda|hombro|hombros)(?![A-Za-zÀ-ÿ-])/i;
// 2.0: lo marcado translate="no" son datos con su nombre propio (recetas como «chili con carne», ingredientes de otro país): la app no los traduce
const textos = root => { const out = []; const it = w.document.createTreeWalker(root, 4); let n; while ((n = it.nextNode())){ if (n.parentNode && n.parentNode.closest && n.parentNode.closest('[data-cita],[translate="no"]')) continue; const t = n.nodeValue.replace(/\s+/g, ' ').trim(); if (t.length > 2 && !/^[\d\s.,:%+\-–—/·×()kgcmlbs]+$/i.test(t)) out.push(t); } return out; };
const PANT = {exercise: {id: 'sentadilla'}, routine: {id: rId}, session: {id: sesId}, summary: {id: sesId}, workout: null, editor: {id: rId}};
const hall = {en: new Map(), pt: new Map()}, fallos = [];
for (const lang of ['es', 'en', 'pt']){
  w.eval(`A.setLang('${lang}')`); await espera(30);
  const sitios = [];
  for (const t of w.eval(`JSON.stringify([...document.querySelectorAll('#nav [data-a="tab"]')].map(b=>b.dataset.v))`) ? JSON.parse(w.eval(`JSON.stringify([...document.querySelectorAll('#nav [data-a="tab"]')].map(b=>b.dataset.v))`)) : []) sitios.push(['tab', t]);
  for (const s of JSON.parse(w.eval('JSON.stringify(Object.keys(SCREENS))'))) sitios.push(['scr', s]);
  for (const [tipo, k] of sitios){
    if (PANT[k] === null) continue;
    const n0 = errs.length; SITIO = `${tipo}:${k}`;
    try{
      w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers();`);
      if (tipo === 'tab') w.eval(`A.tab(${JSON.stringify(k)})`); else w.eval(`openLayer(${JSON.stringify(k)}, ${JSON.stringify(PANT[k] || {})})`);
    }catch(e){ errs.push(e.message); }
    await espera(5);
    if (errs.length > n0) fallos.push(`${lang} ${tipo}:${k} → ${errs.slice(n0).join(' | ').slice(0, 200)}`);
    if (lang === 'es') continue;
    const root = tipo === 'tab' ? w.document.querySelector('#view') : w.document.querySelector('#layers .layer:last-child');
    if (!root) continue;
    for (const t of textos(root)) if ((lang === 'en' ? ES_EN : ES_PT).test(t)){ const m = hall[lang]; if (!m.has(t)) m.set(t, `${tipo}:${k}`); }
  }
  // 2.0 (Batería 4, Eddy 21 dic): pantallas y ventanitas nuevas que el recorrido no abría solo (Temporada 1 y guía página a página,
  // avisos y selector de icono, mascotas, «¿Por qué esta cantidad?» de los 4 anillos, impacto suave, Historial › Día a día)
  const EXTRA = [];
  const nT1 = w.eval('t1Items().length+2'), nG = w.eval('APPGUIA.length');
  for (let i = 0; i < nT1; i++) EXTRA.push([`t1:${i}`, `openLayer('temporada1',{i:${i}})`, 'layer']);
  for (let i = 0; i < nG; i++) EXTRA.push([`guia:${i}`, `openLayer('appguia',{i:${i}})`, 'layer']);
  EXTRA.push(['icono-idioma', `window.PF_icono=window.PF_icono||(()=>{}); S.settings.iconoSel={c:'basico',l:'zz'}; iconoIdiomaPreguntar()`, 'modal']);
  EXTRA.push(['icono-aviso', `A.iconoAvisoAndroid('basico')`, 'modal']);
  EXTRA.push(['prem-solo', `A.premSolo(tx('Este icono es exclusivo de Premium.','This icon is exclusive to Premium.',{pt:'Este ícone é exclusivo do Premium.'}))`, 'modal']);
  EXTRA.push(['mascotas', `A.mascotas()`, 'modal']);
  EXTRA.push(['masc-prem', `A.mascPrem((MASC.find(m=>m.t==='p')||MASC[2]).id)`, 'modal']);
  for (const k of ['k','p','c','g']) EXTRA.push([`anillo:${k}`, `A.macroInfo('${k}')`, 'modal']);
  EXTRA.push(['dia-a-dia', `A.tab('historial'); HSEG='dias'; render()`, 'view']);
  EXTRA.push(['dia-por-horas', `A.tab('nutricion'); render(); document.body.dataset.x=nutDiaHoras(dayKey())`, 'none']);
  // 2.0 (Batería 4): recetario y Mi despensa, con el país de las recetas en el idioma de la prueba (Uruguay, EE. UU. y Brasil)
  const PAIS = {es: 'UY', en: 'US', pt: 'BR'}[lang];
  const pre = `S.recetario={fav:[],gratis:{}}; S.despensa={tengo:{'01123':{t:1},'11282':{t:1,vp:true},'11215':{t:1,f:'2026-01-01'},'05062':{t:1},'20044':{t:1}},quitBas:[],falta:['11529'],rec:['01123','05062'],sug:true,gratis:{}}; A.rdPaisSet('${PAIS}'); RD_SEG.sig=null; DS_CALC.k=null; A.tab('nutricion'); NSEG='comida';`;
  const rG = w.eval(`(${'()=>{ ' + pre + ' return rdGratisHoy(); }'})()`);
  EXTRA.push(['recetas-pais', `S.recetario={fav:[],gratis:{}}; A.tab('nutricion'); NSEG='comida'; NSUB='recetas'; render()`, 'view']);
  EXTRA.push(['rd-pais', `openLayer('rdPais',{q:''})`, 'layer']);
  EXTRA.push(['recetas', pre + ` NSUB='recetas'; render()`, 'view']);
  EXTRA.push(['recetas-cena', pre + ` NSUB='recetas'; RDV.comida='cena'; render()`, 'view']);
  EXTRA.push(['recetas-busca', pre + ` NSUB='recetas'; RDV.comida=null; RDV.q='pollo'; render()`, 'view']);
  EXTRA.push(['rd-filtros', pre + ` RDV.q=''; openLayer('rdFiltros',{})`, 'layer']);
  for (const id of [rG, 'AR1', 'UY10', 'BR5', 'US20', 'MX1'].filter(Boolean)) {
    EXTRA.push([`ficha:${id}`, pre + ` rdPasos(); openLayer('rdReceta',{id:'${id}',pg:0})`, 'layer']);
  }
  EXTRA.push(['ficha-embarazo', pre + ` S.profile.sex='m'; S.profile.embarazo=true; S.profile.etapa='emb'; RD_SEG.sig=null; openLayer('rdReceta',{id:'${rG || 'AR1'}',pg:0})`, 'layer']);
  EXTRA.push(['ficha-alergia', pre + ` S.profile.embarazo=false; nd().prefs.evitar=['H','L']; RD_SEG.sig=null; openLayer('rdReceta',{id:'AR1',pg:0})`, 'layer']);
  EXTRA.push(['rd-diario', pre + ` nd().prefs.evitar=[]; RD_SEG.sig=null; openLayer('rdReceta',{id:'${rG || 'AR1'}',pg:0}); A.rdDiario()`, 'modal']);
  EXTRA.push(['rd-cocina', pre + ` openLayer('rdReceta',{id:'${rG || 'AR1'}',pg:0}); openLayer('rdCocina',{id:'${rG || 'AR1'}',i:0})`, 'layer']);
  EXTRA.push(['rd-tag', `A.rdTagInfo('keto')`, 'modal']);
  EXTRA.push(['despensa', pre + ` NSUB='despensa'; render()`, 'view']);
  EXTRA.push(['despensa-faltan', pre + ` NSUB='despensa'; DSV.nivel='faltan'; render()`, 'view']);
  EXTRA.push(['despensa-sus', pre + ` NSUB='despensa'; DSV.nivel='sustituto'; render()`, 'view']);
  EXTRA.push(['despensa-busca', pre + ` NSUB='despensa'; DSV.q='arroz'; render(); DSV.q=''`, 'view']);
  EXTRA.push(['ds-lista', pre + ` openLayer('dsLista',{k:'basicos'})`, 'layer']);
  EXTRA.push(['ds-ajustes', pre + ` S.profile.embarazo=true; S.profile.sex='m'; openLayer('dsAjustes',{})`, 'layer']);
  EXTRA.push(['ds-gratis', pre + ` S.profile.embarazo=false; window.isPremium=()=>false; dsS().gratis={}; A.dsGratisVer(); NSUB='despensa'; render(); window.isPremium=()=>true`, 'view']);
  EXTRA.push(['ds-oferta', pre + ` window.isPremium=()=>false; rdS().ofertaDia=null; rdOferta('gratisUsada'); window.isPremium=()=>true`, 'modal']);
  EXTRA.push(['hoy-resumen', pre + ` NSUB='hoy'; render()`, 'view']);
  EXTRA.push(['comida-receta', pre + ` NSUB='hoy'; render(); A.mealWin('cena')`, 'modal']);
  // 2.0 (Batería 4 · entrega 4): biblioteca «Alimentación y recetas» y consejos de los libros fuente
  w.eval(`csCargar()`); for (let i = 0; i < 20 && !w.eval('!!CS'); i++) await espera(10);
  EXTRA.push(['biblio-alim', `A.openCiencia(); A.kbArea('alimentacion')`, 'layer']);
  EXTRA.push(['kb-religiosas', `A.kbOpen('alim.religiosas')`, 'modal']);
  EXTRA.push(['consejos', `A.openConsejos()`, 'layer']);
  EXTRA.push(['consejos-higiene', `A.openConsejos(); A.csTipo('salud'); A.csPais('VE')`, 'layer']);
  EXTRA.push(['ideas-prot', pre + ` document.body.dataset.x=JSON.stringify(rdIdeasProt({falta:40}).map(x=>x.label+' '+(x.desc||'')))`, 'none']);
  for (const [k, code, donde] of EXTRA){
    const n0 = errs.length; SITIO = `extra:${k}`;
    try{ w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers();`); w.eval(code); }catch(e){ errs.push(e.message); }
    await espera(5);
    if (errs.length > n0) fallos.push(`${lang} extra:${k} → ${errs.slice(n0).join(' | ').slice(0, 200)}`);
    if (lang === 'es' || donde === 'none') continue;
    const root = donde === 'layer' ? w.document.querySelector('#layers .layer:last-child') : donde === 'modal' ? w.document.querySelector('#modals') : w.document.querySelector('#view');
    if (!root) { fallos.push(`${lang} extra:${k} → no se abrió`); continue; }
    for (const t of textos(root)) if ((lang === 'en' ? ES_EN : ES_PT).test(t)){ const m = hall[lang]; if (!m.has(t)) m.set(t, `extra:${k}`); }
  }
}
// Pantallas que solo se abren con datos de un elemento concreto (en la app siempre los llevan)
const CON_DATOS = new Set(['editor','wizGrupo','wizPandaria','intervals','contacto','cardio','tpl','plan','alimNuevo','receta','photoCmp','retoNuevo','mpDia']);
// Textos que se escriben igual en otro idioma o que son nombres propios
const IGUAL = [/^Español$/, /^El Salvador$/, /pão de queijo/, /Y-T-W/, /^(www\.|doi\.org)/, /^Anatomía del mal – Jordi Wild/, /^[^–]{2,80} – [^–]{2,60} \(\d{4}\)$/];   // títulos de libros y canciones («Título – Autor (año)»): no se traducen; el que sale depende del día
const err = fallos.filter(f => f.split(' ')[1].startsWith('extra:') || !CON_DATOS.has(f.split(' ')[1].split(':')[1]));
const quedan = {};
for (const l of ['en','pt']) quedan[l] = [...hall[l]].filter(([t]) => !IGUAL.some(rx => rx.test(t)));
if (err.length || quedan.en.length || quedan.pt.length){
  console.log(`✗ ${err.length} pantalla(s) con error, ${quedan.en.length} texto(s) en español en inglés y ${quedan.pt.length} en portugués`);
  err.forEach(f => console.log('  error', f)); for (const l of ['en','pt']) quedan[l].forEach(([t,d]) => console.log(`  ${l} [${d}] «${(t.match(l==='en'?ES_EN:ES_PT)||[''])[0]}» ${t.slice(0,140)}`));
  process.exit(1);
}
console.log('✓ Todo correcto'); process.exit(0);
