// Pruebas automáticas de PandarIA Fit
// Cargan www/index.html en un navegador simulado (jsdom), con fecha y azar fijos, y comprueban que
// los algoritmos dan exactamente los mismos resultados que los guardados en tests/resultados.json.
//   node tests/pruebas.mjs                 → compara (falla si algo cambió)
//   node tests/pruebas.mjs --actualizar    → guarda los resultados actuales como los correctos
//                                            (solo cuando Eddy aprueba un cambio a propósito)
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

process.env.TZ = 'UTC';
const DIR = path.dirname(fileURLToPath(import.meta.url));
const HTML = path.join(DIR, '..', 'www', 'index.html');
const ESPERADO = path.join(DIR, 'resultados.json');
const COPIA07 = path.join(DIR, 'copia-0.7.json');
const ACTUALIZAR = process.argv.includes('--actualizar');
const NOW = Date.UTC(2026, 10, 12, 12, 0, 0); // 12 nov 2026, 12:00

/* ---------- Navegador simulado con fecha y azar fijos ---------- */
function abrir(storage) {
  const errores = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errores.push(String(e.message || e).slice(0, 300)));
  vc.on('error', e => errores.push(String(e).slice(0, 300)));
  const dom = new JSDOM(fs.readFileSync(HTML, 'utf8'), {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc,
    beforeParse(w) { w.__pfSinSalida = true;
      w.PF_REGION = 'ES'; // 1.9.2: unidades métricas en las pruebas, aunque el navegador simulado sea de EE. UU.
      let now = NOW;
      const RD = w.Date;
      class FD extends RD { constructor(...a) { if (a.length === 0) super(now); else super(...a); } static now() { return now; } }
      w.Date = FD;
      w.__setNow = t => { now = t; };
      let seed = 1;
      w.__seed = n => { seed = n >>> 0 || 1; };
      w.Math.random = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
      w.HTMLCanvasElement.prototype.getContext = () => null;
      w.matchMedia = w.matchMedia || (() => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }));
      w.scrollTo = () => {};
      w.Element.prototype.scrollIntoView = () => {};
      if (storage) for (const [k, v] of Object.entries(storage)) w.localStorage.setItem(k, v);
    }
  });
  return { w: dom.window, errores, cerrar: () => dom.window.close() };
}
const espera = ms => new Promise(r => setTimeout(r, ms));

/* ---------- Ayudas que viven dentro de la app ---------- */
const HOMBRE = { name: 'A', age: 30, height: 178, weight: 80, sex: 'h', fitness: 'activo' };
const MUJER = { name: 'B', age: 34, height: 163, weight: 60, sex: 'm', fitness: 'activo' };
const AYUDAS = () => `
window.HOMBRE = ${JSON.stringify(HOMBRE)}; window.MUJER = ${JSON.stringify(MUJER)};
window.__NOW = ${NOW};
window.__clean = o => JSON.parse(JSON.stringify(o, (k, v) => ['uid','id','sid','routineId','superset','created','itemUid'].includes(k) ? undefined : (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v)));
window.__dia = (items) => { const n = nd(), k = dayKey(); n.diario[k] = items.map(([id, gr, m, t], i) => { const f = alimGet(id); return Object.assign(alimMac(f, gr), { id: 'd' + i, fid: id, n: f.n, gr, m, t: t ?? ${NOW} - 3600000 }); }); return k; };
window.__reset = (profile, settings) => {
  NUT_DAY = null;
  __seed(7); __setNow(${NOW});
  S = DEF(); S.settings.onboarded = true; Object.assign(S.settings, settings || {});
  S.profile = Object.assign({ injuries: [] }, profile || {});
  if (S.profile.weight) S.measures.push({ id: 'm0', date: ${NOW} - 90 * DAY, peso: S.profile.weight });
  loadExercises([]); TPLM_reset();
};
// Historial sintético: n sesiones de una rutina, una cada 'cada' días, terminando hace 'fin' días.
// Las cargas suben 'paso' kg por sesión; en la última se llega al tope del rango si 'tope'.
window.__hist = (r, o) => {
  o = Object.assign({ n: 6, cada: 3, fin: 1, base: 0.6, paso: 2.5, tope: true, intensidad: 7, rir: 2 }, o);
  for (let k = 0; k < o.n; k++) {
    const end = ${NOW} - (o.fin + (o.n - 1 - k) * o.cada) * DAY, last = k === o.n - 1;
    const items = r.items.map(it => { const ex = getEx(it.exId); return { exId: it.exId, note: '', sets: it.sets.filter(s => s.t !== 'c').map(s => {
      if (ex.mode === 't') return { t: 'n', time: (+s.time || 30) + k * 5, done: true };
      const reps = it.range ? (last && o.tope ? it.range[1] : it.range[0] + (k % 2)) : (+s.reps || 10);
      const kg = ex.mode === 'p' ? Math.round(((+s.kg || 20) * o.base + k * o.paso) * 2) / 2 : null;
      return { t: 'n', kg, reps, done: true, rir: o.rir }; }) }; });
    const s = { id: 's' + k + '_' + r.id, routineId: r.id, routineName: r.name, start: end - 3600000, end, intensity: o.intensidad, checkin: null, items };
    s.vol = sessionVolume(s); s.prs = []; S.sessions.push(s);
    S.firstSession = S.firstSession || end; S.periodStart = S.periodStart || end;
  }
  S.sessions.sort((a, b) => a.end - b.end);
};
window.__routine = (items, o) => { const r = newRoutine(Object.assign({ name: 'Prueba', items, pandaria: true, goal: 'musculo' }, o || {})); r.id = 'r_' + (S.routines.length + 1); S.routines.push(r); return r; };
`;

/* ---------- Casos ---------- */
// Cada caso es una función que se ejecuta DENTRO de la app y devuelve un resultado que se puede guardar.
const casos = [];
const caso = (nombre, fn) => casos.push([nombre, fn]);

// 1-6 · Prescripción por objetivo y nivel
for (const goal of ['fuerza', 'musculo', 'grasa', 'resistencia', 'flexibilidad', 'salud']) {
  caso(`prescripcion_${goal}`, new Function(`__reset(${JSON.stringify(HOMBRE)});
    const out = {}; for (const id of ['sentadilla','curl_barra','plancha','correr_cinta','est_isquios']) { const ex = EX[id] || Object.values(EX).find(x => x.id.startsWith(id.split('_')[0]));
      out[ex.id] = [1,2,3].map(l => prescribe(ex, '${goal}', l)); } return out;`));
}
// 7-9 · Prescripción con perfiles especiales
caso('prescripcion_mayor_55', () => { __reset({ age: 55, height: 170, weight: 75, sex: 'h' }); return ['sentadilla', 'press_banca'].map(id => prescribe(EX[id], 'musculo', 2)); });
caso('prescripcion_sedentario', () => { __reset({ age: 40, height: 165, weight: 70, sex: 'm', fitness: 'sedentario' }); return ['sentadilla', 'press_banca'].map(id => prescribe(EX[id], 'musculo', 1)); });
caso('prescripcion_menor_16', () => { __reset({ age: 16, height: 170, weight: 60, sex: 'h' }); return ['sentadilla', 'press_banca'].map(id => prescribe(EX[id], 'fuerza', 1)); });
// 10-13 · Peso inicial estimado
caso('peso_inicial_hombre', () => { __reset(HOMBRE); return ['sentadilla', 'press_banca', 'peso_muerto', 'curl_barra', 'press_militar'].map(id => [1, 3].map(l => { S.settings.level = ['', 'principiante', 'intermedio', 'avanzado'][l]; return estimateKg(id, 8); })); });
caso('peso_inicial_mujer', () => { __reset(MUJER, { level: 'intermedio' }); return ['sentadilla', 'press_banca', 'hip_thrust', 'remo_barra'].map(id => estimateKg(id, 10)); });
caso('peso_inicial_sin_perfil', () => { __reset(); return ['sentadilla', 'press_banca'].map(id => estimateKg(id, 10)); });
caso('items_construidos', () => { __reset(HOMBRE); return __clean(['sentadilla', 'plancha', 'curl_barra'].map(id => buildItem(id, 'musculo', 2))); });
// 14-20 · Nutrición
for (const goal of ['bajar', 'mantener', 'ganar']) caso(`nutricion_hombre_${goal}`, new Function(`__reset(${JSON.stringify(HOMBRE)}); nut().goal='${goal}'; return calcNutrition();`));
caso('nutricion_mujer_ganar', () => { __reset(MUJER); nut().goal = 'ganar'; return calcNutrition(); });
caso('nutricion_imc_bajo', () => { __reset({ age: 25, height: 180, weight: 55, sex: 'h' }); nut().goal = 'bajar'; return calcNutrition(); });
caso('nutricion_menor', () => { __reset({ age: 16, height: 170, weight: 60, sex: 'm' }); nut().goal = 'bajar'; return calcNutrition(); });
caso('nutricion_sin_perfil', () => { __reset(); return calcNutrition(); });
// 21-22 · Agua
caso('agua_sin_entreno', () => { __reset(HOMBRE); return waterGoal(); });
caso('agua_con_entreno', () => { __reset(HOMBRE); const r = __routine([buildItem('sentadilla', 'musculo', 2)]); __hist(r, { n: 1, fin: 0 }); return waterGoal(); });
// 23-28 · Planes semanales de PandarIA
caso('plan_musculo_3d', () => { __reset(HOMBRE); return __clean(generateProgram({ goal: 'musculo', days: 3, minutes: 60, level: 1, priorities: [], equip: S.settings.equip })); });
caso('plan_fuerza_4d', () => { __reset(HOMBRE); return __clean(generateProgram({ goal: 'fuerza', days: 4, minutes: 75, level: 2, priorities: [], equip: S.settings.equip })); });
caso('plan_grasa_2d', () => { __reset(MUJER); return __clean(generateProgram({ goal: 'grasa', days: 2, minutes: 45, level: 1, priorities: [], equip: S.settings.equip })); });
caso('plan_flexibilidad_3d', () => { __reset(MUJER); return __clean(generateProgram({ goal: 'flexibilidad', days: 3, minutes: 30, level: 1, priorities: [], equip: S.settings.equip })); });
caso('plan_salud_5d', () => { __reset({ age: 62, height: 170, weight: 78, sex: 'h' }); return __clean(generateProgram({ goal: 'salud', days: 5, minutes: 30, level: 3, priorities: [], equip: S.settings.equip })); });
caso('plan_casa_prioridad_gluteos', () => { __reset(MUJER); return __clean(generateProgram({ goal: 'musculo', days: 3, minutes: 50, level: 2, priorities: ['gluteos'], equip: ['man', 'est'] })); });
// 29-31 · Rutina por grupo muscular
caso('grupo_pecho_triceps', () => { __reset(HOMBRE); return __clean(generateByMuscles({ muscles: ['pecho', 'triceps'], goal: 'musculo', minutes: 50, level: 2, equip: S.settings.equip })); });
caso('grupo_piernas', () => { __reset(MUJER); return __clean(generateByMuscles({ muscles: ['cuadriceps', 'gluteos', 'isquios'], goal: 'fuerza', minutes: 60, level: 2, equip: S.settings.equip })); });
caso('grupo_espalda_20min', () => { __reset(HOMBRE); return __clean(generateByMuscles({ muscles: ['dorsales'], goal: 'musculo', minutes: 20, level: 1, equip: S.settings.equip })); });
// 32-35 · Sugerencias en vivo
const SUG = (o, ret) => `__reset(${JSON.stringify(HOMBRE)}, {level:'intermedio'}); const r = __routine([buildItem('press_banca','musculo',2), buildItem('sentadilla','musculo',2), buildItem('dominadas','musculo',2), buildItem('plancha','musculo',2)]);
  __hist(r, ${JSON.stringify(o)}); return r.items.map(it => it.sets.map((s, i) => __clean(suggestSet(r, it, i))))${ret || ''};`;
caso('sugerencia_tras_tope', new Function(SUG({ n: 4, tope: true })));
caso('sugerencia_sin_tope', new Function(SUG({ n: 4, tope: false })));
caso('sugerencia_tras_parar_30_dias', new Function(SUG({ n: 4, fin: 30 })));
caso('sugerencia_esfuerzo_alto', new Function(SUG({ n: 5, intensidad: 10 })));
caso('sugerencia_esfuerzo_alto_al_fallo', new Function(SUG({ n: 5, intensidad: 10, rir: 0 })));
// 36-38 · Análisis después de entrenar
caso('analisis_tras_sesion', () => { __reset(HOMBRE, { level: 'intermedio' }); const r = __routine([buildItem('press_banca', 'musculo', 2), buildItem('remo_barra', 'musculo', 2), buildItem('curl_barra', 'musculo', 2)]);
  __hist(r, { n: 6, tope: true }); const created = S.sessions.map(x => afterSession(x)).flat(); return __clean({ created, sugg: r.sugg, completions: r.completions }); });
caso('analisis_estancado', () => { __reset(HOMBRE, { level: 'intermedio' }); const r = __routine([buildItem('press_banca', 'musculo', 2), buildItem('sentadilla', 'musculo', 2)]);
  __hist(r, { n: 7, paso: 0, tope: false }); const created = S.sessions.map(x => afterSession(x)).flat(); return __clean({ created, sugg: r.sugg }); });
caso('analisis_poco_sueno', () => { __reset(HOMBRE, { level: 'intermedio' }); const r = __routine([buildItem('press_banca', 'musculo', 2)]);
  __hist(r, { n: 5 }); S.sessions.forEach(x => x.checkin = { sleep: 0, energy: 1, sore: 1 }); const created = S.sessions.map(x => afterSession(x)).flat(); return __clean(created.map(c => c.kind)); });
caso('series_por_musculo', () => { __reset(HOMBRE); const r = __routine(generateProgram({ goal: 'musculo', days: 3, minutes: 60, level: 2, priorities: [], equip: S.settings.equip })[0].items);
  __hist(r, { n: 6, cada: 2 }); return { sets: muscleSets(7), lagging: laggingMuscles() }; });
// 39-40 · Alternativas y orden de la sesión
caso('alternativas', () => { __reset(HOMBRE); return ['press_banca', 'sentadilla', 'dominadas', 'curl_barra'].map(id => alternatives(id).slice(0, 5)); });
caso('orden_de_la_sesion', () => { __reset(HOMBRE); const ids = ['curl_barra', 'plancha', 'sentadilla', 'ext_cuadriceps', 'press_banca', 'mov_articular', 'remo_barra'];
  return orderItems(ids.map(id => buildItem(id, 'musculo', 2))).map(x => x.exId); });
// 41-43 · Seguridad del perfil
caso('bloqueo_lesion_rodilla', () => { __reset({ age: 30, height: 175, weight: 75, sex: 'h', injuries: ['rodilla'] }); return Object.keys(EX).filter(id => profileBlocks(id)).sort(); });
caso('bloqueo_edad_65', () => { __reset({ age: 65, height: 170, weight: 75, sex: 'm' }); return Object.keys(EX).filter(id => profileBlocks(id)).sort(); });
caso('bloqueo_imc_32', () => { __reset({ age: 40, height: 170, weight: 93, sex: 'h' }); return { bmi: bmi(), blocked: Object.keys(EX).filter(id => profileBlocks(id)).sort() }; });
// 44-45 · Periodización y descansos
caso('periodizacion_6_semanas', () => { __reset(HOMBRE); const r = __routine([buildItem('sentadilla', 'musculo', 2)]); const out = [];
  for (let w = 0; w < 7; w++) { S.periodStart = __NOW - w * 7 * DAY; out.push([periodPhase(r), phaseInfo()]); } return out; });
caso('descansos_preajustes', () => { __reset(HOMBRE); const it = buildItem('sentadilla', 'fuerza', 2); [0.5, 0.7].forEach(f => it.sets.unshift({ t: 'c', kg: 40 * f, reps: 5 }));
  const out = [restPreset(it, 'warm'), it.sets.map((s, i) => restFor(it, i)), restPreset(it, 'end'), it.sets.map((s, i) => restFor(it, i)), restPreset(it, 'same'), it.sets.map((s, i) => restFor(it, i))]; return out; });
// 46-47 · Informes y metas
caso('informe_semanal', () => { __reset(HOMBRE); const r = __routine([buildItem('press_banca', 'musculo', 2), buildItem('sentadilla', 'musculo', 2)]); __hist(r, { n: 8, cada: 2 });
  return __clean({ report: weekReport(weekKey(__NOW - 7 * DAY)), streak: streakWeeks(), records: records() }); });
caso('equilibrio_muscular', () => { __reset(HOMBRE); const r = __routine([buildItem('press_banca', 'musculo', 2), buildItem('press_inclinado_barra', 'musculo', 2), buildItem('curl_barra', 'musculo', 2)]); __hist(r, { n: 8, cada: 2 });
  return __clean(balanceReport(28)); });
// 48-49 · Ayuno
caso('ayuno_consejos_exigente', () => { __reset({ age: 30, height: 175, weight: 75, sex: 'h', fitness: 'sedentario' }); const f = nut().fast; f.plan = '20:4'; f.screened = true; nut().goal = 'ganar'; return fastAdvice(); });
caso('ayuno_consejos_activo', () => { __reset(HOMBRE); const f = nut().fast; f.plan = '16:8'; f.screened = true; f.active = { start: __NOW - 26 * 3600000, goalH: 16 }; nut().goal = 'bajar'; return fastAdvice(); });
// 50 · Consejos del día
caso('consejo_del_dia', () => { __reset(HOMBRE); const out = []; for (let d = 0; d < 5; d++) { __setNow(__NOW + d * DAY); out.push(tipOfDay('nut'), tipOfDay('entreno')); } __setNow(__NOW); return out; });

// 52-58 · Diario de comidas
caso('alimentos_base', () => { const L = Object.values(ALIM), cats = {}; L.forEach(f => cats[f.cat] = (cats[f.cat] || 0) + 1);
  return { n: L.length, cats, muestra: ['09003', '01077', '05064', '18069', '20045', '16015', '36403', '04053'].map(id => { const f = ALIM[id]; return [f.n, f.k, f.p, f.c, f.g, f.fl, f.por]; }) }; });
caso('alimentos_busqueda', () => { __reset(HOMBRE); const out = {};
  ['palta', 'aguacate', 'frijoles', 'porotos negros', 'fresa', 'frutilla', 'patata', 'papa', 'elote', 'choclo', 'yuca', 'pollo', 'queso', 'jugo naranja', 'arroz', 'platano', 'cacahuate', 'zumo', 'jitomate', 'betabel']
    .forEach(q => out[q] = alimSearch(q).slice(0, 5).map(f => f.n)); return out; });
caso('alimentos_preferencias', () => { __reset(HOMBRE); const ids = ['01077', '18069', '09040', '05064', '15121', '15270', '16087', '12061', '16426', '01123', '19296', '36403'];
  const out = {}; [['todo', []], ['vegetariano', []], ['vegano', []], ['todo', ['L', 'G']], ['todo', ['M', 'N', 'C', 'P']]].forEach(([d, e]) => { nd().prefs = { dieta: d, evitar: e }; out[d + ':' + e.join('')] = ids.map(id => alimConflicts(ALIM[id])); }); return out; });
caso('alimentos_receta', () => { __reset(HOMBRE); const r = { id: 'r1', n: 'Lentejas', rac: 2, items: [{ f: '16070', g: 400 }, { f: '11124', g: 100 }, { f: '04053', g: 20 }] }; nd().recetas.push(r);
  const f = alimGet('r1'); return { k: f.k, p: f.p, c: f.c, g: f.g, fl: f.fl, por: f.por, racion: alimMac(f, f.por[0][1]) }; });
caso('alimentos_propio', () => { __reset(HOMBRE); A.alNew = A.alNew; nd().alim.push({ id: 'p1', n: 'Barrita', k: 400, p: 25, c: 45, g: 12.5, f: null, a: null, na: null, fl: 'MV', por: [['1 barrita', 40]] });
  const f = alimGet('p1'); return [f.cat, f.propio, alimMac(f, 40), alimSearch('barri').map(x => x.n)]; });
caso('alimentos_totales_dia', () => { __reset(HOMBRE); const n = nd(), k = dayKey();
  [['09040', 236, 'desayuno'], ['01077', 244, 'desayuno'], ['20045', 180, 'almuerzo'], ['05064', 172, 'almuerzo'], ['04053', 13.5, 'almuerzo']].forEach(([id, gr, m], i) => { const f = alimGet(id); (n.diario[k] = n.diario[k] || []).push(Object.assign(alimMac(f, gr), { id: 'e' + i, fid: id, n: f.n, gr, m, t: 0 })); });
  return { tot: dayTotals(k), recientes: alimRecent().map(f => f.n) }; });
caso('alimentos_modo_habitos', () => { __reset(HOMBRE); nut().habitos = true; const k = dayKey(), n = nd();
  ['09040', '11090', '05064'].forEach((id, i) => { const f = alimGet(id); (n.diario[k] = n.diario[k] || []).push(Object.assign(alimMac(f, 100), { id: 'h' + i, fid: id, n: f.n, gr: 100, m: i ? 'almuerzo' : 'desayuno', t: 0 })); });
  const html = diarioCard(); return { numeros: /\d\s?kcal/.test(html), resumen: habitosResumen(k).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() }; });

// 59-64 · Etapa 4: reglas que cambian resultados
caso('ritmos_nutricion', () => { __reset(HOMBRE); const out = {}; for (const g of ['bajar', 'ganar']) for (const r of ['lento', 'normal', 'rapido']) { nut().goal = g; nut().ritmo = r; const c = calcNutrition(); out[g + ':' + r] = [c.kcal, c.prot, c.carbs]; }
  nut().goal = 'bajar'; nut().ritmo = 'rapido'; S.profile.weight = 120; S.measures = [{ id: 'm', date: __NOW - 90 * DAY, peso: 120 }]; out.grande = calcNutrition().kcal; return out; });
caso('ajuste_automatico', () => { __reset(HOMBRE); nut().goal = 'mantener'; const n = nd();
  for (let i = 1; i <= 14; i++) { const k = dayKey(__NOW - i * DAY); n.diario[k] = [{ id: 'a' + i, fid: '20045', n: 'Arroz', gr: 500, m: 'almuerzo', k: 1300, p: 0, c: 0, g: 0, t: 0 }, { id: 'b' + i, fid: '05064', n: 'Pollo', gr: 400, m: 'cena', k: 1000, p: 0, c: 0, g: 0, t: 0 }]; }
  S.measures = [{ id: 'w1', date: __NOW - 15 * DAY, peso: 80.6 }, { id: 'w2', date: __NOW - 8 * DAY, peso: 80.3 }, { id: 'w3', date: __NOW - 1 * DAY, peso: 80 }];
  const c = calcNutrition(); const raro = (() => { S.measures[2].peso = 70; return calcNutrition().adapt; })(); return { kcal: c.kcal, tdee: c.tdee, adapt: c.adapt, raro, trend: weightTrend() }; });
caso('agua_por_tamano', () => { const out = {}; [['h', 50], ['h', 80], ['h', 130], ['m', 50], ['m', 70], ['m', 110], ['x', 75]].forEach(([sex, w]) => { __reset({ age: 30, height: 170, weight: w, sex }); out[sex + w] = waterGoal(); }); return out; });
caso('dia_con_poco_descanso', () => { __reset(HOMBRE, { level: 'intermedio' }); const r = __routine([buildItem('press_banca', 'musculo', 2), buildItem('dominadas', 'musculo', 2)]); __hist(r, { n: 4, tope: true });
  const normal = r.items.map(it => suggestSet(r, it, 0)); WK_AJUSTE = { f: kb('recuperacion.ajuste').f, why: 'Hoy llegas con poco descanso: 10 % menos de carga', rid: r.id, t: __NOW };
  const suave = r.items.map(it => suggestSet(r, it, 0)); const otra = suggestSet(Object.assign({}, r, { id: 'otra' }), r.items[0], 0); WK_AJUSTE = null; return __clean({ normal, suave, otra }); });
caso('estado_de_recuperacion', () => { __reset(HOMBRE); const r = __routine([buildItem('press_banca', 'musculo', 2), buildItem('remo_barra', 'musculo', 2)]); const out = { nada: recoveryState(r) };
  __hist(r, { n: 1, fin: 0.5, intensidad: 10 }); out.reciente = recoveryState(r); S.sessions.forEach(x => x.checkin = { sleep: 0, energy: 0, sore: 1 }); __hist(r, { n: 2, fin: 0.3 }); S.sessions.forEach(x => x.checkin = { sleep: 0, energy: 1, sore: 1 }); out.mal = recoveryState(r); return out; });
caso('alternativas_sin_barra_marcada', () => { __reset(HOMBRE); S.settings.equip = ['pc', 'est']; return ['press_banca', 'sentadilla', 'curl_barra', 'peso_muerto'].map(id => alternatives(id).slice(0, 3)); });

// 65-71 · Etapa 5: suplementos, calidad de la dieta, menús, agua, ayuno y modo viaje
caso('agua_bebidas_y_cafeina', () => { __reset(HOMBRE); const k = __dia([['14209', 237, 'desayuno'], ['01077', 244, 'desayuno'], ['14148', 355, 'almuerzo'], ['14003', 356, 'cena'], ['20045', 200, 'almuerzo'], ['14210', 30, 'merienda']]); nut().water[k] = 500;
  return { bebidas: diaryDrinks(k), total: waterToday(k), adulto: cafLimit(), embarazo: (S.profile.sex = 'm', S.profile.embarazo = true, cafLimit()), menor: (S.profile.age = 16, cafLimit()) }; });
caso('agua_entreno_largo', () => { const out = {}; [0, 45, 60, 90, 120, 200].forEach(min => { __reset(HOMBRE); if (min) S.sessions.push({ id: 's', routineId: 'r', start: __NOW - min * 60000 - 60000, end: __NOW - 60000, items: [] }); out[min] = waterGoal(); }); return out; });
caso('calidad_de_la_dieta', () => { __reset(HOMBRE); const k = __dia([['20038', 45, 'desayuno'], ['01077', 244, 'desayuno'], ['05064', 172, 'almuerzo'], ['20045', 200, 'almuerzo'], ['07029', 120, 'cena'], ['18069', 100, 'cena'], ['16070', 198, 'cena']]); return dietQuality(k); });
caso('menu_de_ejemplo', () => { const out = {}; for (const [d, e] of [['todo', []], ['vegetariano', []], ['vegano', []], ['todo', ['L', 'G']], ['todo', ['P', 'C', 'H']]]) { __reset(HOMBRE); nd().prefs = { dieta: d, evitar: e }; const c = calcNutrition(); const m = buildMenu(c, 20261112);
  const ids = m.meals.flatMap(M => M.items.map(it => it.id)); out[d + ':' + e.join('')] = { kcal: Math.round(m.T.k), objetivo: c.kcal, prot: Math.round(m.T.p), conflictos: ids.filter(id => alimConflicts(ALIM[id]).length), comidas: m.meals.map(M => M.m + ':' + M.items.map(it => it.id + '/' + it.gr).join(',')) }; } return out; });
caso('modo_viaje', () => { __reset(HOMBRE, { level: 'intermedio', equip: EQUIP_GYM.slice() }); const ids = ['press_banca', 'remo_barra', 'peso_muerto', 'press_militar', 'curl_barra', 'jalon_pecho', 'flexiones'].filter(id => EX[id]);
  const out = {}; for (const eq of ['pc', 'bnd', 'hotel']) { const used = []; out[eq] = ids.map(id => { const it = buildItem(id, 'musculo', 2); const x = travelItem(it, VIAJE_EQ[eq], used); return [id, x.exId, x.sets.map(s => [s.kg, s.reps, s.time])[0]]; }); } return out; });
caso('ayuno_desde_el_diario', () => { __reset(HOMBRE); __dia([['20038', 45, 'desayuno', __NOW - 10 * 3600000], ['14209', 237, 'desayuno', __NOW - 2 * 3600000], ['05064', 172, 'almuerzo', __NOW - 5 * 3600000]]); return { ultima: (__NOW - lastMealTs()) / 3600000, ventana: fastWindowHtml().replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() }; });
caso('suplementos_pantalla', () => { __reset(HOMBRE); const txt = () => SCREENS.suplementos({}).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '); const sano = txt(); S.profile.sex = 'm'; S.profile.embarazo = true; saludSet('presion', true); saludSet('rinon', true); const avisos = txt(); S.profile.age = 16; const menor = txt();
  return { dosis: (sano.match(/\d[\d,–]* (?:a \d+ )?(?:g|mg)[^.]*?(?:día|kg|ti\))/g) || []).slice(0, 8), avisos: (avisos.match(/(En embarazo|Con la presión|Con una enfermedad del riñón)[^.]*\./g) || []), menor: /no da dosis/.test(menor) && !/3 a 5 g/.test(menor) }; });

/* ---------- Ejecución ---------- */
const resultados = {}, fallos = [];
const { w, errores, cerrar } = abrir();
await espera(1500);
w.eval(AYUDAS());
for (const [nombre, fn] of casos) {
  try {
    const body = `(${fn.toString()})()`;
    resultados[nombre] = JSON.parse(JSON.stringify(w.eval(body) ?? null));
  } catch (e) { fallos.push(`${nombre}: error al ejecutar → ${e.message}`); }
}
const ALI = JSON.parse(w.eval(`JSON.stringify({list:Object.values(ALIM), cats:Object.keys(ALIM_CATS), fl:Object.keys(ALIM_FL)})`));
const BIB = JSON.parse(w.eval(`JSON.stringify({rules:KB_RULES, src:KB_SRC, lic:Object.keys(KB_LIC), ev:Object.keys(KB_EV), areas:Object.keys(KB_AREAS), ver:KB_VER, log:KB_LOG, frozen:KB_RULES.every(r=>typeof r.v!=='object'||Object.isFrozen(r.v)), why:KB_WHY.map(x=>x[1]), sugg:Object.values(KB_SUGG)})`));
cerrar();

/* ---------- Comprobaciones que no dependen de resultados guardados ---------- */
const comprobaciones = [];
const comprobar = (nombre, ok, detalle) => { comprobaciones.push(nombre); if (!ok) fallos.push(`${nombre}: ${detalle || 'falló'}`); };
comprobar('la app arranca sin errores', !errores.length, errores.join(' | '));

// Copia de la 0.7: se carga, se migra sin perder datos y se guarda una copia previa
if (fs.existsSync(COPIA07)) {
  const raw = fs.readFileSync(COPIA07, 'utf8'), d0 = JSON.parse(raw);
  const a = abrir({ 'pandaria-fit-v1': raw });
  await espera(1500);
  const st = JSON.parse(a.w.eval('JSON.stringify(S)'));
  const keep = k => JSON.stringify(st[k]) === JSON.stringify(d0[k]);
  comprobar('copia 0.7: rutinas intactas', keep('routines'));
  comprobar('copia 0.7: historial intacto', keep('sessions'));
  comprobar('copia 0.7: medidas, perfil, metas y plan intactos', ['measures', 'profile', 'goals', 'plan', 'nutri', 'customEx', 'achievements'].every(keep));
  comprobar('copia 0.7: ajustes conservados', Object.keys(d0.settings).every(k => JSON.stringify(st.settings[k]) === JSON.stringify(d0.settings[k])));
  comprobar('copia 0.7: sube a la versión de datos actual', st.v === a.w.eval('typeof DATA_VER !== "undefined" ? DATA_VER : null'), `v=${st.v}`);
  comprobar('copia 0.7: guarda una copia antes de migrar', a.w.localStorage.getItem('pandaria-fit-antes-v' + (d0.v || 1)) === raw);
  // la app sigue funcionando con esos datos: todas las pestañas se dibujan
  let tabsOk = true, tabErr = '';
  for (const t of ['rutinas', 'explorar', 'nutricion', 'historial', 'ajustes']) { try { a.w.eval(`TAB='${t}'; render();`); } catch (e) { tabsOk = false; tabErr += t + ': ' + e.message + ' '; } }
  comprobar('copia 0.7: todas las pestañas se abren', tabsOk && !a.errores.length, tabErr + a.errores.join(' | '));
  // importarla a mano desde Ajustes también la migra
  a.w.eval(`S=DEF(); save(true); confirmBox=o=>o.ok(); importText(${JSON.stringify(raw)});`);
  const st2 = JSON.parse(a.w.eval('JSON.stringify(S)'));
  comprobar('copia 0.7: importar desde Ajustes conserva todo', JSON.stringify(st2.sessions) === JSON.stringify(d0.sessions) && JSON.stringify(st2.routines) === JSON.stringify(d0.routines) && st2.v === st.v);
  // abrir de nuevo no vuelve a migrar ni pisa la copia previa
  const raw2 = a.w.localStorage.getItem('pandaria-fit-v1'); a.cerrar();
  const b = abrir({ 'pandaria-fit-v1': raw2, ['pandaria-fit-antes-v' + (d0.v || 1)]: raw });
  await espera(1500);
  comprobar('copia 0.7: una segunda carga no cambia nada', b.w.eval('JSON.stringify(S.sessions)') === JSON.stringify(d0.sessions) && b.w.localStorage.getItem('pandaria-fit-antes-v' + (d0.v || 1)) === raw);
  b.cerrar();
} else fallos.push('falta tests/copia-0.7.json');


/* ---------- Copia en Google Drive: el contenido de la copia y la bienvenida sin cuenta ---------- */
if (fs.existsSync(COPIA07)) {
  const a = abrir({ 'pandaria-fit-v1': fs.readFileSync(COPIA07, 'utf8') });
  await espera(900);
  const r = JSON.parse(a.w.eval(`(()=>{ S.settings.cloud={sub:'123',email:'a@b.c',name:'A',at:1}; const env=cloudEnvelope(); const antes=JSON.stringify({r:S.routines,s:S.sessions,m:S.measures,p:S.profile,n:S.nutri});
    const env2=JSON.parse(JSON.stringify(env)); S.routines=[]; S.sessions=[]; cloudApply(env2,'f1');
    const despues=JSON.stringify({r:S.routines,s:S.sessions,m:S.measures,p:S.profile,n:S.nutri});
    return JSON.stringify({sinCuenta: env.data.settings.cloud===undefined, app: env.app, igual: antes===despues, sigue: S.settings.cloud.sub==='123' && S.settings.cloud.fileId==='f1', resumen: env.resumen.entrenos===env.data.sessions.length,
      pasos: obPasos({pf:{}}).join(',') }); })()`));
  comprobar('copia de Drive: no incluye los datos de la cuenta', r.sinCuenta && r.app === 'PandarIA Fit');
  comprobar('copia de Drive: guardar y recuperar devuelve los mismos datos', r.igual, 'los datos cambiaron');
  comprobar('copia de Drive: al recuperar sigue conectada la misma cuenta', r.sigue);
  comprobar('copia de Drive: el resumen cuenta bien los entrenos', r.resumen);
  comprobar('bienvenida sin Google: no muestra el paso de la cuenta', !r.pasos.includes('cuenta') && r.pasos.startsWith('idioma,hola,ia,nombre,unidades,edad,cuerpo,semana,lesiones,objetivos,analisis,partida'), r.pasos);
  a.cerrar();
}

/* ---------- Recorrido de pantallas: toca los botones de cada pestaña en español y en inglés ---------- */
// Cada pestaña se abre en un navegador simulado nuevo; en español también se tocan los botones de lo que se abre.
if (fs.existsSync(COPIA07)) {
  const PELIGRO = /setLang|obLang|wipe|del|Del|Remove|import|export|Export|share|Share|Url|Mail|upd(Download|Open)|hcPrivacy|Discard|kbUrl|copy|Copy|photo|Photo|mPhoto|backup|Backup|xjump|mFile/;
  for (const lang of ['es', 'en', 'pt']) {
    let toques = 0; const fallosR = [], sinTraducir = new Set();
    for (const t of ['rutinas', 'explorar', 'nutricion', 'agua', 'ayuno', 'historial', 'ajustes', 'tarjeta']) { // 1.9.4: tu tarjeta (Mi cuenta, Mis datos personales, PandarIA Premium) // 1.3: Nutrición › Agua y la pestaña Ayuno
      const a = abrir({ 'pandaria-fit-v1': fs.readFileSync(COPIA07, 'utf8') });
      await espera(900);
      const w = a.w;
      w.history.back = () => {}; w.history.go = () => {}; w.open = () => null;
      let ultimo = null; w.addEventListener('error', e => { ultimo = e.message || String(e.error); });
      // en inglés se apunta todo texto que, después de traducir, sigue pareciendo español
      // 1.9.5: en portugués, lo mismo con palabras que solo existen en español
      if (lang === 'pt') w.eval(`const __tt=trText; window.__ES=new Set(); window.trText=t=>{ const r=__tt(t); const o=(r==null?t:r).replace(/\\s+/g,' ').trim();
        if (o.length>1 && !/doi\\.org|www\\.|https?:|meta-regressions|Calor del Atardecer|Anatomía del mal/.test(o) && (/[ñ¿¡]|ción\\b|ciones\\b/i.test(o.replace(/Español|España|piñón|Piñón|Muñoz|Ibáñez|Peña|Núñez|Jäger|Rosé|choripán|Choripán|Calor del Atardecer|Anatomía del mal/g,'')) || /(^|[^\\wÀ-ÿ-])(del|los|las|el|y|con|una|unos|unas|hoy|más|también|tienes|puedes|aquí|entreno|entrenos|rutina|rutinas|ejercicio|ejercicios|serie|series|sin|hay|tus|día|días|semanas de racha|mañana|ayuno|desayuno|almuerzo|cena)([^\\wÀ-ÿ-]|$)/.test(o))) __ES.add(o); return r; };`);
      if (lang === 'en') w.eval(`const __tt=trText; window.__ES=new Set(); window.trText=t=>{ const r=__tt(t); const o=(r==null?t:r).replace(/\\s+/g,' ').trim();
        if (o.length>1 && !/^(Jäger|Rosé)|doi\\.org|www\\.|https?:|Calor del Atardecer|Anatomía del mal/.test(o) && (/[áéíóúñ¿¡]/i.test(o.replace(/Jäger|Rosé|Pérez|choripán|Choripán|Jesús|pão de queijo|[Aa]çaí|Calor del Atardecer|Anatomía del mal|Musculação no Verão/g,'')) || /(^|[^\\wÀ-ÿ])(de|del|las|los|para|con|que|una|sin|más|tus|hoy|semana|entreno|rutina|ejercicio|serie|toca|cada|pero|hay|esta|este|también|tienes|puedes|aquí)([^\\wÀ-ÿ]|$)/.test(o.replace(/pão de queijo/g,'')))) __ES.add(o); return r; };`);
      w.eval(`S.settings.lang=${JSON.stringify(lang)}; applyLang(); const __f=alimGet('05064'); nd().diario[dayKey()]=[Object.assign(alimMac(__f,150),{id:'x1',fid:'05064',n:__f.n,gr:150,m:'almuerzo',t:Date.now()-3600000})]; save(true); window.__SNAP=JSON.stringify(S);`);
      // 1.8.1: Explorar es una capa de Rutinas y Ayuno una sección de Nutrición; los bloques desplegables se recorren abiertos
      const reset = () => w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; S=JSON.parse(__SNAP); S.settings.orden181=1; S.settings.fold=Object.fromEntries([...Object.keys(FOLD_DEF),...MEALS.map(m=>'meal-'+m[0])].map(k=>[k,true]));
        TAB=${JSON.stringify(['agua', 'ayuno'].includes(t) ? 'nutricion' : t === 'explorar' ? 'rutinas' : t === 'tarjeta' ? 'ajustes' : t)}; NSEG=${JSON.stringify(['agua', 'ayuno'].includes(t) ? t : 'comida')}; render(); ${t === 'explorar' ? 'A.openExplorar();' : t === 'tarjeta' ? 'A.verTarjeta();' : ''}`);
      const botones = () => [...w.document.querySelectorAll('[data-a]')].map(e => [e.dataset.a, e.dataset.v || '']).filter(([x]) => !PELIGRO.test(x) && x !== 'tab');
      const tocar = (x, v) => { const e = [...w.document.querySelectorAll('[data-a]')].find(e => e.dataset.a === x && (e.dataset.v || '') === v); if (!e) return false; ultimo = null; const n0 = a.errores.length;
        try { e.click(); } catch (er) { ultimo = er.message; } if (!ultimo && a.errores.length > n0) ultimo = a.errores[a.errores.length - 1]; return true; };
      const vistos = new Set(); reset();
      for (const [x, v] of botones()) {
        if (vistos.has(x + v)) continue; vistos.add(x + v);
        reset(); if (!tocar(x, v)) continue; toques++;
        if (ultimo) { fallosR.push(`${t} › ${x}(${v}): ${ultimo}`); continue; }
        if ((lang !== 'es' && x !== 'ajGrupo') || !w.eval('LAYERS.length+MODALS.length')) continue;
        for (const [y, z] of botones().filter(([y]) => y !== 'back' && y !== 'closeModal' && y !== 'cbm').slice(0, 12)) {
          if (vistos.has(x + '>' + y + z)) continue; vistos.add(x + '>' + y + z);
          reset(); tocar(x, v); if (!tocar(y, z)) continue; toques++;
          if (ultimo) fallosR.push(`${t} › ${x}(${v}) › ${y}(${z}): ${ultimo}`);
        }
      }
      await espera(200);
      if (lang !== 'es') w.eval('[...__ES]').forEach(x => sinTraducir.add(`${t}: ${x}`));
      a.cerrar();
    }
    const LN = {es:'español', en:'inglés', pt:'portugués'}[lang];
    console.log(`Recorrido en ${LN}: ${toques} botones tocados`);
    if (lang !== 'es') { comprobar(`en ${LN} no queda texto en español (${sinTraducir.size} encontrados)`, !sinTraducir.size, [...sinTraducir].slice(0, 8).join(' | ')); if (process.env.PT_LISTA) fs.writeFileSync(`/tmp/sin-traducir-${lang}.txt`, [...sinTraducir].join('\n')); }
    comprobar(`recorrido de pantallas en ${LN} sin errores (${toques} botones)`, !fallosR.length && toques > 150, fallosR.slice(0, 5).join(' | ') || `solo ${toques} botones`);
  }
}

/* ---------- Métodos especiales y zonas sensibles (1.0) ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE, {level:'intermedio'}); const out={};
    const mk=()=>({id:'rm',name:'M',pandaria:true,goal:'musculo',items:[buildItem('press_banca','musculo',2),buildItem('sentadilla','musculo',2),buildItem('curl_man','musculo',2),buildItem('remo_man','musculo',2)]});
    const ref=JSON.stringify(mk().items.map(i=>i.sets));
    for (const k of Object.keys(METODOS)){ const x=mk(); x.method=k; const n=applyMethod(x); const marcas=x.items.map(it=>it.sets.map(s=>s.m||s.t).join(','));
      const sentadilla=x.items[1].sets.some(s=>s.m==='drop'||s.m==='mini');
      x.method=null; applyMethod(x); out[k]={n, marcas, vuelve: JSON.stringify(x.items.map(i=>i.sets))===ref, sentadilla}; }
    S.settings.level='principiante'; const b=mk(); b.method='descendentes'; out.principiante=applyMethod(b); S.settings.level='intermedio';
    const d=mk(); d.method='descendentes'; applyMethod(d); const it=d.items[0]; const k0=it.sets.findIndex(s=>s.m==='drop');
    out.bajada=[suggestSet(d,it,k0-1).kg, suggestSet(d,it,k0).kg];
    const bb=mk(); bb.method='bilbo'; applyMethod(bb); const ib=bb.items[0], kb0=ib.sets.findIndex(s=>s.m==='bilbo');
    S.sessions.push({id:'sb',routineId:'rm',start:__NOW-90000000,end:__NOW-86400000,items:[{exId:ib.exId,sets:[{t:'n',m:'bilbo',kg:40,reps:22,done:true}]}]});
    out.bilboSube=suggestSet(bb,ib,kb0).kg;
    S.sessions[S.sessions.length-1].items[0].sets[0].reps=12; out.bilboReinicia=suggestSet(bb,ib,kb0).kg;
    S.profile.injuries=['codo']; out.codo=['fondos_pecho','press_frances','curl_predicador'].map(id=>profileBlocks(id)); out.codoCurl=buildItem('curl_man','musculo',2).sets[0].t;
    S.profile.injuries=['cadera']; out.cadera=['sentadilla_sumo','box_jump'].map(id=>profileBlocks(id));
    out.etiqueta=/No comprobado que sea mejor/.test(metodoCard({method:'bilbo'},''))&&/Evidencia limitada/.test(metodoCard({method:'bilbo'},''));
    return JSON.stringify(out); })()`));
  const metodos = ['superseries', 'descendentes', 'restpause', 'myoreps', 'piramide', 'cluster', 'gvt', 'bilbo'];
  comprobar('métodos: cada método cambia la rutina y se puede quitar sin dejar rastro', metodos.every(k => r[k] && r[k].n > 0 && r[k].vuelve), metodos.filter(k => !r[k] || !(r[k].n > 0) || !r[k].vuelve).join(', '));
  comprobar('métodos: los que llegan cerca del fallo no tocan la sentadilla con barra', !['descendentes', 'restpause', 'myoreps'].some(k => r[k].sentadilla));
  comprobar('métodos: los que llegan cerca del fallo no se aplican a principiantes', r.principiante === -1, `devolvió ${r.principiante}`);
  comprobar('métodos: cada bajada de las series descendentes quita un 20 %', r.bajada[1] < r.bajada[0] && r.bajada[1] >= r.bajada[0] * 0.7, r.bajada.join(' → '));
  comprobar('método Bilbo: con 15 o más repeticiones sube 2,5 kg; con menos vuelve al 50 %', r.bilboSube === 42.5 && r.bilboReinicia < 40, `${r.bilboSube} / ${r.bilboReinicia}`);
  comprobar('métodos: llevan la etiqueta de que no está comprobado que sean mejores', r.etiqueta);
  comprobar('codo: PandarIA evita fondos, press francés y curl predicador, y añade calentamiento en brazos', r.codo.every(Boolean) && r.codoCurl === 'c', JSON.stringify(r.codo) + ' ' + r.codoCurl);
  comprobar('cadera: PandarIA evita sentadilla sumo y saltos', r.cadera.every(Boolean));
  a.cerrar();
}

/* ---------- Base de alimentos ---------- */
{
  const L = ALI.list, ids = L.map(f => f.id), nombres = L.filter(f => !f.ret).map(f => f.n.toLowerCase());   // 1.15: los retirados (fuera del buscador) pueden repetir nombre
  const mal = f => L.filter(f).map(x => x.n).slice(0, 10).join(', ');
  comprobar('alimentos: al menos 550 alimentos', L.length >= 550, `hay ${L.length}`);
  comprobar('alimentos: sin códigos ni nombres repetidos', new Set(ids).size === ids.length && new Set(nombres).size === nombres.length);
  comprobar('alimentos: categoría válida', !mal(f => !ALI.cats.includes(f.cat)), mal(f => !ALI.cats.includes(f.cat)));
  comprobar('alimentos: valores por 100 g posibles', !mal(f => ![f.k, f.p, f.c, f.g].every(v => Number.isFinite(v) && v >= 0) || f.k > 902 || f.p + f.c + f.g > 100.5), mal(f => ![f.k, f.p, f.c, f.g].every(v => Number.isFinite(v) && v >= 0) || f.k > 902 || f.p + f.c + f.g > 100.5));
  comprobar('alimentos: porciones con gramos válidos', !mal(f => f.por.some(([l, g]) => !l || !(g > 0) || g > 2000)), mal(f => f.por.some(([l, g]) => !l || !(g > 0) || g > 2000)));
  comprobar('alimentos: marcas de alérgenos y dieta válidas', !mal(f => /[^LHGMNSPCOYUXTZAV]/.test(f.fl) || (f.fl.includes('A') && f.fl.includes('V'))), mal(f => /[^LHGMNSPCOYUXTZAV]/.test(f.fl)));
  comprobar('alimentos: carnes, aves y pescados marcados como de origen animal', !mal(f => ['carne', 'ave', 'pescado'].includes(f.cat) && !f.fl.includes('A')));
  comprobar('alimentos: lácteos marcados con leche (salvo bebidas vegetales)', !mal(f => f.cat === 'lacteo' && !/^Bebida de/.test(f.n) && !f.fl.includes('L')), mal(f => f.cat === 'lacteo' && !/^Bebida de/.test(f.n) && !f.fl.includes('L')));
  const porId = Object.fromEntries(L.map(f => [f.id, f]));
  comprobar('alimentos: todos vienen del USDA, SR o FNDDS de 8 cifras, o de la TACO de Brasil (BR..); las recetas típicas, de esos ingredientes', L.every(f => (f.usda && /^\d{5}$|^\d{8}$/.test(f.id)) || (f.taco && /^BR\d{2}$/.test(f.id)) || (f.rec && /^R\d{2}$/.test(f.id) && f.ing.length && f.ing.every(([i, g]) => porId[i] && (porId[i].usda || porId[i].taco) && g > 0))), mal(f => !f.usda && !f.rec));
  comprobar('recetas típicas: al menos 40, con sus alérgenos sumados de los ingredientes', L.filter(f => f.rec).length >= 40 && L.filter(f => f.rec).every(f => f.ing.every(([i]) => [...porId[i].fl.replace('V', '')].every(x => f.fl.includes(x)))), mal(f => f.rec && !f.ing.every(([i]) => [...porId[i].fl.replace('V', '')].every(x => f.fl.includes(x)))));
  const html = fs.readFileSync(HTML, 'utf8');
  comprobar('alimentos: la app da el crédito al USDA', /USDA, base de datos de nutrientes/.test(html) && /dominio público/.test(html));
}

/* ---------- Biblioteca de evidencia ---------- */
{
  const html = fs.readFileSync(HTML, 'utf8');
  const ini = html.indexOf('/* ============ PandarIA · BIBLIOTECA DE EVIDENCIA'), fin = html.indexOf('/* ============ PandarIA · MOTOR DE ENTRENAMIENTO');
  const fuera = html.slice(0, ini) + html.slice(fin);
  const ids = BIB.rules.map(r => r.id), hoy = new Date().toISOString().slice(0, 10);
  const mal = (f) => BIB.rules.filter(f).map(r => r.id).join(', ');
  comprobar('biblioteca: sin reglas repetidas', new Set(ids).size === ids.length, ids.filter((x, i) => ids.indexOf(x) !== i).join(', '));
  comprobar('biblioteca: cada regla tiene nombre, texto, uso, población, valor y versión', !mal(r => !r.n || !r.t || !r.usa || !r.pob || r.v == null || !r.desde), mal(r => !r.n || !r.t || !r.usa || !r.pob || r.v == null || !r.desde));
  comprobar('biblioteca: cada regla tiene fuente y la fuente existe', !mal(r => !r.src || !r.src.length || r.src.some(s => !BIB.src[s])), mal(r => !r.src || !r.src.length || r.src.some(s => !BIB.src[s])));
  comprobar('biblioteca: cada fuente tiene título, autor, año y tipo de licencia válido', Object.entries(BIB.src).every(([k, s]) => s.n && s.a && s.y && BIB.lic.includes(s.lic) && (s.lic === 'propio' || /^https:\/\//.test(s.url))), Object.entries(BIB.src).filter(([k, s]) => !(s.n && s.a && s.y && BIB.lic.includes(s.lic) && (s.lic === 'propio' || /^https:\/\//.test(s.url)))).map(x => x[0]).join(', '));
  // regla de licencias: una regla nunca puede declarar un uso más libre que el de sus fuentes
  const orden = { propio: 0, consejo: 1, pd: 2 };
  const libre = r => r.lic === 'pd' && r.src.some(s => BIB.src[s].lic !== 'pd');
  comprobar('biblioteca: tipo de licencia válido y nunca más libre que su fuente', !mal(r => !BIB.lic.includes(r.lic) || libre(r) || (r.lic === 'consejo' && r.src.every(s => BIB.src[s].lic === 'propio'))), mal(r => !BIB.lic.includes(r.lic) || libre(r)));
  comprobar('biblioteca: nivel de evidencia válido', !mal(r => !BIB.ev.includes(r.ev)), mal(r => !BIB.ev.includes(r.ev)));
  comprobar('biblioteca: área válida', !mal(r => !BIB.areas.includes(r.area)), mal(r => !BIB.areas.includes(r.area)));
  comprobar('biblioteca: ninguna regla con la revisión vencida', !mal(r => !/^\d{4}-\d\d-\d\d$/.test(r.rev) || r.rev <= hoy), mal(r => !/^\d{4}-\d\d-\d\d$/.test(r.rev) || r.rev <= hoy));
  comprobar('biblioteca: los valores no se pueden modificar desde el código', BIB.frozen);
  comprobar('biblioteca: el historial coincide con la versión', BIB.log.length && BIB.log[BIB.log.length - 1].v === BIB.ver);
  const usados = [...fuera.matchAll(/kb\('([^']+)'\)/g)].map(m => m[1]);
  const desconocidos = [...new Set(usados.concat(BIB.why, BIB.sugg))].filter(x => !ids.includes(x));
  comprobar('biblioteca: el código solo pide reglas que existen', !desconocidos.length, desconocidos.join(', '));
  const sinUso = ids.filter(id => !fuera.includes(`'${id}'`) && !fuera.includes(`"${id}"`) && !BIB.why.includes(id) && !BIB.sugg.includes(id));
  comprobar('biblioteca: cada regla se usa en la app', !sinUso.length, sinUso.join(', '));
}

/* ---------- 1.0.1: PandarIA solo con Premium, conexiones nuevas y versión de Google Play ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE, {level:'intermedio'}); const out={};
    const it=buildItem('press_banca','musculo',2), rt={id:'rx',name:'X',pandaria:true,goal:'musculo',items:[it]}; S.routines.push(rt);
    out.premium={pIA:pIA(rt), rest:restSmart(rt)};
    window.isPremium=()=>false;
    out.gratis={pIA:pIA(rt), rest:restSmart(rt), descarga:deloadActive(), tag:/PandarIA · Premium/.test(SCREENS.routine({id:'rx'})), ajustes:(SCREENS.ajGrupo({g:'pandaria'}).match(/🔒/g)||[]).length};
    window.isPremium=()=>true;
    const n=nd(); for (let i=1;i<=3;i++){ n.diario[dayKey(Date.now()-i*DAY)]=[{n:'a',k:300,p:5,c:60,g:2},{n:'b',k:250,p:6,c:40,g:3}]; }
    out.prot=protCorta(); nut().fast.active={start:Date.now()-19*3600000,goalH:20}; out.ayuno=ayunoCarga();
    window.PF_RHR={last:70,avg:60,n:5,at:Date.now()}; out.pulso=!!pulsoAlto(); window.PF_RHR={last:63,avg:60,n:5,at:Date.now()}; out.pulsoNormal=!!pulsoAlto();
    window.isPremium=()=>false; out.gratisConexiones=[protCorta(),ayunoCarga(),pulsoAlto()].every(x=>x===null); window.isPremium=()=>true;
    return JSON.stringify(out); })()`));
  comprobar('PandarIA con Premium: activa en la rutina', r.premium.pIA && r.premium.rest);
  comprobar('PandarIA sin Premium: no ajusta descansos ni descargas y la rutina muestra «PandarIA · Premium»', !r.gratis.pIA && !r.gratis.rest && !r.gratis.descarga && r.gratis.tag, JSON.stringify(r.gratis));
  comprobar('PandarIA sin Premium: los 4 ajustes de PandarIA llevan candado', r.gratis.ajustes >= 4, `candados: ${r.gratis.ajustes}`);
  comprobar('conexiones: proteína corta 3 días seguidos', r.prot && r.prot.low === 3, JSON.stringify(r.prot));
  comprobar('conexiones: 19 h de ayuno cuentan para la recuperación', /19 h/.test(r.ayuno || ''), r.ayuno);
  comprobar('conexiones: pulso en reposo 10 por encima de la media sí, 3 no', r.pulso && !r.pulsoNormal);
  comprobar('conexiones: sin Premium no hay conexiones', r.gratisConexiones);
  a.cerrar();
}
{
  // Versión de Google Play: sin código de actualizaciones de GitHub y con el JavaScript intacto
  const tmp = path.join(fs.mkdtempSync(path.join(DIR, '..', '.tmp-')), 'index.html');
  fs.copyFileSync(HTML, tmp);
  const { execFileSync } = await import('node:child_process');
  let okScript = true; try { execFileSync(process.execPath, [path.join(DIR, '..', 'scripts', 'version-play.mjs'), tmp], { stdio: 'pipe' }); } catch (e) { okScript = false; }
  const h = fs.readFileSync(tmp, 'utf8');
  let okJs = true; try { [...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach(m => new Function(m[1])); } catch (e) { okJs = e.message; }
  fs.rmSync(path.dirname(tmp), { recursive: true, force: true });
  comprobar('versión de Play: se borra el código que busca y descarga versiones de GitHub', okScript && !/api\.github\.com|PandarIA-Fit\.apk|apps desconocidas/.test(h) && h.includes('const AVISOS_DEV=false;'));
  comprobar('versión de Play: el JavaScript sigue siendo válido', okJs === true, okJs);
  // Health Connect: los permisos que deja el manifiesto son justo los que usa native.js
  const nat = fs.readFileSync(path.join(DIR, '..', 'www', 'native.js'), 'utf8'), ext = fs.readFileSync(path.join(DIR, '..', 'scripts', 'android-extra.mjs'), 'utf8');
  const lista = re => (nat.match(re) || ['', ''])[1].match(/'([a-zA-Z]+)'/g).map(x => x.slice(1, -1));
  const TIPO = { steps: 'STEPS', weight: 'WEIGHT', heartRate: 'HEART_RATE', restingHeartRate: 'RESTING_HEART_RATE', sleep: 'SLEEP', heartRateVariability: 'HEART_RATE_VARIABILITY', calories: 'ACTIVE_CALORIES_BURNED', basalCalories: 'BASAL_METABOLIC_RATE', dietaryEnergyConsumed: 'NUTRITION', dietaryWater: 'HYDRATION' };
  // 1.13.1: «workouts» (en HC_READ_WK, para iPhone y Android) pide leer y guardar sesiones de ejercicio (scripts/parche-health.mjs)
  const wkAndroid = /const HC_READ_WK = \[\.\.\.HC_READ, 'workouts'\];/.test(nat);
  const usa = [...lista(/HC_READ = \[([^\]]*)\]/).map(t => 'READ_' + TIPO[t]), ...lista(/HC_WRITE = \[([^\]]*)\]/).map(t => 'WRITE_' + TIPO[t]), ...(wkAndroid ? ['READ_EXERCISE', 'WRITE_EXERCISE'] : [])].sort();
  const deja = ((ext.match(/HC_USA = \[([^\]]*)\]/) || ['', ''])[1].match(/'([A-Z_]+)'/g) || []).map(x => x.slice(1, -1)).sort();
  comprobar('Health Connect: el manifiesto deja solo los 14 permisos que usa la app (1.13.1: + leer y guardar entrenos; 2.0: + leer calorías activas y en reposo)', usa.length === 14 && JSON.stringify(usa) === JSON.stringify(deja), `usa ${usa.join(',')} · deja ${deja.join(',')}`);
  const par = fs.readFileSync(path.join(DIR, '..', 'scripts', 'parche-health.mjs'), 'utf8'), wf = fs.readFileSync(path.join(DIR, '..', '.github', 'workflows', 'android.yml'), 'utf8');
  comprobar('1.13.1: el parche de Health Connect añade guardar entrenos y se aplica al compilar Android, y el manifiesto declara WRITE_EXERCISE',
    /getWritePermission\(ExerciseSessionRecord::class\)/.test(par) && /fun saveWorkout\(call: PluginCall\)/.test(par) && /recordingMethod/.test(par) && /node scripts\/parche-health\.mjs/.test(wf) && /'health\.WRITE_EXERCISE'/.test(ext) && /READ_EXERCISE WRITE_EXERCISE/.test(wf) && /"\$N" != "14"/.test(wf));
}

/* ---------- 1.1: base sólida (Google Play, seguridad, fotos, Premium sin conexión, legibilidad) ---------- */
{
  const leer = f => fs.readFileSync(path.join(DIR, '..', f), 'utf8');
  const html = leer('www/index.html'), nat = leer('www/native.js'), prem = leer('www/premium.js'), ext = leer('scripts/android-extra.mjs');
  const pkg = JSON.parse(leer('package.json')), cfg = JSON.parse(leer('capacitor.config.json'));
  // Cada función que native.js o premium.js reemplaza tiene que existir en index.html (si se renombra, el reemplazo dejaría de funcionar sin avisar)
  const reemplazos = [...new Set([...nat.matchAll(/^\s*([a-zA-Z_]\w*) = (?:async )?function/gm), ...prem.matchAll(/^\s*([a-zA-Z_]\w*) = (?:async )?function/gm)].map(m => m[1]))];
  const faltan = reemplazos.filter(n => !new RegExp(`(function ${n}\\(|(let|var|const) ${n}\\s*=)`).test(html));
  comprobar(`reemplazos: las ${reemplazos.length} funciones que cambian native.js y premium.js existen en index.html`, reemplazos.length >= 15 && !faltan.length, faltan.join(', '));
  // Google Play: R8 y borde a borde
  comprobar('R8: se activa con reglas que conservan Capacitor, los complementos y la app', /minifyEnabled true/.test(ext) && /-keep class com\.getcapacitor\.\*\*/.test(ext) && /-keep class com\.pandaria\.fit\.\*\*/.test(ext) && /-keep class ee\.forgr\.\*\*/.test(ext) && /-keep class app\.capgo\.\*\*/.test(ext) && /-keep class io\.capawesome\.\*\*/.test(ext));
  comprobar('borde a borde: sin el complemento StatusBar ni setBackgroundColor; EdgeToEdge activado', !pkg.dependencies['@capacitor/status-bar'] && !/StatusBar|setBackgroundColor/.test(nat) && /EdgeToEdge\.enable\(this\)/.test(ext) && /SystemBars\.setStyle/.test(nat) && cfg.plugins.SystemBars);
  // Seguridad
  const csp = (html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
  comprobar('CSP: solo se conecta con Google y GitHub; sin objetos ni marcos', /connect-src 'self' https:\/\/www\.googleapis\.com https:\/\/api\.github\.com;/.test(csp) && /object-src 'none'/.test(csp) && /frame-src 'none'/.test(csp) && /img-src 'self' data: blob:;/.test(csp), csp);
  comprobar('avisos: se muestran como texto, nunca como HTML', /t\.textContent=String\(msg\?\?''\)/.test(html) && !/t\.innerHTML=msg/.test(html));
  comprobar('Premium: la suscripción vale 7 días sin comprobar y los códigos no se alargan atrasando el reloj', /const SUB_DAYS = 7;/.test(prem) && /window\.isPremium = \(\) => licOk\(\) \|\| subOk\(\);/.test(prem) && /hoyGuard\(\) > l\.exp/.test(prem));
  comprobar('Premium: el texto de la prueba gratis dice que es para la primera suscripción', /\$\{dT\} días gratis si es tu primera suscripción/.test(prem) && !/3 días gratis/.test(prem));
  // En la app
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); const out={};
    out.recEst=conRecord(getEx('est_isquios')); out.recBanca=conRecord(getEx('press_banca'));
    const foto='data:image/jpeg;base64,'+'A'.repeat(400);
    S.measures.push({id:'m1',date:Date.now(),peso:80,foto});
    out.sinIdb=JSON.parse(datosJSON()).measures.find(m=>m.id==='m1').foto===foto; // sin IndexedDB (jsdom) la foto se queda en los datos
    FOTOS_OK.add('m1'); out.conIdb=JSON.parse(datosJSON()).measures.find(m=>m.id==='m1').foto==='idb'; out.copia=JSON.parse(datosCompletosJSON()).measures.find(m=>m.id==='m1').foto===foto; FOTOS_OK.delete('m1');
    S.measures.find(m=>m.id==='m1').foto='idb'; const n=fotosPrep(); out.prep=n===1 && S.measures.find(m=>m.id==='m1').foto===FOTO_CARGANDO && JSON.parse(datosJSON()).measures.find(m=>m.id==='m1').foto==='idb';
    toast('<b id="tx">x</b>'); out.toast=!document.getElementById('tx');
    return JSON.stringify(out); })()`));
  comprobar('récords: los estiramientos no cuentan; la fuerza sí', !r.recEst && r.recBanca);
  comprobar('fotos: sin IndexedDB se quedan en los datos; con IndexedDB confirmado quedan como «idb»; las copias las llevan completas', r.sinIdb && r.conIdb && r.copia, JSON.stringify(r));
  comprobar('fotos: una copia importada con marcas «idb» las busca en IndexedDB y nunca guarda la imagen vacía', r.prep);
  comprobar('avisos: un aviso con etiquetas no crea HTML', r.toast);
  a.cerrar();
}

/* ---------- 1.2: PandarIA v2, temas, tamaño del texto y versión web ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); const out={}; const H=3600000;
    out.e1=Math.round(e1Sesion([{kg:100,reps:5},{kg:80,reps:15},{kg:90,reps:8}])*10)/10;
    out.e1Alto=e1Sesion([{kg:60,reps:15}]);
    const ses=(h,items,int)=>({id:'s'+h,routineId:'x',routineName:'X',start:Date.now()-h*H-3600000,end:Date.now()-h*H,intensity:int||6,items:items.map(([id,n,kg,reps])=>({exId:id,sets:Array.from({length:n},()=>({done:true,t:'n',kg,reps}))})),prs:[],vol:0});
    S.sessions=[ses(24,[['press_banca',6,80,8]]), ses(10,[['sentadilla',3,100,5]],9)];
    const R0=recMusculos(); out.pecho=Math.round(R0.pecho.pct*100); out.cuad=Math.round(R0.cuadriceps.pct*100); out.triceps=Math.round(R0.triceps.pct*100);
    S.sessions=[ses(24*40,[['press_banca',3,70,8]]), ses(24*35,[['press_banca',3,72,8]]), ses(24*10,[['press_banca',3,77,8]])];
    out.fuerza=fuerzaMusculos();
    window.isPremium=()=>true; gustoCambio('press_banca','press_banca_man'); gustoCambio('press_banca','press_banca_man'); out.gusto=[gustoAjuste('press_banca'),gustoAjuste('press_banca_man')];
    window.isPremium=()=>false; out.gustoGratis=gustoAjuste('press_banca'); window.isPremium=()=>true; delete S.gustos;
    S.settings.theme='oled'; applyTheme(); out.oled=document.documentElement.dataset.theme;
    S.settings.theme='system'; S.settings.oscuroAuto='oled'; out.auto=temaActual();
    S.settings.theme='dark'; applyTheme();
    S.settings.bigText=true; delete S.settings.texto; out.texto=textoNivel(); A.setTexto('mg'); out.zoom=document.body.style.zoom; A.setTexto('n');
    const rt={id:'rp',name:'P',pandaria:true,goal:'musculo',items:[]}; S.routines.push(rt); S.active={routineId:'rp',items:[]}; S.settings.rir=false;
    out.rirPrem=rirOn(); window.isPremium=()=>false; out.rirGratis=rirOn(); window.isPremium=()=>true; S.settings.rirAuto=false; out.rirApagado=rirOn(); S.active=null;
    out.recuScreen=/Recuperación por músculo/.test(SCREENS.recuMapa({}));
    return JSON.stringify(out); })()`));
  comprobar('fuerza estimada: Epley con la mejor serie de hasta 12 repeticiones', r.e1 === 116.7 && r.e1Alto === null, JSON.stringify([r.e1, r.e1Alto]));
  comprobar('recuperación: 6 series de pecho hace 24 h ≈ 50 %; 3 series de pierna intensas hace 10 h ≈ 36 %; tríceps (secundario) más recuperado', r.pecho === 50 && r.cuad === 36 && r.triceps > r.pecho, JSON.stringify([r.pecho, r.cuad, r.triceps]));
  comprobar('fuerza por músculo: compara las últimas 4 semanas con las 4 anteriores', r.fuerza.length === 1 && r.fuerza[0].m === 'pecho' && r.fuerza[0].pct === 7, JSON.stringify(r.fuerza));
  comprobar('gustos: el ejercicio quitado baja y el elegido sube; sin Premium no cuenta', r.gusto[0] < 0 && r.gusto[1] > 0 && r.gustoGratis === 0, JSON.stringify([r.gusto, r.gustoGratis]));
  comprobar('temas: Negro puro y Automático con el oscuro elegido', r.oled === 'oled' && ['oled', 'light'].includes(r.auto), JSON.stringify([r.oled, r.auto]));
  comprobar('tamaño del texto: «Texto grande» antiguo pasa a Grande; Muy grande amplía 1,25', r.texto === 'g' && r.zoom === '1.25', JSON.stringify([r.texto, r.zoom]));
  comprobar('esfuerzo por serie: se pregunta solo en rutinas de PandarIA con Premium y se puede apagar', r.rirPrem && !r.rirGratis && !r.rirApagado);
  comprobar('mapa de recuperación: la pantalla se dibuja', r.recuScreen);
  a.cerrar();
  // La versión web de prueba (docs/web) está al día con www/
  const { execFileSync } = await import('node:child_process');
  const tmpw = fs.mkdtempSync(path.join(DIR, '..', '.tmp-web-'));
  let okWeb = true; try { execFileSync(process.execPath, [path.join(DIR, '..', 'scripts', 'version-web.mjs'), tmpw], { stdio: 'pipe' }); } catch (e) { okWeb = false; console.log('version-web:', String(e.stderr || e).slice(0, 300)); }
  const igual = f => okWeb && fs.existsSync(path.join(DIR, '..', 'docs', 'web', f)) && fs.readFileSync(path.join(tmpw, f), 'utf8') === fs.readFileSync(path.join(DIR, '..', 'docs', 'web', f), 'utf8');
  const wh = okWeb ? fs.readFileSync(path.join(tmpw, 'index.html'), 'utf8') : '';
  const alDia = igual('index.html') && igual('premium.js');
  fs.rmSync(tmpw, { recursive: true, force: true });
  comprobar('versión web: docs/web está al día (si falla: node scripts/version-web.mjs)', alDia);
  comprobar('versión web: lleva premium.js (Premium bloqueado) y nada de GitHub', /<script src="premium\.js"><\/script>/.test(wh) && !/api\.github\.com|PandarIA-Fit\.apk/.test(wh));
}

/* ---------- 1.3: Nutrición (Comida | Agua), pestaña Ayuno, proteína, peso, sueño, variabilidad y hora habitual ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); const out={}; const H=3600000;
    window.isPremium=()=>true;
    NSEG='comida'; const vc=viewNutricion(); NSEG='agua'; const va=viewNutricion(); NSEG='comida';
    out.comida=/Diario de comidas/.test(vc) && !/data-a="water"/.test(vc) && !/data-a="nGoal"/.test(vc); // 2.0: el objetivo pasó a Ajustes
    out.agua=/data-a="water"/.test(va) && !/Diario de comidas/.test(va);
    NSEG='ayuno'; const vy=viewNutricion(); NSEG='comida';
    out.ayuno=!/data-a="nseg" data-v="agua"/.test(vc) && /Ayuno/.test(vy) && !/data-a="fastStart"/.test(vc+va) && !/Diario de comidas/.test(vy);
    A.tab('ayuno'); out.nav=document.querySelectorAll('#nav button').length; out.navOn=document.querySelector('#nav button.on').dataset.v+'/'+NSEG; A.tab('rutinas'); // 2.0: Agua y Ayuno con su botón
    const aj=SCREENS.ajGrupo({g:'nutri'}); out.ajustes=/data-a="nGoalPick"/.test(aj) && /data-a="dPrefs"/.test(aj);
    // proteína: a las 20 h con 30 g de 150 g
    __setNow(Date.UTC(2026,10,12,20,0,0)); const n=nd(); n.diario[dayKey()]=[{id:'a',fid:'09003',n:'Manzana',gr:150,m:'almuerzo',k:80,p:0.4,c:20,g:0.2,t:Date.now()-3600000}];
    const pi=protIdeas(dayKey()); out.prot=!!pi && pi.ids.length===3 && pi.ids.every(id=>{ const f=alimGet(id); return f.p/f.k*100>=8; });
    window.isPremium=()=>false; out.protGratis=protIdeas(dayKey())===null; window.isPremium=()=>true; __setNow(${NOW});
    // peso: de 82 a 80 en 28 días, meta 78
    S.measures=[0,7,14,21,28].map((d,i)=>({id:'w'+i,date:Date.now()-(28-d)*86400000,peso:82-i*0.5})); S.goals=[{id:'g',type:'peso',target:78,deadline:Date.now()+200*86400000}];
    const T=pesoTendencia(); out.peso={now:T.now, rate:T.rate, eta:T.eta?Math.round((T.eta-Date.now())/86400000):null};
    // sueño y variabilidad
    window.PF_SUENO={last:330,avg:420,n:6,at:Date.now()-5*H}; out.sueno=!!suenoCorto(); window.PF_SUENO={last:400,avg:420,n:6,at:Date.now()-5*H}; out.suenoOk=!suenoCorto();
    S.checkinDia={day:dayKey(),sleep:0,energy:1,sore:2}; window.PF_HRV={last:40,avg:50,n:6,at:Date.now()-5*H,m7:40,n7:5,base:50,nb:20}; out.hrv=hrvBaja()&&hrvBaja().pct; window.PF_HRV={last:47,avg:50,n:6,at:Date.now()-5*H,m7:47,n7:5,base:50,nb:20}; out.hrvOk=!hrvBaja();
    window.PF_HRV={last:30,avg:50,n:6,at:Date.now()-5*H,m7:49,n7:5,base:50,nb:20}; out.hrvUna=!hrvBaja(); S.checkinDia={day:dayKey(),sleep:2,energy:2,sore:2}; window.PF_HRV={last:40,avg:50,n:6,at:Date.now()-5*H,m7:40,n7:5,base:50,nb:20}; out.hrvCk=!hrvBaja(); S.checkinDia=null;
    window.PF_SUENO=null; window.PF_HRV=null;
    // hora habitual: 5 entrenos empezando a las 18:00-18:40 (hora local del navegador simulado = UTC)
    S.sessions=[0,10,20,30,40].map((m,i)=>({id:'s'+i,routineId:'r',start:Date.UTC(2026,10,1+i,18,m),end:Date.UTC(2026,10,1+i,19,m),items:[]}));
    out.hora=horaHabitual();
    return JSON.stringify(out); })()`));
  comprobar('Nutrición: Comida, Agua y Ayuno por separado (2.0: cada uno con su botón abajo)', r.comida && r.agua && r.ayuno, JSON.stringify([r.comida, r.agua, r.ayuno]));
  comprobar('barra de abajo (2.0): Mi PandarIA, Rutinas, Nutrición, Agua, Ayuno y Más; ir a Ayuno abre su pestaña', r.nav === 6 && r.navOn === 'ayuno/ayuno', JSON.stringify([r.nav, r.navOn]));
  comprobar('Ajustes › Nutrición y ayuno: objetivo nutricional y preferencias de comida', r.ajustes);
  comprobar('proteína: 3 ideas con 8 g o más por 100 kcal, solo con Premium', r.prot && r.protGratis);
  comprobar('peso: tendencia suavizada, ritmo semanal y fecha estimada de la meta', r.peso.now > 80 && r.peso.now < 81.5 && r.peso.rate < -0.3 && r.peso.eta > 0, JSON.stringify(r.peso));
  comprobar('sueño: menos de 6 h cuenta; 6 h 40 no', r.sueno && r.suenoOk);
  comprobar('variabilidad del pulso (1.9.5.2): la media de 7 días un 20 % bajo la base cuenta si el check-in va mal; un 6 %, una sola lectura baja o un buen check-in no', r.hrv === 20 && r.hrvOk && r.hrvUna && r.hrvCk, JSON.stringify([r.hrv, r.hrvOk, r.hrvUna, r.hrvCk]));
  comprobar('hora habitual: mediana 18:20, aviso 17:50', r.hora && r.hora.hora === '18:20' && r.hora.aviso === '17:50', JSON.stringify(r.hora));
  a.cerrar();
  const prem = fs.readFileSync(path.join(DIR, '..', 'www', 'premium.js'), 'utf8');
  comprobar('Premium: el candado de calorías usa la marca de fin del objetivo (no depende de que el agua esté debajo)', /h\.indexOf\('<!--fin-objetivo-->'\)/.test(prem));
}

/* ---------- 1.4: Consulta a PandarIA, retos, Tu mes / Tu año, iPhone y Google Play ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); const out={};
    window.isPremium=()=>true;
    // datos: 6 entrenos con press de banca subiendo y luego estancado
    S.sessions=[0,1,2,3,4,5].map(i=>({id:'s'+i,routineId:'r',routineName:'A',start:Date.now()-(30-i*5)*86400000-3600000,end:Date.now()-(30-i*5)*86400000,intensity:7,
      items:[{exId:'press_banca',sets:[{t:'n',kg:[60,62.5,65,65,65,65][i],reps:8,done:true}]}]}));
    // Consulta: cada pregunta con cada opción responde sin errores, sin «undefined» ni «NaN», y su regla existe
    const malos=[]; let n=0;
    for (const q of CQ){ const ops=q.p?CQ_PARAMS[q.p].ops():[[null]];
      for (const [v] of ops){ const pr={}; if (q.p) pr[q.p]=v; n++;
        try{ const R=q.f(pr), t=JSON.stringify(R), kbId=R.kb!==undefined?R.kb:q.kb;
          if (!R.corta || /undefined|NaN/.test(t) || (kbId && !KB[kbId])) malos.push(q.id+':'+v);
          (R.acciones||[]).forEach(([x])=>{ if (!['tab','hseg','cqPay'].includes(x) && typeof A[x]!=='function') malos.push(q.id+' acción '+x); });
        }catch(e){ malos.push(q.id+':'+v+' '+e.message); } } }
    out.consulta={preguntas:CQ.length, secciones:new Set(CQ.map(q=>q.s)).size, respuestas:n, malos};
    out.estanco=CQ.find(q=>q.id==='estanco').f({ej:'press_banca'}).corta;
    out.proteina=CQ.find(q=>q.id==='proteina').f({}).corta;
    out.buscar=cqBuscar(null,'creatina').map(q=>q.id)[0];
    const pq=SCREENS.consultaQ({id:'proteina',p:{}}); out.premCompleto=/Tu caso/.test(pq) && /Basado en/.test(pq) && !/data-a="cqPay"/.test(pq);
    window.isPremium=()=>false; const fq=SCREENS.consultaQ({id:'proteina',p:{}}); out.gratis=/RESPUESTA CORTA/.test(fq) && /data-a="cqPay"/.test(fq) && /blur/.test(fq); window.isPremium=()=>true;
    out.experimental=/experimental/i.test(SCREENS.consulta({q:''}));
    // burbuja flotante: visible en las pestañas, oculta en el entreno; el chat responde y busca sin inventar
    S.settings.onboarded=true; LAYERS.length=0; MODALS.length=0; renderLayers(); renderModals(); TAB='rutinas'; render();
    const bb=document.getElementById('pfBub'); out.bubTab=!!bb && !bb.hidden;
    LAYERS.push({t:'workout',p:{}}); bubSync(); out.bubEntreno=bb.hidden; LAYERS.length=0; bubSync();
    out.bubIcono=!!bb.querySelector('img[src^="data:image/webp"]') && !/🐼/.test(bb.textContent);
    A.guiaAbrir(); const gd=()=>document.querySelector('#modals .pfguia');
    out.guiaAbre=!!gd() && /experimental/i.test(gd().textContent) && !gd().querySelector('form,textarea') && gd().querySelectorAll('[data-a="guiaQ"]').length>0;
    A.guiaQ('proteina'); out.guiaResp=/128 g/.test(gd().querySelector('.pfg-r').textContent);
    A.guiaQ('pesoUsar'); out.guiaPar=gd().querySelectorAll('[data-a="guiaPar"]').length>0;
    A.guiaAtras(); A.guiaAtras(); out.guiaAtras=GUIA.v==='inicio';
    const gi=document.getElementById('guiaB'); gi.value='creatina'; gi.dispatchEvent(new Event('input',{bubbles:true}));
    out.guiaBusca=!!document.querySelector('#guiaL [data-v="creatina"]');
    gi.value='xyzzy plutonio'; gi.dispatchEvent(new Event('input',{bubbles:true}));
    out.guiaNada=!document.querySelector('#guiaL [data-a="guiaQ"]') && !/mailto|correo|email/i.test(document.getElementById('guiaL').innerHTML);
    out.sinCorreo=typeof A.cqPedir==='undefined' && typeof A.cqEnviar==='undefined';
    out.sinMatraz=!/🧪/.test(bb.innerHTML+document.querySelector('#modals .pfguia').innerHTML);
    try{ LAYERS.push({t:'exercise',p:{id:'est_isquios'}}); renderLayers(); out.estira=!!document.querySelector('.layer'); }catch(e){ out.estira=false; } LAYERS.length=0; renderLayers();
    closeModal();
    MODALS.length=0; renderModals();
    // escáner: el nombre de un alimento nuevo abre el teclado de letras
    const an=SCREENS.alimNuevo({d:{n:'',porl:'',porg:'',k:'',p:'',c:'',g:'',f:'',a:'',na:'',fl:'',codigo:'123',fuente:''}});
    out.teclado=/id="an_n" class="inp" type="text" inputmode="text"/.test(an) && /id="an_k" class="inp" type="text" inputmode="decimal"/.test(an);
    // Retos del mes y con amigos
    S.plan={days:[1,3,5],order:['r']};
    const rm=retosMes(); out.retosMes=rm.map(x=>x.id+':'+x.meta+':'+x.v).join(' ');
    const rt={id:'abc',n:'Diciembre',t:'entrenos',m:12,d0:Date.now()-86400000,d1:Date.now()+29*86400000};
    const cod=retoCodigo(rt); S.retos={logros:{},amigos:[]}; retoImportar('mira esto '+cod+' ¡vamos!'); out.retoImport=S.retos.amigos.length===1 && S.retos.amigos[0].m===12;
    retoImportar(cod); out.retoDuplicado=S.retos.amigos.length===1;
    retoImportar('PFR-'+b64u.enc({v:1,id:'x',n:'Malo',t:'nada',m:5,d0:1,d1:2})); out.retoMalo=S.retos.amigos.length===1;
    retoImportar('PFP-'+b64u.enc({v:1,id:'abc',n:'Ana',val:7,at:Date.now()})); retoImportar('PFP-'+b64u.enc({v:1,id:'abc',n:'Ana',val:9,at:Date.now()}));
    out.rival=JSON.stringify(S.retos.amigos[0].rivales.map(x=>[x.n,x.v]));
    // Tu mes y Tu año
    const D=periodoDatos('ano'); out.ano={entrenos:D.entrenos, dias:D.dias, racha:D.racha};
    // 1.5 · Ayuno completo
    const f5=nut().fast; f5.screened=true; f5.blocked=false; f5.plan='16:8'; f5.history=[]; f5.active={start:Date.now()-13*3600000,goalH:16};
    out.f5linea=/fdots/.test(fastCard()) && fastPhaseAt(13).h===12 && fastNextPhase(13).h===16 && (fastCard().match(/Estado de ayuno/g)||[]).length===1;
    out.f5omad=!!FAST_PLANS['23:1'] && FAST_PLANS['23:1'].h===23;
    f5.active=null; for (let i=8;i>=1;i--){ const s=Date.now()-i*DAY, d=(i%2?17:13)*3600000; f5.history.push({start:s,end:s+d,goalH:16,ok:d>=16*3600000,s:{h:2,e:i%2?1:3,a:2}}); }
    out.f5racha=JSON.stringify(fastRachas());
    out.f5sens=/energía suele ser más baja/.test(fastSensInsight()||'');
    const cbOk=(s,e)=>{ A.fastEdit('nuevo'); const k=document.querySelector('#modals .scrim:last-child [data-a="cbm"]').dataset.v; MODALS.length=0; renderModals(); MV={feS:toLocalInput(s),feE:toLocalInput(e)}; CB[k](); };
    // 1.13 (auditoría): el ayuno olvidado no puede cruzarse con otro guardado → se añade en un hueco (9 h) y uno que se cruza se rechaza
    cbOk(Date.now()-40*3600000, Date.now()-20*3600000); const f5cruza=f5.history.length===8;
    cbOk(Date.now()-34*3600000, Date.now()-25*3600000); out.f5anade=f5cruza && f5.history.length===9 && f5.history.some(x=>Math.round((x.end-x.start)/3600000)===9);
    cbOk(Date.now()-2*3600000, Date.now()-5*3600000); out.f5rechaza=f5.history.length===9; MODALS.length=0; renderModals();
    LAYERS.push({t:'fastStats',p:{y:new Date().getFullYear(),m:new Date().getMonth()}}); renderLayers(); out.f5stats=/Racha actual/.test(document.querySelector('.layer:last-child').textContent) && document.querySelectorAll('.layer:last-child .cal .d').length>=28; LAYERS.length=0; renderLayers();
    f5.horario={on:true,hora:'00:00'}; const ini=fastHorarioIni(); A.fastDesdeHorario(); out.f5horario=!!f5.active && f5.active.start===ayunoInicioLibre(ini) && f5.active.start<=Date.now() /* auditoría 2: nunca antes de que terminara el ayuno anterior */; f5.active=null; f5.horario={on:false,hora:'20:00'};
    // 1.5 · un día aligerado (poco descanso) no se usa como referencia para subir
    { const ex=EX.press_banca, rr={id:'simAj',name:'x',pandaria:true,goal:'musculo',items:[buildItem('press_banca','musculo',2)]}; const S0=S.sessions; S.sessions=[]; const ip=window.isPremium; window.isPremium=()=>true;
      const mk=(d,kg,aj)=>Object.assign({id:'a'+d,routineId:'simAj',start:Date.now()-d*DAY-3600000,end:Date.now()-d*DAY,intensity:7,items:[{exId:'press_banca',sets:[0,1,2].map(()=>({t:'n',kg,reps:12,done:true}))}]},aj?{ajuste:{f:0.9}}:{});
      S.sessions.push(mk(4,100), mk(2,90,true)); const it=rr.items[0]; out.ajNormal=suggestSet(rr,it,it.sets.indexOf(it.sets.find(x=>x.t!=='c'))).kg;
      S.sessions=[mk(2,90,true)]; out.ajSolo=suggestSet(rr,it,it.sets.indexOf(it.sets.find(x=>x.t!=='c'))).kg; S.sessions=S0; window.isPremium=ip; }
    // 1.5 · borrar con deshacer, terminar el ayuno preguntando y limpiar datos de prueba
    { const fz=nut().fast; fz.screened=true; fz.blocked=false; fz.active={start:Date.now()-20*60000,goalH:16}; const n0=fz.history.length; MODALS.length=0; renderModals();
      A.fastEnd(); out.dzPregunta=MODALS.length===1 && !!fz.active && /Terminar el ayuno/.test(document.querySelector('#modals').textContent); MODALS.length=0; renderModals();
      A.fastEndNow(); out.dzCorto=!fz.active && fz.history.length===n0 && !!fz.deshacer;
      A.fastReanudar(); out.dzReanuda=!!fz.active && fz.active.start===Date.now()-20*60000 || (!!fz.active && Math.abs(fz.active.start-(Date.now()-20*60000))<5000);
      fz.active={start:Date.now()-5*3600000,goalH:16}; A.fastEndNow(); const n1=fz.history.length; A.fastReanudar(); out.dzLargo=n1===n0+1 && fz.history.length===n0 && !!fz.active; fz.active=null;
      document.querySelectorAll('.toast').forEach(x=>x.remove());
      const kd=dayKey(); nd().diario[kd]=[{id:'zz1',fid:'05064',n:'Pollo',gr:100,k:100,p:20,c:0,g:2,m:'almuerzo',t:Date.now()}]; NUT_DAY=null; dDel('zz1');
      const bt=document.querySelector('.toast.undo button'); out.dzComida=!(nd().diario[kd]||[]).length && !!bt; if (bt) bt.click(); out.dzDeshacer=(nd().diario[kd]||[]).length===1; delete nd().diario[kd];
      const S1=S.sessions; S.sessions=S1.concat([{id:'zt',routineId:'r',routineName:'Prueba',start:Date.now()-20000,end:Date.now(),intensity:5,items:[{exId:'press_banca',sets:[{t:'n',kg:20,reps:5,done:true}]}]}]);
      fz.history.push({start:Date.now()-3*60000,end:Date.now()-60000,goalH:16,ok:false}); const pd=pruebasDatos(); out.dzDetecta=pd.ent.some(s=>s.id==='zt') && pd.ay.length>=1;
      A.limpiarPruebas(); A.lpBorrar(); out.dzLimpia=!S.sessions.some(s=>s.id==='zt') && !pruebasDatos().ay.length; S.sessions=S1; MODALS.length=0; renderModals(); }
    // 1.5 · flujo real de un mal día: check-in «Mal» → 10 % menos → la sesión se guarda como aligerada → la siguiente vuelve a progresar desde la normal
    { const ip=window.isPremium; window.isPremium=()=>true; const S1=S.sessions, R1=S.routines; S.settings.checkin=true; S.active=null;
      const rr=newRoutine({name:'Prueba mal día',items:[buildItem('press_banca','musculo',2)],pandaria:true,goal:'musculo'}); S.routines=R1.concat([rr]);
      const it0=rr.items[0], w0=it0.sets.filter(x=>x.t!=='c').length;
      S.sessions=[{id:'n1',routineId:rr.id,start:Date.now()-3*DAY-3600000,end:Date.now()-3*DAY,intensity:7,items:[{exId:'press_banca',sets:Array.from({length:w0},()=>({t:'n',kg:100,reps:12,done:true}))}]}];
      S.checkinDia={day:dayKey(),sleep:0,energy:1,sore:2}; MODALS.length=0; renderModals();
      A.startWorkout(rr.id); const it=S.active&&S.active.items[0]; out.mdAjuste=!!(S.active&&S.active.ajuste&&S.active.ajuste.f===0.9) && !MODALS.length;
      if (it){ const w=it.sets.filter(x=>x.t!=='c'); w.forEach(s=>{ const sg=suggestSet(rr,it,it.sets.indexOf(s)); s.kg=sg.kg; s.reps=12; s.done=true; }); out.mdKg=w[0].kg; }
      try{ finishWorkout('save'); }catch(e){ out.mdErr=e.message; } MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers();
      const last=S.sessions[S.sessions.length-1]; out.mdGuardada=!!(last&&last.ajuste&&last.ajuste.f===0.9);
      const nx=rr.items[0]; out.mdSiguiente=suggestSet(rr,nx,nx.sets.indexOf(nx.sets.find(x=>x.t!=='c'))).kg;
      S.active=null; S.sessions=S1; S.routines=R1; delete S.checkinDia; window.isPremium=ip; }
    // 1.6 · Mis rutinas en dos modos
    { const u0=S.settings.ui, T0=TAB, R0=S.routines; S.routines=R0.concat([newRoutine({name:'Prueba UI',items:[buildItem('press_banca','musculo',2)]})]); TAB='rutinas'; MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers();
      A.setUi('completa'); const vc=document.querySelector('#view');  out.uiComp=!!vc.querySelector('.rcard [data-a="startWorkout"]') && !vc.querySelector('.newbtn') && !!vc.querySelector('.hdr [data-a="newRoutine"]') && !vc.querySelector('.rcard .exs');
      A.setUi('mini'); out.uiMini=!!vc.querySelector('[data-a="openRoutine"]') && !vc.querySelector('.rcard') && !!vc.querySelector('.hdr [data-a="uiToggle"]');
      A.uiToggle(); out.uiToggle=S.settings.ui==='completa';
      delete S.settings.ui; A.uiElegir(); out.uiElegir=MODALS.length===1 && document.querySelectorAll('#modals [data-a="uiElige"]').length===3; A.uiElige('mini'); out.uiElige=S.settings.ui==='mini' && !MODALS.length;
      S.settings.ui=u0||'completa'; S.routines=R0; TAB=T0; render(); }
    // 1.7 · El panda como centro de avisos
    { const ip=window.isPremium, R0=S.routines, P0=S.panda, b0=S.settings.burbuja; window.isPremium=true; S.panda=null; S.settings.burbuja=true; MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers();
      const rp=newRoutine({name:'Prueba panda',items:[buildItem('press_banca','musculo',2)]}); rp.sugg=[{t:'x'}]; S.routines=R0.concat([rp]);
      out.pEst=pandaEstado().prop===1; bubSync(); out.pBlink=document.getElementById('pfBub').classList.contains('blink');
      A.guiaAbrir(); out.pHub=!!document.querySelector('#modals .pprop [data-a="pandaNo"]');
      A.pandaNo(document.querySelector('#modals .pprop [data-a="pandaNo"]').dataset.v); out.pNo=pandaEstado().prop===0 && !document.querySelector('#modals .pprop');
      MODALS.length=0; renderModals(); out.pAvisos=avisosHtml(false)==='';
      S.routines=R0; S.panda=P0; S.settings.burbuja=b0; window.isPremium=ip; render(); }
    // 1.5 · Agua completa
    const n5=nut(), k5=dayKey(); n5.water[k5]=300; n5.waterLog={}; n5.waterExtra={}; const g0=waterGoal();
    A.water(330,'Taza'); A.water(500); out.a5log=wLog(k5).length===2 && wLog(k5)[0].n==='Taza' && n5.water[k5]===1130;
    A.water(-250); out.a5deshacer=wLog(k5).length===1 && n5.water[k5]===630;
    A.wDel(0); out.a5borrar=wLog(k5).length===0 && n5.water[k5]===300;
    A.wCalor(); out.a5calor=waterGoal()===g0+500; A.wCalor(); out.a5calorOff=waterGoal()===g0;
    LAYERS.push({t:'aguaStats',p:{y:new Date().getFullYear(),m:new Date().getMonth()}}); renderLayers(); out.a5stats=/Media 7 días/.test(document.querySelector('.layer:last-child').textContent); LAYERS.length=0; renderLayers();
    return JSON.stringify(out); })()`));
  comprobar('Consulta a PandarIA (1.9.7; 2.0: 13 secciones con «Recetas y despensa»): 80 preguntas o más, todas responden con sus datos y su regla', r.consulta.preguntas >= 80 && r.consulta.secciones === 13 && !r.consulta.malos.length, JSON.stringify(r.consulta));
  comprobar('Consulta: ve el estancamiento del press de banca y calcula la proteína (2 g/kg al bajar… 1,6 al mantener: 128 g)', /no sube desde hace/.test(r.estanco) && /128 g/.test(r.proteina), JSON.stringify([r.estanco, r.proteina]));
  comprobar('Consulta: el buscador encuentra «creatina»', r.buscar === 'creatina', r.buscar);
  comprobar('Consulta: con Premium el informe completo; gratis solo la respuesta corta con candado', r.premCompleto && r.gratis);
  comprobar('Consulta: marcada como experimental', r.experimental);
  comprobar('burbuja de PandarIA: visible en las pestañas y oculta durante el entreno', r.bubTab && r.bubEntreno);
  comprobar('abrir un estiramiento o ejercicio de movilidad no falla', r.estira);
  comprobar('guía de PandarIA: icono de la app, experimental, sin texto libre ni correo; responde, pide el ejercicio, vuelve atrás y busca', r.bubIcono && r.guiaAbre && r.guiaResp && r.guiaPar && r.guiaAtras && r.guiaBusca && r.guiaNada && r.sinCorreo && r.sinMatraz, JSON.stringify([r.sinMatraz,r.bubIcono,r.guiaAbre,r.guiaResp,r.guiaPar,r.guiaAtras,r.guiaBusca,r.guiaNada,r.sinCorreo]));
  comprobar('escáner: el nombre del alimento nuevo usa el teclado de letras y los números el numérico', r.teclado);
  comprobar('retos del mes: metas según el plan (3 días por semana)', /^entrenos:\d+:\d+ agua:\d+:\d+/.test(r.retosMes), r.retosMes);
  comprobar('retos con amigos: código PFR dentro de un mensaje, sin duplicados y rechazando códigos malos', r.retoImport && r.retoDuplicado && r.retoMalo);
  comprobar('retos con amigos: el progreso PFP de un amigo se actualiza (no se repite)', r.rival === '[["Ana",9]]', r.rival);
  comprobar('ayuno 1.5: línea de fases en el anillo (una sola vez) y plan 23:1', r.f5linea && r.f5omad);
  comprobar('ayuno 1.5: rachas, y PandarIA compara cómo te sientan los ayunos largos', r.f5racha === '{"act":1,"mej":1}' && r.f5sens, r.f5racha);
  comprobar('ayuno 1.5: añadir un ayuno olvidado y rechazar uno que termina antes de empezar o que se cruza con otro (1.13)', r.f5anade && r.f5rechaza);
  comprobar('ayuno 1.5: estadísticas con calendario y empezar desde el horario fijo', r.f5stats && r.f5horario);
  comprobar('progreso: un día aligerado no hace retroceder (sube desde los 100 kg, no desde 90; si solo hay días aligerados vuelve a 100)', r.ajNormal === 102.5 && r.ajSolo === 100, JSON.stringify([r.ajNormal, r.ajSolo]));
  comprobar('ayuno 1.5: terminar pregunta antes; uno de menos de 1 h no se guarda; se puede reanudar (y se quita del historial)', r.dzPregunta && r.dzCorto && r.dzReanuda && r.dzLargo, JSON.stringify([r.dzPregunta,r.dzCorto,r.dzReanuda,r.dzLargo]));
  comprobar('borrar 1.5: quitar una comida tiene Deshacer y funciona', r.dzComida && r.dzDeshacer);
  comprobar('limpiar 1.5: detecta un entreno de 20 segundos y un ayuno de 2 minutos y los borra', r.dzDetecta && r.dzLimpia);
  comprobar('mal día (flujo completo): el check-in de la mañana aplica 10 % menos (92,5 kg en vez de 102,5), la sesión se guarda aligerada y la siguiente sube desde 100 kg', r.mdAjuste && r.mdKg === 92.5 && r.mdGuardada && r.mdSiguiente === 102.5, JSON.stringify([r.mdAjuste, r.mdKg, r.mdGuardada, r.mdSiguiente, r.mdErr]));
  comprobar('1.7: el panda parpadea con una propuesta, la muestra al abrirlo, «Ahora no» la calla y los avisos salen de Mis rutinas', r.pEst && r.pBlink && r.pHub && r.pNo && r.pAvisos, JSON.stringify([r.pEst,r.pBlink,r.pHub,r.pNo,r.pAvisos]));
  comprobar('1.6: Mis rutinas en modo completo (tarjetas con empezar, + en la cabecera) y minimalista (una línea), se cambia con un toque y se elige una vez', r.uiComp && r.uiMini && r.uiToggle && r.uiElegir && r.uiElige, JSON.stringify([r.uiComp,r.uiMini,r.uiToggle,r.uiElegir,r.uiElige]));
  comprobar('agua 1.5: lista del día con nombre, deshacer el último y borrar uno', r.a5log && r.a5deshacer && r.a5borrar, JSON.stringify([r.a5log,r.a5deshacer,r.a5borrar]));
  comprobar('agua 1.5: día de calor suma 500 ml a la meta y se quita', r.a5calor && r.a5calorOff);
  comprobar('agua 1.5: estadísticas del agua', r.a5stats);
  comprobar('Tu año: entrenos, días y racha de semanas', r.ano.entrenos === 6 && r.ano.dias === 6 && r.ano.racha >= 1, JSON.stringify(r.ano));
  a.cerrar();
  const nat = fs.readFileSync(path.join(DIR, '..', 'www', 'native.js'), 'utf8');
  const prem = fs.readFileSync(path.join(DIR, '..', 'www', 'premium.js'), 'utf8');
  comprobar('iPhone: native.js salta en iOS el servicio del entreno, el botón atrás y los canales de Android', /const PN = IOS \? null/.test(nat) && /if \(!IOS\) App\.addListener\('backButton'/.test(nat) && /if \(!IOS\)\{ if \(!notifTextos\.hecho\) for \(const old/.test(nat));   // 1.13: los canales se rehacen al cambiar de idioma
  comprobar('iPhone: las compras del App Store usan un producto por plan', /IOS_IDS = \{mensual: 'com\.pandaria\.fit\.premium\.mensual'/.test(prem));
  { // 2.0 (23 dic): plan anual en las dos tiendas, familiar anual en iPhone y prueba de 7 días. En Android solo las ofertas de prueba
    // conocidas cuentan como prueba: una oferta nueva (0,99 el primer mes, la de regreso) nunca se elige sola por salir primera.
    comprobar('2.0: plan anual (Android y iPhone) y familiar anual (iPhone) con sus IDs', /PLANS = \['mensual', 'trimestral', 'anual'\]/.test(prem) && /anual: 'com\.pandaria\.fit\.premium\.anual'/.test(prem) && /famAnual: 'com\.pandaria\.fit\.premium\.familiar\.anual'/.test(prem) && /const FAM = \['famMensual', 'famTrimestral', 'famAnual'\]/.test(prem));
    const cod = (prem.match(/  const PRUEBAS = [\s\S]*?\n  function planDe\(pl, os\)\{[\s\S]*?\n  \}\n/) || [''])[0];
    const hacer = ios => new Function('IOS', cod + '; return planDe;')(ios);
    const And = hacer(false), Ios = hacer(true);
    const base = {identifier: 'mensual', price: 2.99, priceString: '2,99 US$', offerToken: 'tb'};
    const r = {
      soloBase: And('mensual', [base]),
      prueba: And('mensual', [{...base, offerId: 'oferta-099', offerToken: 't099'}, base, {...base, offerId: 'prueba-3-dias', offerToken: 'tp'}]),
      soloOferta099: And('mensual', [{...base, offerId: 'oferta-099', offerToken: 't099'}, base]),
      iosSemana: Ios('mensual', [{...base, introductoryPrice: {price: 0, numberOfPeriods: 1, subscriptionPeriod: {numberOfUnits: 1, unit: 1, unitString: 'week'}}, introEligibility: 2}]),
      iosDias: Ios('mensual', [{...base, introductoryPrice: {price: 0, numberOfPeriods: 1, subscriptionPeriod: {numberOfUnits: 7, unit: 0}}, introEligibility: 0}]),
      iosNoPuede: Ios('mensual', [{...base, introductoryPrice: {price: 0, numberOfPeriods: 1, subscriptionPeriod: {numberOfUnits: 1, unit: 1, unitString: 'week'}}, introEligibility: 1}]),
      iosPagada: Ios('mensual', [{...base, introductoryPrice: {price: 0.99, numberOfPeriods: 1, subscriptionPeriod: {numberOfUnits: 1, unit: 2, unitString: 'month'}}, introEligibility: 2}])};
    const ok = !r.soloBase.trial && r.soloBase.offerToken === 'tb' && r.prueba.trial && r.prueba.dias === 7 && r.prueba.offerToken === 'tp' && !r.soloOferta099.trial && r.soloOferta099.offerToken === 'tb'
      && r.iosSemana.trial && r.iosSemana.dias === 7 && r.iosDias.dias === 7 && !r.iosNoPuede.trial && !r.iosPagada.trial;
    comprobar('2.0: prueba de 7 días con sus días reales; en Android una oferta desconocida (0,99) nunca se usa sola; en iPhone sin prueba si Apple dice que ya la usó', ok, JSON.stringify(r)); }
  { // 1.13.2: periodo de gracia de facturación en iPhone (la función real de premium.js)
    const IOS_IDS = {mensual: 'com.pandaria.fit.premium.mensual', trimestral: 'com.pandaria.fit.premium.trimestral'};
    const m = prem.match(/const iosActiva = (x => [^\n]+);\n/); const f = m ? eval(m[1]) : () => null;
    const ayer = new Date(Date.now() - 864e5).toISOString(), manana = new Date(Date.now() + 864e5).toISOString(), id = IOS_IDS.mensual;
    const casos = [f({productIdentifier: id, isActive: true, expirationDate: manana, subscriptionState: 'subscribed'}) === true,
      f({productIdentifier: id, isActive: false, expirationDate: ayer, subscriptionState: 'inGracePeriod'}) === true,
      f({productIdentifier: id, isActive: false, expirationDate: ayer, subscriptionState: 'inBillingRetryPeriod'}) === false,
      f({productIdentifier: id, isActive: false, expirationDate: ayer, subscriptionState: 'expired'}) === false,
      f({productIdentifier: 'otro', isActive: false, expirationDate: ayer, subscriptionState: 'inGracePeriod'}) === false];
    comprobar('1.13.2: en iPhone Premium sigue abierto durante el periodo de gracia de facturación (y no después ni en reintento de cobro)', casos.every(Boolean), JSON.stringify(casos)); }
  const ex = fs.readFileSync(path.join(DIR, '..', 'scripts', 'android-extra.mjs'), 'utf8');
  comprobar('widgets 1.5: Check-in, Mi día y Calorías registrados, con sus diseños y toques sin abrir la app',
    ['WidgetCheckin', 'WidgetDia', 'WidgetKcal'].every(c => ex.includes(`widget('${c}'`) && ex.includes(`"java/${c}.java"`)) &&
    ['pf_widget_checkin', 'pf_widget_dia', 'pf_widget_kcal', 'pf_widget_chip'].every(f => ex.includes(f + '.xml"')) && /a\.startsWith\(Widgets\.ACT\)/.test(ex));
  comprobar('widgets 1.5: la app aplica agua, deshacer, ayuno y check-in del widget, y les manda los textos traducidos',
    ['water', 'wundo', 'fastStart', 'fastEnd', 'chk'].every(t => nat.includes(`a.type === '${t}'`)) && /window\.pfWidgetApply/.test(nat) && /kMac:/.test(nat) && /'widgetAction'/.test(nat));
  { const ix = fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
    comprobar('1.6: ningún texto se corta con «…» (regla de la casa)', !/text-overflow:\s*ellipsis/.test(ix) && !/line-clamp/.test(ix.replace(/\.rcard \.exs\{[^}]*\}/,'')));
    comprobar('1.6: iPhone con estilo propio (barras translúcidas, interruptores de Apple) y el audio se recrea tras una interrupción de iOS', /html\.native-ios #nav\{[^}]*backdrop-filter/.test(ix) && /#34c759/.test(ix) && /audioCtx\.state!=='running' && ACTX_T/.test(ix) && !/audioCtx=audioCtx\|\|new/.test(ix));
    comprobar('1.6: el escáner no usa en iPhone la comprobación de Google (solo existe en Android) y se puede escribir el código', /if \(!window\.PF_IOS\)\{ try\{ const m=await B\.isGoogleBarcodeScannerModuleAvailable/.test(ix) && /A\.alCodigo=/.test(ix) && /async function alPorCodigo/.test(ix));
    comprobar('1.7/1.13: iPhone vuelve atrás deslizando desde el borde izquierdo con un solo detector del gesto (antes había dos y se cerraban dos pantallas)', /classList\.contains\('native-ios'\) && t\.clientX<26/.test(ix) && !/if \(!window\.PF_IOS \|\| !LAYERS\.length \|\| MODALS\.length/.test(ix));
    comprobar('1.7: en iPhone dice «del iPhone» y no «de el iPhone»', fs.readFileSync(new URL('../scripts/version-ios.mjs', import.meta.url), 'utf8').includes("'del iPhone, del Apple Watch u otras apps'"));
    comprobar('1.6: Salud en iPhone explica el motivo real si no conecta', /No se pudo conectar con Salud/.test(nat)); }
  comprobar('Google Play: símbolos nativos en el AAB y la cámara no es obligatoria', /debugSymbolLevel 'SYMBOL_TABLE'/.test(ex) && /'android\.hardware\.camera'/.test(ex) && /android:required="false" tools:replace/.test(ex));
}

/* ---------- 1.8: Parte A (Nutrición, Ayuno, Historial), PandarIA v3 (Parte C) y arreglos invisibles (Parte D) ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); const out={}; const H=3600000; window.isPremium=()=>true;
    // Parte A
    TAB='historial'; HSEG='informes'; render(); const vh=document.querySelector('#view');
    out.h4=vh.querySelectorAll('.seg [data-a="hgrp"]').length===4 && vh.querySelector('.seg .on').dataset.v==='g:resumen' && !!vh.querySelector('.chip.on[data-v="informes"]');
    A.hgrp('g:progreso'); out.h4b=HSEG==='progreso'; A.hgrp('g:resumen'); out.h4c=HSEG==='informes';
    TAB='nutricion'; NSEG='comida'; render(); out.nutHdr=!!document.querySelector('#view .hdr [data-a="nutMas"]') && !document.querySelector('#view [data-a="openSup"]');
    NSEG='agua'; render(); out.aguaSin=!document.querySelector('#view svg.chart'); NSEG='comida';
    const f=nut().fast; f.screened=true; f.plan='20:4'; f.history=[]; TAB='ayuno'; render(); const va=document.querySelector('#view');
    out.ayBtn=!!va.querySelector('[data-a="fastPlanPick"]') && !va.querySelector('[data-a="fastPlan"]'); out.ayUno=(fastAdvice().match(/class="row sm"/g)||[]).length===1;
    A.fastPlanPick(); out.aySel=document.querySelectorAll('#modals .opt').length===Object.keys(FAST_PLANS).length; closeModal();
    // estado del día
    S.sessions=[]; S.checkinDia=null; out.eSin=estadoDia().score===null;
    S.checkinDia={day:dayKey(),sleep:2,energy:2,sore:2}; const e1=estadoDia(); out.eBien=e1.score===100&&e1.w==='listo';
    S.checkinDia={day:dayKey(),sleep:0,energy:0,sore:0}; const e2=estadoDia(); out.eMal=e2.score===60&&e2.w==='normal'&&e2.top.length===3;
    window.PF_SUENO={last:300,avg:420,n:10,at:Date.now()}; window.PF_HRV={last:40,avg:60,n:10,at:Date.now(),m7:40,n7:5,base:60,nb:20}; S.checkinDia={day:dayKey(),sleep:0,energy:1,sore:2}; const e3=estadoDiaCalc(); window.PF_HRV={last:60,avg:60,n:10,at:Date.now(),m7:60,n7:5,base:60,nb:20}; const e3b=estadoDiaCalc(); out.e3=[e3.score,e3b.score]; S.checkinDia=null; out.eSuave=e3.score===Math.max(0,e3b.score-kb('estado.dia').p.hrv);
    window.PF_SUENO=null; window.PF_HRV=null; S.checkinDia=null;
    // tu línea base: con menos de 14 días no compara
    const n=nut(); n.water={}; for (let i=1;i<=10;i++) n.water[dayKey(Date.now()-i*86400000)]=2000; out.lbFalta=lineaBase().find(o=>o.id==='agua').falta===4;
    for (let i=11;i<=20;i++) n.water[dayKey(Date.now()-i*86400000)]=2000; n.water[dayKey()]=2500; const lb=lineaBase().find(o=>o.id==='agua'); out.lbOk=!lb.falta&&lb.n0===20&&lb.pct===25;
    // cansancio acumulado: 3 señales distintas, 2 días o más cada una
    window.PF_HRV={last:40,avg:60,n:10,at:Date.now()}; window.PF_RHR={last:60,avg:50,n:10,at:Date.now()}; S.diaLog={};
    for (let i=0;i<3;i++) S.diaLog[dayKey(Date.now()-i*86400000)]={hrv:40,rhr:60,su:300};
    out.caSi=(cansancioAcum()||{tipos:[]}).tipos.length===3;
    S.lastDeload=Date.now()-5*86400000; out.caNo=cansancioAcum()===null; S.lastDeload=null;
    // la propuesta llega por el panda y se aplica con permiso
    S.panda=null; S.settings.burbuja=true; const I0=pandaItems(); out.pProp=I0.prop.length===1&&I0.prop[0].v3&&/descarga/i.test(I0.prop[0].t);
    A.guiaAbrir(); out.pBtn=!!document.querySelector('#modals [data-a="pandaAplicar"]'); A.pandaAplicar(I0.prop[0].k); out.pAplica=deloadActive()&&!MODALS.length;
    out.pDia=pandaItems().prop.length===0;
    window.PF_HRV=null; window.PF_RHR=null; S.diaLog={}; S.deload=null; S.lastDeload=null; S.panda=null;
    // tus hábitos: siempre saltas los miércoles y entrenas los sábados
    S.routines=[newRoutine({name:'A',items:[buildItem('press_banca','musculo',2)]})]; S.plan={days:[1,3,5],order:[S.routines[0].id]};
    S.sessions=[]; const wk0=weekKey(Date.now());
    for (let w=1;w<=6;w++) [0,4,5].forEach(d=>{ const t=wk0-w*7*86400000+d*86400000+18*H; S.sessions.push({id:'h'+w+d,routineId:S.routines[0].id,start:t-H,end:t,items:[],intensity:6}); });
    const hb=habitosPlan(); out.hab=!!(hb&&hb.salta&&hb.salta.d===3&&hb.salta.por===6);
    const pr=v3Propuestas().find(x=>/^dia-/.test(x.k)); pr.fn(); out.habAplica=S.plan.days.join()==='1,5,6';
    // aprender cómo respondes: semanas con más series de pecho progresan más
    S.sessions=[]; S.plan=null; let kg=60;
    for (let w=10;w>=1;w--){ const alto=w%2===0, t=wk0-w*7*86400000+2*86400000+18*H; S.sessions.push({id:'a'+w,routineId:'x',start:t-H,end:t,intensity:7,items:[{exId:'press_banca',sets:Array.from({length:alto?16:8},()=>({t:'n',kg,reps:8,done:true}))}]});
      S.sessions.push({id:'b'+w,routineId:'x',start:t+86400000-H,end:t+86400000,intensity:7,items:[]}); kg=Math.round(kg*(alto?1.03:1.0)*10)/10; }
    const ap=aprendeSeries(); out.apr=ap.length===1&&ap[0].m==='pecho'&&ap[0].dir===1;
    // predicciones con margen: un rango de meses, solo con tendencia clara
    S.measures=[]; for (let i=40;i>=0;i-=2) S.measures.push({id:'p'+i,date:Date.now()-i*86400000,peso:90-(40-i)*0.07}); S.goals=[{id:'g',type:'peso',target:84}];
    const pp=pesoPrediccion(); out.pred=!!(pp&&pp.desde&&pp.hasta);
    S.measures=S.measures.map((m,i)=>Object.assign({},m,{peso:90+(i%2?0.4:-0.4)})); out.predNo=pesoPrediccion()===null;
    // mirar el diario no crea datos
    delete S.nutri.diario; diaDiario(dayKey()); out.diarioRO=!('diario' in S.nutri);
    // datos que crecen: se compactan solo avisos con fecha y el detalle de vasos de hace más de un año
    S.dismissed={'tip-Mon Jan 05 2026':1,['tip-'+new Date().toDateString()]:1,'upd-12':1}; n.waterLog={'2025-01-01':[{t:1,ml:250}],[dayKey()]:[{t:2,ml:250}]}; n.water['2025-01-01']=250; S.compactado=null;
    const nc=compactarDatos(); out.comp=nc===2&&!S.dismissed['tip-Mon Jan 05 2026']&&S.dismissed['upd-12']&&!n.waterLog['2025-01-01']&&n.water['2025-01-01']===250;
    out.uso=typeof usoDatos().pct==='number';
    // informe de pruebas 1.8: récord sin peso, doble toque en «Terminar», pausa tras una descarga, RIR alto, objetivo raro
    S.sessions=[{id:'r0',routineId:'x',start:Date.now()-2*H,end:Date.now()-H,intensity:6,items:[{exId:'press_banca',sets:[{t:'n',kg:0,reps:12,done:true}]}]}];
    out.recSinPeso=!/undefined/.test(histRecords()) && /12 reps/.test(histRecords());
    S.routines=[newRoutine({name:'F',pandaria:true,items:[buildItem('press_banca','musculo',3)]})]; _startWorkout(S.routines[0].id); MODALS.length=0; renderModals(); out.dobleAct=!!S.active;
    if (S.active){ const it=S.active.items[0]; it.sets[0].kg=40; it.sets[0].reps=8; it.sets[0].done=true; }
    const n0=S.sessions.length; let dobleOk=true; try{ finishWorkout('keep'); finishWorkout('keep'); A.wkFinish(); }catch(e){ dobleOk=false; } out.doble=dobleOk && S.sessions.length===n0+1;
    LAYERS.length=0; renderLayers();
    const r=S.routines[0], it=r.items[0], mk=(d,kg,extra)=>Object.assign({id:'p'+d,routineId:r.id,start:Date.now()-d*86400000-H,end:Date.now()-d*86400000,intensity:7,items:[{exId:'press_banca',sets:[1,2,3].map(()=>({t:'n',kg,reps:10,done:true}))}]},extra||{});
    S.sessions=[mk(20,50), mk(13,50,{ajuste:{f:0.9}}), mk(6,50,{ajuste:{f:0.9}})];
    out.pausa=!/^Volviste/.test(suggestSet(r,it,0).why||'');
    S.sessions=[mk(3,40)]; S.sessions[0].items[0].sets.forEach(s=>{ s.reps=8; s.rir=6; });
    const sg=suggestSet(r,it,0); out.rir=/^Te sobraron/.test(sg.why) && sg.kg>40 && sg.kg<=48;
    nut().goal='subir'; const cn=calcNutrition(); out.metaRara=!!cn && !isNaN(cn.prot) && !isNaN(cn.carbs); nut().goal='mantener';
    return JSON.stringify(out); })()`));
  a.cerrar();
  comprobar('1.8: Historial en 4 pestañas con subpestañas (nada se pierde)', r.h4 && r.h4b && r.h4c, JSON.stringify([r.h4, r.h4b, r.h4c]));
  comprobar('1.8: Nutrición con suplementos y menús en la cabecera, y la gráfica del agua en Estadísticas', r.nutHdr && r.aguaSin, JSON.stringify([r.nutHdr, r.aguaSin]));
  comprobar('1.8: Ayuno con el plan en un botón (selector con explicación) y un solo consejo', r.ayBtn && r.ayUno && r.aySel, JSON.stringify([r.ayBtn, r.ayUno, r.aySel]));
  comprobar('1.8: estado del día (sin datos no da número; check-in, sueño y variabilidad restan lo que dice la regla)', r.eSin && r.eBien && r.eMal && r.eSuave, JSON.stringify([r.eSin, r.eBien, r.eMal, r.eSuave, r.e3]));
  comprobar('1.8: tu línea base solo con 14 días de datos y frente a tu propia media', r.lbFalta && r.lbOk, JSON.stringify([r.lbFalta, r.lbOk]));
  comprobar('1.8: cansancio acumulado con 3 señales repetidas, nunca justo después de una descarga', r.caSi && r.caNo, JSON.stringify([r.caSi, r.caNo]));
  comprobar('1.8: la propuesta llega por el panda, se aplica solo con «Aplicar» y como mucho una al día', r.pProp && r.pBtn && r.pAplica && r.pDia, JSON.stringify([r.pProp, r.pBtn, r.pAplica, r.pDia]));
  comprobar('1.8: tus hábitos (el día que siempre saltas se cambia por el que de verdad entrenas)', r.hab && r.habAplica, JSON.stringify([r.hab, r.habAplica]));
  comprobar('1.8: aprender cómo respondes (más series de pecho cuando con más progresas más)', r.apr, JSON.stringify(r.apr));
  comprobar('1.8: predicción de tu meta como rango de meses, y ninguna si el peso sube y baja', r.pred && r.predNo, JSON.stringify([r.pred, r.predNo]));
  comprobar('1.8: mirar el diario no crea datos vacíos', r.diarioRO);
  comprobar('1.8 (simulaciones): un récord sin peso muestra sus repeticiones, no «undefined»', r.recSinPeso);
  comprobar('1.8 (simulaciones): un doble toque en «Terminar» guarda un solo entreno y no da error', r.doble && r.dobleAct, JSON.stringify([r.doble, r.dobleAct]));
  comprobar('1.8 (simulaciones): tras una descarga o días suaves PandarIA no cree que volviste de una pausa', r.pausa);
  comprobar('1.8 (simulaciones): si te sobraron muchas repeticiones, el peso se recalcula (como mucho +20 %)', r.rir);
  comprobar('1.8 (simulaciones): un objetivo de nutrición desconocido no deja metas en NaN', r.metaRara);
  comprobar('1.8: datos que crecen: se compactan avisos viejos y vasos de hace más de un año, sin tocar los totales', r.comp && r.uso, JSON.stringify([r.comp, r.uso]));
  const nat = fs.readFileSync(new URL('../www/native.js', import.meta.url), 'utf8'), ex = fs.readFileSync(new URL('../scripts/android-extra.mjs', import.meta.url), 'utf8');
  comprobar('1.8: el widget Mi día muestra el estado del día', /today\.estado = E && E\.score != null/.test(nat) && ex.includes('optString(\\"estado\\"'));
}

/* ---------- 1.8: las fuentes de PandarIA se vinculan y combinan bien ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const ix = fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); const out={}; const H=3600000, D=86400000; window.isPremium=()=>true;
    // integridad: cada regla con fuentes existentes, cada fuente usada, textos en inglés y enlaces que abren una regla real
    out.srcMal=KB_RULES.flatMap(r=>r.src.filter(s=>!KB_SRC[s]).map(s=>r.id+'→'+s));
    const usadas=new Set(KB_RULES.flatMap(r=>r.src)); out.srcSinUso=Object.keys(KB_SRC).filter(s=>!usadas.has(s));
    out.sinEN=KB_RULES.filter(r=>!KB_EN_T[r.id]).map(r=>r.id);
    out.nRules=KB_RULES.length; out.nSrc=Object.keys(KB_SRC).length;
    // quitar el plan semanal pide confirmación (antes se perdía con un toque)
    S.plan={days:[1,3,5],order:[]}; MODALS.length=0; A.plDel(); out.planSigue=!!S.plan && !!document.querySelector('#modals .btn'); MODALS.length=0; renderModals(); S.plan=null;
    // cada fuente lista las otras reglas que salen de ella
    A.kbOpen('obj.fuerza'); out.otras=!!document.querySelector('#modals [data-a="kbOpen"][data-v="obj.musculo"]'); MODALS.length=0; renderModals();
    // combinaciones: volver tras 12 semanas, en un día con poco descanso y en descarga: nunca más de un 40 % menos
    S.routines=[newRoutine({name:'C',pandaria:true,items:[buildItem('press_banca','musculo',3)]})]; const R=S.routines[0], IT=R.items[0];
    const mk=(d,kg,reps,extra)=>Object.assign({id:'c'+d+kg,routineId:R.id,start:Date.now()-d*D-H,end:Date.now()-d*D,intensity:7,items:[{exId:'press_banca',sets:[1,2,3].map(()=>({t:'n',kg,reps,done:true}))}]},extra||{});
    S.sessions=[mk(90,60,10)]; const base=suggestSet(R,IT,0).kg;
    S.deload={start:Date.now()-D,until:Date.now()+6*D}; S.checkinDia={day:dayKey(),sleep:0,energy:0,sore:0};
    const comb=suggestSet(R,IT,0).kg; out.tope=comb>=Math.floor(60*0.6) && comb<base; S.deload=null; S.checkinDia=null;
    // Bosquet: 3 semanas sin el ejercicio no bajan el peso a los 30 años; a los 70 sí
    S.sessions=[mk(21,60,10)]; S.profile.age=30; out.pausa30=!/^Volviste/.test(suggestSet(R,IT,0).why);
    S.profile.age=70; out.pausa70=/^Volviste/.test(suggestSet(R,IT,0).why); S.profile.age=30;
    // máximo estimado: con series de 10 o menos solo cuentan esas
    out.e1=Math.round(e1Sesion([{kg:100,reps:5},{kg:60,reps:20}]))===Math.round(100*(1+5/30)) && Math.round(e1Sesion([{kg:60,reps:12}]))===Math.round(60*(1+12/30));
    // descarga: una serie menos en ejercicios de 3 o más
    S.sessions=[mk(3,60,10)]; S.deload={start:Date.now()-D,until:Date.now()+6*D}; const nW=x=>x.sets.filter(s=>s.t!=='c').length, N=nW(IT); out.descSerie=N>=3 && nW(activeItemFrom(IT,R))===N-1; S.deload=null; out.normalSerie=nW(activeItemFrom(IT,R))===N; out.nW=N;
    // calibración: la primera serie de un ejercicio nuevo corrige las siguientes
    S.sessions=[]; S.settings.checkin=false; _startWorkout(R.id); MODALS.length=0; renderModals();
    const it=S.active.items[0], s0=it.sets[0], sug=s0.sk, obj=s0.sr; s0.kg=sug; s0.reps=obj+6; completeSet(it.uid,0,true);
    out.calib=it.sets[1].sk>sug && it.sets[1].why==='Ajusté el peso con tu primera serie'; S.active=null; LAYERS.length=0; renderLayers(); MODALS.length=0; renderModals();
    // calorías del entreno (Compendio) y meta de pasos según la edad (Paluch)
    out.kcal=gastoSesion({start:0,end:3600000,intensity:8})===Math.round(6*S.profile.weight/10)*10 && gastoSesion({start:0,end:3600000,intensity:5})===Math.round(3.5*S.profile.weight/10)*10;
    out.pasos=pasosMeta()[0]===7000&&pasosMeta()[1]===10000; S.profile.age=65; out.pasos=out.pasos&&pasosMeta()[0]===7000; S.profile.age=30;
    // FAO/OMS: el factor de actividad ya no se queda corto; Schoenfeld y Aragon: 0,4 g/kg por comida
    out.fao=kb('nut.actividad').sedentario===1.4; out.protComida=kb('nut.proteina_comida').gkg===0.4;
    return JSON.stringify(out); })()`));
  a.cerrar();
  // cada «por qué» del peso sugerido enlaza con una regla
  const whys = [...ix.matchAll(/res\.why='([^']+)'|n\.why='([^']+)'|why:'((?:Pasaste|No llegaste|Serie Bilbo|Pirámide|Completaste esta serie)[^']*)'/g)].map(m => m[1] || m[2] || m[3]);
  const rx = [...ix.match(/const KB_WHY=\[([\s\S]*?)\n\];/)[1].matchAll(/\[\/(.+?)\/(i?),'([a-z._]+)'\]/g)].map(m => new RegExp(m[1], m[2]));
  const sinRegla = whys.filter(w => !rx.some(x => x.test(w)));
  // cada enlace a una regla en el código apunta a una regla que existe
  const ids = new Set([...ix.matchAll(/\{id:'([a-z0-9_.]+)', area:/g)].map(m => m[1]));
  const enlaces = [...ix.matchAll(/kb(?:Link)?\('([a-z0-9_.]+)'/g)].map(m => m[1]).filter(x => x.includes('.') && !x.endsWith('.'));
  const rotos = [...new Set(enlaces.filter(x => !ids.has(x)))];
  comprobar(`1.8 fuentes: ${r.nRules} reglas y ${r.nSrc} fuentes, todas conectadas (ninguna fuente rota ni sin usar, todas con inglés)`, !r.srcMal.length && !r.srcSinUso.length && !r.sinEN.length, JSON.stringify([r.srcMal, r.srcSinUso, r.sinEN]));
  comprobar('1.8: quitar el plan semanal pide confirmación', r.planSigue);
  comprobar('1.8 fuentes: cada «por qué» del peso sugerido enlaza con su regla', !sinRegla.length, JSON.stringify(sinRegla));
  comprobar('1.8 fuentes: ningún enlace a una regla que no existe', !rotos.length, JSON.stringify(rotos));
  comprobar('1.8 fuentes: cada fuente muestra las otras reglas que salen de ella', r.otras);
  comprobar('1.8 fuentes: los ajustes que bajan el peso se suman con tope (nunca más de un 40 % menos)', r.tope);
  comprobar('1.8 fuentes: volver tras 3 semanas no baja el peso a los 30 años y sí a los 70 (Bosquet 2013)', r.pausa30 && r.pausa70, JSON.stringify([r.pausa30, r.pausa70]));
  comprobar('1.8 fuentes: el máximo estimado usa las series de 10 o menos si las hay (Mayhew 2008)', r.e1);
  comprobar('1.8 fuentes: en descarga una serie menos y un 10 % menos de peso (Bell 2023)', r.descSerie && r.normalSerie, JSON.stringify([r.descSerie, r.normalSerie]));
  comprobar('1.8 fuentes: la primera serie de un ejercicio nuevo calibra las siguientes', r.calib);
  comprobar('1.8 fuentes: calorías del entreno con el Compendio 2024 y meta de 7.000 pasos con 10.000 opcional (Ding 2025)', r.kcal && r.pasos, JSON.stringify([r.kcal, r.pasos]));
  comprobar('1.8 fuentes: factor de actividad de la FAO/OMS y proteína por comida de Schoenfeld y Aragon', r.fao && r.protComida);
}

/* ---------- 1.9.5.1: reglas nuevas, seguridad y cuerpo ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); const out={}; const H=3600000, D=86400000; window.isPremium=()=>true;
    const sesion=(dias,sets,extra)=>Object.assign({id:'s'+dias+Math.random(),start:Date.now()-dias*D-H,end:Date.now()-dias*D,intensity:7,items:[{exId:'press_banca',sets}]},extra||{});
    // déficit > 500 kcal entrenando: avisa solo si entrenas
    nut().goal='bajar'; nut().ritmo='rapido'; S.sessions=[]; out.defSin=!calcNutrition().notes.some(n=>/500/.test(n));
    S.sessions=[sesion(2,[{t:'n',kg:60,reps:8,done:true}]),sesion(5,[{t:'n',kg:60,reps:8,done:true}])]; const c=calcNutrition();
    out.defCon=(c.tdee-c.kcal>500)===c.notes.some(n=>/500 suele frenar/.test(n)); out.defVal=c.tdee-c.kcal;
    // ayuno + fuerza con poca proteína (1,6 g/kg)
    nut().goal='mantener'; const f=nut().fast; f.screened=true; f.blocked=false; f.plan='16:8';
    for (let i=1;i<=4;i++){ const k=dayKey(Date.now()-i*D); S.nutri.diario=S.nutri.diario||{}; S.nutri.diario[k]=[{fid:'01123',gr:100,k:150,p:12,c:1,g:10},{fid:'01123',gr:100,k:150,p:12,c:1,g:10}]; }
    out.ayFuerza=calcNutrition().notes.some(n=>/1,6 g por kg/.test(n));
    f.plan=null; out.ayFuerzaNo=!calcNutrition().notes.some(n=>/1,6 g por kg/.test(n)); S.nutri.diario={};
    // informe: más de 25 series en un músculo
    S.sessions=[sesion(0,Array.from({length:27},()=>({t:'n',kg:40,reps:10,done:true})))]; const wr=weekReport(weekKey(Date.now()));
    out.alto=wr.alto.length===1 && wr.alto[0][0]==='pecho' && /series esta semana/.test(informeAvisos(wr,0));
    // RIR alto 2 semanas
    S.sessions=[1,4,8].map(d=>sesion(d,[{t:'n',kg:40,reps:10,rir:6,done:true},{t:'n',kg:40,reps:10,rir:5,done:true}]));
    out.rir=!!rirAlto() && /te sobraron 5/.test(informeAvisos({alto:[]},0)); S.sessions[0].items[0].sets[0].rir=2; out.rirNo=!rirAlto();
    // cintura / altura e IMC con matiz (180 cm)
    S.profile.height=180; S.profile.weight=90; S.measures=[{id:'m1',date:Date.now()-D,peso:90,cintura:85}];
    out.ca=cinturaAltura().r===0.47 && cinturaAltura().nivel===0; out.imcMatiz=/cintura está en rango sano/.test(cuerpoIndicesHtml());
    S.measures=[{id:'m1',date:Date.now()-D,peso:90,cintura:110}]; out.caAlto=cinturaAltura().nivel===2;
    // recomposición: peso igual, cintura −2 cm, 3 récords en 5 semanas
    S.measures=[{id:'a',date:Date.now()-30*D,peso:80,cintura:88},{id:'b',date:Date.now()-D,peso:80.3,cintura:86}];
    S.sessions=[sesion(3,[{t:'n',kg:60,reps:8,done:true}],{prs:['a','b']}),sesion(10,[{t:'n',kg:60,reps:8,done:true}],{prs:['c']})];
    out.recomp=!!recomposicion() && /Recomposición/.test(cuerpoIndicesHtml()); S.measures[1].peso=77; out.recompNo=!recomposicion();
    // semáforo del dolor
    S.settings.avoid={}; S.settings.dolor={};
    dolorGuardar('press_banca',1); MODALS.length=0; out.verde=!S.settings.avoid.press_banca && dolorUltimo('press_banca').n===0;
    dolorGuardar('press_banca',4); MODALS.length=0; out.amarillo=!S.settings.avoid.press_banca && dolorUltimo('press_banca').n===1;
    dolorGuardar('press_banca',5); MODALS.length=0; out.empeora=dolorUltimo('press_banca').n===2 && S.settings.avoid.press_banca==='molesta';
    S.settings.dolor={press_banca:[{d:Date.now()-15*D,v:7,n:2}]}; dolorGuardar('press_banca',8); out.prof=dolorSemanasRojo('press_banca') && /fisioterapeuta/.test(MODALS[MODALS.length-1].html); MODALS.length=0; renderModals();
    // con dolor rojo, la próxima sugerencia baja un 25 %
    S.routines=[newRoutine({name:'D',pandaria:true,items:[buildItem('press_banca','musculo',2)]})]; const R=S.routines[0], IT=R.items[0];
    S.sessions=[sesion(3,[{t:'n',kg:60,reps:8,done:true},{t:'n',kg:60,reps:8,done:true}])]; S.settings.dolor={};
    const k0=suggestSet(R,IT,0).kg; S.settings.dolor={press_banca:[{d:Date.now()-D,v:7,n:2}]}; const s1=suggestSet(R,IT,0);
    out.baja=s1.kg<k0 && s1.kg>=k0*0.7 && /Te dolía/.test(s1.why); out.bajaVal=[k0,s1.kg];
    // seguimiento: rojo de ayer → pendiente; amarillo después mantiene la bajada; verde la quita junto con la marca y la propuesta de cambio
    S.settings.avoid={}; S.settings.dolorMarca={}; S.settings.dolor={}; dolorGuardar('press_banca',7); MODALS.length=0;
    S.settings.dolor.press_banca[0].d=Date.now()-D; out.pend=dolorPendiente('press_banca');
    dolorGuardar('press_banca',4,null,true); MODALS.length=0; out.sigueBaja=dolorRojo('press_banca') && !dolorPendiente('press_banca') && S.settings.avoid.press_banca==='molesta';
    R.sugg=[{kind:'cambiar',exId:'press_banca',uid:IT.uid}]; dolorGuardar('press_banca',1,null,true); MODALS.length=0;
    out.verdeQuita=!dolorRojo('press_banca') && !S.settings.avoid.press_banca && !R.sugg.length;
    // una marca puesta a mano no la quita el semáforo
    S.settings.avoid.press_banca='molesta'; dolorGuardar('press_banca',0); MODALS.length=0; out.manual=S.settings.avoid.press_banca==='molesta'; S.settings.avoid={}; MODALS.length=0; renderModals();
    // diabetes: queda bloqueado el ayuno y se explica por qué
    f.screened=true; f.blocked=true; f.motivos=['diabetes']; out.diab=/bajadas de azúcar/.test(fastCard());
    return JSON.stringify(out); })()`));
  comprobar('1.9.5.1: aviso de déficit de más de 500 kcal solo si entrenas (Murphy 2022)', r.defSin && r.defCon, JSON.stringify(r));
  comprobar('1.9.5.1: ayuno + fuerza con proteína baja avisa de 1,6 g/kg; sin ayuno no (Ho 2024)', r.ayFuerza && r.ayFuerzaNo, JSON.stringify([r.ayFuerza, r.ayFuerzaNo]));
  comprobar('1.9.5.1: informe semanal avisa con más de 25 series en un músculo (Pelland 2025)', r.alto);
  comprobar('1.9.5.1: informe semanal avisa si te sobran 5 o más repeticiones 2 semanas (Robinson 2024)', r.rir && r.rirNo, JSON.stringify([r.rir, r.rirNo]));
  comprobar('1.9.5.1: cintura / altura y matiz del IMC (NICE 2025)', r.ca && r.imcMatiz && r.caAlto, JSON.stringify([r.ca, r.imcMatiz, r.caAlto]));
  comprobar('1.9.5.1: recomposición con peso quieto, cintura abajo y récords', r.recomp && r.recompNo, JSON.stringify([r.recomp, r.recompNo]));
  comprobar('1.9.5.1: semáforo del dolor (verde, amarillo, empeora = rojo, 2 semanas → profesional)', r.verde && r.amarillo && r.empeora && r.prof, JSON.stringify([r.verde, r.amarillo, r.empeora, r.prof]));
  comprobar('1.9.5.1: con dolor rojo la siguiente sugerencia baja un 25 %', r.baja, JSON.stringify(r.bajaVal));
  comprobar('1.9.5.1: seguimiento del dolor (pregunta al día siguiente, el amarillo mantiene la bajada, el verde la quita, la marca manual se respeta)', r.pend && r.sigueBaja && r.verdeQuita && r.manual, JSON.stringify([r.pend, r.sigueBaja, r.verdeQuita, r.manual]));
  comprobar('1.9.5.1: diabetes con medicación explica el riesgo de bajadas de azúcar (ADA 2026)', r.diab);
  a.cerrar();
}

/* ---------- 1.9.5.2: recuperación, cardio, hábitos y ánimo ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); const out={}, D=86400000; window.isPremium=()=>true;
    // ánimo: 10 de 14 días bajo → aviso de apoyo (una vez)
    S.diaLog={}; for (let i=1;i<=10;i++) S.diaLog[dayKey(Date.now()-i*D)]={ck:{sleep:1,energy:1,sore:2,mood:0}};
    S.checkinDia={day:dayKey(),sleep:1,energy:1,sore:2,mood:0}; MODALS.length=0; S.settings.animoAviso=0; animoRevisar();
    out.apoyo=animoBajosMuchos(); 
    // guía: tarjeta de sesión (Premium) y consejo (gratis)
    out.cardPrem=/Te preparo una sesión suave/.test(animoCardHtml()); window.isPremium=()=>false; out.cardGratis=/caminata de 10 minutos/.test(animoCardHtml()) && !/Te preparo/.test(animoCardHtml()); window.isPremium=()=>true;
    const O=animoOpciones(); out.opc=O.o.length>=3 && !!O.rec;
    animoEmpezar('yoga',12); out.yoga=!!INT && INT.cfg.ex.length>=4 && INT.cfg.ex.every(id=>getEx(id).pat==='yoga') && /Yoga/.test(INT.cfg.nombre); INT=null; delete S.intActivo; LAYERS.length=0;
    // diabetes: ya no bloquea
    // calibrar RIR
    out.rir=rirCalibra({items:[{exId:'press_banca',sets:[{t:'n',kg:60,reps:10,rir:3,done:true},{t:'n',kg:60,reps:5,done:true}]}]}).length===1;
    out.rirNo=rirCalibra({items:[{exId:'press_banca',sets:[{t:'n',kg:60,reps:10,rir:1,done:true},{t:'n',kg:60,reps:5,done:true}]}]}).length===0;
    // progresión del cardio
    S.sessions=[1,3].map(d=>({id:'c'+d,routineId:'__cardio',routineName:'Cardio',start:Date.now()-d*D-1800e3,end:Date.now()-d*D,intensity:6,items:[],prs:[],vol:0,cardio:{act:'eliptica',int:'moderada',work:1800}}));
    S.sessions.unshift(...[20,24,28].map(d=>({id:'f'+d,routineId:'x',routineName:'F',start:Date.now()-d*D-3600e3,end:Date.now()-d*D,intensity:7,items:[{exId:'press_banca',sets:[{t:'n',kg:60,reps:8,done:true}]}],prs:[],vol:480})));
    const pg=cardioProgresion('eliptica'); out.prog=pg&&pg.min===30&&pg.subir;
    // informe semanal: fuerza mínima y cardio OMS
    const html=informeAvisos({alto:[]},0); out.fuerza=/de fuerza esta semana/.test(html); out.cardioOMS=/minutos recomendados por la OMS/.test(html);
    // noches cortas
    S.diaLog={}; for (let i=0;i<3;i++) S.diaLog[dayKey(Date.now()-i*D)]={su:330}; out.noches=nochesCortas()===3 && recoveryState(null).msgs.some(m=>/noches cortas/.test(m));
    // ciclo
    S.profile.sex='m'; out.cicloOff=/Ciclo y rendimiento \\(opcional\\)/.test(cicloHtml()); A.cicloOn(); A.cicloHoy(); out.cicloOn=S.ciclo.inicios.length===1 && /Hoy empezó/.test(cicloHtml());
    S.ciclo.inicios=[Date.now()-100*D]; out.sinRegla=/más de 3 meses/.test(cicloHtml()); S.profile.sex='h'; delete S.ciclo;
    return JSON.stringify(out); })()`));
  await espera(900);
  const r2 = JSON.parse(a.w.eval(`JSON.stringify({modal:MODALS.some(m=>/ánimo bajo/.test(m.html))})`));
  comprobar('1.9.5.2: ánimo bajo 10 de 14 días → mensaje de apoyo para todos', r.apoyo && r2.modal, JSON.stringify([r.apoyo, r2.modal]));
  comprobar('1.9.5.2: ánimo bajo hoy → sesión de PandarIA (Premium) o consejo (gratis)', r.cardPrem && r.cardGratis && r.opc, JSON.stringify([r.cardPrem, r.cardGratis, r.opc]));
  comprobar('1.9.5.2: la sesión de yoga se arma con posturas de yoga compatibles', r.yoga);
  comprobar('1.9.5.2: calibrar repeticiones en reserva (2+ que sobran y 4 repeticiones menos con el mismo peso)', r.rir && r.rirNo, JSON.stringify([r.rir, r.rirNo]));
  comprobar('1.9.5.2: progresión del cardio (+5 min tras dos sesiones iguales)', r.prog);
  comprobar('1.9.5.2: informe con fuerza mínima (Momma 2022) y minutos de cardio (OMS)', r.fuerza && r.cardioOMS, JSON.stringify([r.fuerza, r.cardioOMS]));
  comprobar('1.9.5.2: 3 noches cortas en la semana → sesión de técnica', r.noches);
  comprobar('1.9.5.2: ciclo opcional, solo mujeres, aviso con más de 90 días sin regla', r.cicloOff && r.cicloOn && r.sinRegla, JSON.stringify([r.cicloOff, r.cicloOn, r.sinRegla]));
  a.cerrar();
}
{ // la diabetes con medicación ya no bloquea el ayuno (también a quien ya estaba bloqueado solo por eso)
  const a = abrir({'pandaria-fit-v1': JSON.stringify({settings:{onboarded:true,ui:'completa',orden181:1}, profile:{name:'X',age:30,sex:'h',height:178,weight:80,injuries:[]}, nutri:{fast:{screened:true,blocked:true,motivos:['diabetes'],plan:'16:8',history:[],days52:[]}}})});
  await espera(900);
  const d = JSON.parse(a.w.eval(`JSON.stringify({b:nut().fast.blocked, dia:nut().fast.diabetes, aviso:/Diabetes con medicación/.test(fastCard())})`));
  comprobar('1.9.5.2: diabetes con medicación ya no bloquea el ayuno y muestra su aviso', d.b===false && d.dia && d.aviso, JSON.stringify(d));
  a.cerrar();
}

/* ---------- 1.9.7: pausa, fin de temporada, celebración y preguntas de Mi PandarIA ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); __setNow(Date.UTC(2026, 11, 20, 20, 0, 0)); const o={}; delete S.mp; S.plan={days:[0,1,2,3,4,5,6],order:[]}; window.isPremium=()=>false;
    S.sessions=[]; for (let i=1;i<=12;i++) S.sessions.push({id:'p'+i,routineId:'r',routineName:'A',start:Date.now()-i*DAY-3600e3,end:Date.now()-i*DAY,items:[],prs:[]});
    S.sessions=S.sessions.filter(s=>![3,4,5].includes(Math.round((Date.now()-s.end)/DAY))); MP_MEMO=null; mpAbierta();
    o.sinPausa=mpCalc().racha; mpS().pausa={a:mpSum(dayKey(),-5),b:mpSum(dayKey(),-3)}; MP_MEMO=null; o.conPausa=mpCalc().racha;
    // celebración al subir de rango
    mpS().nivelVisto=0; S.mp.maxTot=0; TAB='mipandaria'; MODALS.length=0; render(); o.nivel=mpS().nivelVisto;
    // preguntas
    o.cq=['mpLiga','mpRango','mpRacha'].map(id=>{ try{ const R=CQ.find(q=>q.id===id).f({}); return !!(R&&R.corta); }catch(e){ return false; } }).every(Boolean);
    o.ctx=(CQ_CTX.mipandaria||[]).length;
    // logro de rango
    S.mp.maxTot=700; checkAch(); o.logro=!!S.achievements.mp1;
    // fin de la temporada: se pausa y pide actualizar
    __setNow(Date.UTC(2027, 1, 3, 12, 0, 0)); MP_MEMO=null; MODALS.length=0; render(); const v=document.querySelector('#view').textContent;
    o.fin=/TEMPORADA 0 · TERMINADA/.test(v)&&/Actualiza la app/.test(v); o.hasta=Object.keys(mpCalc().dias).pop();
    return JSON.stringify(o); })()`));
  comprobar('1.9.7: la pausa evita que los días sin cumplir rompan la racha', r.conPausa > r.sinPausa, JSON.stringify([r.sinPausa, r.conPausa]));
  comprobar('1.9.7: al subir de rango se celebra y se gana el logro; 3 preguntas nuevas y 6 en el contexto de Mi PandarIA', r.nivel > 0 && r.logro && r.cq && r.ctx >= 6, JSON.stringify(r));
  comprobar('1.9.7: al terminar la Temporada 0, Mi PandarIA se pausa, deja de contar y pide actualizar la app', r.fin && r.hasta === '2027-01-31', JSON.stringify([r.fin, r.hasta]));
  a.cerrar();
}

/* ---------- 1.10: lanzamiento (versión, enlaces legales en las pantallas de pago, versión de iPhone) ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); const o={}; o.ver=verTxt(); o.and=pfLegal(); window.PF_IOS=true; o.ios=pfLegal(); delete window.PF_IOS; return JSON.stringify(o); })()`));
  const mins = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); const o=[]; for (const [g,m] of [['fuerza',35],['fuerza',45],['musculo',30],['grasa',35]]) { const P=generateProgram({goal:g,days:3,minutes:m,level:3,priorities:[],equip:S.settings.equip}); o.push([g,m,Math.max(...P.map(d=>Math.round(d.items.reduce((a,x)=>a+itemMinutes(x),0))))]); } return JSON.stringify(o); })()`));
  comprobar('1.10: Confía en PandarIA no se pasa más de un 15 % de los minutos elegidos', mins.every(([, m, t]) => t <= m * 1.15), JSON.stringify(mins));
  const rg = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); window.isPremium=()=>false; S.measures=[{id:'m0',date:Date.now()-30*86400000,peso:80}]; S.settings.objetivo='salud'; save(true);
    openLayer('regreso',{paso:'hola'}); const o={pasos:rgPasos().join(',')}; o.hola=/Hola de nuevo|Welcome back/.test(document.querySelector('#layers').textContent);
    A.rgNext(); o.datos=pkP().paso; document.getElementById('rg_weight').value='78'; A.rgObj('grasa'); A.rgNext();
    o.medidas=S.measures.length; o.peso=S.measures[S.measures.length-1].peso; o.obj=S.settings.objetivo; o.goal=nut().goal; o.tras=pkP().paso;
    A.obNext(); o.tras2=pkP().paso; while(LAYERS.length && LAYERS[LAYERS.length-1].t==='regreso') A.rgNext(); o.cerrado=!LAYERS.some(l=>l.t==='regreso'); return JSON.stringify(o); })()`));
  // 1.10.1 · pulido visual (bloque 1)
  { const css=[...a.w.document.querySelectorAll('style')].map(s=>s.textContent).join('\n');
    comprobar('1.10.1: zonas táctiles ampliadas (segmentos, botones pequeños, calendario, controles de animación)', /\.seg button::before\{[^}]*top:-3px/.test(css) && /\.btn\.sm::before/.test(css) && /\.cal \.d::before/.test(css) && /\.exctl \.exb::before/.test(css) && /button\.ibtn:not\(\[data-a=edMove\]\)::after\{inset:auto;/.test(css));
    comprobar('1.10.1: modo claro con colores de texto oscurecidos (acento, verde, azul, dorado, macros)', /--act:#b34b00/.test(css) && /--goldt:#8c6400/.test(css) && /--mcG:#8d6407/.test(css) && !/(?<![-\w])color:var\(--ac\)/.test(css));
    comprobar('1.10.1: el panda se aparta al desplazar', /#pfBub\.peek\{/.test(css));
    const src=fs.readFileSync(new URL('../www/index.html', import.meta.url),'utf8');
    comprobar('1.10.1: sin texto con color de acento sin token de texto', !/(?<![-\w])color:var\(--(ac|ok|blue|gold)\)/.test(src) && !/(?<![-\w])color:#(3ecf8e|4da3ff|a77bff)/.test(src));
    comprobar('1.10.1: aviso del mes perfecto con el nombre del mes delante', src.includes('`${mn}: todas las semanas de tu plan cumplidas`'));
    const ar=JSON.parse(a.w.eval(`(()=>{ const sinNombre=[]; ['rutinas','nutricion','historial','ajustes'].forEach(tb=>{ A.tab(tb); a11yFix(); document.querySelectorAll('#view button').forEach(b=>{ const n=(b.getAttribute('aria-label')||b.textContent||'').trim(); if(!n && !b.querySelector('img[alt]:not([alt=""])')) sinNombre.push(tb+':'+(b.dataset.a||'?')); }); }); A.tab('rutinas'); return JSON.stringify(sinNombre); })()`));
    comprobar('1.10.1: todos los botones de las pestañas tienen nombre para el lector de pantalla', !ar.length, ar.join(', ')); }
  // 1.10.1 · bloque 2: teclado y sensación nativa
  { const r=JSON.parse(a.w.eval(`(()=>{ const OP=Object.getOwnPropertyDescriptor(HTMLElement.prototype,'offsetParent'); Object.defineProperty(HTMLElement.prototype,'offsetParent',{get(){ return this.parentNode; },configurable:true}); __reset(HOMBRE); save(true); openLayer('profile',{}); tecladoFix(); const sc=document.querySelector('#layers .layer:last-child'); const L=campos(sc);
      const o={hints:L.map(e=>e.getAttribute('enterkeyhint')).join(',')}; L[0].focus(); L[0].dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true})); o.salto=document.activeElement===L[1];
      L[L.length-1].focus(); L[L.length-1].dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true})); o.cierra=document.activeElement!==L[L.length-1]; closeLayer();
      openLayer('alimBuscar',{m:'almuerzo'}); tecladoFix(); const q=campos(document.querySelector('#layers .layer:last-child'))[0]; o.busca=q&&q.getAttribute('enterkeyhint'); closeLayer(); Object.defineProperty(HTMLElement.prototype,'offsetParent',OP); return JSON.stringify(o); })()`));
    comprobar('1.10.1: teclado con «Siguiente» entre campos, «Listo» al final y «Buscar» en buscadores', /^(next,)+done$/.test(r.hints) && r.salto && r.cierra && r.busca==='search', JSON.stringify(r));
    const css=[...a.w.document.querySelectorAll('style')].map(s=>s.textContent).join('\n');
    comprobar('1.10.1: sin menú del navegador al mantener pulsado y relojes con cifras fijas', /-webkit-touch-callout:none/.test(css) && /\.tick-clock,[^{]*\{font-variant-numeric:tabular-nums\}/.test(css)); }
  // 1.10.1 · bloque 3: el portugués solo se prepara si hace falta
  { const r=JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); const o={antes:PT_DATA===null&&PT_MAP===null}; A.setLang('pt'); o.pt=trS('Mis rutinas'); o.lista=Array.isArray(PT_DATA)&&PT_DATA.length>5000;
      const al=Object.values(ALIM).filter(f=>f.keyPt).length; o.alim=al>100; o.busca=Object.values(ALIM).filter(f=>f.keyPt).every(f=>f.key===f.key0+' '+f.keyPt);
      A.setLang('es'); o.es=trS('Mis rutinas'); o.buscaEs=Object.values(ALIM).some(f=>f.keyPt&&f.key!==f.key0); return JSON.stringify(o); })()`));
    comprobar('1.10.1: el portugués se prepara al elegirlo (no al abrir la app) y funciona igual, buscador de alimentos incluido', r.pt==='Minhas rotinas' && r.lista && r.alim && r.busca && r.es==='Mis rutinas' && !r.buscaEs, JSON.stringify(r)); }
  // 1.10.1 · bloque 4: tamaño del texto del sistema en iPhone y zoom con dos dedos opcional
  { const r=JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); const o={}; o.android=textoNivel(); window.PF_IOS=true; SYS_TXT=17; o.n=textoNivel(); SYS_TXT=19; o.g=textoNivel(); SYS_TXT=23; o.mg=textoNivel(); applyA11y(); o.zoomBody=document.body.style.zoom;
      A.setTexto('n'); o.manual=textoNivel(); o.zoomManual=document.body.style.zoom; delete S.settings.texto; S.settings.bigText=false; window.PF_IOS=false; SYS_TXT=null; applyA11y();
      const vp=document.querySelector('meta[name=viewport]'); o.vp0=vp.content; A.toggleSet('zoom'); o.vp1=vp.content; o.cls=document.documentElement.classList.contains('zoom-on'); A.toggleSet('zoom'); o.vp2=vp.content; return JSON.stringify(o); })()`));
    comprobar('1.10.1: en iPhone el texto sigue el tamaño del sistema salvo que elijas uno; en Android no se toca (el sistema ya lo agranda)', r.android==='n' && r.n==='n' && r.g==='g' && r.mg==='mg' && r.zoomBody==='1.25' && r.manual==='n' && r.zoomManual==='', JSON.stringify(r));
    comprobar('1.10.1: zoom con dos dedos opcional (apagado: ventana fija como siempre)', /maximum-scale=1$/.test(r.vp0) && /maximum-scale=5$/.test(r.vp1) && r.cls && r.vp2===r.vp0, JSON.stringify(r));
    const cfg=JSON.parse(fs.readFileSync(new URL('../capacitor.config.json', import.meta.url),'utf8'));
    comprobar('1.10.1: Capacitor deja hacer zoom (la app lo limita con la ventana)', cfg.zoomEnabled===true); }
  // 1.10.1 · Drive en Android: ya no pide volver a entrar cada cierto tiempo
  { const { execFileSync: ef } = await import('node:child_process'); let R=[];
    try{ R=JSON.parse(ef(process.execPath,[new URL('./drive-android.mjs', import.meta.url).pathname],{encoding:'utf8',timeout:120000})); }catch(e){ R=[]; }
    const k=n=>R.find(x=>x.nombre.startsWith(n))||{};
    comprobar('1.10.1: Drive en Android renueva el acceso sin cerrar la sesión cuando el ID de Google caduca (1 h)', k('token caducado').out==='A2' && k('token caducado').sigueDentro && k('al abrir').out==='A2', JSON.stringify(R).slice(0,300));
    comprobar('1.10.1: Drive en Android sin red no pierde la sesión; sin sesión pide entrar', /network/.test(k('sin red').out) && k('sin red').sigueDentro && k('nunca').out===null, JSON.stringify(R).slice(0,300)); }
  // 1.12 · revisión de ejercicios: todas las fichas en es/en/pt, técnicas propias válidas y traducción exacta de cada texto
  { const { execFileSync: ef } = await import('node:child_process'); let out='';
    try{ out=ef(process.execPath,[new URL('./ejercicios-revision.mjs', import.meta.url).pathname],{encoding:'utf8',timeout:300000}); }catch(e){ out=String(e.stdout||e.message); }
    comprobar('1.12: revisión de ejercicios: todas las fichas se abren en es/en/pt, técnicas propias válidas y cada texto con su traducción exacta', /✓ Todo correcto/.test(out), out.split('\n').slice(-8).join(' | ').slice(0,600)); }
  // 1.13 · nombres de rutinas traducidos enteros y todo lo que recibe el reloj, en inglés y portugués
  for (const [f, n] of [['agua-flujo-24.mjs', '2.0 (ronda 46): Agua y mascotas como flujo de uso: anotar, otra bebida, deshacer, meta cumplida, mascotas gratis, Premium y por reto, ventanitas sin apilar, es/en/pt en navegador, Android e iPhone'],
    ['diario-flujo-24.mjs', '2.0 (ronda 45): diario de comidas como flujo de uso: buscar, elegir, ración y comida, añadir, corregir, copiar el día anterior, comida guardada, quitar y deshacer, es/en/pt en navegador, Android e iPhone'],
    ['sugerencia-premium-24.mjs', '2.0: sugerencia de Premium 2 veces al día a quien no lo tiene: mejor oferta, sin interrumpir, sin internet, en 3 idiomas (Android e iPhone)'], ['revision-web-25.mjs', '2.0: Keto y Baja en carbohidratos según la ración, alimentos en crudo, ningún consejo de ayuno a quien no debe, listas rápidas con nombre, libras y onzas'], ['revision-web-24.mjs', '2.0: saltos de peso aprendidos solo con subidas reales, ejemplo de menú cerca de la meta en cualquier dieta, días, ejemplos y decimales en 3 idiomas, y fechas con año'], ['asistentes-24.mjs', '2.0: Siri en el iPhone y el Apple Watch: 10 acciones, frases en es/en/pt, lo que contesta en gratis, Premium y modo hábitos, y comida por voz sin duplicar'], ['misiones-iguales-24.mjs', '2.0: las misiones de hoy, iguales en el teléfono y el reloj, y sus puntos suman lo del anillo'], ['widgets-mascota-24.mjs', '2.0: Agua con tu mascota, receta del día y anillo de Mi PandarIA en widgets y Apple Watch (iPhone y Android, 3 idiomas)'], ['punto-partida-24.mjs', '2.0: «Tu punto de partida» sin Premium: calorías y proteína con candado, avisos de seguridad para todos y modo hábitos sin cifras, en 3 idiomas'], ['reloj-ordenes-24.mjs', '2.0: las órdenes del Apple Watch llegan y se confirman, sin duplicar ni perderse con la app cerrada, y lo que no se puede hacer vuelve con su motivo'], ['correcciones-24dic.mjs', '2.0: cambiar de plan con un ayuno en marcha, importar en 3 idiomas, buscador en Cuba y España, y volver atrás en iPhone sin el historial del navegador'], ['hiit-clase-24.mjs', '2.0: todos los formatos de HIIT y una clase con voz, enteros, en 3 idiomas'], ['estetica-20.mjs', '2.0: ventanitas (Más, Mi PandarIA, rutina, ejercicio, serie, suplementos y foto), botones con su destino, Nutrición › Hoy, Agua y Ayuno renovados y enlaces nativos, en navegador, Android e iPhone'], ['mipandaria-20.mjs', '2.0: Mi PandarIA y misiones (desbloqueo, puntos del día, retos, rango que no baja, cada registro en su día, es/en/pt), en navegador, Android e iPhone'], ['rutinas-20.mjs', '2.0: rutinas y entreno en curso (series, números raros, descanso, récords, terminar sin duplicar, descartar, superseries, borrar rutina, es/en/pt), en navegador, Android e iPhone'], ['rutinas-datos-20.mjs', '2.0: rutinas con datos desordenados (ejercicios o series nulos, ids repetidos, ejercicios que ya no existen, texto en vez de números): la lista, abrir, editar, empezar y terminar sin error ni NaN, es/en/pt, en navegador, Android e iPhone'], ['nutricion-datos-20.mjs', '2.0: Nutrición con datos desordenados (diario con comidas nulas, días que no son lista, números como texto, ids repetidos, ayuno sin hora), en navegador, Android e iPhone'], ['historial-datos-20.mjs', '2.0: Historial con datos desordenados (metas y logros rotos, entrenos sin hora, medidas que no son números) y Día a día con el cambio de hora y de madrugada, en navegador, Android e iPhone'], ['ayuno-datos-20.mjs', '2.0: Ayuno con datos desordenados (horas como texto, vacías o al revés, sensaciones y horario rotos, reloj atrasado), en navegador, Android e iPhone'], ['historial-23.mjs', '2.0: «Deshacer» al borrar un entreno, una medida o una fecha del ciclo devuelve solo lo borrado y no quita lo guardado después'], ['agua-datos-23.mjs', '2.0: Agua y mascotas con datos desordenados (agua o registro que no son un objeto, mascota o recipientes rotos, metas raras) sin errores ni NaN, es/en/pt, gratis y Premium, en navegador, Android e iPhone'], ['borrar-23.mjs', '2.0: «Deshacer» al eliminar una rutina (con sus entrenos), una rutina archivada o al limpiar entrenos y ayunos de prueba devuelve solo lo borrado y no quita lo guardado después'], ['mipandaria-memo-24.mjs', '2.0: Mi PandarIA recalcula puntos y rango al cambiar comidas o agua de un día pasado, la duración de un entreno o un ayuno editado'], ['mipandaria-datos-23.mjs', '2.0: Mi PandarIA y plan semanal con datos desordenados (mp o plan que no son objetos, plan sin días, historial de plan con huecos, pausa sin fechas, rutina con número) sin errores ni undefined, es/en/pt, en navegador, Android e iPhone'], ['entreno-curso-23.mjs', '2.0: entreno en curso con datos desordenados (sin ejercicios, series nulas, hora de inicio de texto, descanso raro) sin errores ni undefined, es/en/pt, en navegador, Android e iPhone'], ['widgets-datos-23.mjs', '2.0: widgets, avisos y reloj con datos desordenados (agua, diario, ayuno, entrenos y rutinas rotos) sin NaN ni errores, es/en/pt, iPhone con reloj y Android'], ['despensa-datos-23.mjs', '2.0: copias dañadas con Mi despensa y Recetario no rompen ni muestran «[object Object]» en Hoy, Recetas y Despensa'], ['iconos-datos-24.mjs', '2.0: icono de la app con datos desordenados (elegido, resultado o icono actual rotos) en Ajustes › Pantalla, el selector y el cambio de idioma, sin NaN ni errores, es/en/pt, en navegador, Android e iPhone'], ['ajustes-idiomas-24.mjs', '2.0: cada botón de Ajustes en inglés y portugués, sin español, «…» ni NaN en lo que abre'], ['agua-24.mjs', '2.0 (ronda 38): Agua con 60 días de datos: pantalla, Estadísticas (media, racha, calendario), ventanas de otra hora, recipientes y mascotas, ml y oz, gratis y Premium, perfil normal, corazón, riñón, embarazo y lactancia, es/en/pt, sin NaN, sin «…» y sin español en inglés ni portugués, en navegador, Android e iPhone'], ['nutricion-24.mjs', '2.0 (ronda 37): Nutrición › Hoy con los cuatro apartados abiertos y 14 días de datos: totales, balance, día por horas y tendencias, gratis, Premium y menor, es/en/pt'], ['editor-24.mjs', '2.0: editor de rutinas en es/en/pt: abrir, tocar cada botón, mover y quitar series y ejercicios, guardar con y sin nombre, buscador, sin NaN, sin «…» y sin español en inglés ni portugués, en navegador, Android e iPhone'], ['historial-dias-24.mjs', '2.0 (ronda 40): Historial › Día a día con 21 días de comida, agua, entrenos de madrugada y de noche, ayunos, peso y check-in: cada día trae solo lo suyo, sin días repetidos, sin NaN ni «…» ni español en inglés y portugués, y «Ver días anteriores» no repite, en navegador, Android e iPhone'], ['historial-24.mjs', '2.0: Historial con 3 años de datos: cada subpestaña, el detalle del entreno y «Ver todos» en es/en/pt, sin NaN, sin «…», sin español en inglés ni portugués y con totales que cuadran, en navegador, Android e iPhone'], ['b5-partir-24.mjs', '2.0 · Batería 5 (entrega 1): partir los datos en archivos y unirlos da exactamente los mismos datos (400 perfiles al azar, 12 copias viejas, 3 años de uso); un archivo dañado, cortado o que falta nunca da datos a medias'], ['b5-guardado-24.mjs', '2.0 · Batería 5 (entrega 1): el guardado en archivos no pierde nada: mudanza de 5 años con 200 fotos, guardar–cerrar–abrir 50 veces, 1.000 cortes a mitad de escritura, disco lleno y escrituras que fallan, localStorage lleno, borrado o dañado, mudanza que falla en cada paso, «Borrar todos los datos» y hora real de registro'], ['b5-entrega2-24.mjs', '2.0 · Batería 5 (entrega 2): años viejos comprimidos y comprobados, 300 cortes con años comprimidos, compresión que falla o archivo dañado, copia del día anterior (y recuperar de ella), copias de antes de actualizar (30 días), resumen por ejercicio igual a un cálculo aparte en 300 perfiles, aviso de poco espacio y «Borrar todos los datos»'], ['b5-cuaderno-24.mjs', '2.0 · Batería 5 (entrega 3): el cuaderno de PandarIA aprende cada cosa solo al llegar a su mínimo, sin peso ni comida con TCA, menores o IMC bajo; borrar, borrar todo y pausa; 3 copias que lo reparan si se daña; Qué aprendió PandarIA en gratis y Premium, es/en/pt; viaja con los datos y se borra con todo'], ['b5-fuerza-24.mjs', '2.0 · Batería 5 (entrega 4): «Tu fuerza» (gratis y Premium), avisos «Aprendí…» con sus límites, lo aprendido en los pesos de Premium (saltos, cansancio, sinceridad) y en gratis todo igual, en es/en/pt'], ['b5-iagratis-24.mjs', '2.0 · Batería 5 (entrega 4): nada de la IA de PandarIA en gratis (peso de referencia, 3×10, prueba a subir, dolor y lesiones, informe, calorías y agua congeladas, cafeína, ayuno, cuerpo, ciclo y despensa con candado), ventajas de fundador F1 a F6 y avisos de seguridad para todos, en es/en/pt'], ['b5-gratis115-24.mjs', '2.0 · Batería 5 (entrega 4): un gratis de la 1.15 con 3 años actualiza a la 2.0: congela su meta de agua y de calorías, en 29 pantallas nada de PandarIA sin candado y no se pierde ni cambia ningún dato'], ['toques-b5-24.mjs', '2.0 · Batería 5 (pruebas nocturnas): 400 toques al azar por caso con 2 años de datos en archivos (2 semillas, en Premium, gratis y fundador), por Tu fuerza, Qué aprendió PandarIA y Premium: sin errores, cuaderno sellado y disco igual que la memoria; la hora de registro llega a los archivos y se puede compartir un entreno sin nombre de rutina'], ['b5-e1-a-2.0-24.mjs', '2.0 · Batería 5 (pruebas nocturnas): de la beta de la entrega 1 a la 2.0 con 3 años y 40 fotos ya en archivos: abre sin perder ni cambiar nada, sigue guardando en esos archivos, recupera de ellos sin localStorage, y volver a la entrega 1 tampoco pierde nada'], ['b5-raros-24.mjs', '2.0 · Batería 5 (pruebas nocturnas): datos raros de la Batería 5 (cuaderno, lo congelado, avisos, fundador) en 11 formas: la app abre y sus pantallas nuevas no fallan, en Premium y en gratis'], ['b5-nativo-24.mjs', '2.0 · Batería 5 (entrega 1): en la app instalada (Android e iPhone) los archivos van a su carpeta, se comprueban y, si localStorage llega vacío o dañado, se recupera primero de ellos; sin ellos, la copia interna y la de antes de la 2.0'], ['b5-recarga-24.mjs', '2.0 · Batería 5: al recuperar los datos (de los archivos o de la copia interna), la recarga entera de la app (pagehide incluido) deja tus datos y no la app vacía, y los archivos y la copia interna siguen intactos (Android e iPhone)'], ['promo-099-24.mjs', '2.0: promo «Primer mes a 0,99» solo para quien nunca se suscribió (Android: la oferta primer-mes-099 con su precio; iPhone: el código de Apple ya escrito), una sola vez al salir de Premium, en es/en/pt'], ['fundador-borra-24.mjs', '2.0 · Batería 5: un fundador que va a borrar datos ve antes una ventana si se quedaría con menos de 70 registros (agua, comida, entreno, rutina, medida, ayuno, limpiar pruebas y borrar todo); sin aceptar no pierde nada'], ['nube-historial-24.mjs', '2.0 · Batería 5: historial en la nube de Premium contra un Drive simulado (sube los años terminados, comprobados; no pisa lo de otro teléfono; recuperar solo añade; los fallos no cambian nada; «Borrar mi copia» los borra)'], ['nube-historial-azar-24.mjs', '2.0 · Batería 5: historial en la nube al azar con dos teléfonos, importaciones, borrados y red que falla (nunca se pierde nada de Drive ni del teléfono)'], ['fundador-etiqueta-24.mjs', '2.0: la etiqueta de Mi PandarIA es «Fundador» y solo con 70 registros; ningún texto habla de jugar (es/en/pt)'], ['bilbo-pausa-24.mjs', '2.0 (ronda 52): el método Bilbo y la pirámide tras una pausa larga bajan el peso (regla «Volver tras una pausa») y nunca suben más del 10 % o un disco, en navegador, Android e iPhone'], ['ajustes-azar-25.mjs', '2.0 (ronda 65): copia y ajustes al azar: exportar, vaciar e importar devuelve todo igual (entrenos, medidas, agua, diario, ayunos, unidad, tema), en es/en/pt'], ['sorpresa-t1-24.mjs', '2.0 (Eddy, 22 dic): ni la app ni las notas de las tiendas nombran la Temporada 1 antes del 25 ene; novedades completas y traducidas en es/en/pt'],
    ['sugerencia-premium-24.mjs', '2.0: sugerencia de Premium 2 veces al día a quien no lo tiene: mejor oferta, sin interrumpir, sin internet, en 3 idiomas (Android e iPhone)'], ['b5-cierre-25.mjs', '2.0: si el sistema cierra la app justo al salir, al abrir se usa lo más nuevo entre localStorage y los archivos, y nunca se pisa nada cuando no se puede saber'], ['revision-web-25.mjs', '2.0: Keto y Baja en carbohidratos según la ración, alimentos en crudo, ningún consejo de ayuno a quien no debe, listas rápidas con nombre, libras y onzas'], ['revision-web-24.mjs', '2.0: saltos de peso aprendidos solo con subidas reales, ejemplo de menú cerca de la meta en cualquier dieta, días, ejemplos y decimales en 3 idiomas, y fechas con año'], ['asistentes-24.mjs', '2.0: Siri en el iPhone y el Apple Watch: 10 acciones, frases en es/en/pt, lo que contesta en gratis, Premium y modo hábitos, y comida por voz sin duplicar'], ['misiones-iguales-24.mjs', '2.0: las misiones de hoy, iguales en el teléfono y el reloj, y sus puntos suman lo del anillo'], ['widgets-mascota-24.mjs', '2.0: Agua con tu mascota, receta del día y anillo de Mi PandarIA en widgets y Apple Watch (iPhone y Android, 3 idiomas)'], ['punto-partida-24.mjs', '2.0: «Tu punto de partida» sin Premium: calorías y proteína con candado, avisos de seguridad para todos y modo hábitos sin cifras, en 3 idiomas'], ['reloj-ordenes-24.mjs', '2.0: las órdenes del Apple Watch llegan y se confirman, sin duplicar ni perderse con la app cerrada, y lo que no se puede hacer vuelve con su motivo'], ['correcciones-24dic.mjs', '2.0: cambiar de plan con un ayuno en marcha, importar en 3 idiomas, buscador en Cuba y España, y volver atrás en iPhone sin el historial del navegador'], ['hiit-clase-24.mjs', '2.0: todos los formatos de HIIT y una clase con voz, enteros, en 3 idiomas'], ['estetica-20.mjs', '2.0: ventanitas (Más, Mi PandarIA, rutina, ejercicio, serie, suplementos y foto), botones con su destino, Nutrición › Hoy, Agua y Ayuno renovados y enlaces nativos, en navegador, Android e iPhone'], ['mipandaria-20.mjs', '2.0: Mi PandarIA y misiones (desbloqueo, puntos del día, retos, rango que no baja, cada registro en su día, es/en/pt), en navegador, Android e iPhone'], ['rutinas-20.mjs', '2.0: rutinas y entreno en curso (series, números raros, descanso, récords, terminar sin duplicar, descartar, superseries, borrar rutina, es/en/pt), en navegador, Android e iPhone'], ['rutinas-datos-20.mjs', '2.0: rutinas con datos desordenados (ejercicios o series nulos, ids repetidos, ejercicios que ya no existen, texto en vez de números): la lista, abrir, editar, empezar y terminar sin error ni NaN, es/en/pt, en navegador, Android e iPhone'], ['nutricion-datos-20.mjs', '2.0: Nutrición con datos desordenados (diario con comidas nulas, días que no son lista, números como texto, ids repetidos, ayuno sin hora), en navegador, Android e iPhone'], ['historial-datos-20.mjs', '2.0: Historial con datos desordenados (metas y logros rotos, entrenos sin hora, medidas que no son números) y Día a día con el cambio de hora y de madrugada, en navegador, Android e iPhone'], ['ayuno-datos-20.mjs', '2.0: Ayuno con datos desordenados (horas como texto, vacías o al revés, sensaciones y horario rotos, reloj atrasado), en navegador, Android e iPhone'], ['historial-23.mjs', '2.0: «Deshacer» al borrar un entreno, una medida o una fecha del ciclo devuelve solo lo borrado y no quita lo guardado después'], ['agua-datos-23.mjs', '2.0: Agua y mascotas con datos desordenados (agua o registro que no son un objeto, mascota o recipientes rotos, metas raras) sin errores ni NaN, es/en/pt, gratis y Premium, en navegador, Android e iPhone'], ['borrar-23.mjs', '2.0: «Deshacer» al eliminar una rutina (con sus entrenos), una rutina archivada o al limpiar entrenos y ayunos de prueba devuelve solo lo borrado y no quita lo guardado después'], ['mipandaria-memo-24.mjs', '2.0: Mi PandarIA recalcula puntos y rango al cambiar comidas o agua de un día pasado, la duración de un entreno o un ayuno editado'], ['mipandaria-datos-23.mjs', '2.0: Mi PandarIA y plan semanal con datos desordenados (mp o plan que no son objetos, plan sin días, historial de plan con huecos, pausa sin fechas, rutina con número) sin errores ni undefined, es/en/pt, en navegador, Android e iPhone'], ['entreno-curso-23.mjs', '2.0: entreno en curso con datos desordenados (sin ejercicios, series nulas, hora de inicio de texto, descanso raro) sin errores ni undefined, es/en/pt, en navegador, Android e iPhone'], ['widgets-datos-23.mjs', '2.0: widgets, avisos y reloj con datos desordenados (agua, diario, ayuno, entrenos y rutinas rotos) sin NaN ni errores, es/en/pt, iPhone con reloj y Android'], ['despensa-datos-23.mjs', '2.0: copias dañadas con Mi despensa y Recetario no rompen ni muestran «[object Object]» en Hoy, Recetas y Despensa'], ['iconos-datos-24.mjs', '2.0: icono de la app con datos desordenados (elegido, resultado o icono actual rotos) en Ajustes › Pantalla, el selector y el cambio de idioma, sin NaN ni errores, es/en/pt, en navegador, Android e iPhone'], ['ajustes-idiomas-24.mjs', '2.0: cada botón de Ajustes en inglés y portugués, sin español, «…» ni NaN en lo que abre'], ['agua-24.mjs', '2.0 (ronda 38): Agua con 60 días de datos: pantalla, Estadísticas (media, racha, calendario), ventanas de otra hora, recipientes y mascotas, ml y oz, gratis y Premium, perfil normal, corazón, riñón, embarazo y lactancia, es/en/pt, sin NaN, sin «…» y sin español en inglés ni portugués, en navegador, Android e iPhone'], ['nutricion-24.mjs', '2.0 (ronda 37): Nutrición › Hoy con los cuatro apartados abiertos y 14 días de datos: totales, balance, día por horas y tendencias, gratis, Premium y menor, es/en/pt'], ['editor-24.mjs', '2.0: editor de rutinas en es/en/pt: abrir, tocar cada botón, mover y quitar series y ejercicios, guardar con y sin nombre, buscador, sin NaN, sin «…» y sin español en inglés ni portugués, en navegador, Android e iPhone'], ['historial-dias-24.mjs', '2.0 (ronda 40): Historial › Día a día con 21 días de comida, agua, entrenos de madrugada y de noche, ayunos, peso y check-in: cada día trae solo lo suyo, sin días repetidos, sin NaN ni «…» ni español en inglés y portugués, y «Ver días anteriores» no repite, en navegador, Android e iPhone'], ['historial-24.mjs', '2.0: Historial con 3 años de datos: cada subpestaña, el detalle del entreno y «Ver todos» en es/en/pt, sin NaN, sin «…», sin español en inglés ni portugués y con totales que cuadran, en navegador, Android e iPhone'], ['b5-partir-24.mjs', '2.0 · Batería 5 (entrega 1): partir los datos en archivos y unirlos da exactamente los mismos datos (400 perfiles al azar, 12 copias viejas, 3 años de uso); un archivo dañado, cortado o que falta nunca da datos a medias'], ['b5-guardado-24.mjs', '2.0 · Batería 5 (entrega 1): el guardado en archivos no pierde nada: mudanza de 5 años con 200 fotos, guardar–cerrar–abrir 50 veces, 1.000 cortes a mitad de escritura, disco lleno y escrituras que fallan, localStorage lleno, borrado o dañado, mudanza que falla en cada paso, «Borrar todos los datos» y hora real de registro'], ['b5-entrega2-24.mjs', '2.0 · Batería 5 (entrega 2): años viejos comprimidos y comprobados, 300 cortes con años comprimidos, compresión que falla o archivo dañado, copia del día anterior (y recuperar de ella), copias de antes de actualizar (30 días), resumen por ejercicio igual a un cálculo aparte en 300 perfiles, aviso de poco espacio y «Borrar todos los datos»'], ['b5-cuaderno-24.mjs', '2.0 · Batería 5 (entrega 3): el cuaderno de PandarIA aprende cada cosa solo al llegar a su mínimo, sin peso ni comida con TCA, menores o IMC bajo; borrar, borrar todo y pausa; 3 copias que lo reparan si se daña; Qué aprendió PandarIA en gratis y Premium, es/en/pt; viaja con los datos y se borra con todo'], ['b5-fuerza-24.mjs', '2.0 · Batería 5 (entrega 4): «Tu fuerza» (gratis y Premium), avisos «Aprendí…» con sus límites, lo aprendido en los pesos de Premium (saltos, cansancio, sinceridad) y en gratis todo igual, en es/en/pt'], ['b5-iagratis-24.mjs', '2.0 · Batería 5 (entrega 4): nada de la IA de PandarIA en gratis (peso de referencia, 3×10, prueba a subir, dolor y lesiones, informe, calorías y agua congeladas, cafeína, ayuno, cuerpo, ciclo y despensa con candado), ventajas de fundador F1 a F6 y avisos de seguridad para todos, en es/en/pt'], ['b5-gratis115-24.mjs', '2.0 · Batería 5 (entrega 4): un gratis de la 1.15 con 3 años actualiza a la 2.0: congela su meta de agua y de calorías, en 29 pantallas nada de PandarIA sin candado y no se pierde ni cambia ningún dato'], ['toques-b5-24.mjs', '2.0 · Batería 5 (pruebas nocturnas): 400 toques al azar por caso con 2 años de datos en archivos (2 semillas, en Premium, gratis y fundador), por Tu fuerza, Qué aprendió PandarIA y Premium: sin errores, cuaderno sellado y disco igual que la memoria; la hora de registro llega a los archivos y se puede compartir un entreno sin nombre de rutina'], ['b5-e1-a-2.0-24.mjs', '2.0 · Batería 5 (pruebas nocturnas): de la beta de la entrega 1 a la 2.0 con 3 años y 40 fotos ya en archivos: abre sin perder ni cambiar nada, sigue guardando en esos archivos, recupera de ellos sin localStorage, y volver a la entrega 1 tampoco pierde nada'], ['b5-raros-24.mjs', '2.0 · Batería 5 (pruebas nocturnas): datos raros de la Batería 5 (cuaderno, lo congelado, avisos, fundador) en 11 formas: la app abre y sus pantallas nuevas no fallan, en Premium y en gratis'], ['b5-nativo-24.mjs', '2.0 · Batería 5 (entrega 1): en la app instalada (Android e iPhone) los archivos van a su carpeta, se comprueban y, si localStorage llega vacío o dañado, se recupera primero de ellos; sin ellos, la copia interna y la de antes de la 2.0'], ['b5-recarga-24.mjs', '2.0 · Batería 5: al recuperar los datos (de los archivos o de la copia interna), la recarga entera de la app (pagehide incluido) deja tus datos y no la app vacía, y los archivos y la copia interna siguen intactos (Android e iPhone)'], ['promo-099-24.mjs', '2.0: promo «Primer mes a 0,99» solo para quien nunca se suscribió (Android: la oferta primer-mes-099 con su precio; iPhone: el código de Apple ya escrito), una sola vez al salir de Premium, en es/en/pt'], ['fundador-borra-24.mjs', '2.0 · Batería 5: un fundador que va a borrar datos ve antes una ventana si se quedaría con menos de 70 registros (agua, comida, entreno, rutina, medida, ayuno, limpiar pruebas y borrar todo); sin aceptar no pierde nada'], ['nube-historial-24.mjs', '2.0 · Batería 5: historial en la nube de Premium contra un Drive simulado (sube los años terminados, comprobados; no pisa lo de otro teléfono; recuperar solo añade; los fallos no cambian nada; «Borrar mi copia» los borra)'], ['nube-historial-azar-24.mjs', '2.0 · Batería 5: historial en la nube al azar con dos teléfonos, importaciones, borrados y red que falla (nunca se pierde nada de Drive ni del teléfono)'], ['fundador-etiqueta-24.mjs', '2.0: la etiqueta de Mi PandarIA es «Fundador» y solo con 70 registros; ningún texto habla de jugar (es/en/pt)'], ['bilbo-pausa-24.mjs', '2.0 (ronda 52): el método Bilbo y la pirámide tras una pausa larga bajan el peso (regla «Volver tras una pausa») y nunca suben más del 10 % o un disco, en navegador, Android e iPhone'], ['sorpresa-t1-24.mjs', '2.0 (Eddy, 22 dic): ni la app ni las notas de las tiendas nombran la Temporada 1 antes del 25 ene; novedades completas y traducidas en es/en/pt'],
    ['musica-24.mjs', '2.0: la música de gym y HIIT se descarga (wifi sola, datos móviles una pregunta, novedades una vez, por versión, sin quedar a medias)'], ['tono-24.mjs', '2.0: la app es seria (Eddy, 23 dic): sin emojis, confeti ni palabras de juego en es/en/pt, y nunca propone ayunar a quien no debe'], ['b5-115-a-2.0-24.mjs', '2.0 · Batería 5: de la 1.15, 1.15.1 y 1.15.2 publicadas a la 2.0, sin perder nada, y vuelta (si las ramas están)'], ['fluidez-24.mjs', '2.0: fluidez (Eddy, 22 dic): el ayuno se limpia igual que siempre en 400 casos raros y no se repasa si ya está limpio, guardar espera a las animaciones (máx. 1 s) y guarda al salir, retos al día, la pantalla de debajo solo se rehace si cambió algo, barra con indicador sin rehacerse, miniaturas como imagen, filas con clave, sin filtro en la capa de atrás y barra de descanso con escala'], ['guia-frase-24.mjs', '2.0 (pruebas de Eddy): buscar en la guía «que» o el principio de una pregunta la encuentra; con menos de 3 letras pide seguir escribiendo; preguntas nuevas en es/en/pt'], ['entrega4-eddy-24.mjs', '2.0 (Batería 4, entrega 4, checklist de Eddy): osteoporosis, sodio con presión alta, menores, receta de la calidad del día, dietas, guía, idiomas, sin Premium, alérgenos traducidos y «jejuns»'], ['consultas-perfil-24.mjs', '2.0 (ronda 44): Pregúntale a PandarIA con el perfil incompleto (sin altura, edad, sexo o peso): ninguna pregunta falla ni deja NaN, es/en/pt, Android e iPhone'], ['entrenos-detalle-24.mjs', '2.0 (ronda 43): un entreno de verdad con calentamiento, al fallo y drop set: el resumen, la lista de Entrenos y el detalle cuentan y numeran igual las series (el calentamiento no cuenta) y «descanso» sale en el idioma elegido, es/en/pt, en navegador, Android e iPhone'], ['mipandaria-calculo-24.mjs', '2.0 (ronda 42): Mi PandarIA contra un cálculo aparte (puntos por día, día cumplido, racha con comodín, rangos que no bajan y resumen de la comida con sus kcal), gratis y Premium, es/en/pt, navegador, Android e iPhone'], ['avisos-datos-24.mjs', '2.0 (ronda 41): avisos con ajustes desordenados (frecuencia de agua en 0, negativa o vacía, horarios, días y fases rotos): la programación no se cuelga ni falla, sin ids repetidos ni avisos en las horas de silencio, es/en/pt, Android e iPhone'], ['importar-ajustes-24.mjs', '2.0 (ronda 49): importar una copia (o volver a los datos de antes de actualizar) aplica al momento el idioma, el texto grande y el contraste de la copia, en navegador, Android e iPhone'], ['mipandaria-misiones-24.mjs', '2.0 (ronda 59): Mi PandarIA y misiones al azar: 100 operaciones mezcladas y las misiones de hoy (X de N, ticks, Moverte, Agua), sin NaN ni español en inglés o portugués, Android e iPhone con reloj'], ['nutricion-azar-24.mjs', '2.0 (ronda 61): Nutrición › Hoy al azar: 90 operaciones por idioma (añadir, quitar, deshacer, copiar ayer, receta propia) y «Hoy» cuadra con las entradas (kcal, «te quedan / por encima»), sin NaN ni español en en/pt, Android e iPhone con reloj'], ['rutinas-azar-24.mjs', '2.0 (ronda 60): Rutinas y entreno en curso al azar: 80 operaciones por idioma (empezar, marcar, números malos, desmarcar, terminar) y la sesión guardada cuadra (series hechas, volumen, ids), sin NaN ni español, Android e iPhone con reloj'], ['historial-azar-24.mjs', '2.0 (ronda 56): Historial al azar: 80 operaciones (añadir entreno, borrar y deshacer, medida nueva y borrada) y Resumen (entrenos, semanas seguidas, este mes) y Récords siempre iguales a un cálculo aparte, es/en/pt, navegador, Android e iPhone'], ['widgets-azar-24.mjs', '2.0 (ronda 58): widgets al azar: 100 operaciones mezcladas (agua, deshacer, comida, ayuno, entreno, pasar horas, Premium, idioma) y lo que reciben los widgets (agua, calorías, ayuno, racha, hoy toca) siempre cuadra con la app, sin NaN, es/en/pt, Android e iPhone con reloj'], ['ayuno-azar-24.mjs', '2.0 (ronda 55): Ayuno al azar: 120 operaciones mezcladas (empezar, empezar en el pasado, terminar, reanudar, añadir uno olvidado, pasar horas, plan, Premium) y el historial siempre sin cruces ni duplicados, con «cumplido» y rachas coherentes y estadísticas que cuadran, es/en/pt, navegador, Android e iPhone'], ['agua-azar-24.mjs', '2.0 (ronda 54): Agua y mascotas al azar: 300 operaciones mezcladas (anotar, otra bebida, deshacer, borrar, mascotas, Premium sí/no) y los totales de Agua, diario y capas de la mascota siempre cuadran, es/en/pt, navegador, Android e iPhone'], ['alimentos-propios-24.mjs', '2.0 (ronda 53): alimentos propios: borrar uno (con confirmación y «Deshacer») sin tocar el diario, limpia favoritos y código de barras y libera sitio en el tope de 10 de gratis, es/en/pt, en navegador, Android e iPhone'], ['medianoche-24.mjs', '2.0 (ronda 51): con la app abierta al pasar la medianoche, Agua se pone al día sola (no queda el agua de ayer), en navegador, Android e iPhone'], ['agua-celebra-24.mjs', '2.0 (ronda 48): el sonido de «meta de agua cumplida» y su aviso cuentan lo mismo: agua anotada más bebidas del diario, en navegador, Android e iPhone'], ['ayuno-reloj-24.mjs', '2.0 (ronda 47): lo que el reloj recibe del ayuno en marcha: un ayuno libre no manda meta de 16 h y con plan manda la suya, es/en/pt'], ['ayuno-flujo-24.mjs', '2.0 (ronda 39): Ayuno como flujo de uso: empezar sin reiniciar, terminar (17 h y menos de 1 h), reanudar, añadir, corregir y borrar con deshacer, cruces, 72 h y fin futuro rechazados, empezar en el pasado y estadísticas que cuadran, es/en/pt, en navegador, Android e iPhone'], ['ayuno-24.mjs', '2.0: Ayuno con un año de ayunos: etapas a 9 horas distintas, «Tus ayunos» y totales que cuadran, sin NaN, sin «…» y sin español en inglés ni portugués, en navegador, Android e iPhone'], ['ayuno-23.mjs', '2.0: sin recordatorio de ayuno si no se recomienda o con 5:2, horario fijo y «Ayer» con el cambio de hora, sin ayunos de menos de 1 h a mano y «Deshacer» al borrar'], ['nutricion-20.mjs', '2.0: Nutrición › Hoy y diario (totales y anillos que cuadran, g y %, copiar ayer, guardar comida, un día no se mezcla con otro, datos raros, es/en/pt), en navegador, Android e iPhone'], ['agua-20.mjs', '2.0: Agua y mascotas (sumar, deshacer, bebidas del diario y sus colores, retos con meses de datos, legendario sin lo importado ni lo pasado, datos raros, es/en/pt), en navegador, Android e iPhone'], ['ayuno-20.mjs', '2.0: Ayuno (empezar sin reiniciar el que está en marcha, etapas, terminar y reanudar, historial sin cruces ni duplicados, vetos de seguridad, datos rotos, no mezcla agua ni comidas, es/en/pt), en navegador, Android e iPhone'], ['historial-20.mjs', '2.0: Historial (calendario con sus días y meses, lista por meses, gráficas y récords con datos reales, medidas fuera de orden, logros y retos que cuentan lo suyo, sin mezclar agua, comidas ni ayunos, es/en/pt), en navegador, Android e iPhone'], ['ajustes-20.mjs', '2.0: Ajustes y copias (exportar e importar sin perder nada, textos inválidos, la cuenta de Drive no viaja en el archivo, borrar todo, cada botón de cada grupo, idioma, CSV seguro, es/en/pt), en navegador, Android e iPhone'], ['nativo-20.mjs', '2.0: widgets (agua, calorías y ayuno que cuadran con la app, es/en/pt) y avisos programados (agua, ayuno, racha, informe) sin NaN, sin ids repetidos y en el idioma elegido, en iPhone y Android'], ['navegacion-20.mjs', '2.0: barra nueva (Mi PandarIA, Rutinas, Nutrición, Agua, Ayuno y Más), Nutrición renovada y objetivo en Ajustes, en navegador, Android e iPhone, con toques compulsivos'], ['perfil-fuerza.mjs', '1.15: el peso de un ejercicio nuevo sale de tu perfil de fuerza (un mal día o un error al escribir no lo cambian)'], ['actualizar-114.mjs', '1.15: actualizar desde la 1.14 y la 1.14.1 deja todos los datos iguales y retoma el entreno y el ayuno en marcha'], ['rendimiento.mjs', '1.15: rendimiento con un usuario de 3 años: guardar, leer datos, estimar pesos y abrir pestañas dentro de los límites'], ['auditoria/alergenos.mjs', '1.15: cada alimento cuyo nombre o sinónimos dicen un alérgeno lo tiene marcado'], ['nombres-rutinas.mjs', '1.13: nombres de rutinas y sesiones traducidos enteros en inglés y portugués'], ['reloj-idiomas.mjs', '1.13: lo que recibe el Apple Watch llega en inglés o portugués (rutinas, agua, Mi PandarIA, entreno en vivo, avisos)'], ['hc-revision.mjs', '1.11.1: revisión de Health Connect (aviso antes del permiso, «Ahora no», panel)'], ['reloj-fases.mjs', '1.13: intervalos y clases guiadas en el Apple Watch (fases, pausa, saltar, +1 ronda, guardar/descartar), complicaciones con nombre en Ajustes y el historial de cambios propio de Android'], ['numeros-region.mjs', '1.13: números con coma o punto según la región del teléfono en todos los campos (Cuerpo, entreno, perfil, comidas) y en el reloj'], ['correcciones-113.mjs', '1.13: agua de Mi PandarIA con bebidas del diario, bebidas escaneadas o propias, Liga sin semanas a medias, ideas de proteína y horizontal'], ['correcciones-1132.mjs', '1.13.2: nota fija con el entreno terminado, ayuno reanudado sin duplicarse, 130 g de carbohidratos con pocas calorías y puntos de Mi PandarIA que no cambian con el tiempo'], ['unidad-ejercicio.mjs', '1.13.2: cada ejercicio puede ir en kg o en lb, con la conversión exacta y los saltos de esa unidad'], ['toques-azar.mjs', '1.13.2: toques al azar (recién instalada y en uso) sin errores; un toque en la pantalla de debajo mientras entra otra no hace nada'], ['widgets-114.mjs', '1.14: widgets gratis y Premium (iPhone y Android), toques del widget aplicados una vez y entreno en vivo en iPhone'], ['acciones-nativas.mjs', '1.14: cada widget, actividad en vivo, notificación, enlace y orden del Apple Watch en 12 estados de la app (iPhone con reloj y Android)'], ['correcciones-114.mjs', '1.14: el modo viaje nunca sustituye la rutina de gimnasio y los números con formato dan el mismo texto']]){
    const { execFileSync: ef } = await import('node:child_process'); let out='';
    try{ out=ef(process.execPath,[new URL('./' + f, import.meta.url).pathname],{encoding:'utf8',timeout:(f==='navegacion-20.mjs'||f==='estetica-20.mjs'||f==='mipandaria-20.mjs'||f==='mipandaria-memo-24.mjs'||f==='mipandaria-calculo-24.mjs'||f==='rutinas-20.mjs'||f==='rutinas-datos-20.mjs'||f==='nutricion-datos-20.mjs'||f==='ayuno-datos-20.mjs'||f==='historial-datos-20.mjs'||f==='nutricion-20.mjs'||f==='agua-20.mjs'||f==='ayuno-20.mjs'||f==='ayuno-23.mjs'||f==='historial-23.mjs'||f==='historial-dias-24.mjs'||f==='historial-20.mjs'||f==='ajustes-20.mjs'||f==='nativo-20.mjs'||f==='b5-guardado-24.mjs'||f==='b5-nativo-24.mjs'||f==='b5-entrega2-24.mjs'||f==='b5-cuaderno-24.mjs'||f==='b5-fuerza-24.mjs'||f==='b5-iagratis-24.mjs'||f==='b5-gratis115-24.mjs'||f==='toques-b5-24.mjs'||f==='b5-e1-a-2.0-24.mjs'||f==='b5-115-a-2.0-24.mjs'||f==='b5-raros-24.mjs')?1500000:400000,maxBuffer:64*1024*1024}); }catch(e){ out=String(e.stdout||e.message); }
    comprobar(n, /✓ Todo correcto|✓ todo correcto|Todo bien/i.test(out) && !/✗/.test(out), (()=>{ const L=out.split('\n'), mal=L.filter(l=>/^MAL |✗|FALLA|Error/.test(l)); return (mal.length?mal.slice(0,10):L.slice(-8)).join(' | ').slice(0,1500); })()); }
  // 1.13 · subidas a las tiendas: lista cerrada (nada de producción, revisión ni precios), notas de cada versión y llamadas a Play y App Store Connect (servidores falsos)
  { const { execFileSync: ef } = await import('node:child_process'); let out='';
    try{ out=ef(process.execPath,[new URL('./tiendas.mjs', import.meta.url).pathname],{encoding:'utf8',timeout:200000}); }catch(e){ out=String(e.stdout||e.message); }
    comprobar('1.13: subidas a las tiendas: la lista cerrada bloquea producción, enviar a revisión, precios y testers; Play sube a interna y cerrada con notas ≤500; Apple pone «Qué probar» y «Novedades»', /Tiendas: \d+ bien, 0 mal/.test(out), out.split('\n').filter(l=>/✗|ERROR/.test(l)).join(' | ').slice(0,600));
    const h=fs.readFileSync(new URL('../www/index.html', import.meta.url),'utf8');
    const v=(h.match(/const APP_VERSION='([^']+)'/)||[])[1], pa=(h.match(/const APP_PARCHE='([^']*)'/)||[])[1]||'';
    const vNotas=fs.readFileSync(new URL('../notas-tienda/version.txt', import.meta.url),'utf8').trim();
    comprobar('1.13: las notas de las tiendas (notas-tienda/) son de la versión actual de la app', vNotas===(pa?v+'.'+pa:v), `notas ${vNotas} · app ${pa?v+'.'+pa:v}`); }
  // 1.13 · la política de privacidad de la app y la de la web son idénticas en los 3 idiomas (el revisor de Google las compara; causa probable del rechazo del 2 dic)
  { const L=f=>fs.readFileSync(new URL('../'+f, import.meta.url),'utf8').replace(/\s+/g,' ').trim();
    const pares=[['www/privacypolicy.html','docs/privacidad.html'],['www/privacypolicy-en.html','docs/privacidad-en.html'],['www/privacypolicy-pt.html','docs/privacidad-pt.html']];
    const mal=pares.filter(([a,b])=>{ try{ return L(a)!==L(b); }catch(e){ return true; } }).map(p=>p.join(' ≠ '));
    comprobar('1.13: política de privacidad idéntica en la app y en la web (es, en y pt)', !mal.length, mal.join(' | ')); }
  // 1.12 · recorrido de idiomas: todas las pestañas y pantallas en es/en/pt sin errores ni textos en español en inglés o portugués
  { const { execFileSync: ef } = await import('node:child_process'); let out='';
    try{ out=ef(process.execPath,[new URL('./idiomas-recorrido.mjs', import.meta.url).pathname],{encoding:'utf8',timeout:400000}); }catch(e){ out=String(e.stdout||e.message); }
    comprobar('1.12: recorrido de idiomas: pestañas y pantallas sin errores y sin español en inglés ni portugués', /✓ Todo correcto/.test(out), out.split('\n').slice(0,10).join(' | ').slice(0,700)); }
  // 1.12 · ESPEN 2022: desde los 65 y sin obesidad, bajar de peso se permite con aviso y propuesta de mantenimiento
  { const { execFileSync: ef } = await import('node:child_process'); let out='';
    try{ out=ef(process.execPath,[new URL('./mayores-deficit.mjs', import.meta.url).pathname],{encoding:'utf8',timeout:200000}); }catch(e){ out=String(e.stdout||e.message); }
    comprobar('1.12: mayores de 65 sin obesidad: aviso ESPEN al elegir bajar de peso, se respeta la decisión y Nutrición propone mantenimiento (es/en/pt)', /✓ Todo correcto/.test(out), out.split('\n').filter(l=>/^MAL/.test(l)).join(' | ').slice(0,600)); }
  // 1.12 · sueño: en iPhone se suman todas las fases dormidas (antes se perdían las de 30 min o menos) y se unen las fuentes
  { const { execFileSync: ef } = await import('node:child_process'); let out='';
    try{ out=ef(process.execPath,[new URL('./sueno.mjs', import.meta.url).pathname],{encoding:'utf8',timeout:60000}); }catch(e){ out=String(e.stdout||e.message); }
    comprobar('1.12: sueño de Salud y Health Connect: todas las fases dormidas, sin «despierto» ni «en cama», sin duplicar fuentes ni confundir siestas', /✓ Todo correcto/.test(out), out.split('\n').filter(l=>/^MAL/.test(l)).join(' | ').slice(0,600)); }
  // 1.12 · buscar en la guía: altura fija al escribir y, al borrar, solo cambia la lista (en iPhone el teclado no se cierra)
  { const { execFileSync: ef } = await import('node:child_process'); let out='';
    try{ out=ef(process.execPath,[new URL('./guia-busqueda.mjs', import.meta.url).pathname],{encoding:'utf8',timeout:120000}); }catch(e){ out=String(e.stdout||e.message); }
    comprobar('1.12: buscar en la guía: el cuadro no sube y baja con cada letra y al borrar no se rehace (es/en/pt)', /✓ Todo correcto/.test(out), out.split('\n').filter(l=>/^MAL/.test(l)).join(' | ').slice(0,600)); }
  // 2.0 (Batería 4) · Mi despensa igual que la referencia en Python y recetario seguro con perfiles simulados
  { const { execFileSync: ef } = await import('node:child_process'); let out='';
    try{ out=ef(process.execPath,[new URL('./despensa-paridad.mjs', import.meta.url).pathname],{encoding:'utf8',timeout:400000}); }catch(e){ out=String(e.stdout||e.message); }
    comprobar('Batería 4: Mi despensa da lo mismo que la referencia en Python (13 casos: recetas, orden, sustitutos, avisos, sugerencias, receta gratis y ración)', /✓ Mi despensa igual/.test(out), out.split('\n').filter(l=>/^ {2}- |^✗/.test(l)).join(' | ').slice(0,600));
    out='';
    try{ out=ef(process.execPath,[new URL('./recetario-20.mjs', import.meta.url).pathname],{encoding:'utf8',timeout:600000}); }catch(e){ out=String(e.stdout||e.message); }
    comprobar('Batería 4: recetario y despensa seguros con perfiles simulados, TCA sin calorías, receta gratis fija, buscador, datos de antes intactos y sin internet', /✓ Todo correcto/.test(out), out.split('\n').filter(l=>/^MAL/.test(l)).join(' | ').slice(0,600)); }
  // 1.12 · entrenos de Salud en iPhone: entran en Mi historial sin duplicar, sin lo de PandarIA, ni lo corto, ni lo que no terminó
  { const { execFileSync: ef } = await import('node:child_process'); let out='';
    try{ out=ef(process.execPath,[new URL('./salud-entrenos.mjs', import.meta.url).pathname],{encoding:'utf8',timeout:200000}); }catch(e){ out=String(e.stdout||e.message); }
    comprobar('1.12: entrenos de Salud (iPhone): primera vez con los últimos 30 días, sin duplicados, sin PandarIA ni lo corto, lo manual sin puntos, borrados que no vuelven, Android sin pedir el permiso', /✓ Todo correcto/.test(out), out.split('\n').filter(l=>/^MAL/.test(l)).join(' | ').slice(0,600)); }
  // 1.12 · simulación de 80 usuarios: archivar una rutina que ya se eliminó (dos avisos abiertos) no rompe
  { const { execFileSync: ef } = await import('node:child_process'); let out='';
    try{ out=ef(process.execPath,[new URL('./rutina-archivar.mjs', import.meta.url).pathname],{encoding:'utf8',timeout:120000}); }catch(e){ out=String(e.stdout||e.message); }
    comprobar('1.12: archivar una rutina ya eliminada (dos avisos abiertos) no da error', /✓ Todo correcto/.test(out), out.split('\n').filter(l=>/^MAL/.test(l)).join(' | ').slice(0,600)); }
  // 1.12 · mantener el dedo sobre un texto no lo selecciona en la app; los campos y los códigos para copiar sí
  { const h=fs.readFileSync(new URL('../www/index.html', import.meta.url),'utf8');
    comprobar('1.12: en la app, mantener el dedo sobre un texto no lo selecciona (salvo campos de texto y códigos para copiar)', /html\.native-ios body,html\.native-android body\{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none\}/.test(h) && /html\.native-ios :is\(input,textarea,\[contenteditable=true\]\)[^{]*\{-webkit-user-select:text;user-select:text/.test(h) && /\.codebox\{[^}]*user-select:all/.test(h)); }
  // Rama ios-liquid-glass · barra de pestañas y avisos nativos con Liquid Glass (iOS 26+), sin cambios en iOS antiguo ni Android
  { const { execFileSync: ef } = await import('node:child_process'); let out='';
    try{ out=ef(process.execPath,[new URL('./liquid-glass.mjs', import.meta.url).pathname],{encoding:'utf8',timeout:300000}); }catch(e){ out=String(e.stdout||e.message); }
    comprobar('Liquid Glass (iOS 26): barra nativa que aparece y se oculta cuando toca, pestañas que hacen lo mismo, avisos y menús nativos traducidos, iOS antiguo y Android sin cambios', /✓ Todo correcto/.test(out), out.split('\n').filter(l=>/^MAL/.test(l)).join(' | ').slice(0,600)); }
  // 1.13 · valoración en la tienda en buen momento (récord o racha redonda, con uso suficiente, sin dolor, como mucho cada 120 días)
  { const { execFileSync: ef } = await import('node:child_process'); let out='';
    try{ out=ef(process.execPath,[new URL('./valoracion.mjs', import.meta.url).pathname],{encoding:'utf8',timeout:200000}); }catch(e){ out=String(e.stdout||e.message); }
    comprobar('1.13: pedir la valoración solo en buen momento (sin dolor ni entreno muy duro, cada 60 días y 3 al año) y botón en Ajustes', /✓ Todo correcto/.test(out), out.split('\n').filter(l=>/^MAL/.test(l)).join(' | ').slice(0,500)); }
  // 1.13 · Apple Watch, lado del iPhone: datos que recibe el reloj, órdenes del reloj por las funciones de la app, gratis / Premium, Ajustes
  { const { execFileSync: ef } = await import('node:child_process'); let out='';
    try{ out=ef(process.execPath,[new URL('./reloj-iphone.mjs', import.meta.url).pathname],{encoding:'utf8',timeout:300000}); }catch(e){ out=String(e.stdout||e.message); }
    comprobar('1.13: Apple Watch desde el iPhone: rutinas y resumen al reloj, entreno en vivo, serie/deshacer/descanso desde el reloj, empezar desde el reloj (gratis solo con la app abierta), Ajustes › Salud › Apple Watch, en/pt, Android sin cambios', /✓ Todo correcto/.test(out), out.split('\n').filter(l=>/^MAL/.test(l)).join(' | ').slice(0,600)); }
  // 1.13 · «atrás» (flecha, gesto o botón del sistema) cierra solo la pantalla o ventana de arriba, nunca de más
  { const { execFileSync: ef } = await import('node:child_process'); let out='';
    try{ out=ef(process.execPath,[new URL('./navegacion.mjs', import.meta.url).pathname],{encoding:'utf8',timeout:200000}); }catch(e){ out=String(e.stdout||e.message); }
    comprobar('1.13: volver atrás cierra solo la pantalla de arriba (aunque el aviso del sistema llegue tarde o repetido) y no te manda a Rutinas', /✓ Todo correcto/.test(out), out.split('\n').filter(l=>/^MAL/.test(l)).join(' | ').slice(0,300)); }
  // 1.13 · deslizar desde el borde (iPhone) cierra una sola pantalla
  { const { execFileSync: ef } = await import('node:child_process'); let out='';
    try{ out=ef(process.execPath,[new URL('./gesto-atras.mjs', import.meta.url).pathname],{encoding:'utf8',timeout:200000}); }catch(e){ out=String(e.stdout||e.message); }
    comprobar('1.13: deslizar desde el borde izquierdo cierra una sola pantalla y nunca te manda a Rutinas', /✓ Todo correcto/.test(out), out.split('\n').filter(l=>/^MAL/.test(l)).join(' | ').slice(0,300)); }
  // 1.13 · nombres de rutinas (por grupo, del plan, Mi PandarIA) traducidos enteros
  { const { execFileSync: ef } = await import('node:child_process'); let out='';
    try{ out=ef(process.execPath,[new URL('./nombres-rutinas.mjs', import.meta.url).pathname],{encoding:'utf8',timeout:200000}); }catch(e){ out=String(e.stdout||e.message); }
    comprobar('1.13: nombres de rutinas y sesiones traducidos enteros en inglés y portugués (nada de «Mobility y flexibilidad»)', /✓ Todo correcto/.test(out), out.split('\n').filter(l=>/^MAL/.test(l)).join(' | ').slice(0,300)); }
  // 1.11 · música de PandarIA
  // 2.0: en la app solo va la de yoga; la de gym y HIIT se descarga (tests/musica-24.mjs). La prueba de origen (ID de Suno) está en contenido/musica
  { const L=JSON.parse(fs.readFileSync(new URL('../contenido/musica/t0-lista.json', import.meta.url),'utf8')).canciones;
    const enApp=L.filter(x=>x.g==='yoga'), faltan=enApp.filter(x=>!fs.existsSync(new URL('../www/'+x.f, import.meta.url))).map(x=>x.f), sobran=L.filter(x=>x.g!=='yoga'&&fs.existsSync(new URL('../www/'+x.f, import.meta.url))).map(x=>x.f);
    const pesoMB=enApp.reduce((s,x)=>s+fs.statSync(new URL('../www/'+x.f, import.meta.url)).size,0)/1048576;
    comprobar('2.0: la app lleva las 5 canciones de yoga (menos de 15 MB) y ninguna de gym ni HIIT; las 18 tienen su ID de Suno', L.length===18 && enApp.length===5 && !faltan.length && !sobran.length && pesoMB<15 && L.every(x=>/^[0-9a-f-]{36}$/.test(x.suno||'')) && !L.some(x=>/chaos/i.test(x.t)), `${L.length} canciones · ${pesoMB.toFixed(1)} MB · faltan: ${faltan.join(', ')} · sobran: ${sobran.join(', ')}`);
    const r=JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); const o={}; HTMLMediaElement.prototype.play=function(){ this.__p=true; this.dispatchEvent(new Event('play')); return Promise.resolve(); }; HTMLMediaElement.prototype.pause=function(){ if (this.__p) this.dispatchEvent(new Event('pause')); this.__p=false; };
      o.cat=MUSICA.canciones.length; o.grupos=['gym','hiit','yoga'].map(g=>musLista(g).length).join('/');
      const ids=['yoga_saludo','yoga_perro','yoga_nino','yoga_cobra']; const ry={id:'ry',name:'Flujo suave',items:ids.map((e,i)=>({uid:'u'+i,exId:e,sets:[]}))};
      o.yoga=musEstiloRutina(ry); const RG={id:'rg',name:'Pierna',items:[{uid:'g1',exId:'sentadilla',sets:[{t:'n',reps:8,kg:60}]},{uid:'g2',exId:'press_banca',sets:[{t:'n',reps:8,kg:50}]}]}; o.hiit=musEstiloRutina({name:'Tabata exprés',items:RG.items}); o.gym=musEstiloRutina(RG);
      musCfg(); o.def=JSON.stringify(S.settings.musica); o.pregunta=musPregunta(RG); o.preguntaYoga=musPregunta(ry);
      return JSON.stringify(o); })()`));
    comprobar('1.11: catálogo (9 gym, 4 HIIT, 5 yoga) y estilo de cada rutina (posturas → yoga, tabata → HIIT, pesas → gym)', r.cat===18 && r.grupos==='9/4/5' && r.yoga==='yoga' && r.hiit==='hiit' && r.gym==='gym', JSON.stringify(r));
    comprobar('1.11: por defecto automática; solo las rutinas de gym preguntan', r.def==='{"modo":"auto","gym":null,"mas18":false}' && r.pregunta===true && r.preguntaYoga===false, JSON.stringify(r));
    const r2=JSON.parse(await a.w.eval(`(async()=>{ const o={}; const pfm0=window.PFMusica; window.PFMusica={src:id=>'https://localhost/_f_/'+id+'.m4a',borrar:async()=>{},red:async()=>'wifi',lista:async()=>[]}; MUSICA.canciones.forEach(x=>{ if (!x.f) MUSD.tengo.add(x.id); }); MUS.g='yoga'; musPlay('yoga'); o.suena=MUS.a.__p===true && MUS.a.src.includes('musica/t0/yoga/');
      musDuck(true); o.baja=MUS.a.volume; musDuck(false); o.sube=MUS.a.volume; const a1=MUS.act; musSiguiente(); o.sig=MUS.act!==a1 && musCancion(MUS.act).g==='yoga';
      musParar(); o.parada=!MUS.on && !MUS.act; A.musModo('nunca'); o.nunca=musCfg().modo; A.musModo('auto'); A.musGym('si'); o.gymSi=musCfg().gym===true; o.sinPregunta=!musPregunta({id:'rg',name:'Pierna',items:[{exId:'sentadilla',sets:[]}]}); A.musGym('preg');
      musParar(); MUS.g='gym'; musPlay('gym'); const L=MUS.lista.slice(), vistos=[MUS.act]; for (let i=0;i<L.length;i++){ MUS.a.dispatchEvent(new Event('ended')); vistos.push(MUS.act); }
      o.listaCompleta=L.length===musLista('gym').length && new Set(L).size===L.length && vistos.slice(0,L.length).join()===L.join() && vistos[L.length]===L[0];
      const ordenes=new Set(); for (let k=0;k<6;k++){ musParar(); musPlay('gym'); ordenes.add(MUS.lista.join()); } o.alAzar=ordenes.size>1; musParar();
      const w0=window.PF_WEB; window.PF_WEB=true; o.web=!musDisponible(); window.PF_WEB=w0; MUSD.tengo.clear(); window.PFMusica=pfm0; return JSON.stringify(o); })()`));
    comprobar('1.11: reproduce, baja con la voz del entrenador, pasa a la siguiente del mismo estilo y se apaga al terminar', r2.suena && r2.baja===0.3 && r2.sube===1 && r2.sig && r2.parada, JSON.stringify(r2));
    comprobar('1.11: la lista se baraja al empezar, se recorre entera en orden y tras la última vuelve a la primera', r2.listaCompleta && r2.alAzar, JSON.stringify(r2));
    comprobar('1.11: ajustes de música (nunca, gym con música recordado) y sin música en la versión web', r2.nunca==='nunca' && r2.gymSi && r2.sinPregunta && r2.web, JSON.stringify(r2));
    const ax=fs.readFileSync(new URL('../scripts/android-extra.mjs', import.meta.url),'utf8'), ix=fs.readFileSync(new URL('../scripts/ios-extra.mjs', import.meta.url),'utf8'), nj=fs.readFileSync(new URL('../www/native.js', import.meta.url),'utf8');
    comprobar('1.11: nativo listo (Android sabe si suena otra música; iPhone: música con pantalla bloqueada y PandaAudio; la voz baja la música)', ax.includes('isMusicActive') && ix.includes('<string>audio</string>') && ix.includes('PandaAudioPlugin') && ix.includes('customModuleProvider="target"') && /musDuck\(true\)/.test(nj) && /musDuck\(false\)/.test(nj)); }
  // 1.11 · tipo de rutina y clase guiada
  { const r=JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); const o={}; const mk=(ids,extra)=>Object.assign({id:uid(),name:'X',items:ids.map((e,i)=>({uid:'u'+i,exId:e,rest:10,sets:[{t:'n',time:30},{t:'n',time:30}]}))},extra||{});
      o.yoga=tipoRutina(mk(['yoga_saludo','yoga_perro','yoga_nino'])); o.pil=tipoRutina(mk(['pil_hundred','pil_roll_up','pil_puente'])); o.mov=tipoRutina(mk(['est_isquios','gato_vaca','rot_toracica']));
      o.yogaCircuito=tipoRutina(mk(['yoga_saludo','yoga_perro'],{name:'Yoga en circuito'})); const RG={id:'rg',name:'Pierna',items:[{uid:'g1',exId:'sentadilla',sets:[{t:'n',reps:8,kg:60}]},{uid:'g2',exId:'press_banca',sets:[{t:'n',reps:8,kg:50}]}]}; o.manual=tipoRutina(mk(['sentadilla'],{tipo:'pilates'})); o.fuerza=tipoRutina(RG);
      o.musica=[musEstiloRutina(mk(['pil_hundred'])),musEstiloRutina(RG)].join('/');
      const c=mk(['yoga_saludo','yoga_perro','yoga_nino']); c.items.forEach(it=>it.superset='g1'); c.items[2].sets[1].rest=0;
      S.active={routineId:c.id,name:'C',start:Date.now(),items:c.items.map(it=>activeItemFrom(it,c)),rest:null,rec:{},intensity:6};
      o.orden=guiPasos(S.active).map(p=>p.ex.replace('yoga_','')+p.vuelta).join(',');
      const v=[]; const sp=speak; speak=t=>v.push(t); GUI=guiNuevo(); guiIr('pose',30); guiAvanzar(true); guiAvanzar(); guiAvanzar(true); guiAvanzar(); guiAvanzar(true); guiAvanzar(); guiAvanzar(true); speak=sp;
      o.descSaludo=v.filter(x=>x.includes(guiDesc('yoga_saludo'))).length; o.nombreSaludo=v.filter(x=>x.startsWith(getEx('yoga_saludo').n)).length; o.hechas=S.active.items.reduce((n,it)=>n+it.sets.filter(s=>s.done).length,0);
      GUI=null; S.active=null; save(true);
      const ry={id:'ryy',name:'Yoga',pandaria:true,items:[{uid:'y1',exId:'yoga_perro',rest:10,sets:[{t:'n',time:60}]}]}; S.routines.push(ry);
      const ses=d=>({id:uid(),routineId:'ryy',routineName:'Yoga',start:Date.now()-d*864e5,end:Date.now()-d*864e5+1800e3,intensity:6,items:[{exId:'yoga_perro',uid:'y1',sets:[{t:'n',time:20,done:true}]}],prs:[]});
      S.sessions.push(ses(2)); o.sugCorta=suggestSet(ry,ry.items[0],0).time; S.sessions.length=0; S.sessions.push(ses(30)); o.sugPausa=suggestSet(ry,ry.items[0],0).time; S.sessions.length=0;
      S.sessions.push(Object.assign(ses(2),{items:[{exId:'yoga_perro',uid:'y1',sets:[{t:'n',time:90,done:true}]}]})); o.sugLarga=suggestSet(ry,ry.items[0],0).time; S.sessions.length=0;
      S.active={routineId:ry.id,name:'Yoga',start:Date.now(),items:ry.items.map(it=>activeItemFrom(it,ry)),rest:null,rec:{},intensity:6}; GUI=guiNuevo(); guiIr('pose',60); GUI.t0=Date.now()-10000; guiAvanzar(false); o.saltoCorto=S.active.items[0].sets[0].done; GUI=null; S.active=null; save(true);
      o.voz=Object.keys(GUI_VOZ).filter(id=>!getEx(id)).join(','); o.cubre=['yoga','estiramiento','movilidad','pilates'].every(pt=>Object.values(EX).filter(e=>e.pat===pt).every(e=>GUI_VOZ[e.id]));
      return JSON.stringify(o); })()`));
    comprobar('1.11: tipo de rutina (yoga, pilates, movilidad, manual, fuerza) y música según el tipo', r.yoga==='yoga' && r.pil==='pilates' && r.mov==='movilidad' && r.yogaCircuito==='yoga' && r.manual==='pilates' && r.fuerza==='fuerza' && r.musica==='yoga/gym', JSON.stringify(r));
    comprobar('1.11: clase guiada por vueltas en circuito; la voz explica cada postura solo la primera vez', r.orden==='saludo1,perro1,nino1,saludo2,perro2,nino2' && r.descSaludo===1 && r.nombreSaludo===2 && r.hechas>=4, JSON.stringify(r));
    comprobar('1.11: en posturas el tiempo de la rutina no baja por una vuelta corta ni se acumula tras pausas; saltar antes de la mitad no cuenta', r.sugCorta===60 && r.sugPausa===51 && r.sugLarga===90 && r.saltoCorto===false, JSON.stringify(r));
    comprobar('1.11: todas las posturas de yoga, pilates, estiramientos y movilidad tienen su explicación hablada', r.cubre && !r.voz, JSON.stringify(r)); }
  comprobar('1.10: bienvenida de regreso tras recuperar la copia (datos, Premium si no lo tiene, permisos)', rg.hola && rg.datos==='datos' && rg.medidas===2 && Math.abs(rg.peso-78)<0.01 && rg.obj==='grasa' && rg.goal==='bajar' && rg.tras==='premium' && rg.tras2!=='premium' && rg.cerrado && /premium/.test(rg.pasos), JSON.stringify(rg));
  comprobar('1.10: la versión es 2.0 y las pantallas de pago enlazan la privacidad (y en iPhone los términos de uso de Apple)', r.ver === '2.0' && /privacidad\.html/.test(r.and) && !/stdeula/.test(r.and) && /stdeula/.test(r.ios), JSON.stringify(r).slice(0, 300));
  a.cerrar();
  // versión de iPhone: sin Google Play en la bienvenida, botón de Drive con su nombre y esquema de Google en Info.plist
  const { execFileSync } = await import('node:child_process'); const os = await import('node:os'); const path = await import('node:path'); const fs2 = await import('node:fs');
  const raiz = new URL('../', import.meta.url).pathname, d = fs2.mkdtempSync(path.join(os.tmpdir(), 'pf-t-'));
  fs2.cpSync(path.join(raiz, 'www'), path.join(d, 'www'), { recursive: true });
  execFileSync(process.execPath, [path.join(raiz, 'scripts', 'version-play.mjs'), path.join(d, 'www', 'index.html')], { stdio: 'pipe' });
  execFileSync(process.execPath, [path.join(raiz, 'scripts', 'version-ios.mjs')], { cwd: d, stdio: 'pipe' });
  const h = fs2.readFileSync(path.join(d, 'www', 'index.html'), 'utf8');
  { const pr = fs2.readFileSync(path.join(raiz, 'www/premium.js'), 'utf8');
    comprobar('1.10: en iPhone Premium solo con Apple: sin códigos propios, con «Canjear código de Apple»', /const licOk = \(\) => !IOS && /.test(pr) && /if \(IOS \|\| !l \|\| !l\.code\) return;/.test(pr) && /A\.pfActivate = async \(\) => \{\n    if \(IOS\) return;/.test(pr) && pr.includes('presentOfferCodeRedeemSheet') && pr.includes('data-a="pfRedeem"') && !pr.includes('Mientras tanto puedes pedir Premium con tu código'), ''); }
  comprobar('1.10: en iPhone las temporadas de Mi PandarIA no se marcan como beta', h.includes("b:'2027-01-31',beta:false}") && !h.includes("Función en desarrollo (experimental)','Feature") && !h.includes("tx('Opinar sobre la beta'"), '');
  comprobar('1.10: en iPhone la bienvenida no habla de Google Play y Google se presenta como copia en Drive', !/Cancela cuando quieras en Google Play|Cancel anytime in Google Play/.test(h) && h.includes("tx('Copia en Google Drive'") && !h.includes("tx('Continuar con Google'"), '');
  fs2.mkdirSync(path.join(d, 'ios/App/App'), { recursive: true }); fs2.mkdirSync(path.join(d, 'ios/App/App.xcodeproj'), { recursive: true });
  fs2.writeFileSync(path.join(d, 'ios/App/App/Info.plist'), '<plist><dict>\n</dict></plist>'); fs2.writeFileSync(path.join(d, 'ios/App/Podfile'), "platform :ios, '14.0'");
  fs2.writeFileSync(path.join(d, 'ios/App/App.xcodeproj/project.pbxproj'), 'ASSETCATALOG_COMPILER_APPICON_NAME = AppIcon;\nINFOPLIST_FILE = App/Info.plist;');
  fs2.mkdirSync(path.join(d, 'ios/App/App/Assets.xcassets'), { recursive: true }); fs2.cpSync(path.join(raiz, 'assets/iconos-app'), path.join(d, 'assets/iconos-app'), { recursive: true });
  const nat = fs2.readFileSync(path.join(d, 'www/native.js'), 'utf8'); fs2.writeFileSync(path.join(d, 'www/native.js'), nat.replace(/GOOGLE_IOS_ID = '[^']*'/, "GOOGLE_IOS_ID = '12345-abc.apps.googleusercontent.com'"));
  execFileSync(process.execPath, [path.join(raiz, 'scripts', 'ios-extra.mjs')], { cwd: d, stdio: 'pipe' });
  const pl = fs2.readFileSync(path.join(d, 'ios/App/App/Info.plist'), 'utf8');
  comprobar('1.13: los textos de los permisos de iOS también en inglés y portugués', ['en', 'pt-BR', 'es'].every(l => { try{ const t = fs2.readFileSync(path.join(d, `ios/App/App/${l}.lproj/InfoPlist.strings`), 'utf8'); return /"NSHealthShareUsageDescription" = "/.test(t) && /"NSCameraUsageDescription" = "/.test(t) && /"NSPhotoLibraryAddUsageDescription" = "/.test(t); }catch(e){ return false; } }) && /Health/.test(fs2.readFileSync(path.join(d, 'ios/App/App/en.lproj/InfoPlist.strings'), 'utf8')), '');
  { const pb = fs2.readFileSync(path.join(d, 'ios/App/App.xcodeproj/project.pbxproj'), 'utf8'), cat = path.join(d, 'ios/App/App/Assets.xcassets');
    const nombres = ['fundador_en', 'fundador_es', 'fundador_pt', 'fundadorpro_en', 'fundadorpro_es', 'fundadorpro_pt', 'pro_en', 'pro_es', 'pro_pt'];
    comprobar('2.0: los 9 iconos de la app (fundador, profesional y fundador profesional en es/en/pt) van como iconos alternativos de iOS',
      pb.includes(`ASSETCATALOG_COMPILER_ALTERNATE_APP_ICON_NAMES = "${nombres.join(' ')}";`) && nombres.every(n => fs2.existsSync(path.join(cat, `${n}.appiconset/${n}.png`)) && fs2.existsSync(path.join(cat, `${n}.appiconset/Contents.json`))), ''); }
  comprobar('1.10: la app de iOS es solo para iPhone (TARGETED_DEVICE_FAMILY = 1)', /TARGETED_DEVICE_FAMILY = 1;/.test(fs2.readFileSync(path.join(d, 'ios/App/App.xcodeproj/project.pbxproj'), 'utf8')), '');
  comprobar('1.10: con el ID de cliente de iOS, el proyecto añade el esquema de Google para volver a la app', pl.includes('<string>com.googleusercontent.apps.12345-abc</string>') && pl.includes('<key>GIDClientID</key>') && pl.includes('<string>pandariafit</string>'), pl.slice(0, 200));
  { const id = (fs2.readFileSync(path.join(raiz, 'www/native.js'), 'utf8').match(/GOOGLE_IOS_ID = '([^']*)'/) || [])[1] || '';
    comprobar('1.10: la copia en Google Drive está activada en iPhone con un ID de cliente de iOS del mismo proyecto que el web', /^879792644217-[a-z0-9]+\.apps\.googleusercontent\.com$/.test(id) && !id.includes('pd24e4p8954m522jvjf1mhj0skg74t2u'), id); }
  fs2.rmSync(d, { recursive: true, force: true });
}


/* ---------- 1.9.6: Mi PandarIA ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); __setNow(Date.UTC(2026, 11, 3, 12, 0, 0)); const o={}; S.sessions=[]; delete S.mp; window.isPremium=()=>true; render();
    o.tabs=[...document.querySelectorAll('#nav button')].map(b=>b.dataset.v).join(',');
    o.bloq=!mpAbierta(); A.tab('mipandaria'); o.candado=/Se abre con tu constancia/.test(document.querySelector('#view').textContent);
    for (let i=0;i<3;i++) S.sessions.push({id:'m'+i,routineId:'r',routineName:'A',start:Date.now()-(i+1)*DAY-3600e3,end:Date.now()-(i+1)*DAY,items:[],prs:[]});
    o.abre=mpAbierta(); MODALS.length=0; TAB='mipandaria'; render(); o.vista=document.querySelector('#view').textContent.slice(0,160); o.rango=/RANGO 1 DE 7/.test(document.querySelector('#view').textContent);
    const C=mpCalc(); o.puntos=Object.values(C.dias).every(d=>d.base<=150&&d.base>=0);
    // contenido: todos los días de la pretemporada y la temporada 0, en 3 idiomas y con tarjeta para menores donde hace falta
    const fal=[]; for (let k='2026-11-27';k<='2027-01-31';k=mpSum(k,1)){ const it=MP_CONT.find(x=>x.d===k); if (!it||it.t.some(x=>!x)||it.por.some(x=>!x)||(it.x&&it.x.some(x=>!x))) fal.push(k); } o.faltan=fal;
    o.menor=(S.profile.age=16, mpL(mpCont('2026-12-05').t))!==(S.profile.age=30, mpL(mpCont('2026-12-05').t));
    o.mas18=MP_CONT.filter(x=>x.alt).length;
    // actividades: gratis 1 segura; Premium 2; las lesiones se respetan
    window.isPremium=()=>false; MP_MEMO=null; o.gratis=mpExtrasDe(dayKey()).length; window.isPremium=()=>true; MP_MEMO=null; o.prem=mpExtrasDe(dayKey()).length;
    S.profile.injuries=['rodilla']; o.rodilla=mpExtrasPosibles().every(x=>x.exOk.every(id=>!profileBlocks(id))); S.profile.injuries=[];
    // ocultar y mostrar
    S.settings.mpOff=true; render(); o.oculta=![...document.querySelectorAll('#nav button')].some(b=>b.dataset.v==='mipandaria'); delete S.settings.mpOff; render();
    S.plan={days:[1,3,5],order:[]}; MP_MEMO=null; const k0=mpSum(dayKey(),-2), antes=mpPlanDia(k0); __setNow(Date.UTC(2026, 11, 4, 12, 0, 0)); S.plan={days:[0,2,4,6],order:[]}; MP_MEMO=null; o.planFijo=mpPlanDia(k0)===antes;
    S.mp.maxTot=0; o.rangos=[0,600,1800,25000,40000].map(n=>mpRango(n).txt).join('|'); o.nuncaBaja=mpRango(10).txt;
    return JSON.stringify(o); })()`));
  comprobar('1.9.6: Mi PandarIA es la quinta pestaña y se ve con candado hasta 3 entrenos o 7 días con actividad', /mipandaria/.test(r.tabs) && r.bloq && r.candado && r.abre && r.rango, JSON.stringify(r));
  comprobar('1.9.6: el contenido cubre del 27 de noviembre al 31 de enero en 3 idiomas, con tarjetas para menores', !r.faltan.length && r.menor && r.mas18 === 5, JSON.stringify([r.faltan, r.menor, r.mas18]));
  comprobar('1.9.6: puntos entre 0 y 150 al día, 1 actividad gratis y 2 con Premium que respetan las lesiones, y se puede ocultar', r.puntos && r.gratis === 1 && r.prem === 2 && r.rodilla && r.oculta, JSON.stringify(r));
  comprobar('1.9.6: rangos de Cachorro a Leyenda que suben con los puntos y nunca bajan; cambiar el plan no cambia los días pasados', r.rangos === 'Cachorro I|Explorador I|Constante I|Leyenda I|Leyenda IV' && r.nuncaBaja === 'Leyenda IV' && r.planFijo, JSON.stringify([r.rangos, r.nuncaBaja, r.planFijo]));
  a.cerrar();
}

/* ---------- 1.9.5.4: proteína con peso de referencia en obesidad ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); S.profile.height=175; S.profile.weight=150; S.profile.sex='m'; S.measures=[{id:'m',date:Date.now()-DAY,peso:150}]; nut().goal='bajar';
    const n=calcNutrition(); S.profile.weight=80; S.measures=[{id:'m',date:Date.now()-DAY,peso:80}]; const m=calcNutrition(); return JSON.stringify({wr:n.wr,prot:n.prot,carbs:n.carbs,nota:n.notes.some(x=>/peso de referencia/.test(x)),normal:m.wr===undefined&&m.prot===160}); })()`));
  const r2 = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); S.profile.age=85; S.profile.height=157; S.profile.weight=66.6; S.profile.sex='m'; S.profile.fitness='sedentario'; S.measures=[{id:'m',date:Date.now()-DAY,peso:66.6}]; nut().goal='bajar'; const n=calcNutrition(); return JSON.stringify({kcal:n.kcal,carbs:n.carbs,tdee:n.tdee}); })()`));
  comprobar('1.9.5.4: para bajar grasa la meta no baja de 1200 kcal en mujeres (ni del gasto si es menor) y deja carbohidratos', r2.kcal >= Math.min(1200, r2.tdee) && r2.carbs >= 60, JSON.stringify(r2));
  comprobar('1.9.5.4: con IMC de 30 o más la proteína usa un peso de referencia (150 kg y 1,75 m → ~106 kg) y deja carbohidratos', r.wr > 100 && r.wr < 112 && r.prot < 230 && r.carbs >= 100 && r.nota && r.normal, JSON.stringify(r));
  a.cerrar();
}

/* ---------- 1.9.5.4: eliminar una rutina se puede deshacer, con sus entrenos ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); const R=newRoutine({name:'A',goal:'musculo',items:[buildItem('press_banca','musculo',2)]}); S.routines=[R];
    S.sessions=[{id:'s1',routineId:R.id,routineName:'A',start:Date.now()-DAY,end:Date.now()-DAY+3600e3,items:[],prs:[]},{id:'s2',routineId:R.id,routineName:'A',start:Date.now()-2*DAY,end:Date.now()-2*DAY+3600e3,items:[],prs:[]}];
    deleteRoutine(R.id); const borrado=S.routines.length===0&&S.sessions.length===0; const b=document.querySelector('.toast.undo button'); if (b) b.click();
    return JSON.stringify({borrado, vuelve:S.routines.length===1&&S.sessions.length===2}); })()`));
  comprobar('1.9.5.4: eliminar una rutina avisa con «Deshacer» y recupera sus entrenos', r.borrado && r.vuelve, JSON.stringify(r));
  a.cerrar();
}

/* ---------- 1.9.5.4: aviso por ánimo bajo aunque no hagas el check-in a diario ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); S.diaLog={}; const pon=(i,m)=>{ S.diaLog[dayKey(Date.now()-i*DAY)]={ck:{mood:m}}; };
    [1,3,5,7,9,11,13].forEach(i=>pon(i,0)); pon(2,1); const siete=animoBajosMuchos();
    S.diaLog={}; [1,3,5,7].forEach(i=>pon(i,0)); const pocos=animoBajosMuchos();
    S.diaLog={}; [1,2,3,4,5,6,7].forEach(i=>pon(i,0)); [8,9,10,11,12].forEach(i=>pon(i,2)); const mitad=animoBajosMuchos();
    return JSON.stringify({siete,pocos,mitad}); })()`));
  comprobar('1.9.5.4: el aviso de hablar con alguien sale con ánimo bajo en el 70 % de los días anotados (mínimo 7), no con pocos registros ni con la mitad', r.siete && !r.pocos && !r.mitad, JSON.stringify(r));
  a.cerrar();
}

/* ---------- 1.9.5.3: Pregunta a PandarIA ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); const out={}, D=86400000;
    S.routines=[newRoutine({name:'A',goal:'musculo',items:[buildItem('press_banca','musculo',2),buildItem('remo_barra','musculo',2),buildItem('sentadilla','musculo',2)]})];
    out.nota=rutinaNota(S.routines[0]).nota; out.notaOk=out.nota>=6&&out.nota<=10;
    // gratis: general completa, «sobre ti» bloqueada
    window.isPremium=()=>false; LAYERS.length=0; openLayer('consultaQ',{id:'cardioMusculo',p:{}}); const g=document.querySelector('.layer:last-child').innerHTML;
    out.genGratis=/La explicación|The explanation/.test(g) && !/filter:blur/.test(g);
    LAYERS.length=0; openLayer('consultaQ',{id:'valoraRutinas',p:{}}); out.yoGratis=/filter:blur/.test(document.querySelector('.layer:last-child').innerHTML); LAYERS.length=0;
    window.isPremium=()=>true; openLayer('consultaQ',{id:'valoraRutinas',p:{}}); out.yoPrem=/de 10/.test(document.querySelector('.layer:last-child').textContent); LAYERS.length=0; renderLayers();
    // contexto: ≥ 6 por pantalla y «¿puedo hacer otro?» primero si ya entrenaste
    out.ctx=Object.entries(CQ_CTX).filter(([k,v])=>v.filter(id=>CQ.some(q=>q.id===id)).length<6).map(([k])=>k);
    S.sessions=[{id:'h',routineId:S.routines[0].id,routineName:'A',start:Date.now()-3600e3,end:Date.now()-60e3,intensity:7,items:[{exId:'press_banca',sets:[{t:'n',kg:60,reps:8,done:true}]}],prs:[]}];
    TAB='rutinas'; out.otro=cqContexto().ids[0]==='otroEntreno';
    // buscador: errores de una letra y sinónimos
    out.b1=cqBuscar(null,'creatna').some(q=>q.id==='creatina'); out.b2=cqBuscar(null,'barriga').some(q=>q.id==='cinturaDice'||q.id==='mito12');
    out.mitos=CQ.filter(q=>q.s==='mitos').length;
    // todas responden sin errores (también las nuevas) en gratis y Premium
    out.err=[]; [true,false].forEach(pr=>{ window.isPremium=()=>pr; CQ.forEach(q=>{ try{ const p={}; if (q.p) p[q.p]=CQ_PARAMS[q.p].ops()[0][0]; const R=q.f(p); if (!R||!R.corta) out.err.push(q.id); }catch(e){ out.err.push(q.id+': '+e.message); } }); });
    return JSON.stringify(out); })()`));
  comprobar('1.9.5.3: valoración de rutinas de 0 a 10', r.notaOk, String(r.nota));
  comprobar('1.9.5.3: gratis ve completas las preguntas generales y bloqueadas las de «sobre ti»; Premium las ve con sus datos', r.genGratis && r.yoGratis && r.yoPrem, JSON.stringify([r.genGratis, r.yoGratis, r.yoPrem]));
  comprobar('1.9.5.3: al menos 6 preguntas en cada pantalla y orden según el momento', !r.ctx.length && r.otro, JSON.stringify([r.ctx, r.otro]));
  comprobar('1.9.5.3: el buscador entiende errores de una letra y sinónimos', r.b1 && r.b2, JSON.stringify([r.b1, r.b2]));
  comprobar('1.9.5.3: 19 mitos y todas las preguntas responden sin errores', r.mitos === 19 && !r.err.length, JSON.stringify([r.mitos, r.err.slice(0, 6)]));
  a.cerrar();
}

/* ---------- 1.8: lastre en ejercicios de peso corporal y ejercicios nuevos ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); const out={}; const H=3600000, D=86400000; window.isPremium=()=>true;
    out.nLX=Object.keys(LX).length; const pk=(q,id)=>pkList({q,m:''}).includes('data-v="'+id+'"'); out.ocultos=!pk('dominadas','dominadas_lastre'); out.buscar=pk('dominadas lastre','dominadas_lastre');
    out.bayitas=pk('bayitas','ext_triceps_cuerpo'); out.planchas=pk('planchas','flexiones');
    out.nuevos=['ext_triceps_cuerpo','fondos_barra','curl_cuerpo','crunch_inverso','toes_to_bar','pino_pared','zancada_salto','sentadilla_bulgara_pc','flexiones_hindues','remo_renegado'].filter(i=>!EX[i]||!a3of(EX[i]));
    out.lx3d=Object.keys(LX).filter(i=>!a3of(LX[i]) && a3of(EX[LX[i].base]));
    // primer lastre a partir de tus repeticiones sin él (80 kg, 15 dominadas → unos 12,5 kg para 8)
    S.sessions=[{id:'b',start:Date.now()-2*D-H,end:Date.now()-2*D,intensity:7,items:[{exId:'dominadas',sets:[{t:'n',reps:15,done:true},{t:'n',reps:14,done:true}]}]}];
    out.est=estimateKg('dominadas_lastre',8);
    // en la rutina: activar lastre cambia el ejercicio y pone kg; quitarlo los borra
    S.routines=[newRoutine({name:'L',pandaria:true,items:[buildItem('dominadas','musculo',2)]})]; const R=S.routines[0], IT=R.items[0];
    lastreCambia(IT,'dominadas_lastre',false); out.cambia=IT.exId==='dominadas_lastre' && IT.sets.every(x=>x.kg===out.est);
    // doble progresión con lastre: tope del rango con 0 kg → sube 2,5; con 10 kg → 12,5
    const mk=(kg,reps)=>({id:'l'+kg,routineId:R.id,start:Date.now()-D-H,end:Date.now()-D,intensity:7,items:[{exId:'dominadas_lastre',sets:[1,2,3].map(()=>({t:'n',kg,reps,done:true}))}]});
    IT.range=[8,12]; S.sessions=[mk(0,12)]; out.sube0=suggestSet(R,IT,0).kg; S.sessions=[mk(10,12)]; out.sube10=suggestSet(R,IT,0).kg;
    lastreCambia(IT,'dominadas',false); out.quita=IT.exId==='dominadas' && IT.sets.every(x=>x.kg==null);
    // en un entreno: las series hechas se quedan en 0 kg y las que faltan llevan el lastre sugerido
    const it={uid:'u1',exId:'dominadas',range:[8,12],sets:[{t:'n',reps:10,done:true},{t:'n',sr:10,done:false}]}; S.sessions=[mk(10,10)];
    lastreCambia(it,'dominadas_lastre',true); out.vivo=it.sets[0].kg===0 && it.sets[1].sk===10;
    // PandarIA propone lastre cuando te pasas 3 repeticiones del rango (con pesas en tu equipo)
    S.settings.equip=EQUIP_GYM.slice(); const R2=newRoutine({name:'P',pandaria:true,items:[buildItem('dominadas','musculo',2)]}); R2.items[0].range=[8,12]; S.routines=[R2];
    S.sessions=[1,2,3].map(k=>({id:'p'+k,routineId:R2.id,start:Date.now()-k*2*D-H,end:Date.now()-k*2*D,intensity:7,items:[{exId:'dominadas',uid:R2.items[0].uid,sets:[1,2,3].map(()=>({t:'n',reps:16,done:true}))}]}));
    const pr=reviewExercise(R2,R2.items[0]); out.propone=!!pr && pr.data && pr.data.to==='dominadas_lastre';
    applySuggestion(R2,Object.assign({id:'x'},pr)); out.aplica=R2.items[0].exId==='dominadas_lastre' && R2.items[0].sets.every(x=>x.kg>0);
    // compartir una rutina con lastre: se comparte como el ejercicio de peso corporal
    try { const R3=newRoutine({name:'C',items:[Object.assign(buildItem('dominadas','musculo',2),{exId:'dominadas_lastre'})]}); const c=encodeRoutine?encodeRoutine(R3):null; out.codigo=!!c; } catch(e){ out.codigo='err '+e.message; }
    return JSON.stringify(out); })()`));
  comprobar(`1.8 lastre: ${r.nLX} ejercicios de peso corporal tienen versión con lastre, ocultos en la biblioteca salvo al buscarlos`, r.nLX >= 25 && r.ocultos && r.buscar, JSON.stringify([r.nLX, r.ocultos, r.buscar]));
  comprobar('1.8 lastre: el primer lastre sale de tus repeticiones sin él (15 dominadas a 80 kg → 12,5 kg para 8)', r.est === 12.5, String(r.est));
  comprobar('1.8 lastre: activar y quitar el lastre en la rutina', r.cambia && r.quita, JSON.stringify([r.cambia, r.quita]));
  comprobar('1.8 lastre: doble progresión desde 0 kg y con lastre (sube 2,5 kg al llegar al tope)', r.sube0 === 2.5 && r.sube10 === 12.5, JSON.stringify([r.sube0, r.sube10]));
  comprobar('1.8 lastre: en un entreno las series hechas quedan sin lastre y las que faltan llevan el sugerido', r.vivo);
  comprobar('1.8 ejercicios nuevos: los 10 existen con animación 3D, y todas las versiones con lastre también', !r.nuevos.length && !r.lx3d.length, JSON.stringify([r.nuevos, r.lx3d]));
  comprobar('1.8 lastre: PandarIA propone añadir lastre en dominadas al pasarte 3 repeticiones del rango, y al aceptar pone kg', r.propone && r.aplica, JSON.stringify([r.propone, r.aplica]));
  comprobar('1.8 lastre: una rutina con lastre se puede compartir con código', r.codigo === true, String(r.codigo));
  comprobar('1.8 búsqueda: «bayitas» encuentra la extensión de tríceps y «planchas» las flexiones', r.bayitas && r.planchas);
  a.cerrar();
}

/* ---------- 1.8.1: menú de 4 pestañas, Nutrición recogida y buscador de ingredientes ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); const out={}; window.isPremium=()=>true; S.settings.orden181=1;
    // buscador de recetas: con el buscador abierto dos veces, escribir actualiza la lista de arriba
    LAYERS.length=0; openLayer('alimBuscar',{m:'almuerzo',q:'',tab:'todo',cat:''}); openLayer('receta',{r:{id:'rx',n:'',rac:2,items:[]},isNew:true}); openLayer('alimBuscar',{receta:true,q:'',tab:'todo',cat:''});
    const ins=[...document.querySelectorAll('input[data-in="alQ"]')], top=ins[ins.length-1]; top.value='arroz'; top.dispatchEvent(new Event('input',{bubbles:true}));
    const L=[...document.querySelectorAll('#allist')]; out.receta=L.length===2 && /Arroz blanco/.test(L[1].textContent) && !/Arroz blanco/.test(L[0].textContent); LAYERS.length=0; renderLayers();
    // plurales y errores de una letra, solo si la búsqueda exacta no encuentra nada
    const q=t=>(alimSearch(t)[0]||{}).n; out.busca=[q('tomates'),q('huevos'),q('arros'),q('bananna'),q('pera'),q('tasajo'),q('yerba mate')];
    // menú: 4 pestañas; Explorar abre su capa y el + tiene sus tres grupos
    A.tab('explorar'); out.explorar=TAB==='rutinas' && LAYERS.length && LAYERS[LAYERS.length-1].t==='explorar'; LAYERS.length=0; renderLayers();
    A.newRoutine(); const m=document.querySelector('#modals').textContent; out.mas=['Explorar ejercicios y rutinas','Crea tu propia rutina','Modo intervalos','Entrenar ahora'].every(t=>m.includes(t)); MODALS.length=0; renderModals();
    out.sinIntervalosArriba=!/data-a="openIntervals"/.test(viewRutinas());
    // gratis con 3 rutinas: Explorar e intervalos se abren; crear una rutina pide Premium
    const pay0=window.pfPay; let pago=null; window.pfPay=x=>{ pago=x; };
    window.__pago=()=>pago; window.__pay0=pay0;
    // Nutrición: bloques desplegables recordados; ayuno en curso con franja en Comida
    NSEG='comida'; nut().fast.screened=true; nut().fast.active={start:Date.now()-3600000*5,goalH:16}; let v=viewNutricion();
    out.franja=!/data-a="nseg" data-v="ayuno"/.test(v) && !v.includes('<b>Ayunando'); out.objCerrado=!/data-a="nGoal"/.test(v);
    // 2.0: el objetivo es una página de Ajustes y Ayuno una pestaña
    A.nGoalPick(); out.objAbierto=LAYERS.length&&LAYERS[LAYERS.length-1].t==='objetivo'&&/data-a="nGoal"/.test(document.querySelector('#layers').innerHTML); LAYERS.length=0; renderLayers();
    A.nseg('ayuno'); out.recuerda=TAB==='ayuno'; nut().fast.active=null; A.nseg('comida'); out.recuerda=out.recuerda&&TAB==='nutricion';
    return JSON.stringify(out); })()`));
  // las opciones del + se ejecutan 90 ms después de cerrar la hoja: se espera entre toque y comprobación
  const opc = async t => { a.w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); A.newRoutine(); [...document.querySelectorAll('#modals [data-a=cbm]')].find(b=>${t}.test(b.textContent)).click();`); await espera(400); };
  a.w.eval(`window.isPremium=()=>false; S.routines=[1,2,3].map(i=>newRoutine({name:'R'+i})); window.pfRoomFor=n=>S.routines.length+n<=3;`);
  await opc('/Explorar ejercicios/'); r.gratisExplora = a.w.eval(`!!LAYERS.length && LAYERS[LAYERS.length-1].t==='explorar' && !__pago()`);
  await opc('/Crea tu propia/'); r.gratisCrea = a.w.eval(`__pago()==='routines'`);
  a.w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; window.pfPay=__pay0; window.isPremium=()=>true; S.routines=[];`);
  comprobar('1.8.1 recetas: el buscador de ingredientes actualiza su propia lista (antes no mostraba nada)', r.receta);
  comprobar('1.8.1 buscador: plurales y errores de una letra (tomates, huevos, arros, bananna) sin estropear la búsqueda exacta (pera)', JSON.stringify(r.busca) === JSON.stringify(['Tomate', 'Huevo', 'Arroz blanco cocido', 'Banana', 'Pera', 'Carne seca salada', 'Té']), JSON.stringify(r.busca));
  comprobar('1.8.1 menú: Explorar se abre desde Rutinas y el + tiene Explorar, Crear rutina y Entrenar ahora', r.explorar && r.mas && r.sinIntervalosArriba, JSON.stringify([r.explorar, r.mas, r.sinIntervalosArriba]));
  comprobar('1.8.1 gratis con 3 rutinas: Explorar se abre; crear una rutina pide Premium', r.gratisExplora && r.gratisCrea, JSON.stringify([r.gratisExplora, r.gratisCrea]));
  comprobar('Nutrición: sin franja del ayuno, objetivo en su página de Ajustes y el enlace antiguo lleva a la pestaña Ayuno (2.0)', r.franja && r.objCerrado && r.objAbierto && r.recuerda, JSON.stringify([r.franja, r.objCerrado, r.objAbierto, r.recuerda]));
  a.cerrar();
}

/* ---------- 1.9.5: ayuno y diario: avisos solo con datos reales y recientes ---------- */
{
  let sal = '', ok = true; try { sal = execFileSync(process.execPath, [new URL('./sim/ayuno-registros.mjs', import.meta.url).pathname], { encoding: 'utf8' }); } catch (e) { ok = false; sal = String(e.stdout || e); }
  for (const l of sal.split('\n').filter(l => /^[✓✗] /.test(l))) comprobar('1.9.5 ayuno y diario: ' + l.slice(2).split('  ')[0], l[0] === '✓', l.split('  ')[1]);
  comprobar('1.9.5 ayuno y diario: la simulación termina sin errores', ok && /sin errores de la app/.test(sal), sal.slice(-300));
}

/* ---------- 1.8.2: lo que encontró la simulación de un año ---------- */
{
  // cambio de hora: racha, gráfica y informe semanal con la hora de España y la de Nueva York
  for (const tz of ['Europe/Madrid', 'America/New_York']) {
    let r = {}; try { r = JSON.parse(execFileSync(process.execPath, [new URL('./sim/cambio-hora.mjs', import.meta.url).pathname], { env: Object.assign({}, process.env, { TZ: tz }), encoding: 'utf8' }).trim().split('\n').pop()); } catch (e) { r = { error: String(e).slice(0, 200) }; }
    comprobar(`1.8.2 cambio de hora (${tz}): 8 semanas seguidas dan racha 8, la gráfica las ve todas y el informe compara con la semana anterior`, r.racha === 8 && r.semanas === 8 && r.previa === 1 && !r.errores, JSON.stringify(r));
  }
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); window.isPremium=()=>true; const out={};
    const ids=['press_banca','remo_barra','press_militar','curl_barra','sentadilla'];
    const mk=n=>__routine(ids.slice(0,n).map(id=>buildItem(id,'musculo',2)));
    const ses=(r,plan,hechos,dias)=>{ S.sessions.push({id:uid(),routineId:r.id,routineName:r.name,start:Date.now()-dias*DAY-3600e3,end:Date.now()-dias*DAY,intensity:7,planned:plan,items:hechos.map(id=>({exId:id,sets:[{t:'n',kg:20,reps:10,done:true}]}))}); };
    // un ejercicio recién cambiado (no estaba planeado en las sesiones anteriores) no se propone quitar
    let r1=mk(5); const nuevo='press_inclinado_man'; r1.items[4].exId=nuevo;
    for (let i=4;i>=1;i--) ses(r1,ids.slice(0,5),ids.slice(0,4),i*7);
    out.nuevo=ejercicioSaltado(); S.sessions=[];
    // uno planeado y saltado 3 de 4 veces sí se propone
    for (let i=4;i>=1;i--) ses(r1,ids.slice(0,4).concat([nuevo]),i===4?ids.slice(0,4).concat([nuevo]):ids.slice(0,4),i*7);
    const sa=ejercicioSaltado(); out.saltado=sa&&sa.it.exId; S.sessions=[];
    // con 4 ejercicios ya no se quita ninguno
    S.routines=[]; const r2=mk(4); for (let i=4;i>=1;i--) ses(r2,ids.slice(0,4),ids.slice(0,3),i*7); out.minimo=ejercicioSaltado(); S.sessions=[]; S.routines=[];
    // las semanas de vacaciones no cuentan como días saltados
    const r3=mk(5); S.plan={days:[1,3,5],order:[r3.id]}; const wk0=weekKey(Date.now());
    for (let w=1;w<=8;w++) if (w>2){ for (const d of [0,4]) { const t=weekShift(wk0,-w)+d*DAY+18*3600e3; S.sessions.push({id:uid(),routineId:r3.id,start:t-3600e3,end:t,items:[],planned:[]}); } }
    S.sessions.sort((x,y)=>x.end-y.end); let hb=habitosPlan(); out.vacaciones=hb&&hb.salta&&hb.salta.sem; // 6 semanas con entrenos, no 8
    // con un plan de 2 días no se propone quitar ninguno
    S.plan={days:[1,3],order:[r3.id]}; S.sessions=S.sessions.filter(x=>new Date(x.end).getDay()===1); hb=habitosPlan(); out.dos=!!(hb&&hb.salta); // sin otro día al que cambiarlo S.sessions=[]; S.plan=null; S.routines=[];
    // peso muy bajo con objetivo mantener: aviso con profesional, sin ayuno, sin celebraciones, estado del día no «listo»
    __reset({name:'C',age:29,height:165,weight:43,sex:'m',fitness:'activo'}); nut().goal='mantener'; nut().fast.screened=true;
    out.card=/médico o nutricionista/.test(riesgoCard()); out.ayuno=/no recomendamos ayunar/.test(fastAdvice());
    S.checkins=S.checkins||{}; A.checkinHoy&&0; const E=estadoDia(); out.estado=E&&E.score!=null?E.score:'sin';
    // comer menos que el metabolismo en reposo 7 días seguidos
    __reset(MUJER); const D=nut().diario||(nut().diario={}); for (let i=1;i<=7;i++){ const k=dayKey(Date.now()-i*DAY); D[k]=[{id:'a'+i,fid:'20045',n:'Arroz',gr:300,k:450,m:'almuerzo'},{id:'b'+i,fid:'05062',n:'Pollo',gr:200,k:450,m:'cena'}]; }
    const rp=riesgoPeso(); out.poco=!!(rp&&rp.poco&&!rp.nivel);
    // mantener y bajando 0,8 % por semana: aviso con lo que come
    __reset(MUJER); nut().goal='mantener'; S.measures=[]; for (let i=0;i<5;i++) S.measures.push({id:'m'+i,date:Date.now()-(28-i*7)*DAY,peso:60-i*0.5});
    const c=calcNutrition(); out.deriva=c.notes.some(t=>/objetivo es mantener/.test(t));
    // ayuno olvidado: a las 48 h pregunta si sigue
    __reset(HOMBRE); nut().fast.screened=true; nut().fast.active={start:Date.now()-50*3600e3,goalH:16}; MODALS.length=0; fastOlvido(); out.olvido=/Sigues ayunando/.test(document.querySelector('#modals').textContent); MODALS.length=0; renderModals();
    // versión gratis: si hiciste todas las repeticiones, te lo dice
    __reset(HOMBRE); window.isPremium=()=>false; const rf=__routine([buildItem('press_banca','musculo',2)],{pandaria:false}); rf.items[0].sets.forEach(x=>{ x.kg=40; x.reps=8; });
    S.sessions.push({id:'f1',routineId:rf.id,start:Date.now()-3*DAY-3600e3,end:Date.now()-3*DAY,intensity:6,items:[{exId:'press_banca',sets:rf.items[0].sets.filter(x=>x.t!=='c').map(x=>({t:'n',kg:40,reps:8,done:true}))}]});
    out.gratis=suggestSet(rf,rf.items[0],rf.items[0].sets.findIndex(x=>x.t!=='c')).why; window.isPremium=()=>true;
    // sesión muy dura: si al ejercicio le sobraron repeticiones se progresa; si llegaste al fallo, se mantiene
    const dur=rir=>{ __reset(HOMBRE,{level:'intermedio'}); const rr=__routine([buildItem('press_banca','musculo',2)]); __hist(rr,{n:5,intensidad:10,rir}); const it=rr.items[0]; return suggestSet(rr,it,it.sets.findIndex(x=>x.t!=='c')).why; };
    out.duroSobra=dur(2); out.duroFallo=dur(0);
    // mancuernas ligeras: si el siguiente peso es un salto grande, primero más repeticiones
    __reset(HOMBRE,{level:'intermedio'}); const rm=__routine([buildItem('press_hombro_man','musculo',2)]); rm.items[0].range=[8,12]; __hist(rm,{n:4,base:0,paso:0,tope:true}); rm.items[0].sets.forEach(x=>{ if(x.t!=='c') x.kg=6; });
    S.sessions.forEach(ss=>ss.items.forEach(it=>it.sets.forEach(x=>{ x.kg=6; x.reps=12; })));
    const sg=suggestSet(rm,rm.items[0],rm.items[0].sets.findIndex(x=>x.t!=='c')); out.salto=[sg.kg,sg.reps,sg.why];
    // un toque en el objetivo se puede deshacer
    __reset(HOMBRE); nut().goal='mantener'; A.nGoal('bajar'); const und=document.querySelector('.toast.undo button'); out.undo=!!und; if (und) und.click(); out.undoOk=nut().goal==='mantener';
    return JSON.stringify(out); })()`));
  // lesión nueva desde el perfil: se ofrece cambiar los ejercicios que la cargan y, al aceptar, ya no queda ninguno
  // 2.0 · Batería 5 (entrega 4, checklist 3, punto 5): en gratis, el aviso con la lista (seguridad) sin cambiar nada; el cambio, Premium
  a.w.eval(`__reset(HOMBRE); window.isPremium=()=>false; __routine(['zancadas','press_banca','ext_cuadriceps','remo_barra'].map(id=>buildItem(id,'musculo',2))); LAYERS.length=0; MODALS.length=0; A.openProfile(); A.pfInj('rodilla'); A.pfSave();`);
  await espera(700);
  r.lesionGratis = a.w.eval(`/no te convienen/.test(document.querySelector('#modals').textContent) && !/Cambiarlos/.test(document.querySelector('#modals').textContent) && lesionBloqueados().length>0`);
  a.w.eval(`while (MODALS.length) closeModal(); window.isPremium=()=>true; __reset(HOMBRE); __routine(['zancadas','press_banca','ext_cuadriceps','remo_barra'].map(id=>buildItem(id,'musculo',2))); LAYERS.length=0; MODALS.length=0; A.openProfile(); A.pfInj('rodilla'); A.pfSave();`);
  await espera(700);
  r.lesionOfrece = a.w.eval(`/conviene cambiar/.test(document.querySelector('#modals').textContent)`);
  a.w.eval(`[...document.querySelectorAll('#modals [data-a=cbm]')].find(b=>/Cambiarlos/.test(b.textContent)).click();`);
  await espera(300);
  r.lesionQueda = a.w.eval(`lesionBloqueados().map(x=>x.it.exId).join(',')`);
  comprobar('1.8.2 rutinas: un ejercicio recién cambiado por PandarIA no se propone quitar «por saltado»', !r.nuevo, JSON.stringify(r.nuevo));
  comprobar('1.8.2 rutinas: un ejercicio planeado y saltado 3 de 4 veces sí se propone quitar', r.saltado === 'press_inclinado_man', String(r.saltado));
  comprobar('1.8.2 rutinas: con 4 ejercicios PandarIA ya no propone quitar ninguno', !r.minimo, JSON.stringify(r.minimo));
  comprobar('1.8.2 plan: las semanas de vacaciones no cuentan como días saltados, y con 2 días no se propone quitar ninguno', r.vacaciones === 6 && r.dos === false, JSON.stringify([r.vacaciones, r.dos]));
  comprobar('1.8.2 seguridad: con peso muy bajo y objetivo mantener hay aviso con profesional, sin ayuno, y el estado del día no sale «listo»', r.card && r.ayuno && (r.estado === 'sin' || r.estado < 80), JSON.stringify([r.card, r.ayuno, r.estado]));
  comprobar('1.8.2 seguridad: comer menos que el metabolismo en reposo 7 días seguidos se avisa', r.poco);
  comprobar('1.8.2 mantener: si el peso baja un 0,8 % por semana, la app lo dice', r.deriva);
  comprobar('1.8.2 ayuno: a las 48 h pregunta «¿Sigues ayunando?»', r.olvido);
  // 2.0 · Batería 5 (entrega 4, checklist 3, punto 2): en gratis va con candado («PandarIA sabe cuánto subirte»)
  comprobar('2.0 gratis: si hiciste todas las repeticiones, la sugerencia lleva el candado «PandarIA sabe cuánto subirte»', /🔒 PandarIA sabe cuánto subirte/.test(r.gratis || '') && !/prueba a subir el peso/.test(r.gratis || ''), String(r.gratis));
  comprobar('1.8.2 objetivo: un toque en Bajar/Mantener/Ganar se puede deshacer', r.undo && r.undoOk, JSON.stringify([r.undo, r.undoOk]));
  comprobar('1.8.2 progresión: tras una sesión muy dura con repeticiones de sobra se progresa, y al fallo se mantiene', !/mantén/.test(r.duroSobra) && /mantén/.test(r.duroFallo), JSON.stringify([r.duroSobra, r.duroFallo]));
  comprobar('1.8.2 progresión: con mancuernas de 6 kg (salto a 8 kg, +33 %) primero se suman repeticiones', r.salto[0] === 6 && r.salto[1] > 12 && /salto grande/.test(r.salto[2]), JSON.stringify(r.salto));
  comprobar('1.8.2 lesión: al marcar la rodilla se ofrece cambiar sus ejercicios y, al aceptar, no queda ninguno (Premium)', r.lesionOfrece && r.lesionQueda === '', JSON.stringify([r.lesionOfrece, r.lesionQueda]));
  comprobar('2.0 lesión en gratis: el aviso con la lista de ejercicios que no le convienen, sin cambiarlos (eso es Premium)', r.lesionGratis, JSON.stringify(r.lesionGratis));
  comprobar('1.8.2 sin errores en estas comprobaciones', !a.errores.length, a.errores.join(' | '));
  a.cerrar();
}

/* ---------- 1.9 fase 1: logros que no se acaban ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); window.isPremium=()=>true; const out={};
    // los escalones siguen para siempre: 10, 25 … 1.000 y después uno cada 500
    out.esc=[0,1,2,3,4,5,6,7,8,20].map(i=>hitoUmbral(HITOS.find(h=>h.id==='agua'),i));
    // 10 semanas cumpliendo un plan de 3 días, con agua y diario
    S.plan={days:[1,3,5],order:['r']}; const w0=weekKey(Date.now());
    for (let w=1;w<=10;w++) for (const d of [0,2,4]){ const t=weekShift(w0,-w)+d*DAY+18*3600e3; S.sessions.push({id:'s'+w+d,routineId:'r',start:t-3600e3,end:t,items:[],vol:1000,prs:[]}); }
    const n=nut(); n.water=n.water||{}; for (let i=1;i<=30;i++) n.water[dayKey(Date.now()-i*DAY)]=6000;
    n.diario=n.diario||{}; for (let i=1;i<=12;i++) n.diario[dayKey(Date.now()-i*DAY)]=[{id:'a'+i,fid:'20045',k:300},{id:'b'+i,fid:'05062',k:300}];
    hitosRevisar(); out.agua=S.hitos.agua.n; out.diario=S.hitos.diario.n; out.sem=S.repes.sem.length; out.mesOk=S.repes.mes.length>=1; out.aguaSem=S.repes.agua.length>=3;
    // lo ganado no se pierde aunque cambies el plan
    S.plan={days:[0,1,2,3,4,5,6],order:['r']}; hitosRevisar(); out.noPierde=S.repes.sem.length===out.sem;
    // ayunos con peso bajo: el hito se pausa
    __reset({name:'C',age:29,height:165,weight:43,sex:'m',fitness:'activo'}); nut().fast.screened=true; nut().fast.history=[...Array(12).keys()].map(i=>({start:Date.now()-(i+2)*DAY,end:Date.now()-(i+2)*DAY+16*3600e3,goalH:16,ok:true}));
    hitosRevisar(); out.pausa=(S.hitos.ayunos||{n:0}).n===0;
    // la pantalla de logros muestra lo que se repite y los hitos
    const h=histLogros(); out.pantalla=/Se repiten/.test(h)&&/Hitos/.test(h)&&/En pausa/.test(h);
    // reto estrella: 10 % más que el mes anterior, con tope
    __reset(HOMBRE); S.plan={days:[1,3,5],order:['r']}; const [d0]=mesRango(mesKey(Date.now())); const pm=new Date(d0); pm.setMonth(pm.getMonth()-1);
    for (let i=0;i<8;i++){ const t=pm.getTime()+i*3*DAY+18*3600e3; S.sessions.push({id:'p'+i,routineId:'r',start:t-3600e3,end:t,items:[],checkin:{sleep:2}}); }
    S.sessions.push({id:'hoy',routineId:'r',start:Date.now()-3*3600e3,end:Date.now()-2*3600e3,items:[],checkin:{sleep:2}});
    const es=retosMes().find(x=>x.estrella); out.estrella=es?[es.id,es.meta]:null;
    return JSON.stringify(out); })()`));
  comprobar('1.9 hitos: los escalones no se acaban (10, 25, 50, 100, 250, 500, 1.000 y uno cada 500)', JSON.stringify(r.esc) === JSON.stringify([10,25,50,100,250,500,1000,1500,2000,8000]), JSON.stringify(r.esc));
  comprobar('1.9 hitos: 30 días de agua dan 2 niveles y 12 días de diario 1', r.agua === 2 && r.diario === 1, JSON.stringify([r.agua, r.diario]));
  comprobar('1.9 se repiten: 10 semanas cumpliendo el plan son 10 semanas perfectas, con mes perfecto y semanas hidratadas', r.sem === 10 && r.mesOk && r.aguaSem, JSON.stringify([r.sem, r.mesOk, r.aguaSem]));
  comprobar('1.9 se repiten: lo ganado no se pierde al cambiar el plan', r.noPierde);
  comprobar('1.9 salud: con peso bajo los hitos de ayuno se pausan y la pantalla lo dice', r.pausa && r.pantalla, JSON.stringify([r.pausa, r.pantalla]));
  comprobar('1.9 reto estrella: sale con algo que usas y su meta tiene sentido', !!r.estrella && r.estrella[1] >= 1, JSON.stringify(r.estrella));
  comprobar('1.9 fase 1 sin errores', !a.errores.length, a.errores.join(' | '));
  a.cerrar();
}

/* ---------- 1.9 fase 4: Cardio ahora ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  a.w.eval(`(()=>{ __reset(HOMBRE); window.isPremium=()=>true; const out={};
    const rt=newRoutine({name:'Fuerza A',items:['press_banca','sentadilla','remo_barra'].map(id=>buildItem(id,'musculo',3))}); S.routines=[rt]; S.plan={days:[0,1,2,3,4,5,6],order:[rt.id]};
    S.settings.equip=['man']; out.sinCinta=!cardioActs().some(x=>x.id==='correr_cinta') && cardioActs().some(x=>x.id==='caminar');
    S.settings.equip=['man','cin']; out.conCinta=cardioActs().some(x=>x.id==='correr_cinta');
    A.openCardio(); const scr=SCREENS.cardio(pkP()); out.pantalla=/Actividad/.test(scr)&&/Moderada/.test(scr)&&/No sustituye/.test(scr)&&/kcal/.test(scr);
    A.cardioAct('correr'); A.cardioMin('30'); A.cardioInt('fuerte'); A.cardioNum('-5'); out.cfg=[pkP().cfg.act,pkP().cfg.min,pkP().cfg.int];
    A.cardioStart(); out.fases=INT.ph.length; INT.i=1; INT.t0=Date.now()-12*60000; INT.start=Date.now()-12*60000-5000;
    out.run=/Correr/.test(SCREENS.intRun())&&/\\+5 min/.test(SCREENS.intRun()); A.cardioMas(); out.mas=INT.ph[1].dur===30*60;
    intFinish(); const bt=[...document.querySelectorAll('[data-a="cbm"]')].find(b=>/Guardar/.test(b.textContent)); bt.click(); window.__c={out,rt}; return '{}'; })()`); await espera(300); const r = JSON.parse(a.w.eval(`(()=>{ const {out,rt}=window.__c;
    const s=S.sessions[S.sessions.length-1]; out.ses=[s.routineId,s.intensity,Math.round(s.cardio.work/60),s.items.length,s.routineName];
    out.racha=streakWeeks()>=1; out.pendiente=(rutinaHoyPendiente()||{}).id===rt.id; out.mini=!/Hoy ya entrenaste/.test(hoyMini());
    out.perfecta=!semanaPerfecta(weekKey(Date.now())); out.siguiente=nextInPlan().r.id===rt.id;
    const sum=SCREENS.summary(pkP()); out.oferta=/Empiezas ahora tu rutina/.test(sum)&&!/Te resultó fácil/.test(sum);
    // menos de un minuto: no se guarda
    const n0=S.sessions.length; closeLayer(); A.openCardio(); A.cardioStart(); INT.i=1; INT.t0=Date.now()-20000; intFinish(); out.corto=S.sessions.length===n0 && !INT;
    // con la rutina hecha hoy ya no se ofrece
    S.sessions.push({id:'hoyR',routineId:rt.id,routineName:'Fuerza A',start:Date.now()-60000,end:Date.now(),items:[],vol:0,prs:[]}); out.hecha=!rutinaHoyPendiente();
    return JSON.stringify(out); })()`));
  a.cerrar();
  comprobar('1.9 cardio: solo ofrece las máquinas de tu equipamiento', r.sinCinta && r.conCinta, JSON.stringify([r.sinCinta, r.conCinta]));
  comprobar('1.9 cardio: la pantalla pide actividad, tiempo e intensidad y avisa de que no sustituye el plan', r.pantalla && JSON.stringify(r.cfg) === '["correr",25,"fuerte"]', JSON.stringify([r.pantalla, r.cfg]));
  comprobar('1.9 cardio: temporizador de una fase con +5 min', r.fases === 2 && r.run && r.mas, JSON.stringify([r.fases, r.run, r.mas]));
  comprobar('1.9 cardio: terminar a mitad guarda el tiempo hecho con la intensidad elegida', r.ses[0] === '__cardio' && r.ses[1] === 8 && r.ses[2] === 12 && r.ses[3] === 0, JSON.stringify(r.ses));
  comprobar('1.9 cardio: cuenta para la racha pero la rutina de hoy sigue pendiente', r.racha && r.pendiente && r.mini && r.perfecta && r.siguiente, JSON.stringify([r.racha, r.pendiente, r.mini, r.perfecta, r.siguiente]));
  comprobar('1.9 cardio: el resumen ofrece empezar la rutina de hoy', r.oferta && r.hecha);
  comprobar('1.9 cardio: menos de un minuto no se guarda', r.corto);
  comprobar('1.9 fase 4 sin errores', !a.errores.length, a.errores.join(' | '));
}

/* ---------- 1.9 fase 5: datos del reloj tras el entreno ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); S.profile.age=30; S.profile.weight=75; S.profile.sex='h'; S.measures=(S.measures||[]).filter(m=>!m.peso); /* 1.13: el peso es el último de Cuerpo; aquí, el del perfil */ window.isPremium=()=>true; const out={}; const t=Date.now()-3600e3;
    S.sessions.push({id:'c1',routineId:'__cardio',routineName:'Cardio · Correr',start:t,end:t+30*60000,intensity:8,items:[],prs:[],vol:0,cardio:{act:'correr',int:'fuerte',work:1800}});
    S.sessions.push({id:'f1',routineId:'r',routineName:'Fuerza',start:t,end:t+60*60000,intensity:7,items:[],prs:[],vol:1000});
    out.fc=fcMax();
    out.pocas=relojGuardar('c1',[120,130],0)===false && S.sessions[0].relojN===1 && !S.sessions[0].reloj;
    const hrs=[...Array(60).keys()].map(i=>130+(i%21)); relojGuardar('c1',hrs,3120.4); const c=S.sessions[0]; out.c=[c.reloj.hr,c.reloj.max,c.reloj.pasos,c.relojN===undefined];
    out.kc=relojKcal(c); out.gasto=gastoSesion(c); out.zona=relojZona(c);
    relojGuardar('f1',hrs,0); out.fuerzaKc=relojKcal(S.sessions[1])===null && gastoSesion(S.sessions[1])>0;
    const h=relojHtml(c); out.html=/Tu reloj/.test(h)&&/Pulso medio/.test(h)&&/Lo marcaste fuerte/.test(h)&&/3120/.test(h.replace(/[.,\\s]/g,''));
    window.isPremium=()=>false; out.gratis=/Tu reloj/.test(relojHtml(c)) && !/Lo marcaste/.test(relojHtml(c));
    window.isPremium=()=>true; replaceLayer('summary',{sid:'c1',created:[],ach:[]}); out.resumen=/Tu reloj/.test(document.querySelector('#layers').textContent);
    window.PF_HC_ON=true; S.sessions.push({id:'c2',routineId:'__cardio',routineName:'x',start:Date.now()-60000,end:Date.now(),intensity:6,items:[],prs:[],vol:0,cardio:{act:'caminar',int:'moderada',work:60}});
    out.espera=/Esperando los datos de tu reloj/.test(relojHtml(S.sessions[2])); window.PF_HC_ON=false; out.sinHc=relojHtml(S.sessions[2])==='';
    return JSON.stringify(out); })()`));
  a.cerrar();
  comprobar('1.9 reloj: pulso máximo con Tanaka (208 − 0,7 × edad)', r.fc === 187, String(r.fc));
  comprobar('1.9 reloj: con menos de 5 medidas de pulso y sin pasos no guarda nada y lo reintenta', r.pocas);
  comprobar('1.9 reloj: guarda pulso medio, máximo y pasos', JSON.stringify(r.c) === '[140,150,3120,true]', JSON.stringify(r.c));
  comprobar('1.9 reloj: en el cardio las calorías salen del pulso (Keytel) y se usan en el resumen', r.kc === 390 && r.gasto === 390, JSON.stringify([r.kc, r.gasto]));
  comprobar('1.9 reloj: 140 de 187 es zona moderada (75 %)', r.zona && r.zona.pct === 75 && r.zona.z === 'mod', JSON.stringify(r.zona));
  comprobar('1.9 reloj: en las pesas no se usa el pulso para las calorías', r.fuerzaKc);
  comprobar('1.9 reloj: el resumen muestra tu reloj y PandarIA avisa si lo marcaste fuerte y fue moderado', r.html && r.resumen, JSON.stringify([r.html, r.resumen]));
  comprobar('1.9 reloj: gratis ve sus datos; la interpretación es de Premium', r.gratis);
  comprobar('1.9 reloj: avisa que espera los datos solo si Health Connect está conectado', r.espera && r.sinHc, JSON.stringify([r.espera, r.sinHc]));
  comprobar('1.9 fase 5 sin errores', !a.errores.length, a.errores.join(' | '));
}

/* ---------- 1.9.2: idiomas, unidades del país y Contacta al creador ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); const out={};
    window.PF_REGION='US'; unidadesIniciales(); out.us=[S.settings.unit,S.settings.uLong,S.settings.uAgua];
    window.PF_REGION='UY'; unidadesIniciales(); out.uy=[S.settings.unit,S.settings.uLong,S.settings.uAgua];
    S.settings.unit='lb'; S.settings.uLong='in'; S.settings.uAgua='oz';
    out.peso=pesoTxt(80); out.pesoDe=pesoDe(176.4); out.alt=altTxt(180); out.agua=aguaTxt(500); out.aguaL=aguaLTxt(2500); out.aguaDe=aguaDe(17);
    // perfil en pies y pulgadas
    openLayer('profile',{}); const h=document.getElementById('pf_hft'), i=document.getElementById('pf_hin'), w=document.getElementById('pf_weight');
    out.form=!!h&&!!i&&!document.getElementById('pf_height'); if (h){ h.value='5'; i.value='11'; w.value='176'; } const d={}; readProfileForm(d,'pf'); out.leido=[d.height,Math.round(d.weight*10)/10];
    out.rango=fueraDeRango('weight',500); closeLayer();
    // medidas: se guardan en kg y cm aunque se escriban en lb e in
    openLayer('measure',{}); document.getElementById('m_peso').value='165'; document.getElementById('m_cintura').value='32'; S.measures=[]; A.mSave();
    const m=S.measures[S.measures.length-1]||{}; out.medida=[Math.round(m.peso*10)/10, m.cintura];
    // metas en las unidades de cada tipo
    out.meta=[metaU('peso'),metaU('cintura'),Math.round(metaDe('peso',150)*10)/10];
    S.settings.unit='kg'; S.settings.uLong='cm'; S.settings.uAgua='ml'; out.metrico=[pesoTxt(80),altTxt(180),aguaLTxt(2500)];
    // idiomas: registro y tercer argumento de tx
    out.idiomas=Object.keys(IDIOMAS).join(','); S.settings.lang='xx'; out.desconocido=LANG(); S.settings.lang='es';
    out.tx=[tx('a','b',{pt:'c'}), (S.settings.lang='en', tx('a','b',{pt:'c'})), (S.settings.lang='pt', tx('a','b',{pt:'c'})), tx('Entreno','Workout')]; S.settings.lang='es';
    // 1.9.5: portugués de Brasil
    S.settings.lang='pt'; applyLang(); out.pt=[fmtNum(1234.5), trS('Pecho'), trS('Hace 3 días'), trS('2 cucharadas'), DIAS_N(0), String(calOff(new Date(2026,10,1))), tx('2 x','b',{pt:'2 y'}), ALIM.BR01&&ALIM.BR01.taco?'taco':'', alimSearch('feijão').slice(0,1).map(f=>f.n).join()];
    delete S.settings.betaVisto; A.setLang('pt'); const bv1=!!(S.settings.betaVisto&&S.settings.betaVisto.pt); A.setLang('es'); const t0=S.settings.betaVisto.pt; A.setLang('pt'); out.beta=[bv1, S.settings.betaVisto.pt===t0, typeof avisoBeta]; A.setLang('es'); window.navigator.__defineGetter__('languages',()=>['pt-BR','pt']); const s0=S.settings.lang; S.settings.lang='es'; idiomaInicial(); out.ptAuto=S.settings.lang; S.settings.lang='es'; applyLang();
    // contacto: correo ordenado y como mucho uno al día
    const c=contactoCorreo(['idioma','nutricion'],'Hola, una idea'); out.asunto=c.asunto; out.cuerpo=/Apartados: Nutrición, Idioma y traducción/.test(c.cuerpo)&&/Hola, una idea/.test(c.cuerpo)&&/Versión: /.test(c.cuerpo)&&c.url.startsWith('mailto:lunadoggybrustudios@gmail.com?subject=');
    delete S.contactoDia; A.contacto('idioma'); out.abre=LAYERS.length&&LAYERS[LAYERS.length-1].t==='contacto'&&pkP().sel.join()==='idioma';
    A.ctEnviar(); out.pideMsg=LAYERS[LAYERS.length-1].t==='contacto';
    document.getElementById('ct_msg').value='Me gustaría una opción para copiar comidas'; let fue=''; window.abrirMailto=u=>{ fue=u; };
    A.ctEnviar(); out.enviado=S.contactoDia===dayKey()&&fue.startsWith('mailto:'); A.contacto(); out.limite=!LAYERS.some(l=>l.t==='contacto');
    return JSON.stringify(out); })()`));
  a.cerrar();
  comprobar('1.9.2 unidades: EE. UU. empieza en libras, pulgadas y onzas; Uruguay en kilos, cm y ml', r.us.join() === 'lb,in,oz' && r.uy.join() === 'kg,cm,ml', JSON.stringify([r.us, r.uy]));
  comprobar('1.9.2 unidades: conversiones de peso, altura y agua', r.peso === '176,4 lb' && r.pesoDe === 80.01 && r.alt === '5 ft 11 in' && r.agua === '17 oz' && r.aguaL === '85 oz' && r.aguaDe === 503, JSON.stringify([r.peso, r.pesoDe, r.alt, r.agua, r.aguaL, r.aguaDe]));
  comprobar('1.9.2 unidades: el perfil pide pies y pulgadas y guarda cm y kg', r.form && r.leido[0] === 180 && r.leido[1] === 79.8, JSON.stringify([r.form, r.leido]));
  comprobar('1.9.2 unidades: el aviso de valor imposible sale en libras', /lb/.test(r.rango || ''), r.rango);
  comprobar('1.9.2 unidades: las medidas escritas en lb e in se guardan en kg y cm', r.medida[0] === 74.8 && r.medida[1] === 81.3, JSON.stringify(r.medida));
  comprobar('1.9.2 unidades: las metas usan la unidad de cada tipo', JSON.stringify(r.meta) === '["lb","in",68]', JSON.stringify(r.meta));
  comprobar('1.9.2 unidades: en métrico todo sigue igual', JSON.stringify(r.metrico) === '["80 kg","180 cm","2,5 L"]', JSON.stringify(r.metrico));
  comprobar('1.9.5 portugués: coma decimal, traducciones, porciones, domingos, calendario desde domingo, tx, comidas TACO y búsqueda en portugués', JSON.stringify(r.pt) === JSON.stringify(['1.234,5','Peito','Há 3 dias','2 colheres de sopa','domingos','0','2 y','taco','Porotos carioca cocidos']), JSON.stringify(r.pt));
  comprobar('1.9.5 portugués: con el teléfono en portugués, una instalación nueva empieza en portugués', r.ptAuto === 'pt', r.ptAuto);
  comprobar('1.9.5 portugués: al elegir un idioma en beta sale el aviso una sola vez', JSON.stringify(r.beta) === '[true,true,"function"]', JSON.stringify(r.beta));
  comprobar('1.9.2 idiomas: registro, idioma desconocido vuelve a español y tx con tercer idioma', r.idiomas === 'es,en,pt' && r.desconocido === 'es' && r.tx.join() === 'a,b,c,Treino', JSON.stringify([r.idiomas, r.desconocido, r.tx]));
  comprobar('1.9.2 contacto: asunto filtrable con versión e idioma', /^\[PandarIA Fit [\d.]+ · es\] Sugerencias: Nutrición, Idioma y traducción$/.test(r.asunto) && r.cuerpo, r.asunto);
  comprobar('1.9.2 contacto: abre con el apartado elegido, pide mensaje y limita a 1 al día', r.abre && r.pideMsg && r.enviado && r.limite, JSON.stringify([r.abre, r.pideMsg, r.enviado, r.limite]));
  comprobar('1.9.2 sin errores', !a.errores.length, a.errores.join(' | '));
}

/* ---------- 1.9.3: bienvenida nueva y discos en libras ---------- */
for (const lang of ['es', 'en']) {
  const a = abrir();
  await espera(1200);
  const w = a.w, ev = c => w.eval(c), txt = () => ev(`document.querySelector('#layers').textContent.replace(/\\s+/g,' ')`);
  const es = new Set(); const mira = paso => { if (lang !== 'en') return; ev(`trTree(document.querySelector('#layers'))`); const t = txt().replace(/LunaDoggyBru Studios|PandarIA Fit|Español|Hola|Olá|Português \(Brasil\)/g, ''); const m = t.match(/[^.!?]*(?:[áéíóúñ¿¡]|\b(?:días|tus|para|con|del|las|los|una)\b)[^.!?]*/gi); if (m) m.slice(0, 3).forEach(x => es.add(paso + ': ' + x.trim().slice(0, 90))); };
  const r = {};
  r.abre = ev(`LAYERS.length && LAYERS[LAYERS.length-1].t`) === 'onboard';
  ev(`S.settings.lang=${JSON.stringify(lang)}; applyLang(); window.isPremium=()=>false; pkP().premPaso=null; refreshTop();`);
  const paso = () => ev(`pkP().paso`);
  const sig = () => ev(`A.obNext()`);
  r.primero = paso(); mira('idioma'); sig();
  mira('hola'); sig(); r.ia = paso(); mira('ia'); sig();
  ev(`document.getElementById('ob_name').value='Ana'`); sig(); r.unidades = paso(); mira('unidades');
  ev(`A.obUnidad('unit|lb'); A.obUnidad('uLong|in'); A.obUnidad('uAgua|oz')`); r.uImp = ev(`uP()+uL()+uA()`);
  ev(`A.obUnidad('unit|kg'); A.obUnidad('uLong|cm'); A.obUnidad('uAgua|ml')`); r.uMet = ev(`uP()+uL()+uA()+'|'+!!document.querySelector('#layers [data-v="unit|kg"].on')`); sig(); r.edad = paso();
  ev(`document.getElementById('ob_age').value='30'; A.obSet('sex|m'); A.obSet('embarazo|1')`); r.embOn = ev(`!!pkP().pf.embarazo && /dando el pecho|breastfeeding/.test(document.querySelector('#layers').textContent)`); mira('edad');
  ev(`A.obSet('embarazo|')`); r.embOff = ev(`!pkP().pf.embarazo && pkP().pf.age===30`); sig(); r.cuerpo = paso();
  ev(`document.getElementById('ob_height').value='165'; document.getElementById('ob_weight').value='60'; A.obSet('fitness|activo'); A.obLevel('intermedio')`); mira('cuerpo'); sig();
  ev(`A.obSet('dias|4'); A.obSet('min|45'); A.obPreset('3')`); mira('semana'); sig();
  ev(`A.obInj('rodilla')`); mira('lesiones'); sig();
  sig(); r.sinObj = paso() === 'objetivos';
  ev(`A.obObj('grasa'); A.obSec('agua'); A.obSec('dormir'); A.obSec('ayuno')`); r.sec = ev(`pkP().sec.join()`); mira('objetivos'); sig();
  r.analisis = paso() === 'analisis'; r.aplicado = ev(`JSON.stringify([S.profile.weight,S.profile.height,S.settings.obDias,S.settings.obMin,S.settings.objetivo,nut().goal,S.settings.level,(S.profile.injuries||[]).join()])`);
  mira('analisis');
  await espera(5200);
  r.partida = paso(); const tp = txt(); r.tp = tp.slice(0, 900); mira('partida');
  r.cartas = /4 (días: torso y pierna|days: upper and lower body)/.test(tp) && !/kcal/.test(tp) && /(tus calorías y tu proteína|your daily calories and protein)/.test(tp) /* 2.0: en gratis, con candado */ && /(rodilla|knee)/i.test(tp) && /(agua|water)/i.test(tp) && /(Con Premium|With Premium)/.test(tp);
  sig(); r.premium = paso(); const tq = txt(); r.premTxt = /(Seguir gratis|Continue free)/.test(tq) && /(Ver Premium|See Premium)/.test(tq) && /(Calorías que se corrigen|Calories that adjust)/.test(tq); mira('premium');
  sig(); r.listo = paso(); mira('listo');
  ev(`A.obEnd('propia')`); await espera(300);
  r.fin = ev(`S.settings.onboarded===true && S.settings.partidaVista===true && !LAYERS.some(l=>l.t==='onboard')`);
  // menores de 18 no siguen
  ev(`openLayer('onboard',{pf:{injuries:[]},paso:'edad'}); refreshTop(); document.getElementById('ob_age').value='16'; A.obNext();`);
  r.menor = paso() === 'menor' && !ev(`obPasos(pkP()).includes('cuerpo')`); mira('menor'); ev(`closeLayer()`);
  // quien ya usaba la app ve una vez su punto de partida
  ev(`S.settings.partidaVista=false; delete S.dismissed.partida;`); r.aviso = ev(`/(Ver mi punto de partida|See my starting point)/.test(banners())`);
  ev(`A.verPartida()`); r.capa = ev(`LAYERS[LAYERS.length-1].t==='partida' && S.settings.partidaVista===true`); mira('partida-capa'); ev(`closeLayer()`);
  // embarazo: sin dietas para bajar ni ayunos
  r.emb = JSON.parse(ev(`(()=>{ S.profile.embarazo='1'; const c=calcNutrition(); let aviso=false; const cb=window.confirmBox; window.confirmBox=o=>{ aviso=/(embarazo|pregnancy)/.test(o.text); }; const tt=window.toast; window.toast=m=>{ if (/(embarazo|pregnancy)/i.test(m)) aviso=true; }; /* auditoría 2: con embarazo el ayuno se bloquea con un aviso */ fastRiesgoAntes(()=>{}); window.confirmBox=cb; window.toast=tt; const o=[c.goal, aviso, embarazada()]; S.profile.sex='h'; o.push(embarazada()); S.profile.sex='m'; delete S.profile.embarazo; return JSON.stringify(o); })()`));
  // discos en libras
  r.lb = JSON.parse(ev(`(()=>{ S.settings.unit='lb'; S.settings.minPlateLb=2.5; plateCalc(225/2.20462); const t=document.querySelector('#modals').textContent; closeModal(); const inc=incFor(getEx('press_banca')); S.settings.unit='kg'; return JSON.stringify([/Cada lado: 45 \\+ 45 lb|Each side: 45 \\+ 45 lb/.test(t), /(Barra|Bar) 45 lb/.test(t), Math.round(inc*2.20462*100)/100]); })()`));
  a.cerrar();
  const L = lang === 'en' ? ' (inglés)' : '';
  comprobar('1.9.4 bienvenida' + L + ': tras el nombre se eligen las unidades (y se pueden pasar a métricas)', r.unidades === 'unidades' && r.uImp === 'lbinoz' && r.uMet === 'kgcmml|true', JSON.stringify([r.unidades, r.uImp, r.uMet]));
  comprobar('1.9.3 bienvenida' + L + ': se abre sola en la pantalla de idioma y pasa por qué es PandarIA, edad y cuerpo', r.abre && r.primero === 'idioma' && r.ia === 'ia' && r.edad === 'edad' && r.cuerpo === 'cuerpo', JSON.stringify([r.abre, r.ia, r.edad, r.cuerpo]));
  comprobar('1.9.3 bienvenida' + L + ': la casilla de embarazo solo aparece con mujer y se puede quitar', r.embOn && r.embOff, JSON.stringify([r.embOn, r.embOff]));
  comprobar('1.9.3 bienvenida' + L + ': pide objetivo principal y como mucho 2 más', r.sinObj && r.sec === 'agua,dormir', JSON.stringify([r.sinObj, r.sec]));
  comprobar('1.9.3 bienvenida' + L + ': antes del análisis guarda perfil, semana, nivel y objetivo', r.analisis && r.aplicado === '[60,165,4,45,"grasa","bajar","intermedio","rodilla"]', r.aplicado);
  comprobar('1.9.3 bienvenida' + L + ': el análisis termina solo y el punto de partida usa sus datos', r.partida === 'partida' && r.cartas, JSON.stringify([r.partida, r.cartas, r.tp]));
  comprobar('1.9.3 bienvenida' + L + ': Premium frente a gratis con «Seguir gratis» y luego listo', r.premium === 'premium' && r.premTxt && r.listo === 'listo', JSON.stringify([r.premium, r.premTxt, r.listo]));
  comprobar('1.9.3 bienvenida' + L + ': al terminar queda hecha y no vuelve a salir el punto de partida', r.fin);
  comprobar('1.9.3 bienvenida' + L + ': menores de 18 no siguen', r.menor);
  comprobar('1.9.3 punto de partida' + L + ': quien ya usaba la app lo ve una vez', r.aviso && r.capa, JSON.stringify([r.aviso, r.capa]));
  comprobar('1.9.3 embarazo' + L + ': sin déficit, aviso antes de ayunar y solo con mujer', JSON.stringify(r.emb) === '["mantener",true,true,false]', JSON.stringify(r.emb));
  comprobar('1.9.3 discos en libras' + L + ': barra de 45 lb, 45 + 45 por lado y saltos de 5 lb', r.lb[0] && r.lb[1] && r.lb[2] === 5, JSON.stringify(r.lb));
  if (lang === 'en') comprobar('1.9.3 bienvenida en inglés sin restos en español', !es.size, [...es].slice(0, 6).join(' | '));
  comprobar('1.9.3 sin errores' + L, !a.errores.length, a.errores.join(' | '));
}

/* ---------- 1.8: copias de seguridad de cada versión publicada (de la 0.7 a la actual) ---------- */
{
  const dirC = new URL('./copias/', import.meta.url), fallosC = [];
  const files = fs.existsSync(dirC) ? fs.readdirSync(dirC).filter(f => /^copia-[\d.]+\.json$/.test(f)) : [];
  for (const fn of files) {
    const raw = fs.readFileSync(new URL(fn, dirC), 'utf8'), d0 = JSON.parse(raw);
    const a = abrir({ 'pandaria-fit-v1': raw }); await espera(1200);
    const st = JSON.parse(a.w.eval('JSON.stringify(S)'));
    const igual = k => JSON.stringify(st[k]) === JSON.stringify(d0[k]);
    let tabs = ''; for (const t of ['rutinas', 'explorar', 'nutricion', 'ayuno', 'historial', 'ajustes']) { try { a.w.eval(`TAB='${t}'; render();`); } catch (e) { tabs += t + ' '; } }
    a.w.eval(`S=DEF(); save(true); confirmBox=o=>o.ok(); importText(${JSON.stringify(raw)});`);
    const st2 = JSON.parse(a.w.eval('JSON.stringify(S)'));
    const mal = [!igual('routines') && 'rutinas', !igual('sessions') && 'entrenos', !igual('measures') && 'medidas', st.v !== a.w.eval('DATA_VER') && 'versión', tabs && 'pestañas: ' + tabs, a.errores.length && 'errores: ' + a.errores[0],
      JSON.stringify(st2.sessions) !== JSON.stringify(d0.sessions) && 'importar'].filter(Boolean);
    if (mal.length) fallosC.push(fn + ' → ' + mal.join(', '));
    a.cerrar();
  }
  comprobar(`1.8: las copias de seguridad de todas las versiones (${files.length}) se abren e importan sin perder nada`, files.length >= 10 && !fallosC.length, fallosC.join(' | ') || `solo ${files.length} copias`);
}

/* ---------- 1.8: 3 años de uso intenso: espacio y velocidad ---------- */
{
  const a = abrir();
  await espera(900);
  a.w.eval(AYUDAS());
  const r = JSON.parse(a.w.eval(`(()=>{ __reset(HOMBRE); const out={}; window.isPremium=()=>true; const D=86400000;
    const rs=[0,1,2].map(i=>newRoutine({name:'R'+i,items:['press_banca','sentadilla','remo_barra','press_militar','peso_muerto','curl_barra'].map(id=>buildItem(id,'musculo',3))})); S.routines=rs; S.plan={days:[1,3,5],order:rs.map(r=>r.id)};
    const n=nut(); nd(); n.waterLog={};
    for (let d=3*365; d>=1; d--){ const t=Date.now()-d*D, k=dayKey(t);
      if ([1,3,5].includes(new Date(t).getDay())){ const r=rs[d%3]; S.sessions.push({id:'s'+d,routineId:r.id,routineName:r.name,start:t-3600000,end:t,intensity:7,checkin:{sleep:2,energy:1,sore:2},items:r.items.map(it=>({exId:it.exId,note:'',sets:[1,2,3].map(()=>({t:'n',kg:60,reps:10,done:true,rir:2}))})),prs:[],vol:5400}); }
      n.diario[k]=[1,2,3,4,5,6].map(j=>({id:'d'+j,fid:'09003',n:'Manzana con piel',gr:150,m:'desayuno',t:t+j*3600000,k:78,p:0.5,c:20,g:0.3,f:3,a:15,na:2}));
      n.water[k]=2400; n.waterLog[k]=[1,2,3,4,5,6,7,8].map(j=>({t:t+j*3600000,ml:300}));
      if (d%7===0) S.measures.push({id:'m'+d,date:t,peso:80+Math.sin(d/30)});
      n.fast.history.push({start:t-16*3600000,end:t,goalH:16,ok:true}); }
    n.fast.history=n.fast.history.slice(-400);
    save(true); const antes=usoDatos().c; S.compactado=null; compactarDatos(); save(true); out.antesMB=Math.round(antes/1048576*100)/100; out.despuesMB=Math.round(usoDatos().c/1048576*100)/100;
    out.ms={}; for (const t of ['rutinas','explorar','nutricion','ayuno','historial','ajustes']){ TAB=t; const t0=performance.now(); render(); out.ms[t]=Math.round(performance.now()-t0); }
    const t1=performance.now(); A.guiaAbrir(); out.ms.panda=Math.round(performance.now()-t1); closeModal();
    const t2=performance.now(); A.estadoVer(); out.ms.estado=Math.round(performance.now()-t2);
    return JSON.stringify(out); })()`));
  a.cerrar();
  const lento = Object.entries(r.ms).filter(([, v]) => v > 1500);
  console.log(`3 años de uso: ${r.antesMB} MB → ${r.despuesMB} MB tras compactar · pantallas (ms): ${Object.entries(r.ms).map(([k, v]) => k + ' ' + v).join(', ')}`);
  comprobar('1.8: 3 años de uso intenso caben con margen (menos del 70 % del espacio)', r.despuesMB < 3.5, `${r.despuesMB} MB`);
  comprobar('1.8: con 3 años de datos cada pantalla se dibuja en menos de 1,5 s (en el simulador, más lento que un teléfono)', !lento.length, JSON.stringify(lento));
}


/* ---------- 1.9.4: Ajustes nuevos, tu tarjeta, foto de perfil y Hazte Premium ---------- */
{
  const a = abrir();
  await espera(1200);
  const w = a.w, ev = c => w.eval(c);
  try { w.eval(fs.readFileSync('www/premium.js', 'utf8')); } catch (e) {}
  await espera(300);
  const r = {};
  ev(`while(LAYERS.length) LAYERS.pop(); document.querySelector('#layers').innerHTML=''; S.settings.onboarded=true; S.settings.cloudIntro=true; S.profile={name:'',injuries:[]}; save(true); window.isPremium=()=>false; TAB='ajustes'; render();`);
  const vista = () => ev(`document.querySelector('#view').textContent.replace(/\\s+/g,' ')`);
  let t = vista();
  r.sinNombre = /Sin nombre/.test(t) && /Cuenta gratuita/.test(t);
  r.orden = ['Sin nombre', 'Hazte Premium', 'Entrenamiento'].map(x => t.indexOf(x)).every((v, i, A) => v >= 0 && (!i || v > A[i - 1])) && !/Mis datos personales|Mi cuenta/.test(t);
  r.sinTarjetaVieja = !/Desbloquea PandarIA completo/.test(t);
  ev(`window.isPremium=()=>true; render();`); t = vista();
  r.premium = /Cuenta Premium/.test(t) && !/Hazte Premium/.test(t);
  ev(`S.profile.name='Ana'; S.profile.age=30; render(); A.verTarjeta()`);
  const tj = ev(`document.querySelector('#layers').lastElementChild.textContent.replace(/\\s+/g,' ')`);
  r.tarjeta = /Ana/.test(tj) && /30 años/.test(tj) && /Cuenta Premium/.test(tj) && ['Mi cuenta', 'Mis datos personales', 'PandarIA Premium'].map(x => tj.indexOf(x)).every((v, i, A) => v > 0 && (!i || v > A[i - 1])) && ev(`document.querySelectorAll('#layers .layer:last-child input,#layers .layer:last-child textarea').length`) === 0;
  ev(`A.ajGrupo('cuenta')`); r.desdeTarjeta = ev(`LAYERS[LAYERS.length-1].t==='ajGrupo' && LAYERS.length===2`); ev(`closeLayer()`);
  ev(`A.fotoMenu()`); r.menu1 = ev(`[...document.querySelectorAll('.sheet .mi')].map(b=>b.textContent.trim()).join('|')`); ev(`closeModal()`);
  ev(`fotoGuardar({foto:'data:image/jpeg;base64,QUJD',orig:'data:image/jpeg;base64,QUJD',pos:{z:1.5,cx:.5,cy:.4}})`);
  r.guardada = ev(`S.profile.foto==='data:image/jpeg;base64,QUJD' && S.profile.fotoPos.z===1.5`) && ev(`!!document.querySelector('#layers img[src^="data:image/jpeg"]')`);
  ev(`closeModal(); A.fotoMenu()`); r.menu2 = ev(`[...document.querySelectorAll('.sheet .mi')].map(b=>b.textContent.trim()).join('|')`); ev(`closeModal()`);
  ev(`fotoGuardar(null)`); r.borrada = ev(`!S.profile.foto && !S.profile.fotoOrig`); ev(`closeModal(); closeLayer()`);
  // la foto se conserva si se toca desde «Mis datos personales» y luego se guarda el perfil
  ev(`A.openProfile(); fotoGuardar({foto:'data:image/jpeg;base64,WFla',orig:'x',pos:{z:1,cx:.5,cy:.5}}); closeModal(); A.pfSave();`);
  r.perfilFoto = ev(`S.profile.foto==='data:image/jpeg;base64,WFla' && S.profile.name==='Ana'`);
  ev(`while(LAYERS.length) closeLayer(); window.isPremium=()=>false; A.openHazte()`);
  const hz = ev(`document.querySelector('#layers').lastElementChild.textContent.replace(/\\s+/g,' ')`);
  r.hazte = /gratis y lo será siempre/.test(hz) && /gymbro/.test(hz) && /una serie más/.test(hz) && (hz.match(/GRATIS/g) || []).length >= 7 && /(Elige tu plan)/.test(hz) && /No puedes pagarlo/.test(hz);
  // Mi cuenta: suscripción para Premium
  ev(`closeLayer(); window.isPremium=()=>true; A.ajGrupo('cuenta')`);
  r.cuentaSub = /Tu suscripción Premium/.test(ev(`document.querySelector('#layers').lastElementChild.textContent`)); ev(`closeLayer()`);
  // Día de calor en onzas
  ev(`S.settings.uAgua='oz'`); r.calorOz = ev(`(()=>{ const h=document.createElement('div'); TAB='nutricion'; render(); return /Suma [\\d.,]+ ?oz a la meta/.test(document.body.innerHTML) || !/Suma 500 ml/.test(document.body.innerHTML); })()`);
  r.calorTxt = ev(`aguaTxt(kb('agua.calor').ml)`);
  // copia de Drive: misma sección en cualquier idioma
  ev(`cloudCardHtml=()=>'<div class="sec" data-sec="Copia en Google Drive">'+tx('Copia en Google Drive','Google Drive backup')+'</div><div class="card">DRIVECARD</div>'; S.settings.lang='en'; applyLang(); TAB='ajustes'; render(); A.ajGrupo('cuenta')`);
  r.driveEnCuenta = /DRIVECARD/.test(ev(`document.querySelector('#layers').lastElementChild.textContent`)); ev(`closeLayer(); A.ajGrupo('acerca')`);
  r.driveFueraAcerca = !/DRIVECARD/.test(ev(`document.querySelector('#layers').lastElementChild.textContent`)); ev(`closeLayer()`);
  a.cerrar();
  comprobar('1.9.4 Ajustes: arriba «Sin nombre · Cuenta gratuita», luego Hazte Premium y los grupos (las secciones de la cuenta van dentro de la tarjeta)', r.sinNombre && r.orden && r.sinTarjetaVieja, JSON.stringify(r));
  comprobar('1.9.4 Ajustes: con Premium dice «Cuenta Premium» y no muestra «Hazte Premium»', r.premium);
  comprobar('1.9.4 tarjeta: nombre, edad, tipo de cuenta y dentro Mi cuenta › Mis datos personales › PandarIA Premium', r.tarjeta && r.desdeTarjeta, tj.slice(0, 300));
  comprobar('1.9.4 foto: menú hacer/elegir; con foto también recortar y eliminar; se guarda y se borra', r.menu1 === 'Elegir foto' && r.menu2 === 'Cambiar foto|Recortar o mover|Eliminar foto' && r.guardada && r.borrada, JSON.stringify([r.menu1, r.menu2, r.guardada, r.borrada]));
  comprobar('1.9.4 foto: ponerla en «Mis datos personales» y guardar el perfil no la pierde', r.perfilFoto);
  comprobar('1.9.4 Hazte Premium: gratis para siempre, el gymbro, comparación punto por punto y compra', r.hazte, hz.slice(0, 300));
  comprobar('1.9.4 Mi cuenta: con Premium aparece tu suscripción', r.cuentaSub);
  comprobar('1.9.4 Día de calor en onzas', /oz/.test(r.calorTxt) && !/ml/.test(r.calorTxt), r.calorTxt);
  comprobar('1.9.4 la copia de Drive va en Mi cuenta también en inglés (no en Acerca de)', r.driveEnCuenta && r.driveFueraAcerca, JSON.stringify([r.driveEnCuenta, r.driveFueraAcerca]));
}

/* ---------- Comparación con los resultados guardados ---------- */
if (ACTUALIZAR) {
  fs.writeFileSync(ESPERADO, JSON.stringify(resultados, null, 1) + '\n');
  console.log(`Guardados ${Object.keys(resultados).length} resultados en tests/resultados.json`);
} else if (!fs.existsSync(ESPERADO)) fallos.push('falta tests/resultados.json (ejecuta con --actualizar)');
else {
  const esp = JSON.parse(fs.readFileSync(ESPERADO, 'utf8'));
  for (const k of Object.keys(esp)) if (!(k in resultados)) fallos.push(`${k}: el caso ya no existe`);
  for (const [k, v] of Object.entries(resultados)) {
    if (!(k in esp)) { fallos.push(`${k}: caso nuevo sin resultado guardado`); continue; }
    const a = JSON.stringify(v), b = JSON.stringify(esp[k]);
    if (a !== b) { let i = 0; while (a[i] === b[i]) i++; fallos.push(`${k}: el resultado cambió\n   antes:  …${b.slice(Math.max(0, i - 60), i + 80)}…\n   ahora:  …${a.slice(Math.max(0, i - 60), i + 80)}…`); }
  }
}

console.log(`\n${casos.length} casos de algoritmos · ${comprobaciones.length} comprobaciones de datos`);
if (fallos.length) { console.log(`\n✗ ${fallos.length} fallo(s):\n- ` + fallos.join('\n- ')); process.exit(1); }
console.log('✓ Todo correcto');
