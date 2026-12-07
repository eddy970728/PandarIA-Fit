// Auditoría nocturna 1.13 · En la versión de iPhone (después de version-play + version-ios) no puede verse «Google Play»,
// «Android», «Play Store», «Health Connect» ni «Samsung Health» (norma 2.3.10 de Apple: nada de otras plataformas en la app).
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const DIR = process.argv[2] || '/tmp/aud/iosv/www';
const html = fs.readFileSync(DIR + '/index.html', 'utf8'), pre = fs.readFileSync(DIR + '/premium.js', 'utf8'), nat = fs.readFileSync(DIR + '/native.js', 'utf8');
const MAL = /Google Play|Play Store|\bAndroid\b|Health Connect|Samsung Health|Google Fit/;
const espera = ms => new Promise(r => setTimeout(r, ms));
const vc = new VirtualConsole(); const errs = []; vc.on('jsdomError', e => errs.push(String(e.message).slice(0, 150)));
const plug = n => new Proxy({}, {get: (t, m) => m === 'then' ? undefined : m === 'addListener' ? (() => Promise.resolve({remove(){}})) : (() => Promise.resolve({}))});
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
  w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}});
  w.Capacitor = {isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: new Proxy({}, {get: (t, n) => plug(n)}), registerPlugin: n => plug(n)}; }});
const w = dom.window; await espera(400);
for (const [n, src] of [['premium.js', pre], ['native.js', nat]]) try{ w.eval(src); }catch(e){ errs.push(n + ': ' + e.message); }
await espera(400);
const hall = [];
for (const lang of ['es', 'en', 'pt']){
  w.eval(`S.settings.onboarded=true; S.settings.lang='${lang}'; S.profile=Object.assign(S.profile||{},{name:'E',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]}); render();`);
  for (const [nom, js] of [['Historial de cambios', `openLayer('changelog',{})`], ['Premium (gratis)', `window.isPremium=()=>false; openLayer('premium',{})`], ['Premium (activo)', `window.isPremium=()=>true; openLayer('premium',{})`],
      ['Ajustes', `LAYERS.length=0; renderLayers(); A.tab('ajustes')`], ['Salud', `openLayer('hcMenu',{})`], ['Bienvenida y planes', `typeof A.obPlanes==='function'?A.obPlanes():openLayer('onboard',{})`],
      ['Novedades de la versión', `typeof A.novedades==='function'?A.novedades():0`], ['Contacto', `typeof A.contacto==='function'?A.contacto():openLayer('contacto',{})`]]){
    try{ w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); ${js}`); }catch(e){ hall.push(`${lang} ${nom}: no se abrió (${e.message.slice(0, 80)})`); continue; }
    await espera(120);
    const t = (w.document.getElementById('layers').innerText || w.document.getElementById('layers').textContent || '') + ' ' + (w.document.getElementById('view').textContent || '') + ' ' + (w.document.getElementById('modals') || {textContent: ''}).textContent;
    for (const m of t.matchAll(new RegExp(MAL.source, 'g'))) hall.push(`${lang} ${nom}: «…${t.slice(Math.max(0, m.index - 60), m.index + 40).replace(/\s+/g, ' ')}…»`);
  }
}
const u = [...new Set(hall)];
console.log(u.length + ' textos de otras plataformas en la versión de iPhone');
u.slice(0, 60).forEach(x => console.log(' - ' + x));
if (errs.length) console.log('errores: ' + [...new Set(errs)].slice(0, 5).join(' | '));
process.exit(0);
