// Auditoría nocturna 1.13 · Explorar con una lesión marcada (rodilla, hombro, espalda baja), gratis y Premium:
// ¿las rutinas traen ejercicios que la app desaconseja para esa lesión? ¿se avisa?
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
for (const prem of [false, true]) for (const les of ['rodilla', 'hombro', 'lumbar']){
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
    w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
  const w = dom.window; await espera(300);
  w.eval(`window.isPremium=()=>${prem}; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'A',age:35,height:178,weight:80,sex:'h',fitness:'activo',injuries:['${les}']}); save();`);
  const r = JSON.parse(w.eval(`(()=>{ let tot=0, con=0, ej=[], aviso=0; const PREM_SECTIONS=['fuerza','kettlebell','running','boxeo']; EXPLORE.forEach((sec,si)=>(sec.r||[]).forEach((t,i)=>{ if (!${prem} && (PREM_SECTIONS.includes(sec.id) || t.l>=2)) return; const items=templateItems(t); tot++;
      const mal=items.filter(it=>profileBlocks(it.exId)); if (mal.length){ con++; if (ej.length<4) ej.push(sec.n+' › '+t.n+': '+mal.map(it=>getEx(it.exId).n).join(', '));
        try{ MODALS.length=0; LAYERS.length=0; openLayer('tpl',{sid:sec.id,i,key:sec.id+'|'+i}); const txt=document.querySelector('#layers .layer:last-child').textContent; if (/lesi|molest|no recomend|desaconsej|cuidado/i.test(txt)) aviso++; }catch(e){} } }));
    return JSON.stringify({tot,con,ej,aviso}); })()`));
  console.log(`${prem ? 'Premium' : 'gratis '} · lesión ${les}: ${r.con} de ${r.tot} rutinas de Explorar que puede abrir traen ejercicios desaconsejados para esa lesión; con aviso en la pantalla: ${r.aviso}${r.ej.length ? '\n     p. ej. ' + r.ej.join('\n     p. ej. ') : ''}`);
}
process.exit(0);
