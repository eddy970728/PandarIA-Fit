// 1.12 · Buscar en la guía de PandarIA: al escribir, el cuadro no cambia de altura con cada letra y,
// al borrar la búsqueda, solo cambia la lista (antes se rehacía todo el cuadro y en iPhone el teclado se cerraba y abría).
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
  w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.requestAnimationFrame = () => 0; }});
const w = dom.window, d = w.document; await espera(400);
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + (x || '')}`); if (!c) mal++; };
w.eval(`S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'P',age:30,height:175,weight:75,sex:'h',fitness:'activo',injuries:[]}); MODALS.length=0; renderModals();`);
for (const lang of ['es', 'en', 'pt']){
  w.eval(`A.setLang('${lang}'); MODALS.length=0; renderModals(); A.guiaAbrir();`); await espera(30);
  const inp = d.getElementById('guiaB'), g = d.querySelector('.pfguia');
  ok(`${lang}: la guía abre con el buscador`, !!inp && !!g);
  inp.focus(); inp.dispatchEvent(new w.FocusEvent('focusin', {bubbles: true})); await espera(80);
  ok(`${lang}: al tocar el buscador, el cuadro toma la altura fija`, g.classList.contains('busca'));
  const escribe = async v => { inp.value = v; inp.dispatchEvent(new w.Event('input', {bubbles: true})); await espera(10); };
  const ini = d.getElementById('guiaL').textContent;
  await escribe('a'); const l1 = d.getElementById('guiaL').innerHTML;
  await escribe('ay'); await escribe('ayu'); const l3 = d.getElementById('guiaL').innerHTML;
  ok(`${lang}: con cada letra cambia la lista y el cuadro sigue con altura fija`, l1 !== ini && d.querySelector('.pfguia') === g && g.classList.contains('busca'));
  await escribe('');
  ok(`${lang}: al borrar todo vuelve la lista de inicio sin rehacer el cuadro ni el campo`, d.getElementById('guiaB') === inp && d.querySelector('.pfguia') === g && d.getElementById('guiaL').textContent === ini, (()=>{ const a=ini, b=d.getElementById('guiaL').textContent; let i=0; while(i<a.length&&a[i]===b[i]) i++; return a.slice(i-40,i+80)+' ≠ '+b.slice(i-40,i+80); })());
  ok(`${lang}: el campo sigue con el foco (el teclado no se cierra)`, d.activeElement === inp);
  const css = [...d.querySelectorAll('style')].map(x => x.textContent).join('');
  if (lang === 'es') ok('CSS: altura fija al buscar y ventanas ajustadas a la parte visible con el teclado del iPhone', /\.pfguia\.busca\{height:min\(70vh,580px\)\}/.test(css) && /html\.kb \.scrim\{top:var\(--vvt,0px\);bottom:auto;height:var\(--vvh,100%\)\}/.test(css));
}
ok('Sin errores de JavaScript', !errs.length, errs.join(' | '));
console.log(res.join('\n'));
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(0);
