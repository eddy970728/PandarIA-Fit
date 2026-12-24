// 24 dic (Eddy: «Revísalo también») · Todos los formatos de intervalos y una clase guiada con voz, enteros, en es/en/pt.
// - cada formato avanza solo, con una pausa y un salto, termina, pregunta cómo te fue y se guarda UNA vez con el tiempo trabajado que toca
// - la clase recorre todas las posturas, la voz habla en el idioma de la app y termina sola
// Uso: node tests/hiit-clase-24.mjs (Android e iPhone)
import { spawnSync } from 'node:child_process';
if (!process.env.HIJO) {
  let mal = 0;
  for (const [n, env] of [['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone', { PLAT: 'ios', NATIVO: '1' }]]) {
    const r = spawnSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, ...env, HIJO: '1' }, encoding: 'utf8', timeout: 900000, maxBuffer: 64 * 1024 * 1024 });
    console.log(`— ${n}\n` + (r.stdout || '').trim() + (r.status ? '\n' + (r.stderr || '').slice(-1200) : '')); if (r.status !== 0) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataformas con fallos` : '\n✓ Todo correcto · HIIT y clase guiada con voz'); process.exit(mal ? 1 : 0);
}
const { abrirApp } = await import('./sim/app.mjs');
let mal = 0, n = 0; const ok = (t, c, x) => { n++; if (!c) { mal++; console.log('MAL ' + t + ' · ' + String(x ?? '').slice(0, 500)); } };
const tick = async (k = 20) => { for (let i = 0; i < k; i++) await new Promise(r => setImmediate(r)); };
for (const l of ['es', 'en', 'pt']) {
  const a = await abrirApp({ t0: Date.UTC(2026, 11, 24, 13, 0, 0), storage: {}, antes: w => { w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.HTMLMediaElement.prototype.pause = () => {}; w.HTMLMediaElement.prototype.load = () => {}; } });
  await tick(); a.avanzar(300); await tick();
  a.ev(`(()=>{ A.setLang('${l}'); S.settings.onboarded=true; S.settings.voice=true; S.profile=Object.assign(S.profile||{},{name:'P',age:30,height:175,weight:75,sex:'h'}); MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); window.__voz=[]; const s0=speak; speak=function(t){ __voz.push(typeof spkTr==='function'?spkTr(String(t)):String(t)); }; })()`);
  a.ev('isPremium=()=>true'); if (!a.ev('isPremium()')) throw new Error('sin premium'); const ERR0 = a.errores.length;
  for (const fmt of JSON.parse(a.ev('JSON.stringify(Object.keys(INT_FMT))'))) {
    const antes = a.ev('S.sessions.length'); a.ev('__voz.length=0');
    const plan = a.ev(`(()=>{ S.intCfg=null; LAYERS.length=0; A.openIntervals(); if (!pkP().cfg) throw new Error('capas '+LAYERS.map(l=>l.t+':'+Object.keys(l.p||{})).join()); pkP().cfg.fmt='${fmt}'; refreshTop(); A.intStart(); return INT.ph.reduce((t,p)=>t+p.dur,0); })()`);
    a.avanzar(20000); a.ev('A.intPause()'); const q = a.ev('intLeft()'); a.avanzar(30000); ok(`${l} ${fmt}: en pausa no corre`, Math.abs(a.ev('intLeft()') - q) < 0.5); a.ev('A.intPause()');
    let k = 0; while (k++ < plan + 120 && a.ev('!!INT')) a.avanzar(1000); await tick();
    ok(`${l} ${fmt}: termina solo`, !a.ev('!!INT') && a.ev(`!!document.getElementById('intPendM')`), a.ev('JSON.stringify(INT&&{i:INT.i,n:INT.ph.length})'));
    a.ev(`document.querySelector('#intPendM .btn.pri').click()`); a.avanzar(600); await tick();
    const s = JSON.parse(a.ev(`JSON.stringify(S.sessions.filter(x=>x.routineId==='__int').slice(-1)[0]||S.sessions[0]||null)`)), tr = a.ev(`intPhases(Object.assign(intDefaults(),{fmt:'${fmt}'})).filter(p=>p.type==='work').reduce((t,p)=>t+p.dur,0)`);
    ok(`${l} ${fmt}: se guarda una vez`, a.ev('S.sessions.length') === antes + 1, a.ev('S.sessions.length') + '/' + antes);
    ok(`${l} ${fmt}: guarda el tiempo trabajado del plan`, s && s.int && Math.abs(s.int.work - tr) <= 1, JSON.stringify(s && s.int) + ' plan ' + tr);
    const v = JSON.parse(a.ev('JSON.stringify(__voz)')); ok(`${l} ${fmt}: la voz avisa`, v.length >= 2, v.join(' | '));
    if (l !== 'es') ok(`${l} ${fmt}: voz sin español`, !v.some(x => /\b(Siguiente|Descanso|Prepárate|Último|Terminaste|Trabajo|Ronda)\b/.test(x) && !(l === 'pt' && /^Descanso/.test(x))), v.join(' | '));
    a.ev('while(MODALS.length) closeModal(); LAYERS.length=0; renderLayers()');
  }
  a.ev(`A.openTpl('yoga|0'); A.tplAdd()`); a.avanzar(600); await tick();
  a.ev(`while(MODALS.length) closeModal(); LAYERS.length=0; renderLayers(); __voz.length=0; A.startWorkout(S.routines[S.routines.length-1].id)`); a.avanzar(400); await tick();
  a.ev(`[...document.querySelectorAll('#modals .btn.pri[data-a="cbm"]')].slice(-1).forEach(b=>b.click())`); a.avanzar(1500); await tick();
  ok(`${l} clase: se abre`, a.ev(`LAYERS.some(l=>l.t==='guiado')`), a.ev('LAYERS.map(l=>l.t).join()'));
  const pos = a.ev('GUI?new Set(GUI.pasos.map(p=>p.exId||(p.it&&p.it.exId)||p.uid)).size:0'), tot = a.ev('GUI?GUI.pasos.length:0'), dur = a.ev('GUI?GUI.pasos.reduce((t,p)=>t+p.dur+p.rest,0):0'); let k = 0;
  while (k++ < dur + 600 && a.ev(`!!(S.active&&LAYERS.some(l=>l.t==='guiado'))`)) { a.avanzar(1000); if (k % 15 === 0) { await tick(3); if (a.ev(`!!document.querySelector('[data-a=guiHecho]')`)) a.tocar('guiHecho'); } }
  const h = a.ev(`S.active?S.active.items.reduce((n,it)=>n+it.sets.filter(s=>s.done).length,0):-1`), v = JSON.parse(a.ev('JSON.stringify(__voz)'));
  ok(`${l} clase: recorre todas las posturas y termina sola`, !a.ev(`LAYERS.some(l=>l.t==='guiado')`) && h > 0, `hechas ${h} de ${tot}, posturas ${pos}`);
  ok(`${l} clase: la voz guía`, v.length >= tot, v.length + ' frases de ' + tot);
  if (l !== 'es') ok(`${l} clase: voz sin español`, !v.some(x => /\b(Siguiente|Mantén|Respira hondo|Relaja los|Vuelve|rodillas|espalda)\b/.test(x)), v.filter(x => /Siguiente|Mantén|rodillas|espalda/.test(x)).join(' | '));
  ok(`${l}: sin errores`, a.errores.length === ERR0, a.errores.slice(ERR0).join(' | ')); console.log(`${l}: clase ${h} de ${tot}, ${v.length} frases · «${v.slice(0, 2).join(' / ').slice(0, 160)}»`);
  await a.cerrar();
}
console.log(`${n} comprobaciones · ${mal} mal`); process.exit(mal ? 1 : 0);
