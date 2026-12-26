// 2.0 · 24 dic 2026 (Eddy): las misiones de hoy son las mismas en el iPhone, Android y el reloj, y sus puntos suman lo que dice el anillo.
// Uso: node tests/misiones-iguales-24.mjs
if (!process.env.PLAT) { process.env.PLAT = 'ios'; process.env.NATIVO = '1'; process.env.RELOJ = '1'; }
const { abrirApp } = await import('./sim/app.mjs'); let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL ${t} · ${String(x).slice(0, 400)}`); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 24, 22), seed: 5 }), ev = c => a.ev(c), J = c => JSON.parse(ev(`JSON.stringify(${c})`));
for (const lang of ['es', 'en', 'pt']) for (let c = 0; c < 128; c++) {
  const b = i => !!(c >> i & 1);
  ev(`(()=>{ window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='${lang}'; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true;
    const H=36e5, k=dayKey(), ses=(id,h,x)=>S.sessions.push(Object.assign({id,routineId:'r1',routineName:'A',start:Date.now()-h*H,end:Date.now()-h*H+30e5,items:[],prs:[],vol:0},x||{}));
    S.routines=[{id:'r1',name:'A',items:[{uid:'u',exId:'press_banca',sets:[{t:'n',kg:60,reps:8}]}]}]; if (${b(0)}) S.plan={days:[0,1,2,3,4,5,6],order:['r1']};
    for (let i=2;i<6;i++) ses('v'+i,i*24); if (${b(1)}) ses('h',3); if (${b(2)}) ses('x',5,{routineId:'__int',mp:{k:'estirar',day:k,ok:true}});
    const N=nut(); if (${b(3)}){ N.water={[k]:9000}; N.waterLog={[k]:[{t:Date.now(),ml:9000}]}; } if (${b(4)}) nd().diario[k]=[1,2].map(i=>({id:'d'+i,fid:'x',n:'M',m:'cena',gr:100,k:400,p:30,c:9,g:9,t:Date.now()}));
    if (${b(5)}) N.fast.history=[{start:Date.now()-17*H,end:Date.now()-H,goalH:16,ok:true}]; mpS().unl=k; if (${b(6)}){ mpS().vis[k]=1; mpS().ck={[k]:1}; } MP_MEMO=null; save(true); })()`);
  const R = J(`(()=>{ const C=mpCalc(), M=mpMisiones(C,dayKey()), D=C.dias[dayKey()]; return {M:M.lista.map(x=>({k:x.k,pts:x.pts,ok:!!x.ok,t:x.t})),otros:M.otros,total:D.total,base:D.base,bono:D.bono,P:D.P}; })()`);
  const suma = R.M.filter(x => x.ok).reduce((s, x) => s + x.pts, 0) + R.otros.reduce((s, x) => s + x[1], 0), real = Object.values(R.P).reduce((s, x) => s + x, 0) + R.bono;
  ok(`[${lang} ${c}] suma igual que los puntos del día`, suma === real, JSON.stringify(R));
  ok(`[${lang} ${c}] una misión hecha siempre da puntos`, R.M.every(x => !x.ok || x.pts > 0), JSON.stringify(R.M));
  if (c % 9 === 0 && ev("typeof PF_watchDebug") === 'function') { const w = J('PF_watchDebug().contexto.mipandaria'); ok(`[${lang} ${c}] el reloj lleva la misma lista`, w && w.hoy && JSON.stringify(w.hoy.map(x => [x.k, x.n, x.pts, x.ok])) === JSON.stringify(R.M.map(x => [x.k, x.t, x.pts, x.ok])) && (w.otros || '') === R.otros.map(x => `${x[0]} +${x[1]}`).join(' · '), JSON.stringify([w && w.hoy, R.M])); }
}
ok('sin errores', !a.errores.length, a.errores.join(' | '));
console.log(mal ? `✗ ${mal} de ${n}` : `✓ Todo correcto · misiones iguales en teléfono y reloj · ${n} comprobaciones`); process.exit(mal ? 1 : 0);
