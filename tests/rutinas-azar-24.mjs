// 2.0 · Ronda 60 (24 dic 2026): Rutinas y entreno en curso al AZAR. 80 operaciones mezcladas por idioma (empezar, marcar series con números
// buenos y malos, añadir series, desmarcar, descartar, terminar guardando o cambiando la rutina, cambiar de idioma, Premium sí/no).
// Tras cada entreno terminado: la sesión guardada solo trae las series hechas, el volumen y los récords cuadran con un cálculo aparte, no
// queda entreno activo, el resumen muestra las mismas series, sin NaN, sin «…», sin español en en/pt y sin errores de consola.
// Uso: node tests/rutinas-azar-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.RZ_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, RZ_HIJO: '1', RZ_NOMBRE: nombre }, encoding: 'utf8', timeout: 900000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 2 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Rutinas y entreno en curso al azar');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.RZ_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x !== undefined ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const a = await abrirApp({ t0: Date.UTC(2026, 11, 24, 15), seed: 60 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const DE_JSDOM = /Not implemented|createObjectURL|HTMLMedia|scrollTo|scrollBy/;
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const ES = /Terminar rutina|Entreno completado|Descanso|Series\b|Volumen|Récord|Añadir serie|Guardar|Cancelar/;
const ES_EN = /Descanso|Volumen/;
let seed = 6001; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, pick = l => l[Math.floor(rnd() * l.length)];
const base = L => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}'; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true});
  S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; save(true); applyLang&&applyLang(); render();`);
const mk = () => ev(`(()=>{ S.routines=S.routines.filter(r=>r.id!=='r1'); S.routines.push(newRoutine({id:'r1',name:'Mi rutina',pandaria:false,items:[
  {uid:'u1',exId:'press_banca',rest:90,sets:[{t:'c',kg:20,reps:10},{t:'n',kg:60,reps:8},{t:'n',kg:60,reps:8}]},
  {uid:'u2',exId:'flexiones_pared',rest:60,sets:[{t:'n',reps:15},{t:'n',reps:15}]},
  {uid:'u3',exId:'superman',rest:30,sets:[{t:'n',time:30}]}]})); save(true); })()`);
for (const L of ['es', 'en', 'pt']) {
  base(L); a.avanzar(1500); limpiar(); a.errores.splice(0); mk(); let term = 0, desc = 0;
  for (let k = 0; k < 80; k++) {
    const e0 = a.errores.length, op = pick(['empezar', 'marcar', 'marcar', 'marcar', 'serie', 'desmarcar', 'descartar', 'terminar', 'terminar', 'tiempo', 'idioma', 'premium']);
    const act = ev('!!S.active');
    if (op === 'empezar' && !act) { limpiar(); ev('A.startWorkout("r1")'); a.avanzar(300); }
    else if (!act) { if (op === 'idioma') { const l2 = pick(['es', 'en', 'pt']); ev(`S.settings.lang='${l2}'; applyLang&&applyLang(); save(true); render();`); }
      else if (op === 'premium') { const p = rnd() < 0.5; ev(`window.isPremium=()=>${p}; render();`); } else { limpiar(); ev('A.startWorkout("r1")'); a.avanzar(200); } }
    else if (op === 'marcar') { const it = pick(['u1', 'u2', 'u3']), N = ev(`wkItem('${it}').sets.length`), i = Math.floor(rnd() * N), mala = rnd() < 0.2;
      const o = it === 'u3' ? { time: mala ? -3 : 20 + Math.floor(rnd() * 40) } : { kg: it === 'u1' ? (mala ? -5 : 40 + Math.floor(rnd() * 40)) : null, reps: mala ? null : 5 + Math.floor(rnd() * 10) };
      ev(`Object.assign(wkItem('${it}').sets[${i}], ${JSON.stringify(o)}); completeSet('${it}',${i},true); while(MODALS.length) MODALS.pop(); renderModals();`);
      if (mala) { const z = J(`wkItem('${it}').sets[${i}]`); /* sin números la app usa lo sugerido (lo de la última vez): vale; lo que nunca vale es guardar un número negativo o vacío */ ok(`[${L}#${k}] serie con número malo no queda hecha con ese número`, z.done !== true || ((z.kg == null || z.kg >= 0) && (z.time == null || z.time >= 0) && (z.reps > 0 || z.time > 0)), JSON.stringify(z)); } }
    else if (op === 'serie') { ev(`A.wkAddSet('${pick(['u1', 'u2'])}')`); }
    else if (op === 'desmarcar') { const it = pick(['u1', 'u2']); ev(`(()=>{ const s=wkItem('${it}').sets.findIndex(x=>x.done); if (s>=0) A.wkCheck('${it}|'+s); })()`); }
    else if (op === 'tiempo') { a.avanzar(60000 * (1 + Math.floor(rnd() * 30))); ev('refreshTop&&refreshTop()'); }
    else if (op === 'descartar') { const s0 = ev('S.sessions.length'); ev('A.wkDiscard()'); a.avanzar(200); ev('while(MODALS.length&&MODALS[MODALS.length-1].ok){ const m=MODALS[MODALS.length-1]; MODALS.pop(); try{ m.ok(); }catch(e){} } renderModals();');
      if (ev('!S.active')) { desc++; ok(`[${L}#${k}] descartar no guarda sesión`, ev('S.sessions.length') === s0); } }
    else if (op === 'terminar') {
      const s0 = ev('S.sessions.length'), hechas = ev('S.active.items.reduce((n,it)=>n+it.sets.filter(s=>s.done).length,0)');
      ev(`finishWorkout(${rnd() < 0.5 ? '"update"' : '"keep"'}, Date.now())`); a.avanzar(900);
      if (ev('S.active')) { ok(`[${L}#${k}] terminar deja el entreno cerrado`, false); ev('S.active=null'); }
      else { term++; const s = J('S.sessions[S.sessions.length-1]');
        ok(`[${L}#${k}] se guarda 1 sesión`, ev('S.sessions.length') === s0 + 1, ev('S.sessions.length') + ' vs ' + s0);
        ok(`[${L}#${k}] solo series hechas (${hechas})`, s.items.reduce((m, it) => m + it.sets.length, 0) === hechas && s.items.every(it => it.sets.every(x => x.done)), JSON.stringify(s.items).slice(0, 200));
        ok(`[${L}#${k}] volumen = suma kg×reps sin calentamiento ni tiempo`, Math.abs((s.vol || 0) - ev('sessionVolume(S.sessions[S.sessions.length-1])')) < 1e-6 && Number.isFinite(s.vol), s.vol);
        ok(`[${L}#${k}] id único`, new Set(J('S.sessions.map(x=>x.id)')).size === ev('S.sessions.length'));
        ok(`[${L}#${k}] sin kg negativos ni reps vacías guardadas`, s.items.every(it => it.sets.every(x => !(x.kg < 0) && !(x.time < 0) && (x.reps > 0 || x.time > 0))), JSON.stringify(s.items).slice(0, 200));
        const t = a.texto(); ok(`[${L}#${k}] resumen sin NaN`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]); ok(`[${L}#${k}] resumen sin «…»`, !/…|\.\.\./.test(t), (/.{15}(…|\.\.\.).{10}/.exec(t) || [''])[0]);
        const cur = ev('S.settings.lang'); if (cur !== 'es') ok(`[${L}#${k}] resumen sin español (${cur})`, !ES.test(t) || (cur === 'pt' && !/Terminar rutina|Entreno completado|Añadir serie/.test(t)), (ES.exec(t) || [''])[0]);
      } limpiar(); }
    const er = a.errores.slice(e0).filter(e => !DE_JSDOM.test(e)); if (er.length) ok(`[${L}#${k}] ${op} sin errores en la consola`, false, er.slice(0, 2).join(' | '));
    if (ev('!!S.active')) { const t = a.texto(); if (RAROS.test(t)) ok(`[${L}#${k}] entreno en curso sin NaN tras ${op}`, false, (RAROS.exec(t) || [''])[0]); }
  }
  ev('S.active=null; save(true)'); limpiar(); console.log(`  ${L}: ${term} entrenos terminados · ${desc} descartados`);
}
console.log(`PRUEBAS ${n} MAL ${mal}`); await a.cerrar(); process.exit(mal ? 1 : 0);
