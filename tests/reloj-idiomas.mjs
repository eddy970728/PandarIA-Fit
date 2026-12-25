// 1.13 · Idiomas del reloj: todo lo que el iPhone le manda al Apple Watch (rutinas, ejercicios, agua, ayuno, nutrición,
// Mi PandarIA, últimos entrenos, entreno en vivo, resumen y avisos) tiene que llegar en inglés o portugués si la app
// está en ese idioma. Busca textos en español en cada valor y lo que el traductor no supo traducir.
// Uso: node tests/reloj-idiomas.mjs
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const leer = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const html = leer('www/index.html'), nat = leer('www/native.js'), rel = leer('www/watch.js');
const espera = ms => new Promise(r => setTimeout(r, ms));

// Palabras que solo existen en español (en portugués se escriben distinto o no se usan)
const ES_COMUN = 'del|los|las|el|y|con|para|una|que|por|más|sin|hoy|ayer|semana|días|día|también|aquí|cómo|qué|hace|nunca|entreno|entrenos|entrenar|ejercicio|ejercicios|serie|series|hecha|hecho|descanso|vaso|botella|taza|rutina|rutinas|cuerpo|pierna|piernas|glúteo|glúteos|espalda|pecho|hombro|hombros|brazos|movilidad|sentadilla|press|banca|remo|mancuerna|mancuernas|barra|plancha|zancada|zancadas|flexiones|dominadas|desayuno|almuerzo|merienda|cena|comida|comidas|agua|ayuno|libre|meta|puntos|racha|temporada|explorador|cachorro|leyenda|maestro|fuerte|constante|reto|retos|misión|misiones|exprés|completa|completo|actividad|actividades|calentamiento|estiramiento|estiramientos|pulso|calorías|tiempo|pesas|leche|huevo|pollo|pechuga|arroz|avena|jugo|naranja|café|té|cafe|zumo|unidad|filete';
// «semana» es igual en portugués («Esta semana você treinou…»)
const ES_PT_SOLO = 'del|los|el|y|con|una|que|por|más|hoy|ayer|días|día|aquí|cómo|qué|hace|entreno|entrenos|entrenar|ejercicio|ejercicios|serie|series|hecha|hecho|vaso|botella|taza|rutina|rutinas|cuerpo|pierna|piernas|glúteo|glúteos|espalda|pecho|hombro|hombros|brazos|movilidad|sentadilla|banca|mancuerna|mancuernas|plancha|zancada|zancadas|flexiones|dominadas|desayuno|almuerzo|merienda|cena|comida|comidas|agua|ayuno|puntos|racha|explorador II|cachorro|leyenda|maestro|fuerte|reto|retos|misión|misiones|exprés|actividad|actividades|calentamiento|estiramiento|estiramientos|pulso|calorías|tiempo|pesas|leche|huevo|pollo|pechuga|avena|jugo|naranja|zumo|unidad|filete';
const rx = l => new RegExp(`[ñ¿¡]|(?<![A-Za-zÀ-ÿ-])(${l === 'en' ? ES_COMUN : ES_PT_SOLO})(?![A-Za-zÀ-ÿ-])`, 'i');
// en portugués «agua» se escribe «água», «comida» y «meta» existen: se quitan de la lista de arriba a mano
const PT_OK = /(?<![A-Za-zÀ-ÿ-])(cachorro|comida|comidas|meta|tempo|pulso|calorias|série|séries|descanso|treino|treinos|rotina|rotinas|corpo|perna|pernas|costas|peito|ombro|ombros|braços|mobilidade|agachamento|supino|remada|prancha|café|chá|leite|ovo|frango|arroz|aveia|suco|laranja|unidade|filé|copo|garrafa|xícara|glúteo|glúteos)(?![A-Za-zÀ-ÿ-])/i;
// Claves que no son texto para el usuario (ids, tipos, colores, fechas, unidades)
const NO_TEXTO = new Set(['id','k','ex','t','tipo','color','fid','m','ahora','plan','rid','uid','para','seccion','secciones','idioma','dia','b','a','w','l_k','orden','kind','metodo','key','sel','v','u']);

async function app(lang, premium){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
    w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
  const w = dom.window; await espera(300);
  const R = {ctx: [], vivo: [], oyentes: {}};
  const PFWatch = {
    estado: async () => ({soportado: true, activo: true, emparejado: true, instalada: true, alcanzable: true}),
    contexto: async o => { R.ctx.push(JSON.parse(o.json)); return {enviado: true}; },
    enVivo: async o => { R.vivo.push(JSON.parse(o.json)); return {enviado: true}; },
    abrirReloj: async () => ({abierto: true}), guardarEntreno: async () => ({guardado: true}),
    addListener: (ev, fn) => { R.oyentes[ev] = fn; return {remove(){}}; }
  };
  const plug = new Proxy({}, {get: (t, k) => k === 'then' ? undefined : (...a) => Promise.resolve(k === 'addListener' ? {remove(){}} : {})});
  w.Capacitor = {isNativePlatform: () => true, getPlatform: () => 'ios',
    Plugins: new Proxy({}, {get: (t, k) => k === 'PFWatch' ? PFWatch : plug}), registerPlugin: k => k === 'PFWatch' ? PFWatch : plug};
  // La app se crea en español (como la mayoría de los usuarios que luego cambian de idioma): rutinas con nombres en español
  w.eval(`window.confetti=()=>{}; S.settings.onboarded=true; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true}); S.settings.lang='es'; S.settings.checkin=false;
    S.profile=Object.assign(S.profile||{},{name:'E',age:29,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]});
    const prog=generateProgram({goal:'musculo',days:3,minutes:60,level:LEVELS[1]||1,priorities:[],equip:S.settings.equip});
    prog.forEach(d=>S.routines.push(newRoutine({name:d.name,items:d.items,pandaria:true,goal:'musculo',source:'pandaria'})));
    S.routines.push(newRoutine({name:'Cuerpo completo A',items:S.routines[0].items}));
    for(let k=0;k<4;k++){ const r=S.routines[k%S.routines.length]; const end=Date.now()-(1+k)*DAY;
      const items=r.items.map(it=>{const ex=getEx(it.exId); return {exId:it.exId,uid:it.uid,note:'',sets:it.sets.filter(s=>s.t!=='c').map(s=>ex.mode==='t'?{t:'n',time:30,done:true}:{t:'n',kg:ex.mode==='p'?40+k:null,reps:10,done:true,rir:2})};});
      const s={id:'s'+k,routineId:r.id,routineName:r.name,start:end-3600000,end,intensity:7,checkin:null,items}; s.vol=sessionVolume(s); s.prs=[{exId:items[0].exId,kg:50,reps:8}]; S.sessions.push(s); }
    const f=nut().fast; f.screened=true; f.blocked=false; f.plan='16:8'; f.active={start:Date.now()-5*3600e3, goalH:16};
    mpS().unl=dayKey(); MP_MEMO=null; save(); applyLang&&applyLang(); render();`);
  if (premium) w.eval(`window.isPremium=()=>true;`);
  w.eval(nat); w.eval(rel);
  await espera(1500);
  // ahora el usuario cambia el idioma de la app
  w.eval(`A.setLang('${lang}'); MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); save();`);
  await espera(4300);
  return {w, R, errs, ord: async o => { R.oyentes.mensaje && R.oyentes.mensaje({m: JSON.stringify(o)}); await espera(300); }};
}

const hall = []; let mal = 0;
function revisar(lang, donde, o, ruta = ''){
  if (o == null) return;
  if (Array.isArray(o)){ o.forEach((x, i) => revisar(lang, donde, x, ruta + '[' + i + ']')); return; }
  if (typeof o === 'object'){ for (const [k, v] of Object.entries(o)){ if (NO_TEXTO.has(k)) continue; revisar(lang, donde, v, ruta ? ruta + '.' + k : k); } return; }
  if (typeof o !== 'string' || o.length < 2) return;
  const m = (lang === 'pt' ? String(o).replace(/\bpor cento\b/g, '%') : o).match(rx(lang)); // «por cento» es portugués
  if (!m) return;
  if (lang === 'pt' && PT_OK.test(m[0])) return;
  hall.push(`${lang} ${donde} ${ruta}: «${o}» (${m[0]})`);
}

for (const lang of ['en', 'pt']) for (const premium of [false, true]){
  const {w, R, errs, ord} = await app(lang, premium);
  const pre = `${premium ? 'Premium' : 'gratis'}`;
  const c = R.ctx[R.ctx.length - 1];
  if (!c || c.idioma !== lang){ hall.push(`${lang} ${pre}: el reloj no recibió el idioma (${c && c.idioma})`); continue; }
  revisar(lang, `${pre} contexto`, c);
  // entreno en vivo: empezar, serie hecha, descanso, terminar (resumen con puntos y récords)
  const rid = w.eval('S.routines.find(r=>r.name==="Cuerpo completo A").id');
  w.eval(`A.startWorkout('${rid}')`); await espera(600);
  let v = R.vivo[R.vivo.length - 1];
  revisar(lang, `${pre} vivo`, v);
  const e0 = v && v.ejercicios && v.ejercicios.find(e => e.series.some(s => !s.calent));
  if (e0){ const s0 = e0.series.find(s => !s.calent); await ord({c: 'hecha', uid: e0.id, i: s0.i}); revisar(lang, `${pre} descanso`, R.vivo[R.vivo.length - 1]); }
  const nV = R.vivo.length;
  await ord({c: 'fin', modo: 'guardar'}); await espera(800);
  R.vivo.slice(nV).forEach((x, i) => revisar(lang, `${pre} fin${i}`, x));
  // avisos: empezar desde el reloj en gratis, ayuno sin configurar
  const nA = R.vivo.length;
  await ord({c: 'empezar', rid, id: 'z1', t: Date.now() / 1000});
  w.eval(`const f=nut().fast; f.active=null; f.screened=false; save();`);
  await ord({c: 'ayunoEmpezar', id: 'z2', t: Date.now() / 1000});
  R.vivo.slice(nA).forEach((x, i) => revisar(lang, `${pre} aviso${i}`, x));
  // actividad de Mi PandarIA hecha en el reloj (Premium) y el contexto después
  if (premium){
    const a = (c.mipandaria.actividades || [])[0];
    if (a){ const n1 = R.vivo.length; await ord({c: 'mpExtraHecho', k: a.k, id: 'mpx-' + lang, inicio: Date.now() / 1000 - 400, fin: Date.now() / 1000, work: 240, ejercicios: [{ex: 'plancha', s: 120}]});
      R.vivo.slice(n1).forEach((x, i) => revisar(lang, `${pre} mp${i}`, x)); }
  }
  w.eval(`MP_MEMO=null; save();`); await espera(4300);
  revisar(lang, `${pre} contexto final`, R.ctx[R.ctx.length - 1]);
  if (errs.length){ hall.push(`${lang} ${pre}: errores de JavaScript: ${errs.join(' | ')}`); }
}
const unicos = [...new Set(hall)];
if (unicos.length){ console.log(`✗ ${unicos.length} texto(s) en español en lo que recibe el reloj`); unicos.forEach(x => console.log('  ' + x.slice(0, 260))); process.exit(1); }
console.log('✓ Todo correcto'); process.exit(0);
