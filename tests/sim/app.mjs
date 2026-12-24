// Abre PandarIA Fit en un navegador simulado con reloj y temporizadores propios,
// para poder vivir días y meses de uso en segundos.
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const idl = createRequire(import.meta.url)('jsdom/lib/jsdom/living/generated/utils.js');

// 1.10 · PLAT=ios: la app tal como se compila para iPhone (version-play.mjs + version-ios.mjs) y con PF_IOS activo
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
function htmlIos(raiz = new URL('../../', import.meta.url).pathname) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'pf-ios-'));
  fs.cpSync(path.join(raiz, 'www'), path.join(d, 'www'), { recursive: true });
  execFileSync(process.execPath, [path.join(raiz, 'scripts', 'version-play.mjs'), path.join(d, 'www', 'index.html')], { stdio: 'pipe' });
  execFileSync(process.execPath, [path.join(raiz, 'scripts', 'version-ios.mjs')], { cwd: d, stdio: 'pipe' });
  const R = { idx: fs.readFileSync(path.join(d, 'www', 'index.html'), 'utf8'), pre: fs.readFileSync(path.join(d, 'www', 'premium.js'), 'utf8'),
    nat: fs.readFileSync(path.join(d, 'www', 'native.js'), 'utf8'), wat: fs.readFileSync(path.join(d, 'www', 'watch.js'), 'utf8') };
  fs.rmSync(d, { recursive: true, force: true }); return R;   // 23 dic: sin borrarla, cada prueba dejaba 50 MB en /tmp
}
export const IOS = process.env.PLAT === 'ios';
const FUENTE = IOS ? htmlIos() : null;
// como en la versión web: la app y después premium.js (candados, pagos y licencias)
// Rama ios-liquid-glass · GLASS=1 (con PLAT=ios): carga también www/glass.js con un complemento PFGlass simulado,
// para comprobar que con la barra y los avisos nativos todo lo demás sigue funcionando igual
export const GLASS = IOS && process.env.GLASS === '1';
const GLASS_JS = GLASS ? fs.readFileSync(new URL('../../www/glass.js', import.meta.url), 'utf8') : '';
// Auditoría 2: PF_WWW=<carpeta> abre otra versión de la app (por ejemplo una vieja sacada de git) en vez de www/
const WWW = process.env.PF_WWW ? path.resolve(process.env.PF_WWW) + '/' : new URL('../../www/', import.meta.url).pathname;
// Auditoría 5 (1.13 / 1.13.1) · NATIVO=1: como la app instalada (Capacitor nativo) con native.js y, en iPhone, watch.js.
// Complementos simulados: Health (Salud / Health Connect: entrenos de otras apps en window.__WKS, lo que guarda la app en
// __HCS / __HCWK), PFWatch (reloj emparejado si RELOJ=1; las órdenes del reloj se mandan con window.__WL.mensaje) y el resto
// responde vacío.
export const NATIVO = process.env.NATIVO === '1', RELOJ = IOS && NATIVO && process.env.RELOJ === '1';
// 16 dic 2026 (Eddy: «los usuarios se actualizan al salir una versión nueva»): la app se puede montar desde cualquier carpeta
// (la de ahora o una versión vieja sacada de git con versionVieja()), y abrirApp({ html }) abre esa en vez de la de ahora.
function montar(wwwDir, fuente) {
  const nat = NATIVO ? (fuente ? fuente.nat : fs.readFileSync(wwwDir + 'native.js', 'utf8')) : '';
  const wat = NATIVO && IOS ? (fuente ? fuente.wat : fs.readFileSync(wwwDir + 'watch.js', 'utf8')) : '';
  const glass = GLASS && fs.existsSync(wwwDir + 'glass.js') ? fs.readFileSync(wwwDir + 'glass.js', 'utf8') : (GLASS ? GLASS_JS : '');
  return (fuente ? fuente.idx : fs.readFileSync(wwwDir + 'index.html', 'utf8')).replace(/<\/body>(?![\s\S]*<\/body>)/, () => `<script>${fuente ? fuente.pre : fs.readFileSync(wwwDir + 'premium.js', 'utf8')}</script>${glass ? `<script>${glass}</script>` : ''}${wat ? `<script>${wat}</script>` : ''}${nat ? `<script>${nat}</script>` : ''}</body>`);
}
const HTML = montar(WWW, FUENTE);
// 2.0 (Batería 4): los datos de alimentación (www/datos) se piden con fetch, como en la app. jsdom no trae fetch: este lo sirve
// desde el disco. Se leen y se interpretan una sola vez para todas las personas simuladas (la app no los modifica).
const DATOS_DIR = path.join(WWW, 'datos'); const DATOS_CACHE = new Map();
export function fetchDatos(u) {
  const m = String(u).match(/(?:^|\/)datos\/([\w.-]+)$/);
  if (!m || process.env.PF_SIN_DATOS) return Promise.reject(new TypeError('Failed to fetch'));
  const f = path.join(DATOS_DIR, m[1]);
  if (!DATOS_CACHE.has(f)) { if (!fs.existsSync(f)) return Promise.resolve({ ok: false, status: 404, json: async () => null, text: async () => '' });
    const txt = fs.readFileSync(f, 'utf8'); DATOS_CACHE.set(f, { txt, obj: null }); }
  const c = DATOS_CACHE.get(f);
  return Promise.resolve({ ok: true, status: 200, text: async () => c.txt, json: async () => (c.obj || (c.obj = JSON.parse(c.txt))) });
}
const VIEJAS = {};
// La app de una versión publicada (rama o etiqueta de git: v1.13, v1.14, v1.14.1…), lista para abrirApp({ html }). null si no está en git.
export function versionVieja(ref) {
  if (ref in VIEJAS) return VIEJAS[ref];
  const raiz = new URL('../../', import.meta.url).pathname; let dir = null;
  for (const r of [ref, 'origin/' + ref, 'github/' + ref]) {
    try { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'pf-ver-'));
      execFileSync('sh', ['-c', `git -C "${raiz}" archive "${r}" www scripts | tar -x -C "${d}"`], { stdio: 'pipe' });
      if (fs.existsSync(path.join(d, 'www', 'index.html'))) { dir = d; break; } } catch (e) {}
  }
  if (!dir) return (VIEJAS[ref] = null);
  try { return (VIEJAS[ref] = montar(path.join(dir, 'www') + '/', IOS ? htmlIos(dir + '/') : null)); } catch (e) { return (VIEJAS[ref] = null); }
}

export function rng(seed) { let s = seed >>> 0 || 1; return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// 2.0 · Batería 5: los archivos de la app (guardado en archivos) en memoria, como los del teléfono. Un mismo mapa se pasa a cada
// apertura de la misma persona (abrirApp({ archivos })) para que sobrevivan a cerrar y abrir, como en el teléfono.
export function memFondo(F) { return { tipo: 'mem', leer: async n => (F.has(n) ? F.get(n) : null), escribir: async (n, t) => { F.set(n, String(t)); }, borrar: async n => { F.delete(n); } }; }
export async function abrirApp({ t0, storage = {}, seed = 1, antes = null, launchUrl = null, html = null, archivos = null } = {}) {
  const errores = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => errores.push('jsdom: ' + String(e.message || e).slice(0, 300)));
  let cola = [], sig = 1;
  const dom = new JSDOM(html || HTML, {
    runScripts: 'dangerously', pretendToBeVisual: false, url: 'https://localhost/', virtualConsole: vc,
    beforeParse(w) {
      // 12 dic (auditoría de 1000): el reloj simulado avanza sin dejar correr las microtareas, así que los avisos de
      // MutationObserver (barra de vidrio) se acumulaban sin entregarse y agotaban la memoria. avanzar() los entrega a mano.
      { const MO = w.MutationObserver; w.__MOS = [];
        w.MutationObserver = class extends MO { constructor(cb){ super(cb); this.__cb = cb; w.__MOS.push(this); } }; }
      w.fetch = fetchDatos;
      if (archivos) w.__almMem = memFondo(archivos);
      w.PF_REGION = 'ES'; // 1.9.2: unidades métricas en las pruebas, aunque el navegador simulado sea de EE. UU.
      w.open = () => null;
      if (IOS) { w.PF_IOS = true; w.Capacitor = { getPlatform: () => 'ios', isNativePlatform: () => false, Plugins: {} }; }
      if (GLASS) {
        // complemento nativo simulado: barra (comprueba que nunca se muestre con algo encima), avisos (botón principal, como .btn.pri)
        // y menús (una opción al azar, a veces Cancelar)
        w.__GLASS = { barras: 0, visibles: 0, avisos: 0, menus: 0, ult: null };
        const PF = {
          info: async () => ({ glass: true, os: '26.1', barHeight: 62 }),
          setBar: async o => { w.__GLASS.barras++; w.__GLASS.ult = o;
            if (o.visible) { w.__GLASS.visibles++; try { if (w.eval('MODALS.length||LAYERS.length')) errores.push('glass: barra nativa visible con una ventana o pantalla encima'); } catch (e) {} }
            const ids = [...w.document.querySelectorAll('#nav button[data-v]')].map(b => b.dataset.v).join();
            if (o.items.map(i => i.id).join() !== ids) errores.push('glass: pestañas nativas distintas de las de la app');
            if (o.items.some(i => !i.title || !i.symbol)) errores.push('glass: pestaña sin texto o sin símbolo');
            return { shown: o.visible }; },
          setBarVisible: async () => ({}),
          icono: async () => ({ ok: true }),
          alert: async o => { w.__GLASS.avisos++; if (!o.title || !o.buttons || o.buttons.length < 2) errores.push('glass: aviso sin título o sin botones'); return { index: 0 }; },
          actions: async o => { w.__GLASS.menus++; const n = (o.buttons || []).length; if (!n || o.buttons[n - 1].style !== 'cancel') errores.push('glass: menú sin Cancelar al final'); return { index: Math.floor(w.Math.random() * n) }; },
          addListener: () => ({ remove() {} })
        };
        w.Capacitor.Plugins.PFGlass = PF;
        const Rect = w.Element.prototype.getBoundingClientRect;
        w.Element.prototype.getBoundingClientRect = function () { return this.id === 'nav' ? { left: 0, top: 760, width: 400, height: 80, right: 400, bottom: 840, x: 0, y: 760 } : Rect.call(this); };
        w.document.elementFromPoint = () => { const d = w.document; return d.querySelector('#modals .scrim:last-child') || d.querySelector('#layers .layer:last-child') || d.getElementById('nav'); };
      } // en el móvil abre la tienda; jsdom no lo implementa
      w.__T = t0;
      // 1.11: jsdom no reproduce audio; el reproductor de música de la app recibe un audio de mentira que avisa de play/pausa
      w.HTMLMediaElement.prototype.play = function () { this.__p = true; this.dispatchEvent(new w.Event('play')); return Promise.resolve(); };
      w.HTMLMediaElement.prototype.pause = function () { if (this.__p) this.dispatchEvent(new w.Event('pause')); this.__p = false; };
      w.HTMLMediaElement.prototype.load = function () {};
      const RD = w.Date;
      class FD extends RD { constructor(...a) { if (a.length === 0) super(w.__T); else super(...a); } static now() { return w.__T; } }
      w.Date = FD;
      // temporizadores con el reloj simulado
      w.setTimeout = (fn, ms, ...a) => { const id = sig++; cola.push({ id, t: w.__T + Math.max(0, +ms || 0), fn, a, d: Math.max(0, +ms || 0) }); return id; };
      w.setInterval = (fn, ms, ...a) => { const id = sig++; cola.push({ id, t: w.__T + Math.max(1, +ms || 1), fn, a, p: Math.max(1, +ms || 1) }); return id; };
      w.clearTimeout = w.clearInterval = id => { cola = cola.filter(x => x.id !== id); };
      w.requestAnimationFrame = fn => w.setTimeout(() => fn(w.__T), 16);
      w.cancelAnimationFrame = id => w.clearTimeout(id);
      const r = rng(seed); w.Math.random = r;
      // un lienzo 2D de mentira: acepta cualquier dibujo (los navegadores reales lo tienen siempre)
      const ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : /^create/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}, set: (t, k, v) => { t[k] = v; return true; } });
      w.HTMLCanvasElement.prototype.getContext = function () { ctx.canvas = this; return ctx; };
      w.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,';
      // 17 dic: jsdom no trae toBlob (compartir la imagen del historial); en el teléfono sí existe
      w.HTMLCanvasElement.prototype.toBlob = function (cb, type) { w.setTimeout(() => cb(new w.Blob([''], { type: type || 'image/png' })), 0); };
      // 17 dic: jsdom tampoco trae URL.createObjectURL (exportar copia desde Ajustes en la web); en el teléfono sí existe
      if (typeof w.URL.createObjectURL !== 'function') w.URL.createObjectURL = () => 'blob:sim';
      if (typeof w.URL.revokeObjectURL !== 'function') w.URL.revokeObjectURL = () => {};
      w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; w.Element.prototype.scrollTo = function () {};
      w.addEventListener('error', e => errores.push('error: ' + (e.message || e.error) + (process.env.DBGSTACK && e.error && e.error.stack ? ' @@ ' + String(e.error.stack).split('\n').slice(0, 4).join(' / ') : '')));
      w.addEventListener('unhandledrejection', e => errores.push('promesa: ' + String(e.reason && (e.reason.stack || e.reason)).slice(0, 300)));
      for (const [k, v] of Object.entries(storage)) w.localStorage.setItem(k, v);
      if (NATIVO) {
        const prev = (w.Capacitor && w.Capacitor.Plugins) || {};
        w.__WKS = []; w.__HCS = []; w.__HCWK = []; w.__PFW = { contexto: 0, enVivo: 0, abrir: 0, guardar: 0 }; w.__WL = {};
        const Health = {
          isAvailable: async () => ({ available: true }),
          requestAuthorization: async o => ({ readAuthorized: [...(o.read || [])], readDenied: [], writeAuthorized: [...(o.write || [])], writeDenied: [] }),
          checkAuthorization: async o => ({ readAuthorized: [...((o && o.read) || [])], readDenied: [], writeAuthorized: [...((o && o.write) || [])], writeDenied: [] }),
          queryAggregated: async () => ({ samples: [] }),
          readSamples: async o => ({ samples: o && o.dataType === 'heartRate' ? [140, 146, 151, 148].map(v => ({ startDate: o.startDate, endDate: o.startDate, value: v })) : [] }),
          queryWorkouts: async o => { const a = Date.parse(o.startDate), b = Date.parse(o.endDate); return { workouts: w.__WKS.filter(x => Date.parse(x.startDate) >= a && Date.parse(x.endDate) <= b) }; },
          saveSample: async o => { w.__HCS.push(o); return {}; },
          saveWorkout: async o => { w.__HCWK.push(Object.assign({}, o, { __prem: typeof w.isPremium === 'function' ? !!w.isPremium() : null })); return { guardado: true }; }
        };
        const EST = { soportado: true, emparejado: RELOJ, instalada: RELOJ, alcanzable: RELOJ };
        const PFWatch = {
          estado: async () => EST, contexto: async () => { w.__PFW.contexto++; return {}; }, enVivo: async () => { w.__PFW.enVivo++; return {}; },
          abrirReloj: async () => { w.__PFW.abrir++; return {}; }, guardarEntreno: async () => { w.__PFW.guardar++; return { guardado: RELOJ }; },
          addListener: (k, fn) => { w.__WL[k] = fn; return { remove() {} }; }
        };
        // 12 dic (bug de Eddy que la simulación no vio): los avisos del sistema se guardan para poder dispararlos (w.__AL: appUrlOpen,
        // resume, pause, nativeAction…) y la app puede abrirse con un enlace (getLaunchUrl), como al tocar un widget o la actividad en vivo
        w.__AL = {}; w.__LAUNCH = launchUrl;
        const vacio = new Proxy({}, { get: (t, k) => k === 'then' ? undefined : (...x) => {
          if (k === 'addListener' && typeof x[1] === 'function') (w.__AL[x[0]] = w.__AL[x[0]] || []).push(x[1]);
          if (k === 'getLaunchUrl') return Promise.resolve(w.__LAUNCH ? { url: w.__LAUNCH } : {});
          return Promise.resolve(k === 'addListener' ? { remove() {} } : {}); } });
        const plug = k => prev[k] || (k === 'Health' ? Health : k === 'PFWatch' ? PFWatch : vacio);
        w.Capacitor = { isNativePlatform: () => true, getPlatform: () => IOS ? 'ios' : 'android', Plugins: new Proxy({}, { get: (t, k) => plug(k) }), registerPlugin: k => plug(k) };
      }
      if (antes) antes(w);
    }
  });
  const w = dom.window;
  // avanza el reloj ejecutando lo que toque (los intervalos largos no se repiten miles de veces)
  const entregarMO = () => { for (const mo of w.__MOS || []) { try { const r = mo.takeRecords(); if (r.length) mo.__cb(r, mo); } catch (e) { errores.push('observador: ' + String(e).slice(0, 200)); } } };
  const avanzar = ms => {
    const fin = w.__T + ms;
    for (let n = 0; n < 5000; n++) {
      cola.sort((a, b) => a.t - b.t);
      const x = cola[0]; if (!x || x.t > fin) break;
      if (x.p) { x.t = (fin - x.t > 20 * x.p) ? fin : x.t + x.p; } else cola.shift();
      w.__T = Math.max(w.__T, Math.min(x.t, fin));
      try { x.fn(...(x.a || [])); } catch (e) { errores.push('temporizador: ' + String(e && (e.stack || e)).slice(0, 400)); }
      if (n % 20 === 19) entregarMO();
    }
    entregarMO();
    w.__T = fin;
  };
  await new Promise(r => setTimeout(r, 30));
  avanzar(2000);
  const ev = code => w.eval(code);
  // ejecuta una acción como un toque en pantalla: si el botón está visible lo pulsa; si no, llama a la acción
  const tocar = (a, v) => {
    const sel = v == null ? `[data-a="${a}"]` : `[data-a="${a}"][data-v="${String(v).replace(/"/g, '\\"')}"]`;
    const el = w.document.querySelector(sel);
    try { if (el) el.click(); else w.eval(`A[${JSON.stringify(a)}](${v == null ? '' : JSON.stringify(v)})`); } catch (e) { errores.push(`acción ${a}(${v}): ` + String(e && (e.stack || e)).slice(0, 400)); }
    avanzar(400);
    return !!el;
  };
  // dispara un aviso del sistema (como iOS o Android)
  const aviso = (k, x) => { for (const fn of (w.__AL && w.__AL[k]) || []) { try { fn(x); } catch (e) { errores.push(`aviso ${k}: ` + String(e && (e.stack || e)).slice(0, 300)); } } avanzar(1500); };
  const texto = () => ['#view', '#layers', '#modals', '#nav'].map(s => { const e = w.document.querySelector(s); return e ? e.textContent : ''; }).join(' \n ');
  return { w, ev, avanzar, tocar, texto, errores, aviso, pendientes: () => cola.length,
    // auditoría 4: el recorrido de botones guarda qué temporizadores había y, al volver atrás, quita los que dejaron los botones
    timers: () => new Set(cola.map(x => x.id)), soloTimers: ids => { cola = cola.filter(x => ids.has(x.id)); },
    // 1.13.2 (auditoría de 500): la simulación mueve la hora del día hacia atrás (agua a las 11 h y el entreno a las 10 h). En el teléfono
    // los temporizadores siguen un reloj que nunca retrocede; aquí quedaban «en el futuro» y, por ejemplo, la clase guiada no avanzaba sola.
    // Esto los vuelve a poner a su distancia normal de la hora actual.
    monotono: () => { for (const x of cola) { const lim = w.__T + (x.p || x.d || 0); if (x.t > lim) x.t = lim; } },
    // jsdom (nwsapi) guarda los resultados de hasta 1000 selectores con su árbol aunque ya no esté en pantalla (los navegadores no): se vacía de vez en cuando
    purgar: () => { const d = idl.implForWrapper(w.document); for (const n of [d._nwsapi, d._nwsapiDontThrow]) if (n) { n.selectResolvers && n.selectResolvers.clear(); n.matchResolvers && n.matchResolvers.clear(); } }, // 13 dic: antes de cerrar se dejan terminar las promesas pendientes (si no, al resolverse con la página ya cerrada
    // daban «promesa sin capturar … querySelector» en la simulación, que en un teléfono no pasa)
    cerrar: async () => { for (let k = 0; k < 8; k++) await new Promise(r => setImmediate(r)); w.__cerrada = true; w.close(); } };
}

// texto que nunca debería verse en pantalla
export const RAROS = /\bNaN\b|\bundefined\b|\bInfinity\b|\[object|\bnull\b(?! *(?:kg|%))|-Infinity|\{\{|\$\{/;
