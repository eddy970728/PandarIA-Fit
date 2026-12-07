// Auditoría nocturna 1.13 · ¿qué pasa si al abrir la app los datos guardados no se pueden leer? (JSON dañado o una migración que falla)
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const bueno = JSON.stringify({v: 3, routines: [{id: 'r1', name: 'Mi rutina', items: []}], sessions: [{id: 's1', start: 1, end: 2, items: []}], settings: {onboarded: true, lang: 'en'}, profile: {name: 'Ana'}});
for (const [nom, raw] of [['JSON cortado a la mitad', bueno.slice(0, 60)], ['versión vieja con un campo raro que rompe la migración', JSON.stringify({v: 1, routines: [{id: 'r1', name: 'Mi rutina', items: null}], sessions: [{id: 's1', start: 1, end: 2, items: [{exId: 'press_banca', sets: 'x'}]}], settings: {onboarded: true}, profile: {name: 'Ana'}})]]){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 140)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
    w.localStorage.setItem('pandaria-fit-v1', raw); w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
  const w = dom.window; await espera(400);
  const r = JSON.parse(w.eval(`JSON.stringify({onb:!!S.settings.onboarded, rutinas:S.routines.length, entrenos:S.sessions.length, nombre:(S.profile||{}).name||null, claves:Object.keys(localStorage)})`));
  w.eval('save(true)'); await espera(100);
  const tras = w.localStorage.getItem('pandaria-fit-v1');
  const rescate = Object.keys(w.localStorage).filter(k => k !== 'pandaria-fit-v1').map(k => k + ' (' + (w.localStorage.getItem(k) || '').length + ')');
  console.log(`${nom}: al abrir → bienvenida ${!r.onb}, rutinas ${r.rutinas}, entrenos ${r.entrenos}, nombre ${r.nombre}; tras el primer guardado, los datos originales ${tras === raw ? 'siguen' : 'se pierden'}; otras copias: ${rescate.join(', ') || 'ninguna'}${errs.length ? ' · errores: ' + errs.slice(0, 2).join(' | ') : ''}`);
}
process.exit(0);
