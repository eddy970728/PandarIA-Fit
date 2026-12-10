// 1.13.2 (Eddy, 9 dic): cada ejercicio puede ir en kg o en lb (p. ej. una máquina del gimnasio marcada en libras con la app en kilos).
// El peso se guarda siempre en kg; al cambiar la unidad del ejercicio solo cambian la columna, lo escrito y los saltos, con la conversión exacta.
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
  w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300);
w.eval(`window.confetti=()=>{}; S.settings.onboarded=true; S.settings.unit='kg'; S.settings.checkin=false; S.profile=Object.assign(S.profile||{},{name:'E',age:29,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]}); MODALS.length=0; render();`);
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + (x || '')}`); if (!c) mal++; };
const clic = el => el && el.dispatchEvent(new w.MouseEvent('click', {bubbles: true}));
const ex = w.eval(`Object.keys(EX).find(id=>EX[id].mode==='p'&&EX[id].eq.includes('maq')&&!EX[id].lastre)`);
w.eval(`S.routines.push({id:'rq',name:'Pierna',items:[{uid:'q1',exId:'${ex}',sets:[{t:'n',reps:10,kg:100},{t:'n',reps:10,kg:100}],rest:90}]}); save(); _startWorkout('rq');`); await espera(500);
w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); openLayer('workout');`); await espera(100);
const u = w.eval(`S.active.items[0].uid`);
const cab = () => w.eval(`[...document.querySelectorAll('.shead div')].map(d=>d.textContent).join(' ')`);
ok('Con la app en kg, la columna dice KG', /KG/.test(cab()), cab());
// cambiar a lb desde el menú ⋯ del ejercicio
w.eval(`A.wkMenu('${u}')`); await espera(30);
const b = [...w.document.querySelectorAll('#modals button')].find(x => /Usar libras/.test(x.textContent));
ok('El menú del ejercicio ofrece «Usar libras (lb) en este ejercicio»', !!b);
clic(b); await espera(250);
ok('El ejercicio queda en lb y la app sigue en kg', w.eval(`exUnit('${ex}')==='lb' && S.settings.unit==='kg'`));
ok('La columna pasa a LB', /LB/.test(cab()), cab());
const inp = () => w.document.querySelector(`#sr-${u}-0 input[data-f="kg"]`);
ok('100 kg se muestran como 220,5 lb', inp() && /220[.,]5/.test(inp().value + inp().placeholder), inp() && (inp().value + ' / ' + inp().placeholder));
// escribir 225 lb y que se guarde en kg
inp().value = '225'; w.eval(`IN.wk(document.querySelector('#sr-${u}-0 input[data-f="kg"]'))`);
const kg = w.eval(`S.active.items[0].sets[0].kg`);
ok('225 lb se guardan como 102,06 kg', Math.abs(kg - 225 / 2.20462) < 0.01, kg);
ok('Una máquina en lb sube de 10 en 10 lb (y en kg, de 5 en 5)', w.eval(`Math.abs(incFor(EX['${ex}'])*2.20462 - 10) < 1e-6`), w.eval(`incFor(EX['${ex}'])*2.20462`));
const exBar = w.eval(`Object.keys(EX).find(id=>EX[id].mode==='p'&&EX[id].eq.includes('bar')&&!EX[id].lastre)`);
w.eval(`S.settings.exUnit['${exBar}']='lb'`);
ok('Con barra en lb, el salto es de 2 discos de 2,5 lb (5 lb)', w.eval(`Math.abs(incFor(EX['${exBar}'])*2.20462 - 5) < 1e-6`), w.eval(`incFor(EX['${exBar}'])*2.20462`));
ok('Otros ejercicios siguen en kg', w.eval(`exUnit(Object.keys(EX).find(id=>id!=='${ex}'&&id!=='${exBar}'))==='kg'`));
ok('Historial del ejercicio en lb', w.eval(`fmtKg(100,'${ex}')`).endsWith('lb') && /220/.test(w.eval(`fmtKg(100,'${ex}')`)), w.eval(`fmtKg(100,'${ex}')`));
// volver a kg: se quita la excepción
w.eval(`A.wkMenu('${u}')`); await espera(30);
clic([...w.document.querySelectorAll('#modals button')].find(x => /Usar kilos/.test(x.textContent))); await espera(250);
ok('Volver a kilos quita la excepción y muestra 102,06 kg', w.eval(`!('${ex}' in S.settings.exUnit)`) && /102[.,]06/.test(inp().value), inp() && inp().value);
// con la app en lb, un ejercicio puede ir en kg
w.eval(`S.settings.unit='lb'; S.settings.exUnit={}; render();`);
ok('App en lb: el ejercicio ofrece «Usar kilos»', w.eval(`exUnitOpt('${ex}').label`).includes('kilos'));
ok('Ejercicios sin peso ni lastre no muestran la opción', w.eval(`exUnitOpt(Object.keys(EX).find(id=>EX[id].mode!=='p'&&!lastreDe(id)))===null`));
{ const base = w.eval(`Object.keys(EX).find(id=>lastreDe(id))`);
  ok('Un ejercicio al que se le puede añadir lastre ofrece la opción', !!w.eval(`exUnitOpt('${base}')`), base);
  w.eval(`S.settings.unit='kg'; S.settings.exUnit={}; exUnitOpt('${base}').fn()`);
  ok('Su versión con lastre usa la misma unidad (lb)', w.eval(`exUnit(lastreDe('${base}'))==='lb' && fmtKg(10, lastreDe('${base}')).endsWith('lb')`), w.eval(`fmtKg(10, lastreDe('${base}'))`)); }
{ w.eval(`S.settings.unit='kg'; S.settings.exUnit={}`);
  ok('Con coma decimal (es-UY, pt-BR): «22,5» se guarda como 22,5 kg', Math.abs(w.eval(`fromUnit('22,5')`) - 22.5) < 1e-9, w.eval(`fromUnit('22,5')`));
  w.eval(`S.settings.exUnit={'${ex}':'lb'}`);
  ok('Con coma y el ejercicio en lb: «50,5» lb → 22,9 kg', Math.abs(w.eval(`fromUnit('50,5','${ex}')`) - 50.5 / 2.20462) < 1e-9);
  ok('Texto sin número no guarda nada', w.eval(`fromUnit('abc')===null && fromUnit(' ')===null`)); w.eval(`S.settings.exUnit={}`); }
ok('Sin errores', !errs.length, errs.join(' | '));
console.log(res.join('\n')); console.log(mal ? `✗ ${mal} mal` : '✓ Todo correcto'); process.exit(mal ? 1 : 0);
