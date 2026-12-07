// Auditoría nocturna 1.13 · decimales con coma (Uruguay, Argentina, Brasil, España) en la meta de Historial › Metas y en la calculadora de discos
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
for (const [region, lang, val] of [['UY', 'es', '72,5'], ['BR', 'pt', '72,5'], ['US', 'en', '72.5']]){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 140)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = region;
    w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
  const w = dom.window; await espera(300);
  w.eval(`window.isPremium=()=>true; S.settings.onboarded=true; A.setLang('${lang}'); S.settings.unit='kg'; S.profile=Object.assign(S.profile||{},{name:'A',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]});
    S.measures=[{id:'m',date:Date.now()-DAY,peso:80}]; save(); MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); A.goalNew(); LAYERS.splice(0,LAYERS.length-1,...[]); LAYERS.length=1; renderLayers(); pkP().type='peso'; refreshTop();`);
  await espera(80);
  const d = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);
  w.eval(`for(let i=LAYERS.length-1;i>=0;i--) if(LAYERS[i].t==='onboard') LAYERS.splice(i,1); renderLayers();`); await espera(30); const capas = w.eval('LAYERS.map(l=>l.t+":"+(l.p&&l.p.type)).join(",")'); w.document.getElementById('g_t').value = val; w.document.getElementById('g_d').value = d; w.eval('A.goalSave()'); await espera(60);
  const metas = w.eval('JSON.stringify((S.goals||[]).map(g=>g.target))'), toast = [...w.document.querySelectorAll('.toast')].map(t => t.textContent.trim()).pop() || '';
  // calculadora de discos
  w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); plateCalc(100);`); await espera(60);
  const inp = w.document.getElementById('pcw'); inp.value = val.replace('72', '102'); w.eval('A.pcCalc()'); await espera(60);
  const pc = w.document.getElementById('modals').textContent.replace(/\s+/g, ' ');
  const m = pc.match(/(Solo la barra|Just the bar|Só a barra)|(\d+(?:[.,]\d+)?)\s*kg[^·]{0,40}/);
  console.log(`[capas ${capas}] ${lang}-${region} · meta «${val} kg»: metas guardadas ${metas}, aviso «${toast}» · discos para «${inp.value} kg»: ${pc.slice(pc.indexOf('kg') - 40, pc.indexOf('kg') + 160)}${errs.length ? ' · errores: ' + errs.join(' | ') : ''}`);
}
process.exit(0);
