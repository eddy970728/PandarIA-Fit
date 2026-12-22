// 1.15.1: prueba traída de la rama 2.0 (tests/rutinas-datos-20.mjs) para comprobar el mismo arreglo en la 1.15.1; A.tabNav es de la 2.0 y aquí se usa A.tab o A.irAgua
// 2.0 · Ronda 11 (20 dic 2026): datos desordenados en Rutinas. Rutinas de copias viejas, editadas a mano o unidas desde dos teléfonos
// (ejercicios que ya no existen, series nulas o con texto, ids repetidos, nombres raros, superseries huérfanas) pasan por `sanearDatos`
// como al cargar, importar o bajar de la nube; después se abren la lista, la rutina, el editor y el entreno en es/en/pt sin NaN ni errores.
// Uso: node tests/rutinas-datos-20.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.RD20_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, RD20_HIJO: '1', RD20_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Rutinas con datos desordenados 2.0');
  process.exit(mal ? 1 : 0);
}

const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.RD20_NOMBRE;
let n = 0, mal = 0;
const DE_JSDOM = /Not implemented|createObjectURL|HTMLMediaElement|scrollTo is not a function|scrollBy is not a function/;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 33 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const base = () => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='es'; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true});
  S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; save(true); render();`);
base(); a.avanzar(2000); a.errores.splice(0); limpiar();

// Copia desordenada: lo que puede traer un archivo viejo, editado a mano o unido de dos teléfonos
const sucia = () => ({ routines: [
  { id: 'ok1', name: 'Buena', items: [{ uid: 'a1', exId: 'press_banca', rest: 90, sets: [{ t: 'n', kg: 60, reps: 8 }, { t: 'n', kg: 60, reps: 8 }] }] },
  { id: 'fantasma-ex', name: 'Con ejercicio que ya no existe', items: [{ uid: 'b1', exId: 'ejercicio_que_no_existe', rest: 60, sets: [{ t: 'n', kg: 10, reps: 10 }] }, { uid: 'b2', exId: 'superman', rest: 30, sets: [{ t: 'n', time: 30 }] }] },
  { id: 'sin-sets', name: 'Sin series', items: [{ uid: 'c1', exId: 'press_banca', rest: 90 }, { uid: 'c2', exId: 'superman', rest: 30, sets: null }] },
  { id: 'sets-texto', name: 'Series con texto', items: [{ uid: 'd1', exId: 'press_banca', rest: '90', sets: [{ t: 'n', kg: '60', reps: '8' }, { t: 'n', kg: 'abc', reps: null }, null] }] },
  { id: 'rest-raro', name: 'Descanso raro', items: [{ uid: 'e1', exId: 'press_banca', rest: -5, sets: [{ t: 'n', kg: 20, reps: 5 }] }, { uid: 'e2', exId: 'superman', rest: NaN, sets: [{ t: 'n', time: 30 }] }] },
  { id: 'super-huerfana', name: 'Superserie huérfana', items: [{ uid: 'f1', exId: 'press_banca', rest: 90, superset: 'zz', sets: [{ t: 'n', kg: 20, reps: 5 }] }] },
  { id: 'nombre-largo', name: 'R'.repeat(300), items: [{ uid: 'g1', exId: 'press_banca', rest: 90, sets: [{ t: 'n', kg: 20, reps: 5 }] }] },
  { id: 'sin-nombre', name: '', items: [{ uid: 'h1', exId: 'press_banca', rest: 90, sets: [{ t: 'n', kg: 20, reps: 5 }] }] },
  { id: 'items-null', name: 'Items nulos', items: [null, { uid: 'i1', exId: 'press_banca', rest: 90, sets: [{ t: 'n', kg: 20, reps: 5 }] }, 7, 'x'] },
  null, 5, 'texto',
  { id: 'ok1', name: 'Buena (repetida)', items: [{ uid: 'a9', exId: 'superman', rest: 30, sets: [{ t: 'n', time: 30 }] }] },
] });
const sesionesSucias = () => [{ id: 'z1', routineId: 'ok1', routineName: 'Buena', start: Date.UTC(2026, 11, 20, 10), end: Date.UTC(2026, 11, 20, 11), items: [null, { exId: 'press_banca', sets: [null, { done: true, kg: '60', reps: '8', t: 'n' }, 'x'] }, 5], prs: [], vol: 480 }, { id: 'z2', routineId: 'ok1', routineName: 'Buena', start: Date.UTC(2026, 11, 21, 10), end: Date.UTC(2026, 11, 21, 11), items: [{ exId: 'superman' }], prs: [], vol: 0 }];
const cargar = () => { base(); ev(`(()=>{ const d=${JSON.stringify(sucia())}; d.sessions=${JSON.stringify(sesionesSucias())}; d.routines[4].items[1].rest=NaN; const s=sanearDatos(Object.assign(DEF(),d)); S.routines=s.routines; S.sessions=s.sessions; S.settings.onboarded=true; save(true); render(); })()`); };

cargar(); a.avanzar(300);
ok('las rutinas desordenadas se cargan como lista de objetos', ev('Array.isArray(S.routines)') && ev('S.routines.every(r=>r&&typeof r==="object")'));
ok('ninguna rutina tiene items o series que no sean lista', ev('S.routines.every(r=>Array.isArray(r.items)&&r.items.every(it=>it&&Array.isArray(it.sets)))'),
  ev('JSON.stringify(S.routines.filter(r=>!(Array.isArray(r.items)&&r.items.every(it=>it&&Array.isArray(it.sets)))).map(r=>r.id))'));
ok('no quedan dos rutinas con el mismo id', ev('new Set(S.routines.map(r=>r.id)).size') === ev('S.routines.length'), ev('JSON.stringify(S.routines.map(r=>r.id))'));
ok('no queda ningún elemento nulo ni número suelto dentro de las series', ev('S.routines.every(r=>r.items.every(it=>it.sets.every(s=>s&&typeof s==="object")))'));

ok('las sesiones guardadas no tienen elementos nulos en items ni series', ev('S.sessions.every(x=>x.items.every(it=>it&&it.sets.every(z=>z&&typeof z==="object")))'));
ok('las series de texto de una sesión pasan a número', ev('S.sessions[0].items[0].sets[0].kg') === 60 && ev('S.sessions[0].items[0].sets[0].reps') === 8, ev('JSON.stringify(S.sessions[0].items)'));

// Pantallas y acciones con esos datos
const SOLO_ES = /\b(Rutinas?|Entreno|Series?|Descanso|Empezar|Ejercicios?)\b|Terminar rutina/;
for (const lang of ['es', 'en', 'pt']) {
  cargar(); ev(`S.settings.lang='${lang}'; applyLang&&applyLang()`); ev('(A.tabNav||(v=>v==="agua"?A.irAgua():v==="ayuno"&&A.irAyuno?A.irAyuno():A.tab(v)))("rutinas")'); a.avanzar(300);
  let t = a.texto();
  ok(`${lang}: la lista de Rutinas con datos desordenados sale sin NaN ni undefined`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
  for (const v of ['historial', 'mipandaria']) { const e0 = a.errores.length; ev(`(A.tabNav||(v=>v==="agua"?A.irAgua():v==="ayuno"&&A.irAyuno?A.irAyuno():A.tab(v)))("${v}")`); a.avanzar(300); const tt = a.texto(); ok(`${lang}: ${v} con sesiones desordenadas sin NaN ni errores`, !RAROS.test(tt) && a.errores.slice(e0).filter(e => !DE_JSDOM.test(e)).length === 0, (RAROS.exec(tt) || [''])[0] || a.errores.slice(e0).join('|')); }
  ev('(A.tabNav||(v=>v==="agua"?A.irAgua():v==="ayuno"&&A.irAyuno?A.irAyuno():A.tab(v)))("rutinas")'); a.avanzar(200);
  for (const id of J('S.routines.map(r=>r.id)')) {
    const e0 = a.errores.length; limpiar();
    ev(`A.openRoutine(${JSON.stringify(id)})`); a.avanzar(200); t = a.texto();
    ok(`${lang}: abrir «${id}» sin errores ni NaN`, !RAROS.test(t) && a.errores.slice(e0).filter(e => !DE_JSDOM.test(e)).length === 0, (RAROS.exec(t) || [''])[0] || a.errores.slice(e0).join('|'));
    limpiar(); ev(`A.editRoutine(${JSON.stringify(id)})`); a.avanzar(200); t = a.texto();
    ok(`${lang}: editar «${id}» sin errores ni NaN`, !RAROS.test(t) && a.errores.slice(e0).filter(e => !DE_JSDOM.test(e)).length === 0, (RAROS.exec(t) || [''])[0] || a.errores.slice(e0).join('|'));
    limpiar(); ev('S.active=null');
    ev(`A.startWorkout(${JSON.stringify(id)})`); a.avanzar(200); t = a.texto();
    ok(`${lang}: empezar «${id}» sin errores ni NaN`, !RAROS.test(t) && a.errores.slice(e0).filter(e => !DE_JSDOM.test(e)).length === 0, (RAROS.exec(t) || [''])[0] || a.errores.slice(e0).join('|'));
    if (ev('!!S.active')) {
      // marcar la primera serie que se pueda y terminar: no debe dar error ni dejar el entreno colgado
      ev(`(()=>{ const it=S.active.items[0]; if(it&&it.sets[0]){ it.sets[0].kg=it.sets[0].kg||10; it.sets[0].reps=it.sets[0].reps||5; try{ completeSet(it.uid,0,true); }catch(e){ window.__e=String(e); } } })()`);
      ev('finishWorkout("save", Date.now())'); a.avanzar(200);
      ok(`${lang}: terminar «${id}» no deja el entreno colgado ni errores`, !ev('S.active') && a.errores.slice(e0).filter(e => !DE_JSDOM.test(e)).length === 0, a.errores.slice(e0).join('|'));
    }
    limpiar(); ev('S.active=null; save(true)');
  }
  ok(`${lang}: las sesiones guardadas no tienen NaN`, !/NaN|undefined/.test(ev('JSON.stringify(S.sessions)')), ev('JSON.stringify(S.sessions)').slice(0, 200));
}
limpiar();
const errs = a.errores.filter(e => !DE_JSDOM.test(e));
ok('sin errores en la consola', !errs.length, errs.slice(0, 3).join(' | '));
console.log(`PRUEBAS ${n} MAL ${mal}`);
await a.cerrar();
process.exit(mal ? 1 : 0);
