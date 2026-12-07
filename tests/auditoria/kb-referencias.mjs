// Auditoría nocturna 1.13 · «Reglas y fuentes»: cada regla usada existe, cada fuente citada existe y cada pregunta apunta a una regla real
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300);
const r = JSON.parse(w.eval(`(()=>{ const out={reglas:Object.keys(KB).length}; const FU=(typeof FUENTES!=='undefined'?FUENTES:(typeof SRC!=='undefined'?SRC:(typeof KB_SRC!=='undefined'?KB_SRC:null)));
  out.tablaFuentes=FU?Object.keys(FU).length:'(no encontrada)';
  out.srcFalta=[]; if (FU) Object.entries(KB).forEach(([k,v])=>(v.src||[]).forEach(s=>{ if (s!=='pandaria' && !FU[s]) out.srcFalta.push(k+' → '+s); }));
  out.cqSinKb=CQ.filter(q=>q.kb && !KB[q.kb]).map(q=>q.id+' → '+q.kb);
  out.kbSinNombre=Object.entries(KB).filter(([k,v])=>!v.n).map(([k])=>k);
  return JSON.stringify(out); })()`));
// usos de kb('id') en el código
const usados = [...new Set([...html.matchAll(/\bkb\('([a-z0-9_.]+)'\)/gi)].map(m => m[1]))];
const faltan = JSON.parse(w.eval(`JSON.stringify(${JSON.stringify(usados)}.filter(k=>!KB[k]))`));
console.log(`${r.reglas} reglas · tabla de fuentes: ${r.tablaFuentes} · kb('…') usados en el código: ${usados.length}`);
console.log(`reglas usadas que no existen: ${faltan.length} ${faltan.slice(0, 10).join(', ')}`);
console.log(`fuentes citadas que no existen: ${r.srcFalta.length} ${r.srcFalta.slice(0, 10).join(' | ')}`);
console.log(`preguntas con regla inexistente: ${r.cqSinKb.length} ${r.cqSinKb.slice(0, 10).join(', ')}`);
console.log(`reglas sin nombre: ${r.kbSinNombre.length}`);
process.exit(0);
