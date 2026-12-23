// 2.0 · Ronda 41 (23 dic 2026): ajustes de avisos (S.settings.notif) desordenados (copia dañada o editada a mano): la programación no se cuelga,
// no lanza errores, no repite ids, no avisa dentro de las horas de silencio (agua) y no lleva NaN. es/en/pt × Android / iPhone. Uso: node tests/avisos-datos-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.AD24_HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, AD24_HIJO: '1', AD24_NOMBRE: nombre }, encoding: 'utf8', timeout: 300000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-2000));
    if (r.status !== 0) { mal++; if (r.error) console.log(`MAL [${nombre}] se colgó o tardó más de 5 min`); }
  }
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Avisos con ajustes desordenados (ronda 41)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.AD24_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const pend = new Map();
const T = Date.UTC(2026, 11, 22, 15);
const a = await abrirApp({ t0: T, seed: 41, antes: w => {
  const P0 = w.Capacitor.Plugins;
  const LN = new Proxy({}, { get: (t, k) => k === 'then' ? undefined : k === 'schedule' ? async o => { (o.notifications || []).forEach(x => pend.set(x.id, x)); return {}; } : k === 'cancel' ? async o => { (o.notifications || []).forEach(x => pend.delete(x.id)); return {}; }
    : k === 'checkPermissions' || k === 'requestPermissions' ? async () => ({ display: 'granted' }) : k === 'getPending' ? async () => ({ notifications: [...pend.values()].map(x => ({ id: x.id })) }) : k === 'addListener' ? async () => ({ remove() {} }) : async () => ({}) });
  w.Capacitor.Plugins = new Proxy({}, { get: (t, k) => k === 'LocalNotifications' ? LN : P0[k] });
} });
const ev = c => a.ev(c);
const tick = async () => { for (let k = 0; k < 8; k++) await new Promise(r => setImmediate(r)); };
const hay = async () => { a.avanzar(3000); await tick(); a.avanzar(1500); await tick(); const r = [...pend.values()]; pend.clear(); return r; };
const CASOS = [
  ['frecuencia de agua 0', { waterEvery: 0 }], ['frecuencia de agua negativa', { waterEvery: -45 }], ['frecuencia de agua vacía', { waterEvery: null }],
  ['frecuencia de agua en texto', { waterEvery: '90' }], ['frecuencia de agua absurda', { waterEvery: 1e9 }], ['frecuencia de agua NaN', { waterEvery: NaN }],
  ['frecuencia de agua minúscula', { waterEvery: 1 }],
  ['horario de agua con texto', { waterFrom: 'xx', waterTo: null }], ['horario de agua igual', { waterFrom: '09:00', waterTo: '09:00' }], ['horario de agua cruza medianoche', { waterFrom: '20:00', waterTo: '02:00' }],
  ['días de agua nulos', { waterDays: null }], ['días de agua en texto', { waterDays: '1,2' }], ['días de agua vacíos', { waterDays: [] }],
  ['silencio con texto', { quietFrom: 'noche', quietTo: undefined }], ['silencio de 22 a 22', { quietFrom: '22:00', quietTo: '22:00' }],
  ['fases del ayuno nulas', { fastPhases: null }], ['fases del ayuno en texto', { fastPhases: 'todas' }],
  ['antelación de entreno en texto', { trainLead: 'mucha' }], ['antelación del ayuno en 0', { fastWinLead: 0 }], ['antelación del ayuno negativa', { fastWinLead: -30 }],
  ['día de racha fuera de rango', { streakDay: 9, reportDay: -3 }], ['hora de informe rota', { reportTime: '25:99', streakTime: 'tarde', pandariaTime: '' }],
  ['notif entero nulo', null], ['notif lista', []], ['notif número', 5],
];
for (const L of ['es', 'en', 'pt']) {
  for (const [nom, cfg] of CASOS) {
    ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}';
      S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true;
      const f=nut().fast; f.screened=true; f.blocked=false; f.plan='16:8'; f.active={start:Date.now()-1*3600000,goalH:16};
      S.settings.notif=${cfg === null ? 'null' : JSON.stringify(cfg, (k, v) => typeof v === 'number' && !Number.isFinite(v) ? '__NaN__' : v === undefined ? '__U__' : v).replace(/"__NaN__"/g, 'NaN').replace(/"__U__"/g, 'undefined')};
      save(true);`);
    const e0 = a.errores.length;
    let lista; try { lista = await hay(); } catch (e) { lista = null; ok(`[${L}] ${nom}: la programación no lanza`, false, e); continue; }
    ev('scheduleNotifs()'); lista = await hay();
    ok(`[${L}] ${nom}: sin errores de la app`, a.errores.length === e0, a.errores.slice(e0).join(' | '));
    const mala = lista.filter(x => RAROS.test(x.title + ' ' + x.body) || !x.title || !x.body || !(x.schedule.at instanceof Date ? x.schedule.at.getTime() : +new Date(x.schedule.at)));
    ok(`[${L}] ${nom}: ningún aviso con NaN, vacío o sin hora`, !mala.length, JSON.stringify(mala.slice(0, 1)));
    const ids = lista.map(x => x.id), dup = ids.filter((x, i) => ids.indexOf(x) !== i);
    ok(`[${L}] ${nom}: sin ids repetidos`, !dup.length, dup.join(','));
    ok(`[${L}] ${nom}: todos en el futuro`, lista.every(x => +new Date(x.schedule.at) > T), '');
    ok(`[${L}] ${nom}: a lo sumo 60 avisos`, lista.length <= (process.env.PLAT === 'ios' ? 60 : 200), lista.length);
    // agua: nada dentro de las horas de silencio (22:00–08:00 por defecto) salvo si el silencio está roto/apagado
    if (cfg && !cfg.quietFrom && !cfg.waterFrom) {
      const nocturno = lista.filter(x => x.id >= 4000 && x.id < 4100 && (() => { const h = new Date(x.schedule.at); const v = h.getHours() * 60 + h.getMinutes(); return v >= 1320 || v < 480; })());
      ok(`[${L}] ${nom}: el agua no avisa en las horas de silencio`, !nocturno.length, nocturno.slice(0, 2).map(x => new Date(x.schedule.at).toString()).join(';'));
    }
  }
}
console.log(`PRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
