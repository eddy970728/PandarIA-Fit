import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const html = fs.readFileSync('/home/claude/pandaria-fit/www/index.html', 'utf8');
const espera = ms => new Promise(r => setTimeout(r, ms));
const vc = new VirtualConsole();
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
  w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.requestAnimationFrame = () => 0; }});
const w = dom.window, d = w.document; await espera(400);
w.eval(`S.settings.onboarded=true; MODALS.length=0; renderModals(); openLayer('consulta',{q:'que'});`); await espera(50);
const t=d.body.textContent; const i=t.indexOf('Buscar una pregunta'); console.log(w.eval('cqBuscar(null,"que").length'), t.includes('No encontré'), t.includes('¿Qué'));
console.log(w.eval('SCREENS.consulta({q:"que"})').slice(0,1500));
