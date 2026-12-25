// Revisión de ejercicios (bloque 3): comprueba TODOS los ejercicios, los ya revisados y los que vengan.
// - datos: músculos válidos, cada técnica propia (TEC_EX_ID) apunta a un ejercicio y a una técnica que existen, sin «…»
// - ficha de cada ejercicio en es, en y pt: se abre sin errores y en inglés/portugués no queda ningún texto en español
//   (consejo, nombre de la técnica, pasos y errores)
// Uso: node tests/ejercicios-revision.mjs
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const html = fs.readFileSync(process.argv[2] || new URL('../www/index.html', import.meta.url), 'utf8');
const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
  w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}});
  w.requestAnimationFrame = () => 0; }});
const w = dom.window; await espera(400);
w.eval(`S.settings.onboarded=true; window.isPremium=()=>true; MODALS.length=0; renderModals();`);
const fallos = []; const mal = (n, d) => fallos.push(n + (d ? ' · ' + d : ''));

// 1) datos
const D = JSON.parse(w.eval(`JSON.stringify({ex:Object.values(EX).filter(o=>!o.custom).map(o=>({id:o.id,prim:o.prim,sec:o.sec,tip:o.tip,pat:o.pat})),
  mus:Object.keys(MUSCLES), tecId:TEC_EX_ID, tec:Object.keys(TEC_EX), pats:Object.keys(PATTERNS)})`));
for (const e of D.ex){
  for (const m of [...e.prim, ...e.sec]) if (!D.mus.includes(m)) mal('músculo desconocido', `${e.id}: ${m}`);
  if (e.prim.some(m => e.sec.includes(m))) mal('músculo repetido como principal y secundario', e.id);
  if (!D.pats.includes(e.pat)) mal('patrón desconocido', `${e.id}: ${e.pat}`);
  if (/…|\.\.\./.test(e.tip || '')) mal('consejo cortado con «…»', e.id);
}
const ids = new Set(D.ex.map(e => e.id));
for (const [id, k] of Object.entries(D.tecId)){
  if (!ids.has(id)) mal('técnica propia para un ejercicio que no existe', id);
  if (!D.tec.includes(k)) mal('técnica propia que no existe', `${id} → ${k}`);
}
for (const k of D.tec) if (!Object.values(D.tecId).includes(k)) mal('técnica propia sin ningún ejercicio', k);

// 2) fichas en los tres idiomas
const texto = () => { const l = w.document.querySelector('#layers .layer:last-child'); return l ? l.textContent.replace(/\s+/g, ' ') : ''; };
// La pantalla traduce con un diccionario que, si no encuentra la frase exacta, pone la más parecida (puede ser otra).
// Por eso se exige la entrada EXACTA de cada texto: inglés (EN_TIP por id; EN_PAT y demás tablas «es|en») y portugués (PT_TXT).
const ENK = new Set(html.split('\n').map(l => { const i = l.indexOf('|'); return i > 0 ? l.slice(0, i) : null; }).filter(Boolean));
const ENTIP = new Set(JSON.parse(w.eval(`JSON.stringify(EN_TIP.split('\\n').map(l=>l.slice(0,l.indexOf('|'))))`)));
const PTK = new Set(JSON.parse(w.eval('JSON.stringify(ptDatos().map(x=>x[0]))')));
for (const e of D.ex){
  const src = JSON.parse(w.eval(`(()=>{ const ex=getEx('${e.id}'), P=exTecnica(ex); return JSON.stringify([P.n,...(typeof PASOS_EX!=='undefined'&&PASOS_EX[ex.id]?[]:P.steps),...P.err].filter(Boolean)); })()`));
  if (e.tip && !ENTIP.has(e.id)) mal('en: consejo sin traducción', e.id);
  if (e.tip && !PTK.has(e.tip)) mal('pt: consejo sin traducción', `${e.id}: «${e.tip.slice(0, 70)}»`);
  for (const x of src){
    if (!ENK.has(x)) mal('en: técnica sin traducción exacta', `${e.id}: «${x.slice(0, 70)}»`);
    if (!PTK.has(x)) mal('pt: técnica sin traducción exacta', `${e.id}: «${x.slice(0, 70)}»`);
  }
}
let abiertas = 0;
for (const lang of ['es', 'en', 'pt']){
  w.eval(`A.setLang('${lang}')`); await espera(50);
  for (const e of D.ex){
    const n0 = errs.length;
    try{
      w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); A.openEx('${e.id}')`);
    }catch(x){ mal(`${lang}: la ficha falla al abrirse`, `${e.id}: ${x.message}`); continue; }
    abiertas++; await espera(0); // la traducción de la pantalla llega con un MutationObserver
    const t = texto();
    if (errs.length > n0) mal(`${lang}: error al abrir la ficha`, `${e.id}: ${errs.slice(n0).join(' | ')}`);
    if (!t) { mal(`${lang}: ficha vacía`, e.id); continue; }
    if (/…/.test(t)) mal(`${lang}: texto cortado con «…» en la ficha`, e.id);
  }
}
w.eval(`A.setLang('es')`);
console.log(`${D.ex.length} ejercicios · ${Object.keys(D.tecId).length} con técnica propia · ${abiertas} fichas abiertas (es/en/pt)`);
if (fallos.length){ console.log(`✗ ${fallos.length} fallo(s):\n- ` + [...new Set(fallos)].slice(0, 60).join('\n- ')); process.exit(1); }
console.log('✓ Todo correcto'); process.exit(0);
