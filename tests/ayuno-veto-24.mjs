// 2.0 · Ronda 63 (25 dic 2026): nadie vetado para el ayuno (menor, embarazo, TCA, IMC bajo) debe ver consejos que hablen de ayunar.
// NO está enganchada en pruebas.mjs: hoy FALLA a propósito (error real apuntado en «Correcciones»); se engancha cuando Eddy mande corregirlo.
// Uso: node tests/ayuno-veto-24.mjs
const { abrirApp } = await import('./sim/app.mjs');
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 18), seed: 7 }); const ev = c => a.ev(c);
const casos = { base: '', embarazo: 'S.profile.embarazo=true;', tca: 'saludSet("tca",true);', menor: 'S.profile.age=16;', imc: 'S.profile.weight=40;' };
let n = 0, mal = 0;
for (const [k, js] of Object.entries(casos)) {
  const r = JSON.parse(ev(`(()=>{ window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='es'; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; window.__prem=true; const H=3600000,now=Date.now(),hist=[]; for(let i=12;i>=1;i--){ const end=now-i*86400000; hist.push({start:end-16*H,end,goalH:16,ok:true}); } nut().fast={plan:'16:8',active:null,history:hist,screened:true,blocked:false,motivos:[]}; ${js} window.horaHabitual=()=>({hora:'04:00'}); return JSON.stringify({veto:ayunoVetado(),nov:v3Novedades().filter(x=>/^ayent|^ayuno/.test(x.k)).map(x=>x.t)}); })()`));
  n++; const debe = k === 'base' ? r.nov.length > 0 : r.nov.length === 0;
  if (!debe) { mal++; console.log(`MAL [${k}] veto=${r.veto} consejos de ayuno: ${JSON.stringify(r.nov)}`); }
}
console.log(`PRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
