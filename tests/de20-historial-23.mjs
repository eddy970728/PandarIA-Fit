// 1.15.1: prueba traída de la rama 2.0 (tests/historial-23.mjs) para comprobar el mismo arreglo en la 1.15.1; A.tabNav es de la 2.0 y aquí se usa A.tab o A.irAgua
// 2.0 · Ronda 24 (21 dic 2026): «Deshacer» al borrar un entreno, una medida o una fecha del ciclo devuelve solo lo borrado y no quita lo guardado después.
// Uso: node tests/historial-23.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.HI23_HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, TZ: 'Europe/Madrid', HI23_HIJO: '1', HI23_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    if (r.status !== 0) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Historial (ronda 24)');
  process.exit(mal ? 1 : 0);
}

const { abrirApp } = await import('./sim/app.mjs');
const NOMBRE = process.env.HI23_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 46 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const tick = async () => { for (let k = 0; k < 8; k++) await new Promise(r => setImmediate(r)); };
const H = 3600000, T = Date.UTC(2026, 11, 22, 15);
ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='es'; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',injuries:[]}; window.isPremium=()=>true; confirmBox=o=>o.ok(); save(true); render();`);
const deshacer = async () => { ev(`document.querySelector('.toast.undo button')?.click()`); a.avanzar(300); await tick(); a.avanzar(300); };
// Entrenos
ev(`S.sessions=[{id:'s1',start:${T}-30*${H},end:${T}-29*${H},items:[],routineName:'A'},{id:'s2',start:${T}-5*${H},end:${T}-4*${H},items:[],routineName:'B'}]; save(true)`);
ev(`A.delSession('s1')`); a.avanzar(300);
ok('entreno borrado', J('S.sessions').length === 1);
ev(`S.sessions.push({id:'s3',start:${T}-2*${H},end:${T}-1*${H},items:[],routineName:'C'}); save(true)`);
await deshacer();
const ids = J('S.sessions.map(s=>s.id)');
ok('Deshacer devuelve el entreno y conserva el hecho después', ids.length === 3 && ids.includes('s1') && ids.includes('s3'), ids.join());
ok('queda en orden', ids.join() === 's1,s2,s3', ids.join());
// Medidas
ev(`S.measures=[{id:'m1',date:${T}-30*${H},peso:70},{id:'m2',date:${T}-5*${H},peso:69}]; save(true)`);
ev(`A.delMeasure('m1')`); a.avanzar(300);
ev(`S.measures.push({id:'m3',date:${T}-1*${H},peso:68}); save(true)`);
await deshacer();
const mi = J('S.measures.map(m=>m.id)');
ok('Deshacer devuelve la medida y conserva la nueva', mi.join() === 'm1,m2,m3', mi.join());
// Ciclo
ev(`S.ciclo={on:true,inicios:[${T}-60*${H},${T}-30*${H}]}; save(true)`);
ev(`A.cicloBorrar(${T}-60*${H})`); a.avanzar(300);
ev(`S.ciclo.inicios.push(${T}-2*${H}); save(true)`);
await deshacer();
const ci = J('S.ciclo.inicios');
ok('Deshacer devuelve la fecha del ciclo y conserva la nueva', ci.length === 3 && ci[0] === T - 60 * H, ci.join());

console.log(`PRUEBAS ${n} MAL ${mal}`);
await a.cerrar();
process.exit(mal ? 1 : 0);
