// 1.13 · Intervalos y clases guiadas en el Apple Watch, complicaciones con nombre, ajustes del reloj sin «muy pronto»
// e historial de cambios propio en Android.
// - Lo que el iPhone manda al reloj durante unos intervalos (Tabata, AMRAP) y una clase guiada de yoga, en es/en/pt.
// - Las órdenes del reloj (pausa, saltar, +1 ronda, «Hecho») mueven la sesión del iPhone; las que llegan tarde no.
// - Al guardar o descartar los intervalos, el reloj recibe «guardado»/«descartado» con ivFin.
// Uso: node tests/reloj-fases.mjs
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const leer = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const html = leer('www/index.html'), nat = leer('www/native.js'), rel = leer('www/watch.js');
const espera = ms => new Promise(r => setTimeout(r, ms));
let ok = 0; const mal = [];
const t = (c, m) => { if (c) ok++; else mal.push(m); };

async function app(lang, {premium = false, plat = 'ios'} = {}){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => { const m = String(e.message || e); if (!/Not implemented/.test(m)) errs.push(m.slice(0, 200)); });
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
  const plug = new Proxy({}, {get: (tt, k) => k === 'then' ? undefined : (...a) => Promise.resolve(k === 'addListener' ? {remove(){}} : {})});
  w.Capacitor = {isNativePlatform: () => true, getPlatform: () => plat,
    Plugins: new Proxy({}, {get: (tt, k) => k === 'PFWatch' ? PFWatch : plug}), registerPlugin: k => k === 'PFWatch' ? PFWatch : plug};
  w.eval(`window.confetti=()=>{}; window.speak=()=>{}; S.settings.onboarded=true; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true}); S.settings.lang='${lang}'; S.settings.checkin=false;
    S.profile=Object.assign(S.profile||{},{name:'E',age:29,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]}); save(); applyLang&&applyLang(); render();`);
  if (premium) w.eval(`window.isPremium=()=>true;`);
  if (plat === 'ios') w.eval(nat);
  w.eval(rel);
  await espera(1200);
  return {w, R, errs, ord: async o => { R.oyentes.mensaje && R.oyentes.mensaje({m: JSON.stringify(o)}); await espera(300); },
    ult: () => R.vivo[R.vivo.length - 1]};
}
// palabras que solo son español (DESCANSO y POSTURA también se escriben así en portugués)
const ESX = {en: /[ñ¿¡]|\b(TRABAJO|DESCANSO|PREPÁRATE|Ronda|Tanda|POSTURA|Vuelta|repeticiones|Guarda o descarta)\b/, pt: /[ñ¿¡]|\b(TRABAJO|PREPÁRATE|Ronda|Tanda|Vuelta|repeticiones|Guarda o descarta|DESCANSA)\b/};

for (const lang of ['es', 'en', 'pt']){
  // ---------- Intervalos: Tabata ----------
  const {w, R, errs, ord, ult} = await app(lang);
  w.eval(`A.openIntervals(); A.intStart();`); await espera(500);
  let v = ult(), f = v && v.fases;
  t(f && f.tipo === 'intervalos' && f.fase === 'prep' && f.fin > Date.now() / 1000 && f.dur === 10, `${lang}: al empezar Tabata el reloj recibe la fase «prepárate» con su fin (${JSON.stringify(f)})`);
  t(f && f.ejercicio && f.ex && !f.ahora, `${lang}: en «prepárate» manda el primer ejercicio como siguiente`);
  if (lang !== 'es') t(f && !ESX[lang].test(f.etiqueta + ' ' + f.sub), `${lang}: textos de los intervalos sin español (${f && f.etiqueta} · ${f && f.sub})`);
  // saltar desde el reloj: pasa a trabajo
  await ord({c: 'ivSaltar', id: f.id, t: Date.now() / 1000}); await espera(300);
  f = ult().fases;
  t(f && f.fase === 'work' && /Ronda 1 de 8|Round 1 of 8|Rodada 1 de 8/.test(f.sub) && f.ahora, `${lang}: «Saltar» del reloj pasa a la primera ronda de trabajo (${f && f.sub})`);
  // una orden vieja (otra fase) no salta
  const i0 = w.eval('INT.i'); await ord({c: 'ivSaltar', id: 'viejo-0', t: Date.now() / 1000}); t(w.eval('INT.i') === i0, `${lang}: un «Saltar» de otra fase no hace nada`);
  await ord({c: 'ivSaltar', id: f.id, t: Date.now() / 1000 - 120}); t(w.eval('INT.i') === i0, `${lang}: un «Saltar» que llega tarde no hace nada`);
  // pausa y seguir
  await ord({c: 'ivPausa', pausa: true, id: f.id, t: Date.now() / 1000}); f = ult().fases;
  t(w.eval('!!INT.paused') && f.pausa != null && f.fin == null, `${lang}: «Pausa» del reloj pausa el iPhone y el reloj recibe lo que queda`);
  await ord({c: 'ivPausa', pausa: true, id: f.id, t: Date.now() / 1000}); t(w.eval('!!INT.paused'), `${lang}: una «Pausa» repetida no reanuda`);
  await ord({c: 'ivPausa', pausa: false, id: f.id, t: Date.now() / 1000}); f = ult().fases;
  t(!w.eval('!!INT.paused') && f.fin != null, `${lang}: «Seguir» reanuda`);
  // el cambio de fase por tiempo también llega (sin save)
  const n1 = R.vivo.length; w.eval(`INT.t0 = Date.now() - 25000;`); await espera(700);
  f = ult().fases; t(R.vivo.length > n1 && f.fase === 'rest', `${lang}: al acabar el tiempo, el reloj recibe el descanso (${f && f.fase})`);
  // terminar: espera a guardar → fin
  w.eval(`intFinish();`); await espera(500); f = ult().fases;
  t(f && f.fase === 'fin', `${lang}: al terminar, el reloj enseña «guarda o descarta en el iPhone»`);
  w.eval(`saveIntSession(S.intPend.session);`); await espera(700);
  v = R.vivo.find(x => x && x.ivFin); t(v && v.fin === 'guardado', `${lang}: al guardar, el reloj recibe «guardado» de los intervalos (${JSON.stringify(v)})`);
  t(!R.vivo.slice(R.vivo.indexOf(v) + 1).some(x => x === null), `${lang}: después del «guardado» no llega un «null» que lo pise`);
  // AMRAP: +1 ronda
  w.eval(`A.openIntervals(); pkP().cfg.fmt='amrap'; pkP().cfg.prep=0; A.intStart();`); await espera(400);
  f = ult().fases; t(f && f.amrap && f.fase === 'work', `${lang}: AMRAP llega con el botón de +1 ronda`);
  await ord({c: 'ivRonda', t: Date.now() / 1000}); t(w.eval('INT.rounds') === 1, `${lang}: «+1» del reloj suma una ronda`);
  // descartar: el reloj recibe «descartado»
  const n2 = R.vivo.length;
  w.eval(`intFinish(); delete S.intPend; save(true);`); await espera(600);
  v = R.vivo.slice(n2).find(x => x && x.ivFin); t(v && v.fin === 'descartado', `${lang}: al descartar, el reloj recibe «descartado»`);

  // ---------- Clase guiada de yoga ----------
  w.eval(`const r=newRoutine({name:'Yoga suave',tipo:'yoga',items:['yoga_perro','yoga_cobra','yoga_nino'].filter(id=>getEx(id)).map(id=>({exId:id,uid:uid(),rest:10,sets:[{t:'n',time:30,st:30}]}))}); S.routines.push(r); save(); window.__ry=r.id;`);
  w.eval(`_startWorkout(window.__ry); MODALS.length=0; renderModals();`); await espera(400);
  w.eval(`GUI=null; openLayer('guiado',{});`); await espera(500);
  v = ult(); f = v && v.fases;
  t(f && f.tipo === 'guiada' && f.clase === 'yoga' && v.ejercicios, `${lang}: la clase guiada llega al reloj con su fase y el entreno debajo (${JSON.stringify(f)})`);
  w.eval(`guiIr('pose', GUI.pasos[0].dur);`); await espera(300); f = ult().fases;
  t(f && f.fase === 'work' && /POSTURA 1 DE|POSE 1 OF/.test(f.etiqueta) && f.ahora, `${lang}: en la postura, la etiqueta dice «postura 1 de N» (${f && f.etiqueta})`);
  await ord({c: 'guiPausa', pausa: true, id: f.id, t: Date.now() / 1000}); t(w.eval('!!GUI.paused') && ult().fases.pausa != null, `${lang}: «Pausa» del reloj pausa la clase`);
  await ord({c: 'guiPausa', pausa: false, id: f.id, t: Date.now() / 1000});
  f = ult().fases; await ord({c: 'guiSaltar', id: f.id, t: Date.now() / 1000}); t(w.eval('GUI.k') === 1, `${lang}: «Saltar» del reloj pasa a la siguiente postura`);
  if (lang !== 'es') t(!ESX[lang].test(ult().fases.etiqueta + ' ' + ult().fases.sub), `${lang}: textos de la clase sin español`);
  // salir de la clase a la lista: el reloj vuelve al entreno normal (sin fases)
  w.eval(`GUI=null; S.active.guiadoFuera=true; closeLayer();`); await espera(500);
  v = ult(); t(v && v.ejercicios && !v.fases, `${lang}: al salir de la clase, el reloj vuelve al entreno de la lista`);
  if (errs.length) mal.push(`${lang}: errores de JavaScript: ${errs.join(' | ')}`);
}

// ---------- Ajustes › Salud › Apple Watch (iPhone) ----------
for (const lang of ['es', 'en', 'pt']){
  const {w} = await app(lang, {premium: true});
  w.eval(`openLayer('reloj');`); await espera(300);
  const txt = w.document.querySelector('#layers').textContent;
  t(!/muy pronto|coming soon|em breve/i.test(txt), `${lang}: la pantalla del reloj ya no dice «muy pronto»`);
  w.eval(`A.relojPro('complicaciones');`); await espera(300);
  const c = w.document.querySelector('#layers .layer:last-child'), ct = c ? c.textContent : '';
  const nombres = {es: ['Entreno de hoy', 'Agua', 'Ayuno', 'Puntos de Mi PandarIA', 'Racha', 'Resumen de PandarIA'], en: ['Today’s workout', 'Water', 'Fasting', 'Mi PandarIA points', 'Streak', 'PandarIA summary'], pt: ['Treino de hoje', 'Água', 'Jejum', 'Pontos do Mi PandarIA', 'Sequência', 'Resumo do PandarIA']}[lang];
  t(nombres.every(n => ct.includes(n)), `${lang}: «Complicaciones» abre la lista con las 6 y sus nombres`);
  t(/Editar|Edit/.test(ct), `${lang}: explica cómo ponerlas (mantener pulsada la esfera › Editar)`);
}

// ---------- Historial de cambios: cada sistema ve lo suyo ----------
for (const [plat, lang] of [['android', 'es'], ['android', 'en'], ['android', 'pt'], ['ios', 'es'], ['web', 'es']]){
  const {w} = await app(lang, {plat});
  w.eval(`openLayer('changelog',{});`); await espera(300);
  // 1.13.2: la primera tarjeta es la 1.13.2 (arreglos, en los dos sistemas). En Android la 1.13.1 (entrenos de Health Connect) va segunda;
  // en iPhone la 1.13.1 no sale (es solo de Android) y la 1.13 (Apple Watch) va segunda
  // 1.14: la primera tarjeta es la 1.14 (widgets y actividades en vivo); la 1.13.2 pasa a segunda y todo lo demás baja uno
  // 1.15: la primera tarjeta es la 1.15 (pesos, reloj y ayuno); el reloj solo sale en iPhone. Todo lo demás baja uno
  // 1.15.1: la primera tarjeta es la 1.15.1 (datos listos para la 2.0, deshacer, widgets; el reloj solo en iPhone) y la 1.15 pasa a segunda
  // 1.15.2: la primera tarjeta es la 1.15.2 (datos más protegidos y 7 días gratis, en los dos sistemas) y la 1.15.1 pasa a segunda
  // 1.15.3: la primera tarjeta es la 1.15.3 (ayuno solo para quien puede) y la 1.15.2 pasa a segunda
  // 1.15.4: la primera tarjeta es la 1.15.4 (consejos de ayuno) y la 1.15.3 pasa a segunda
  // 1.15.5: la primera tarjeta es la 1.15.5 (semana de descarga y seguridad) y la 1.15.4 pasa a segunda
  const cardsW = [...w.document.querySelectorAll('#layers .layer:last-child .card')], k155 = cardsW[0] ? cardsW[0].textContent : '';
  t(/v1\.15\.5/.test(k155) && {es: /Vuelves más fuerte de la semana de descarga/, en: /Come back stronger from your deload week/, pt: /Volte mais forte da semana de deload/}[lang].test(k155) && {es: /dolor de pecho/, en: /chest pain/, pt: /dor no peito/}[lang].test(k155) && (plat === 'ios' ? /Apple Watch/.test(k155) : !/Apple Watch/.test(k155)), `${plat} ${lang}: la 1.15.5 va primero y traducida`);
  const cardsX = cardsW.slice(1), k154 = cardsX[0] ? cardsX[0].textContent : '';
  t(/v1\.15\.4/.test(k154) && {es: /Consejos de ayuno más seguros/, en: /Safer fasting tips/, pt: /Dicas de jejum mais seguras/}[lang].test(k154) && {es: /sin peso anotado/, en: /left without a weight/, pt: /sem peso anotado/}[lang].test(k154) && {es: /modo hábitos/, en: /habits mode/, pt: /modo hábitos/}[lang].test(k154), `${plat} ${lang}: la 1.15.4 va primero y traducida`);
  const cardsY = cardsX.slice(1), k153 = cardsY[0] ? cardsY[0].textContent : '';
  t(/v1\.15\.3/.test(k153) && {es: /Más cuidado con el ayuno y los pesos/, en: /More care with fasting and weights/, pt: /Mais cuidado com o jejum e os pesos/}[lang].test(k153) && {es: /te baja el peso en vez de subirlo/, en: /lowers the weight instead of raising it/, pt: /diminui o peso em vez de aumentar/}[lang].test(k153) && {es: /menores de 18 años/, en: /under 18s/, pt: /menores de 18 anos/}[lang].test(k153), `${plat} ${lang}: la 1.15.3 va primero y traducida`);
  const cardsZ = cardsY.slice(1), k152 = cardsZ[0] ? cardsZ[0].textContent : '';
  t(/v1\.15\.2/.test(k152) && {es: /Tus datos, más protegidos/, en: /Your data, better protected/, pt: /Seus dados, mais protegidos/}[lang].test(k152) && {es: /7 días/, en: /7 days/, pt: /7 dias/}[lang].test(k152), `${plat} ${lang}: la 1.15.2 va primero y traducida`);
  const cardsA = cardsZ.slice(1), k151 = cardsA[0] ? cardsA[0].textContent : '';
  t(/v1\.15\.1/.test(k151) && {es: /Tus datos, listos para lo que viene/, en: /Your data, ready for what’s coming/, pt: /Seus dados, prontos para o que vem aí/}[lang].test(k151) && {es: /Temporada 0/, en: /Season 0/, pt: /Temporada 0/}[lang].test(k151) && (plat === 'ios' ? /reloj|watch|relógio/i.test(k151) : !/reloj|watch|relógio/i.test(k151)), `${plat} ${lang}: la 1.15.1 va primero, traducida («${k151.slice(0, 100)}»)`);
  const cardsT = cardsA.slice(1), k15 = cardsT[0] ? cardsT[0].textContent : '';
  t(/v1\.15/.test(k15) && {es: /Más fiable y más rápido/, en: /More reliable and faster/, pt: /Mais confiável e mais rápido/}[lang].test(k15) && (plat === 'ios' ? /reloj|watch|relógio/i.test(k15) : !/reloj|watch|relógio/i.test(k15)), `${plat} ${lang}: la 1.15 va primero, traducida, y el reloj solo sale en iPhone («${k15.slice(0, 100)}»)`);
  const cards0 = cardsT.slice(1), k0 = cards0[0] ? cards0[0].textContent : '';
  t(/v1\.14/.test(k0) && {es: /Widgets nuevos y tu entreno en la pantalla bloqueada/, en: /New widgets and your workout on the lock screen/, pt: /Widgets novos e seu treino na tela bloqueada/}[lang].test(k0) && (plat === 'ios' ? /reloj|watch|relógio/i.test(k0) : !/reloj|watch|relógio/i.test(k0)), `${plat} ${lang}: la 1.14 va primero, traducida, y el reloj solo sale en iPhone («${k0.slice(0, 100)}»)`);
  const cards = cards0.slice(1), c0 = cards[0] ? cards[0].textContent : '', c1 = cards[1] ? cards[1].textContent : '';
  const todoCards = cards.map(c => c.textContent).join(' ');
  t(/v1\.13\.2/.test(c0) && {es: /Arreglos en entrenos, ayuno y Mi PandarIA/, en: /Fixes for workouts, fasting and Mi PandarIA/, pt: /Correções em treinos, jejum e Mi PandarIA/}[lang].test(c0), `${plat} ${lang}: la 1.13.2 va primero, traducida («${c0.slice(0, 100)}»)`);
  const card = cards.find(c => /v1\.13(?!\.)/.test(c.textContent)), tx = card ? card.textContent : '';
  if (plat === 'ios') t(/Apple Watch/.test(tx) && /v1\.13(?!\.)/.test(c1) && !/v1\.13\.1/.test(todoCards), `ios: la 1.13 va segunda y habla del Apple Watch; la 1.13.1 (solo Android) no sale`);
  else {
    t(/v1\.13\.1/.test(c1) && {es: /Entrenos de otras apps en tu historial/, en: /Workouts from other apps in your history/, pt: /Treinos de outros apps no seu histórico/}[lang].test(c1) && /Health Connect/.test(c1), `${plat} ${lang}: la 1.13.1 va segunda, traducida, con los entrenos de Health Connect («${c1.slice(0, 100)}»)`);
    t(!/Apple Watch|iPhone|relógio|reloj/.test(tx), `${plat} ${lang}: la 1.13 no habla del reloj ni del iPhone («${tx.slice(0, 120)}»)`);
    t({es: /Ciencia al día/, en: /Up-to-date science/, pt: /Ciência em dia/}[lang].test(tx), `${plat} ${lang}: la 1.13 de Android tiene su título traducido («${tx.slice(0, 80)}»)`);
  }
  const todo = w.document.querySelector('#layers .layer:last-child').textContent;
  if (plat !== 'ios') t(!/(^|•)\s*En iPhone|In iPhone|On iPhone|No iPhone/.test(todo), `${plat} ${lang}: el historial no enseña cosas «solo de iPhone»`);
}

if (mal.length){ console.log(`✗ ${mal.length} fallo(s) · ${ok} bien`); mal.forEach(m => console.log('  ' + m.slice(0, 300))); process.exit(1); }
console.log(`✓ Todo correcto · ${ok} comprobaciones`); process.exit(0);
