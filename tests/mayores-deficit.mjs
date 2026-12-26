// 1.12 · ESPEN 2022 (geriatría): desde los 65 y sin obesidad se puede elegir bajar de peso, pero la app avisa al elegirlo,
// propone el mantenimiento y muestra el aviso en Nutrición. Con obesidad o antes de los 65, nada cambia.
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
  w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.requestAnimationFrame = () => 0; }});
const w = dom.window; await espera(400);
const res = []; let mal = 0; const ok = (n, c, d) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + (d || '')}`); if (!c) mal++; };
const perfil = (age, kg, cm, sex) => w.eval(`S.settings.onboarded=true; window.isPremium=()=>true; S.profile=Object.assign(S.profile||{},{name:'P',age:${age},height:${cm},weight:${kg},sex:'${sex}',fitness:'activo',injuries:[]}); S.measures.length=0; S.measures.push({id:'m',date:Date.now()-DAY,peso:${kg}}); nut().goal='mantener'; MODALS.length=0; renderModals();`); w.eval('MODALS.length=0; renderModals()');
const modal = () => [...w.document.querySelectorAll('#modals .modal')].map(m => m.textContent).filter(t => /ESPEN/.test(t)).join(' ');
const btnModal = i => { const m = [...w.document.querySelectorAll('#modals .modal')].find(m => /ESPEN/.test(m.textContent)); return m ? m.querySelector(i === 0 ? '.btn:not(.pri)' : '.btn.pri') : null; };
for (const lang of ['es', 'en', 'pt']){
  w.eval(`A.setLang('${lang}'); S.settings.trNuevaVista=true; MODALS.length=0; renderModals();`);
  // 85 años, 44 kg, 152 cm (IMC 19): avisa, permite y propone mantenimiento
  perfil(85, 44, 152, 'm');
  w.eval(`A.nGoal('bajar')`); await espera(20);
  const t = modal();
  ok(`${lang}: al elegir bajar de peso con 85 años e IMC 19 sale el aviso ESPEN antes de cambiar`, /ESPEN/.test(t) && w.eval(`nut().goal`) === 'mantener', t.slice(0, 120));
  btnModal(0).dispatchEvent(new w.MouseEvent('click', {bubbles: true})); await espera(200);
  const c = JSON.parse(w.eval(`JSON.stringify(calcNutrition())`));
  ok(`${lang}: si confirma, se respeta: objetivo bajar con déficit y marca de aviso`, w.eval(`nut().goal`) === 'bajar' && c.goal === 'bajar' && c.mayores === true && c.kcal < c.tdee, JSON.stringify([w.eval('nut().goal'), c.goal, c.mayores, c.kcal, c.tdee]));
  w.eval(`closeAllLayers(); MODALS.length=0; renderModals(); A.tab('nutricion'); render(); A.novAbrir('comida');`); await espera(30);
  const v = w.document.querySelector('#layers').textContent;
  ok(`${lang}: Nutrición muestra el aviso con el botón para pasar a mantenimiento`, /ESPEN/.test(v) && !!w.document.querySelector('#layers [data-a="nGoal"][data-v="mantener"]'), v.slice(0, 80));
  const bt = w.document.querySelector('#layers .banner [data-a="nGoal"][data-v="mantener"]'); if (bt) bt.dispatchEvent(new w.MouseEvent('click', {bubbles: true})); await espera(200);
  ok(`${lang}: el botón del aviso cambia a mantenimiento`, w.eval(`nut().goal`) === 'mantener');
  // si elige «mejor mantenimiento» en el aviso, se queda en mantenimiento
  w.eval(`MODALS.length=0; renderModals(); A.nGoal('bajar')`); await espera(20);
  { const b2 = btnModal(1); if (b2) b2.dispatchEvent(new w.MouseEvent('click', {bubbles: true})); } await espera(200);
  ok(`${lang}: «Mejor mantenimiento» deja el objetivo en mantener`, w.eval(`nut().goal`) === 'mantener' && !modal());
  // con obesidad (IMC 32) o con 40 años: sin aviso
  for (const [age, kg, d] of [[70, 92, 'IMC 32'], [40, 55, '40 años']]){
    perfil(age, kg, 170, 'h'); w.eval(`A.nGoal('bajar')`); await espera(20);
    const c2 = JSON.parse(w.eval(`JSON.stringify(calcNutrition())`));
    ok(`${lang}: ${d}: bajar de peso sin aviso`, !modal() && w.eval(`nut().goal`) === 'bajar' && !c2.mayores, modal().slice(0, 80));
  }
}
ok('sin errores', !errs.length, errs.join(' | '));
console.log(res.join('\n')); console.log(mal ? `\n✗ ${mal} fallos` : '\n✓ Todo correcto'); process.exit(mal ? 1 : 0);
