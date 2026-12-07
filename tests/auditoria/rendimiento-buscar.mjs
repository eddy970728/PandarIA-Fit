// Auditoría nocturna 1.13 · velocidad del buscador de alimentos y del de ejercicios con muchos alimentos propios y recetas
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300);
for (const [na, nr] of [[0, 0], [200, 50], [1000, 300], [3000, 800]]){
  const r = JSON.parse(w.eval(`(()=>{ const n=nd(); n.alim=[]; n.recetas=[]; const ids=Object.keys(ALIM);
    for (let i=0;i<${na};i++) n.alim.push({id:'p'+i,n:'Mi alimento '+i+' de pollo con arroz',k:100+i%50,p:10,c:12,g:3,por:[['1 porción',100]],cat:'propio'});
    for (let i=0;i<${nr};i++) n.recetas.push({id:'r'+i,n:'Receta '+i+' de la abuela',rac:2,items:[{f:ids[i%ids.length],g:100},{f:ids[(i*7)%ids.length],g:50}]});
    const qs=['p','po','pol','poll','pollo','pollo con','arroz','manzana','huevo','yogur griego'], t=[]; for (const q of qs){ const t0=performance.now(); alimSearch(q); t.push(performance.now()-t0); }
    const t1=performance.now(); for (const q of ['p','pr','pre','pres','press','press banca']) pkList({q}); const tp=(performance.now()-t1)/6;
    return JSON.stringify({max:Math.max(...t), media:t.reduce((a,b)=>a+b,0)/t.length, tp}); })()`));
  console.log(`${na} alimentos propios + ${nr} recetas: buscar alimento ${r.media.toFixed(1)} ms de media, ${r.max.toFixed(1)} ms la peor letra · buscador de ejercicios ${r.tp.toFixed(1)} ms`);
}
process.exit(0);
