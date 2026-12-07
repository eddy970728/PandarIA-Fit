// Auditoría 2 (dic 2026) · Tiempo raro: una persona viaja con un ayuno y un entreno abiertos (Montevideo → Madrid → Nueva York),
// el reloj del teléfono se atrasa 2 días y luego se corrige, y usa la app el 29 de febrero de 2028.
// Cada fase es un proceso con su zona horaria (TZ) y los datos pasan de una a otra como en el teléfono.
//   node tests/auditoria/tiempo-raro.mjs
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';

const FASE = process.env.FASE, ALM = process.env.ALM;
const H = 3600e3, DIA = 24 * H; // dentro de la app: DAY
const PANTALLAS = ['hoy', 'rutinas', 'explorar', 'nutricion', 'ayuno', 'mipandaria', 'historial', 'ajustes'];

if (!FASE) { // orquestador
  const alm = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pf-tiempo-')), 'datos.json'); fs.writeFileSync(alm, '{}');
  const T0 = Date.UTC(2027, 0, 10, 23, 0); // domingo 10 ene 2027, 20:00 en Montevideo
  const fases = [
    ['1 Montevideo: empieza ayuno y entreno', 'America/Montevideo', T0],
    ['2 Madrid, 13 h después (vuelo)', 'Europe/Madrid', T0 + 13 * H],
    ['3 Nueva York, 3 días después', 'America/New_York', T0 + 3 * DIA + 13 * H],
    ['4 reloj del teléfono atrasado 2 días', 'America/Montevideo', T0 + 1 * DIA],
    ['5 reloj corregido', 'America/Montevideo', T0 + 4 * DIA],
    ['6 29 de febrero de 2028', 'America/Montevideo', Date.UTC(2028, 1, 29, 15, 0)],
    ['7 1 de marzo de 2028', 'America/Montevideo', Date.UTC(2028, 2, 1, 15, 0)],
  ];
  let mal = 0;
  for (const [nom, tz, t] of fases) {
    let r; try { r = JSON.parse(execFileSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, FASE: nom[0], TZ: tz, T: String(t), ALM: alm }, encoding: 'utf8', maxBuffer: 1e8 }).trim().split('\n').pop()); }
    catch (e) { r = { problemas: ['la fase no terminó: ' + String(e.stderr || e.message).slice(0, 300)] }; }
    console.log(`${nom} (${tz}): ${r.problemas.length ? 'MAL' : 'bien'}${r.info ? ' · ' + r.info : ''}`); r.problemas.forEach(p => console.log('   ✗ ' + p)); mal += r.problemas.length;
  }
  console.log(mal ? `${mal} fallos` : '✓ Todo correcto');
  process.exit(mal ? 1 : 0);
}

// una fase
const { abrirApp, RAROS } = await import('../sim/app.mjs');
const storage = JSON.parse(fs.readFileSync(ALM, 'utf8'));
const a = await abrirApp({ t0: +process.env.T, storage, seed: 3 });
const problemas = []; let info = '';
const mal = m => problemas.push(m);
const recorrer = () => { for (const t of PANTALLAS) { try { a.ev(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); A.tab('${t}')`); } catch (e) { mal(`${t}: ${e.message}`); } a.avanzar(200); const tx = a.texto(); const m = tx.match(RAROS); if (m) mal(`${t}: texto roto «${tx.slice(Math.max(0, m.index - 40), m.index + 20).replace(/\s+/g, ' ')}»`); } };
const J = s => JSON.parse(a.ev(`JSON.stringify(${s})`));
const datos = () => ({ ses: J('S.sessions.map(s=>({s:s.start,e:s.end}))'), ayunos: J('(nut().fast.history||[]).map(x=>({s:x.start,e:x.end}))'), activo: J('nut().fast.active||null'), entreno: J('S.active?{start:S.active.start}:null') });

if (FASE === '1') {
  a.ev(`S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='es'; window.isPremium=()=>true;
    S.profile={name:'Viajera',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; S.measures.push({id:'m0',date:Date.now()-7*DAY,peso:62});
    const n=nut(); n.goal='mantener'; n.fast.screened=true; n.fast.plan='16:8'; save(true); render();`);
  a.tocar('openTpl', 'casa|0'); a.tocar('tplAdd'); a.ev(`LAYERS.length=0; renderLayers(); S.plan={days:[0,1,2,3,4,5,6],order:S.routines.map(r=>r.id)}; save(true);`);
  // un entreno ya hecho ayer y otro hoy a medias
  a.ev(`S.sessions.push({id:'ayer',routineId:S.routines[0].id,routineName:'Ayer',start:Date.now()-DAY-3600e3,end:Date.now()-DAY,items:[],vol:0}); save(true);`);
  a.ev(`A.fastStart()`); a.avanzar(500);
  a.tocar('startWorkout', a.ev('S.routines[0].id')); a.avanzar(500);
  a.ev(`(document.querySelector('#modals .btn.pri[data-a="cbm"]')||{click(){}}).click()`); a.avanzar(500);
  const d = datos(); if (!d.activo) mal('no empezó el ayuno'); if (!d.entreno) mal('no empezó el entreno');
  info = `ayuno desde ${new Date(d.activo && d.activo.start).toISOString()}`;
  recorrer();
} else if (FASE === '2') {
  const d0 = datos(); if (!d0.activo) mal('al llegar a Madrid el ayuno ya no estaba activo');
  else { const h = (+a.ev('Date.now()') - d0.activo.start) / H; if (Math.abs(h - 13) > 0.1) mal(`el ayuno lleva ${h.toFixed(2)} h y deberían ser 13`); }
  recorrer();
  a.ev(`A.fastEndNow&&A.fastEndNow()`); a.avanzar(800); a.ev(`(document.querySelector('#modals .btn.pri[data-a="cbm"]')||{click(){}}).click()`); a.avanzar(500);
  const ay = datos().ayunos.slice(-1)[0]; if (!ay) mal('el ayuno de 13 h no se guardó'); else if (Math.abs((ay.e - ay.s) / H - 13) > 0.1) mal(`ayuno guardado de ${((ay.e - ay.s) / H).toFixed(2)} h en vez de 13`);
  // el entreno quedó abierto 13 h: al terminarlo tiene que preguntar la hora real
  if (a.ev('!!S.active')) { a.tocar('wkFinish'); a.avanzar(200); a.tocar('finDo', 'keep'); a.avanzar(800);
    if (!/terminaste|did you finish/i.test(a.ev(`(document.querySelector('#modals')||{}).textContent||''`))) mal('entreno abierto 13 h: no preguntó la hora de fin');
    a.ev(`(document.querySelector('#modals .btn.pri[data-a="cbm"]')||{click(){}}).click()`); a.avanzar(800);
    const s = datos().ses.slice(-1)[0]; if (!s || s.e - s.s > 3 * H) mal(`entreno guardado con ${s ? ((s.e - s.s) / H).toFixed(1) : '?'} h`); }
  else mal('el entreno abierto se perdió en el viaje');
  const ks = J(`S.sessions.map(s=>dayKey(s.end))`); info = `días de los entrenos (hora de Madrid): ${ks.join(', ')}`;
} else if (FASE === '3') {
  a.ev(`A.water(250)`); a.avanzar(300);
  const k = a.ev('dayKey()'), esperado = a.ev(`(()=>{ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); })()`); // fecha local de Nueva York según el reloj del teléfono
  if (k !== esperado) mal(`el día de hoy en la app es ${k} y en Nueva York es ${esperado}`);
  const sd = J('S.sessions.filter(s=>!(s.end>s.start)).length'); if (sd) mal(`${sd} entrenos que terminan antes de empezar`);
  recorrer(); info = `hoy ${k} · agua ${a.ev('Math.round(waterToday())')} ml`;
} else if (FASE === '4') {
  const n0 = J('S.sessions.length'), f0 = J('(nut().fast.history||[]).length');
  recorrer(); a.ev(`A.water(300)`); a.avanzar(300);
  a.ev(`A.fastStart()`); a.avanzar(300); a.ev(`(document.querySelector('#modals .btn.pri[data-a="cbm"]')||{click(){}}).click()`); a.avanzar(300);
  if (J('S.sessions.length') !== n0 || J('(nut().fast.history||[]).length') !== f0) mal('con el reloj atrasado cambiaron los entrenos o los ayunos guardados');
  info = `entrenos ${n0} · ayunos ${f0}`;
} else if (FASE === '5') {
  recorrer(); const d = datos();
  if (d.activo && (+a.ev('Date.now()') - d.activo.start) / H > 24 * 5) mal('ayuno activo de más de 5 días tras corregir el reloj');
  const neg = d.ayunos.filter(x => x.e <= x.s).length + d.ses.filter(x => x.e <= x.s).length; if (neg) mal(`${neg} registros con duración negativa o cero`);
  a.ev(`if (nut().fast.active) A.fastEndNow&&A.fastEndNow()`); a.avanzar(500); a.ev(`MODALS.length=0; renderModals();`);
  info = `racha ${a.ev('typeof streakWeeks==="function"?streakWeeks():"?"')} semanas`;
} else if (FASE === '6') {
  a.ev(`S.sessions.push({id:'bis',routineId:(S.routines[0]||{}).id,routineName:'Bisiesto',start:Date.now()-3600e3,end:Date.now(),items:[],vol:0}); save(true);`);
  const k = a.ev('dayKey()'); if (k !== '2028-02-29') mal(`hoy debería ser 2028-02-29 y la app dice ${k}`);
  recorrer(); info = `semana ${a.ev('weekKey(Date.now())')}`;
} else if (FASE === '7') {
  const ay = a.ev('diaMenos(1)'); if (ay !== '2028-02-29') mal(`ayer debería ser 2028-02-29 y la app dice ${ay}`);
  if (!J(`S.sessions.some(s=>dayKey(s.end)==='2028-02-29')`)) mal('el entreno del 29 de febrero no aparece en su día');
  recorrer(); info = `ayer ${ay}`;
}
a.errores.forEach(e => mal('error: ' + e.slice(0, 200)));
fs.writeFileSync(ALM, a.ev(`JSON.stringify(Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])))`));
console.log(JSON.stringify({ problemas, info }));
process.exit(0);
