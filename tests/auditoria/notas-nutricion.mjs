// Auditoría nocturna 1.13 · avisos del objetivo de calorías (menores, IMC bajo, bajar muy rápido, embarazo) en inglés y portugués
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const casos = [['menor de 18', `{age:15,height:165,weight:60,sex:'h',goal:'bajar'}`, ''], ['IMC bajo', `{age:30,height:175,weight:52,sex:'m'}`, `nut().goal='bajar';`],
  ['bajando más del 1 % por semana', `{age:30,height:178,weight:80,sex:'h'}`, `nut().goal='bajar'; S.measures=[0,7,14,21].map(d=>({id:'m'+d,date:Date.now()-(21-d)*DAY,peso:84-d*0.25}));`],
  ['embarazo', `{age:30,height:165,weight:65,sex:'m',embarazo:true}`, `nut().goal='bajar';`]];
for (const lang of ['en', 'pt']){
  for (const [nom, perfil, extra] of casos){
    const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
      w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
    const w = dom.window; await espera(300);
    w.eval(`window.isPremium=()=>true; S.settings.onboarded=true; A.setLang('${lang}'); S.profile=Object.assign(S.profile||{},{name:'A',fitness:'activo',injuries:[]},${perfil}); ${extra} S.settings.fold=Object.assign(S.settings.fold||{},{objetivo:true}); NSEG='diario'; save(); MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); A.tab('nutricion'); render();`);
    await espera(150);
    const notas = JSON.parse(w.eval('JSON.stringify((calcNutrition()||{}).notes||[])'));
    const vista = w.document.getElementById('view').textContent.replace(/\s+/g, ' ');
    const es = notas.filter(n => vista.includes(n.slice(0, 40))); const visible = notas.length ? notas.map(n => vista.includes(n.slice(0,40)) ? 'tal cual' : 'traducido o no visible').join(',') : '';
    if (process.env.VER) console.log(vista.slice(vista.indexOf('CALOR') >= 0 ? vista.indexOf('CALOR') : 0, (vista.indexOf('CALOR') >= 0 ? vista.indexOf('CALOR') : 0) + 900));
    console.log(`${lang} · ${nom}: ${notas.length} avisos; en español en pantalla: ${es.length ? es.map(x => '«' + x.slice(0, 70) + '…»').join(' ') : 'ninguno'}`);
  }
}
process.exit(0);
