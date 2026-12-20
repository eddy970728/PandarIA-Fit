// Auditoría nocturna 1.13 · cambiar de idioma dos o tres veces seguidas en Ajustes › Pantalla (como quien prueba los idiomas)
// Compara lo que queda en pantalla con lo que se ve al abrir la misma pantalla directamente en ese idioma.
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
async function app(lang){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 150)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
    w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
  const w = dom.window; await espera(300);
  w.eval(`window.isPremium=()=>true; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'A',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]}); A.setLang('${lang}'); save();`);
  await espera(900); // 2.0 (ronda 11): la bienvenida del primer arranque se abre con un temporizador; esperar a que salga y cerrarla antes de abrir Ajustes
  w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); A.tab('ajustes'); render(); A.ajGrupo('idioma');`);
  await espera(150); return {w, errs};
}
const texto = w => { const capa = w.document.querySelector('#layers .layer:last-child'); return {capa: (capa ? capa.textContent : '').replace(/\s+/g, ' ').trim(), vista: w.document.getElementById('view').textContent.replace(/\s+/g, ' ').trim(),
  marca: [...w.document.querySelectorAll('[data-a="setLang"]')].filter(b => b.querySelector('svg')).map(b => b.dataset.v).join(',')}; };
const pal = s => new Set(s.split(/[\s·,.:;()«»"!?¿¡]+/).filter(x => x.length > 3));
for (const seq of [['en', 'pt'], ['en', 'es'], ['pt', 'en'], ['pt', 'es'], ['en', 'pt', 'es']]){
  const {w, errs} = await app('es');
  for (const l of seq){ const b = w.document.querySelector(`[data-a="setLang"][data-v="${l}"]`); if (b) b.click(); else w.eval(`A.setLang('${l}')`); await espera(200); }
  const fin = seq[seq.length - 1]; const a = texto(w); const ref = texto((await app(fin)).w);
  const dif = (x, y) => [...pal(x)].filter(p => !pal(y).has(p));
  const sobranCapa = dif(a.capa, ref.capa), sobranVista = dif(a.vista, ref.vista);
  console.log(`es → ${seq.join(' → ')}: marca en «${a.marca}» (debería «${fin}») · Ajustes › Idioma con ${sobranCapa.length} palabras que no tocan${sobranCapa.length ? ': ' + sobranCapa.slice(0, 14).join(' ') : ''} · pestaña Ajustes debajo: ${sobranVista.length}${sobranVista.length ? ': ' + sobranVista.slice(0, 10).join(' ') : ''}${errs.length ? ' · errores: ' + errs.join(' | ') : ''}`);
}
process.exit(0);
