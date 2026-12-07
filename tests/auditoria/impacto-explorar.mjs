// Auditoría nocturna 1.13 · Explorar con 70 años o IMC 35 (alto impacto desaconsejado por la app), gratis y Premium.
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
for (const [nom, perf] of [['70 años', `{age:70,height:170,weight:72}`], ['IMC 35', `{age:40,height:170,weight:101}`]]) for (const prem of [false, true]){
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
    w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
  const w = dom.window; await espera(300);
  w.eval(`window.isPremium=()=>${prem}; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'A',sex:'h',fitness:'activo',injuries:[]},${perf}); S.measures=[{id:'m',date:Date.now()-DAY,peso:S.profile.weight}]; save();`);
  const r = JSON.parse(w.eval(`(()=>{ let tot=0, con=0, ej=[]; const PS=['fuerza','kettlebell','running','boxeo']; EXPLORE.forEach(sec=>(sec.r||[]).forEach(t=>{ if (!${prem} && (PS.includes(sec.id)||t.l>=2)) return; tot++; const items=templateItems(t); const mal=items.filter(it=>profileBlocks(it.exId)); if (mal.length){ con++; if (ej.length<3) ej.push(t.n+': '+mal.map(it=>getEx(it.exId).n).join(', ')); } })); return JSON.stringify({tot,con,ej}); })()`));
  console.log(`${nom} ${prem ? 'Premium' : 'gratis '}: ${r.con} de ${r.tot} rutinas con ejercicios de alto impacto desaconsejados${r.ej.length ? ' · ' + r.ej.join(' | ') : ''}`);
}
process.exit(0);
