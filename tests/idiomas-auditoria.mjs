// 1.13 · Auditoría intensa de idiomas (iPhone y Android): abre cada pestaña y pantalla, toca cada botón (una vez por acción),
// y revisa en inglés o portugués lo que se ve (pantallas, ventanas, avisos), las notificaciones, los widgets de Android y la
// notificación del entreno. Falla si queda texto en español o si el traductor no supo traducir un texto en español.
// Uso: node tests/idiomas-auditoria.mjs <ios|android> <en|pt> [salida.json]
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const [,, PLAT = 'ios', LANG = 'en', SALIDA] = process.argv;
process.on('unhandledRejection', () => {}); process.on('uncaughtException', () => {});
const leer = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const html = leer('www/index.html'), nat = leer('www/native.js');
const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
  w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}});
  w.requestAnimationFrame = () => 0; w.speechSynthesis = {speak(){}, cancel(){}, getVoices: () => []}; w.open = () => null; w.alert = () => {}; w.confirm = () => false; w.prompt = () => null;
  w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.HTMLMediaElement.prototype.pause = () => {};
  w.navigator.vibrate = () => true; w.scrollTo = () => {}; w.HTMLElement.prototype.scrollIntoView = () => {}; }});
const w = dom.window; await espera(300);

// Complementos nativos de prueba: se guarda todo lo que la app manda (notificaciones, widgets, servicio del entreno)
const NATIVO = {notif: [], widget: [], svc: [], share: []};
const ok = o => Promise.resolve(o || {});
const plugins = {
  LocalNotifications: {schedule: o => { (o.notifications || []).forEach(n => NATIVO.notif.push({title: n.title, body: n.body, extra: n.largeBody || n.summaryText})); return ok(); },
    checkPermissions: () => ok({display: 'granted'}), requestPermissions: () => ok({display: 'granted'}), getPending: () => ok({notifications: []}), cancel: () => ok(),
    registerActionTypes: o => { NATIVO.acciones = o; return ok(); }, createChannel: o => { NATIVO.notif.push({title: o.name, body: o.description}); return ok(); }, addListener: () => ok({remove(){}}),
    checkExactNotificationSetting: () => ok({exact_alarm: 'granted'}), listChannels: () => ok({channels: []})},
  PandaNative: {workout: o => { NATIVO.svc.push(o); return ok(); }, setWidgetData: o => { NATIVO.widget.push(o.json); return ok(); }, consumeWidgetActions: () => ok({actions: []}), getState: () => ok({running: false}), otraMusica: () => ok({activa: false}), addListener: () => ok({remove(){}})},
  Share: {share: o => { NATIVO.share.push(o); return ok(); }, canShare: () => ok({value: true})},
  PFWatch: {estado: () => ok({soportado: false}), contexto: () => ok(), enVivo: () => ok(), addListener: () => ok({remove(){}})}
};
const generico = new Proxy({}, {get: (t, k) => k === 'then' ? undefined : (k === 'addListener' ? () => ok({remove(){}}) : () => ok({}))});
const plug = k => plugins[k] ? new Proxy(plugins[k], {get: (t, m) => m === 'then' ? undefined : (t[m] || generico[m])}) : generico;
w.Capacitor = {isNativePlatform: () => true, getPlatform: () => PLAT, Plugins: new Proxy({}, {get: (t, k) => plug(k)}), registerPlugin: k => plug(k)};

// Usuario de prueba con datos en todas las secciones (creado en español, como la mayoría: luego cambia de idioma)
const PREM = process.env.GRATIS ? 'false' : 'true';
w.eval(`window.isPremium=()=>${PREM}; window.confetti=()=>{}; window.sfx=()=>{};
S.settings.onboarded=true; S.settings.lang='es'; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true});
S.profile=Object.assign(S.profile||{},{name:'Eddy',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]});
S.measures.push({id:'m0',date:Date.now()-30*DAY,peso:81,cintura:86},{id:'m1',date:Date.now()-2*DAY,peso:80,cintura:84});
const prog=generateProgram({goal:'musculo',days:3,minutes:60,level:LEVELS[1]||1,priorities:[],equip:S.settings.equip});
prog.forEach(d=>S.routines.push(newRoutine({name:d.name,items:d.items,pandaria:true,goal:'musculo',source:'pandaria'})));
S.plan={days:[1,3,5],order:S.routines.map(r=>r.id)};
for(let k=0;k<8;k++){ const r=S.routines[k%S.routines.length]; const end=Date.now()-(1+k*2)*DAY;
  const items=r.items.map(it=>{const ex=getEx(it.exId); return {exId:it.exId,uid:it.uid,note:'',sets:it.sets.filter(s=>s.t!=='c').map(s=>ex.mode==='t'?{t:'n',time:30,done:true}:{t:'n',kg:ex.mode==='p'?40+k:null,reps:10,done:true,rir:2})};});
  const s={id:'s'+k,routineId:r.id,routineName:r.name,start:end-3600000,end,intensity:7,checkin:null,items}; s.vol=sessionVolume(s); s.prs=k<2?[{exId:items[0].exId,kg:60,reps:8}]:[]; S.sessions.push(s); }
try{ const n=nut(); const k=dayKey(); n.log=n.log||{}; } catch(e){}
try{ mpS().unl=dayKey(); MP_MEMO=null; }catch(e){}
try{ const f=nut().fast; f.screened=true; f.blocked=false; f.plan='16:8'; f.active={start:Date.now()-5*3600e3, goalH:16}; }catch(e){}
save&&save(); render();`);
w.eval(nat);
await espera(1500);
// Comida y agua de hoy con las funciones de la app
w.eval(`try{ const f=(typeof ALIM!=='undefined'&&ALIM.find(x=>/banana|huevo|avena/i.test(x.n)))||null; if (f&&typeof addFood==='function') addFood(f,100,'desayuno'); }catch(e){}
try{ if (typeof addWater==='function') addWater(250); }catch(e){} save(); render();`);

// El traductor: textos que no supo traducir (si se ven, quedan en español)
const NULOS = new Map(); let SITIO = '';
w.__nulo = t => { const x = String(t).replace(/\s+/g, ' ').trim(); if (x.length > 2 && !NULOS.has(x)) NULOS.set(x, SITIO); };
w.eval(`{ const T=TR['${LANG}'], f=T.tr; T.tr=t=>{ const r=f(t); if(r==null) window.__nulo(t); return r; }; }`);
NATIVO.notif.length = 0; NATIVO.widget.length = 0; NATIVO.svc.length = 0; delete NATIVO.acciones;
w.eval(`A.setLang('${LANG}'); MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers();`);
await espera(1500);

// Español en lo que se ve
const ES_EN = /[ñ¿¡]|(?<![A-Za-zÀ-ÿ'’-])(de|del|el|la|las|los|y|o|tu|tus|con|para|una|uno|que|por|más|sin|hoy|ayer|mañana|semana|semanas|día|días|mes|también|aquí|cómo|qué|cuándo|entreno|entrenos|entrenar|ejercicio|ejercicios|serie|series|comida|comidas|agua|ajustes|añadir|quitar|guardar|borrar|cerrar|cancelar|empezar|terminar|seguir|foto|fotos|descanso|rutina|rutinas|peso|pesos|ayuno|meta|puntos|racha|nivel|pulso|calorías|sueño|vaso|botella|hecho|hecha|listo|ver|toca|elige|este|esta|esto|ese|esa|nuevo|nueva|todos|todas|nada|cada|desde|hasta|antes|después|ahora|siempre|nunca|solo|sólo|muy|bien|mal|tiempo|minutos|horas|historial|progreso|medidas|reto|retos|desayuno|almuerzo|merienda|cena)(?![A-Za-zÀ-ÿ'’-])/i;
const ES_PT = /[ñ¿¡]|(?<![A-Za-zÀ-ÿ'’-])(del|el|los|las|y|tu|tus|con|una|uno|hoy|ayer|mañana|semana|días|también|aquí|ahora|cómo|qué|cuándo|entreno|entrenos|entrenar|ejercicio|ejercicios|serie|series|pesas|añadir|quitar|guardar|borrar|cerrar|empezar|seguir|ajustes|rutina|rutinas|pierna|piernas|espalda|hombro|hombros|ayuno|puntos|racha|sueño|vaso|botella|hecho|hecha|listo|toca|elige|este|esta|esto|ese|esa|nuevo|nueva|todos|todas|nada|cada|desde|hasta|después|siempre|nunca|muy|bien|minutos|horas|historial|medidas|reto|retos|desayuno|almuerzo|merienda|cena|pulso|leche|huevo|pollo)(?![A-Za-zÀ-ÿ'’-])/i;
const RX = LANG === 'en' ? ES_EN : ES_PT;
const YO = /[a-zà-ÿ] (y|o) [a-zà-ÿ]/;
// palabras iguales en portugués que la lista no debe marcar
const PT_IGUAL = /^(este|esta|esto|ese|esa|nada|cada|desde|até|todos|todas|pulso|meta|série|séries|nunca|semana|semanas|minutos|medidas|ajustes|reto|retos|toca|horas|hora)$/i;
// nombres propios, títulos de libros, marcas y textos que se escriben igual
const IGUAL = [/^Español$/, /^Português/, /^English$/, /pão de queijo/i, /Y-T-W/, /^(www\.|doi\.org|https?:)/, /Jordi Wild/, /Eddy/, /PandarIA/, /^Mi PandarIA$/, /^(Tabata|EMOM|AMRAP|HIIT|Pilates|Yoga|Core|Cardio|Full body)/, /Musculação no Verão|Calor del Atardecer/, /Report Series|Exploring the dose|et al\./];
const hall = new Map(), VISTOS = new Map(); // auditoría 2: todos los textos vistos, para revisar plurales, glosario y mezcla de idiomas
const textos = root => { const out = []; if (!root) return out; const it = w.document.createTreeWalker(root, 4); let n;
  while ((n = it.nextNode())){ if (n.parentNode && /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) continue; if (n.parentNode && n.parentNode.closest && n.parentNode.closest('[translate="no"]')) continue;
    const t = n.nodeValue.replace(/\s+/g, ' ').trim(); if (t.length > 2 && !/^[\d\s.,:%+\-–—/·×()kgcmlbsoz]+$/i.test(t)) out.push(t); }
  if (root.querySelectorAll) root.querySelectorAll('[placeholder],[aria-label],[title]').forEach(el => ['placeholder', 'aria-label', 'title'].forEach(a => { const v = el.getAttribute(a); if (v && v.length > 2) out.push(v); }));
  return out; };
const esES = t => { let m = t.match(RX); if (m && /^(y|o)$/i.test(m[0])){ const k = t.match(LANG === 'en' ? YO : /[a-zà-ÿ] (y) [a-zà-ÿ]/); m = k ? [k[1]] : null; } if (!m) return null; if (LANG === 'pt' && PT_IGUAL.test(m[0])) return null; if (IGUAL.some(r => r.test(t))) return null; return m[0]; };
// Oráculo: un texto que el diccionario del OTRO idioma sabe traducir es un texto en español; si se ve así, falta en este idioma
const OTRO = LANG === 'en' ? 'pt' : 'en'; const CACHE = new Map();
w.eval(`TR['${OTRO}'].build()`);
const oraculo = t => { if (CACHE.has(t)) return CACHE.get(t); let r = null;
  // solo coincidencias exactas con una clave del diccionario (un texto en español conocido), sin patrones que confundan palabras iguales
  try{ r = w.eval(`(()=>{ const M=${OTRO === 'en' ? 'EN_MAP' : 'PT_MAP'}, k=${JSON.stringify(t.trim())}; const o=M&&M.get(k); return o!=null && o!==k ? o : null; })()`); }catch(e){}
  if (r && IGUAL.some(x => x.test(t))) r = null;
  // auditoría 2: si el diccionario del idioma da la misma palabra (Alta, Fácil, Snacks, Sprints…), está bien así
  if (r){ try{ if (w.eval(`(()=>{ const k=${JSON.stringify(t.trim())}, M=${LANG === 'pt' ? 'PT_MAP' : 'EN_MAP'}; return M&&M.get(k)===k; })()`)) r = null; }catch(e){} }
  CACHE.set(t, r); return r; };
// Vocabulario: palabras de los textos en español del diccionario que no existen en el idioma de destino (ni en sus traducciones)
w.eval(`TR['en'].build(); TR['pt'].build();`);
const VOC = JSON.parse(w.eval(`(()=>{ const tok=s=>(String(s).toLowerCase().match(/[a-záéíóúüñç]{4,}/g)||[]); const es=new Set(), en=new Set(), pt=new Set();
  for (const [k,v] of EN_MAP){ tok(k).forEach(x=>es.add(x)); tok(v).forEach(x=>en.add(x)); }
  for (const [k,v] of PT_MAP){ tok(k).forEach(x=>es.add(x)); tok(v).forEach(x=>pt.add(x)); }
  const dst=${JSON.stringify(LANG)}==='en'?en:pt; return JSON.stringify([...es].filter(x=>!dst.has(x))); })()`));
const SOLO_ES = new Set(VOC);
const palabraES = t => { const m = String(t).toLowerCase().match(/[a-záéíóúüñç]{4,}/g) || []; return m.find(x => SOLO_ES.has(x)); };
const anotar = (t, donde) => { if (!VISTOS.has(t) && VISTOS.size < 30000) VISTOS.set(t, donde); if (hall.has(t)) return; const m = esES(t); if (m){ hall.set(t, `${donde} «${m}»`); return; }
  if (t.length > 3 && /[a-záéíóúñ]{3,}/i.test(t)){ const o = oraculo(t); if (o){ hall.set(t, `${donde} (en ${OTRO}: ${String(o).slice(0, 60)})`); return; } }
  if (!IGUAL.some(x => x.test(t))){ const p = palabraES(t); if (p) hall.set(t, `${donde} [palabra: ${p}]`); } };
const mirar = donde => { for (const sel of ['#view', '#layers', '#modals', '.toast', '#nav']) w.document.querySelectorAll(sel).forEach(r => textos(r).forEach(t => anotar(t, donde))); };

const snap = w.eval('JSON.stringify(S)');
const reset = () => { try{ w.eval(`S=Object.assign(DEF(), JSON.parse(${JSON.stringify(snap)})); window.isPremium=()=>${PREM}; MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); if (S.active==null && typeof stopTimers==='function') stopTimers();`); }catch(e){} };
const tabs = JSON.parse(w.eval(`JSON.stringify([...document.querySelectorAll('#nav [data-a="tab"]')].map(b=>b.dataset.v))`));
const scrs = JSON.parse(w.eval('JSON.stringify(Object.keys(SCREENS))'));
const rId = w.eval('S.routines[0].id'), sId = w.eval('S.sessions[0].id');
const PANT = {exercise: {id: 'sentadilla'}, routine: {id: rId}, session: {id: sId}, summary: {id: sId}, editor: {id: rId}};
// pantallas que se abren con una acción (entreno en marcha, intervalos, cardio, retos, Premium)
const ACTS = [['act', 'startWorkout', rId], ['act', 'openIntervals'], ['act', 'openCardio'], ['act', 'retoNuevo'], ['act', 'openHazte'], ['act', 'nfMenu'], ['act', 'resumeWorkout']];
const todos = [...ACTS, ...tabs.map(t => ['tab', t]), ...scrs.map(s => ['scr', s])];
const [r0, r1] = (process.env.RANGO || '0-9999').split('-').map(Number);
const sitios = todos.slice(r0, r1);
const abrir = ([tipo, k, arg]) => { if (tipo === 'act'){ w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); A[${JSON.stringify(k)}](${arg ? JSON.stringify(arg) : ''})`); return; } if (tipo === 'tab') w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); A.tab(${JSON.stringify(k)})`); else w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); openLayer(${JSON.stringify(k)}, ${JSON.stringify(PANT[k] || {})})`); };
// Acciones que no se tocan: salen de la app, borran todo o abren el selector de archivos
const NO_TOCAR = /^(setLang|obLang|langSet|resetAll|borrarTodo|wipe|importFile|restoreFile|pickPhoto|photo|cameraScan|scan|openUrl|link|ext|rate|review|buy|comprar|restore|restaurar|purchase|logout|signOut|driveOff|deleteAccount|exportFile|share|compartir)/i;
const hechas = new Map(); let n = 0; const t0 = Date.now(); const LIM = +(process.env.LIM_MS || 540000);
const estado = () => w.eval(`JSON.stringify([LAYERS.length, (LAYERS[LAYERS.length-1]||{}).t||'', (document.querySelector('#nav .on')||{dataset:{}}).dataset.v||'', (document.querySelector('#view')||{innerHTML:''}).innerHTML.length])`);
const CONT = '#view [data-a], #layers .layer:last-child [data-a], #modals [data-a]';
let VIS = 0;
for (const s of sitios){
  if (Date.now() - t0 > LIM) break; VIS++;
  SITIO = s.join(':'); reset();
  try{ abrir(s); }catch(e){ continue; }
  await espera(5); mirar(SITIO);
  const botones = JSON.parse(w.eval(`JSON.stringify([...document.querySelectorAll('${CONT}')].map(b=>[b.dataset.a, b.dataset.v||'']))`));
  let base = estado(), sucio = false, desdeReset = 0;
  for (const [a, v] of botones){
    // cada acción una vez, y hasta 3 variantes (pestañas internas, grupos de Ajustes…); nunca las que salen de la app
    const vs = hechas.get(a) || new Set();
    if (vs.has(v) || vs.size >= 3 || NO_TOCAR.test(a) || a === 'tab') continue;
    vs.add(v); hechas.set(a, vs);
    if (Date.now() - t0 > LIM) break;
    if (++desdeReset >= 20){ reset(); sucio = true; desdeReset = 0; }
    if (sucio){ try{ abrir(s); await espera(3); base = estado(); sucio = false; }catch(e){ continue; } }
    SITIO = `${s.join(':')} → ${a}${v ? '(' + v.slice(0, 20) + ')' : ''}`;
    const sel = `[data-a=${JSON.stringify(a)}]` + (v ? `[data-v=${JSON.stringify(v)}]` : ':not([data-v])');
    let hecho = false;
    try{ hecho = w.eval(`(()=>{ const b=[...document.querySelectorAll(${JSON.stringify(CONT)})].find(x=>x.matches(${JSON.stringify(sel)})); if (!b) return false; b.click(); return true; })()`); }catch(e){}
    if (!hecho) continue; n++;
    await espera(4);
    const st = estado();
    for (const q of ['#layers .layer:last-child', '#modals', '.toast']) w.document.querySelectorAll(q).forEach(r => textos(r).forEach(t => anotar(t, SITIO)));
    if (st !== base) textos(w.document.querySelector('#view')).forEach(t => anotar(t, SITIO));
    // segundo nivel: lo que se abre (ventana o pantalla nueva) también se toca, una vez por acción
    if (process.env.NIVEL2 !== '0'){
      const dentro = JSON.parse(w.eval(`JSON.stringify([...document.querySelectorAll('#modals [data-a]'), ...(LAYERS.length && ${JSON.stringify(st)} !== ${JSON.stringify(base)} ? [...document.querySelectorAll('#layers .layer:last-child [data-a]')] : [])].map(b=>[b.dataset.a, b.dataset.v||'']))`));
      const foto = w.eval('JSON.stringify([MODALS.length, LAYERS.length])');
      for (const [a2, v2] of dentro.slice(0, 25)){
        const vs2 = hechas.get(a2) || new Set();
        if (vs2.has(v2) || vs2.size >= 3 || NO_TOCAR.test(a2) || a2 === 'tab' || a2 === a) continue;
        vs2.add(v2); hechas.set(a2, vs2);
        const sel2 = `[data-a=${JSON.stringify(a2)}]` + (v2 ? `[data-v=${JSON.stringify(v2)}]` : ':not([data-v])');
        let ok2 = false;
        try{ ok2 = w.eval(`(()=>{ const b=[...document.querySelectorAll('#modals [data-a], #layers .layer:last-child [data-a]')].find(x=>x.matches(${JSON.stringify(sel2)})); if (!b) return false; b.click(); return true; })()`); }catch(e){}
        if (!ok2) continue; n++;
        await espera(4); const S2 = SITIO + ' → ' + a2 + (v2 ? '(' + v2.slice(0, 20) + ')' : '');
        for (const q of ['#layers .layer:last-child', '#modals', '.toast']) w.document.querySelectorAll(q).forEach(r => textos(r).forEach(t => anotar(t, S2)));
        if (w.eval('JSON.stringify([MODALS.length, LAYERS.length])') !== foto) break;   // cambió la ventana: se sigue con el primer nivel
      }
    }
    try{ w.eval('MODALS.length=0; renderModals(); document.querySelectorAll(".toast").forEach(x=>x.remove());'); }catch(e){}
    if (estado() !== base) sucio = true;
  }
}
// Tercera vuelta: las acciones que ningún botón visible alcanzó se llaman directamente (con un valor visto en algún botón, si lo hubo)
if (process.env.NIVEL3 !== '0'){
  const vistos = JSON.parse(w.eval(`JSON.stringify((()=>{ const m={}; document.querySelectorAll('[data-a]').forEach(b=>{ (m[b.dataset.a]=m[b.dataset.a]||b.dataset.v||''); }); return m; })())`));
  const todas = JSON.parse(w.eval('JSON.stringify(Object.keys(A))')).filter(a => !hechas.has(a) && !NO_TOCAR.test(a) && !/^(tab|startWorkout|resumeWorkout|finish|discard|cancel|close|back|go)/i.test(a));
  let k3 = 0;
  for (const a of todas){
    if (Date.now() - t0 > LIM) break;
    if (k3++ % 15 === 0) reset();
    SITIO = 'directo → ' + a;
    try{ w.eval(`MODALS.length=0; renderModals(); try{ A[${JSON.stringify(a)}](${vistos[a] ? JSON.stringify(vistos[a]) : ''}); }catch(e){}`); n++; }catch(e){ continue; }
    hechas.set(a, new Set(['*']));
    await espera(4);
    for (const q of ['#layers .layer:last-child', '#modals', '.toast']) w.document.querySelectorAll(q).forEach(r => textos(r).forEach(t => anotar(t, SITIO)));
    try{ w.eval('MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); document.querySelectorAll(".toast").forEach(x=>x.remove());'); }catch(e){}
  }
}
reset();
// Notificaciones programadas, widgets de Android y notificación del entreno: se fuerzan con las funciones de la app
SITIO = 'nativo';
try{ w.eval(`try{ window.pushWidgets&&pushWidgets(true); }catch(e){} try{ A.startWorkout(S.routines[0].id); }catch(e){}`); await espera(2500);
  w.eval(`try{ const it=S.active.items.find(x=>x.sets.length); A.toggleSet&&A.toggleSet(it.uid+'|0'); }catch(e){}`); await espera(500); }catch(e){}
const strings = (o, out = []) => { if (o == null) return out; if (typeof o === 'string'){ try{ if (/^[\[{]/.test(o)) return strings(JSON.parse(o), out); }catch(e){} out.push(o); return out; }
  if (Array.isArray(o)) o.forEach(x => strings(x, out)); else if (typeof o === 'object') for (const [k, v] of Object.entries(o)) if (!/^(id|rid|kind|mode|day|lang|n|wDiv|dec|uid|plan)$/.test(k)) strings(v, out); return out; };
for (const [k, lista] of Object.entries({notificación: NATIVO.notif, widget: NATIVO.widget, servicio: NATIVO.svc, compartir: NATIVO.share})) strings(lista).forEach(t => anotar(t, 'nativo:' + k));
if (NATIVO.acciones) strings(NATIVO.acciones).forEach(t => anotar(t, 'nativo:acciones'));
// Lo que el traductor no supo traducir y parece español (aunque no lo haya pillado la lista de palabras)
const nulos = [...NULOS].filter(([t]) => esES(t) && /[a-záéíóúñ]{3,}/i.test(t));
const res = {plat: PLAT, lang: LANG, gratis: !!process.env.GRATIS, botones: n, sitios: sitios.length, total: todos.length, visitados: VIS, segundos: Math.round((Date.now() - t0) / 1000),
  enPantalla: [...hall].map(([t, d]) => ({t, d})), todos: [...VISTOS].map(([t, d]) => ({t, d: String(d).slice(0, 60)})), sinTraduccion: nulos.map(([t, d]) => ({t, d})), errores: [...new Set(errs)].slice(0, 40),
  notif: NATIVO.notif.length, widgets: NATIVO.widget.length, servicio: NATIVO.svc.length};
if (SALIDA) fs.writeFileSync(SALIDA, JSON.stringify(res, null, 1));
console.log(`${PLAT} ${LANG}: ${n} botones en ${sitios.length} sitios, ${res.segundos} s · ${res.enPantalla.length} en pantalla · ${res.sinTraduccion.length} sin traducción · notif ${res.notif}, widgets ${res.widgets}, servicio ${res.servicio}`);
process.exit(res.enPantalla.length ? 1 : 0);
