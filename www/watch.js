/* ============ PandarIA Fit · Apple Watch (1.13) · lado del iPhone ============
   Solo en iPhone con el complemento nativo PFWatch (plugins/pandaria-watch). En Android y en la web no hace nada.
   - Manda al reloj tus rutinas (con las series que te sugiere PandarIA), el resumen del día, el idioma, si eres Premium y los ajustes.
   - Durante un entreno manda el estado en vivo (series, descanso) y recibe las órdenes del reloj: serie hecha, deshacer, +30 s, saltar…
     El iPhone manda: todo pasa por las mismas funciones de la app (completeSet, wkRestAdj…), así nada se guarda distinto.
   - Al empezar un entreno en el iPhone, abre la app del reloj (si lo tienes activado).
   - Ajustes › Salud › Apple Watch. */
(function(){
  const C = window.Capacitor;
  if (!C || !C.getPlatform || C.getPlatform() !== 'ios') return;
  const P = name => (C.Plugins && C.Plugins[name]) || (C.registerPlugin ? C.registerPlugin(name) : null);
  const W = P('PFWatch'); if (!W) return;
  const safe = fn => { try { const r = fn(); if (r && r.catch) r.catch(() => {}); return r; } catch(e){} };
  let EST = {soportado: false};
  const WS = () => (S.settings.watch = Object.assign({envivo: true, abrir: true, pulso: true, aviso10: true, grandes: false,
    sinIphone: false, rutinasReloj: 'plan', zonas: false, comidas: true, secciones: ['entreno','nutricion','agua','ayuno','mipandaria']}, S.settings.watch || {}));
  const prem = () => (typeof premOK === 'function' ? premOK() : false);
  const T = (es, en, pt) => (typeof tx === 'function' ? tx(es, en, {pt}) : es);

  /* ---------- Lo que se manda al reloj ---------- */
  function seriesDe(r, it){
    const ex = getEx(it.exId) || {}, porTiempo = ex.mode === 't';
    return (it.sets || []).filter(s => s.t !== 'c').map((s, i) => { let g = {}; try{ g = suggestSet(r, it, i) || {}; }catch(e){}
      return {kg: +(g.kg ?? s.kg ?? 0) || 0, reps: porTiempo ? (+(g.time ?? s.time ?? 30) || 30) : (+(g.reps ?? s.reps ?? 10) || 10), hecha: false}; });
  }
  function ultimaVez(r){ const s = S.sessions.filter(x => x.routineId === r.id).sort((a, b) => b.end - a.end)[0]; if (!s) return T('Nunca', 'Never', 'Nunca');
    const d = Math.floor((Date.now() - s.end) / 864e5); return d <= 0 ? T('Hoy', 'Today', 'Hoje') : d === 1 ? T('Ayer', 'Yesterday', 'Ontem') : T(`Hace ${d} días`, `${d} days ago`, `Há ${d} dias`); }
  function rutinaReloj(r){
    return {id: r.id, nombre: r.name, minutos: (typeof routineMinutes === 'function' ? routineMinutes(r) : 45) || 45, ultima: ultimaVez(r),
      ejercicios: r.items.filter(it => getEx(it.exId)).map(it => { const ex = getEx(it.exId);
        return {id: it.uid || it.exId, ex: ex.custom && ex.like ? ex.like : (ex.base || ex.id), nombre: trS(ex.n), series: seriesDe(r, it), descanso: +it.rest || 60, porTiempo: ex.mode === 't'}; })};
  }
  function resumen(){
    const o = {agua: 0, aguaObjetivo: 8, puntos: 0, puntosObjetivo: 150, racha: 0};
    try{ const c = calcNutrition(); if (c && c.kcal) o.kcalQuedan = Math.round(c.kcal - dayTotals(dayKey()).k); }catch(e){}
    try{ o.agua = Math.round(waterToday() / 250); o.aguaObjetivo = Math.max(1, Math.round(waterGoal() / 250)); }catch(e){}
    try{ const f = nut().fast; if (f && f.active && f.active.start){ o.ayunoInicio = f.active.start / 1000; o.ayunoHoras = f.active.goalH || 16; } }catch(e){}
    try{ const m = mpCalc(), d = m.dias[dayKey()]; o.puntos = d ? Math.round(d.total || 0) : 0; o.racha = m.racha || 0; }catch(e){}
    return o;
  }
  function contexto(){
    const w = WS(), rs = S.routines.filter(r => !r.archived && r.items && r.items.length);
    let hoy = null; try{ hoy = rutinaHoyPendiente(); }catch(e){}
    return {v: 1, idioma: (typeof LANG === 'function' ? LANG() : 'es'), premium: prem(), numerosGrandes: !!w.grandes, aviso10: !!w.aviso10, pulso: !!w.pulso,
      secciones: prem() ? w.secciones : ['entreno','nutricion','agua','ayuno','mipandaria'],
      hoy: hoy ? hoy.id : null, rutinas: rs.slice(0, 40).map(rutinaReloj), resumen: resumen()};
  }
  function enVivo(){
    const a = S.active; if (!a || !WS().envivo) return null;
    return {rid: a.routineId, nombre: a.name, inicio: a.start / 1000,
      ejercicios: a.items.filter(it => getEx(it.exId)).map(it => { const ex = getEx(it.exId), t = ex.mode === 't';
        return {id: it.uid, ex: ex.custom && ex.like ? ex.like : (ex.base || ex.id), nombre: trS(ex.n), descanso: +it.rest || 60, porTiempo: t,
          series: it.sets.map((s, i) => ({i, kg: +(s.kg ?? s.sk ?? s.tk ?? 0) || 0, reps: t ? (+(s.time ?? s.st ?? s.tt ?? 0) || 0) : (+(s.reps ?? s.sr ?? s.tr ?? 0) || 0), hecha: !!s.done, calent: s.t === 'c'}))}; }),
      descanso: a.rest && a.rest.end > Date.now() ? {fin: a.rest.end / 1000, total: a.rest.total} : null};
  }
  let ultC = '', ultA = '', tC = null, tA = null, activoAntes = false, inicioAntes = 0;
  function pedir(){
    // al terminar: ¿se guardó o se descartó? El reloj guarda su sesión de Salud solo si se guardó
    if (activoAntes && !S.active){ const guardado = S.sessions.some(x => x.start === inicioAntes);
      if (guardado && window.__pfRelojSesion){ const ss = S.sessions.find(x => x.start === inicioAntes); if (ss) ss.reloj = true; }
      const j = JSON.stringify({fin: guardado ? 'guardado' : 'descartado'}); ultA = j; safe(() => W.enVivo({json: j}));
      setTimeout(() => { window.__pfRelojSesion = false; }, 3000); }
    if (S.active) inicioAntes = S.active.start;
    clearTimeout(tA); tA = setTimeout(() => { const j = JSON.stringify(enVivo()); if (j !== ultA && !(j === 'null' && /"fin"/.test(ultA))){ ultA = j; safe(() => W.enVivo({json: j})); } }, 120);
    clearTimeout(tC); tC = setTimeout(() => { if (!EST.emparejado) return; const j = JSON.stringify(contexto()); if (j !== ultC){ ultC = j; safe(() => W.contexto({json: j})); } }, 1500);
    const ahora = !!S.active;
    if (ahora && !activoAntes && !window.__pfDesdeReloj && WS().abrir && EST.instalada) safe(() => W.abrirReloj({}));
    window.__pfDesdeReloj = false; activoAntes = ahora;
  }

  /* ---------- Órdenes del reloj ---------- */
  function orden(m){
    let o; try{ o = JSON.parse(m); }catch(e){ return; }
    // 1.13 · las órdenes que llegan tarde (se quedaron en cola con la app del iPhone cerrada) no se ejecutan: antes, un
    // «empezar» viejo podía arrancar un entreno solo, horas después. Las sesiones hechas en el reloj sí llegan siempre.
    // Solo se descartan las que no tienen sentido tarde (empezar, +30 s, saltar descanso); las series marcadas en el reloj
    // sin cobertura sí se guardan aunque lleguen después.
    if (o.t && ['empezar', 'mas30', 'saltarDescanso'].includes(o.c) && Date.now() - o.t * 1000 > 30000) return;
    const a = S.active;
    const it = a && o.uid ? a.items.find(x => x.uid === o.uid) : null, s = it && o.i != null ? it.sets[o.i] : null;
    switch (o.c){
      case 'hecha':
        if (!s || s.done) break;
        if (prem() && o.kg != null){ const ex = getEx(it.exId); if (ex.mode === 'p') s.kg = +o.kg; }
        // el tiempo que midió la cuenta atrás del reloj cuenta también en gratis (no es editar la serie)
        if (o.reps != null){ const ex = getEx(it.exId); if (ex.mode === 't') s.time = +o.reps; else if (prem()) s.reps = +o.reps; }
        if (a.timer && a.timer.uid === o.uid && a.timer.i === o.i) a.timer = null;
        completeSet(o.uid, o.i, true); break;
      case 'deshacer': if (s && s.done) A.wkCheck(o.uid + '|' + o.i); break;
      case 'corregir': if (s && prem()){ const ex = getEx(it.exId); if (o.kg != null && ex.mode === 'p') s.kg = +o.kg; if (o.reps != null){ if (ex.mode === 't') s.time = +o.reps; else s.reps = +o.reps; } save(); refreshTop(); } break;
      case 'anadirSerie': if (it && prem()) A.wkAddSet(o.uid); break;
      case 'borrarSerie': if (it && prem() && s && it.sets.length > 1){ it.sets.splice(o.i, 1); if (a.rest && a.rest.uid === o.uid) a.rest = null; save(); refreshTop(); } break;
      case 'mas30': A.wkRestAdj('30'); break;
      case 'saltarDescanso': A.wkRestAdj('skip'); break;
      // 1.13 · el reloj ya pregunta (Guardar / Guardar y actualizar la rutina / Descartar); sin modo, se abre la hoja del iPhone
      case 'terminar': if (a){
        if (o.modo === 'descartar'){ S.active = null; try{ closeRestOv(); }catch(e){} save(true); try{ releaseAwake(); }catch(e){} while (LAYERS.length && LAYERS[LAYERS.length - 1].t === 'workout') closeLayer(); toast(T('Entreno descartado desde el reloj', 'Workout discarded from your watch', 'Treino descartado pelo relógio')); }
        else if (o.modo === 'guardar' || o.modo === 'actualizar'){ while (MODALS.length) closeModal(); finishWorkout(o.modo === 'actualizar' ? 'update' : 'keep'); }
        else { if (!LAYERS.some(l => l.t === 'workout')) openLayer('workout'); A.wkFinish(); } } break;
      // 1.13 · entreno hecho solo con el reloj (sin el iPhone cerca): llega después y se guarda una sola vez
      case 'sesionReloj': guardarSesionReloj(o.s); break;
      case 'empezar': {
        const r = findR(o.rid); if (!r) break;
        // Gratis: solo con la app abierta en el iPhone (y el reloj conectado, que es por donde llega la orden)
        if (!prem() && document.visibilityState !== 'visible'){ safe(() => W.enVivo({json: JSON.stringify({aviso: T('Abre PandarIA en tu iPhone para empezar desde el reloj', 'Open PandarIA on your iPhone to start from your watch', 'Abra o PandarIA no iPhone para começar pelo relógio')})})); ultA = ''; break; }
        if (a && a.routineId !== o.rid){ ultA = ''; break; }      // ya hay otro entreno: el reloj lo vuelve a recibir
        // Seguridad: si PandarIA tiene que preguntar por una molestia antes de calcular los pesos, se responde en el iPhone
        const dolor = typeof dolorPendiente === 'function' ? (r.items || []).map(i => i.exId).find(dolorPendiente) : null;
        if (dolor){ safe(() => W.enVivo({json: JSON.stringify({aviso: T('PandarIA quiere preguntarte por una molestia: respóndele en el iPhone para empezar', 'PandarIA wants to ask about a discomfort: answer on your iPhone to start', 'O PandarIA quer perguntar sobre um incômodo: responda no iPhone para começar')})})); ultA = ''; break; }
        // Desde el reloj se empieza sin el «¿Cómo llegas hoy?» (es opcional y no se puede contestar en la muñeca)
        window.__pfDesdeReloj = true; (typeof _startWorkout === 'function' ? _startWorkout : A.startWorkout)(o.rid); break; }
      case 'hola': ultC = ''; ultA = ''; pedir(); break;
      // el reloj empezó su sesión de entreno: el pulso y las calorías los guarda él en Salud (el iPhone no escribe calorías estimadas)
      case 'sesion': window.__pfRelojSesion = !!o.on; if (a) a.reloj = true; break;
    }
    pedir();
  }

  // Sesión del reloj → historial (una sola vez por id; ya está en Salud, así que aquí no se escribe nada en Salud)
  function guardarSesionReloj(x){
    if (!x || !x.id || !Array.isArray(x.ejercicios)) return;
    const id = 'w_' + x.id; if (S.sessions.some(s => s.id === id || s.relojId === x.id)) return;
    const r = findR(x.rid);
    const items = x.ejercicios.map(e => {
      const ex = getEx(e.ex) || getEx(e.id) || null; const exId = ex ? ex.id : (r && (r.items.find(i => i.uid === e.id) || {}).exId);
      if (!exId) return null; const t = (getEx(exId) || {}).mode === 't';
      return {exId, note: '', sets: (e.series || []).filter(z => z.hecha).map(z => t ? {t: 'n', time: +z.reps || 0, done: true} : {t: z.calent ? 'c' : 'n', kg: +z.kg || 0, reps: +z.reps || 0, done: true})};
    }).filter(i => i && i.sets.length);
    if (!items.length) return;
    const ses = {id, relojId: x.id, reloj: true, routineId: r ? r.id : (x.rid || null), routineName: r ? r.name : (x.nombre || 'Apple Watch'), start: x.inicio * 1000, end: x.fin * 1000, intensity: 6, checkin: null, items, planned: items.map(i => i.exId), prs: []};
    try{ ses.vol = sessionVolume(ses); }catch(e){ ses.vol = 0; }
    S.sessions.push(ses); S.sessions.sort((p, q) => p.end - q.end); save(true);
    toast(T('Entreno del Apple Watch añadido al historial', 'Apple Watch workout added to your history', 'Treino do Apple Watch adicionado ao histórico'));
    try{ render(); }catch(e){}
  }
  window.PF_guardarSesionReloj = guardarSesionReloj;

  /* ---------- Ajustes › Salud › Apple Watch ---------- */
  function estadoTxt(){
    if (!EST.soportado || !EST.emparejado) return [T('No hay un Apple Watch emparejado', 'No Apple Watch paired', 'Nenhum Apple Watch emparelhado'), T('Empareja tu reloj en la app Watch del iPhone.', 'Pair your watch in the Watch app on your iPhone.', 'Emparelhe o relógio no app Watch do iPhone.'), 'x'];
    if (!EST.instalada) return [T('Tu reloj aún no tiene PandarIA', 'PandarIA isn’t on your watch yet', 'O PandarIA ainda não está no relógio'), T('App Watch del iPhone › Mi reloj › PandarIA Fit › Instalar.', 'Watch app on your iPhone › My Watch › PandarIA Fit › Install.', 'App Watch no iPhone › Meu relógio › PandarIA Fit › Instalar.'), 'info'];
    return [T('Apple Watch conectado', 'Apple Watch connected', 'Apple Watch conectado'), EST.alcanzable ? T('Al alcance ahora', 'In range now', 'Ao alcance agora') : T('Fuera de alcance: se pone al día al volver', 'Out of range: it catches up when it’s back', 'Fora de alcance: atualiza quando voltar'), 'check'];
  }
  SCREENS.reloj = () => {
    const w = WS(), pr = prem(), [t1, t2, ic] = estadoTxt();
    const tg = (k, l, d) => `<button class="srow" data-a="relojTog" data-v="${k}"><span class="grow"><div class="b">${l}</div>${d ? `<div class="xs mut">${d}</div>` : ''}</span><span class="toggle ${w[k] ? 'on' : ''}"></span></button>`;
    const pro = (k, l, d) => `<button class="srow" data-a="${pr ? 'relojPro' : 'pfPay'}" data-v="${k}"><span class="grow"><div class="b">${l}${pr ? '' : ' 🔒'}</div><div class="xs mut">${d}</div></span>${pr ? I('right', 16) : ''}</button>`;
    return lhdr('Apple Watch') + `<div class="lbody">
      <div class="card row" style="gap:12px;align-items:center"><span style="font-size:30px">⌚</span><div class="grow"><div class="b">${t1}</div><div class="xs mut">${t2}</div></div>${I(ic, 20)}</div>
      <div class="sec">${T('Con el iPhone', 'With your iPhone', 'Com o iPhone')}</div><div class="card" style="padding:4px 12px">
        ${tg('envivo', T('Entreno en vivo en el reloj', 'Live workout on your watch', 'Treino ao vivo no relógio'), T('Ejercicio, series y descanso en la muñeca', 'Exercise, sets and rest on your wrist', 'Exercício, séries e descanso no pulso'))}
        ${tg('abrir', T('Abrir el reloj al empezar', 'Open the watch when you start', 'Abrir o relógio ao começar'), T('Se abre solo al empezar un entreno aquí', 'It opens by itself when you start a workout here', 'Abre sozinho ao começar um treino aqui'))}
        ${tg('pulso', T('Pulso y calorías del reloj', 'Heart rate and calories from the watch', 'Pulso e calorias do relógio'), T('Se guardan en Salud con tu entreno (muy pronto)', 'Saved to Health with your workout (coming soon)', 'Salvos no Saúde com seu treino (em breve)'))}
        ${tg('aviso10', T('Aviso 10 s antes de acabar el descanso', 'Alert 10 s before rest ends', 'Aviso 10 s antes do fim do descanso'), T('Además de la vibración al terminar', 'Besides the vibration when it ends', 'Além da vibração ao terminar'))}
        ${tg('grandes', T('Números grandes', 'Large numbers', 'Números grandes'), T('Kilos y repeticiones más grandes durante el entreno', 'Bigger weight and reps during the workout', 'Quilos e repetições maiores durante o treino'))}</div>
      <div class="sec">Premium</div><div class="card" style="padding:4px 12px">
        ${pro('sinIphone', T('Entrenar sin el iPhone', 'Train without your iPhone', 'Treinar sem o iPhone'), T('Rutinas y sugerencias guardadas en el reloj', 'Routines and suggestions saved on the watch', 'Rotinas e sugestões salvas no relógio'))}
        ${pro('zonas', T('Zonas de pulso', 'Heart rate zones', 'Zonas de frequência cardíaca'), T('Cálculo y aviso al cambiar de zona', 'Calculation and alert when the zone changes', 'Cálculo e aviso ao mudar de zona'))}
        ${pro('comidas', T('Comidas en el reloj', 'Meals on the watch', 'Refeições no relógio'), T('Favoritas, recientes y más usadas', 'Favorites, recent and most used', 'Favoritas, recentes e mais usadas'))}
        ${pro('secciones', T('Secciones del reloj', 'Watch sections', 'Seções do relógio'), T('Cuáles se ven y en qué orden', 'Which ones show and in what order', 'Quais aparecem e em que ordem'))}
        ${pro('complicaciones', T('Complicaciones', 'Complications', 'Complicações'), T('Qué muestra cada esfera', 'What each watch face shows', 'O que cada mostrador mostra'))}</div>
      <p class="xs mut" style="line-height:1.5;margin-top:14px">${T('El reloj recibe tus rutinas y el resumen del día desde el iPhone. Tus datos se quedan en tus dispositivos.', 'The watch gets your routines and today’s summary from your iPhone. Your data stays on your devices.', 'O relógio recebe suas rotinas e o resumo do dia do iPhone. Seus dados ficam nos seus dispositivos.')}</p></div>`;
  };
  A.reloj = () => { safe(() => W.estado().then(e => { EST = e || EST; if (LAYERS.some(l => l.t === 'reloj')) renderLayers(); })); openLayer('reloj'); };
  A.relojTog = k => { const w = WS(); w[k] = !w[k]; save(); renderLayers(); ultC = ''; pedir(); };
  A.relojPro = () => toast(T('Muy pronto en el reloj', 'Coming soon to the watch', 'Em breve no relógio'));
  // fila «Apple Watch» en Ajustes › Salud, debajo de lo de Salud
  if (SCREENS.hcMenu){ const o = SCREENS.hcMenu, MARCA = '<p class="xs mut" style="line-height:1.5;margin-top:16px">';
    SCREENS.hcMenu = p => { const h = o(p), i = h.lastIndexOf(MARCA); if (i < 0) return h;
      const fila = `<div class="sec">Apple Watch</div><div class="card" style="padding:4px 12px"><button class="srow" data-a="reloj"><span class="grow"><div class="b">⌚ Apple Watch</div><div class="xs mut">${estadoTxt()[0]}</div></span>${I('right', 16)}</button></div>`;
      return h.slice(0, i) + fila + h.slice(i); }; }

  /* ---------- Arranque ---------- */
  function iniciar(){
    WS();
    safe(() => W.addListener('mensaje', e => e && e.m && orden(e.m)));
    safe(() => W.addListener('estado', e => { const antes = EST.alcanzable; EST = e || EST; if (EST.alcanzable && !antes){ ultC = ''; ultA = ''; } pedir(); }));
    safe(() => W.estado().then(e => { EST = e || EST; ultC = ''; pedir(); }));
    if (typeof save === 'function'){ const s0 = save; save = function(){ const r = s0.apply(this, arguments); pedir(); return r; }; }
    setInterval(pedir, 30000);   // el resumen del día (agua, ayuno, puntos) aunque no cambie nada más
    document.addEventListener('visibilitychange', () => { ultC = ''; pedir(); });
  }
  const listo = () => typeof S !== 'undefined' && S && S.settings && typeof SCREENS === 'object';
  const go = () => listo() ? iniciar() : setTimeout(go, 100);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  window.PF_watchDebug = () => ({contexto: contexto(), enVivo: enVivo(), EST});
})();
