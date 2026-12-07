// Auditoría nocturna 1.13 · «Modo hábitos» (se activa solo si en el ayuno se marca un trastorno alimentario): ¿alguna de las 97
// respuestas de Pregunta a PandarIA muestra calorías, gramos de macros o kilos por semana?
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
  w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
const w = dom.window; await espera(300);
w.eval(`window.isPremium=()=>true; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'Ana',age:24,height:165,weight:58,sex:'m',fitness:'activo',injuries:[]}); nut().goal='bajar'; nut().habitos=true;
  nut().fast.screened=true; nut().fast.riesgos=['tca']; S.measures=[{id:'m',date:Date.now()-DAY,peso:58}]; save(); render();`);
const ids = JSON.parse(w.eval('JSON.stringify(CQ.map(q=>q.id))'));
const NUM = /\d[\d.,]*\s*(kcal|calor[ií]as)|\d[\d.,]*\s*g de (prote|carbo|grasa)|\d[\d.,]*\s*kg (por|a la) semana|entre \d[\d.,]* y \d[\d.,]* kg|d[ée]ficit de \d/i;
const hall = [];
for (const id of ids){
  w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); A.cqAbrir('${id}')`); await espera(25);
  w.eval(`for(let i=LAYERS.length-1;i>=0;i--) if(LAYERS[i].t==='onboard') LAYERS.splice(i,1); renderLayers();`); await espera(10);
  const t = (w.document.querySelector('#layers .layer:last-child') || {textContent: ''}).textContent.replace(/\s+/g, ' ');
  const m = t.match(NUM); if (m) hall.push(`${id}: «…${t.slice(Math.max(0, m.index - 70), m.index + 60)}…»`);
}
console.log(`Modo hábitos (trastorno alimentario marcado): ${ids.length} preguntas · ${hall.length} muestran calorías, gramos o kilos por semana`);
hall.forEach(x => console.log('  ' + x.slice(0, 220)));
process.exit(0);
