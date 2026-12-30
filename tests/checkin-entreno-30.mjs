// 30 dic 2026 (50 personas, P24): el check-in que se contesta al empezar un entreno sigue contando después de terminarlo, también si se marcó el ánimo.
import { abrirApp } from './sim/app.mjs';
let mal = 0; const ok = (c, t, x) => { console.log((c ? 'OK  ' : 'MAL ') + t + (c ? '' : ' · ' + JSON.stringify(x))); if (!c) mal++; };
const a = await abrirApp({ t0: Date.parse('2026-12-30T15:00:00Z') }), W = a.w || a.win || a.window, ev = s => W.eval(s);
ev(`S.settings.onboarded=true; window.isPremium=()=>true; S.profile=Object.assign(S.profile||{},{name:'X',age:30,height:176,weight:80,sex:'h',injuries:[]});
 window.__caso=(ck,dia,terminado)=>{ EST_C={k:'',v:null}; S.checkinDia=dia?Object.assign({day:dayKey()},dia):null; S.sessions=[]; S.active=null; const ini=Date.now()-36e5; if (terminado) S.sessions=[{id:'s1',routineId:'r',routineName:'A',start:ini,end:Date.now()-6e4,intensity:5,checkin:ck,items:[],prs:[]}]; else S.active={routineId:'r',name:'A',start:ini,items:[],checkin:ck,rec:{}}; const E=estadoDia(); return {c:v3Checkin(),s:E&&E.score,t:E&&E.cambio}; };`);
const c = (ck, d, t) => ev(`__caso(${JSON.stringify(ck)},${JSON.stringify(d)},${t})`), MAL = { sleep: 0, energy: 0, sore: 0, mood: 0 };
let r = c(MAL, { mood: 0 }, false); ok(r.c.sleep === 0 && r.s < 60, 'Entrenando: cuenta el check-in', r); const en = r.s;
r = c(MAL, { mood: 0 }, true); ok(r.c && r.c.sleep === 0 && r.c.sore === 0, 'Terminado, con ánimo marcado: el sueño y las molestias siguen ahí', r); ok(r.s === en, 'y el estado del día no salta a «Normal»', [r.s, en]); ok(!/check-in/.test(r.t), 'ni pide otra vez el check-in', r);
r = c({ sleep: 0, energy: 0, sore: 0, mood: null }, null, true); ok(r.c.sleep === 0 && r.c.mood === null, 'Terminado, sin ánimo: como siempre', r);
r = c({ sleep: 0, energy: 1, sore: 1, mood: 1 }, { sleep: 2, energy: 2, sore: 2, mood: 2 }, true); ok(r.c.sleep === 2, 'Si después corriges el check-in del día, manda el del día', r);
r = c(null, { mood: 1 }, false); ok(r.c.mood === 1 && r.c.sleep === null && /check-in/.test(r.t || 'check-in'), 'Solo el ánimo: falta lo demás', r);
r = c(null, null, true); ok(r.c === null, 'Sin responder: nada', r);
console.log(mal ? `✗ ${mal} mal` : '✓ Todo correcto'); process.exit(mal ? 1 : 0);
