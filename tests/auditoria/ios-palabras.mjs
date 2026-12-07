// Auditoría nocturna 1.13 · versión de iPhone: palabras que la revisión de Apple suele mirar (beta, Google, APK, testers, prueba)
// en Ajustes (cada grupo), la bienvenida y Premium, en los 3 idiomas. Usa la versión de iPhone generada en /tmp/aud/iosv/www.
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const DIR = process.argv[2] || '/tmp/aud/iosv/www';
const html = fs.readFileSync(DIR + '/index.html', 'utf8'), pre = fs.readFileSync(DIR + '/premium.js', 'utf8'), nat = fs.readFileSync(DIR + '/native.js', 'utf8');
const MAL = /\bbeta\b|Google|\bAPK\b|testers?\b|probadores|prueba cerrada|closed test|teste fechado|AltStore|sideload/i;
const espera = ms => new Promise(r => setTimeout(r, ms));
const vc = new VirtualConsole(); const errs = []; vc.on('jsdomError', e => errs.push(String(e.message).slice(0, 150)));
const plug = n => new Proxy({}, {get: (t, m) => m === 'then' ? undefined : m === 'addListener' ? (() => Promise.resolve({remove(){}})) : (() => Promise.resolve({}))});
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
  w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {};
  w.Capacitor = {isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: new Proxy({}, {get: (t, n) => plug(n)}), registerPlugin: n => plug(n)}; }});
const w = dom.window; await espera(400);
for (const [n, src] of [['premium.js', pre], ['native.js', nat]]) try{ w.eval(src); }catch(e){ errs.push(n + ': ' + e.message); }
await espera(400);
const hall = new Map();
const GR = ['cuenta', 'entreno', 'pandaria', 'nutri', 'avisos', 'musica', 'pantalla', 'salud', 'idioma', 'acerca'];
for (const lang of ['es', 'en', 'pt']){
  w.eval(`S.settings.onboarded=true; A.setLang('${lang}'); S.profile=Object.assign(S.profile||{},{name:'E',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]}); render();`);
  const pant = [...GR.map(g => [`Ajustes › ${g}`, `A.tab('ajustes'); render(); A.ajGrupo('${g}')`]), ['Ajustes', `A.tab('ajustes'); render()`], ['Premium', `window.isPremium=()=>false; openLayer('premium',{})`],
    ['Rutinas', `A.tab('rutinas'); render()`], ['Nutrición', `A.tab('nutricion'); render()`], ['Historial', `A.tab('historial'); render()`]];
  for (const [nom, js] of pant){
    try{ w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); ${js}`); }catch(e){ hall.set(`${lang} ${nom}: no se abrió (${e.message.slice(0, 80)})`, 1); continue; }
    await espera(120);
    const t = ['layers', 'view', 'modals'].map(id => (w.document.getElementById(id) || {}).textContent || '').join(' ').replace(/\s+/g, ' ');
    for (const m of t.matchAll(new RegExp(MAL.source, 'gi'))) hall.set(`${lang} ${nom}: «…${t.slice(Math.max(0, m.index - 70), m.index + 50)}…»`, 1);
  }
}
console.log([...hall.keys()].length + ' apariciones');
[...hall.keys()].forEach(x => console.log(' ', x));
console.log('errores:', errs.slice(0, 5).join(' | ') || 'ninguno');
process.exit(0);
