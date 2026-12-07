// Auditoría nocturna 1.13 · usuario recién instalado que salta la bienvenida (sin perfil, sin rutinas, sin datos):
// cada pestaña y las pantallas principales en los 3 idiomas, buscando errores, «NaN», «undefined», «Invalid Date» o pantallas vacías.
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message).slice(0, 160)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; }});
const w = dom.window; await espera(300);
w.eval(`S.settings.onboarded=true; save();`);
const TABS = ['rutinas', 'nutricion', 'ayuno', 'mipandaria', 'historial', 'explorar', 'ajustes'];
const LAYERS = JSON.parse(w.eval(`JSON.stringify(Object.keys(SCREENS))`));
const hall = [];
for (const prem of [false, true]){
  w.eval(`window.isPremium=()=>${prem}`);
  for (const lang of ['es', 'en', 'pt']){
    w.eval(`A.setLang('${lang}')`); await espera(60);
    for (const t of TABS){ const n0 = errs.length; try{ w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); A.tab('${t}')`); await espera(40); }catch(e){ hall.push(`${prem?'prem':'gratis'} ${lang} pestaña ${t}: ${e.message.slice(0, 100)}`); continue; }
      const tx = w.document.getElementById('view').textContent.replace(/\s+/g, ' ');
      if (/\bNaN\b|\bundefined\b|Invalid Date|\[object Object\]|Infinity/.test(tx)) hall.push(`${prem?'prem':'gratis'} ${lang} pestaña ${t}: ${tx.match(/.{0,50}(NaN|undefined|Invalid Date|\[object Object\]|Infinity).{0,40}/)[0]}`);
      if (tx.trim().length < 30) hall.push(`${prem?'prem':'gratis'} ${lang} pestaña ${t}: casi vacía`);
      if (errs.length > n0) hall.push(`${prem?'prem':'gratis'} ${lang} pestaña ${t}: error JS ${errs[errs.length-1]}`); }
    // pantallas que se abren sin parámetros
    for (const k of LAYERS){ if (/^(exercise|consultaQ|session|routine|editor|alimVer|kbVer|reto|recetaVer)$/i.test(k)) continue; const n0 = errs.length;
      try{ w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); openLayer('${k}',{})`); await espera(15); }catch(e){ hall.push(`${prem?'prem':'gratis'} ${lang} ${k}: excepción ${e.message.slice(0, 90)}`); continue; }
      const L = w.document.querySelector('#layers .layer:last-child'); const tx = (L ? L.textContent : '').replace(/\s+/g, ' ');
      if (/\bNaN\b|\bundefined\b|Invalid Date|\[object Object\]/.test(tx)) hall.push(`${prem?'prem':'gratis'} ${lang} ${k}: ${tx.match(/.{0,50}(NaN|undefined|Invalid Date|\[object Object\]).{0,40}/)[0]}`);
      if (errs.length > n0) hall.push(`${prem?'prem':'gratis'} ${lang} ${k}: error JS ${errs[errs.length-1]}`); }
  }
}
const uniq = [...new Set(hall)];
console.log(`${TABS.length} pestañas y ${LAYERS.length} pantallas × 3 idiomas × gratis/Premium · ${uniq.length} hallazgos`); uniq.slice(0, 60).forEach(h => console.log(' - ' + h));
process.exit(0);
