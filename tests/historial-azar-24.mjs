// 2.0 · Ronda 56 (24 dic 2026): Historial al azar: 80 operaciones (añadir entreno, borrar y deshacer, medida nueva y borrada) y, tras cada una, Resumen y Récords
// coinciden con un cálculo aparte (entrenos, semanas seguidas, mejor peso por ejercicio), sin NaN ni errores.
// Uso: node tests/historial-azar-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.HZ56_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, HZ56_HIJO: '1', HZ56_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} comprobaciones en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Historial al azar (ronda 56)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.HZ56_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; if (mal < 25) console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const H = 3600000, D = 24 * H, M = 60000, T = Date.UTC(2026, 11, 22, 15);
const a = await abrirApp({ t0: T, seed: 56 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
let sem = 56; const rnd = () => (sem = (sem * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const pick = L => L[Math.floor(rnd() * L.length)];
const EX = ['press_banca', 'sentadilla', 'peso_muerto', 'press_militar'];
const nuevo = (id) => { const t = T - Math.round((1 + rnd() * 300) * D) - 5 * H; const ns = 1 + Math.floor(rnd() * 4); const kg = Math.round((20 + rnd() * 100) * 2) / 2;
  return { id, routineId: 'r1', routineName: 'R' + Math.floor(rnd() * 3), start: t, end: t + 50 * M, items: [{ exId: pick(EX), sets: Array.from({ length: ns }, () => ({ t: 'n', kg: kg + Math.floor(rnd() * 3) * 2.5, reps: 3 + Math.floor(rnd() * 10), done: true })) }] }; };
const kgs = s => s.replace(/\s+/g, ' ');
for (const L of ['es', 'en', 'pt']) {
  const ini = Array.from({ length: 10 }, (_, i) => nuevo('i' + i));
  ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}'; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; S.sessions=${JSON.stringify(ini)}; S.sessions.sort((x,y)=>x.start-y.start); S.measures=[]; HM=null; HIST_MESES=3; save(true); applyLang(); A.tab('historial')`);
  a.avanzar(500); a.errores.splice(0);
  let idn = 100;
  for (let i = 0; i < 80; i++) {
    const op = pick(['add', 'add', 'del', 'undo', 'med', 'delm']); const cur = J('S.sessions.map(s=>s.id)');
    try {
      if (op === 'add') { const s = nuevo('n' + (idn++)); ev(`S.sessions.push(${JSON.stringify(s)}); S.sessions.sort((x,y)=>x.start-y.start); save(true)`); }
      else if (op === 'del' && cur.length) { ev(`A.delSession('${pick(cur)}')`); a.avanzar(200); }
      else if (op === 'undo') { ev(`document.querySelector('.toast.undo button')?.click()`); a.avanzar(300); }
      else if (op === 'med') ev(`S.measures.push({id:'m${idn++}',date:${T - Math.round(rnd() * 200) * D},peso:${(60 + rnd() * 30).toFixed(1)}}); S.measures.sort((x,y)=>x.date-y.date); save(true)`);
      else if (op === 'delm') { const ms = J('S.measures.map(m=>m.id)'); if (ms.length) { ev(`A.delMeasure('${pick(ms)}')`); a.avanzar(200); } }
      a.avanzar(100);
    } catch (e) { ok(`[${L}] #${i} ${op} sin excepción`, false, e.message); continue; }
    while (+ev('MODALS.length')) ev('closeModal()');
    const ses = J('S.sessions'), ids = ses.map(s => s.id);
    ok(`[${L}] #${i} ${op}: sin ids repetidos`, new Set(ids).size === ids.length, ids.join());
    ok(`[${L}] #${i} ${op}: ordenados por fecha`, ses.every((s, j) => !j || ses[j - 1].start <= s.start), '');
    if (i % 4 === 0) {
      ev(`HSEG='resumen'; A.tab('historial')`); a.avanzar(300);
      const v = J(`[...document.querySelectorAll('#view .stats .stat .v')].map(x=>x.textContent.trim())`);
      ok(`[${L}] #${i} Resumen: Entrenos = ${ses.length}`, +String(v[0]).replace(/\D/g, '') === ses.length, v.join('|'));
      const wk = new Set(ses.map(s => ev(`weekKey(${s.start})`))); let k = ev(`weekKey(Date.now())`), c = 0; if (!wk.has(k)) k = ev(`weekShift('${k}',-1)`) ;
      let kk = ev(`weekKey(Date.now())`); if (!wk.has(kk)) kk = ev(`weekShift(${JSON.stringify(kk)},-1)`);
      while (wk.has(kk)) { c++; kk = ev(`weekShift(${JSON.stringify(kk)},-1)`); }
      ok(`[${L}] #${i} Resumen: semanas seguidas = ${c}`, +String(v[1]).replace(/\D/g, '') === c, v.join('|'));
      const mes = ses.filter(s => ev(`new Date(${s.start}).getMonth()===new Date().getMonth() && new Date(${s.start}).getFullYear()===new Date().getFullYear()`)).length;
      ok(`[${L}] #${i} Resumen: este mes = ${mes}`, +String(v[2]).replace(/\D/g, '') === mes, v.join('|'));
      ev(`HSEG='records'; A.tab('historial')`); a.avanzar(300);
      const tx = kgs(a.texto ? a.texto() : ev(`document.querySelector('#view').textContent`));
      const mejor = {}; ses.forEach(s => s.items.forEach(it => it.sets.forEach(x => { const m = mejor[it.exId]; if (!m || x.kg > m.kg || (x.kg === m.kg && x.reps > m.reps)) mejor[it.exId] = { kg: x.kg, reps: x.reps }; })));
      const celdas = J(`[...document.querySelectorAll('#view [data-a=openEx] > .b')].map(x=>x.textContent.trim())`); const filas = celdas.map(c => /(\d+(?:[.,]\d+)?)\s*(?:kg)?\s*×\s*(\d+)/.exec(c)).map(m => m ? [+m[1].replace(',', '.'), +m[2]] : [NaN, NaN]);
      const esp = Object.values(mejor).map(m => [m.kg, m.reps]).sort().join(';'), got = filas.sort().join(';');
      ok(`[${L}] #${i} Récords: un mejor peso por ejercicio, igual al cálculo`, esp === got, esp + ' <> ' + got);
      ok(`[${L}] #${i} Récords: sin NaN`, !RAROS.test(tx), (RAROS.exec(tx) || [''])[0]);
      ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
    }
  }
  const err = a.errores.splice(0).filter(e => !/Not implemented|createObjectURL|HTMLMediaElement|scrollTo|scrollBy/.test(String(e)));
  ok(`[${L}] sin errores de consola`, err.length === 0, JSON.stringify(err.slice(0, 2)));
}
console.log(`\nPRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
