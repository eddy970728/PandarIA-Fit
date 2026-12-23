// 2.0 · Ronda 44 (23 dic 2026): «Pregúntale a PandarIA» (CQ) con el perfil incompleto (sin altura, edad, sexo o peso): ninguna pregunta lanza
// un error ni deja NaN/undefined; es/en/pt × Android / iPhone. Uso: node tests/consultas-perfil-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.CP24_HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, CP24_HIJO: '1', CP24_NOMBRE: nombre }, encoding: 'utf8', timeout: 300000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-2000));
    if (r.status !== 0) { mal++; if (r.error) console.log(`MAL [${nombre}] se colgó o tardó más de 5 min`); }
  }
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Consultas con perfil incompleto (ronda 44)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.CP24_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 44 });
const PERFILES = [['sin altura', { age: 34, height: 0, weight: 62, sex: 'm' }], ['sin edad', { age: 0, height: 165, weight: 62, sex: 'm' }], ['sin sexo', { age: 34, height: 165, weight: 62, sex: '' }],
  ['sin peso', { age: 34, height: 165, weight: 0, sex: 'm' }], ['vacío', {}], ['completo', { age: 34, height: 165, weight: 62, sex: 'm' }]];
for (const L of ['es', 'en', 'pt']) for (const [nom, P] of PERFILES) {
  a.ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}'; window.isPremium=()=>true;
    S.profile=Object.assign({name:'Ana',fitness:'activo',injuries:[]},${JSON.stringify(P)}); S.measures=[]; save(true); window.diaDiario=()=>true;`);
  const ids = a.ev(`CQ.map(q=>q.id)`);
  for (const id of ids) {
    const r = a.ev(`(()=>{ const q=CQ.find(x=>x.id==='${id}'); try{ if (q.p) CQ_PARAMS[q.p].ops(); const o=q.p?CQ_PARAMS[q.p].ops():[]; const p={}; if(q.p) p[q.p]=o.length?o[0][0]:''; const R=q.f(p); return JSON.stringify(R); }catch(e){ return 'ERR '+e.message; } })()`);
    ok(`[${L}] ${nom} · ${id}: no lanza`, !String(r).startsWith('ERR'), r);
    if (!String(r).startsWith('ERR')) ok(`[${L}] ${nom} · ${id}: sin NaN ni undefined`, !RAROS.test(String(r)), String(r).slice(0, 200));
  }
}
console.log(`PRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
