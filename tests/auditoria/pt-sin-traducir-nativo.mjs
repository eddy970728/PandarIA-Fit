// Auditoría nocturna 1.13 · textos de native.js, watch.js, premium.js y glass.js (avisos, notificaciones, reloj, Premium)
// que en portugués caen al diccionario y el diccionario no los sabe: saldrían en español.
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const frases = [];
for (const f of ['native.js', 'watch.js', 'premium.js', 'glass.js']){
  const src = fs.readFileSync(new URL('../../www/' + f, import.meta.url), 'utf8');
  const rx = /tx\(\s*(['`])((?:\\.|(?!\1).)*)\1\s*,\s*(['`])((?:\\.|(?!\3).)*)\3\s*\)/g; let m;
  while ((m = rx.exec(src))){ const es = m[2]; if (/\$\{/.test(es) && m[1] === '`'){ frases.push({f, es, tpl: true, lin: src.slice(0, m.index).split('\n').length}); continue; } frases.push({f, es, lin: src.slice(0, m.index).split('\n').length}); }
}
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300); w.eval(`A.setLang('pt')`); await espera(60);
const malas = [];
for (const x of frases){
  const es = x.tpl ? x.es.replace(/\$\{[^}]*\}/g, '7') : x.es.replace(/\\'/g, "'");
  if (es.trim().split(/\s+/).length < 2) continue;
  const r = w.eval(`trS(${JSON.stringify(es)})`);
  if (r === es) malas.push(`${x.f}:${x.lin} ${es.slice(0, 110)}`);
}
console.log(`${frases.length} textos sin portugués propio · ${malas.length} saldrían en español en portugués`);
malas.forEach(m => console.log(' - ' + m));
process.exit(0);
