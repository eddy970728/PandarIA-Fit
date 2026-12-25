// 2.0 · Ronda 68 (25 dic 2026) y 1.15.4: ejercicio cuya primera serie es «mini», «bajada» o «segunda mitad» (se borraron las normales en el editor).
// La sugerencia sale de lo que levantaste la última vez, no del peso escrito en la rutina, y nunca lo supera. Uso: node tests/series-metodo-1154.mjs
const { abrirApp } = await import('./sim/app.mjs');
const a = await abrirApp({ t0: Date.UTC(2026, 11, 25, 15), seed: 68 });
const ev = c => a.ev(c);
let n = 0, mal = 0; const ok = (t, c, x) => { n++; if (!c) { mal++; console.log('MAL', t, JSON.stringify(x) ?? ''); } };
ev(`window.confetti=()=>{}; window.isPremium=()=>true; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.profile={name:'A',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; save(true);`);
const su = ({ sets, hist, dias, pan = true, idx = 0 }) => JSON.parse(ev(`(()=>{ const D=864e5; S.routines=[]; S.sessions=[];
  const r=newRoutine({id:'r1',name:'R',pandaria:${pan},items:[{uid:'u1',exId:'sentadilla_goblet',rest:90,range:[8,12],sets:${JSON.stringify(sets)}}]}); r.pandaria=${pan}; S.routines.push(r);
  const H=${JSON.stringify(hist)}; if (H) for (let i=3;i>=0;i--){ const f=Date.now()-(${dias}+i*7)*D; S.sessions.push({id:uid()+i,routineId:'r1',start:f-36e5,end:f,intensity:6,items:[{exId:'sentadilla_goblet',sets:H}]}); }
  save(true); return JSON.stringify(suggestSet(r,r.items[0],${idx})); })()`));
const s = (kg, m) => ({ t: 'n', ...(m ? { m } : {}), kg, reps: 10, done: true }), M2 = m => [{ t: 'n', m, kg: 46, reps: 5 }, { t: 'n', m, kg: 46, reps: 5 }];
for (const m of ['mini', 'drop', 'cl']) for (const pan of [true, false]) for (const dias of [3, 100]) {
  let r = su({ sets: M2(m), hist: [s(6.8), s(6.8)], dias, pan }); ok(`«${m}» primera, hace ${dias} días, PandarIA ${pan}: no más que los 6,8 kg de la última vez`, r.kg > 0 && r.kg <= 6.8, r);
  r = su({ sets: M2(m), hist: [s(30, m), s(30, m)], dias, pan }); ok(`«${m}» ya hecha así: ${dias > 30 && pan ? 'baja tras la pausa' : 'la misma de la última vez'}`, dias > 30 && pan ? r.kg > 10 && r.kg < 30 : r.kg === 30, r);
  r = su({ sets: M2(m), hist: [s(0), s(0)], dias, pan }); ok(`«${m}» sin peso en el historial: lo escrito, como antes`, r.kg > 0 && r.kg <= 46, r);
}
{ const r = su({ sets: M2('mini'), hist: null, dias: 0 }); ok('sin historial: el peso escrito en la rutina, como antes', r.kg === 46, r); }
{ const r = su({ sets: [{ t: 'n', kg: 40, reps: 10 }, { t: 'n', m: 'mini', kg: 46, reps: 5 }], hist: [s(20), s(20, 'mini')], dias: 3, idx: 1 }), p = su({ sets: [{ t: 'n', kg: 40, reps: 10 }, { t: 'n', m: 'mini', kg: 46, reps: 5 }], hist: [s(20), s(20, 'mini')], dias: 3, idx: 0 }); ok('con serie principal nada cambia: la mini lleva el peso de la principal', Math.abs(r.kg - p.kg) < .01, [r, p]); }
console.log(`PRUEBAS ${n} MAL ${mal}`); console.log(mal ? `✗ ${mal}` : "✓ Todo correcto · series de método"); process.exit(mal ? 1 : 0);
