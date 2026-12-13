// 1.14 · Widgets, Controles y actividades en vivo: lo que la app manda a los widgets (iPhone y Android) y lo que recibe de ellos.
// - Hoy toca y Racha son gratis; Mi PandarIA manda rango y puntos (gratis) y liga, retos y actividades (Premium); Historial solo con Premium.
// - Los toques del widget (agua con la bebida elegida, empezar ayuno) se aplican una sola vez al abrir la app.
// - iPhone: la actividad en vivo recibe el entreno (con el descanso) y se cierra al terminar; los pitidos los sigue poniendo la app.
// Uso: node tests/widgets-114.mjs
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const leer = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const html = leer('www/index.html'), nat = leer('www/native.js');
const espera = ms => new Promise(r => setTimeout(r, ms));
const res = []; let fallos = 0;
const ok = (n, c, d = '') => { res.push((c ? '✓ ' : '✗ ') + n + (c ? '' : ' · ' + d)); if (!c) fallos++; };

async function app(plat, premium, pend = []){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
    w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
  const w = dom.window; await espera(300);
  const R = {datos: [], vivo: [], oyentes: {}, pend: pend.slice(), voz: [], tts: 0};
  const PW = {
    setWidgetData: async o => { R.datos.push(JSON.parse(o.json)); },
    consumeWidgetActions: async () => { const a = R.pend; R.pend = []; return {actions: a}; },
    workout: async o => { R.vivo.push(JSON.parse(JSON.stringify(o))); },
    getState: async () => ({running: false, state: '{}'}), formato: async () => ({}),
    addListener: (ev, fn) => { R.oyentes[ev] = fn; return {remove(){}}; }
  };
  const nombre = plat === 'ios' ? 'PandaWidgets' : 'PandaNative';
  const plug = new Proxy({}, {get: (t, k) => k === 'then' ? undefined : (...a) => { if (k === 'addListener' && typeof a[1] === 'function') R.oyentes[a[0]] = a[1]; return Promise.resolve(k === 'addListener' ? {remove(){}} : {}); }});
  // 1.14 · voz: la de la app en iPhone (PandaAudio.hablar) y la del complemento en Android
  const VOZ = {hablar: async o => { R.voz.push(o); return {}; }, otraMusica: async () => ({activa: false})};
  const TTSm = {getSupportedLanguages: async () => ({languages: ['es-ES', 'en-US']}), isLanguageSupported: async () => ({supported: true}), speak: async () => { R.tts++; return {}; }, openInstall: async () => ({})};
  const elige = k => k === nombre ? PW : k === 'PandaAudio' ? VOZ : k === 'TextToSpeech' ? TTSm : plug;
  w.Capacitor = {isNativePlatform: () => true, getPlatform: () => plat, Plugins: new Proxy({}, {get: (t, k) => elige(k)}), registerPlugin: k => elige(k)};
  w.eval(`window.confetti=()=>{}; S.settings.onboarded=true; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true}); S.settings.checkin=false;
    S.profile=Object.assign(S.profile||{},{name:'E',age:29,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]});
    const prog=generateProgram({goal:'musculo',days:3,minutes:60,level:LEVELS[1]||1,priorities:[],equip:S.settings.equip});
    prog.forEach(d=>S.routines.push(newRoutine({name:d.name,items:d.items,pandaria:true,goal:'musculo',source:'pandaria'})));
    for(let k=0;k<6;k++){ const r=S.routines[k%S.routines.length]; const end=Date.now()-(1+k)*DAY;
      const items=r.items.map(it=>{const ex=getEx(it.exId); return {exId:it.exId,uid:it.uid,note:'',sets:it.sets.filter(s=>s.t!=='c').map(s=>ex.mode==='t'?{t:'n',time:30,done:true}:{t:'n',kg:ex.mode==='p'?40+k:null,reps:10,done:true,rir:2})};});
      const s={id:'s'+k,routineId:r.id,routineName:r.name,start:end-3600000,end,intensity:7,checkin:null,items}; s.vol=sessionVolume(s); s.prs=k===0?[{exId:items[0].exId,kg:50,reps:8}]:[]; S.sessions.push(s); }
    const f=nut().fast; f.screened=true; f.blocked=false; f.plan='16:8';
    mpS().unl=dayKey(); MP_MEMO=null; save(); render();`);
  w.eval(`window.isPremium=()=>${premium ? 'true' : 'false'};`);
  w.eval(nat);
  await espera(2500);
  return {w, R, errs};
}

for (const plat of ['ios', 'android']){
  // Gratis
  { const {w, R, errs} = await app(plat, false);
    const d = R.datos[R.datos.length - 1] || {};
    ok(`${plat} gratis: la app manda los datos a los widgets`, R.datos.length > 0, '');
    ok(`${plat} gratis: Hoy toca sin candado y con la rutina de hoy`, d.today && !d.today.locked && !!d.today.title, JSON.stringify(d.today));
    ok(`${plat} gratis: Racha sin candado y días de esta semana`, d.streak && !d.streak.locked && Array.isArray(d.semDias) && d.semDias.length === 7, JSON.stringify(d.streak));
    ok(`${plat} gratis: Mi PandarIA con rango y puntos, sin liga ni retos`, d.mp && d.mp.abierta && !!d.mp.rango && d.mp.puntos >= 0 && !d.mp.liga && !d.mp.retos, JSON.stringify(d.mp).slice(0, 200));
    ok(`${plat} gratis: sin historial (Premium) y marcado como gratis`, !d.hist && d.prem === false, String(d.prem));
    ok(`${plat} gratis: bebidas (recipientes) y textos del idioma`, Array.isArray(d.bebidas) && d.bebidas.length >= 1 && d.lang === 'es' && !!(d.L && d.L.mpHoy), JSON.stringify(d.bebidas));
    ok(`${plat} gratis: sin errores`, !errs.length, errs.join(' | ')); }
  // Premium
  { const {w, R, errs} = await app(plat, true);
    const d = R.datos[R.datos.length - 1] || {};
    ok(`${plat} Premium: historial de la semana con 4 semanas de volumen y últimos entrenos`, d.hist && Array.isArray(d.hist.s4) && d.hist.s4.length === 4 && Array.isArray(d.hist.ult) && d.hist.ult.length === 3 && d.hist.dias.length === 7, JSON.stringify(d.hist).slice(0, 200));
    ok(`${plat} Premium: Mi PandarIA con liga, semana, retos y actividades`, d.mp && 'liga' in d.mp && d.mp.semana && Array.isArray(d.mp.retos) && Array.isArray(d.mp.acts) && d.mp.acts.length >= 1, JSON.stringify(d.mp).slice(0, 300));
    ok(`${plat} Premium: la rutina de hoy por dentro (ejercicios, minutos)`, d.rutina == null || (Array.isArray(d.rutina.ej) && d.rutina.n > 0), JSON.stringify(d.rutina));
    ok(`${plat} Premium: sin errores`, !errs.length, errs.join(' | ')); }
  // Toques de los widgets
  { const t0 = Date.now();
    const {w, R, errs} = await app(plat, true, [{type: 'water', ml: 150, n: 'Café', at: t0}, {type: 'fastStart', at: t0}]);
    const r = JSON.parse(w.eval(`JSON.stringify({ml: waterToday(), log: wLog(dayKey()).map(x=>[x.ml,x.n||'']), ayuno: !!nut().fast.active})`));
    ok(`${plat}: el toque de agua (café 150 ml) y el de empezar ayuno se aplican una vez`, r.ml === 150 && r.log.length === 1 && r.log[0][1] === 'Café' && r.ayuno, JSON.stringify(r));
    // si el widget avisa otra vez, no se duplica nada
    R.oyentes.nativeAction && R.oyentes.nativeAction({action: 'widgetAction'}); await espera(500);
    const r2 = JSON.parse(w.eval(`JSON.stringify({ml: waterToday()})`));
    ok(`${plat}: un segundo aviso del widget no duplica el agua`, r2.ml === 150, JSON.stringify(r2));
    const d = R.datos[R.datos.length - 1] || {};
    ok(`${plat}: tras aplicarlos, el widget recibe el ayuno en marcha y el agua al día`, d.fast && d.fast.active && d.water && d.water.ml === 150, JSON.stringify({f: d.fast && d.fast.active, w: d.water && d.water.ml}));
    ok(`${plat}: toques sin errores`, !errs.length, errs.join(' | ')); }
}

// iPhone: actividad en vivo del entreno
{ const {w, R, errs} = await app('ios', true);
  w.eval(`A.startWorkout(S.routines[0].id)`); await espera(1500);
  const v1 = R.vivo.filter(x => x.mode === 'workout');
  ok('iPhone: al empezar un entreno, la actividad en vivo recibe el entreno con su nombre e inicio', v1.length > 0 && !!v1[v1.length - 1].title && v1[v1.length - 1].startedAt > 0, JSON.stringify(R.vivo.slice(-1)).slice(0, 200));
  // 1.14 · la actividad lleva preparado lo que pasa al tocar «✓ Hecha» (para cambiar al momento con la app dormida)
  { const u = v1[v1.length - 1] || {};
    ok('iPhone: la actividad lleva preparado el descanso y la serie siguiente para «✓ Hecha»', !u.next || (u.vivo && typeof u.vivo.seg === 'number' && typeof u.vivo.titulo === 'string' && 'sig' in u.vivo), JSON.stringify(u.vivo)); }
  // una serie con peso (la primera puede ser movilidad por tiempo, que no tiene descanso)
  w.eval(`(()=>{ for (const it of S.active.items){ const ex=getEx(it.exId); if (ex.mode==='t') continue; const i=it.sets.findIndex(x=>!x.done&&x.t!=='c'); if (i>=0){ it.sets[i].kg=it.sets[i].kg||40; it.sets[i].reps=it.sets[i].reps||10; A.wkCheck(it.uid+'|'+i); return; } } })()`); await espera(1500);
  const v2 = R.vivo[R.vivo.length - 1] || {};
  ok('iPhone: al marcar una serie, la actividad recibe el descanso con su final', v2.mode === 'workout' && v2.rest && v2.rest.end > Date.now(), JSON.stringify(v2).slice(0, 300));
  ok('iPhone: en el descanso la actividad sabe cuál es la serie siguiente (para «Saltar»)', !v2.rest || (v2.vivo && typeof v2.vivo.sig === 'string' && v2.vivo.sig.length > 0), JSON.stringify(v2.vivo));
  // 1.14 · un botón de la actividad, con la app en segundo plano (sin el repaso de cada 0,6 s), actualiza la actividad igual
  { const n0 = R.vivo.length; w.eval(`Object.defineProperty(document,'hidden',{configurable:true,get:()=>true})`);
    R.oyentes.nativeAction && R.oyentes.nativeAction({action: 'skip'}); await espera(800);
    const vs = R.vivo[R.vivo.length - 1] || {};
    ok('iPhone: «Saltar» en la actividad la actualiza aunque la app esté en segundo plano', R.vivo.length > n0 && vs.mode === 'workout' && !vs.rest, JSON.stringify(vs).slice(0, 200));
    w.eval(`delete document.hidden`);
    w.eval(`(()=>{ for (const it of S.active.items){ const ex=getEx(it.exId); if (ex.mode==='t') continue; const i=it.sets.findIndex(x=>!x.done&&x.t!=='c'); if (i>=0){ it.sets[i].kg=it.sets[i].kg||40; it.sets[i].reps=it.sets[i].reps||10; A.wkCheck(it.uid+'|'+i); return; } } })()`); await espera(1500); }
  ok('iPhone: los pitidos y la voz siguen en la app (la actividad en vivo no los apaga)', w.eval(`typeof beep==='function'`) && !w.eval(`(()=>{ try{ return S.active && typeof nativeTiming==='function' && nativeTiming(); }catch(e){ return false; } })()`), '');
  R.oyentes.nativeAction && R.oyentes.nativeAction({action: 'plus30'}); await espera(800);
  const v3 = R.vivo[R.vivo.length - 1] || {};
  ok('iPhone: «+30 s» de la actividad alarga el descanso', v3.rest && v2.rest && v3.rest.end - v2.rest.end >= 25000, JSON.stringify([v2.rest && v2.rest.end, v3.rest && v3.rest.end]));
  // 1.14 (prueba de Eddy): tocar la actividad en vivo fuera de los botones abre el entreno tal como está, sin preguntar nada
  { const antes = w.eval(`JSON.stringify([S.active.routineId, S.active.start])`);
    ok('iPhone: la app escucha los enlaces de la actividad en vivo', typeof R.oyentes.appUrlOpen === 'function');
    R.oyentes.appUrlOpen && R.oyentes.appUrlOpen({url: 'pandariafit://entreno'}); await espera(600);
    ok('iPhone: tocar la actividad en vivo no pregunta si descartar el entreno', w.eval(`MODALS.length`) === 0, w.eval(`(document.getElementById('modals')||{}).textContent||''`).slice(0, 120));
    ok('iPhone: tocar la actividad en vivo sigue con el mismo entreno', w.eval(`JSON.stringify([S.active&&S.active.routineId, S.active&&S.active.start])`) === antes);
    ok('iPhone: tocar la actividad en vivo deja una sola pantalla de entreno', w.eval(`LAYERS.filter(l=>l.t==='workout').length`) === 1, w.eval(`JSON.stringify(LAYERS.map(l=>l.t))`)); }
  // 1.14 (prueba de Eddy): un ejercicio en libras con la app en kilos: la actividad muestra libras (antes «45,36 kg» con 100 lb)
  { w.eval(`(()=>{ const m=S.settings.exUnit=S.settings.exUnit||{}; S.active.items.forEach(it=>{ const ex=getEx(it.exId); if (ex.mode==='t') it.sets.forEach(x=>{ x.done=true; }); if (ex.mode!=='t'){ m[exUnitKey(it.exId)]='lb'; it.sets.forEach(x=>{ if(!x.done){ x.kg=45.359; x.reps=8; } }); } }); save(); refreshTop(); })()`);
    R.oyentes.nativeAction && R.oyentes.nativeAction({action: 'nada'}); await espera(1500);
    const vv = R.vivo[R.vivo.length - 1] || {}, vl = JSON.stringify([vv.next, vv.vivo, vv.rest]);
    ok('iPhone: la actividad en vivo usa las libras del ejercicio', /100 lb ×/.test(vl) && !/45[,.]36 kg/.test(vl), vl.slice(0, 300)); }
  // 1.14 (error grave visto por Eddy): al recargar la app por dentro, el enlace de arranque no vuelve a empezar la rutina siguiente
  { w.eval(`S.active=null; save(); while(MODALS.length) closeModal(); cerrarHasta(0); localStorage.removeItem('pfLaunchUrl');`); await espera(300);
    w.eval(`pfOpenUrl('pandariafit://entreno/vivo', true)`); await espera(400);
    ok('iPhone: tocar la actividad en vivo sin entreno en curso no empieza otro ni pregunta «¿Cómo llegas hoy?»', !w.eval(`!!S.active`) && !/Cómo llegas hoy/.test(w.eval(`(document.getElementById('modals')||{}).textContent`)), w.eval(`(document.getElementById('modals')||{}).textContent||''`).slice(0, 80));
    w.eval(`pfOpenUrl('pandariafit://entreno', true)`); await espera(1500);
    const n1 = w.eval(`(S.active?1:0)+MODALS.length`); w.eval(`S.active=null; save(); while(MODALS.length) closeModal(); cerrarHasta(0);`); await espera(300);
    w.eval(`pfOpenUrl('pandariafit://entreno', true)`); await espera(1500);
    ok('el enlace con el que se abrió la app se usa una sola vez (al recargarse no empieza otra rutina)', n1 > 0 && !w.eval(`!!S.active`) && !/Cómo llegas hoy/.test(w.eval(`(document.getElementById('modals')||{}).textContent`)), String(n1) + ' ' + w.eval(`JSON.stringify({a:!!S.active, m:(document.getElementById('modals')||{}).textContent.slice(0,120)})`)); }
  // 1.14 (error grave visto por Eddy): en iPhone la voz del entreno va por la voz de la app, que devuelve el volumen al terminar
  { w.eval(`S.settings.voice=true; speak('Descanso terminado')`); await espera(800);
    ok('iPhone: la voz del entreno usa la voz de la app (devuelve el volumen a la música al terminar)', R.voz.length > 0 && R.tts === 0 && /Descanso/.test(R.voz[R.voz.length - 1].texto || ''), JSON.stringify({voz: R.voz.length, tts: R.tts})); }
  w.eval(`S.active=null; save();`); await espera(1500);
  const v4 = R.vivo[R.vivo.length - 1] || {};
  ok('iPhone: al terminar el entreno, la actividad en vivo se cierra', v4.mode === 'none', JSON.stringify(v4).slice(0, 100));
  ok('iPhone: entreno en vivo sin errores', !errs.length, errs.join(' | ')); }

// iPhone: Ajustes › Widgets y actividades en vivo (diagnóstico)
{ const {w, R, errs} = await app('ios', true);
  w.eval(`A.tab('ajustes')`); await espera(300);
  const fila = !!w.document.querySelector('[data-a="pwDiag"]');
  ok('iPhone: en Ajustes está «Widgets y actividades en vivo»', fila, '');
  w.eval(`A.pwDiag()`); await espera(4500);
  const t = w.document.body.textContent;
  ok('iPhone: el diagnóstico se abre y dice si la app habla con los widgets', /habla con los widgets/.test(t), t.slice(-300));
  ok('iPhone: diagnóstico sin errores', !errs.length, errs.join(' | ')); }

console.log(res.join('\n'));
console.log(fallos ? `\n✗ ${fallos} fallos` : '\n✓ Todo correcto');
process.exit(fallos ? 1 : 0);
