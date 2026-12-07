// Auditoría nocturna 1.13 · cada alimento de la base, buscado por su propio nombre traducido (inglés y portugués) y en español:
// ¿sale entre los 3 primeros? Lo que no sale es un alimento que la gente no encuentra escribiendo lo que ve en pantalla.
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300);
const res = {};
for (const lang of ['es','en','pt']){
  w.eval(`A.setLang('${lang}')`); await espera(80);
  res[lang] = JSON.parse(w.eval(`(()=>{ const out={n:0,top1:0,top3:0,mal:[]}; Object.values(ALIM).forEach(f=>{ const q=LANG()==='es'?f.n:(trS(f.n)||f.n); out.n++;
    const r=(alimSearch(q)||[]).slice(0,3).map(x=>x.n); const i=r.indexOf(f.n); if (i===0) out.top1++; if (i>=0) out.top3++; else out.mal.push(q+' → '+(r.map(x=>LANG()==='es'?x:trS(x)).join(' | ')||'(nada)')); });
    return JSON.stringify(out); })()`));
}
for (const [l, o] of Object.entries(res)){
  console.log(`${l}: ${o.n} alimentos · primero ${o.top1} (${Math.round(o.top1*100/o.n)} %) · entre los 3 primeros ${o.top3} (${Math.round(o.top3*100/o.n)} %) · no aparece ${o.mal.length}`);
  o.mal.slice(0, 25).forEach(m => console.log('   - ' + m));
}
fs.writeFileSync('/tmp/aud/buscar-por-nombre.json', JSON.stringify(res, null, 1));
process.exit(0);
