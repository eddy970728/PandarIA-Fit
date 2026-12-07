// Auditoría nocturna 1.13 · «Borrar todos los datos»: qué se borra y qué queda (idioma, unidades, copias de antes de actualizar)
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
for (const [lang, region, unit] of [['en', 'US', 'lb'], ['pt', 'BR', 'kg'], ['es', 'UY', 'kg']]){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 160)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = region;
    Object.defineProperty(w.navigator, 'language', {get: () => lang + '-' + region}); Object.defineProperty(w.navigator, 'languages', {get: () => [lang + '-' + region]});
    w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
  const w = dom.window; await espera(300);
  w.eval(`S.settings.onboarded=true; A.setLang('${lang}'); S.settings.unit='${unit}'; S.profile=Object.assign(S.profile||{},{name:'A',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]});
    S.sessions=[{id:'s1',start:Date.now()-DAY,end:Date.now()-DAY+3600e3,name:'X',ex:[]}]; S.measures=[{id:'m',date:Date.now()-DAY,peso:80}];
    localStorage.setItem(premigKey(DATA_VER-1), JSON.stringify({routines:[],sessions:[{id:'viejo'}],profile:{name:'A'}})); localStorage.setItem(premigKey(DATA_VER-1)+'-fecha', String(Date.now()-5*DAY)); save(true);`);
  const antes = w.eval(`JSON.stringify({lang:S.settings.lang, unit:S.settings.unit, premig:premigList().length})`);
  w.eval(`A.wipeData()`); await espera(50);
  const btn = [...w.document.querySelectorAll('[data-a="cbm"]')].find(b => /Borrar|Delete|Apagar/.test(b.textContent)); btn && btn.click(); await espera(150);
  const despues = JSON.parse(w.eval(`JSON.stringify({lang:S.settings.lang, unit:S.settings.unit, onboarded:S.settings.onboarded, sesiones:S.sessions.length, medidas:S.measures.length, perfil:!!(S.profile&&S.profile.name),
    premig:premigList().length, claves:Object.keys(localStorage)})`));
  const toast = (w.document.querySelector('.toast,#toast') || {}).textContent || '';
  const pantalla = w.document.body.textContent.replace(/\s+/g, ' ');
  const tieneEsp = /Datos borrados|Hoy toca|Empezar entreno|Mis rutinas/.test(pantalla);
  console.log(`\n== ${lang}-${region} (${unit}) antes: ${antes}\n   después: ${JSON.stringify(despues)}\n   aviso: «${toast.trim()}» · pantalla con textos en español: ${tieneEsp}${errs.length ? '\n   errores: ' + errs.join(' | ') : ''}`);
  // ¿Se puede volver a los datos de antes desde Ajustes?
  const opc = w.eval(`(()=>{ try{ return premigList().map(p=>p.v+':'+p.size).join(','); }catch(e){ return 'err '+e.message; } })()`);
  console.log(`   copias de antes de actualizar que siguen ofreciéndose en Ajustes › Datos de antes de actualizar: ${opc || 'ninguna'}`);
}
process.exit(0);
