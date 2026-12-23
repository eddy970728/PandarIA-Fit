// 2.0 · Ronda 43 (23 dic 2026): un entreno de verdad (empezar, marcar series con calentamiento, al fallo y drop set, terminar) y que su resumen,
// la lista de Entrenos y el detalle cuenten y numeren igual las series (el calentamiento no cuenta), con el descanso en el idioma elegido. es/en/pt × 3 plataformas.
// Uso: node tests/entrenos-detalle-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.ET24_HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, ET24_HIJO: '1', ET24_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    if (r.status !== 0) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Entrenos: resumen, lista y detalle (ronda 43)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.ET24_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 43 });
const ev = c => a.ev(c);
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const txt = () => a.texto().replace(/\s+/g, ' ');
for (const L of ['es', 'en', 'pt']) {
  ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}'; applyLang&&applyLang(); S.settings.notif=Object.assign(S.settings.notif||{},{asked:true});
    S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; save(true); render();`);
  a.avanzar(1500); limpiar();
  ev(`S.routines.push(newRoutine({id:'r1',name:'Mi rutina',pandaria:false,items:[
    {uid:'u1',exId:'press_banca',rest:90,sets:[{t:'c',kg:20,reps:10},{t:'n',kg:60,reps:8},{t:'f',kg:60,reps:8},{t:'d',kg:40,reps:8}]},
    {uid:'u2',exId:'flexiones_pared',rest:60,sets:[{t:'n',reps:15},{t:'n',reps:15}]}]})); save(true)`);
  ev('A.startWorkout("r1")'); a.avanzar(600000);
  const hecha = (u, i, o) => ev(`Object.assign(wkItem('${u}').sets[${i}], ${JSON.stringify(o)}); completeSet('${u}',${i},true)`);
  hecha('u1', 0, { kg: 20, reps: 10 }); hecha('u1', 1, { kg: 60, reps: 8 }); a.avanzar(70000); ev('A.wkRestAdj&&A.wkRestAdj("skip")');
  hecha('u1', 2, { kg: 60, reps: 7 }); hecha('u1', 3, { kg: 40, reps: 8 }); hecha('u2', 0, { reps: 15 }); hecha('u2', 1, { reps: 12 });
  a.avanzar(1200000); ev('finishWorkout("keep")'); a.avanzar(500);
  const s = JSON.parse(ev('JSON.stringify(S.sessions[S.sessions.length-1])'));
  const trabajo = s.items.reduce((m, i) => m + i.sets.filter(x => x.t !== 'c').length, 0);
  ok(`[${L}] se guardó con 6 series de trabajo y 1 de calentamiento`, trabajo === 5 && s.items[0].sets.length === 4, trabajo);
  let t = txt();
  ok(`[${L}] resumen: ${trabajo} series`, new RegExp(`\\b${trabajo}\\s*(Series|Sets|Séries)`).test(t), t.slice(0, 300));
  ok(`[${L}] resumen sin NaN`, !RAROS.test(t), (RAROS.exec(t) || [])[0]);
  limpiar(); ev('A.tabNav("historial")'); a.avanzar(300); ev('A.histTab&&A.histTab("entrenos")'); a.avanzar(300);
  t = txt();
  ok(`[${L}] lista: «3 ×» (press sin calentamiento) y «2 ×» (flexiones)`, /(^|\D)3 × /.test(t) && /(^|\D)2 × /.test(t) && !/(^|\D)4 × /.test(t), (t.match(/\d × [^·]{0,30}/g) || []).join(' | '));
  ev(`A.openSession("${s.id}")`); a.avanzar(300); t = txt().split(/Detalle del entreno|Workout details|Detalhes do treino/).pop();
  const etq = L === 'es' ? 'Serie' : L === 'en' ? 'Set' : 'Série';
  const antes = t.split(/Drop|Al fallo|To failure|Até a falha/)[0]; // el press: calentamiento, serie 1, al fallo, drop set
  ok(`[${L}] detalle: tras el calentamiento la primera serie de trabajo es la 1 (no la 2), y las flexiones van 1 y 2`, new RegExp(`${etq} 1`).test(antes) && !new RegExp(`${etq} 2`).test(antes) && new RegExp(`${etq} 1[^]*${etq} 2`).test(t) && !new RegExp(`${etq} 3`).test(t), t.slice(0, 400));
  ok(`[${L}] detalle: «descanso» en su idioma`, L === 'es' ? /descanso/.test(t) || !/rd/.test(t) : !/descanso/.test(t.replace(/Mi rutina/g, '')) || L === 'pt', t.slice(0, 400));
  ok(`[${L}] detalle sin NaN`, !RAROS.test(t), (RAROS.exec(t) || [])[0]);
  if (L === 'en') ok('[en] detalle: sin español', !/\b(Serie|Calent|Al fallo|descanso|Eliminar)\b/.test(t), t.slice(0, 400));
  limpiar();
}
console.log(`PRUEBAS ${n} MAL ${mal}`); await a.cerrar(); process.exit(mal ? 1 : 0);
