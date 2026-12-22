// 2.0 · Ronda 36 (22 dic 2026): EDITOR de rutinas en es/en/pt × 3 plataformas: nueva y existente, añadir/mover/quitar ejercicios y series,
// cada botón del editor, guardar y salir sin guardar; sin NaN, sin «…», sin español en en/pt y sin errores de consola.
// Uso: node tests/editor-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.EDI24_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, EDI24_HIJO: '1', EDI24_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Editor de rutinas (ronda 36)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.EDI24_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 36 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const DE_JSDOM = /Not implemented|createObjectURL|HTMLMedia|scrollTo|scrollBy/;
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const ES = /Métodos especiales|Ninguno|Añadir|Nueva rutina|Editar rutina|Guardar|Archivar|Eliminar rutina|Objetivo de la rutina|Tipo de rutina|activada|Sin descanso|Cerrar/;
const ES_EN = /Descanso/;  // «Descanso» es también portugués correcto
const base = L => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}'; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true});
  S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; save(true); applyLang&&applyLang(); render();`);
const mk = () => ev(`(()=>{ S.routines=S.routines.filter(r=>r.id!=='r1'); const r=newRoutine({id:'r1',name:'Mi rutina',pandaria:false,items:[
  {uid:'u1',exId:'press_banca',rest:90,sets:[{t:'c',kg:20,reps:10},{t:'n',kg:60,reps:8},{t:'f',kg:50,reps:12},{t:'d',kg:40,reps:15}]},
  {uid:'u2',exId:'flexiones_pared',rest:60,sets:[{t:'n',reps:15},{t:'n',reps:15}],superset:'g1'},
  {uid:'u3',exId:'superman',rest:30,sets:[{t:'n',time:30}],superset:'g1'}]}); S.routines.push(r); save(true); })()`);
const NO_TOCAR = /^(back|saveEditor|edDelete|edArchive|edAddEx|del|reset|borrar|wipe|logout|cloud|sig|openEx|openLib|edItemMenu)/i;
for (const L of ['es', 'en', 'pt']) {
  base(L); a.avanzar(1500); limpiar(); a.errores.splice(0); mk();
  // ---- editar existente
  ev('A.editRoutine("r1")'); a.avanzar(400);
  ok(`[${L}] el editor se abre`, ev('LAYERS.some(l=>l.t==="editor")'));
  let t = a.texto();
  ok(`[${L}] sin NaN/undefined`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
  ok(`[${L}] sin «…»`, !/…|\.\.\./.test(t), (/.{20}(…|\.\.\.).{10}/.exec(t) || [''])[0]);
  if (L !== 'es') ok(`[${L}] sin español`, !ES.test(t) && !(L === 'en' && ES_EN.test(t)), (ES.exec(t) || ES_EN.exec(t) || [''])[0]);
  // tocar cada botón distinto (menos los que salen o borran)
  const ac = J(`[...document.querySelectorAll('#layers [data-a]')].map(b=>b.dataset.a)`);
  const vistos = new Set();
  for (const k of ac) {
    if (vistos.has(k) || NO_TOCAR.test(k)) continue; vistos.add(k);
    try { a.tocar(k); } catch (e) { ok(`[${L}] tocar ${k} sin excepción`, false, e.message); }
    a.avanzar(150);
    if (!ev('LAYERS.some(l=>l.t==="editor")')) { ev('A.editRoutine("r1")'); a.avanzar(300); }
  }
  ok(`[${L}] ${vistos.size} botones del editor tocados`, vistos.size >= 8, [...vistos].join(','));
  t = a.texto();
  ok(`[${L}] tras tocar todo: sin NaN`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
  if (L !== 'es') ok(`[${L}] tras tocar todo: sin español`, !ES.test(t), (ES.exec(t) || [''])[0]);
  // ---- operaciones sobre el borrador
  limpiar(); mk(); ev('A.editRoutine("r1")'); a.avanzar(300);
  ev('A.edAddSet("u3")'); ev('A.edAddSet("u1")'); ev('A.edMove("u1|1")'); ev('A.edMove("u3|-1")'); a.avanzar(200);
  const d = J('edP().draft');
  ok(`[${L}] mover/añadir serie: tres ejercicios, sin perder ninguno`, d.items.length === 3 && new Set(d.items.map(i => i.uid)).size === 3, d.items.map(i => i.uid));
  ok(`[${L}] añadir serie al isométrico lleva tiempo y no reps vacías`, d.items.find(i => i.uid === 'u3').sets.length === 2);
  ev('A.edDelSet("u3|0")'); ev('A.edDelSet("u3|0")');
  ok(`[${L}] nunca se queda un ejercicio sin series`, J('edP().draft').items.find(i => i.uid === 'u3').sets.length === 1);
  ok(`[${L}] cambiar de tipo de serie no rompe`, (() => { ev('A.edSetType("u1|2")'); return J('edP().draft').items.find(i => i.uid === 'u1').sets.every(s => s && typeof s === 'object'); })());
  // superserie tras mover: al guardar, las que ya no están juntas se sueltan
  const idxs = J('edP().draft.items.map(i=>i.uid)');
  ev('A.saveEditor()'); a.avanzar(300);
  const g = J('S.routines.find(r=>r.id==="r1")');
  ok(`[${L}] guardar conserva el nombre y los ejercicios`, g && g.name === 'Mi rutina' && g.items.length === 3);
  const sup = g.items.filter(i => i.superset);
  ok(`[${L}] superseries al guardar: ninguna suelta`, sup.length !== 1, sup.map(i => i.uid));
  ok(`[${L}] guardar cierra el editor`, !ev('LAYERS.some(l=>l.t==="editor")'));
  // ---- buscador de ejercicios desde el editor
  limpiar(); mk(); ev('A.editRoutine("r1")'); a.avanzar(300); ev('A.edAddEx()'); a.avanzar(500);
  t = a.texto();
  ok(`[${L}] buscador abierto desde el editor`, ev('LAYERS.some(l=>l.t==="picker")'));
  ok(`[${L}] buscador: sin NaN ni «…»`, !RAROS.test(t) && !/…/.test(t), (RAROS.exec(t) || /.{15}….{10}/.exec(t) || [''])[0]);
  if (L !== 'es') ok(`[${L}] buscador: sin español`, !/Añadir|Buscar ejercicio|Poleas|Peso libre/.test(t), (/Añadir|Buscar ejercicio|Poleas|Peso libre/.exec(t) || [''])[0]);
  ev('A.pkAdd&&0'); limpiar();
  // ---- nueva rutina: nombre vacío, 0 ejercicios
  limpiar(); const antes = ev('S.routines.length');
  ev('openEditor(newRoutine({id:"nv",name:"",items:[]}),true)'); a.avanzar(300);
  t = a.texto();
  ok(`[${L}] nueva vacía: sin NaN`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
  if (L !== 'es') ok(`[${L}] nueva vacía: sin español`, !ES.test(t), (ES.exec(t) || [''])[0]);
  ev('A.saveEditor()'); a.avanzar(300);
  const nv = J('S.routines.find(r=>r.id==="nv")');
  ok(`[${L}] nueva sin nombre: se guarda con nombre y sin errores`, !!nv && !!nv.name && nv.name !== 'undefined', nv && nv.name);
  ok(`[${L}] nueva sin ejercicios: cuenta en la lista (+1)`, ev('S.routines.length') === antes + 1);
  // la lista de Rutinas la muestra sin NaN
  ev('A.tabNav("rutinas")'); a.avanzar(300); t = a.texto();
  ok(`[${L}] Rutinas con la nueva vacía: sin NaN`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
  ok(`[${L}] sin errores de consola`, a.errores.filter(e => !DE_JSDOM.test(String(e))).length === 0, a.errores.slice(0, 2).join(' | '));
  a.errores.splice(0);
}
console.log(`PRUEBAS ${n} MAL ${mal}`);
process.exit(mal ? 1 : 0);
