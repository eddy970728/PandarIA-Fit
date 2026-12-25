// 2.0 · Ronda 68 (25 dic 2026): ejercicio cuya primera serie es «mini», «bajada» o «segunda mitad» (se borraron las normales en el editor).
// La sugerencia debe salir del historial, no del peso escrito en la rutina. HOY FALLA a propósito (error real apuntado en «Correcciones»);
// NO está en pruebas.mjs hasta que Eddy mande corregir. Uso: node tests/series-metodo-25.mjs
const { abrirApp } = await import('./sim/app.mjs');
const a = await abrirApp({ t0: Date.UTC(2026, 11, 25, 15), seed: 68 });
const ev = c => a.ev(c);
let n = 0, mal = 0; const ok = (t, c, x) => { n++; if (!c) { mal++; console.log('MAL', t, x ?? ''); } };
ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.profile={name:'A',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; save(true);`);
for (const m of ['mini', 'drop', 'cl']) {
  const kg = JSON.parse(ev(`(()=>{ const D=864e5; S.routines=[]; S.workouts=[];
    const r=newRoutine({id:'r1',name:'R',pandaria:true,items:[{uid:'u1',exId:'sentadilla_goblet',rest:90,range:[8,12],sets:[{t:'n',m:'${m}',kg:46,reps:5},{t:'n',m:'${m}',kg:46,reps:5}]}]}); S.routines.push(r);
    for (let i=0;i<4;i++) S.workouts.push({id:'w'+i,routineId:'r1',date:Date.now()-(100+i*7)*D,intensity:6,items:[{exId:'sentadilla_goblet',sets:[{t:'n',kg:6.8,reps:12,done:true},{t:'n',kg:6.8,reps:12,done:true}]}]});
    return JSON.stringify(suggestSet(r,r.items[0],0).kg); })()`));
  ok(`primera serie «${m}» tras una pausa: no más que la última vez (6,8 kg)`, kg <= 6.8 + 2.5, kg);
}
console.log(`PRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
