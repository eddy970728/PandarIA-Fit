// Auditoría nocturna 1.13 · versión ampliada del recorrido visual (más pantallas, vertical u horizontal).
// Uso: node tests/auditoria/capturas.mjs [carpeta] [ios|android] [vertical|horizontal]
// Basado en: 1.13 · Recorrido visual con capturas: abre las pestañas y pantallas de la app en un teléfono simulado (Chrome), en es/en/pt,
// saca una captura de cada una y busca fallos de interfaz que las pruebas de datos no ven:
//   · textos que se salen de la pantalla o quedan cortados («…» o recortados)
//   · botones tapados por la burbuja del panda o por la barra de abajo
//   · textos en español que quedan en inglés o portugués
// Uso: node tests/visual/capturas-ui.mjs [carpeta] [ios|android]     (necesita Playwright y Chrome)
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PW || '/opt/npm-tools/node_modules/playwright');
import fs from 'fs'; import path from 'path';
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const ORI = process.argv[4] || 'vertical';
const OUT = process.argv[2] || '/tmp/capturas-ui'; fs.mkdirSync(OUT, {recursive: true});
const PLAT = process.argv[3] || 'android';
const VP0 = PLAT === 'ios' ? {width: 393, height: 852} : {width: 412, height: 915};
const VP = process.env.VPW ? {width: +process.env.VPW, height: +process.env.VPH || 640} : ORI === 'horizontal' ? {width: VP0.height, height: VP0.width} : VP0;
const nav = await chromium.launch({executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox']});
const pag = await nav.newPage({bypassCSP: true, viewport: VP, deviceScaleFactor: 2, isMobile: true, hasTouch: true});
const errores = []; pag.on('pageerror', e => errores.push(String(e.stack || e.message).slice(0, 400)));
await pag.addInitScript(p => { window.PF_REGION = 'UY'; if (p === 'ios') document.addEventListener('DOMContentLoaded', () => document.documentElement.classList.add('native-ios'));
  // Auditoría: un Capacitor de mentira (cada plugin responde vacío) para poder cargar native.js, premium.js y watch.js,
  // que en el navegador no se cargan: así también se ven Salud, el reloj y Premium
  const plug = n => new Proxy({}, {get: (t, m) => m === 'then' ? undefined : m === 'addListener' ? (() => Promise.resolve({remove(){}})) : (() => Promise.resolve({}))});
  window.Capacitor = {isNativePlatform: () => true, getPlatform: () => p, Plugins: new Proxy({}, {get: (t, n) => plug(n)}), registerPlugin: n => plug(n)}; }, PLAT);
// Auditoría 2: fecha fija (lunes 7 dic 2026, 10:00) para que las capturas de una revisión y la siguiente se puedan comparar píxel a píxel
if (pag.clock && process.env.FECHA !== 'real') await pag.clock.setFixedTime(new Date(process.env.FECHA || '2026-12-07T10:00:00'));
await pag.goto('file://' + path.join(RAIZ, 'www/index.html'));
await pag.waitForFunction(() => typeof S === 'object' && typeof generateProgram === 'function' && document.getElementById('nav'));
for (const f of ['premium.js', 'native.js', 'watch.js']) await pag.addScriptTag({path: path.join(RAIZ, 'www', f)}).catch(e => errores.push('cargar ' + f + ': ' + e.message));
await pag.waitForTimeout(600);
await pag.evaluate(() => {
  window.isPremium = () => true; window.confetti = () => {}; window.sfx = () => {};
  S.settings.onboarded = true; S.settings.t1Visto = 1; S.settings.notif = Object.assign(S.settings.notif || {}, {asked: true});
  S.profile = Object.assign(S.profile || {}, {name: 'Eddy', age: 30, height: 178, weight: 80, sex: 'h', fitness: 'activo', injuries: []});
  S.measures.push({id: 'm0', date: Date.now() - 30 * DAY, peso: 81}, {id: 'm1', date: Date.now() - 2 * DAY, peso: 80});
  const prog = generateProgram({goal: 'musculo', days: 3, minutes: 60, level: LEVELS[1] || 1, priorities: [], equip: S.settings.equip});
  prog.forEach(d => S.routines.push(newRoutine({name: d.name, items: d.items, pandaria: true, goal: 'musculo', source: 'pandaria'})));
  S.plan = {days: [1, 3, 5], order: S.routines.map(r => r.id)};
  for (let k = 0; k < 8; k++){ const r = S.routines[k % S.routines.length]; const end = Date.now() - (1 + k * 2) * DAY;
    const items = r.items.map(it => { const ex = getEx(it.exId); return {exId: it.exId, note: '', sets: it.sets.filter(s => s.t !== 'c').map(s => ex.mode === 't' ? {t: 'n', time: 30, done: true} : {t: 'n', kg: ex.mode === 'p' ? 40 + k : null, reps: 10, done: true})}; });
    const s = {id: 's' + k, routineId: r.id, routineName: r.name, start: end - 3600000, end, intensity: 7, checkin: null, items}; s.vol = sessionVolume(s); s.prs = []; S.sessions.push(s); }
  // una sesión de Mi PandarIA hecha por tiempo (la que daba «null reps»)
  S.sessions.push({id: 'mp1', routineId: null, routineName: 'Mi PandarIA · Core exprés', start: Date.now() - 5 * 3600e3, end: Date.now() - 5 * 3600e3 + 360e3, intensity: 5, items: [{exId: 'plancha', sets: [{t: 'n', time: 40, done: true}]}, {exId: 'dead_bug', sets: [{t: 'n', time: 40, done: true}]}], prs: [], vol: 0});
  save && save(); render();
});
await pag.waitForTimeout(500);
// TEXTO=g|mg: el tamaño de letra de Ajustes (Grande o Muy grande)
if (process.env.TAP) await pag.evaluate(() => { window.__TAP = true; });
// TEMA=light|dark: tema de la app; CONTRASTE=1: textos con poco contraste con su fondo (WCAG: 4,5 a 1; 3 a 1 si la letra es grande)
if (process.env.TEMA) await pag.evaluate(t => { S.settings.theme = t; applyTheme(); render(); }, process.env.TEMA);
if (process.env.CONTRASTE) await pag.evaluate(() => { window.__CONTRASTE = true; });
if (process.env.TEXTO) { await pag.evaluate(t => { try{ A.setTexto(t); }catch(e){} }, process.env.TEXTO); await pag.waitForTimeout(300); }
const rId = await pag.evaluate(() => S.routines[0].id);
const SITIOS = [['tab', 'rutinas'], ['tab', 'nutricion'], ['tab', 'historial'], ['tab', 'mipandaria'], ['tab', 'ajustes'],
  ['scr', 'routine', {id: rId}], ['scr', 'exercise', {id: 'sentadilla'}], ['scr', 'session', {id: 's0'}], ['scr', 'session', {id: 'mp1'}],
  ['js', 'editor', `A.editRoutine ? A.editRoutine('${rId}') : openLayer('editor', {r: clone(findR('${rId}'))})`], ['scr', 'profile'], ['scr', 'hcMenu'], ['scr', 'reloj'], 
  ['js', 'compartir', `A.shareSession('s0')`], ['js', 'eliminar', `deleteRoutineAsk('${rId}')`], ['js', 'menu-rutina', `A.routineMenu && A.routineMenu('${rId}')`],
  ['js', 'entreno', `A.startWorkout('${rId}')`],
  ['js', 'ayuno', `NSEG='ayuno'; A.tab('nutricion')`], ['js', 'agua', `NSEG='agua'; A.tab('nutricion')`],
  ['js', 'compartir-semana', `A.periodoCompartir && A.periodoCompartir('semana')`],
  // ampliado para la auditoría
  ['js', 'buscar-alimento', `openLayer('alimBuscar',{m:'almuerzo',q:'pollo',tab:'todo',day:dayKey()})`],
  ['js', 'crear-alimento', `openLayer('alimNuevo',{d:{n:'',porl:'1 porción',porg:100,k:'',p:'',c:'',g:'',f:'',a:'',na:'',fl:'',animal:false}})`],
  ['js', 'cantidad', `amountModal(alimGet('05062'),{m:'almuerzo'})`],
  ['js', 'medidas', `A.addMeasure()`],
  ['js', 'liga', `openLayer('mpLiga',{})`],
  ['scr', 'aguaStats'],
  ['js', 'informe', `A.openReport ? A.openReport() : (A.weekReport && A.weekReport())`],
  ['js', 'nueva-rutina', `A.newRoutine && A.newRoutine()`],
  ['scr', 'explorar'],
  ['scr', 'premium'],
  ['js', 'ajustes-salud', `openLayer('hcMenu',{})`],
  ['scr', 'changelog']];
const hallazgos = [];
const ES = {en: /[ñ¿¡]|(?<![A-Za-zÀ-ÿ-])(de|del|el|los|las|tu|tus|con|para|una|que|por|más|sin|hoy|semana|días|entreno|entrenos|ejercicio|ejercicios|serie|series|rutina|rutinas|volumen|movilidad)(?![A-Za-zÀ-ÿ-])/i,
  pt: /[ñ¿¡]|(?<![A-Za-zÀ-ÿ-])(del|los|las|hoy|aquí|también|ahora|qué|entreno|entrenos|ejercicio|ejercicios|serie|series|rutina|rutinas|volumen|movilidad|pierna|piernas|espalda|y)(?![A-Za-zÀ-ÿ-])/i};
for (const lang of (process.env.LANGS ? process.env.LANGS.split(',') : ['es', 'en', 'pt'])){
  await pag.evaluate(l => A.setLang(l), lang); await pag.waitForTimeout(150);
  for (const [tipo, k, p] of SITIOS){
    await pag.evaluate(() => { S.active = null; MODALS.length = 0; renderModals(); LAYERS.length = 0; renderLayers(); TAB = 'rutinas'; render(); });
    try{
      if (tipo === 'tab') await pag.evaluate(k => A.tab(k), k);
      else if (tipo === 'scr') await pag.evaluate(([k, p]) => openLayer(k, p || {}), [k, p]);
      else await pag.evaluate(c => eval(c), p);
    }catch(e){ hallazgos.push(`${lang} ${k}: error al abrir · ${String(e.message).slice(0, 120)}`); continue; }
    await pag.waitForTimeout(650);
    const nombre = `${ORI.slice(0,1)}-${lang}-${k}${p && p.id ? '-' + p.id : ''}`.replace(/[^\w-]/g, '');
    await pag.screenshot({path: path.join(OUT, nombre + '.jpg'), type: 'jpeg', quality: 70});
    const r = await pag.evaluate(lang => {
      const W = innerWidth, H = innerHeight, out = [];
      const raiz = MODALS.length ? document.querySelector('#modals .scrim:last-child') : LAYERS.length ? document.querySelector('#layers .layer:last-child') : document.getElementById('view');
      const vis = el => { const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0.05 && el.getClientRects().length; };
      const txt = el => (el.innerText || '').replace(/\s+/g, ' ').trim();
      // textos que se salen por los lados
      raiz.querySelectorAll('*').forEach(el => { if (!vis(el) || el.children.length > 2) return; const b = el.getBoundingClientRect(); const t = txt(el);
        // auditoría 2: lo que está dentro de una fila que se desliza de lado (carruseles de Explorar, pestañas del buscador) no cuenta: se ve al deslizar
        const enCarrusel = (() => { for (let p = el.parentElement; p && p !== raiz.parentElement; p = p.parentElement){ const cs = getComputedStyle(p); if (/(auto|scroll)/.test(cs.overflowX) && p.scrollWidth > p.clientWidth + 2) return true; } return false; })();
        if (t && b.width > 0 && !enCarrusel && (b.right > W + 1 || b.left < -1)) out.push(['fuera', t.slice(0, 60)]); });
      // textos cortados (con «…» o recortados sin poder leerse)
      raiz.querySelectorAll('*').forEach(el => { if (!vis(el)) return; const cs = getComputedStyle(el); const t = txt(el); if (!t || el.children.length > 3) return;
        if (el.scrollWidth > el.clientWidth + 2 && (cs.textOverflow === 'ellipsis' || cs.overflow === 'hidden' || cs.overflowX === 'hidden') && cs.whiteSpace !== 'normal') out.push(['cortado', t.slice(0, 60)]); });
      // botones tapados por la burbuja del panda o por la barra de abajo
      const tapan = [document.getElementById('pfBub')].filter(x => x && vis(x) && !x.classList.contains('peek'));
      raiz.querySelectorAll('button,[data-a]').forEach(b => { if (!vis(b)) return; const r = b.getBoundingClientRect(); if (r.width < 4 || r.bottom < 0 || r.top > H) return;
        for (const c of tapan){ if (c.contains(b) || b.contains(c)) continue; const q = c.getBoundingClientRect();
          const ix = Math.max(0, Math.min(r.right, q.right) - Math.max(r.left, q.left)), iy = Math.max(0, Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top));
          if (ix * iy > Math.min(r.width * r.height, q.width * q.height) * 0.35 && c.id === 'pfBub' && !(r.width > W * 0.6 && r.height > 64)) out.push(['tapado por el panda', txt(b).slice(0, 40) || b.dataset.a]); } });
      // contraste del texto con el fondo opaco más cercano; solo con CONTRASTE=1
      if (window.__CONTRASTE){ const rgb = c => { const m = String(c).match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(',').map(x => parseFloat(x)); return {r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1}; };
        const lum = c => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
        const fondo = el => { for (let p = el; p; p = p.parentElement){ const c = rgb(getComputedStyle(p).backgroundColor); if (c && c.a > 0.9) return c; if (getComputedStyle(p).backgroundImage !== 'none') return null; } return rgb(getComputedStyle(document.body).backgroundColor); };
        raiz.querySelectorAll('*').forEach(el => { if (!vis(el)) return; const own = [...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim().length > 1); if (!own) return;
          const cs = getComputedStyle(el), c = rgb(cs.color), f = fondo(el); if (!c || !f || +cs.opacity < 0.99 || c.a < 0.99) return;
          const L1 = lum(c), L2 = lum(f), cr = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05), fs = parseFloat(cs.fontSize), grande = fs >= 24 || (fs >= 18.66 && +cs.fontWeight >= 700);
          if (cr < (grande ? 3 : 4.5)) out.push(['contraste', `${cr.toFixed(1)}:1 ${cs.color} sobre ${getComputedStyle(el).backgroundColor === 'rgba(0, 0, 0, 0)' ? 'fondo' : cs.backgroundColor} · ${txt(el).slice(0, 40)}`]); }); }
      // botones demasiado pequeños para el dedo (menos de 32 × 32 px de zona táctil); solo con TAP=1
      if (window.__TAP) raiz.querySelectorAll('button,[data-a],a[href],input[type=checkbox],select').forEach(b => { if (!vis(b)) return; const r = b.getBoundingClientRect(); if (r.width < 1 || r.bottom < 0 || r.top > H) return;
        if (b.closest('#nav')) return;
        // auditoría 2: la zona táctil incluye el ::before/::after invisible que la agranda (sin cambiar el dibujo)
        let ew = 0, eh = 0; for (const ps of ['::before', '::after']){ const c2 = getComputedStyle(b, ps); if (c2.content === 'none' || c2.position !== 'absolute') continue;
          const n = v => { const x = parseFloat(v); return isNaN(x) ? 0 : x; }; ew = Math.max(ew, -Math.min(0, n(c2.left)) - Math.min(0, n(c2.right))); eh = Math.max(eh, -Math.min(0, n(c2.top)) - Math.min(0, n(c2.bottom))); }
        if (r.width + ew < 32 || r.height + eh < 32) out.push(['pequeño', `${Math.round(r.width)}×${Math.round(r.height)} ${(txt(b) || b.getAttribute('aria-label') || b.dataset.a || b.tagName).slice(0, 36)}`]); });
      // la burbuja del panda fuera de la pantalla
      const bub = document.getElementById('pfBub'); if (bub && vis(bub) && !bub.classList.contains('peek')){ const q = bub.getBoundingClientRect(); if (q.right > W + 2 || q.left < -2 || q.bottom > H + 2) out.push(['panda fuera de la pantalla', '']); }
      return out;
    }, lang);
    const vacia = await pag.evaluate(() => { const raiz = MODALS.length ? document.querySelector('#modals .scrim:last-child') : LAYERS.length ? document.querySelector('#layers .layer:last-child') : document.getElementById('view'); const t = raiz ? raiz.innerText.trim() : ''; return t.length < 3; });
    if (vacia) hallazgos.push(`${lang} ${nombre}: pantalla vacía (no se abrió)`);
    for (const [tipo2, t] of r) hallazgos.push(`${lang} ${nombre}: ${tipo2} · ${t}`);
    if (lang !== 'es'){
      const textos = await pag.evaluate(() => { const raiz = MODALS.length ? document.querySelector('#modals .scrim:last-child') : LAYERS.length ? document.querySelector('#layers .layer:last-child') : document.getElementById('view');
        const o = []; const it = document.createTreeWalker(raiz, 4); let n; while ((n = it.nextNode())){ const t = n.nodeValue.replace(/\s+/g, ' ').trim(); if (t.length > 2) o.push(t); } return o; });
      for (const t of textos) if (ES[lang].test(t) && !/Anatomía del mal|Español|pão de queijo/.test(t)) hallazgos.push(`${lang} ${nombre}: en español · ${t.slice(0, 80)}`);
    }
  }
}
await nav.close();
const unicos = [...new Set(hallazgos)];
fs.writeFileSync(path.join(OUT, 'hallazgos.txt'), unicos.join('\n') + '\n' + (errores.length ? '\nERRORES JS:\n' + [...new Set(errores)].join('\n') : ''));
console.log(unicos.length + ' hallazgos · ' + errores.length + ' errores JS · capturas en ' + OUT);
unicos.slice(0, 80).forEach(h => console.log(' - ' + h));
