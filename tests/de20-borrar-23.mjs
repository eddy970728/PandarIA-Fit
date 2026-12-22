// 1.15.1: prueba traída de la rama 2.0 (tests/borrar-23.mjs) para comprobar el mismo arreglo en la 1.15.1; A.tabNav es de la 2.0 y aquí se usa A.tab o A.irAgua
// 2.0 · Ronda 29 (22 dic 2026): «Deshacer» al eliminar una rutina (con sus entrenos), una rutina archivada o al limpiar entrenos y ayunos de prueba devuelve solo lo borrado y no quita lo guardado después.
// Uso: node tests/borrar-23.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.BR23_HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, TZ: 'Europe/Madrid', BR23_HIJO: '1', BR23_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    if (r.status !== 0) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Borrar rutinas y limpiar pruebas (ronda 29)');
  process.exit(mal ? 1 : 0);
}

const { abrirApp } = await import('./sim/app.mjs');
const NOMBRE = process.env.BR23_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 47 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const tick = async () => { for (let k = 0; k < 8; k++) await new Promise(r => setImmediate(r)); };
const H = 3600000, T = Date.UTC(2026, 11, 22, 15);
ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='es'; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',injuries:[]}; window.isPremium=()=>true; save(true); render();`);
a.avanzar(1500); a.errores.splice(0);
const deshacer = async () => { ev(`document.querySelector('.toast.undo button')?.click()`); a.avanzar(300); await tick(); a.avanzar(300); };
const sess = (id, routineId, dt) => `{id:'${id}',routineId:'${routineId}',start:${T}-${dt}*${H},end:${T}-${dt}*${H}+3000000,items:[],routineName:'${routineId}'}`;
const rut = id => `{id:'${id}',name:'${id}',items:[]}`;
// 1. Eliminar rutina: el entreno de otra rutina terminado y la rutina nueva creada después se conservan
ev(`S.routines=[${rut('r1')},${rut('r2')}]; S.sessions=[${sess('a','r1',30)},${sess('b','r2',20)},${sess('c','r1',10)}]; S.plan={order:['r1','r2'],days:[]}; save(true)`);
ev(`deleteRoutine('r1')`); a.avanzar(300);
ok('rutina eliminada con sus entrenos', J('S.routines.map(r=>r.id)').join() === 'r2' && J('S.sessions.map(s=>s.id)').join() === 'b');
ev(`S.sessions.push(${sess('d','r2',1)}); S.routines.push(${rut('r3')}); S.plan.order.push('r3'); save(true)`);
await deshacer();
ok('Deshacer devuelve la rutina y sus entrenos, en su sitio', J('S.routines.map(r=>r.id)').join() === 'r1,r2,r3', J('S.routines.map(r=>r.id)').join());
ok('Deshacer conserva el entreno hecho después', J('S.sessions.map(s=>s.id)').join() === 'a,b,c,d', J('S.sessions.map(s=>s.id)').join());
ok('Deshacer no revierte el plan editado después', J('S.plan.order').join() === 'r1,r2,r3', J('S.plan.order').join());
// 2. Rutina archivada
ev(`S.routines=[${rut('r1')},${rut('r2')}]; S.routines[0].archived=true; S.sessions=[${sess('a','r1',30)},${sess('b','r2',20)}]; save(true)`);
ev(`(()=>{ const cb0=confirmBox; confirmBox=o=>o.ok(); try{ A.delArchived('r1'); } finally { confirmBox=cb0; } })()`); a.avanzar(300); // se acepta la pregunta sin dibujarla
ok('la rutina archivada se eliminó', J('S.routines.map(r=>r.id)').join() === 'r2', J('S.routines.map(r=>r.id)').join());
ev(`S.sessions.push(${sess('z','r2',1)}); S.routines.push(${rut('r9')}); save(true)`);
await deshacer();
ok('Deshacer (archivada) conserva lo nuevo', J('S.routines.map(r=>r.id)').join() === 'r1,r2,r9' && J('S.sessions.map(s=>s.id)').join() === 'a,b,z', J('S.routines.map(r=>r.id)').join() + ' | ' + J('S.sessions.map(s=>s.id)').join());
// 3. Limpiar pruebas
ev(`S.sessions=[${sess('a','r2',30)},${sess('b','r2',20)}]; nut().fast.history=[{start:${T}-50*${H},end:${T}-49*${H}},{start:${T}-40*${H},end:${T}-39*${H}}]; save(true)`);
ev(`LP_SEL=new Set(['s:a','f:'+(${T}-50*${H})]); A.lpBorrar()`); a.avanzar(300);
ok('se borraron un entreno y un ayuno', J('S.sessions.length') === 1 && J('nut().fast.history.length') === 1);
ev(`S.sessions.push(${sess('n','r2',1)}); nut().fast.history.push({start:${T}-5*${H},end:${T}-4*${H}}); save(true)`);
await deshacer();
ok('Deshacer devuelve el entreno borrado y conserva el nuevo', J('S.sessions.map(s=>s.id)').join() === 'a,b,n', J('S.sessions.map(s=>s.id)').join());
ok('Deshacer devuelve el ayuno borrado y conserva el nuevo', J('nut().fast.history.length') === 3 && J('nut().fast.history[0].start') === T - 50 * H, J('nut().fast.history.map(x=>x.start)').join());
const er = a.errores.filter(e => !/Not implemented|createObjectURL|HTMLMedia|scrollTo|scrollBy/.test(e));
ok('sin errores en la consola', !er.length, er.slice(0, 2).join(' | '));
console.log(`PRUEBAS ${n} MAL ${mal}`);
await a.cerrar();
process.exit(mal ? 1 : 0);
