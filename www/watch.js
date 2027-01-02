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
  // 1.13 · zonas de pulso (Premium): encendidas por defecto una vez (antes se guardaba «false» sin poder cambiarlo)
  function wsMigrar(){ const w = WS(); if (!w.zv){ w.zv = 1; w.zonas = true; } return w; }
  // Pulso máximo: el tuyo si lo pusiste o la fórmula de Tanaka (2001): 208 − 0,7 × edad.
  // Con pulso en reposo (el tuyo o el de Salud) las zonas salen por el método de Karvonen (reserva de frecuencia cardíaca).
  const ZPCT = [0.5, 0.6, 0.7, 0.8, 0.9];
  function zonasCalc(){
    const w = WS(), edad = +((S.profile || {}).age) || 30;
    const auto = Math.round(208 - 0.7 * edad), max = +w.fcMax > 100 ? Math.round(+w.fcMax) : auto;
    const rSalud = typeof window.PF_pulsoReposo === 'function' ? window.PF_pulsoReposo() : null;
    const reposo = +w.fcReposo > 25 ? Math.round(+w.fcReposo) : (rSalud || null);
    const lim = ZPCT.map(p => Math.round(reposo && reposo < max - 20 ? reposo + p * (max - reposo) : p * max));
    return {max, auto, reposo, rSalud, metodo: reposo && reposo < max - 20 ? 'karvonen' : 'max', lim};
  }
  const T = (es, en, pt) => (typeof tx === 'function' ? tx(es, en, {pt}) : es);

  /* ---------- Lo que se manda al reloj ---------- */
  // 1.14 · cada ejercicio lleva su unidad (kg o lb): se puede elegir libras solo en un ejercicio
  const lbDe = it => { try{ return typeof exUnit === 'function' ? exUnit(it.exId) === 'lb' : (S.settings.unit === 'lb'); }catch(e){ return false; } };
  const descR = r => { try{ return typeof enDescarga === 'function' && enDescarga(r); }catch(e){ return false; } };
  // 27 dic (Eddy): también cuántos días quedan
  const DESC = () => { const t = T('Semana de descarga', 'Deload week', 'Semana de deload'); let d = null; try{ d = descInfo(); }catch(e){} return d ? t + ' · ' + (d.dias <= 1 ? T('último día', 'last day', 'último dia') : T(`${d.dias} días`, `${d.dias} days`, `${d.dias} dias`)) : t; };
  function seriesDe(r, it){
    const ex = getEx(it.exId) || {}, porTiempo = ex.mode === 't';
    let L = (it.sets || []).filter(s => s.t !== 'c');
    // 26 dic: en la semana de recuperación, una serie menos, igual que en el iPhone (el reloj solo bajaba el peso)
    if (descR(r) && L.length >= kb('descarga').quitaSerie) L = L.slice(0, -1);
    return L.map(s => { let g = {}; try{ g = suggestSet(r, it, it.sets.indexOf(s)) || {}; }catch(e){}
      return {kg: +(g.kg ?? s.kg ?? 0) || 0, reps: porTiempo ? (+(g.time ?? s.time ?? 30) || 30) : (+(g.reps ?? s.reps ?? 10) || 10), hecha: false}; });
  }
  function ultimaVez(r){ const s = S.sessions.filter(x => x.routineId === r.id).sort((a, b) => b.end - a.end)[0]; if (!s) return T('Nunca', 'Never', 'Nunca');
    const d = Math.floor((Date.now() - s.end) / 864e5); return d <= 0 ? T('Hoy', 'Today', 'Hoje') : d === 1 ? T('Ayer', 'Yesterday', 'Ontem') : T(`Hace ${d} días`, `${d} days ago`, `Há ${d} dias`); }
  function rutinaReloj(r){
    return {id: r.id, nombre: trS(r.name), minutos: (typeof routineMinutes === 'function' ? routineMinutes(r) : 45) || 45, ultima: ultimaVez(r), ...(descR(r) ? {desc: DESC()} : {}),
      ejercicios: r.items.filter(it => getEx(it.exId)).map(it => { const ex = getEx(it.exId);
        return {id: it.uid || it.exId, ex: ex.custom && ex.like ? ex.like : (ex.base || ex.id), nombre: trS(ex.n), series: seriesDe(r, it), descanso: +it.rest || 60, porTiempo: ex.mode === 't', lb: lbDe(it)}; })};
  }
  function resumen(){
    const o = {agua: 0, aguaObjetivo: 8, puntos: 0, puntosObjetivo: 150, racha: 0};
    // las calorías que quedan (frente al objetivo) son Premium, como en el iPhone; gratis ve lo que lleva comido
    // auditoría 1.13: en modo hábitos (sin calorías ni números) el reloj no recibe calorías en el resumen
    try{ if (!(typeof habitos === 'function' && habitos())){ o.kcalHoy = Math.round(dayTotals(dayKey()).k); const c = calcNutrition(); if (prem() && c && c.kcal) o.kcalQuedan = Math.round(c.kcal - o.kcalHoy); } }catch(e){}
    try{ o.agua = Math.round(waterToday() / 250); o.aguaObjetivo = Math.max(1, Math.round(waterGoal() / 250)); }catch(e){}
    try{ const f = nut().fast; if (f && f.active && f.active.start){ o.ayunoInicio = f.active.start / 1000; o.ayunoHoras = +f.active.goalH || 0; } }catch(e){}
    try{ const m = mpCalc(), d = m.dias[dayKey()]; o.puntos = d ? Math.round(d.total || 0) : 0; o.racha = m.racha || 0; }catch(e){}
    return o;
  }
  /* ---------- 1.13 · Agua, ayuno y nutrición en el reloj (fases 3 y 4) ---------- */
  const hechos = () => (S.watchHechos = Array.isArray(S.watchHechos) ? S.watchHechos : []);
  const yaHecho = id => !!id && hechos().includes(id);
  const marcar = id => { if (!id) return; const H = hechos(); if (H.includes(id)) return; H.push(id); if (H.length > 300) H.splice(0, H.length - 300); };
  /* 2.0 (Eddy, 24 dic) · Cada orden del reloj llega y se confirma: el reloj la repite hasta ver su id en «confirmadas» y el iPhone la
     guarda en una cola propia (complemento PFWatch) hasta que se aplica, aunque la app esté cerrada. Si no se puede hacer, va en
     «rechazos» con el motivo, y el reloj lo enseña. */
  const rechazos = () => (S.watchRech = (Array.isArray(S.watchRech) ? S.watchRech : []).filter(x => x && Date.now() - x.t < 864e5).slice(-8));
  const rechazar = (id, txt) => { if (!id){ avisoReloj(txt); return; } if (yaHecho(id)) return; marcar(id); rechazos().push({id, txt, t: Date.now()}); };
  const DURAS = ['agua', 'aguaDeshacer', 'comida', 'comidaDeshacer', 'diaCalor', 'ayunoEmpezar', 'ayunoTerminar', 'ayunoPlan', 'mpExtraHecho', 'comidaVoz', 'salPausa', 'salFin', 'salSigo', 'ivGuardar', 'ivDescartar'];
  // 2 ene: guardar o descartar al terminar (salida con GPS, intervalos) también se confirma; los relojes de antes las mandan sin «fin»
  const claveOrden = o => o && /^sal/.test(o.c) && !o.sal || o && /^iv(Guardar|Descartar)$/.test(o.c) && !o.fin ? null : o && DURAS.includes(o.c) && o.id ? String(o.id) : o && o.c === 'sesionReloj' && o.s && o.s.id ? 's:' + o.s.id : null;
  function aguaReloj(){
    const n = nut(), k = dayKey(), V = (typeof vasos === 'function' ? vasos() : [{n: 'Vaso', ml: 250}]);
    let ml = 0, meta = 2000; try{ ml = Math.round(waterToday(k)); meta = Math.round(waterGoal()); }catch(e){}
    const log = ((n.waterLog || {})[k] || []);
    const vN = typeof vasoN === 'function' ? vasoN : trS;
    const o = {ml, meta, vaso: {n: vN(V[0].n), ml: +V[0].ml || 250}, recipientes: V.slice(0, 6).map(v => ({n: vN(v.n), ml: +v.ml || 0})).filter(v => v.ml > 0),
      calor: !!(n.waterExtra && n.waterExtra[k]), hechos: log.filter(x => x.w).map(x => x.w).slice(-20)};
    try{ const M = mascNativa(k); if (M) o.masc = {id: M.id, n: M.n, oro: M.oro, lvl: M.lvl, capas: M.capas}; }catch(e){}   // 2.0 · tu mascota, llenándose
    // Premium: otras bebidas (cuentan como agua igual que en el iPhone): las que más tomas y unas básicas
    if (prem() && typeof isDrink === 'function'){
      const vistas = [], ya = new Set(), dd = nd().diario || {};
      Object.keys(dd).sort().reverse().slice(0, 30).forEach(d => (dd[d] || []).slice().reverse().forEach(e => { if (ya.has(e.fid)) return; const f = alimGet(e.fid); if (isDrink(f)){ ya.add(e.fid); vistas.push(f); } }));
      ['14209', '14355', '01077', '09206', '12119'].forEach(id => { const f = alimGet(id); if (f && !ya.has(id)){ ya.add(id); vistas.push(f); } });
      o.bebidas = vistas.slice(0, 8).map(alimReloj).filter(Boolean);
    }
    return o;
  }
  function ayunoReloj(){
    const f = nut().fast || {};
    const planes = Object.entries(typeof FAST_PLANS === 'object' ? FAST_PLANS : {}).filter(([k, v]) => k !== '5:2' && (v.h == null || v.h < 20)).map(([k, v]) => ({k, n: k === 'libre' ? T('Libre', 'Free', 'Livre') : v.n, h: v.h || 0}));
    return {puede: !!f.screened && !f.blocked, plan: f.plan || '14:10', planN: f.plan === 'libre' ? T('Libre', 'Free', 'Livre') : ((FAST_PLANS[f.plan] || {}).n || f.plan || ''),
      inicio: f.active && f.active.start ? f.active.start / 1000 : null, metaH: f.active ? (f.active.goalH || 0) : ((FAST_PLANS[f.plan] || {}).h || 0), planes};
  }
  function alimReloj(f){
    // dos raciones de la casa + «100 g» (siempre, para elegir gramos con la corona). «k» = la ración tal cual la guarda la app.
    if (!f) return null; const P = (f.por || []).slice(0, 2).concat([['100 g', 100]]);
    return {id: f.id, n: trS(f.n), pors: P.map(([l, g]) => ({l: l === '100 g' ? l : trS(l), k: l, g: +g})), k: +f.k || 0, p: +f.p || 0, c: +f.c || 0, g: +f.g || 0};
  }
  function nutricionReloj(){
    const k = dayKey(), T0 = dayTotals(k), items = dayItems(k);
    const o = {kcal: Math.round(T0.k), p: Math.round(T0.p), c: Math.round(T0.c), g: Math.round(T0.g),
      comidas: MEALS.map(([m, nom]) => { const L = items.filter(e => e.m === m); return {k: m, n: trS(nom), kcal: Math.round(L.reduce((a, e) => a + (+e.k || 0), 0)), num: L.length}; }),
      ahora: typeof mealNow === 'function' ? mealNow() : 'almuerzo', hechos: items.filter(e => e.w).map(e => e.w).slice(-20)};
    // modo hábitos: el reloj no recibe calorías ni macros (solo qué se comió)
    if (typeof habitos === 'function' && habitos()){ Object.assign(o, {habitos: true, kcal: 0, p: 0, c: 0, g: 0}); o.comidas.forEach(c => { c.kcal = 0; }); }
    if (prem() && WS().comidas !== false){
      if (!o.habitos) try{ const c = calcNutrition(); if (c && c.kcal) Object.assign(o, {meta: Math.round(c.kcal), metaP: Math.round(c.prot), metaC: Math.round(c.carbs), metaG: Math.round(c.fat)}); }catch(e){}
      // apuntar comidas desde el reloj (Premium): favoritas, recientes y más usadas (unas 30 en total, sin repetir)
      const n = nd(), cuenta = {}; Object.keys(n.diario || {}).filter(d => d >= dayKey(Date.now() - 60 * 864e5)).forEach(d => (n.diario[d] || []).forEach(e => { cuenta[e.fid] = (cuenta[e.fid] || 0) + 1; }));
      const fav = (n.fav || []).map(alimGet).filter(Boolean).slice(0, 12);
      const rec = (typeof alimRecent === 'function' ? alimRecent() : []).slice(0, 12);
      const mas = Object.keys(cuenta).sort((a, b) => cuenta[b] - cuenta[a]).map(alimGet).filter(Boolean).slice(0, 12);
      const todos = {}; [...fav, ...rec, ...mas].forEach(f => { if (!todos[f.id] && Object.keys(todos).length < 30) todos[f.id] = alimReloj(f); });
      o.alimentos = Object.values(todos).filter(Boolean);
      o.fav = fav.map(f => f.id).filter(id => todos[id]); o.rec = rec.map(f => f.id).filter(id => todos[id]); o.mas = mas.map(f => f.id).filter(id => todos[id]);
    }
    return o;
  }
  const vasoReloj = () => { try{ return Math.round(+vasos()[0].ml) || 250; }catch(e){ return 250; } };
  // Agua desde el reloj: con su hora real (si llega tarde, cuenta a la hora en que se apuntó) y su id para no repetirla
  function aguaDesdeReloj(o){
    if (yaHecho(o.id)) return; const ml = Math.min(3000, Math.round(+o.ml || 0)); if (!(ml > 0)) return;
    const t = o.t ? Math.min(Date.now(), o.t * 1000) : Date.now();
    if (ml !== vasoReloj() && !prem()) return;   // gratis: solo el vaso configurado
    wAdd(ml, t, o.nom ? String(o.nom).slice(0, 18) : null);
    const L = (nut().waterLog || {})[dayKey(t)] || []; const x = L.slice().reverse().find(e => e.t === t && e.ml === ml && !e.w); if (x) x.w = o.id;
    marcar(o.id); save();
  }
  function aguaDeshacerReloj(o){
    const n = nut(); for (const k of Object.keys(n.waterLog || {})){ const L = n.waterLog[k]; const i = L.findIndex(e => e.w && e.w === o.ref);
      if (i >= 0){ const x = L.splice(i, 1)[0]; n.water[k] = Math.max(0, (n.water[k] || 0) - x.ml); save(); render.keep = true; render(); return; } }
    marcar(o.ref);   // 2.0: si «Deshacer» llega antes que su vaso, ese vaso ya no se suma
  }
  function comidaDesdeReloj(o){
    if (!prem() || yaHecho(o.id)) return; const f = alimGet(o.fid); if (!f) return;
    const gr = Math.max(1, Math.min(3000, +o.gr || 0)), t = o.t ? Math.min(Date.now(), o.t * 1000) : Date.now(), k = dayKey(t);
    const m = MEALS.some(x => x[0] === o.m) ? o.m : mealNow();
    const e = Object.assign(alimMac(f, gr), {id: uid(), fid: f.id, n: f.n, gr: Math.round(gr * 10) / 10, por: o.por && o.por !== '100 g' ? o.por : null, q: o.por && o.por !== '100 g' ? (+o.q || 1) : null, m, t, w: o.id});
    const n = nd(); n.diario[k] = (n.diario[k] || []).concat([e]); marcar(o.id); save();
    try{ if (typeof diarioAdded === 'function') diarioAdded(k, [e]); }catch(err){}
    render.keep = true; render();
  }
  function comidaDeshacerReloj(o){
    const n = nd(); for (const k of Object.keys(n.diario || {})){ const L = n.diario[k]; const i = L.findIndex(e => e.w && e.w === o.ref);
      if (i >= 0){ L.splice(i, 1); if (!L.length) delete n.diario[k]; save(); render.keep = true; render(); return; } }
    marcar(o.ref);
  }
  const avisoReloj = txt => { safe(() => W.enVivo({json: JSON.stringify({aviso: txt})})); ultA = ''; };
  // El ayuno que se empezó en el reloj y necesita una pregunta antes (peso bajo, comer poco): se hace en el iPhone en cuanto se vea,
  // y si dice que sí empieza a la hora en que se tocó en el reloj. Pasada 1 hora ya no se pregunta.
  function ayunoPendiente(){
    const p = S.watchAyuno; if (!p || document.hidden) return;
    if (Date.now() - p.t > 36e5 || nut().fast.active){ delete S.watchAyuno; save(); return; }
    if (MODALS.length || S.active || (typeof INT !== 'undefined' && INT)) return;
    delete S.watchAyuno; save();
    fastRiesgoAntes(() => { const f = nut().fast; if (f.active) return; delete f.deshacer; f.active = {start: ayunoInicioLibre(p.t), goalH: (FAST_PLANS[f.plan] || {}).h || null}; save(); render.keep = true; render(); });
  }
  window.PF_ayunoPendiente = ayunoPendiente;
  function ayunoEmpezarReloj(o){
    if (yaHecho(o.id)) return; const f = nut().fast;
    if (!f.screened || f.blocked){ rechazar(o.id, T('Configura el ayuno en el iPhone para poder empezarlo desde el reloj', 'Set up fasting on your iPhone to start it from your watch', 'Configure o jejum no iPhone para começar pelo relógio')); return; }
    if (f.active){ marcar(o.id); return; }
    // auditoría 2: menor de 18, embarazo, TCA o IMC bajo → no se empieza desde el reloj
    let veto = null; try{ veto = typeof ayunoVetado === 'function' ? ayunoVetado() : null; }catch(e){}
    if (veto){ rechazar(o.id, veto === 'menor' ? T('El ayuno no se recomienda en menores de 18 años', 'Fasting is not recommended for under-18s', 'O jejum não é recomendado para menores de 18 anos') : veto === 'emb' ? T('En el embarazo o la lactancia no se recomienda ayunar', 'Fasting is not recommended during pregnancy or breastfeeding', 'Na gravidez ou na amamentação não se recomenda jejuar') : T('Por tu perfil, el ayuno no es recomendable sin supervisión', 'Given your profile, fasting is not advisable without supervision', 'Pelo seu perfil, o jejum não é recomendável sem supervisão')); return; }
    // si PandarIA tiene que avisar antes (embarazo o poco peso / comer poco), se responde en el iPhone
    let riesgo = false; try{ riesgo = (typeof embarazada === 'function' && embarazada()) || (typeof riesgoPeso === 'function' && !!riesgoPeso()); }catch(e){}
    if (riesgo){ rechazar(o.id, T('PandarIA quiere comentarte algo antes de ayunar: ábrelo en el iPhone', 'PandarIA wants to tell you something before fasting: open it on your iPhone', 'O PandarIA quer te dizer algo antes do jejum: abra no iPhone')); S.watchAyuno = {t: o.t ? Math.min(Date.now(), o.t * 1000) : Date.now()}; ayunoPendiente(); return; }
    const t = (typeof ayunoInicioLibre === 'function' ? ayunoInicioLibre : x => x)(o.t ? Math.min(Date.now(), o.t * 1000) : Date.now());
    // si «Terminar» llegó antes que este «Empezar» (se cruzaron por el camino), el ayuno entra ya terminado
    if (S.watchFin > t){ const end = S.watchFin, el = (end - t) / 36e5, h = (FAST_PLANS[f.plan] || {}).h || null; delete S.watchFin; fastHistAdd({start: t, end, goalH: h, ok: !h || el >= h}); marcar(o.id); save(); render.keep = true; render(); return; }
    delete S.watchFin;
    delete f.deshacer; f.active = {start: t, goalH: (FAST_PLANS[f.plan] || {}).h || null}; marcar(o.id); save(); render.keep = true; render();
  }
  function ayunoTerminarReloj(o){
    if (!prem() || yaHecho(o.id)) return; const f = nut().fast, a = f.active; if (!a){ if (o.t) S.watchFin = o.t * 1000; marcar(o.id); return; }
    const end = o.t ? Math.max(a.start, Math.min(Date.now(), o.t * 1000)) : Date.now(), el = (end - a.start) / 3600000;
    if (el >= (typeof FAST_MIN_H === 'number' ? FAST_MIN_H : 1)){ if (typeof window.fastHistAdd === 'function') window.fastHistAdd({start: a.start, end, goalH: a.goalH, ok: !a.goalH || el >= a.goalH}); else { f.history.push({start: a.start, end, goalH: a.goalH, ok: !a.goalH || el >= a.goalH}); f.history = f.history.slice(-1100); } }
    f.active = null; f.deshacer = {a: {start: a.start, goalH: a.goalH}, end, guardado: el >= 1}; marcar(o.id); save(); render.keep = true; render();
  }
  /* ---------- 1.13 · Mi PandarIA en el reloj (fase 5) ---------- */
  const mpTx = a => (typeof mpL === 'function' ? mpL(a) : a[0]);
  function mpConfig(x){
    const c = Object.assign(intDefaults(), {fmt: 'hiit', sets: 1, setRest: 60, prep: 10}, x.cfg, {ex: x.exOk.slice(0, x.cfg.rounds || 8)});
    return c;
  }
  const exReloj = id => { const ex = getEx(id); return ex ? (ex.custom && ex.like ? ex.like : (ex.base || ex.id)) : id; };
  function mpFases(x){
    const c = mpConfig(x);
    return intPhases(c).map(f => ({t: f.type, s: f.dur, ex: f.ex ? exReloj(f.ex) : null, n: f.ex && getEx(f.ex) ? trS(getEx(f.ex).n) : '', reps: f.emom ? c.emomReps : null}));
  }
  function mpReloj(){
    if (typeof mpCalc !== 'function') return null;
    const o = {visible: typeof mpVisible === 'function' ? mpVisible() : true, abierta: typeof mpAbierta === 'function' ? mpAbierta() : true};
    if (!o.visible) return o;
    if (!o.abierta){ const p = mpProgreso(); o.prog = {ent: p.ent, dias: p.dias}; return o; }
    if (typeof mpTerminada === 'function' && mpTerminada()){ o.terminada = true; return o; }
    const C = mpCalc(), R = mpRango(C.total), hoy = dayKey(), d = C.dias[hoy] || {total: 0, P: {}, acts: []}, Tp = mpTemp(hoy);
    Object.assign(o, {rango: {r: R.r, nivel: R.nivel, txt: R.txt, color: R.color, pct: Math.max(0, Math.min(100, R.pct)), falta: R.falta, sig: R.sigTxt},
      total: C.total, base: d.base || 0, puntos: d.total || 0, max: MP_PTS.max, racha: C.racha || 0, mejor: C.mejor || 0,
      temporada: Tp ? {n: mpTx(Tp.n), dias: Math.max(0, mpEntre(hoy, Tp.b))} : null});
    if (typeof pasosFuera === 'function'){ const p = pasosFuera(); if (p) o.pasos = p; }   // 2.0 · ronda 2
    // las actividades de hoy: gratis ve la suya (segura) con candado; Premium las 2 a su medida y las empieza en el reloj
    let ex = []; try{ ex = mpExtrasDe(hoy); }catch(e){}
    o.actividades = ex.map(x => { const a = {k: x.k, n: mpTx(x.n), min: x.min, hecha: (d.acts || []).includes(x.k)}; if (prem()) a.fases = mpFases(x); return a; });
    // misiones con su progreso (Premium): lo de hoy y los retos de la semana, el mes y la temporada
    if (prem()){
      // 2.0 (Eddy, 24 dic): la misma lista que el iPhone, con los mismos puntos (mpMisiones)
      const M = mpMisiones(C, hoy), limpio = t => { const e = document.createElement('i'); e.innerHTML = t; return e.textContent; };
      o.hoy = M.lista.map(x => ({k: x.k, n: limpio(x.t), pts: x.pts, ok: !!x.ok}));
      if (M.otros.length) o.otros = M.otros.map(([n, v]) => `${n} +${v}`).join(' · ');
      o.retos = (C.retos || []).map(x => ({id: x.id, tipo: x.tipo, t: mpTx(x.t), v: x.v, meta: x.meta, ok: !!x.ok, bono: x.bono}));
      // 1.14 · Liga (tu semana frente a tu media) y entrenos de la semana, para las complicaciones Premium del reloj
      const w = (C.semanas || [])[(C.semanas || []).length - 1];
      if (w) o.liga = {pct: w.media ? Math.round((w.pts / w.media - 1) * 100) : null, pts: w.pts, media: w.media || null};
      const lun = dayKey(weekKey(Date.now())); let ent = 0; for (let i = 0; i < 7; i++){ const x = C.dias[mpSum(lun, i)]; if (x && x.norm) ent++; }
      o.semana = {ent, meta: (S.plan && S.plan.days && S.plan.days.length) || 0};
    }
    return o;
  }
  const puntosHoy = () => { try{ const d = mpCalc().dias[dayKey()]; return d ? (d.total || 0) : 0; }catch(e){ return 0; } };
  // Actividad de Mi PandarIA hecha en el reloj (Premium): llega con su id y se guarda una vez, como en el iPhone
  function mpExtraDesdeReloj(o){
    if (!o || !o.id || yaHecho(o.id) || !prem()) return;
    const sid = 'w_' + o.id; if (S.sessions.some(x => x.id === sid || x.relojId === o.id)){ marcar(o.id); return; }
    const x = mpExtrasPosibles().find(e => e.k === o.k); if (!x){ marcar(o.id); return; }
    const c = mpConfig(x), plan = intPhases(c).filter(f => f.type === 'work').reduce((a, f) => a + f.dur, 0);
    const start = Math.round((+o.inicio || Date.now() / 1000) * 1000), end = Math.max(start + 1000, Math.round((+o.fin || Date.now() / 1000) * 1000)), work = Math.max(0, Math.round(+o.work || 0));
    const by = {}; (o.ejercicios || []).forEach(e => { const id = getEx(e.ex) ? e.ex : null; if (id && +e.s > 0) (by[id] = by[id] || []).push({t: 'n', time: Math.round(+e.s), done: true}); });
    const antes = puntosHoy();
    const ses = {id: sid, relojId: o.id, relojAW: true, routineId: '__int', routineName: 'Mi PandarIA · ' + mpTx(x.n), start, end, intensity: 6,
      items: Object.entries(by).map(([exId, sets]) => ({exId, note: '', sets})), prs: [], vol: 0, int: {fmt: c.fmt, rounds: null, work}, mp: {k: x.k, day: dayKey(start), ok: work >= plan * 0.8}};
    const dr = datosReloj(o.datos); if (dr) ses.relojDatos = dr;
    S.sessions.push(ses); S.sessions.sort((p, q) => p.end - q.end); marcar(o.id); save(true);
    try{ checkAch(); }catch(e){}
    toast(T('Actividad de Mi PandarIA hecha en el Apple Watch', 'Mi PandarIA activity done on Apple Watch', 'Atividade do Mi PandarIA feita no Apple Watch'));
    try{ render(); }catch(e){}
    mandarRes({para: o.id, puntos: Math.max(0, puntosHoy() - antes), ok: ses.mp.ok});
  }
  // Resumen para el reloj al terminar (Premium): puntos ganados, récords y comparación con la última vez
  function mandarRes(r){ safe(() => W.enVivo({json: JSON.stringify({res: r})})); }
  function resumenSesion(ses, ptsAntes){
    if (!ses || !prem()) return null;
    const r = {para: 'rutina', puntos: Math.max(0, puntosHoy() - (ptsAntes || 0))};
    r.prs = (ses.prs || []).slice(0, 6).map(p => { const ex = getEx(p.exId); return {n: ex ? trS(ex.n) : '', kg: +p.kg || 0, reps: +p.reps || 0, s: +p.time || 0}; }).filter(p => p.n);
    const prev = S.sessions.filter(x => x !== ses && x.routineId && x.routineId === ses.routineId && x.end < ses.start).sort((a, b) => b.end - a.end)[0];
    let vol = ses.vol; try{ if (vol == null) vol = sessionVolume(ses); }catch(e){}
    r.comp = {vol: Math.round(vol || 0), min: Math.round((ses.end - ses.start) / 60000)};
    if (prev){ let v0 = prev.vol; try{ if (v0 == null) v0 = sessionVolume(prev); }catch(e){} r.comp.volAntes = Math.round(v0 || 0); r.comp.minAntes = Math.round((prev.end - prev.start) / 60000); }
    return r;
  }
  /* ---------- 1.13 · Secciones del reloj (Premium): cuáles se ven y en qué orden. Entreno siempre se ve. ---------- */
  const SECC = ['entreno', 'nutricion', 'agua', 'ayuno', 'mipandaria'];
  const seccNom = k => ({entreno: T('Entreno', 'Workout', 'Treino'), nutricion: T('Nutrición', 'Nutrition', 'Nutrição'), agua: T('Agua', 'Water', 'Água'), ayuno: T('Ayuno', 'Fasting', 'Jejum'), mipandaria: 'Mi PandarIA'})[k] || k;
  function seccOrden(){ const w = WS(); let o = Array.isArray(w.seccOrden) ? w.seccOrden.filter(k => SECC.includes(k)) : (Array.isArray(w.secciones) ? w.secciones.filter(k => SECC.includes(k)) : []);
    SECC.forEach(k => { if (!o.includes(k)) o.push(k); }); return o; }
  function seccVisibles(){ const oc = WS().seccOcultas || []; return seccOrden().filter(k => k === 'entreno' || !oc.includes(k)); }
  /* ---------- 1.13 · Últimos entrenos en el reloj (fase 7) ----------
     Gratis: solo el último (nombre, cuándo y duración). Premium: los 10 últimos con detalle (decidido el 6 dic).
     Las series van en listas cortas [kg, reps, segundos] para que quepa todo en lo que se manda al reloj. */
  function ultimosReloj(){
    const L = S.sessions.filter(x => x && x.end && x.start && (x.end - x.start) >= 60000).sort((a, b) => b.end - a.end);
    const base = x => ({id: String(x.id), n: x.routineName ? trS(x.routineName) : T('Entreno', 'Workout', 'Treino'), t: Math.round(x.end / 1000), min: Math.max(1, Math.round((x.end - x.start) / 60000))});
    if (!prem()) return L.slice(0, 1).map(base);
    const hechas = it => (it.sets || []).filter(z => z && z.done !== false && z.t !== 'c');
    return L.slice(0, 10).map(x => {
      const o = base(x), its = (x.items || []).filter(it => hechas(it).length);
      o.series = its.reduce((a, it) => a + hechas(it).length, 0);
      let vol = x.vol; try{ if (vol == null) vol = sessionVolume(x); }catch(e){} o.vol = Math.round(vol || 0);
      const d = x.relojDatos || {};
      if (+d.kcal > 0) o.kcal = Math.round(d.kcal);
      if (+d.pulso > 0) o.pulso = Math.round(d.pulso);
      if (Array.isArray(d.zonas) && d.zonas.some(v => v > 0)) o.zonas = d.zonas.slice(0, 5).map(v => Math.round(v));
      o.prs = (x.prs || []).slice(0, 4).map(p => { const ex = getEx(p.exId); return {n: ex ? trS(ex.n) : '', kg: +p.kg || 0, reps: +p.reps || 0, s: +p.time || 0}; }).filter(p => p.n);
      o.ej = its.slice(0, 8).map(it => { const ex = getEx(it.exId); return {n: ex ? trS(ex.n) : '', s: hechas(it).slice(0, 6).map(z => [+z.kg || 0, +z.reps || 0, +z.time || 0])}; }).filter(e => e.n);
      if (x.relojAW || x.relojId || x.reloj === true) o.reloj = true;   // para el reloj: hecho con el Apple Watch
      return o;
    });
  }
  // Pulso, calorías y zonas que midió el reloj → se guardan con el entreno (para el detalle de los últimos entrenos)
  function datosReloj(d){ if (!d) return null; const o = {}; if (+d.kcal > 0) o.kcal = Math.round(+d.kcal); if (+d.pulso > 0) o.pulso = Math.round(+d.pulso);
    if (Array.isArray(d.zonas) && d.zonas.some(v => +v > 0)) o.zonas = d.zonas.slice(0, 5).map(v => Math.round(+v || 0)); return Object.keys(o).length ? o : null; }
  function sesionDatosReloj(o){
    const t = (+o.inicio || 0) * 1000; if (!t) return;
    const x = S.sessions.filter(y => Math.abs((y.start || 0) - t) < 5000).sort((a, b) => Math.abs(a.start - t) - Math.abs(b.start - t))[0];
    const d = datosReloj(o); if (!x || !d) return;
    x.relojDatos = Object.assign({}, x.relojDatos || {}, d); save(true);
  }
  // 1.13 (auditoría): el contexto de la app tiene un tamaño máximo que Apple no publica; con muchas rutinas el envío fallaba en silencio.
  // Las rutinas van ordenadas (la de hoy, las del plan, las usadas hace poco, el resto) y se recortan si el total pasa de ~48 KB.
  const MAX_CTX = 48000;
  function contexto(){
    const w = WS(); let rs = S.routines.filter(r => !r.archived && r.items && r.items.length);
    let hoy = null; try{ hoy = rutinaHoyPendiente(); }catch(e){}
    const usada = {}; S.sessions.forEach(x => { if (x.routineId) usada[x.routineId] = Math.max(usada[x.routineId] || 0, x.end || 0); });
    const enPlan = new Set(((S.plan || {}).order || []).map(String));
    const peso = r => (hoy && r.id === hoy.id ? 4e13 : 0) + (enPlan.has(String(r.id)) ? 2e13 : 0) + (usada[r.id] || 0);
    // se elige por prioridad, pero se mandan en el orden de siempre (el de Mis rutinas)
    const pri = rs.slice().sort((a, b) => peso(b) - peso(a)).slice(0, 40), orden = r => rs.indexOf(r);
    const o = contexto0(w, pri.slice().sort((a, b) => orden(a) - orden(b)), hoy), todas = o.rutinas;
    if (JSON.stringify(o).length > MAX_CTX){
      const tam = todas.map(x => JSON.stringify(x).length + 1); let total = JSON.stringify(o).length, n = pri.length;
      while (n > 3 && total > MAX_CTX){ n--; const id = String(pri[n].id), i = todas.findIndex(x => String(x.id) === id); if (i >= 0){ total -= tam[i]; tam.splice(i, 1); todas.splice(i, 1); } }
    }
    return o;
  }
  function contexto0(w, rs, hoy){
    return {v: 1, idioma: (typeof LANG === 'function' ? LANG() : 'es'), premium: prem(),
      unidades: {peso: typeof uP === 'function' ? uP() : 'kg', agua: typeof uA === 'function' ? uA() : 'ml'}, numerosGrandes: !!w.grandes, aviso10: !!w.aviso10, pulso: !!w.pulso,
      secciones: prem() ? seccVisibles() : SECC.slice(),
      confirmadas: hechos().slice(-60), rechazos: rechazos().map(x => ({id: x.id, txt: x.txt})),
      hoy: hoy ? hoy.id : null, rutinas: rs.slice(0, 40).map(rutinaReloj), resumen: resumen(),
      agua: (() => { try{ return aguaReloj(); }catch(e){ return null; } })(), ayuno: (() => { try{ return ayunoReloj(); }catch(e){ return null; } })(),
      voz: (() => { try{ const v = vozDatos(); Object.values(v.comidas).forEach(c => { delete c.it; }); return v; }catch(e){ return null; } })(),   // 2.0 · lo que contesta Siri en el reloj
      nutricion: (() => { try{ return nutricionReloj(); }catch(e){ return null; } })(),
      mipandaria: (() => { try{ return mpReloj(); }catch(e){ return null; } })(),
      ultimos: (() => { try{ return ultimosReloj(); }catch(e){ return []; } })(),
      prueba: typeof window.pfPuedePrueba === 'function' ? !!window.pfPuedePrueba() : true,
      zonas: (() => { const w = wsMigrar(); if (!prem() || !w.zonas) return null; const z = zonasCalc(); return {lim: z.lim, max: z.max}; })()};
  }
  // 1.13 · Intervalos (Tabata, HIIT, EMOM, AMRAP y cardio libre) y clases guiadas (yoga, pilates, movilidad) en el reloj:
  // el iPhone manda la fase actual con su hora de fin; el reloj cuenta solo, vibra al cambiar y puede pausar o saltar.
  const segFin = (t0, dur, pausa) => pausa ? null : (t0 + dur * 1000) / 1000;
  // 2.0 (ronda 3) · salida con GPS en el iPhone: distancia, tiempo y ritmo en el reloj, con pausa y terminar
  const salVivo = () => { try{ return window.PF_salida && PF_salida.vivo ? PF_salida.vivo() : null; }catch(e){ return null; } };
  function fasesSal(){ const v = salVivo(); if (!v) return null;
    return {tipo: 'intervalos', clase: 'cardio:' + v.act, id: 'sal-' + v.ini, nombre: v.nombre, fase: 'work', etiqueta: v.nombre, sub: '', ex: null, ejercicio: '', ahora: true, sig: '',
      fin: null, dur: 0, pausa: v.pausa ? 0 : null, inicio: v.ini / 1000, saltar: false, gps: v.g}; }
  function fasesInt(){
    if (typeof INT === 'undefined' || !INT) return null;
    const p = INT.ph[INT.i]; if (!p) return null;
    const c = INT.cfg, cdo = c.fmt === 'cardio', sig = INT.ph.slice(INT.i + 1).find(x => x.type === 'work');
    const ahora = INT.paused || Date.now(), quedan = Math.max(0, p.dur - (ahora - INT.t0) / 1000);
    const exN = id => id && getEx(id) ? trS(getEx(id).n) : '';
    const etiq = p => p.type === 'work' ? (cdo ? (typeof cardioActN === 'function' ? trS(cardioActN(c.act)) : T('Cardio', 'Cardio', 'Cardio')) : p.amrap ? 'AMRAP' : p.emom ? 'EMOM' : T('TRABAJO', 'WORK', 'TRABALHO'))
      : p.type === 'rest' ? (p.kind === 'tanda' ? T('DESCANSO ENTRE TANDAS', 'REST BETWEEN BLOCKS', 'DESCANSO ENTRE BLOCOS') : T('DESCANSO', 'REST', 'DESCANSO')) : T('PREPÁRATE', 'GET READY', 'PREPARE-SE');
    const subDe = p => p.amrap ? T(`${INT.rounds || 0} rondas`, `${INT.rounds || 0} rounds`, `${INT.rounds || 0} rodadas`)
      : p.emom ? T(`Minuto ${p.round} de ${p.rounds}`, `Minute ${p.round} of ${p.rounds}`, `Minuto ${p.round} de ${p.rounds}`) + (c.emomReps ? ` · ${c.emomReps} reps` : '')
      : p.round && !cdo ? T(`Ronda ${p.round} de ${p.rounds}`, `Round ${p.round} of ${p.rounds}`, `Rodada ${p.round} de ${p.rounds}`) + (p.sets > 1 ? ' · ' + T(`Tanda ${p.set} de ${p.sets}`, `Block ${p.set} of ${p.sets}`, `Bloco ${p.set} de ${p.sets}`) : '') : '';
    const etiqueta = etiq(p), sub = subDe(p);
    const ver = p.type === 'work' ? p.ex : (sig && sig.ex);
    // 2.0 (Eddy, 21 dic): las fases que vienen, para que el reloj siga solo si iOS congela la app del iPhone en segundo plano
    const cola = INT.paused ? null : INT.ph.slice(INT.i + 1, INT.i + 61).map((q, k, arr) => { const sq = arr.slice(k + 1).find(x => x.type === 'work'), vq = q.type === 'work' ? q.ex : (sq && sq.ex);
      return {fase: q.type, etiqueta: etiq(q), sub: subDe(q), ex: vq ? exReloj(vq) : null, ejercicio: exN(vq), sig: sq && q.type === 'work' ? exN(sq.ex) : '', dur: q.dur}; });
    return {tipo: 'intervalos', clase: cdo ? 'cardio:' + (c.act || 'otro') : 'hiit', id: INT.start + '-' + INT.i,
      nombre: c.nombre ? trS(c.nombre) : (cdo ? T('Cardio', 'Cardio', 'Cardio') : (INT_FMT[c.fmt] || {}).n || 'HIIT'),
      fase: p.type, etiqueta, sub, ex: ver ? exReloj(ver) : null, ejercicio: exN(ver), ahora: p.type === 'work',
      sig: sig && p.type === 'work' ? exN(sig.ex) : '', fin: segFin(INT.t0, p.dur, INT.paused), dur: p.dur, pausa: INT.paused ? Math.round(quedan) : null,
      inicio: INT.start / 1000, amrap: !!p.amrap, saltar: true, cola};
  }
  function fasesGui(){
    if (typeof GUI === 'undefined' || !GUI || !S.active || !LAYERS.some(l => l.t === 'guiado')) return null;
    const p = GUI.pasos[GUI.k]; if (!p) return null;
    const f = GUI.fase, sig = GUI.pasos[GUI.k + 1], n = GUI.pasos.length, idx = GUI.k + 1;
    const r = findR(S.active.routineId) || {name: S.active.name, items: S.active.items}, tipo = typeof tipoRutina === 'function' ? tipoRutina(r) : 'yoga';
    const postura = tipo === 'yoga', ahora = GUI.paused || Date.now(), quedan = Math.max(0, GUI.dur - (ahora - GUI.t0) / 1000);
    const exN = id => id && getEx(id) ? trS(getEx(id).n) : '';
    const etiqueta = f === 'prep' ? T('PREPÁRATE', 'GET READY', 'PREPARE-SE') : f === 'rest' ? T('DESCANSA', 'REST', 'DESCANSE')
      : postura ? T(`POSTURA ${idx} DE ${n}`, `POSE ${idx} OF ${n}`, `POSTURA ${idx} DE ${n}`) : T(`EJERCICIO ${idx} DE ${n}`, `EXERCISE ${idx} OF ${n}`, `EXERCÍCIO ${idx} DE ${n}`);
    const ver = f === 'rest' ? sig : p;
    const vuelta = p.vueltas > 1 ? T(`Vuelta ${p.vuelta} de ${p.vueltas}`, `Round ${p.vuelta} of ${p.vueltas}`, `Volta ${p.vuelta} de ${p.vueltas}`) : '';
    const reps = ver && ver.reps ? T(`${ver.reps} repeticiones`, `${ver.reps} reps`, `${ver.reps} repetições`) : '';
    return {tipo: 'guiada', clase: tipo, id: S.active.start + '-' + GUI.k + '-' + f,
      nombre: trS(S.active.name), fase: f === 'pose' ? 'work' : f, etiqueta, sub: [reps, vuelta].filter(Boolean).join(' · '),
      ex: ver ? exReloj(ver.ex) : null, ejercicio: ver ? exN(ver.ex) : '', ahora: f !== 'rest',
      sig: f !== 'rest' && sig ? exN(sig.ex) : '', fin: segFin(GUI.t0, GUI.dur, GUI.paused), dur: GUI.dur, pausa: GUI.paused ? Math.round(quedan) : null,
      inicio: S.active.start / 1000, hecho: f === 'pose' && !!p.reps, saltar: true};
  }
  function enVivo(){
    if (!WS().envivo) return null;
    const fi = fasesSal() || fasesInt(); if (fi) return {fases: fi};
    // intervalos terminados que esperan «Guardar» o «Descartar» en el iPhone
    if (ivInicio && S.intPend) return {fases: {tipo: 'intervalos', clase: 'hiit', id: 'fin-' + ivInicio, fase: 'fin', nombre: '', etiqueta: T('TERMINADO', 'DONE', 'CONCLUÍDO'),
      sub: T('Guarda o descarta aquí o en el iPhone', 'Save or discard here or on your iPhone', 'Salve ou descarte aqui ou no iPhone'), ex: null, ejercicio: '', ahora: false, sig: '', fin: null, dur: 0, pausa: null, inicio: ivInicio / 1000}};
    const a = S.active; if (!a) return null;
    // 1.14 (Eddy): en modo viaje el reloj no ofrece «Guardar y actualizar rutina» (la rutina de gimnasio no se toca)
    return {fases: fasesGui(), rid: a.routineId, nombre: trS(a.name), inicio: a.start / 1000, viaje: !!a.viaje, ...(a.fase === 'descarga' ? {desc: DESC()} : {}), gym: window.PF_gimnasio && PF_gimnasio.reloj ? PF_gimnasio.reloj() : undefined,
      ejercicios: a.items.filter(it => getEx(it.exId)).map(it => { const ex = getEx(it.exId), t = ex.mode === 't';
        return {id: it.uid, ex: ex.custom && ex.like ? ex.like : (ex.base || ex.id), nombre: trS(ex.n), descanso: +it.rest || 60, porTiempo: t, lb: lbDe(it),
          series: it.sets.map((s, i) => ({i, kg: +(s.kg ?? s.sk ?? s.tk ?? 0) || 0, reps: t ? (+(s.time ?? s.st ?? s.tt ?? 0) || 0) : (+(s.reps ?? s.sr ?? s.tr ?? 0) || 0), hecha: !!s.done, calent: s.t === 'c', d: descansoTras(a, it, i)}))}; }),
      descanso: a.rest && a.rest.end > Date.now() ? {fin: a.rest.end / 1000, total: a.rest.total} : null,
      // 14 dic (Eddy): la serie que toca según el orden del iPhone (no la primera sin hacer) y el ejercicio saltado de más arriba
      ...(() => { try{ const sg = wkSiguiente(), pe = wkPendiente(sg); return {sig: sg ? {id: sg.it.uid, i: sg.i} : null, pend: pe ? trS(getEx(pe.it.exId).n) : null}; }catch(e){ return {}; } })()};
  }
  let tS = null, ultC = '', ultA = '', tC = null, tA = null, activoAntes = false, inicioAntes = 0, ptsAntes = 0, tC0 = 0, ivInicio = 0, ivPts = 0, ivAntes = false;
  function pedir(){
    // 1.13 · intervalos: al guardar o descartar en el iPhone, el reloj guarda (o no) su sesión de Salud y enseña el resumen
    const sal = salVivo(), ivAhora = sal ? sal.ini : typeof INT !== 'undefined' && INT ? INT.start : 0;
    clearTimeout(tS); if (sal && EST.instalada) tS = setTimeout(pedir, 5000);   // la salida cambia sola: el reloj se pone al día cada 5 s
    if (ivAhora && ivAhora !== ivInicio){ ivInicio = ivAhora; ivPts = puntosHoy(); }
    if (!ivAhora && ivInicio && !S.intPend){
      const ses = S.sessions.find(x => x.start === ivInicio); let res = null;
      if (ses){ try{ res = resumenSesion(ses, ivPts); }catch(e){} if (window.__pfRelojSesion) ses.relojAW = true; }
      const esf = ses && +ses.intensity >= 1 && +ses.intensity <= 10 ? Math.round(+ses.intensity) : undefined;   // 1.13.2: esfuerzo para Fitness
      const j = JSON.stringify(res ? {fin: 'guardado', res, ivFin: true, esf} : {fin: ses ? 'guardado' : 'descartado', ivFin: true, esf}); ultA = j; ivInicio = 0; safe(() => W.enVivo({json: j}));
      setTimeout(() => { window.__pfRelojSesion = false; }, 3000); }
    // al terminar: ¿se guardó o se descartó? El reloj guarda su sesión de Salud solo si se guardó
    if (activoAntes && !S.active){ const guardado = S.sessions.some(x => x.start === inicioAntes);
      if (guardado && window.__pfRelojSesion){ const ss = S.sessions.find(x => x.start === inicioAntes); if (ss) ss.relojAW = true; }
      let res = null; if (guardado){ try{ res = resumenSesion(S.sessions.find(x => x.start === inicioAntes), ptsAntes); }catch(e){} }
      // 1.13.2 · el esfuerzo de «¿Cómo te fue hoy?» (1–10) va al reloj, que lo guarda en Fitness con su entreno
      const sg = guardado ? S.sessions.find(x => x.start === inicioAntes) : null, esf = sg && +sg.intensity >= 1 && +sg.intensity <= 10 ? Math.round(+sg.intensity) : undefined;
      const j = JSON.stringify(res ? {fin: 'guardado', res, esf} : {fin: guardado ? 'guardado' : 'descartado', esf}); ultA = j; safe(() => W.enVivo({json: j}));
      setTimeout(() => { window.__pfRelojSesion = false; }, 3000); }
    if (S.active && (!activoAntes || inicioAntes !== S.active.start)) ptsAntes = puntosHoy();
    if (S.active) inicioAntes = S.active.start;
    clearTimeout(tA); tA = setTimeout(() => { const j = JSON.stringify(enVivo()); if (j !== ultA && !(j === 'null' && /"fin"/.test(ultA))){ ultA = j; safe(() => W.enVivo({json: j})); } }, 120);
    // como mucho 4 s de espera aunque lleguen cambios seguidos (si no, guardados muy seguidos lo retrasaban sin fin)
    clearTimeout(tC); if (!tC0) tC0 = Date.now();
    tC = setTimeout(() => { tC0 = 0; if (!EST.emparejado) return; const j = JSON.stringify(contexto()); if (j !== ultC){ ultC = j; safe(() => W.contexto({json: j})); } }, Math.max(0, Math.min(1500, 4000 - (Date.now() - tC0))));
    // 1.15 (Eddy): «Cardio ahora» y «Modo intervalos» no tienen S.active (van en INT): antes el reloj no se abría solo con ellos
    const ahora = !!S.active, ivYa = !!sal || (typeof INT !== 'undefined' && !!INT);
    if (((ahora && !activoAntes) || (ivYa && !ivAntes)) && !window.__pfDesdeReloj && WS().abrir && EST.instalada) { window.__pfRelojAbre = Date.now(); safe(() => W.abrirReloj({})); }   // 1.14: la actividad en vivo espera unos segundos (ver native.js)
    window.__pfDesdeReloj = false; activoAntes = ahora; ivAntes = ivYa;
  }

  // 1.13 · descanso que el iPhone pondría tras esa serie (0 dentro de una superserie): el reloj lo usa si el iPhone tarda en contestar
  function descansoTras(a, it, i){ try{ const k = a.items.indexOf(it), sig = a.items[k + 1];
    if (it.superset && sig && sig.superset === it.superset) return 0; return Math.max(0, Math.round(restFor(it, i))); }catch(e){ return null; } }

  /* ---------- Órdenes del reloj ---------- */
  function orden(m){
    let o; try{ o = JSON.parse(m); }catch(e){ return; } if (!o || typeof o !== 'object') return;
    const k = claveOrden(o); let bien = true;
    // con Premium aún sin comprobar (la app acaba de abrirse), lo que es Premium espera en la cola en vez de perderse
    if (k && !prem() && ['comidaVoz', 'comida', 'comidaDeshacer', 'diaCalor', 'ayunoTerminar', 'ayunoPlan', 'mpExtraHecho'].concat(Math.round(+o.ml || 0) !== vasoReloj() ? ['agua'] : []).includes(o.c) && o.t && Date.now() - o.t * 1000 < 36e5) return;
    if (!k || k.startsWith('s:') || !yaHecho(o.id)){ try{ orden0(o); }catch(e){ bien = false; try{ console.error('reloj', o.c, e); }catch(_){} } }
    if (k && bien){ if (!k.startsWith('s:')) marcar(o.id);   // aunque no se pudiera hacer (gratis, repetida…): no se vuelve a pedir
      try{ save(true); }catch(e){} safe(() => W.confirmar && W.confirmar({ids: [k]})); ultC = ''; }
    pedir();
  }
  // Las que guardó el iPhone con la app cerrada o dormida: se aplican al abrir y al volver, en orden y una sola vez
  function pendientesNativas(){ safe(() => { const p = W.pendientes && W.pendientes(); return p && p.then ? p.then(r => { ((r && r.ordenes) || []).forEach(orden); ayunoPendiente(); }) : null; }); }
  // una orden de guardar que llegó tarde y es de una sesión anterior no toca la que espera ahora
  const deOtra = o => !!(o.fin && o.t && S.intPend && S.intPend.session && +S.intPend.session.end > o.t * 1000 + 60000);
  function orden0(o){
    // 1.13 · las órdenes que llegan tarde (se quedaron en cola con la app del iPhone cerrada) no se ejecutan: antes, un
    // «empezar» viejo podía arrancar un entreno solo, horas después. Las sesiones hechas en el reloj sí llegan siempre.
    // Solo se descartan las que no tienen sentido tarde (empezar, +30 s, saltar descanso); las series marcadas en el reloj
    // sin cobertura sí se guardan aunque lleguen después.
    if (o.t && !o.sal && ['empezar', 'mas30', 'menos15', 'saltarDescanso', 'ivPausa', 'ivSaltar', 'ivRonda', 'guiPausa', 'guiSaltar', 'guiHecho', 'salPausa', 'salFin', 'gymAyuda'].includes(o.c) && Date.now() - o.t * 1000 > 30000) return;
    const a = S.active;
    const it = a && o.uid ? a.items.find(x => x.uid === o.uid) : null, s = it && o.i != null ? it.sets[o.i] : null;
    switch (o.c){
      case 'hecha':
        if (!s || s.done) break;
        if (prem() && o.kg != null){ const ex = getEx(it.exId); if (ex.mode === 'p') s.kg = +o.kg; }
        // el tiempo que midió la cuenta atrás del reloj cuenta también en gratis (no es editar la serie)
        if (o.reps != null){ const ex = getEx(it.exId); if (ex.mode === 't') s.time = +o.reps; else if (prem()) s.reps = +o.reps; }
        if (a.timer && a.timer.uid === o.uid && a.timer.i === o.i) a.timer = null;
        completeSet(o.uid, o.i, true);
        // 1.13 · si la orden llegó tarde (iPhone con la pantalla apagada), el descanso cuenta desde que se marcó en el reloj,
        // igual que el que el reloj ya empezó por su cuenta
        if (o.t && S.active && S.active.rest && S.active.rest.uid === o.uid && S.active.rest.i === +o.i){
          const tarde = Date.now() - o.t * 1000;
          if (tarde > 1500){ const r = S.active.rest; r.end -= tarde; r.start = (r.start || Date.now()) - tarde;
            if (r.end <= Date.now()){ S.active.rest = null; try{ closeRestOv(); }catch(e){} } save(); refreshTop(); } }
        break;
      case 'deshacer': if (s && s.done) A.wkCheck(o.uid + '|' + o.i); break;
      case 'corregir': if (s && prem()){ const ex = getEx(it.exId); if (o.kg != null && ex.mode === 'p') s.kg = +o.kg; if (o.reps != null){ if (ex.mode === 't') s.time = +o.reps; else s.reps = +o.reps; } save(); refreshTop(); } break;
      case 'anadirSerie': if (it && prem()) A.wkAddSet(o.uid); break;
      case 'borrarSerie': if (it && prem() && s && it.sets.length > 1){ it.sets.splice(o.i, 1); if (a.rest && a.rest.uid === o.uid) a.rest = null; save(); refreshTop(); } break;
      case 'mas30': A.wkRestAdj('30'); break;
      case 'menos15': A.wkRestAdj('-15'); break;   // 1.15: −15 s desde el reloj
      // 1.13 · intervalos y clases guiadas desde el reloj (para todos: es el mando del iPhone)
      case 'ivPausa': if (typeof INT !== 'undefined' && INT && (o.pausa == null || !!o.pausa !== !!INT.paused)) A.intPause(); break;
      case 'salPausa': if (window.PF_salida) PF_salida.orden('pausa', o.sal || o.id, o.pausa); break;
      case 'salSigo': if (window.PF_salida) PF_salida.orden('sigo', o.sal || o.id); break;
      case 'salFin': if (window.PF_salida) PF_salida.orden('fin', o.sal || o.id); break;
      case 'gymAyuda': if (window.PF_gimnasio) PF_gimnasio.pideReloj(o.cod || ''); break;   // 28 dic (Eddy): pedir ayuda a un amigo desde el reloj
      case 'ivSaltar': if (typeof INT !== 'undefined' && INT && (o.id == null || o.id === INT.start + '-' + INT.i)) A.intSkip(); break;
      case 'ivRonda': if (typeof INT !== 'undefined' && INT && INT.ph[INT.i] && INT.ph[INT.i].amrap) A.intRound(); break;
      case 'guiPausa': if (typeof GUI !== 'undefined' && GUI && (o.pausa == null || !!o.pausa !== !!GUI.paused)) A.guiPausa(); break;
      case 'guiSaltar': if (typeof GUI !== 'undefined' && GUI && (o.id == null || o.id === S.active.start + '-' + GUI.k + '-' + GUI.fase)) A.guiSaltar(); break;
      case 'guiHecho': if (typeof GUI !== 'undefined' && GUI && GUI.fase === 'pose' && (o.id == null || o.id === S.active.start + '-' + GUI.k + '-' + GUI.fase)) A.guiHecho(); break;
      case 'saltarDescanso': A.wkRestAdj('skip'); break;
      // 1.13 · el reloj ya pregunta (Guardar / Guardar y actualizar la rutina / Descartar); sin modo, se abre la hoja del iPhone
      case 'terminar': if (a){
        if (o.modo === 'descartar'){ S.active = null; try{ closeRestOv(); }catch(e){} save(true); try{ releaseAwake(); }catch(e){} while (LAYERS.length && LAYERS[LAYERS.length - 1].t === 'workout') closeLayer(); toast(T('Entreno descartado desde el reloj', 'Workout discarded from your watch', 'Treino descartado pelo relógio')); }
        else if (o.modo === 'guardar' || o.modo === 'actualizar'){ if (+o.esf >= 1 && +o.esf <= 10) a.intensity = Math.round(+o.esf); delete a.finPend; while (MODALS.length) closeModal(); finishWorkout(o.modo === 'actualizar' ? 'update' : 'keep'); }   // 2.0: el esfuerzo elegido en el reloj
        else { a.finPend = 1; save(); if (!LAYERS.some(l => l.t === 'workout')) openLayer('workout'); A.wkFinish(); } } break;
      // 1.13 · entreno hecho solo con el reloj (sin el iPhone cerca): llega después y se guarda una sola vez
      case 'sesionReloj': guardarSesionReloj(o.s); break;
      // 2.0 (Eddy, 21 dic) · intervalos terminados: se guardan o descartan también desde el reloj, con el esfuerzo elegido ahí
      case 'ivGuardar': if (S.intPend && S.intPend.session && !deOtra(o)){ const ses = S.intPend.session; if (+o.esf >= 1 && +o.esf <= 10) ses.intensity = Math.round(+o.esf);
        const habia = MODALS.length; while (MODALS.length) closeModal(); const g = () => saveIntSession(ses); if (habia && typeof trasAtras === 'function') trasAtras(g); else g(); } break;
      case 'ivDescartar': if (S.intPend && !deOtra(o)){ delete S.intPend; save(true); while (MODALS.length) closeModal(); toast(T('No se guardó', 'Not saved', 'Não foi salvo'));
        setTimeout(() => { if (LAYERS.length && LAYERS[LAYERS.length - 1].t === 'intRun') closeLayer(); }, 500); } break;   // 2.0: se cierra la pantalla (y con ella la música de la sesión) sin esperar a abrir la app
      case 'empezar': {
        const r = findR(o.rid); if (!r) break;
        // 1.13 (decidido el 6 dic): empezar desde el reloj es Premium. Gratis empieza en el iPhone y el reloj se abre solo.
        if (!prem()){ safe(() => W.enVivo({json: JSON.stringify({aviso: T('Empezar desde el reloj es Premium. Empieza en el iPhone y el reloj se abre solo.', 'Starting from the watch is Premium. Start on your iPhone and the watch opens by itself.', 'Começar pelo relógio é Premium. Comece no iPhone e o relógio abre sozinho.')})})); ultA = ''; break; }
        if (a && a.routineId !== o.rid){ ultA = ''; break; }      // ya hay otro entreno: el reloj lo vuelve a recibir
        // Seguridad: si PandarIA tiene que preguntar por una molestia antes de calcular los pesos, se responde en el iPhone
        const dolor = typeof dolorPendiente === 'function' ? (r.items || []).map(i => i.exId).find(dolorPendiente) : null;
        if (dolor){ safe(() => W.enVivo({json: JSON.stringify({aviso: T('PandarIA quiere preguntarte por una molestia: respóndele en el iPhone para empezar', 'PandarIA wants to ask about a discomfort: answer on your iPhone to start', 'O PandarIA quer perguntar sobre um incômodo: responda no iPhone para começar')})})); ultA = ''; break; }
        // Desde el reloj se empieza sin el «¿Cómo llegas hoy?» (es opcional y no se puede contestar en la muñeca)
        window.__pfDesdeReloj = true; (typeof _startWorkout === 'function' ? _startWorkout : A.startWorkout)(o.rid); break; }
      case 'mpExtraHecho': mpExtraDesdeReloj(o); break;
      case 'sesionDatos': sesionDatosReloj(o); break;
      case 'agua': aguaDesdeReloj(o); break;
      case 'aguaDeshacer': aguaDeshacerReloj(o); break;
      case 'diaCalor': if (prem() && !!o.on !== !!((nut().waterExtra || {})[dayKey()])) A.wCalor(); break;
      case 'comida': comidaDesdeReloj(o); break;
      case 'comidaVoz': if (prem() && !yaHecho(o.id)){ if (o.beb){ vozBebida(String(o.beb), o.t ? o.t * 1000 : 0, o.id); marcar(o.id); break; } if (!vozComida(String(o.m || ''), null, o.t ? o.t * 1000 : 0, o.id)) rechazar(o.id, T('Esa comida ya no está guardada en el iPhone', 'That meal is no longer saved on your iPhone', 'Essa refeição não está mais salva no iPhone')); else marcar(o.id); } break;
      case 'comidaDeshacer': comidaDeshacerReloj(o); break;
      case 'ayunoEmpezar': ayunoEmpezarReloj(o); break;
      case 'ayunoTerminar': ayunoTerminarReloj(o); break;
      case 'ayunoPlan': if (prem() && o.plan !== '5:2' && FAST_PLANS[o.plan] && (FAST_PLANS[o.plan].h == null || FAST_PLANS[o.plan].h < 20) && !nut().fast.active){ nut().fast.plan = o.plan; save(); render.keep = true; render(); } break;
      case 'hola': ultC = ''; ultA = ''; pedir(); break;
      // el reloj empezó su sesión de entreno: el pulso y las calorías los guarda él en Salud (el iPhone no escribe calorías estimadas)
      case 'sesion': window.__pfRelojSesion = !!o.on; if (a) a.relojAW = true; break;
    }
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
    const ses = {id, relojId: x.id, relojAW: true, routineId: r ? r.id : (x.rid || null), routineName: r ? r.name : (x.nombre || 'Apple Watch'), start: x.inicio * 1000, end: x.fin * 1000, intensity: +x.esf >= 1 && +x.esf <= 10 ? Math.round(+x.esf) : 6, checkin: null, items, planned: items.map(i => i.exId), prs: []};
    try{ ses.vol = sessionVolume(ses); }catch(e){ ses.vol = 0; }
    const dr = datosReloj(x.datos); if (dr) ses.relojDatos = dr;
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
    // Premium: «Comidas en el reloj» es un interruptor; «Zonas de pulso», «Secciones» y «Complicaciones» abren su pantalla
    const pro = (k, l, d) => `<button class="srow" data-a="${pr ? 'relojPro' : 'pfPay'}" data-v="${k}"><span class="grow"><div class="b">${l}${pr ? '' : ' 🔒'}</div><div class="xs mut">${d}</div></span>${pr ? (k === 'comidas' ? `<span class="toggle ${w.comidas !== false ? 'on' : ''}"></span>` : k === 'zonas' ? `<span class="xs mut">${wsMigrar().zonas ? T('Sí', 'On', 'Sim') : T('No', 'Off', 'Não')}</span>` + I('right', 16) : I('right', 16)) : ''}</button>`;
    return lhdr('Apple Watch') + `<div class="lbody">
      <div class="card row" style="gap:12px;align-items:center"><span style="display:inline-flex;color:var(--act)">${I('reloj',30)}</span><div class="grow"><div class="b">${t1}</div><div class="xs mut">${t2}</div></div>${I(ic, 20)}</div>
      <div class="sec">${T('Con el iPhone', 'With your iPhone', 'Com o iPhone')}</div><div class="card" style="padding:4px 12px">
        ${tg('envivo', T('Entreno en vivo en el reloj', 'Live workout on your watch', 'Treino ao vivo no relógio'), T('Ejercicio, series y descanso en la muñeca', 'Exercise, sets and rest on your wrist', 'Exercício, séries e descanso no pulso'))}
        ${tg('abrir', T('Abrir el reloj al empezar', 'Open the watch when you start', 'Abrir o relógio ao começar'), T('Se abre solo al empezar un entreno aquí', 'It opens by itself when you start a workout here', 'Abre sozinho ao começar um treino aqui'))}
        ${tg('pulso', T('Pulso y calorías del reloj', 'Heart rate and calories from the watch', 'Pulso e calorias do relógio'), T('Se guardan en Salud con tu entreno', 'Saved to Health with your workout', 'Salvos no Saúde com seu treino'))}
        ${tg('aviso10', T('Aviso 10 s antes de acabar el descanso', 'Alert 10 s before rest ends', 'Aviso 10 s antes do fim do descanso'), T('Además de la vibración al terminar', 'Besides the vibration when it ends', 'Além da vibração ao terminar'))}
        ${tg('grandes', T('Números grandes', 'Large numbers', 'Números grandes'), T('Kilos y repeticiones más grandes durante el entreno', 'Bigger weight and reps during the workout', 'Quilos e repetições maiores durante o treino'))}</div>
      <div class="sec">Premium</div><div class="card" style="padding:4px 12px">
        ${pro('sinIphone', T('Entrenar sin el iPhone', 'Train without your iPhone', 'Treinar sem o iPhone'), T('Rutinas y sugerencias guardadas en el reloj', 'Routines and suggestions saved on the watch', 'Rotinas e sugestões salvas no relógio'))}
        ${pro('zonas', T('Zonas de pulso', 'Heart rate zones', 'Zonas de frequência cardíaca'), T('Cálculo y aviso al cambiar de zona', 'Calculation and alert when the zone changes', 'Cálculo e aviso ao mudar de zona'))}
        ${pro('comidas', T('Comidas en el reloj', 'Meals on the watch', 'Refeições no relógio'), T('Favoritas, recientes y más usadas', 'Favorites, recent and most used', 'Favoritas, recentes e mais usadas'))}
        ${pro('secciones', T('Secciones del reloj', 'Watch sections', 'Seções do relógio'), T('Cuáles se ven y en qué orden', 'Which ones show and in what order', 'Quais aparecem e em que ordem'))}
        ${pro('complicaciones', T('Complicaciones', 'Complications', 'Complicações'), T('Cuáles hay y cómo ponerlas en la esfera', 'Which ones there are and how to add them', 'Quais existem e como colocar no mostrador'))}</div>
      <p class="xs mut" style="line-height:1.5;margin-top:14px">${T('El reloj recibe tus rutinas y el resumen del día desde el iPhone. Tus datos se quedan en tus dispositivos.', 'The watch gets your routines and today’s summary from your iPhone. Your data stays on your devices.', 'O relógio recebe suas rotinas e o resumo do dia do iPhone. Seus dados ficam nos seus dispositivos.')}</p></div>`;
  };
  A.reloj = () => { safe(() => W.estado().then(e => { EST = e || EST; if (LAYERS.some(l => l.t === 'reloj')) renderLayers(); })); openLayer('reloj'); };
  A.relojTog = k => { const w = WS(); w[k] = !w[k]; save(); renderLayers(); ultC = ''; pedir(); };
  A.relojPro = k => {
    if (!prem()) return window.pfPay && pfPay('reloj');
    if (k === 'comidas'){ const w = WS(); w.comidas = w.comidas === false; save(); renderLayers(); ultC = ''; pedir(); return; }
    if (k === 'zonas') return openLayer('relojZonas');
    if (k === 'secciones') return openLayer('relojSecciones');
    if (k === 'complicaciones') return openLayer('relojComplicaciones');
    if (k === 'sinIphone') return toast(T('Ya está activo: si el iPhone no está cerca, el reloj entrena solo y lo sincroniza al volver', 'Already on: if your iPhone isn’t nearby, the watch trains on its own and syncs later', 'Já está ativo: se o iPhone não estiver perto, o relógio treina sozinho e sincroniza depois'));
  };
  // Zonas de pulso (Premium): encendidas, pulso máximo (Tanaka o el tuyo) y pulso en reposo (Salud o el tuyo)
  const ZNOM = () => [T('Muy suave', 'Very light', 'Muito leve'), T('Suave', 'Light', 'Leve'), T('Moderada', 'Moderate', 'Moderada'), T('Intensa', 'Hard', 'Intensa'), T('Máxima', 'Maximum', 'Máxima')];
  const ZCOL = ['#9099A8', '#4AA8FF', '#2FD27A', '#FF7A1A', '#FF5A5A'];
  SCREENS.relojZonas = () => {
    const w = wsMigrar(), z = zonasCalc(), N = ZNOM();
    const filas = z.lim.map((a, i) => `<div class="row" style="gap:10px;padding:7px 0"><span style="width:12px;height:12px;border-radius:4px;background:${ZCOL[i]}"></span><span class="grow"><b>Z${i + 1}</b> · ${N[i]}</span><span class="sm mut">${a}${i < 4 ? '–' + (z.lim[i + 1] - 1) : '+'} ${T('lpm', 'bpm', 'bpm')}</span></div>`).join('');
    const inp = (k, ph) => `<input class="inp" style="width:90px;text-align:right" inputmode="numeric" placeholder="${ph}" data-in="relojZ" data-k="${k}" value="${+w[k] > 0 ? Math.round(+w[k]) : ''}">`;
    return lhdr(T('Zonas de pulso', 'Heart rate zones', 'Zonas de frequência cardíaca')) + `<div class="lbody">
      <div class="card" style="padding:4px 12px"><button class="srow" data-a="relojZTog"><span class="grow"><div class="b">${T('Zonas en el reloj', 'Zones on the watch', 'Zonas no relógio')}</div><div class="xs mut">${T('Color de la zona en el entreno, vibración al cambiar y tiempo en cada zona al terminar', 'Zone color during the workout, a tap when it changes and time in each zone at the end', 'Cor da zona no treino, vibração ao mudar e tempo em cada zona no final')}</div></span><span class="toggle ${w.zonas ? 'on' : ''}"></span></button></div>
      <div class="sec">${T('Tus pulsaciones', 'Your heart rate', 'Seus batimentos')}</div><div class="card" style="padding:4px 12px">
        <div class="row" style="gap:8px;padding:8px 0"><span class="grow"><div class="b">${T('Pulso máximo', 'Max heart rate', 'Frequência máxima')}</div><div class="xs mut">${T('Vacío: estimado por tu edad', 'Empty: estimated from your age', 'Vazio: estimada pela sua idade')} (${z.auto})</div></span>${inp('fcMax', String(z.auto))}</div>
        <div class="row" style="gap:8px;padding:8px 0"><span class="grow"><div class="b">${T('Pulso en reposo', 'Resting heart rate', 'Frequência em repouso')}</div><div class="xs mut">${z.rSalud ? T('Vacío: el de Salud', 'Empty: from Health', 'Vazio: o do Saúde') + ` (${z.rSalud})` : T('Opcional: hace las zonas más personales', 'Optional: makes the zones more personal', 'Opcional: deixa as zonas mais pessoais')}</div></span>${inp('fcReposo', z.rSalud ? String(z.rSalud) : '—')}</div></div>
      <div class="sec">${T('Tus zonas', 'Your zones', 'Suas zonas')}</div><div class="card" style="padding:4px 12px">${filas}</div>
      <p class="xs mut" style="line-height:1.5;margin-top:12px">${T('Pulso máximo estimado con la fórmula de Tanaka (2001): 208 − 0,7 × edad. Con pulso en reposo se usa el método de Karvonen (reserva de frecuencia cardíaca). Las zonas son del 50 al 100 % en tramos de 10. Es una estimación: si un médico te dio otras cifras, usa esas.', 'Max heart rate estimated with the Tanaka (2001) formula: 208 − 0.7 × age. With a resting heart rate, the Karvonen method (heart rate reserve) is used. Zones go from 50 to 100 % in steps of 10. It is an estimate: if a doctor gave you other numbers, use those.', 'Frequência máxima estimada com a fórmula de Tanaka (2001): 208 − 0,7 × idade. Com a frequência em repouso usa-se o método de Karvonen (reserva de frequência cardíaca). As zonas vão de 50 a 100 % em faixas de 10. É uma estimativa: se um médico te deu outros números, use esses.')}</p></div>`;
  };
  SCREENS.relojSecciones = () => {
    const o = seccOrden(), oc = WS().seccOcultas || [];
    const filas = o.map((k, i) => { const fija = k === 'entreno', ve = fija || !oc.includes(k);
      return `<div class="row" style="gap:8px;padding:8px 0;${i ? 'border-top:1px solid var(--line)' : ''}">
        <span class="grow"><div class="b" style="${ve ? '' : 'opacity:.5'}">${seccNom(k)}</div>${fija ? `<div class="xs mut">${T('Siempre se ve', 'Always shown', 'Sempre aparece')}</div>` : ''}</span>
        <button class="ibtn soft" data-a="relojSecMover" data-v="${k}|-1" ${i === 0 ? 'disabled' : ''} aria-label="${T('Subir', 'Move up', 'Subir')}"><span style="display:inline-flex;transform:rotate(180deg)">${I('down', 18)}</span></button>
        <button class="ibtn soft" data-a="relojSecMover" data-v="${k}|1" ${i === o.length - 1 ? 'disabled' : ''} aria-label="${T('Bajar', 'Move down', 'Descer')}">${I('down', 18)}</button>
        ${fija ? '<span style="width:44px"></span>' : `<button class="srow" style="width:auto;padding:0" data-a="relojSecVer" data-v="${k}" aria-label="${seccNom(k)}"><span class="toggle ${ve ? 'on' : ''}"></span></button>`}</div>`; }).join('');
    return lhdr(T('Secciones del reloj', 'Watch sections', 'Seções do relógio')) + `<div class="lbody">
      <p class="sm mut" style="margin:0 4px 12px;line-height:1.45">${T('Elige qué secciones ves en el reloj y en qué orden. Entreno siempre está.', 'Choose which sections you see on the watch and in what order. Workout is always there.', 'Escolha quais seções aparecem no relógio e em que ordem. Treino sempre está.')}</p>
      <div class="card" style="padding:4px 12px">${filas}</div></div>`;
  };
  // 1.13 · Complicaciones (Premium): cuáles hay y cómo ponerlas. Se eligen en el reloj, al editar la esfera.
  SCREENS.relojComplicaciones = () => {
    const L = [['🏋️', T('Entreno de hoy', 'Today’s workout', 'Treino de hoje'), T('La rutina que toca hoy y sus minutos, o ✓ si ya entrenaste', 'Today’s routine and its minutes, or ✓ if you already trained', 'A rotina de hoje e seus minutos, ou ✓ se já treinou')],
      ['💧', T('Agua', 'Water', 'Água'), T('Anillo azul con lo que llevas de tu meta', 'Blue ring with your progress toward your goal', 'Anel azul com o quanto já bebeu da meta')],
      ['🌙', T('Ayuno', 'Fasting', 'Jejum'), T('Anillo violeta con las horas de ayuno', 'Purple ring with your fasting hours', 'Anel violeta com as horas de jejum')],
      ['⭐', T('Puntos de Mi PandarIA', 'Mi PandarIA points', 'Pontos do Mi PandarIA'), T('Tus puntos de hoy', 'Your points today', 'Seus pontos de hoje')],
      ['🔥', T('Racha', 'Streak', 'Sequência'), T('Días seguidos cumpliendo', 'Days in a row', 'Dias seguidos')],
      ['🐼', T('Resumen de PandarIA', 'PandarIA summary', 'Resumo do PandarIA'), T('Entreno, agua y puntos juntos (solo en el hueco grande)', 'Workout, water and points together (large slot only)', 'Treino, água e pontos juntos (só no espaço grande)')]];
    const filas = L.map(([e, n, d], i) => `<div class="row" style="gap:10px;padding:8px 0;${i ? 'border-top:1px solid var(--line)' : ''}"><span style="color:var(--act);width:26px;display:inline-flex;justify-content:center">${EI(e,20)}</span><span class="grow"><div class="b">${n}</div><div class="xs mut">${d}</div></span></div>`).join('');
    const paso = (n, t) => `<div class="row" style="gap:10px;align-items:flex-start;padding:5px 0"><span class="tag" style="min-width:22px;text-align:center">${n}</span><span class="sm" style="line-height:1.45">${t}</span></div>`;
    return lhdr(T('Complicaciones', 'Complications', 'Complicações')) + `<div class="lbody">
      <div class="sec">${T('Cómo ponerlas', 'How to add them', 'Como colocar')}</div><div class="card">
        ${paso(1, T('En el reloj, mantén pulsada la esfera y toca <b>Editar</b>.', 'On the watch, touch and hold the watch face and tap <b>Edit</b>.', 'No relógio, toque e segure o mostrador e toque em <b>Editar</b>.'))}
        ${paso(2, T('Desliza hasta <b>Complicaciones</b> y toca el hueco que quieras.', 'Swipe to <b>Complications</b> and tap the slot you want.', 'Deslize até <b>Complicações</b> e toque no espaço que quiser.'))}
        ${paso(3, T('Elige <b>PandarIA Fit</b>: cada una sale con su icono y su nombre.', 'Choose <b>PandarIA Fit</b>: each one shows its icon and name.', 'Escolha <b>PandarIA Fit</b>: cada uma aparece com seu ícone e nome.'))}
        ${paso(4, T('Pulsa la corona para guardar. Al tocarla en la esfera se abre su sección.', 'Press the Digital Crown to save. Tapping it on the face opens its section.', 'Pressione a coroa para salvar. Ao tocar nela no mostrador, abre a seção.'))}</div>
      <div class="sec">${T('Las que hay', 'Available', 'Disponíveis')}</div><div class="card" style="padding:4px 12px">${filas}</div>
      <p class="xs mut" style="line-height:1.5;margin-top:12px">${T('Se actualizan solas unas pocas veces por hora y al cambiar algo en el reloj. También puedes elegirlas en la app Watch del iPhone › Galería de esferas.', 'They update on their own a few times an hour and when something changes on the watch. You can also choose them in the Watch app on your iPhone › Face Gallery.', 'Elas se atualizam sozinhas algumas vezes por hora e quando algo muda no relógio. Você também pode escolhê-las no app Watch do iPhone › Galeria de mostradores.')}</p></div>`;
  };
  A.relojSecMover = v => { const [k, d] = String(v).split('|'), o = seccOrden(), i = o.indexOf(k), j = i + (+d || 0); if (i < 0 || j < 0 || j >= o.length) return;
    [o[i], o[j]] = [o[j], o[i]]; const w = WS(); w.seccOrden = o; w.secciones = seccVisibles(); save(); renderLayers(); ultC = ''; pedir(); };
  A.relojSecVer = k => { if (k === 'entreno') return; const w = WS(), oc = new Set(w.seccOcultas || []); oc.has(k) ? oc.delete(k) : oc.add(k); w.seccOcultas = [...oc]; w.secciones = seccVisibles(); save(); renderLayers(); ultC = ''; pedir(); };
  A.relojZTog = () => { const w = wsMigrar(); w.zonas = !w.zonas; save(); renderLayers(); ultC = ''; pedir(); };
  if (typeof IN === 'object') IN.relojZ = el => {
    const w = WS(), k = el.dataset.k, v = parseInt(String(el.value).replace(/\D/g, ''), 10);
    const ok = k === 'fcMax' ? v >= 120 && v <= 230 : v >= 30 && v <= 120;
    if (!el.value.trim()) delete w[k]; else if (ok) w[k] = v; else return;
    save(); ultC = ''; pedir(); clearTimeout(IN.relojZ.t); IN.relojZ.t = setTimeout(() => { if (LAYERS.some(l => l.t === 'relojZonas')) renderLayers(); }, 900);
  };
  // fila «Apple Watch» en Ajustes › Salud, debajo de lo de Salud
  if (SCREENS.hcMenu){ const o = SCREENS.hcMenu, MARCA = '<p class="xs mut" style="line-height:1.5;margin-top:16px">';
    SCREENS.hcMenu = p => { const h = o(p), i = h.lastIndexOf(MARCA); if (i < 0) return h;
      const fila = `<div class="sec">Apple Watch</div><div class="card" style="padding:4px 12px"><button class="srow" data-a="reloj"><span class="grow"><div class="b">Apple Watch</div><div class="xs mut">${estadoTxt()[0]}</div></span>${I('right', 16)}</button></div>`;
      return h.slice(0, i) + fila + h.slice(i); }; }

  /* ---------- Arranque ---------- */
  function iniciar(){
    WS();
    safe(() => W.addListener('mensaje', e => e && e.m && orden(e.m)));
    safe(() => W.addListener('estado', e => { const antes = EST.alcanzable; EST = e || EST; if (EST.alcanzable && !antes){ ultC = ''; ultA = ''; } pedir(); }));
    safe(() => W.estado().then(e => { EST = e || EST; ultC = ''; pedir(); }));
    if (typeof save === 'function'){ const s0 = save; save = function(){ const r = s0.apply(this, arguments); pedir(); return r; }; }
    // 1.13 · cambios de fase, pausas y ajustes de los intervalos y de la clase guiada (no siempre pasan por save)
    try{ if (typeof intNext === 'function'){ const f0 = intNext; intNext = function(){ const r = f0.apply(this, arguments); pedir(); return r; }; } }catch(e){}
    ['intPause', 'intAdj', 'intRound', 'guiPausa', 'guiAdj', 'guiAbrir'].forEach(k => { const f0 = A[k]; if (typeof f0 === 'function') A[k] = function(){ const r = f0.apply(this, arguments); pedir(); return r; }; });
    { const cl = closeLayer; if (typeof cl === 'function') closeLayer = function(){ const r = cl.apply(this, arguments); pedir(); return r; }; }
    { const ol = openLayer; if (typeof ol === 'function') openLayer = function(){ const r = ol.apply(this, arguments); pedir(); return r; }; }
    setInterval(pedir, 30000);   // el resumen del día (agua, ayuno, puntos) aunque no cambie nada más
    document.addEventListener('visibilitychange', () => { ultC = ''; pedir(); if (!document.hidden) pendientesNativas();  if (!document.hidden && S.watchAyuno) setTimeout(ayunoPendiente, 400); });
    pendientesNativas(); [15000, 60000].forEach(ms => setTimeout(pendientesNativas, ms)); setInterval(() => { if (S.watchAyuno) ayunoPendiente(); }, 5000);
  }
  const listo = () => typeof S !== 'undefined' && S && S.settings && typeof SCREENS === 'object';
  const go = () => listo() ? iniciar() : setTimeout(go, 100);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  window.PF_relojPedir = pedir;
  window.PF_watchDebug = () => ({contexto: contexto(), enVivo: enVivo(), EST});
})();
