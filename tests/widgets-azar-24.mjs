// 2.0 · Ronda 58 (24 dic 2026): widgets y reloj al azar: 100 operaciones mezcladas (agua, deshacer, comida, ayuno, entreno, pasar horas, Premium sí/no, idioma)
// y, después de cada una, los datos que se pasan a los widgets (los mismos de la actividad en vivo y del icono) cuadran con los de la app (agua, calorías, ayuno, racha, hoy toca) y no traen NaN.
// Uso: node tests/widgets-azar-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.AZ58_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, AZ58_HIJO: '1', AZ58_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} comprobaciones en 2 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Widgets al azar (ronda 58)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.AZ58_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; if (mal < 25) console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const H = 3600000;
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 58 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
let sem = 58; const rnd = () => (sem = (sem * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const pick = L => L[Math.floor(rnd() * L.length)];
const flat = (o, p = '', out = []) => { if (o && typeof o === 'object') for (const k in o) flat(o[k], p + '.' + k, out); else out.push([p, o]); return out; };
for (const L of ['es', 'en', 'pt']) {
  ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}'; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; window.__prem=true; nut().fast={plan:'16:8',active:null,history:[],screened:true,blocked:false}; applyLang&&applyLang(); save(true); render()`);
  a.avanzar(800); a.errores.splice(0);
  const comidas = J(`Object.values(ALIM).filter(x=>!isDrink(x)).slice(0,30).map(x=>x.id)`);
  for (let i = 0; i < 100; i++) {
    const op = pick(['w', 'w', 'u', 'c', 'c', 'fi', 'ff', 's', 'h', 'h', 'dia', 'p', 'l']);
    try {
      if (op === 'w') ev(`A.water(${pick([150, 250, 330, 500])})`);
      else if (op === 'u') ev('A.water(-250)');
      else if (op === 'c') ev(`(()=>{ const k=dayKey(), id='${pick(comidas)}', f=alimGet(id); nd().diario[k]=nd().diario[k]||[]; nd().diario[k].push({id:uid(),fid:id,n:(f&&f.n)||'x',m:'almuerzo',gr:${pick([50, 100, 200])},k:${pick([80, 150, 300])},p:5,c:10,g:3,f:1,a:0,na:0,t:Date.now()}); save(true); render(); })()`);
      else if (op === 'fi') ev('A.fastStart()');
      else if (op === 'ff') ev('A.fastEndNow()');
      else if (op === 's') ev(`(()=>{ const t=Date.now(); S.sessions.push({id:uid(),start:t-3600000,end:t-60000,rid:null,name:'Libre',items:[]}); save(true); render(); })()`);
      else if (op === 'h') a.avanzar(Math.round(rnd() * 5 * H));
      else if (op === 'dia') a.avanzar(Math.round((20 + rnd() * 30) * H));
      else if (op === 'p') ev(`window.isPremium=()=>${rnd() < .6}; window.__prem=isPremium(); render()`);
      else ev(`S.settings.lang='${pick(['es', 'en', 'pt'])}'; applyLang&&applyLang(); save(true); render()`);
      a.avanzar(150);
    } catch (e) { ok(`[${L}] paso ${i} ${op} sin excepción`, false, e.message); continue; }
    while (+ev('MODALS.length')) ev('closeModal()');
    let d; try { d = J('pfWidgetData()'); } catch (e) { ok(`[${L}] #${i} ${op}: pfWidgetData no falla`, false, e.message); continue; }
    const k = ev('dayKey()'), prem = ev('isPremium()') === 'true' || ev('isPremium()') === true;
    ok(`[${L}] #${i} ${op}: agua del widget = agua de la app (${d.water.ml})`, d.water.ml === +ev('waterToday()') && d.water.day === k, JSON.stringify(d.water));
    ok(`[${L}] #${i} ${op}: meta de agua = la de la app`, d.water.goal === +ev('waterGoal()'), d.water.goal);
    const act = J('nut().fast.active');
    ok(`[${L}] #${i} ${op}: ayuno del widget coincide (activo ${!!act})`, d.fast.active === !!act && (!act || d.fast.start === act.start), JSON.stringify(d.fast).slice(0, 200));
    ok(`[${L}] #${i} ${op}: «hoy» con el día de hoy y 7 días siguientes seguidos`, d.today.day === k && d.today.luego.length === 7 && d.today.luego.every((x, j, A) => !j || x.day > A[j - 1].day), JSON.stringify(d.today.luego.map(x => x.day)));
    ok(`[${L}] #${i} ${op}: «hecho hoy» = hay entreno hoy`, d.today.done === (+ev('trainedToday().length') > 0), d.today.done);
    ok(`[${L}] #${i} ${op}: racha del widget = racha de la app`, d.streak.weeks === +ev('streakWeeks()'), JSON.stringify(d.streak));
    if (prem && !d.kcal.locked && !d.kcal.hab) { const T = J(`dayTotals('${k}')`); ok(`[${L}] #${i} ${op}: calorías del widget = diario (${d.kcal.k})`, d.kcal.k === Math.round(T.k), JSON.stringify([d.kcal.k, T.k])); }
    if (!prem) ok(`[${L}] #${i} ${op}: sin Premium, calorías y chequeo bloqueados`, d.kcal.locked === true && d.checkin.locked === true, JSON.stringify([d.kcal, d.checkin]));
    const f = flat(d);
    ok(`[${L}] #${i} ${op}: sin NaN ni «undefined»`, !f.some(([p, v]) => typeof v === 'string' && RAROS.test(v)) && !f.some(([p, v]) => typeof v === 'number' && !isFinite(v)), JSON.stringify(f.filter(([p, v]) => (typeof v === 'string' && RAROS.test(v)) || (typeof v === 'number' && !isFinite(v))).slice(0, 3)));
  }
  ok(`[${L}] sin errores de consola`, a.errores.filter(e => !/Not implemented: navigation/.test(JSON.stringify(e))).length === 0, JSON.stringify(a.errores.slice(0, 2)));
}
console.log(`\nPRUEBAS ${n} MAL ${mal}`);
process.exit(mal ? 1 : 0);
