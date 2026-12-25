// 2.0 (24 dic 2026, noche): fallos de la revisión pantalla por pantalla en la versión web. Uso: node tests/revision-web-24.mjs
import { readFileSync } from 'node:fs';
const { abrirApp } = await import('./sim/app.mjs'); let n = 0, mal = 0; const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL ${t}${x !== undefined ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 24, 15), seed: 8 }), ev = c => a.ev(c), J = c => JSON.parse(ev(`JSON.stringify(${c})`)), pasa = async () => { for (let i = 0; i < 4; i++) { a.avanzar(200); await new Promise(r => setTimeout(r, 5)); } };
const base = l => ev(`(()=>{ window.isPremium=()=>true; closeAllLayers&&closeAllLayers(); S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='${l}'; S.profile={name:'A',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]}; NUT_DAY=null; save(true); applyLang(); render(); })()`);
const ses = L => ev(`(()=>{ S.sessions=${JSON.stringify(L)}.map(([d,kg],i)=>({id:'s'+i,routineId:'r',routineName:'A',start:Date.now()-d*864e5-36e5,end:Date.now()-d*864e5,vol:kg*24,prs:[],items:[{exId:'sentadilla',sets:[1,2,3].map(()=>({t:'n',kg,reps:8,done:true}))}]})); S.cuaderno=undefined; cuadAprender(); })()`);
// saltos de peso aprendidos
base('es'); const id = ev(`getEx('sentadilla').missing?'':'sentadilla'`); ok('existe la sentadilla', id);
ses(Array.from({ length: 20 }, (_, i) => [60 - i * 3, i % 2 ? 80 : 60])); ok('alternar 60 y 80 no enseña saltos', !ev(`!!S.cuaderno.items['saltos:barra']`), ev('JSON.stringify(S.cuaderno.items)'));
ses(Array.from({ length: 8 }, (_, i) => [60 - i * 5, 60 + i * 5])); ok('subir de 5 en 5 sí', ev(`(S.cuaderno.items['saltos:barra']||{}).salto`) === 5, ev('JSON.stringify(S.cuaderno.items)'));
ses(Array.from({ length: 12 }, (_, i) => [60 - i * 4, 60 + Math.floor(i / 2) * 2.5 - (i % 2) * 20])); ok('con días suaves en medio, el salto sigue siendo 2,5', ev(`(S.cuaderno.items['saltos:barra']||{}).salto`) === 2.5, ev('JSON.stringify(S.cuaderno.items)'));
ev(`S.cuaderno.items['saltos:barra']={g:'fuerza',k:'saltos',cl:'barra',salto:20,n:9,ult:Date.now(),desde:Date.now()}; S.sessions=S.sessions.slice(0,3); cuadAprender()`); ok('uno guardado de 20 kg se olvida', !ev(`!!S.cuaderno.items['saltos:barra']`));
// ejemplo de menú: llega a la meta con cualquier dieta, o avisa
for (const [k, p] of [[1300, 80], [1800, 110], [2200, 130], [2800, 150], [3060, 140], [3600, 180], [4200, 200]]) for (const d of ['todo', 'vegetariano', 'vegano']) {
  base('es'); const R = J(`(()=>{ nd().prefs=nd().prefs||{}; nd().prefs.dieta='${d}'; const c=Object.assign({},calcNutrition(),{kcal:${k},prot:${p}}), L=[]; let max=0, ma=0; for (let s=1;s<=120;s++){ const m=buildMenu(c,s*7919); L.push(m.T.k/${k}); m.meals.forEach(M=>M.items.forEach(i=>{ max=Math.max(max,i.gr); if (!menuOk(i.id)) ma++; })); } L.sort((x,y)=>x-y); return {med:L[60],p10:L[12],max,ma}; })()`);
  ok(`menú ${k} ${d}: cerca de la meta`, R.med > 0.9 && R.med < 1.12 && R.p10 > 0.85, JSON.stringify(R)); ok(`menú ${k} ${d}: raciones normales y aptas`, R.max <= 520 && !R.ma, JSON.stringify(R)); }
// textos
const dias = { es: 'DLMXJVS', en: 'SMTWTFS', pt: 'DSTQQSS' }, sin = { es: 'Sin plan', en: 'No plan', pt: 'Sem plano' }, ej = { es: 'Ej.: ', en: 'E.g.: ', pt: 'Ex.: ' };
for (const l of ['es', 'en', 'pt']) {
  base(l); ev(`A.ajGrupo('entreno')`); await pasa(); let h = ev(`document.getElementById('layers').textContent`); ok(`${l}: sin plan`, h.includes(sin[l]), h.slice(0, 300)); ok(`${l}: decimales del disco`, h.includes(ev('fmtNum(1.25)') + ' kg') && (l === 'en' || h.includes('1,25 kg')), h.slice(0, 400));
  ok(`${l}: ningún ejemplo en español`, ev(`(()=>{ A.goalNew&&0; return tx('Ej.','E.g.',{pt:'Ex.'})+': '; })()`) === ej[l]);
  ev('closeAllLayers()'); await pasa(); ok(`${l}: iniciales de los días`, ev(`DAYS_SHORT.join('')`) === dias[l], ev(`DAYS_SHORT.join('')`));
  ok(`${l}: traducir dos veces no añade letras`, ev(`trS(trS('Flexibilidad y calma'))`) === ev(`trS('Flexibilidad y calma')`), ev(`trS(trS('Flexibilidad y calma'))`));
  ses([[400, 60], [390, 62.5], [200, 65], [100, 70], [30, 72.5], [2, 75]]); ev('PEX="sentadilla"'); h = ev('histProgreso()'); ok(`${l}: la fuerza estimada dice el año`, /2025/.test(ev('progresoResumenHtml()')), ev('progresoResumenHtml()').slice(0, 400));
  const g = ev(`lineChart([{x:Date.now()-365*864e5,y:1},{x:Date.now(),y:2}],{})`), g2 = ev(`lineChart([{x:Date.now()-60*864e5,y:1},{x:Date.now(),y:2}],{})`); ok(`${l}: gráfica de un año, con el año`, /2025/.test(g) && /2026/.test(g) && !/2026/.test(g2), g.slice(-500));
  ok(`${l}: volumen con su decimal`, !/>\d+\.\dk</.test(l === 'en' ? '' : ev(`barChart([5200],[''],{fmt:v=>v>=1000?fmtNum(Math.round(v/100)/10)+'k':v})`)));
}
const src = readFileSync('www/index.html', 'utf8'); ok('Ajustes no habla de confeti', !/Confeti, transiciones/.test(src)); ok('sin errores', !a.errores.length, a.errores.join(' | '));
console.log(`PRUEBAS ${n} MAL ${mal}`); console.log(mal ? `✗ ${mal}` : `✓ Todo correcto · revisión web · ${n}`); process.exit(mal ? 1 : 0);
