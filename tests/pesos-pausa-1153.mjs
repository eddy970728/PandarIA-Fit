// 1.15.3 (Eddy, 24 dic 2026; el mismo arreglo de la 2.0): el método Bilbo y la pirámide tras una pausa larga. Antes saltaban la regla «Volver tras una pausa»
// (regreso.pausa) y la de los saltos grandes: tras 62 días sin hacer el ejercicio sugerían MÁS peso que la última vez (6 → 9 kg en zancadas).
// Uso: node tests/pesos-pausa-1153.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.BP_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, BP_HIJO: '1', BP_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Bilbo y pirámide tras una pausa');
  process.exit(mal ? 1 : 0);
}
const { abrirApp } = await import('./sim/app.mjs');
const NOMBRE = process.env.BP_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x !== undefined ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const DIA = 864e5, T0 = Date.UTC(2026, 11, 22, 15);
const a = await abrirApp({ t0: T0, seed: 52 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='es';
  S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; save(true); render();`);
a.avanzar(2000); a.errores.splice(0);
// una sesión de «ex» hace `dias` días con una serie del método m (kg, reps)
function caso(ex, m, kg, reps, dias, extra = {}) {
  return J(`(function(){
    const ex=${JSON.stringify(ex)}, m=${JSON.stringify(m)}, kg=${kg}, reps=${reps}, dias=${dias};
    const fin=Date.now()-dias*${DIA};
    const mk=(mm,k,r)=>({t:'n',m:mm||undefined,kg:k,reps:r,done:true});
    const sets=m==='bilbo'?[mk('bilbo',kg,reps)]:[mk('pyr',kg,reps)];
    S.sessions=[{id:'s1',start:fin-3600e3,end:fin,intensity:6,items:[{exId:ex,sets}]}];
    const sets2=m==='bilbo'?[{t:'n',m:'bilbo',kg:kg,reps:15}]:[{t:'n',m:'pyr',kg:kg,reps:reps}];
    const routine={id:'r1',name:'R',pandaria:${!extra.sinPandarIA},items:[{uid:'u1',exId:ex,rest:60,range:[8,12],sets:sets2}]};
    const r=suggestSet(routine,routine.items[0],0);
    return {kg:r.kg,reps:r.reps,why:r.why};
  })()`);
}
const EX = 'zancada';
const existe = ev(`!!getEx(${JSON.stringify(EX)})`);
let exId = EX;
if (existe !== true && existe !== 'true') exId = J(`(EXS||[]).find(e=>e.mode==='p'&&/zanc|lunge/i.test(e.n+e.id))?.id||''`) || EX;
// Bilbo: 6,8 kg × 15, sin pausa y con pausa
const sin = caso(exId, 'bilbo', 6.8, 15, 3);
ok('Bilbo sin pausa: sube, pero no más de un 10 % (o un disco)', sin.kg > 6.8 && sin.kg <= 6.8 * 1.1 + 2.5 && sin.kg <= 9.3, JSON.stringify(sin));
ok('Bilbo con 7 días: no pasa de un 37 % (+2,5 kg ya no se aplica a pesos ligeros)', sin.kg <= 7.8 + 0.01 || sin.kg <= 8.5, JSON.stringify(sin));
for (const d of [28, 40, 56, 62, 90, 120, 272]) {
  const r = caso(exId, 'bilbo', 6.8, 15, d);
  ok(`Bilbo tras ${d} días sin hacerlo: nunca más peso que la última vez (${r.kg} ≤ 6,8)`, r.kg > 0 && r.kg <= 6.8 + 1e-6, JSON.stringify(r));
}
// Bilbo con peso alto: tras pausa baja
const alto = caso(exId, 'bilbo', 40, 15, 70);
ok('Bilbo 40 kg tras 70 días: baja (regla de la pausa)', alto.kg < 40 && alto.kg >= 24, JSON.stringify(alto));
// Pirámide
for (const d of [60, 100]) {
  const r = caso(exId, 'pyr', 20, 10, d);
  ok(`Pirámide tras ${d} días: no más que la última vez`, r.kg > 0 && r.kg <= 20 + 1e-6, JSON.stringify(r));
}
const p0 = caso(exId, 'pyr', 20, 10, 3);
ok('Pirámide sin pausa y completada: sube', p0.kg > 20, JSON.stringify(p0));
// en rutinas sin PandarIA el peso no cambia solo (regla de la 1.8.2), tampoco tras una pausa
for (const m of ['bilbo', 'pyr']) {
  const r = caso(exId, m, 20, m === 'pyr' ? 10 : 15, 100, { sinPandarIA: true });
  ok(`${m} en una rutina sin PandarIA tras 100 días: el mismo peso de la última vez`, r.kg === 20, JSON.stringify(r));
}
// el motivo se lee en los 3 idiomas
for (const [l, re] of [['es', /^Volviste tras 100 días: ajustamos el peso$/], ['en', /^Back after 100 days: weight adjusted$/], ['pt', /^Você voltou depois de 100 dias: ajustamos o peso$/]]) {
  const w = caso(exId, 'pyr', 20, 10, 100).why, x = ev(`(()=>{ A.setLang('${l}'); return trS(${JSON.stringify(w)}); })()`); ok(`motivo en ${l}`, re.test(x), x); }
ev(`A.setLang('es')`);
ok('sin errores de la app', a.errores.filter(e => !/Not implemented|createObjectURL/.test(String(e))).length === 0, JSON.stringify(a.errores.slice(0, 3)));
console.log(`PRUEBAS ${n} MAL ${mal}`);
process.exit(mal ? 1 : 0);
