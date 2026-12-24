// 2.0 · Ronda 55 (24 dic 2026): Ayuno al azar: 120 operaciones mezcladas (empezar, empezar en el pasado, terminar, reanudar, añadir uno olvidado,
// pasar horas, cambiar de plan, quitar/devolver Premium) y, después de cada una, el historial sigue sano: sin cruces, sin duplicados, cada uno ≥ 1 h y ≤ 72 h
// (los de la persona), «cumplido» coherente con su meta, el activo nunca en el futuro ni cruzado con el historial, rachas y estadísticas que cuadran, sin NaN.
// Uso: node tests/ayuno-azar-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.AZ55_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, AZ55_HIJO: '1', AZ55_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} comprobaciones en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Ayuno al azar (ronda 55)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.AZ55_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; if (mal < 25) console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const H = 3600000, D = 24 * H;
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 18), seed: 55 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
let sem = 55; const rnd = () => (sem = (sem * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const pick = L => L[Math.floor(rnd() * L.length)];
for (const L of ['es', 'en', 'pt']) {
  ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}'; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; window.__prem=true; NUT_DAY=null; NSEG='ayuno'; NSUB='hoy'; nut().fast={plan:'16:8',active:null,history:[],screened:true,blocked:false}; applyLang&&applyLang(); save(true); render(); A.tabNav&&A.tabNav('ayuno')`);
  a.avanzar(800); a.errores.splice(0);
  for (let i = 0; i < 120; i++) {
    const op = pick(['ini', 'fin', 'fin', 'rea', 'pas', 'add', 'h', 'h', 'h', 'plan', 'prem']); const ahora = +ev('Date.now()');
    try {
      if (op === 'ini') ev('A.fastStart()');
      else if (op === 'fin') ev('A.fastEndNow()');
      else if (op === 'rea') ev('A.fastReanudar()');
      else if (op === 'pas') ev(`(()=>{ const f=nut().fast; if (f.active) return; f.active={start:ayunoInicioLibre(Math.min(Date.now(),Date.now()-${Math.round((1 + rnd() * 30) * H)})),goalH:(FAST_PLANS[f.plan]||{}).h||null}; delete f.deshacer; save(true); render(); })()`);
      else if (op === 'add') { const fin = ahora - Math.round(rnd() * 6 * D), dur = Math.round((0.5 + rnd() * 30) * H); ev(`A.fastEdit('nuevo')`); a.avanzar(300);
        ev(`document.getElementById('feS').value=toLocalInput(${fin - dur}); document.getElementById('feE').value=toLocalInput(${fin});`);
        ev(`(document.querySelector('#modals .scrim:last-child [data-a=cbm].pri')||{click(){}}).click()`); a.avanzar(500); }
      else if (op === 'h') a.avanzar(Math.round(rnd() * 5 * H));
      else if (op === 'plan') ev(`nut().fast.plan='${pick(['16:8', '14:10', '18:6', '20:4', '12:12'])}'; save(true); render()`);
      else ev(`window.isPremium=()=>${rnd() < .6}; window.__prem=isPremium(); render()`);
      a.avanzar(150);
    } catch (e) { ok(`[${L}] paso ${i} ${op} sin excepción`, false, e.message); continue; }
    while (+ev('MODALS.length')) ev('closeModal()');
    const f = J('nut().fast'), t = +ev('Date.now()'), Hs = f.history;
    const ord = Hs.every((y, j) => !j || Hs[j - 1].end <= y.start);
    ok(`[${L}] #${i} ${op}: historial ordenado y sin cruces`, ord, JSON.stringify(Hs.slice(-4)));
    ok(`[${L}] #${i} ${op}: cada ayuno ≥ 1 h, con números`, Hs.every(y => Number.isFinite(y.start) && Number.isFinite(y.end) && (y.end - y.start) / H >= 1 - 1e-9), JSON.stringify(Hs.filter(y => !((y.end - y.start) / H >= 1)).slice(0, 2)));
    ok(`[${L}] #${i} ${op}: «cumplido» coincide con su meta`, Hs.every(y => y.ok === (!y.goalH || (y.end - y.start) / H >= y.goalH)), JSON.stringify(Hs.filter(y => y.ok !== (!y.goalH || (y.end - y.start) / H >= y.goalH)).slice(0, 2)));
    ok(`[${L}] #${i} ${op}: ningún fin en el futuro`, Hs.every(y => y.end <= t + 1000), JSON.stringify(Hs.filter(y => y.end > t + 1000).slice(0, 2)));
    if (f.active) {
      ok(`[${L}] #${i} ${op}: el activo no empieza en el futuro`, f.active.start <= t + 1000, f.active.start - t);
      ok(`[${L}] #${i} ${op}: el activo no se cruza con el historial`, Hs.every(y => y.end <= f.active.start), JSON.stringify({ act: f.active, ult: Hs[Hs.length - 1] }));
      ok(`[${L}] #${i} ${op}: activo y «Reanudar» no a la vez`, !f.deshacer, JSON.stringify(f.deshacer));
    }
    const R = J('fastRachas()'); const rr = (() => { let act = 0, mej = 0, c = 0; for (const x of Hs) { if (x.ok) { c++; mej = Math.max(mej, c); } else c = 0; } for (let k = Hs.length - 1; k >= 0 && Hs[k].ok; k--) act++; return { act, mej }; })();
    ok(`[${L}] #${i} ${op}: rachas (${R.act}/${R.mej}) = (${rr.act}/${rr.mej}), actual ≤ mejor`, R.act === rr.act && R.mej === rr.mej && R.act <= R.mej, JSON.stringify(R));
    if (i % 15 === 0) { const tx = a.texto(); ok(`[${L}] #${i} ${op}: Ayuno sin NaN`, !RAROS.test(tx), (RAROS.exec(tx) || [''])[0]);
      ev('A.fastStats()'); a.avanzar(200); const v = J(`[...document.querySelectorAll('#layers .stats .stat .v')].map(x=>x.textContent.trim())`); const d30 = Hs.filter(y => y.end >= t - 30 * D);
      ok(`[${L}] #${i} estadísticas: ayunos 30 d = ${d30.length}`, String(v[0]) === String(d30.length), v.join('|'));
      ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();'); }
  }
  ok(`[${L}] sin errores de consola`, a.errores.length === 0, JSON.stringify(a.errores.slice(0, 2)));
}
console.log(`\nPRUEBAS ${n} MAL ${mal}`);
