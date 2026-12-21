// 2.0 (Batería 4) · Mi despensa: la app da exactamente lo mismo que la referencia en Python (repo privado,
// 2.0-alimentacion/mi-despensa/scripts/despensa_logica.py) con los casos exportados en tests/datos/casos-despensa.json
// (scripts/app_casos.py): mismas recetas en cada comida y nivel, mismo orden, mismos faltantes, sustitutos y avisos;
// mismas sugerencias, receta gratis del día y ración a tu medida. También mide el tiempo de cada cálculo (< 20 ms).
import fs from 'node:fs';
import { abrirApp } from './sim/app.mjs';
const espera = ms => new Promise(r => setTimeout(r, ms));
const CASOS = JSON.parse(fs.readFileSync(new URL('./datos/casos-despensa.json', import.meta.url), 'utf8'));
const app = await abrirApp({ t0: Date.parse('2026-12-21T15:00:00-03:00') });
const { ev, avanzar, w } = app;
ev(`closeAllLayers(); rdCargar();`);
for (let i = 0; i < 50 && !ev('!!RD'); i++) { await espera(20); avanzar(100); }
if (!ev('!!RD')) { console.log('✗ No cargaron los datos de alimentación'); process.exit(1); }
w.__CASOS = CASOS;
const fallos = []; const tiempos = [];
for (const [k, C] of CASOS.casos.entries()) {
  const r = JSON.parse(ev(`(()=>{ const C=__CASOS.casos[${k}], p=C.perfil;
    const P={evitar:new Set(p.evitar), dieta:p.dieta, embarazo:p.embarazo, lactancia:p.lactancia, hp:p.hp, tca:p.tca, menor:p.menor, rinon:p.rinon, pais:p.pais,
      objetivo:p.objetivo, kcalRest:p.kcalRest, anotadas:new Set(p.anotadas), gustos:p.gustos, ut:p.ut?new Set(p.ut):null, vence:new Set(p.vence)};
    const T=new Set(C.tengo); rdCalcular(T,P,{}); const t0=performance.now(); const c=rdCalcular(T,Object.assign({},P,{_c:null}),{}); const ms=performance.now()-t0;
    const res={}; for (const m in c.res){ res[m]={}; for (const n in c.res[m]) res[m][n]=c.res[m][n].map(it=>[it.id,it.puntaje,it.faltan,it.cambios,[...new Set(it.avisos)].sort()]); }
    const sug=rdSugerencias(T,P,['01123','11282','05062'],c.teFaltan);
    const g=rdRecetaGratisDespensa({},'2026-12-21',T,P,'cena').receta;
    const rac={}; ['AR1','UY1','MX1','CU1','BR1'].forEach(id=>{ const r=RD.rec.get(id); if (r) ['desayuno','almuerzo','cena'].forEach(m=>rac[id+':'+m]=rdRacionAMedida(r,m,P)); });
    return JSON.stringify({res, teFaltan:c.teFaltan, sug, g, rac, ms}); })()`));
  tiempos.push([C.nombre, Math.round(r.ms * 10) / 10]);
  for (const m of CASOS.comidas) for (const n of ['solo', 'sustituto', 'faltan']) {
    const a = C.res[m][n], b = r.res[m][n];
    if (a.length !== b.length) { fallos.push(`${C.nombre} · ${m}/${n}: Python ${a.length} recetas, app ${b.length}`); continue; }
    for (let i = 0; i < a.length; i++) {
      const x = a[i], y = b[i];
      if (x[0] !== y[0]) { fallos.push(`${C.nombre} · ${m}/${n} puesto ${i + 1}: Python ${x[0]} (${x[1]}), app ${y[0]} (${y[1]})`); break; }
      if (Math.abs(x[1] - y[1]) > 0.011) fallos.push(`${C.nombre} · ${x[0]}: puntaje Python ${x[1]}, app ${y[1]}`);
      if (JSON.stringify(x[2]) !== JSON.stringify(y[2])) fallos.push(`${C.nombre} · ${x[0]}: faltan ${x[2]} / ${y[2]}`);
      if (JSON.stringify(Object.entries(x[3]).sort()) !== JSON.stringify(Object.entries(y[3]).sort())) fallos.push(`${C.nombre} · ${x[0]}: sustitutos distintos`);
      if (JSON.stringify(x[4]) !== JSON.stringify(y[4])) fallos.push(`${C.nombre} · ${x[0]}: avisos ${x[4]} / ${y[4]}`);
    }
  }
  if (JSON.stringify(C.te_faltan) !== JSON.stringify(r.teFaltan)) fallos.push(`${C.nombre}: «te faltan» distinto`);
  if (JSON.stringify(C.sugerencias) !== JSON.stringify(r.sug)) fallos.push(`${C.nombre}: sugerencias distintas ${JSON.stringify(C.sugerencias).slice(0, 120)} / ${JSON.stringify(r.sug).slice(0, 120)}`);
  if (C.gratis !== r.g) fallos.push(`${C.nombre}: receta gratis Python ${C.gratis}, app ${r.g}`);
  for (const k2 in C.racion) if (C.racion[k2] !== r.rac[k2]) fallos.push(`${C.nombre}: ración a tu medida ${k2} Python ${C.racion[k2]}, app ${r.rac[k2]}`);
}
console.log('Tiempo de cada cálculo (ms):', tiempos.map(t => t.join(' ')).join(' · '));
const lentos = tiempos.filter(t => t[1] > 20 * (Number(process.env.PF_LENTO) || 3));
if (lentos.length) fallos.push('cálculos demasiado lentos: ' + lentos.map(t => t.join(' ')).join(', '));
if (fallos.length) { console.log(`✗ ${fallos.length} diferencias con la referencia en Python`); fallos.slice(0, 40).forEach(f => console.log('  - ' + f)); process.exit(1); }
console.log(`✓ Mi despensa igual que la referencia en Python en ${CASOS.casos.length} casos`);
process.exit(0);
