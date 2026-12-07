// Auditoría nocturna 1.13 · Las casillas de salud están en tres sitios (Perfil: «embarazada»; Suplementos: embarazo, presión, riñón, corazón, medicación;
// Ayuno: «Antes de empezar»). ¿Lo que se marca en uno llega a los otros? ¿La proteína tiene en cuenta la enfermedad del riñón?
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
async function app(){
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
    w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
  const w = dom.window; await espera(300);
  w.eval(`window.isPremium=()=>true; window.confetti=()=>{}; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'Ana',age:31,height:165,weight:70,sex:'m',fitness:'activo',injuries:[]}); nut().goal='bajar'; save();`);
  return w;
}
const ver = w => JSON.parse(w.eval(`(()=>{ const c=calcNutrition(); MODALS.length=0; LAYERS.length=0; openLayer('suplementos',{}); const sup=document.querySelector('#layers .layer:last-child').textContent.replace(/\\s+/g,' ');
  return JSON.stringify({kcal:c.kcal, mant:c.tdee||c.maint||null, prot:c.prot||c.protein||c.p, goal:c.goal||nut().goal, notas:(c.notes||[]).join(' | ').slice(0,120),
    supEmb:/embarazo y lactancia|pregnancy/.test(sup), supRinon:/riñón|kidney/.test(sup), cafe:cafLimit().mg, ayunoBloq:!!(nut().fast||{}).blocked }); })()`));
const casos = [
  ['Sin marcar nada', ''],
  ['Perfil › «Estoy embarazada»', `S.profile.embarazo=true;`],
  ['Suplementos › «Estoy embarazada o en lactancia»', `A.supSalud('embarazo');`],
  ['Ayuno › «Antes de empezar» › embarazo', `A.fastScreen(); A.fsTog('embarazo'); document.querySelector('#modals [data-a="cbm"]').click();`],
  ['Suplementos › «Tengo una enfermedad del riñón»', `A.supSalud('rinon');`],
];
for (const [n, js] of casos){ const w = await app(); w.eval(js + ' save();'); await espera(400); const r = ver(w);
  console.log(`${n.padEnd(48)} → objetivo ${r.goal}, ${r.kcal} kcal, proteína ${r.prot} g${r.notas ? ' · nota: ' + r.notas : ''} · Suplementos avisa embarazo: ${r.supEmb ? 'sí' : 'no'} · riñón: ${r.supRinon ? 'sí' : 'no'} · cafeína máx ${r.cafe} mg · ayuno bloqueado: ${r.ayunoBloq ? 'sí' : 'no'}`); }
process.exit(0);
