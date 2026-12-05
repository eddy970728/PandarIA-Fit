// 1.13 · Deslizar desde el borde izquierdo (iPhone) cierra UNA sola pantalla. Antes había dos detectores del gesto
// (1.7 y 1.13) y cada uno cerraba una: un deslizamiento te devolvía dos pantallas atrás o a Rutinas.
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
const espera = ms => new Promise(r => setTimeout(r, ms));
let mal = 0; const ok = (n, c, x) => { console.log(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + (x || '')}`); if (!c) mal++; };
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.PF_REGION = 'UY'; w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(400);
w.eval(`S.settings.onboarded=true; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true});`); await espera(1200);
w.eval(`window.PF_IOS=true; document.documentElement.classList.add('native-ios'); MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); TAB='ajustes'; render();`);
const toque = (tipo, x, y) => { const ev = new w.Event(tipo, {bubbles: true, cancelable: true}); const t = {clientX: x, clientY: y, target: w.document.querySelector('#layers .layer:last-child') || w.document.body};
  ev.touches = tipo === 'touchend' ? [] : [t]; ev.changedTouches = [t]; (t.target).dispatchEvent(ev); };
const deslizar = async () => { toque('touchstart', 8, 400); for (let x = 20; x <= 300; x += 20){ toque('touchmove', x, 402); await espera(5); } toque('touchend', 300, 402); await espera(700); };
w.eval(`openLayer('profile'); openLayer('hcMenu'); openLayer('ajIdioma');`); await espera(100);
const est = () => w.eval(`JSON.stringify({c:LAYERS.map(l=>l.t), tab:TAB})`);
await deslizar();
ok('Deslizar 1: se cierra solo la pantalla de arriba', w.eval(`LAYERS.length===2 && LAYERS[1].t==='hcMenu'`), est());
await deslizar();
ok('Deslizar 2: otra sola', w.eval(`LAYERS.length===1 && LAYERS[0].t==='profile'`), est());
await deslizar();
ok('Deslizar 3: vuelve a Ajustes (no a Rutinas)', w.eval(`LAYERS.length===0 && TAB==='ajustes'`), est());
w.eval(`openLayer('profile');`); await espera(50);
w.eval('A.back(); A.back(); A.back();'); await espera(400);
ok('Triple toque rápido en la flecha: cierra la pantalla y se queda en Ajustes', w.eval(`LAYERS.length===0 && TAB==='ajustes'`), est());
ok('Sin errores de JavaScript', !errs.length, errs.join(' | '));
console.log(mal ? `\n✗ ${mal} fallo(s)` : '\n✓ Todo correcto');
setTimeout(() => process.exit(mal ? 1 : 0), 50);
