// 2.0 · Ronda 2 de pruebas intensivas (20 dic 2026): rutinas, editor y entreno en curso (series, descanso, récords).
// Comprueba series, descanso, récords personales, números raros, terminar/descartar sin duplicar, rutinas vacías, borrar con deshacer
// y que la pantalla de rutinas y el entreno salgan sin NaN ni español en en/pt.
// Uso: node tests/rutinas-20.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.RT20_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, RT20_HIJO: '1', RT20_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Rutinas y entreno 2.0');
  process.exit(mal ? 1 : 0);
}

const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.RT20_NOMBRE;
let n = 0, mal = 0;
const DE_JSDOM = /Not implemented|createObjectURL|HTMLMediaElement|scrollTo is not a function|scrollBy is not a function/;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 31 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const base = () => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='es'; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true});
  S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; save(true); render();`);
base(); a.avanzar(2000); a.errores.splice(0); limpiar();
const mk = (id = 'r1') => ev(`(()=>{ S.routines=S.routines.filter(r=>r.id!=='${id}'); const r=newRoutine({id:'${id}',name:'Mi rutina',pandaria:false,items:[
  {uid:'u1',exId:'press_banca',rest:90,sets:[{t:'c',kg:20,reps:10},{t:'n',kg:60,reps:8},{t:'n',kg:60,reps:8},{t:'n',kg:60,reps:8}]},
  {uid:'u2',exId:'flexiones_pared',rest:60,sets:[{t:'n',reps:15},{t:'n',reps:15}]},
  {uid:'u3',exId:'superman',rest:30,sets:[{t:'n',time:30}]}]}); S.routines.push(r); save(true); })()`);
const act = () => J('S.active');
const set = (u, i, o) => ev(`Object.assign(wkItem('${u}').sets[${i}], ${JSON.stringify(o)})`);
const hecha = (u, i, o = {}) => { set(u, i, o); ev(`completeSet('${u}',${i},true)`); return ev(`wkItem('${u}').sets[${i}].done`); };

// ---------- 1. Empezar ----------
mk(); ev('A.startWorkout("r1")'); a.avanzar(300);
ok('empezar abre el entreno con los 3 ejercicios', ev('!!S.active') && act().items.length === 3 && ev('LAYERS.some(l=>l.t==="workout")'));
ok('cada serie empieza sin hacer y sin números inventados', act().items.every(it => it.sets.every(s => !s.done && s.kg == null && s.reps == null && s.time == null)));
ok('empezar otra rutina con una en curso no la pisa', (() => { mk('r2'); ev('A.startWorkout("r2")'); a.avanzar(200); const ok1 = ev('S.active.routineId') === 'r1'; limpiar(); ev('openLayer("workout")'); return ok1; })());
ok('empezar la misma rutina otra vez solo la reabre', (() => { const s0 = ev('S.active.start'); ev('A.startWorkout("r1")'); return ev('S.active.start') === s0; })());
ev('S.active=null; save(true)'); limpiar();
ev('S.routines.push(newRoutine({id:"vacia",name:"Vacía",items:[]})); A.startWorkout("vacia")');
ok('una rutina vacía no empieza entreno', ev('S.active') === null);
ok('empezar una rutina borrada (widget, atajo, aviso viejo) no lanza error ni empieza entreno', (() => { let l = false; try { ev('A.startWorkout("fantasma")'); } catch (e) { l = true; } return !l && ev('S.active') === null; })());

// ---------- 2. Series, números y descanso ----------
ev('A.startWorkout("r1")'); a.avanzar(200);
ok('serie normal con kg y reps se marca', hecha('u1', 1, { kg: 60, reps: 8 }) === true);
ok('al marcarla se abre el descanso de 90 s', act().rest && act().rest.total === 90 && act().rest.uid === 'u1' && act().rest.i === 1, JSON.stringify(act().rest));
a.avanzar(95000);
ev('refreshTop()');
ev('A.wkRestAdj("skip")');
ok('saltar el descanso lo cierra y guarda el descanso real', act().rest === null && ev('wkItem("u1").sets[1].rd') != null && ev('wkItem("u1").sets[1].rd') <= 90, ev('wkItem("u1").sets[1].rd'));
ev('A.wkCheck("u1|1")');
ok('desmarcar una serie la deja sin hacer y sin descanso', ev('wkItem("u1").sets[1].done') === false && act().rest === null);
ok('serie sin repeticiones no se marca', hecha('u2', 0, { reps: null, sr: null, tr: null }) === false);
ok('número negativo no se marca', hecha('u1', 2, { kg: -5, reps: 8 }) === false);
ok('1000 kg pide confirmación y no se marca solo', (() => { set('u1', 2, { kg: 1000, reps: 8 }); ev('completeSet("u1",2)'); return ev('wkItem("u1").sets[2].done') === false && ev('MODALS.length') > 0; })());
limpiar(); set('u1', 2, { kg: 60, reps: 8, done: false });
ok('el calentamiento nunca da récord', (() => { ev('S.active.rec.press_banca={kg:50,reps:0,time:0}'); hecha('u1', 0, { kg: 100, reps: 10 }); return ev('wkItem("u1").sets[0].pr') !== true; })());
ok('superar tu récord marca ★ y lo guarda en la serie', (() => { ev('S.active.rec.press_banca={kg:50,reps:8,time:0}'); hecha('u1', 2, { kg: 65, reps: 8 }); return ev('wkItem("u1").sets[2].pr') === true && ev('S.active.rec.press_banca.kg') === 65; })());
ok('igualar el récord no lo marca', (() => { hecha('u1', 3, { kg: 65, reps: 8 }); return ev('wkItem("u1").sets[3].pr') !== true; })());
ok('ejercicio por tiempo se marca con segundos', hecha('u3', 0, { time: 35 }) === true);
ok('añadir una serie suma una sin hacer', (() => { const k = act().items[0].sets.length; ev('A.wkAddSet("u1")'); const s = act().items[0].sets; return s.length === k + 1 && s[k].done === false; })());
ok('no se puede borrar la última serie de un ejercicio', (() => { const it = ev('wkItem("u3")'); ev('A.wkSetType("u3|0")'); return ev('wkItem("u3").sets.length') === 1; })());
limpiar();

// ---------- 3. Terminar ----------
const nS = ev('S.sessions.length');
ev('finishWorkout("save", Date.now())'); ev('finishWorkout("save", Date.now())'); a.avanzar(300);
ok('terminar dos veces seguidas guarda un solo entreno', ev('S.sessions.length') === nS + 1, ev('S.sessions.length'));
const s = J('S.sessions[S.sessions.length-1]');
ok('el entreno guarda solo series hechas', s.items.every(it => it.sets.every(x => x.done)));
ok('el volumen es la suma de kg×reps sin calentamiento', s.vol === s.items.reduce((v, it) => v + it.sets.filter(x => x.t !== 'c').reduce((b, x) => b + (+x.kg || 0) * (+x.reps || 0), 0), 0), s.vol);
ok('los récords del entreno son los de sus series ★', s.prs.length === s.items.reduce((c, it) => c + it.sets.filter(x => x.pr).length, 0), JSON.stringify(s.prs));
ok('el entreno cuenta en su día (el de hoy)', ev(`dayKey(${s.end})`) === ev('dayKey()'));
ok('no queda entreno en curso ni descanso abierto', ev('S.active') === null);
ok('el resumen se abre y sin NaN', ev('LAYERS.some(l=>l.t==="summary")') && !RAROS.test(a.texto()), (RAROS.exec(a.texto()) || [''])[0]);
limpiar();
ok('el récord del historial = el mayor peso hecho', ev('records().press_banca.kg') === 65, ev('records().press_banca.kg'));

// ---------- 4. Descartar y terminar sin series ----------
mk(); ev('A.startWorkout("r1")'); hecha('u1', 1, { kg: 60, reps: 8 });
const n2 = ev('S.sessions.length');
ev('A.wkDiscard()'); for (let k = 0; k < 4; k++) await new Promise(r => setImmediate(r)); a.avanzar(300); ev(`(()=>{ const b=document.querySelector('#modals [data-a="cbm"]'); if(b) b.click(); })()`); a.avanzar(400); limpiar();
ok('descartar no guarda nada y cierra el entreno', ev('S.active') === null && ev('S.sessions.length') === n2, `${ev('!!S.active')} ${ev('S.sessions.length')} ${n2} m${ev('MODALS.length')}`);

// ---------- 5. Entreno abierto muchas horas ----------
const n5 = ev('S.sessions.length'); mk(); ev('A.startWorkout("r1")'); hecha('u1', 1, { kg: 60, reps: 8 });
a.avanzar(5 * 3600000); ev('A.wkFinish && 0'); ev('finishWorkout("save")'); a.avanzar(100);
{ const pregunta = ev('!!S.active') && ev('MODALS.length') > 0, guardado = !ev('S.active') && ev('S.sessions.length') === n5 + 1 && ev('S.sessions[S.sessions.length-1].end') > ev('S.sessions[S.sessions.length-1].start'); // en el teléfono el aviso es del sistema y se acepta solo
  ok('entreno abierto 5 h pregunta la hora real (o la guarda bien si el sistema ya contestó)', pregunta || guardado, `${ev('!!S.active')} ${ev('S.sessions.length')} ${n5}`); }
limpiar(); ev('S.active=null; save(true)');

// ---------- 6. Superseries ----------
mk(); ev('(()=>{ const r=findR("r1"); r.items[0].superset="g1"; r.items[1].superset="g1"; })()'); ev('A.startWorkout("r1")');
hecha('u1', 1, { kg: 60, reps: 8 });
ok('en superserie no hay descanso entre el primero y el segundo', act().rest === null);
ev('S.active=null; save(true)'); limpiar();

// ---------- 7. Borrar rutina ----------
mk('r3'); ev(`S.sessions.push({id:'x1',routineId:'r3',routineName:'Mi rutina',start:Date.now()-7200000,end:Date.now()-3600000,items:[],prs:[],vol:0})`);
ev('deleteRoutine("r3")');
ok('borrar una rutina quita sus entrenos y la deja sin rastro', !ev('S.routines.some(r=>r.id==="r3")') && !ev('S.sessions.some(x=>x.routineId==="r3")'));

limpiar();
// ---------- 7b. Ronda 19: eliminar la rutina con el entreno en curso y deshacer; superseries que se quedan solas; nombre de la copia ----------
mk('r4'); ev('A.startWorkout("r4")'); hecha('u1', 1, { kg: 60, reps: 8 });
ev('deleteRoutine("r4")'); ok('eliminar la rutina en curso cierra el entreno', ev('S.active') === null);
ev(`document.querySelector('.toast.undo button').click()`); a.avanzar(300);
ok('deshacer devuelve la rutina y el entreno en curso con su serie hecha', ev('S.routines.some(r=>r.id==="r4")') && !!ev('S.active&&S.active.routineId==="r4"') && ev('wkItem("u1").sets[1].done') === true);
ev('S.active=null; save(true)'); limpiar();
mk('r5'); ev('(()=>{ const r=findR("r5"); r.items[0].superset="g1"; r.items[1].superset="g1"; })()'); ev('A.editRoutine("r5")'); a.avanzar(300);
const etiquetas = () => ev(`document.querySelectorAll('#layers .eitem .suptag').length`);
ok('el editor marca los dos ejercicios de la superserie', etiquetas() === 2, etiquetas());
ev('(()=>{ edP().draft.items.splice(1,1); refreshTop(); })()'); a.avanzar(200);
ok('si se borra la pareja, el que queda no dice SUPERSERIE', etiquetas() === 0, etiquetas());
ev('A.saveEditor()'); a.avanzar(300);
ok('al guardar no queda una superserie de un solo ejercicio', ev('findR("r5").items.every(i=>!i.superset)'));
limpiar();
for (const [lang, suf] of [['es', '(copia)'], ['en', '(copy)'], ['pt', '(cópia)']]) {
  // en iPhone con Liquid Glass el menú es del sistema: se elige «Duplicar» en el menú simulado
  ev(`(()=>{ const g=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.PFGlass; if (process_glass) g.actions=async o=>({index:o.buttons.findIndex(b=>/Duplicar|Duplicate/.test(b.title||b.label||b.text||''))}); })()`.replace('process_glass', String(process.env.GLASS==='1')));
  mk('r6'); ev(`S.settings.lang='${lang}'; applyLang&&applyLang(); A.routineMenu("r6")`); a.avanzar(300);
  ev(`(()=>{ const b=[...document.querySelectorAll('button')].find(b=>/Duplicar|Duplicate/.test(b.textContent)); if (b) b.click(); })()`);
  for (let k=0;k<4;k++) await new Promise(r=>setImmediate(r)); a.avanzar(600);
  ok(`${lang}: la copia de una rutina se llama «… ${suf}»`, ev('S.routines[S.routines.length-1].name') === 'Mi rutina ' + suf, ev('S.routines[S.routines.length-1].name'));
  ev('S.routines.pop(); save(true)'); limpiar();
}
ev(`S.settings.lang='es'; applyLang&&applyLang()`);

// ---------- 8. Pantallas en es/en/pt ----------
const SOLO_ES = /\b(Rutinas?|Entreno|Series?|Descanso|Empezar|Ejercicios?)\b|Terminar rutina/;
for (const lang of ['es', 'en', 'pt']) {
  base(); mk(); ev(`S.settings.lang='${lang}'; applyLang&&applyLang()`);
  ev('A.tabNav("rutinas")'); a.avanzar(300);
  let t = a.texto();
  ok(`${lang}: Rutinas sin NaN`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
  if (lang !== 'es') ok(`${lang}: Rutinas sin palabras del español`, !SOLO_ES.test(t.replace(/Mi rutina|press_banca|Press de banca con barra|Flexiones en pared|Superman/g, '')), (SOLO_ES.exec(t) || [''])[0]);
  ev('A.startWorkout("r1")'); a.avanzar(300); hecha('u1', 1, { kg: 60, reps: 8 }); a.avanzar(300);
  t = a.texto();
  ok(`${lang}: entreno en curso sin NaN`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
  if (lang !== 'es') ok(`${lang}: entreno en curso sin palabras del español`, !SOLO_ES.test(t.replace(/Mi rutina|Press de banca con barra|Flexiones en pared|Superman/g, '')), (SOLO_ES.exec(t) || [''])[0]);
  const ac = J(`[...document.querySelectorAll('#layers [data-a]')].map(b=>b.dataset.a)`);
  const vistos = new Set();
  for (const k of ac) { if (vistos.has(k) || /^(wkDiscard|wkFinish|del|reset|borrar|wipe|logout|cloud|sig)/i.test(k)) continue; vistos.add(k); a.tocar(k); limpiar(); if (ev('!!S.active')) ev('openLayer("workout")'); a.avanzar(150); }
  ok(`${lang}: ${vistos.size} botones del entreno tocados`, vistos.size > 0);
  ev('S.active=null; save(true)'); limpiar();
}
ev(`S.settings.lang='es'`);
// ---------- Intervalos y cardio: «Guardar y terminar» con la sesión ya terminada (ronda 5) ----------
limpiar();
ev(`INT={cfg:{fmt:'cardio',act:'caminar',min:5,int:'suave'},ph:[{type:'work',dur:300}],i:0,t0:Date.now(),paused:null,rounds:0,start:Date.now(),done:[],lastSec:null}; S.intActivo=INT;`);
ev('A.intStop()'); a.avanzar(300);
ev('INT=null; delete S.intActivo;'); // la sesión termina sola mientras la ventana «¿Terminar?» sigue abierta
const e0 = a.errores.length;
a.tocar('cbm', ev(`(()=>{ const b=document.querySelector('#modals [data-a=cbm]'); return b?b.dataset.v:''; })()`) || undefined); a.avanzar(300);
ok('«Guardar y terminar» con la sesión ya terminada no da error', a.errores.slice(e0).filter(e => !DE_JSDOM.test(e)).length === 0, a.errores.slice(e0).join(' | ').slice(0, 200));
limpiar();
// ---------- Ronda 22: con el check-in de la mañana hecho, si el entreno no empieza se ve por qué ----------
base(); limpiar(); ev(`S.settings.checkin=true; S.routines=[{id:'r22',name:'Vacía',items:[]}]; S.checkinDia={day:dayKey(),sleep:2,energy:2,sore:2}; save(true); A.startWorkout('r22')`); a.avanzar(100);
const t22 = ev(`[...document.querySelectorAll('.toast')].map(t=>t.textContent).join(' / ')`);
ok('rutina vacía con check-in hecho: avisa que faltan ejercicios', /Añade ejercicios/.test(t22) && !ev('!!S.active'), t22);
base(); limpiar();
const errs = a.errores.filter(e => !DE_JSDOM.test(e));
ok('sin errores en la consola', !errs.length, errs.slice(0, 3).join(' | '));
console.log(`PRUEBAS ${n} MAL ${mal}`);
await a.cerrar();
process.exit(mal ? 1 : 0);
