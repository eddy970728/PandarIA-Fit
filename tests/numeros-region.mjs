// 1.13 · Números con coma o con punto según la región del teléfono, en todos los campos donde se escriben datos.
// El fallo de Eddy: en Cuerpo, con el iPhone en Uruguay (coma decimal), tocar la coma no hacía nada (campos type="number").
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const leer = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const html = leer('www/index.html'), nat = leer('www/native.js');
const espera = ms => new Promise(r => setTimeout(r, ms));
async function app({region = 'UY', lang = 'es', unit = 'kg', dev = null} = {}){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
    if (region) w.PF_REGION = region; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
  const w = dom.window; await espera(300);
  w.eval(`window.confetti=()=>{}; S.settings.onboarded=true; S.settings.lang='${lang}'; S.settings.unit='${unit}'; S.profile=Object.assign(S.profile||{},{name:'E',age:29,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]});
    ${dev ? `S.settings.devFmt=${JSON.stringify(dev)};` : ''} NUMF.k=null; MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); render();`);
  return {w, errs};
}
// Escribe en un campo como lo haría el teclado (valor + evento input)
const escribir = (w, el, v) => { const d = Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, 'value'); d.set.call(el, v); el.dispatchEvent(new w.Event('input', {bubbles: true})); el.dispatchEvent(new w.Event('change', {bubbles: true})); };
const crudo = (w, el) => el.getAttribute('value') ?? '';
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + (x || '')}`); if (!c) mal++; };

// 1) Formato de números según la región
{ const casos = [['UY', 'es', null, '1,5', '1.240'], ['MX', 'es', null, '1.5', '1,240'], ['AR', 'es', null, '1,5', '1.240'], ['US', 'es', null, '1.5', '1,240'],
    ['US', 'en', null, '1.5', '1,240'], ['BR', 'pt', null, '1,5', '1.240'], ['UY', 'es', {region: 'UY', dec: '.'}, '1.5', null], ['US', 'en', {region: 'DE', dec: ','}, '1,5', null]];
  for (const [r, l, dev, d15, d1240] of casos){
    const {w} = await app({region: r, lang: l, dev});
    const a = w.eval('fmtNum(1.5)'), b = w.eval('fmtNum(1240)');
    ok(`Formato ${l}-${r}${dev ? ' (teléfono con «' + dev.dec + '»)' : ''}: 1,5 → «${d15}»${d1240 ? ', 1240 → «' + d1240 + '»' : ''}`, a === d15 && (!d1240 || b === d1240), a + ' · ' + b);
  }
}
// 2) El teléfono avisa de su región y separador (iPhone PFGlass.info · Android PandaNative.formato)
{ const {w} = await app({region: null, lang: 'es'});
  w.eval(`aplicarFmtDisp('MX', '.')`); const a = w.eval('fmtNum(2.5)');
  w.eval(`aplicarFmtDisp('UY', ',')`); const b = w.eval('fmtNum(2.5)');
  ok('Con la región que da el teléfono: México 2.5 · Uruguay 2,5 (y se guarda para la próxima vez)', a === '2.5' && b === '2,5' && w.eval('S.settings.devFmt.region') === 'UY', a + ' · ' + b); }

// 3) Cuerpo: peso, grasa y medidas con coma y con punto
for (const [r, sep] of [['UY', ','], ['MX', '.']]){
  const {w, errs} = await app({region: r});
  w.eval(`A.addMeasure()`); await espera(200);
  const peso = w.document.getElementById('m_peso'), cint = w.document.getElementById('m_cintura'), grasa = w.document.getElementById('m_grasa');
  ok(`Cuerpo (${r}): campos de texto con teclado decimal (en iPhone, type="number" bloqueaba la coma)`, !!peso && peso.type === 'text' && peso.getAttribute('inputmode') === 'decimal', peso && peso.outerHTML.slice(0, 120));
  escribir(w, peso, sep === ',' ? '72,5' : '72.5'); escribir(w, cint, sep === ',' ? '81,3' : '81.3'); if (grasa) escribir(w, grasa, sep === ',' ? '18,7' : '18.7');
  w.eval('A.mSave()'); await espera(200);
  const m = JSON.parse(w.eval('JSON.stringify(S.measures[S.measures.length-1]||{})'));
  ok(`Cuerpo (${r}): ${sep === ',' ? '72,5 · 81,3 · 18,7' : '72.5 · 81.3 · 18.7'} se guardan bien`, m.peso === 72.5 && m.cintura === 81.3 && (!grasa || m.grasa === 18.7), JSON.stringify(m));
  ok(`Sin errores (cuerpo ${r})`, !errs.length, errs.join(' | '));
}
// 4) Cuerpo en libras: 160,5 lb → 72,8 kg
{ const {w} = await app({region: 'UY', unit: 'lb'});
  w.eval(`A.addMeasure()`); await espera(200);
  escribir(w, w.document.getElementById('m_peso'), '160,5'); w.eval('A.mSave()'); await espera(200);
  const p = +w.eval('S.measures[S.measures.length-1].peso');
  ok('Cuerpo en libras con coma: 160,5 lb → 72,8 kg', Math.abs(p - 72.8) < 0.05, String(p)); }
// 5) Entreno: kilos de la serie con coma, y el valor se muestra con el separador del teléfono
{ const {w, errs} = await app({region: 'UY'});
  w.eval(`S.routines=[newRoutine({name:'F',pandaria:true,items:[buildItem('press_banca','musculo',3)]})]; _startWorkout(S.routines[0].id); MODALS.length=0; renderModals(); render();`); await espera(300);
  let kg = w.document.querySelector('input[data-in="wk"][data-f="kg"]');
  ok('Entreno: el campo de kilos acepta coma (texto con teclado decimal)', !!kg && kg.type === 'text' && kg.getAttribute('inputmode') === 'decimal', kg && kg.outerHTML.slice(0, 120));
  escribir(w, kg, '22,5');
  const v = +w.eval('S.active.items[0].sets[0].kg');
  ok('Entreno: 22,5 kg se guarda como 22,5', v === 22.5, String(v));
  w.eval(`for (let i=LAYERS.length-1;i>=0;i--) if (LAYERS[i].t!=='workout') LAYERS.splice(i,1); renderLayers();`); await espera(300);
  kg = w.document.querySelector('input[data-in="wk"][data-f="kg"]');
  ok('Entreno: al volver a dibujar se ve «22,5» (no «22.5»)', kg && crudo(w, kg) === '22,5', kg && crudo(w, kg));
  escribir(w, kg, '');
  ok('Entreno: borrar el campo deja la serie sin peso (no 0 ni NaN)', w.eval('S.active.items[0].sets[0].kg') == null, String(w.eval('S.active.items[0].sets[0].kg')));
  escribir(w, kg, '20.5'); ok('Entreno: con punto también vale (teclados que solo tienen punto)', +w.eval('S.active.items[0].sets[0].kg') === 20.5);
  ok('Sin errores (entreno)', !errs.length, errs.join(' | ')); }
// 6) Perfil: peso con coma
{ const {w, errs} = await app({region: 'UY'});
  w.eval('A.openProfile()'); await espera(200);
  const pw = w.document.getElementById('pf_weight');
  ok('Perfil: el peso se muestra con coma («80» o con decimales «80,4»)', !!pw && pw.type === 'text', pw && pw.outerHTML.slice(0, 120));
  escribir(w, pw, '80,4'); w.eval('A.pfSave()'); await espera(200);
  ok('Perfil: 80,4 kg se guarda bien', +w.eval('S.profile.weight') === 80.4, String(w.eval('S.profile.weight')));
  w.eval('A.openProfile()'); await espera(600);
  const ult = [...w.document.querySelectorAll('#pf_weight')].pop();
  ok('Perfil: al volver a abrirlo se ve «80,4»', crudo(w, ult) === '80,4', crudo(w, ult));
  ok('Sin errores (perfil)', !errs.length, errs.join(' | ')); }
// 7) Ventana para escribir un número (promptBox): muestra con coma y devuelve con punto
{ const {w} = await app({region: 'UY'});
  w.eval(`promptBox({title:'Cantidad', type:'number', value:2.5, ok:v=>{ window.__v=v; }})`); await espera(150);
  const i = w.document.getElementById('pbx');
  ok('Ventana de número: texto con teclado decimal y valor «2,5»', !!i && i.type === 'text' && i.getAttribute('inputmode') === 'decimal' && crudo(w, i) === '2,5', i && i.outerHTML.slice(0, 160));
  escribir(w, i, '3,25'); w.document.querySelector('.modal .btn.pri').dispatchEvent(new w.MouseEvent('click', {bubbles: true})); await espera(100);
  ok('Ventana de número: 3,25 llega como 3.25', String(w.eval('window.__v')) === '3.25', String(w.eval('window.__v'))); }
// 8) Ningún campo decimal queda como type="number" (en iPhone no deja escribir la coma)
{ const malos = (html.match(/<input[^<>]*type="number"[^<>]*inputmode="decimal"[^<>]*>/g) || []).concat(html.match(/<input[^<>]*inputmode="decimal"[^<>]*type="number"[^<>]*>/g) || []);
  ok('Ningún campo decimal es type="number"', !malos.length, malos.slice(0, 2).join(' | '));
  const dyn = /type="\$\{mode\|\|'number'\}"/.test(html);
  ok('Tampoco los de «Nuevo alimento»', !dyn); }
// 9) Reloj: separadores según la región del reloj, no según el idioma
{ const sw = fs.readFileSync(new URL('../watch/PandarIAWatch/EntrenoEnCurso.swift', import.meta.url), 'utf8'), cp = fs.readFileSync(new URL('../watch/PandarIAWatch/Complicaciones.swift', import.meta.url), 'utf8');
  ok('Reloj: kilos, decimales y miles con los separadores de la región (Locale.current)', /Locale\.current\.decimalSeparator/.test(sw) && /Locale\.current\.groupingSeparator/.test(sw) && !/Idioma\.actual (==|!=) "en" \? "," : "\."/.test(sw) && !/"en" \? t : t\.replacingOccurrences/.test(sw));
  ok('Reloj: litros de la complicación con el separador de la región', /Locale\.current\.decimalSeparator/.test(cp) && !/idioma == "en" \? s : s\.replacingOccurrences/.test(cp)); }
// 10) Nativo: iPhone y Android dicen su región y separador
{ const gl = fs.readFileSync(new URL('../plugins/pandaria-glass/ios/Sources/PFGlassPlugin/PFGlassPlugin.swift', import.meta.url), 'utf8'), ax = fs.readFileSync(new URL('../scripts/android-extra.mjs', import.meta.url), 'utf8');
  ok('iPhone: PFGlass.info da región y separador decimal', /"region":/.test(gl) && /decimalSeparator/.test(gl));
  ok('Android: PandaNative.formato da región y separador decimal', /public void formato\(PluginCall call\)/.test(ax) && /getDecimalSeparator/.test(ax));
  ok('La app los usa al arrancar (iPhone y Android)', /aplicarFmtDisp\(r\.region, r\.decimal\)/.test(nat) && /aplicarFmtDisp\(r\.region, r\.decimal\)/.test(leer('www/glass.js'))); }
console.log(res.join('\n'));
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(0);
