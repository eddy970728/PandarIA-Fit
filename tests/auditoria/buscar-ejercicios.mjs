// Auditoría nocturna 1.13 · cada ejercicio, buscado (al añadir ejercicio a una rutina) por el nombre que se ve en pantalla, en los 3 idiomas
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300);
const comunes = {en: ['bench press','squat','deadlift','pull up','push up','lat pulldown','bicep curl','plank','lunges','shoulder press','leg press','hip thrust','running','rowing machine'],
  pt: ['supino','agachamento','levantamento terra','barra fixa','flexão','puxada','rosca direta','prancha','afundo','desenvolvimento','leg press','elevação pélvica','corrida','remo']};
for (const lang of ['es','en','pt']){
  w.eval(`A.setLang('${lang}')`); await espera(80);
  const r = JSON.parse(w.eval(`(()=>{ const ids=Object.keys(EX); let ok=0; const mal=[]; const div=document.createElement('div');
    const vis=e=>{ div.innerHTML=pkList({q:''}).slice(0,0); return LANG()==='es'?e.n:(trS(e.n)||e.n); };
    ids.forEach(id=>{ const e=EX[id], nom=vis(e); const h=pkList({q:nom}); if (h.includes('data-v="'+id+'"')) ok++; else mal.push(nom); });
    const com={}; (${JSON.stringify(comunes)}[LANG()]||[]).forEach(q=>{ const h=pkList({q}); com[q]=(h.match(/data-a="pkTap"/g)||[]).length; });
    return JSON.stringify({n:ids.length,ok,mal:mal.slice(0,20),com}); })()`));
  console.log(`${lang}: ${r.ok} de ${r.n} ejercicios se encuentran buscando su propio nombre`);
  if (r.mal.length) console.log('   no se encuentran: ' + r.mal.join(' · '));
  if (Object.keys(r.com).length) console.log('   búsquedas comunes (resultados): ' + Object.entries(r.com).map(([q, n]) => `${q}=${n}`).join(' · '));
}
process.exit(0);
