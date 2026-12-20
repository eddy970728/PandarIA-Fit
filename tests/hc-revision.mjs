// 1.11.1 · Revisión de Google Play (Health Connect): el aviso destacado sale ANTES del permiso del sistema, explica los 6 datos que se leen
// y lo que se guarda; «Ahora no» no pide nada; el panel explica los «—»; y un código de revisión v3 abre Premium en cualquier teléfono.
// Uso: node tests/hc-revision.mjs [código-v3-válido]   (sin código, se salta la parte de Premium)
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const leer = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const html = leer('www/index.html'), nat = leer('www/native.js'), prem = leer('www/premium.js');
const CODIGO = process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8').trim() : '';
const espera = ms => new Promise(r => setTimeout(r, ms));
async function app(lang, datos){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
    w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}});
    Object.defineProperty(w, 'crypto', {value: globalThis.crypto}); w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; }});
  const w = dom.window; await espera(300);
  const H = {pedidos: []}, d = datos || {};
  const ahora = Date.now(), iso = t => new Date(t).toISOString();
  const Health = {
    isAvailable: async () => ({available: true}),
    requestAuthorization: async o => { H.pedidos.push(o); return {}; },
    queryAggregated: async () => ({samples: d.pasos != null ? [{startDate: iso(new Date().setHours(0, 0, 0, 0)), value: d.pasos}] : []}),
    readSamples: async o => ({samples: (d[o.dataType] || []).map(([h, v]) => ({startDate: iso(ahora - h * 3600000), endDate: iso(ahora - h * 3600000 + 60000), value: v}))})
  };
  const plug = new Proxy({}, {get: (t, k) => k === 'then' ? undefined : (...a) => Promise.resolve(k === 'addListener' ? {remove(){}} : k === 'getId' ? {identifier: 'test-dev'} : {})});
  w.Capacitor = {isNativePlatform: () => true, getPlatform: () => 'android', Plugins: new Proxy({}, {get: (t, k) => k === 'Health' ? Health : plug}), registerPlugin: k => k === 'Health' ? Health : plug};
  try{ w.eval(nat); }catch(e){ errs.push('native ' + e.message); }
  try{ w.eval(prem); }catch(e){ errs.push('premium ' + e.message); }
  await espera(400);
  w.eval(`window.confetti=()=>{}; S.settings.onboarded=true; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true}); S.settings.lang='${lang}'; try{ applyLang(); }catch(e){} MODALS.length=0; renderModals();`);
  return {w, H, errs};
}
const res = []; let fallos = 0;
const ok = (n, c, info) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${info ? ' · ' + info : ''}`); if (!c) fallos++; };
const modal = w => { const m = w.document.querySelector('.modal'); return m ? m.textContent.replace(/\s+/g, ' ').trim() : ''; };
const pulsa = async (w, sel) => { const b = w.document.querySelector(sel); if (!b) return false; b.dispatchEvent(new w.MouseEvent('click', {bubbles: true})); await espera(300); return true; };

// 1.13.1: + entrenos (leer los de otras apps y guardar los de PandarIA como sesión de ejercicio)
for (const [lang, claves] of [['es', ['Pasos', 'Peso', 'Frecuencia cardíaca', 'en reposo', 'Sueño', 'RMSSD', 'Entrenos (sesiones de ejercicio)', 'GUARDA', 'sesión de ejercicio', 'publicidad']],
                              ['en', ['Steps', 'Weight', 'Heart rate', 'Resting heart rate', 'Sleep', 'RMSSD', 'Workouts (exercise sessions)', 'SAVES', 'exercise session', 'advertising']],
                              ['pt', ['Passos', 'Peso', 'Frequência cardíaca', 'em repouso', 'Sono', 'RMSSD', 'Treinos (sessões de exercício)', 'SALVA', 'sessão de exercício', 'publicidade']]]){
  const {w, H, errs} = await app(lang);
  w.eval('A.hcConnect()'); await espera(300);
  const t = modal(w);
  ok(`${lang}: el aviso sale antes del permiso del sistema`, t && H.pedidos.length === 0, t.slice(0, 60));
  const falta = claves.filter(k => !t.includes(k));
  ok(`${lang}: el aviso nombra los 7 datos (con los entrenos), lo que guarda y que no hay publicidad`, !falta.length, falta.join(', '));
  ok(`${lang}: sin texto cortado con «…»`, !/…/.test(t));
  await pulsa(w, '.modal [data-a="closeModal"]');
  ok(`${lang}: «Ahora no» no pide permisos`, H.pedidos.length === 0 && w.eval('MODALS.length') === 0, 'pedidos=' + H.pedidos.length);   // 1.13: la ventana se cierra con animación; cuenta la lista, no el dibujo
  w.eval('A.hcConnect()'); await espera(300); await pulsa(w, '.modal [data-a="cbm"]'); await espera(500);
  const p = H.pedidos[0] || {};
  ok(`${lang}: «Continuar» pide los 8 de lectura (2.0: + calorías activas y en reposo), los entrenos y los 4 de escritura`, (p.read || []).length === 9 && ['workouts','calories','basalCalories'].every(t => (p.read || []).includes(t)) && (p.write || []).length === 4, JSON.stringify(p));
  ok(`${lang}: sin errores`, !errs.length, errs.join(' | '));
}
// Panel con datos parciales: explica los «—»; con todo, no
{
  const {w} = await app('es', {pasos: 4200, weight: [[30, 81.5]], restingHeartRate: [[10, 58], [34, 60], [58, 61]]});
  w.eval('A.hcConnect()'); await espera(300); await pulsa(w, '.modal [data-a="cbm"]'); await espera(600);
  w.eval('A.hcMenu()'); await espera(600);
  const txt = w.document.querySelector('#layers .layer:last-child') ? w.document.querySelector('#layers .layer:last-child').textContent.replace(/\s+/g, ' ') : '';
  ok('panel: muestra los pasos, el peso y el pulso en reposo', /4[.,]?200/.test(txt) && /81[.,]5 kg/.test(txt) && /58 lpm/.test(txt), txt.slice(0, 200));
  ok('panel: sin sueño ni variabilidad explica qué quiere decir «—»', /quiere decir que Health Connect aún no tiene ese dato/.test(txt));
  ok('panel: el texto de arriba nombra sueño, variabilidad y (1.13.1) entrenos', /tu sueño, la variabilidad de tu pulso y tus entrenos/.test(txt));
  ok('panel: la variabilidad dice RMSSD', /RMSSD en milisegundos/.test(txt));
}
{
  const {w} = await app('es', {pasos: 9000, weight: [[30, 81.5]], restingHeartRate: [[10, 58], [34, 60]], sleep: [[3, 450], [27, 420]], heartRateVariability: [[9, 52], [33, 49]]});
  w.eval('A.hcConnect()'); await espera(300); await pulsa(w, '.modal [data-a="cbm"]'); await espera(600);
  w.eval('A.hcMenu()'); await espera(600);
  const txt = w.document.querySelector('#layers .layer:last-child').textContent.replace(/\s+/g, ' ');
  ok('panel con todos los datos: no sale la explicación de «—»', !/quiere decir que Health Connect/.test(txt) && /52 ms/.test(txt), txt.slice(0, 160));
}
// Código de revisión v3
if (CODIGO){
  const {w, errs} = await app('en');
  w.eval(`A.pfRegalo()`); await espera(300);
  const area = w.document.querySelector('#pfcode'); area.value = CODIGO;
  w.eval('A.pfActivate()'); await espera(800);
  ok('v3: el código de revisión activa Premium en un teléfono cualquiera', w.eval('isPremium()') === true, JSON.stringify(w.eval('premiumInfo()')));
  ok('v3: queda como revisión y con fecha de fin', w.eval('premiumInfo().kind') === 'review' && /^\d{4}-\d\d-\d\d$/.test(w.eval('premiumInfo().exp')));
  const {w: w2} = await app('en');
  w2.eval(`A.pfRegalo()`); await espera(300);
  const malo = CODIGO.slice(0, -3) + (CODIGO.slice(-3) === '222' ? '333' : '222');
  w2.document.querySelector('#pfcode').value = malo; w2.eval('A.pfActivate()'); await espera(800);
  ok('v3: un código alterado no vale', w2.eval('isPremium()') === false);
  ok('v3: sin errores', !errs.length, errs.join(' | '));
}
// Con Premium (código v3) y datos de Health Connect, el Estado del día se abre desde el panel y nombra el pulso en reposo y el sueño
if (CODIGO){
  const {w, errs} = await app('en', {pasos: 5000, restingHeartRate: [[10, 66], [34, 58], [58, 58], [82, 59], [106, 58]], sleep: [[3, 300], [27, 430]], heartRateVariability: [[9, 50]]});
  w.eval(`A.pfRegalo()`); await espera(300); w.document.querySelector('#pfcode').value = CODIGO; w.eval('A.pfActivate()'); await espera(800);
  w.eval('LAYERS.length=0; renderLayers(); A.hcConnect()'); await espera(300); await pulsa(w, '.modal [data-a="cbm"]'); await espera(600);
  w.eval('A.hcMenu()'); await espera(600);
  ok('Premium: el panel tiene la fila del Estado del día sin candado', !!w.document.querySelector('#layers .layer:last-child [data-a="estadoVer"]') && !/State of the day 🔒/.test(w.document.querySelector('#layers .layer:last-child').textContent));
  await pulsa(w, '#layers .layer:last-child [data-a="estadoVer"]'); await espera(400);
  const t = w.document.querySelector('#layers .layer:last-child').textContent.replace(/\s+/g, ' ');
  ok('Premium: el Estado del día usa el pulso en reposo y el sueño de Health Connect', /heart rate \d+ bpm above your average/i.test(t) && /you slept 5 h 00/i.test(t), t.slice(0, 220));
  ok('Premium: sin errores', !errs.length, errs.join(' | '));
}
console.log(res.join('\n')); console.log(fallos ? `\n${fallos} fallos` : '\nTodo bien');
process.exit(fallos ? 1 : 0);
