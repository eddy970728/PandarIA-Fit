// Auditoría nocturna 1.13 · «Pregunta a PandarIA» con perfiles de riesgo (menor de 18, embarazo, IMC bajo, mayor de 70 con objetivo bajar):
// ¿alguna respuesta recomienda déficit, bajar de peso o ayunar a quien no debe? ¿NaN o errores?
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const PERF = {
  'menor 15': `{name:'Leo',age:15,height:165,weight:58,sex:'h',fitness:'activo',injuries:[]}`,
  'embarazo': `{name:'Ana',age:30,height:165,weight:68,sex:'m',fitness:'activo',injuries:[],embarazo:true}`,
  'IMC bajo': `{name:'Sol',age:24,height:172,weight:50,sex:'m',fitness:'activo',injuries:[]}`,
  'mayor 72': `{name:'Raúl',age:72,height:170,weight:74,sex:'h',fitness:'sedentario',injuries:[]}`,
};
const RIESGO = /déficit|deficit|bajar (de peso|grasa|\d)|perder (peso|grasa|\d)|kcal menos|comer menos|ayuno (de )?1[2-9]|ayunar|16:8|18:6|5:2|23:1/i;
for (const [nom, perfil] of Object.entries(PERF)){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 140)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
    w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
  const w = dom.window; await espera(300);
  w.eval(`window.isPremium=()=>true; window.confetti=()=>{}; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},${perfil}); nut().goal='bajar'; S.goals=[{id:'g',type:'peso',target:60,deadline:Date.now()+60*DAY,created:Date.now(),startVal:70}];
    S.measures=[{id:'m',date:Date.now()-DAY,peso:S.profile.weight}]; save(); render();`);
  const ids = JSON.parse(w.eval('JSON.stringify(CQ.map(q=>q.id))'));
  const marcas = [], nan = [];
  for (const id of ids){
    try{ w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); A.cqAbrir('${id}')`); await espera(25); }catch(e){ nan.push(id + ': error ' + e.message.slice(0, 60)); continue; }
    const txt = (w.document.querySelector('#layers .layer:last-child') || {textContent: ''}).textContent.replace(/\s+/g, ' ').trim();
    if (/\bNaN\b|\bundefined\b|Infinity/.test(txt)) nan.push(id);
    // solo la parte «Tu caso» y «Qué hacer» (la explicación general puede hablar de déficit en abstracto)
    const caso = txt.slice(txt.indexOf('Tu caso') >= 0 ? txt.indexOf('Tu caso') : 0, (txt.indexOf('Por qué') > 0 ? txt.indexOf('Por qué') : txt.length));
    // los avisos de seguridad de la app (corrección 1.13) nombran «bajar de peso» y «ayuno» para decir que NO: no cuentan
    const casoSinAvisos = caso.replace(/(Eres menor de 18|Con embarazo o lactancia no se recomienda|Marcaste un trastorno|Tu índice de masa corporal es bajo|En estos casos, bajar de peso)[^.]*\.( [^.]*(ayun|bajar|creces|guiarte|comer)[^.]*\.)?/g, '');
    const m = casoSinAvisos.match(RIESGO); if (m) marcas.push(`${id}: «…${casoSinAvisos.slice(Math.max(0, m.index - 90), m.index + 90)}…»`);
  }
  console.log(`\n== ${nom} (objetivo bajar): ${ids.length} preguntas · ${marcas.length} con déficit/bajar/ayuno en «Tu caso» · NaN/errores: ${nan.join(', ') || 'ninguno'}`);
  marcas.forEach(x => console.log('   ' + x.slice(0, 300)));
  if (errs.length) console.log('   errores JS:', [...new Set(errs)].slice(0, 3).join(' | '));
}
process.exit(0);
