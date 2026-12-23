// 2.0 · Ronda 47 (23 dic 2026): lo que el iPhone manda al reloj sobre el ayuno en marcha (resumen del reloj y complicación):
// un ayuno LIBRE (sin meta) no puede salir con «16 h» de meta; uno con plan manda su meta; y el resumen, el apartado «ayuno» y el widget cuadran.
// Uso: node tests/ayuno-reloj-24.mjs
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const leer = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const html = leer('www/index.html'), nat = leer('www/native.js'), rel = leer('www/watch.js');
const espera = ms => new Promise(r => setTimeout(r, ms));
let n = 0; const mal = [];
const t = (c, m) => { n++; if (!c) mal.push(m); };
async function app(lang) {
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => { const m = String(e.message || e); if (!/Not implemented/.test(m)) errs.push(m.slice(0, 200)); });
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w) {
    w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); } });
  const w = dom.window; await espera(300);
  const R = { ctx: [] };
  const PFWatch = { estado: async () => ({ soportado: true, activo: true, emparejado: true, instalada: true, alcanzable: true }),
    contexto: async o => { R.ctx.push(JSON.parse(o.json)); return { enviado: true }; }, enVivo: async () => ({}), abrirReloj: async () => ({}), guardarEntreno: async () => ({ guardado: true }),
    addListener: () => ({ remove() {} }) };
  const plug = new Proxy({}, { get: (tt, k) => k === 'then' ? undefined : (...a) => Promise.resolve(k === 'addListener' ? { remove() {} } : {}) });
  w.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: new Proxy({}, { get: (tt, k) => k === 'PFWatch' ? PFWatch : plug }), registerPlugin: k => k === 'PFWatch' ? PFWatch : plug };
  w.eval(`window.confetti=()=>{}; window.speak=()=>{}; S.settings.onboarded=true; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true}); S.settings.lang='${lang}'; S.settings.checkin=false;
    S.profile=Object.assign(S.profile||{},{name:'E',age:29,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]}); save(); applyLang&&applyLang(); render();`);
  w.eval(nat); w.eval(rel); await espera(1200);
  return { w, R, errs };
}
for (const lang of ['es', 'en', 'pt']) {
  const { w, R, errs } = await app(lang);
  const H = 3600000;
  const poner = (plan, goalH) => { R.ctx.length = 0;
    w.eval(`nut().fast={plan:'${plan}',active:{start:Date.now()-5*${H},goalH:${goalH}},history:[],screened:true,blocked:false}; save(true);`); };
  for (const [plan, goal] of [['libre', 'null'], ['libre', '0'], ['16:8', '16'], ['14:10', '14'], ['18:6', '18']]) {
    poner(plan, goal); for (let i = 0; i < 40 && !R.ctx.length; i++) await espera(250);
    const c = R.ctx[R.ctx.length - 1];
    const esperado = +goal || 0;
    t(!!c, `${lang} ${plan}/${goal}: el reloj recibió contexto`);
    if (!c) continue;
    t(c.resumen.ayunoHoras === esperado, `${lang} ${plan}/${goal}: resumen.ayunoHoras=${c.resumen.ayunoHoras}, debía ser ${esperado}`);
    t(c.ayuno && c.ayuno.metaH === esperado, `${lang} ${plan}/${goal}: ayuno.metaH=${c.ayuno && c.ayuno.metaH}, debía ser ${esperado}`);
    t(!!c.resumen.ayunoInicio && Math.abs(c.resumen.ayunoInicio - c.ayuno.inicio) < 1, `${lang} ${plan}/${goal}: el inicio del resumen y del apartado ayuno coinciden`);
  }
  t(errs.length === 0, `${lang}: errores de la app: ${errs.slice(0, 2).join(' | ')}`);
}
console.log(mal.length ? mal.map(m => 'MAL ' + m).join('\n') + `\n✗ ${mal.length} fallos de ${n}` : `✓ Todo correcto · Ayuno en el reloj (ronda 47) · ${n} comprobaciones`);
process.exit(mal.length ? 1 : 0);
