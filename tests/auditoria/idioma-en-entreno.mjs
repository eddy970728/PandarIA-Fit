// Auditoría nocturna 1.13 · cambiar de idioma con un entreno abierto y el descanso en marcha
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 150)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
  w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; w.speechSynthesis = {speak(){}, cancel(){}, getVoices: () => []}; }});
const w = dom.window; await espera(300);
w.eval(`window.isPremium=()=>true; S.settings.onboarded=true; S.settings.bigRest=true; S.profile=Object.assign(S.profile||{},{name:'A',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]});
  S.routines=[newRoutine({name:'Fuerza A',pandaria:true,items:[buildItem('press_banca','musculo',3),buildItem('sentadilla','musculo',3)]})]; save();
  _startWorkout(S.routines[0].id); MODALS.length=0; renderModals(); render();`); await espera(200);
// marcar la primera serie para que empiece el descanso
const chk = w.document.querySelector('[data-a="wkCheck"]');
if (chk) chk.click(); await espera(150);
const desc0 = w.eval('!!(S.active&&S.active.rest)');
const palabras = /\b(Descanso|Serie|Siguiente|Terminar|Añadir serie|Saltar|Calentamiento|repeticiones|Sentadilla|Press de banca)\b/;
for (const l of ['en', 'pt', 'es']){
  w.eval(`A.setLang('${l}')`); await espera(200);
  const t = [...w.document.querySelectorAll('#view,#layers,#modals,.restov,#restov')].map(e => e.textContent).join(' ').replace(/\s+/g, ' ');
  const m = l === 'es' ? null : t.match(palabras);
  console.log(`${l}: entreno abierto ${w.eval('!!S.active')} · descanso sigue ${w.eval('!!(S.active&&S.active.rest)')} · palabra en español: ${m ? '«' + m[0] + '» … ' + t.slice(Math.max(0, m.index - 60), m.index + 60) : 'ninguna'}`);
}
// tras volver a español: ¿queda algo en portugués o inglés? (texto y nombres para lectores de pantalla)
{ const capa = () => [...w.document.querySelectorAll('#view,#layers,#modals')].map(e => e.textContent + ' ' + [...e.querySelectorAll('[aria-label],[placeholder],[title]')].map(x => (x.getAttribute('aria-label')||'') + ' ' + (x.getAttribute('placeholder')||'') + ' ' + (x.getAttribute('title')||'')).join(' ')).join(' ').replace(/\s+/g, ' ');
  const a = capa(); w.eval('render(); refreshTop && refreshTop();'); await espera(150); const b = capa();
  const solo = [...new Set(a.split(/(?<=[a-zà-ú])\s+(?=[A-ZÁ-Úa-zà-ú])/).map(x=>x.trim()))].filter(x => x.length > 3 && !b.includes(x)).slice(0, 12);
  console.log('es tras en→pt→es, textos que desaparecen al volver a dibujar:', solo.length ? solo.join(' · ') : 'ninguno');
  const aria = [...w.document.querySelectorAll('[aria-label]')].map(x => x.getAttribute('aria-label')).filter(x => /\b(feita|Marcar série|Mark set|Rest|Next|Finish|Skip)\b/.test(x)); console.log('aria-label en otro idioma tras volver a dibujar:', [...new Set(aria)].slice(0, 6).join(' · ') || 'ninguno'); }
{ const t = [...w.document.querySelectorAll('#view,#layers,#modals')].map(e => e.textContent).join(' ').replace(/\s+/g, ' ');
  const m = t.match(/\b(Próximo|Adicionar|Treino|treino|séries|Série|Pular|Concluir|Add set|Finish|Workout|Next|Skip|Rest|Bench press|Barbell|Supino|Agachamento)\b/g);
  console.log('es tras en→pt→es, palabras en portugués o inglés que se ven:', m ? [...new Set(m)].join(', ') : 'ninguna');
  for (const x of [...new Set(m||[])]){ const els = [...w.document.querySelectorAll('#view *,#layers *,#modals *')].filter(e => e.children.length === 0 && e.textContent.includes(x)); els.slice(0,2).forEach(e => console.log('   ', x, '→', e.tagName, (e.closest('[id]')||{}).id, '«' + e.textContent.trim().slice(0, 80) + '»', e.closest('.layer') ? 'capa' : '')); } }
console.log('descanso empezó:', desc0, '· botón usado:', chk ? chk.outerHTML.slice(0, 90) : 'ninguno', '· errores:', errs.join(' | ') || 'ninguno');
process.exit(0);
