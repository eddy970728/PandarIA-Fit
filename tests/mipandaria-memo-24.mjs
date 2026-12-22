// 2.0 · Ronda 35 (22 dic 2026): Mi PandarIA guarda sus cuentas en memoria (MP_MEMO) para no recalcular en cada pantalla.
// Comprueba que cualquier cambio de datos del usuario (meta de agua, comidas o agua de un día pasado, duración de un entreno, un ayuno editado)
// da el mismo total que recalcular desde cero. Uso: node tests/mipandaria-memo-24.mjs
const { abrirApp } = await import('./sim/app.mjs');
let n = 0, mal = 0;
const NOMBRE = process.env.PLAT || 'navegador';
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 61 });
const ev = c => a.ev(c);
const base = () => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='es'; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; S.mp={unl:'2026-12-01',vis:{}}; MP_MEMO=null; save(true); render();`);
const casos = {
  'meta de agua cambia': `S.settings.waterGoal; nut().water[dayKey()]=2500; mpCalc(); S.settings.waterGoal=4000; if(nut().settings) nut().settings.goal=4000;`,
  'comida de un día pasado': `const k=dayKey(Date.now()-86400000); nut().diario=nut().diario||{}; nut().diario[k]=[{id:'a',name:'x',kcal:100}]; mpCalc(); nut().diario[k].push({id:'b',name:'y',kcal:100});`,
  'agua de un día pasado': `const k=dayKey(Date.now()-86400000); nut().water=nut().water||{}; nut().water[k]=100; mpCalc(); nut().water[k]=9000;`,
  'duración de un entreno editado': `const t=Date.now()-86400000; S.sessions=[{id:'a',routineId:'r1',start:t,end:t+5*60000,items:[]}]; mpCalc(); S.sessions[0].end=t+50*60000;`,
  'día de un entreno editado': `const t=Date.now()-3*86400000; S.sessions=[{id:'a',routineId:'r1',start:t,end:t+50*60000,items:[]}]; mpCalc(); S.sessions[0].start=t-86400000; S.sessions[0].end=t-86400000+50*60000;`,
  'ayuno editado': `const t=Date.now()-86400000; nut().fast.history=[{start:t-16*3600000,end:t,ok:false}]; mpCalc(); nut().fast.history[0].ok=true;`,
};
for (const [k, js] of Object.entries(casos)) {
  base();
  const r = ev(`(()=>{ ${js}; save(true); const a=mpCalc().total, h=JSON.stringify(Object.values(mpCalc().dias).map(d=>d.base)); MP_MEMO=null; const b=mpCalc().total, h2=JSON.stringify(Object.values(mpCalc().dias).map(d=>d.base)); return JSON.stringify({a,b,ig:h===h2}); })()`);
  const o = JSON.parse(r); ok(`${k}: total con memoria (${o.a}) = total desde cero (${o.b})`, o.a === o.b && o.ig);
}
console.log(`PRUEBAS ${n} MAL ${mal}`); if (!mal) console.log('✓ Todo correcto · Mi PandarIA recalcula al cambiar datos'); await a.cerrar(); process.exit(mal ? 1 : 0);
