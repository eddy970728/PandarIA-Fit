// Auditoría nocturna 1.13 · recetas propias en inglés y portugués: macros por ración y textos
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
for (const lang of ['en','pt']){
const errs=[]; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message||e).slice(0,150)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = lang==='en'?'US':'BR'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
const w = dom.window; await espera(300);
w.eval(`window.isPremium=()=>true; S.settings.onboarded=true; A.setLang('${lang}'); S.profile=Object.assign(S.profile||{},{name:'A',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]}); save(); MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); render();`);
const arroz = w.eval(`(Object.values(ALIM).find(f=>/^Arroz blanco cocido/.test(f.n))||{}).id`), pollo = w.eval(`(Object.values(ALIM).find(f=>/^Pechuga de pollo/.test(f.n))||{}).id`);
w.eval(`A.recNew(); const p=recP(); p.r.n='Mi plato'; p.r.items.push({f:'${arroz}',g:200},{f:'${pollo}',g:100}); refreshTop();`); await espera(100);
const ed = w.document.querySelector('#layers').textContent.replace(/\s+/g,' ');
w.eval(`A.recSave()`); await espera(100);
const F = JSON.parse(w.eval(`JSON.stringify(recetaFood(nd().recetas[0]))`));
const a = JSON.parse(w.eval(`JSON.stringify(alimGet('${arroz}'))`)), b = JSON.parse(w.eval(`JSON.stringify(alimGet('${pollo}'))`));
const esperado = (a.k*2 + b.k*1)/2;
console.log(lang, 'ración', F.por, 'kcal/ración', Math.round(F.k*F.por[0][1]/100), 'esperado', Math.round(esperado));
console.log(lang, 'editor:', ed.slice(0,400));
w.eval(`openLayer('alimBuscar',{q:'',tab:'propios',cat:''})`); await espera(150);
const t = [...w.document.querySelectorAll('#layers .layer')].pop().textContent.replace(/\s+/g,' ');
console.log(lang, 'propios:', t.slice(0,300));

console.log(lang, 'trS 1 ración:', w.eval(`trS('1 ración')`), '| errores:', errs.join(' | '));
}
process.exit(0);
