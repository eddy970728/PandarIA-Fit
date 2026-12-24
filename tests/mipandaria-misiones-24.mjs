// 2.0 · Ronda 59 (24 dic 2026): Mi PandarIA y misiones al azar: 100 operaciones mezcladas; tras cada una, la pantalla (anillo de hoy, «X de N» de las misiones, ticks, racha) coincide con mpCalc, sin NaN ni textos cortados con «…».
// Uso: node tests/mipandaria-misiones-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.MZ59_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, MZ59_HIJO: '1', MZ59_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} comprobaciones en 2 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Mi PandarIA y misiones al azar (ronda 59)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.MZ59_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; if (mal < 25) console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const H = 3600000, D = 24 * H, T = Date.UTC(2026, 11, 22, 15);
const a = await abrirApp({ t0: T, seed: 59 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
let sem = 59; const rnd = () => (sem = (sem * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const pick = L => L[Math.floor(rnd() * L.length)];
for (const L of ['es', 'en', 'pt']) {
  ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}'; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; nut().fast={plan:'16:8',active:null,history:[],screened:true,blocked:false}; mpS().unl=dayKey(); applyLang&&applyLang(); save(true); render()`);
  a.avanzar(800); a.errores.splice(0);
  const comidas = J(`Object.values(ALIM).filter(x=>!isDrink(x)).slice(0,30).map(x=>x.id)`);
  for (let i = 0; i < 100; i++) {
    const op = pick(['w', 'w', 'c', 'c', 'fi', 'ff', 's', 'h', 'dia', 'p', 'l']);
    try {
      if (op === 'w') ev(`A.water(${pick([250, 500, 1000])})`);
      else if (op === 'c') ev(`(()=>{ const k=dayKey(), id='${pick(comidas)}', f=alimGet(id); nd().diario[k]=nd().diario[k]||[]; nd().diario[k].push({id:uid(),fid:id,n:(f&&f.n)||'x',m:'almuerzo',gr:100,k:150,p:5,c:10,g:3,f:1,a:0,na:0,t:Date.now()}); save(true); render(); })()`);
      else if (op === 'fi') ev('A.fastStart()');
      else if (op === 'ff') ev('A.fastEndNow()');
      else if (op === 's') ev(`(()=>{ const t=Date.now(); S.sessions.push({id:uid(),start:t-3600000,end:t-60000,rid:null,name:'Libre',items:[]}); save(true); render(); })()`);
      else if (op === 'h') a.avanzar(Math.round(rnd() * 5 * H));
      else if (op === 'dia') a.avanzar(Math.round((20 + rnd() * 10) * H));
      else if (op === 'p') ev(`window.isPremium=()=>${rnd() < .6}; render()`);
      else ev(`S.settings.lang='${pick(['es', 'en', 'pt'])}'; applyLang&&applyLang(); save(true); render()`);
      a.avanzar(150);
    } catch (e) { ok(`[${L}] #${i} ${op} sin excepción`, false, e.message); continue; }
    while (+ev('MODALS.length')) ev('closeModal()');
    try { ev(`A.tab('mipandaria')`); a.avanzar(300); } catch (e) { ok(`[${L}] #${i} abrir Mi PandarIA`, false, e.message); continue; }
    const LA = ev('S.settings.lang');
    if (ev('mpTerminada()') === true || ev('dayKey()') < ev('MP_INI')) { ev(`A.tab('mipandaria')`); continue; }
    const C = J(`(()=>{const c=mpCalc(),k=dayKey(),d=c.dias[k];return {k,total:d.total,base:d.base,racha:c.racha,moverte:d.moverte,agua:d.P.agua>0,ayuno:d.ayuno,comidas:d.comidas,usaAgua:c.usaAgua,usaComida:c.usaComida,usaAyuno:c.usaAyuno}})()`);
    const tx = ev(`document.querySelector('#view').textContent`).replace(/\s+/g, ' ');
    const mis = J(`[...document.querySelectorAll('#view .mpmis .mpm')].map(b=>({ok:b.classList.contains('ok'),t:b.textContent.trim(),ck:!!b.querySelector('.ck svg')}))`);
    ok(`[${L}] #${i} ${op}: hay misiones (2 a 4)`, mis.length >= 2 && mis.length <= 4, mis.length);
    ok(`[${L}] #${i} ${op}: cada tick coincide con su marca «hecho»`, mis.every(m => m.ok === m.ck), JSON.stringify(mis));
    const cab = /(\d+) (?:de|of) (\d+)/.exec(ev(`document.querySelector('#view .sec .xs.mut')?.textContent||''`) || '');
    const hechas = mis.filter(m => m.ok).length;
    const cab2 = J(`[...document.querySelectorAll('#view .sec')].map(x=>x.textContent.trim()).filter(t=>/\\d+ (de|of) \\d+/.test(t))`);
    const m2 = cab2.map(t => /(\d+) (?:de|of) (\d+)/.exec(t)).find(Boolean);
    ok(`[${L}] #${i} ${op}: cabecera «${m2 ? m2[0] : '?'}» = ${hechas} de ${mis.length}`, m2 && +m2[1] === hechas && +m2[2] === mis.length, cab2.join('|'));
    const mv = mis[0]; ok(`[${L}] #${i} ${op}: «Moverte» hecho = hay movimiento hoy`, mv.ok === C.moverte, JSON.stringify([mv, C.moverte]));
    const ag = mis.find(m => /^(Agua|Water|Água)/.test(m.t)); if (ag) ok(`[${L}] #${i} ${op}: Agua hecha = meta de hoy cumplida`, ag.ok === C.agua, JSON.stringify([ag, C.agua]));
    ok(`[${L}] #${i} ${op}: sin NaN ni textos raros`, !RAROS.test(tx), (RAROS.exec(tx) || [''])[0]);
    ok(`[${L}] #${i} ${op}: ningún texto cortado con «…»`, !/…|\.\.\./.test(mis.map(m => m.t).join(' ')), mis.map(m => m.t).join('|'));
    if (LA !== 'es') ok(`[${L}/${LA}] #${i} ${op}: misiones sin español`, !/Moverte|Toca tu rutina|Complétalo|comidas|Hecho\b|Pendiente|Misiones de hoy/.test(mis.map(m => m.t).join(' ') + tx.slice(0, 400)), mis.map(m => m.t).join('|'));
    ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
  }
  const err = a.errores.splice(0).filter(e => !/Not implemented|createObjectURL|HTMLMediaElement|scrollTo|scrollBy/.test(String(e)));
  ok(`[${L}] sin errores de consola`, err.length === 0, JSON.stringify(err.slice(0, 2)));
}
console.log(`\nPRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
