// 1.13 · «Atrás»: cada vuelta cierra solo la pantalla o ventana de arriba, nunca de más, y no cambia de pestaña.
// Reproduce el fallo de la build 32: con avisos del navegador que llegan tarde o repetidos se acababa en Rutinas.
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
const espera = ms => new Promise(r => setTimeout(r, ms));
let mal = 0; const ok = (n, c, x) => { console.log(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + (x || '')}`); if (!c) mal++; };
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.PF_REGION = 'UY'; w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(400);
w.eval(`S.settings.onboarded=true; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true});`); await espera(1200);
w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); TAB='ajustes'; render();`); await espera(100);
const est = () => w.eval(`JSON.stringify({c:LAYERS.map(l=>l.t), m:MODALS.length, tab:TAB})`);
// Ajustes › Salud › Apple Watch (3 pantallas) + una ventana encima
w.eval(`openLayer('perfil'); openLayer('hcMenu'); openLayer('ajIdioma'); sheet('Prueba',[{label:'Uno',fn:()=>{}}]);`); await espera(100);
ok('Abiertas 3 pantallas y 1 ventana', w.eval('LAYERS.length===3 && MODALS.length===1'), est());
w.eval('goBack()'); await espera(150);
ok('Flecha 1: se cierra solo la ventana', w.eval('LAYERS.length===3 && MODALS.length===0'), est());
w.eval('goBack()'); await espera(150);
ok('Flecha 2: se cierra solo la pantalla de arriba', w.eval("LAYERS.length===2 && LAYERS[1].t==='hcMenu'"), est());
// aviso del navegador repetido o tardío (lo que pasaba durante las animaciones): no debe cerrar nada más
w.eval(`window.dispatchEvent(new PopStateEvent('popstate',{state:{p:2}}))`); await espera(100);
ok('Aviso «atrás» repetido o tardío: no cierra nada de más', w.eval('LAYERS.length===2'), est());
// gesto del sistema (atrás del navegador): una sola pantalla
w.eval('history.back()'); await espera(200);
ok('«Atrás» del sistema: cierra una sola pantalla', w.eval("LAYERS.length===1 && LAYERS[0].t==='perfil'"), est());
w.eval('goBack()'); await espera(200);
ok('Última flecha: vuelve a Ajustes, no a Rutinas', w.eval("LAYERS.length===0 && TAB==='ajustes'"), est());
// varias flechas muy seguidas
w.eval(`openLayer('perfil'); openLayer('hcMenu'); openLayer('ajIdioma');`); await espera(50);
w.eval('goBack(); goBack();'); await espera(400);
ok('Dos flechas seguidas: cierran exactamente dos pantallas', w.eval("LAYERS.length===1 && LAYERS[0].t==='perfil' && TAB==='ajustes'"), est());
ok('Sin errores de JavaScript', !errs.length, errs.join(' | '));
console.log(mal ? `\n✗ ${mal} fallo(s)` : '\n✓ Todo correcto');
setTimeout(() => process.exit(mal ? 1 : 0), 50);
