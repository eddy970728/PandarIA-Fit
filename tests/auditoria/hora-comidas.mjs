// Auditoría nocturna 1.13 · la hora de cada comida del diario (la usa «Empezar el ayuno desde tu última comida»):
// ¿cambia al corregir la cantidad, al copiar el día anterior o al anotar una comida de ayer?
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
let now = new Date('2026-12-08T13:00:00').getTime();
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
  const RD = w.Date; class FD extends RD { constructor(...a){ if (a.length === 0) super(now); else super(...a); } static now(){ return now; } } w.Date = FD;
  w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
const w = dom.window; await espera(300);
const hh = t => t ? new Date(t).toTimeString().slice(0, 5) + (new Date(t).getDate() !== 8 ? ' (día ' + new Date(t).getDate() + ')' : '') : '—';
w.eval(`window.isPremium=()=>true; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'A',age:30,height:178,weight:80,sex:'h'}); save(); MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers();`);
const pollo = w.eval(`(Object.values(ALIM).find(f=>/^Pechuga de pollo/.test(f.n))||{}).id`);
const ok = () => { now += 1500; const b = [...w.document.querySelectorAll('#modals [data-a="cbm"]')].find(x => /Añadir|Guardar/.test(x.textContent)); b && b.click(); };
// 1) almuerzo a las 13:00
w.eval(`amountModal(alimGet('${pollo}'),{m:'almuerzo'})`); await espera(50); if (process.env.DBG) console.log([...w.document.querySelectorAll('#modals button')].map(b=>b.dataset.a+':'+b.textContent.trim().slice(0,20)).join(' | ')); ok(); await espera(220);
if (process.env.DBG) console.log('items', w.eval('JSON.stringify(dayItems(dayKey()).map(e=>[e.n,e.t]))'), w.eval('dayKey()'), w.eval('JSON.stringify(Object.keys(nd().diario))'), [...w.document.querySelectorAll('.toast')].map(t=>t.textContent).join('|'));
console.log('13:00 se anota el almuerzo · última comida según la app:', hh(w.eval('lastMealTs()')));
// 2) a las 21:00 se corrige la cantidad del almuerzo
now = new Date('2026-12-08T21:00:00').getTime();
w.eval(`const e=dayItems(dayKey())[0]; amountModal(alimGet(e.fid),{edit:e.id,por:e.por,q:e.q,gr:e.gr*1.5,m:e.m})`); await espera(50); ok(); await espera(220);
console.log('21:00 se corrige la cantidad del almuerzo · última comida:', hh(w.eval('lastMealTs()')), '· hora guardada del almuerzo:', hh(w.eval('dayItems(dayKey())[0].t')));
// 3) a las 08:00 del día 9 se anota la cena del día 8 (ya terminada)
now = new Date('2026-12-09T08:00:00').getTime();
w.eval(`NUT_DAY='2026-12-08'; amountModal(alimGet('${pollo}'),{m:'cena'})`); await espera(50); ok(); await espera(220); w.eval(`NUT_DAY=null`);
console.log('08:00 del día 9 se anota la cena del día 8 · última comida:', hh(w.eval('lastMealTs()')));
process.exit(0);
