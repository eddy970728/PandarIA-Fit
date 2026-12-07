// Auditoría nocturna 1.13 · peso en «Mis datos personales» frente al último peso de Cuerpo: qué muestra y qué usa la app al calcular
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
const w = dom.window; await espera(300);
w.eval(`window.isPremium=()=>true; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'A',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]}); S.measures=[{id:'a',date:Date.now()-30*DAY,peso:80},{id:'b',date:Date.now()-2*DAY,peso:78}]; save(); document.getElementById('layers').innerHTML=''; LAYERS.length=0; openLayer('profile',{});`);
await espera(100);
const muestra = w.document.getElementById('pf_weight').value;
console.log(`Cuerpo: 80 kg hace 30 días y 78 kg hace 2 días. «Mis datos personales» muestra ${muestra} kg; la app calcula con ${w.eval('bodyWeight()')} kg (${w.eval('Math.round(calcNutrition().kcal)')} kcal)`);
w.document.getElementById('pf_weight').value = '76'; w.eval('A.pfSave()'); await espera(60);
console.log(`Tras escribir 76 kg en el perfil y guardar: la app calcula con ${w.eval('bodyWeight()')} kg (${w.eval('(calcNutrition()||{}).kcal|0')} kcal); medidas en Cuerpo: ${w.eval('S.measures.map(m=>m.peso).join(", ")')}`);
process.exit(0);
