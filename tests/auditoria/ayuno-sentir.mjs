// Arreglo 1.13 (Eddy): la hoja «¿Cómo te sentiste?» del ayuno no baja y sube al tocar una opción (se marca el botón sin redibujar la hoja).
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
for (const lang of ['es','en','pt']){
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
const w = dom.window; await espera(300);
w.eval(`S.settings.onboarded=true; A.setLang('${lang}'); nut().fast.history=[{start:Date.now()-20*3600e3,end:Date.now()-3600e3,ok:true,goalH:16}]; save();`);
w.eval(`(${'()=>{ FS_TMP={i:0,s:{}}; openModal(fastSentirHtml()); }'})()`); await espera(100);
const sheet0 = w.document.querySelector('#modals .scrim:last-child').firstElementChild;
w.document.querySelector('[data-a="fsS"][data-v="h|3"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true})); await espera(50);
w.document.querySelector('[data-a="fsS"][data-v="e|1"]').dispatchEvent(new w.MouseEvent('click',{bubbles:true})); await espera(50);
const sheet1 = w.document.querySelector('#modals .scrim:last-child').firstElementChild;
const on = [...w.document.querySelectorAll('#modals .seg button.on')].map(b=>b.dataset.v);
console.log(lang, 'misma hoja (sin animación):', sheet0 === sheet1, '· marcados:', on.join(','), '· guardado:', JSON.stringify(w.eval('FS_TMP.s')));
}
process.exit(0);
