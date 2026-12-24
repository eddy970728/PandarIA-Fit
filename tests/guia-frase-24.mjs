// 2.0 · pruebas de Eddy (22 dic): en la guía, escribir «que» decía «No está en la guía» aunque «cocinar» sí encontraba.
// «que», «como», «qué puedo»… son palabras vacías: ahora se busca la frase tal cual (primero las preguntas que empiezan así)
// y, con menos de 3 letras, se pide seguir escribiendo. Además, las preguntas nuevas de la Batería 4 se encuentran en es/en/pt.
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
const casos = {
  es: {que: '¿Qué', frase: ['qué puedo cocinar', '¿Qué puedo cocinar con lo que tengo?'], palabras: ['cocinar', 'alcohol', 'gatorade', 'hrv', 'diabetes', 'celiaco', 'osteoporosis']},
  en: {que: 'What', frase: ['what can i cook', 'What can I cook with what I have?'], palabras: ['cook', 'alcohol', 'gatorade', 'hrv', 'diabetes', 'coeliac', 'osteoporosis']},
  pt: {que: 'O que', frase: ['o que posso cozinhar', 'O que posso cozinhar com o que tenho?'], palabras: ['cozinhar', 'alcool', 'gatorade', 'hrv', 'diabetes', 'celiaco', 'osteoporose']},
};
for (const lang of ['es', 'en', 'pt']){
  const C = casos[lang];
  w.eval(`A.setLang('${lang}'); MODALS.length=0; renderModals(); A.guiaAbrir();`); await espera(30);
  const inp = d.getElementById('guiaB');
  const escribe = async v => { inp.value = v; inp.dispatchEvent(new w.Event('input', {bubbles: true})); await espera(10); return d.getElementById('guiaL').textContent; };
  const sin = w.eval(`tx('No está en la guía todavía. Prueba con otras palabras o mira los temas.','It is not in the guide yet. Try other words or browse the topics.')`);
  const sigue = w.eval('cqSigue()');
  let t = await escribe('qu'); ok(`${lang}: con 2 letras pide seguir escribiendo`, t.includes(sigue) && !t.includes(sin), t.slice(0, 120));
  t = await escribe(lang === 'en' ? 'what' : 'que'); ok(`${lang}: «${lang === 'en' ? 'what' : 'que'}» ya no dice que no está en la guía y lista preguntas que empiezan así`, !t.includes(sin) && t.includes(C.que), t.slice(0, 160));
  t = await escribe(C.frase[0]); const pri = (d.querySelector('#guiaL [data-a]') || {}).textContent || '';
  ok(`${lang}: «${C.frase[0]}» pone primero «${C.frase[1]}»`, pri.includes(C.frase[1]), pri);
  for (const p of C.palabras){ t = await escribe(p); ok(`${lang}: «${p}» encuentra preguntas`, !t.includes(sin) && !!d.querySelector('#guiaL [data-a]'), t.slice(0, 120)); }
  // pantalla Pregunta a PandarIA (consulta)
  w.eval(`MODALS.length=0; renderModals();`);
  const pant = q => { const x = d.createElement('div'); x.innerHTML = w.eval(`SCREENS.consulta({q:${JSON.stringify(q)}})`); return x.textContent; };
  const sc = pant(lang === 'en' ? 'what' : 'que');
  ok(`${lang}: Pregunta a PandarIA con «${lang === 'en' ? 'what' : 'que'}» lista preguntas`, !sc.includes(w.eval(`tx('No encontré esa pregunta. Prueba con otras palabras o elige un tema.','I could not find that question. Try other words or pick a topic.')`)) && sc.includes(C.que));
  ok(`${lang}: Pregunta a PandarIA con 1 letra pide seguir escribiendo`, pant('q').includes(sigue));
}
// 24 dic (fluidez): abrir la guía marca lo nuevo como visto y guarda; volver a abrirla sin nada nuevo no reescribe los datos
{
  const g = w.eval(`(()=>{ const r={}; A.setLang('es'); S.nutri=S.nutri||{}; const dk=dayKey(Date.now()); nut().water[dk]=9000; MODALS.length=0; renderModals(); S.panda={visto:{},no:{}}; PANDA_HOY='';
    const ks=()=>Object.keys(S.panda.visto).length, dv=()=>PF_DV, abre=()=>{ MODALS.length=0; const a=dv(); A.guiaAbrir(); return dv()-a; };
    r.uno=abre(); r.vistos=ks(); r.agua=Object.keys(S.panda.visto).some(k=>k.startsWith('agua-')); r.punto=pandaEstado(); r.dos=abre(); r.tres=abre();
    const k=Object.keys(S.panda.visto)[0], ayer=Date.now()-30*3600000; S.panda.visto[k]=ayer; r.renueva=abre(); r.fecha=S.panda.visto[k]>ayer; r.cuatro=abre();
    S.panda.visto={}; for (let i=0;i<260;i++) S.panda.visto['x'+i]=1000+i; r.largo=abre(); r.tope=ks()<=200; r.sigue=pandaEstado().logro===0&&pandaEstado().nov===0; MODALS.length=0; renderModals(); return r; })()`);
  ok('la primera vez que se abre la guía, lo nuevo queda visto y se guarda', g.uno === 1 && g.vistos > 0 && g.agua && !g.punto.nov && !g.punto.logro, JSON.stringify(g));
  ok('volver a abrirla sin nada nuevo no vuelve a guardar', g.dos === 0 && g.tres === 0 && g.cuatro === 0, JSON.stringify(g));
  ok('lo visto hace más de un día se renueva y se guarda', g.renueva === 1 && g.fecha, JSON.stringify(g));
  ok('con más de 200 avisos vistos se quitan los más antiguos y lo de hoy sigue visto', g.largo === 1 && g.tope && g.sigue, JSON.stringify(g));
}
ok('Sin errores de JavaScript', !errs.length, errs.join(' | '));
console.log(res.join('\n'));
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(0);
