// Auditoría nocturna 1.13 · campos (input, select, textarea) sin nombre para lectores de pantalla (VoiceOver, TalkBack):
// sin <label>, aria-label, placeholder ni title. Pestañas y pantallas principales con un usuario con datos.
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; }});
const w = dom.window; await espera(300);
w.eval(`window.isPremium=()=>true; window.confetti=()=>{}; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'Ana',age:30,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]});
  generateProgram({goal:'musculo',days:3,minutes:45,level:'principiante',priorities:[],equip:S.settings.equip}).forEach(d=>S.routines.push(newRoutine({name:d.name,items:d.items,pandaria:true,goal:'musculo'}))); save(); render();`);
const sitios = [['tab', 'rutinas'], ['tab', 'nutricion'], ['tab', 'ayuno'], ['tab', 'mipandaria'], ['tab', 'historial'], ['tab', 'explorar'], ['tab', 'ajustes'],
  ['act', `_startWorkout(S.routines[0].id); MODALS.length=0; renderModals();`], ['act', `openEditor(S.routines[0])`], ['act', `A.openLib()`], ['act', `openLayer('alimBuscar',{})`], ['act', `A.alNew&&A.alNew()`], ['act', `openLayer('profile',{})`], ['act', `A.openIntervals&&A.openIntervals()`], ['act', `A.retoNuevo()`]];
const out = new Map();
for (const [t, v] of sitios){
  try{ w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); S.active=null;`); if (t === 'tab') w.eval(`A.tab('${v}')`); else w.eval(v); await espera(60); }catch(e){ out.set(v + ' (no se pudo abrir: ' + e.message.slice(0, 50) + ')', ''); continue; }
  w.document.querySelectorAll('input:not([type=hidden]):not([type=file]),select,textarea').forEach(el => {
    if (el.closest('[hidden]')) return;
    const id = el.id, lab = id && w.document.querySelector(`label[for="${id}"]`), dentro = el.closest('label');
    const prev = el.closest('.field') && el.closest('.field').querySelector('label');
    if (el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.getAttribute('title') || lab || dentro || el.getAttribute('aria-labelledby')) return;
    const desc = `${el.tagName.toLowerCase()}${el.type ? '[' + el.type + ']' : ''} ${el.dataset.in || el.dataset.ch || el.id || el.className || ''}`.trim();
    out.set(`${t === 'tab' ? v : v.slice(0, 40)} · ${desc}${prev ? ' (tiene texto encima, sin unir con for=)' : ''}`, '');
  });
}
console.log(`${out.size} campos sin nombre accesible`); [...out.keys()].slice(0, 40).forEach(k => console.log(' - ' + k));
process.exit(0);
