// 30 dic 2026 (50 personas, P3): con una o dos semanas de uso, las respuestas de «¿Qué músculo tengo atrasado?», «¿Entreno lo suficiente?» y «¿Cuántos días…?» dividían entre 4 semanas.
import { abrirApp } from './sim/app.mjs';
let mal = 0; const ok = (c, t, x) => { console.log((c ? 'OK  ' : 'MAL ') + t + (c ? '' : ' · ' + JSON.stringify(x))); if (!c) mal++; };
const a = await abrirApp({ t0: Date.parse('2026-12-30T15:00:00Z') }), W = a.w || a.win || a.window, ev = s => W.eval(s);
ev(`S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'X',age:68,height:176,weight:86,sex:'h',injuries:[]}); window.isPremium=()=>true; __ej={pecho:Object.keys(EX).find(k=>EX[k].mode==='p'&&(EX[k].prim||[]).includes('pecho'))};
 window.__pon=(dias,cada)=>{ S.sessions=[]; for (let d=dias;d>=1;d-=cada){ const end=Date.now()-d*DAY; S.sessions.push({id:'s'+d,routineId:'r',routineName:'A',start:end-36e5,end,intensity:6,items:[{exId:__ej.pecho,note:'',sets:[1,2,3,4,5].map(()=>({t:'n',kg:40,reps:10,done:true}))}],prs:[]}); } save(); };
 window.__q=(id)=>{ const r=CONSULTAS_ALL().find(x=>x.id===id).f(); return {c:r.corta,k:r.caso}; }; window.CONSULTAS_ALL=()=>{ for (const n of ['CONSULTAS','CQ','CQS','PREGUNTAS']) try{ const v=eval(n); if (Array.isArray(v)&&v.some(x=>x.id==='musculoAtrasado')) return v; }catch(e){} throw new Error('no encuentro la lista'); };`);
const q = id => ev(`__q('${id}')`);
ev('__pon(6,2)'); let r = q('musculoAtrasado'); ok(/Aún es pronto/.test(r.c), 'Una semana: no dice qué músculo está atrasado', r); r = q('entrenoSuficiente'); ok(/Aún es pronto/.test(r.c), 'Una semana: no dice «podrías hacer algo más»', r); r = q('dias'); ok(/Llevas 7 días y entrenaste 3 veces/.test(r.k[0]), 'Una semana: cuenta los días que lleva', r);
ev('__pon(16,2)'); r = q('musculoAtrasado'); ok(/\(0 series por semana\)/.test(r.c) && !/pecho/i.test(r.c), 'Dos semanas: ya responde', r); r = q('entrenoSuficiente'); ok(/Media de 3,[0-9]/.test(r.k[0]), 'Dos semanas: la media es la de verdad (unas 3 por semana)', r);
ev('__pon(60,2)'); r = q('dias'); ok(/últimas 4 semanas entrenaste 14 veces \(3,5 por semana\)/.test(r.k[0]), 'Con más de un mes, como siempre', r); r = q('entrenoSuficiente'); ok(/Media de (2,[5-9]|3|3,[0-9])/.test(r.k[0]), 'Y la media también', r);
ev('S.sessions=[]; save()'); r = q('musculoAtrasado'); ok(/Aún es pronto/.test(r.c), 'Sin entrenos: no inventa', r); r = q('dias'); ok(/entrenaste 0 veces/.test(r.k[0]), 'Sin entrenos: 0 veces', r);
console.log(mal ? `✗ ${mal} mal` : '✓ Todo correcto'); process.exit(mal ? 1 : 0);
