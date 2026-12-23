// 1.15.3 · Mi PandarIA y los retos del mes no proponen ayunar a quien no debe (menores, embarazo, trastorno alimentario, peso bajo).
// Lo demás no cambia: los puntos, el historial y lo guardado quedan igual. Uso: node tests/ayuno-veto-1153.mjs
import { abrirApp } from './sim/app.mjs';
const a = await abrirApp({ t0: Date.UTC(2026, 11, 23, 18), seed: 24 }); const ev = c => a.ev(c); let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL ${t}${x ? ' · ' + x : ''}`); } };
ev(`S.settings.onboarded=true; S.settings.lang='es'; S.sessions=[1,2,3,4].map(i=>({id:'s'+i,start:Date.now()-i*864e5-36e5,end:Date.now()-i*864e5,routineName:'A',items:[{exId:'sentadilla',sets:[{t:'n',kg:40,reps:8,done:true}]}]}));
  nut().fast.history=[1,2,3].map(i=>({start:Date.now()-i*864e5-16*36e5,end:Date.now()-i*864e5,goalH:16,ok:true})); mpS().unl=true; mpS().vista=true; save(true);`);
const caso = (nombre, perfil, salud, propone) => {
  ev(`S.profile=Object.assign({name:'Eva',age:30,height:178,weight:80,sex:'m',injuries:[]},${JSON.stringify(perfil)}); S.measures=[{id:'m',date:Date.now()-864e5,peso:${perfil.weight || 80}}]; S.nutri=S.nutri||{}; S.nutri.salud=${JSON.stringify(salud)}; MP_MEMO=null; MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); TAB='mipandaria'; render();`); a.avanzar(200);
  const t = ev(`document.querySelector('#view').textContent`), total = ev('mpCalc().total'), hist = ev('nut().fast.history.length');
  ok(`${nombre}: se ve Mi PandarIA`, /Misiones de hoy/.test(t)); ok(`${nombre}: la misión del ayuno ${propone ? 'sale' : 'no sale'}`, /Tu ayuno/.test(t) === propone);
  ok(`${nombre}: el reto de ayunos ${propone ? 'sale' : 'no sale'}`, ev(`retosMes().some(r=>r.id==='ayunos')`) === propone); ok(`${nombre}: siguen los 3 ayunos guardados`, hist === 3); return total; };
const base = caso('adulto sano', {}, {}, true);
for (const [x, p, s] of [['16 años', { age: 16 }, {}], ['embarazo', { embarazo: true }, { embarazo: true }], ['peso bajo', { weight: 50 }, {}], ['trastorno alimentario', { salud: { tca: true } }, {}]]) { const t = caso(x, p, s, false); ok(`${x}: los puntos no cambian`, t === base, `${t} ≠ ${base}`); }
console.log(mal ? `✗ ${mal} de ${n} mal` : `✓ Todo correcto · ${n} comprobaciones`); process.exit(mal ? 1 : 0);
