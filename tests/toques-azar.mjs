// 1.13.2 (auditoría de 500, 10 dic): toques al azar sobre la app recién instalada y ya en uso, como el «monkey» del emulador de Android.
// Mientras entra una pantalla, la de debajo aún se ve: sus botones leían los datos de la de arriba y fallaban («reading 'active'/'age'/'injuries'»).
// Aquí se tocan botones de cualquier capa (también las tapadas) y no debe saltar ningún error de la app.
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
const espera = ms => new Promise(r => setTimeout(r, ms));
// lo que JSDOM no tiene (en el teléfono sí existe): no son fallos de la app
const DE_JSDOM = /createObjectURL|HTMLMediaElement|Not implemented|scrollTo is not a function|scrollBy is not a function|navigation \(except hash changes\)/;
const TOQUES = +process.env.TOQUES || 250, SEMILLAS = (process.env.SEMILLAS || '1,2').split(',').map(Number);
const res = []; let mal = 0;
for (const semilla of SEMILLAS) for (const usada of [false, true]) {
  let x = semilla * 7919 + (usada ? 1 : 0); const r = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
  const errs = []; const vc = new VirtualConsole();
  vc.on('jsdomError', e => { const t = String(e && (e.detail && e.detail.stack || e.stack || e.message) || e); if (!DE_JSDOM.test(t)) errs.push(t.replace(/\n\s+/g, ' ‖ ').slice(0, 300)); });
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.fetch = w.fetch || (() => Promise.reject(new TypeError('Failed to fetch')));   // como un teléfono sin internet
     
    w.PF_REGION = ['UY', 'US', 'BR', 'ES'][semilla % 4]; w.HTMLCanvasElement.prototype.getContext = () => null;
    w.matchMedia = () => ({matches: false, addEventListener(){}, removeEventListener(){}, addListener(){}});
    w.scrollTo = () => {}; w.Element.prototype.scrollTo = () => {}; w.Element.prototype.scrollBy = () => {}; w.Element.prototype.scrollIntoView = () => {};
    w.speechSynthesis = {speak(){}, cancel(){}, getVoices: () => []}; w.URL.createObjectURL = () => 'blob:x'; w.URL.revokeObjectURL = () => {};
    w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.HTMLMediaElement.prototype.pause = () => {}; w.print = () => {};
  }});
  const w = dom.window; await espera(400);
  if (usada) w.eval(`window.confetti=()=>{}; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}); MODALS.length=0; render();`);
  for (let i = 0; i < TOQUES; i++){
    const els = [...w.document.querySelectorAll('[data-a], button, [data-tab], input[type=checkbox]')];
    if (!els.length) break;
    const el = els[Math.floor(r() * els.length)];
    try{ if (r() < 0.05) w.eval(`LAYERS.length?closeLayer():MODALS.length&&closeModal&&closeModal()`); else el.dispatchEvent(new w.MouseEvent('click', {bubbles: true})); }
    catch(e){ const t = String(e && e.stack || e); if (!DE_JSDOM.test(t)) errs.push('al tocar: ' + t.replace(/\n\s+/g, ' ‖ ').slice(0, 300)); }
    if (i % 10 === 0) await espera(2);
  }
  await espera(300);
  const u = [...new Set(errs)];
  res.push(`${u.length ? 'MAL' : 'OK '} semilla ${semilla} · ${usada ? 'app en uso' : 'recién instalada'} · ${TOQUES} toques${u.length ? ' · ' + u.slice(0, 3).join(' | ') : ''}`); if (u.length) mal++;
  w.close();
}
// Caso fijo (el que vio el emulador): pantalla del perfil y otra encima; se toca un botón de la de debajo mientras la nueva entra
{ const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => { const t = String(e && (e.detail && e.detail.stack || e.stack || e.message) || e); if (!DE_JSDOM.test(t)) errs.push(t.split('\n')[0].slice(0, 200)); });
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.fetch = w.fetch || (() => Promise.reject(new TypeError('Failed to fetch')));   // como un teléfono sin internet
      w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, removeEventListener(){}, addListener(){}}); w.Element.prototype.scrollTo = () => {}; }});
  const w = dom.window; await espera(400);
  w.eval(`window.confetti=()=>{}; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}); MODALS.length=0; render(); A.openProfile(); openLayer('picker',{q:''});`); await espera(50);
  const abajo = w.document.querySelector('#layers .layer.atras [data-a="pfInj"]');
  if (abajo) abajo.dispatchEvent(new w.MouseEvent('click', {bubbles: true})); await espera(50);
  const lesiones = w.eval(`JSON.stringify(S.profile.injuries)`), arriba = w.eval(`LAYERS[LAYERS.length-1].t`);
  const bien = !!abajo && !errs.length && lesiones === '[]' && arriba === 'picker';
  // el menú de importar lanza «Elegir archivo» al cerrarse; si la pantalla ya cambió, la casilla oculta no está (fallaba en la auditoría)
  w.eval(`LAYERS.length=0; renderLayers(); render();`); const antes = errs.length, hayCasilla = w.eval(`!!document.getElementById('impfile')`);
  let fallo = ''; try{ w.eval(`elegirArchivo('impfile','application/json,.json','importFile'); A.mPhoto();`); }catch(e){ fallo = String(e.message || e); }
  await espera(30);
  const archivoBien = !hayCasilla && !fallo && errs.length === antes;
  res.push(`${archivoBien ? 'OK ' : 'MAL'} «Elegir archivo» y la foto de medidas sin su pantalla delante: no falla${archivoBien ? '' : ' · ' + JSON.stringify({hayCasilla, fallo, errs: errs.slice(antes)})}`); if (!archivoBien) mal++;
  res.push(`${bien ? 'OK ' : 'MAL'} Un toque en la pantalla de debajo (lesiones del perfil) mientras entra otra: no hace nada ni falla${bien ? '' : ' · ' + JSON.stringify({boton: !!abajo, errs, lesiones, arriba})}`); if (!bien) mal++; w.close(); }
console.log(res.join('\n')); console.log(mal ? `✗ ${mal} mal` : '✓ Todo correcto'); process.exit(mal ? 1 : 0);
