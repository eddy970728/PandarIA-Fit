// 1.15.1: prueba traída de la rama 2.0 (tests/ayuno-23.mjs) para comprobar el mismo arreglo en la 1.15.1; A.tabNav es de la 2.0 y aquí se usa A.tab o A.irAgua
// 2.0 · Ronda 23 (21 dic 2026): recordatorio diario y widget con ayuno vetado o plan 5:2, horario fijo y «Ayer» con cambio de hora,
// ayunos de menos de 1 h añadidos a mano y «Deshacer» al borrar un ayuno. Corre en hora de Madrid. Uso: node tests/ayuno-23.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.AY23_HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, TZ: 'Europe/Madrid', AY23_HIJO: '1', AY23_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    if (r.status !== 0) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Ayuno (ronda 23)');
  process.exit(mal ? 1 : 0);
}

const { abrirApp } = await import('./sim/app.mjs');
const NOMBRE = process.env.AY23_NOMBRE, NATIVO = !!process.env.NATIVO;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const pend = new Map();
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 45, antes: w => {
  if (!w.Capacitor) return;
  const P0 = w.Capacitor.Plugins;
  const LN = new Proxy({}, { get: (t, k) => k === 'then' ? undefined : k === 'schedule' ? async o => { (o.notifications || []).forEach(x => pend.set(x.id, x)); return {}; } : k === 'cancel' ? async o => { (o.notifications || []).forEach(x => pend.delete(x.id)); return {}; }
    : k === 'checkPermissions' || k === 'requestPermissions' ? async () => ({ display: 'granted' }) : k === 'getPending' ? async () => ({ notifications: [...pend.values()].map(x => ({ id: x.id })) }) : k === 'addListener' ? async () => ({ remove() {} }) : async () => ({}) });
  w.Capacitor.Plugins = new Proxy({}, { get: (t, k) => k === 'LocalNotifications' ? LN : P0[k] });
} });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const H = 3600000;
const tick = async () => { for (let k = 0; k < 8; k++) await new Promise(r => setImmediate(r)); };
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const base = (extra = '') => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='es';
  S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; NUT_DAY=null; NSEG='ayuno'; NSUB='hoy';
  nut().fast={plan:'16:8',active:null,history:[],screened:true,blocked:false,days52:[1,4]}; ${extra} save(true); render();`);
const F = () => J('nut().fast');
const avisos = async () => { a.avanzar(3000); await tick(); pend.clear(); ev('scheduleNotifs()'); a.avanzar(3000); await tick(); a.avanzar(1500); await tick(); return [...pend.values()].filter(x => x.id >= 3000 && x.id < 4000); };

// ---------- 1. Recordatorio diario y widget ----------
if (NATIVO) {
  const conDiario = `S.settings.notif=Object.assign(S.settings.notif||{},{fastDaily:true,fastDailyTime:'20:00'});`;
  base(conDiario); ev(`(async()=>{ await window.pfNotif.ask(); })()`); a.avanzar(2000); await tick();
  let L = await avisos();
  ok('con un plan normal sale el recordatorio diario', L.some(x => x.id >= 3030), JSON.stringify(L.map(x => x.id)));
  for (const [nombre, cond] of [['menor de 18', 'S.profile.age=16;'], ['IMC bajo', 'S.profile.weight=45; S.profile.height=170;'], ['plan 5:2', "nut().fast.plan='5:2';"]]) {
    base(conDiario + cond); L = await avisos();
    ok(`${nombre}: no llega «Hora de empezar tu ayuno»`, !L.some(x => /empezar tu ayuno/i.test(x.title)), L.map(x => x.title).join(' | '));
  }
  for (const [nombre, cond] of [['menor de 18', 'S.profile.age=16;'], ['IMC bajo', 'S.profile.weight=45; S.profile.height=170;']]) {
    base(cond); ok(`${nombre}: el widget no ofrece «Empezar»`, ev('window.pfWidgetData().fast.canStart') === false, ev('window.pfWidgetData().fast.canStart'));
  }
  base(); ok('perfil normal: el widget sí ofrece «Empezar»', ev('window.pfWidgetData().fast.canStart') === true);
}

// ---------- 2. Horario fijo y «Ayer» el día del cambio de hora (25 oct 2026 y 28 mar 2027) ----------
const hm = ts => ev(`(()=>{ const d=new Date(${ts}); return d.getDate()+' '+d.getHours()+':'+String(d.getMinutes()).padStart(2,'0'); })()`);
for (const [ahora, esperado] of [[Date.UTC(2027, 2, 28, 8), '27 20:00'], [Date.UTC(2027, 9, 31, 8), '30 20:00']]) {
  base(); a.avanzar(ahora - ev('Date.now()')); limpiar();
  const r = ev(`fastUltHora('20:00')`);
  ok(`horario 20:00 la mañana del cambio de hora = ayer a las 20:00`, hm(r) === esperado, `${hm(r)} ≠ ${esperado}`);
}
// 31 oct 2027 (día de 25 h) a las 23:30: «Ayer 20:00» es el 30, no el mismo 31
base(); a.avanzar(Date.UTC(2027, 9, 31, 22, 30) - ev('Date.now()')); limpiar();
ev('A.fastStartPast()'); a.avanzar(200);
const ayer = ev(`(()=>{ const b=[...document.querySelectorAll('#modals [data-a=ftQuick]')].find(x=>/Ayer 20/.test(x.textContent)); return b?+b.dataset.v:0; })()`);
ok('«Ayer 20:00» a las 23:30 del día de 25 h es ayer', !ayer || hm(ayer) === '30 20:00', ayer && hm(ayer)); limpiar();

// ---------- 3. Añadir a mano ----------
base(); a.avanzar(200); limpiar();
const t0 = ev('Date.now()');
const edit = (s, e, i = 'nuevo') => { ev(`A.fastEdit(${JSON.stringify(i)})`); a.avanzar(100);
  ev(`document.getElementById('feS').value=toLocalInput(${s}); document.getElementById('feE').value=toLocalInput(${e});`);
  a.tocar('cbm', ev(`document.querySelector('#modals [data-a=cbm]').dataset.v`)); a.avanzar(300); limpiar(); };
edit(t0 - 5 * H, t0 - 5 * H + 5 * 60000);
ok('un ayuno de 5 minutos no se puede añadir a mano (menos de 1 h no se guarda)', F().history.length === 0, JSON.stringify(F().history));
edit(t0 - 30 * H, t0 - 14 * H);
ok('uno de 16 h sí se añade', F().history.length === 1);

// ---------- 4. Borrar y «Deshacer» ----------
ev('A.fastEdit(0)'); a.avanzar(100);
a.tocar('cbm', ev(`document.querySelectorAll('#modals [data-a=cbm]')[1].dataset.v`)); a.avanzar(300); await tick(); a.avanzar(200);
if (ev('!!document.querySelector("#modals .modal [data-a=cbm]")')) { ev('document.querySelector("#modals .modal [data-a=cbm]").click()'); a.avanzar(300); }
ok('borrado', F().history.length === 0, F().history.length);
ev(`fastHistAdd({start:Date.now()-8*${H},end:Date.now()-2*${H},goalH:null})`);
ev(`document.querySelector('.toast.undo button')?.click()`); a.avanzar(300); await tick(); a.avanzar(300);
ok('«Deshacer» devuelve el borrado y no quita el que se guardó después', F().history.length === 2, JSON.stringify(F().history));

console.log(`PRUEBAS ${n} MAL ${mal}`);
await a.cerrar();
process.exit(mal ? 1 : 0);
