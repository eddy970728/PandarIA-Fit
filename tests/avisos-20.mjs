// 2.0 · Ronda 8 (20 dic 2026): avisos programados (entreno, agua, ayuno, racha, informe) en es/en/pt. PLAT=ios|android NATIVO=1
const { abrirApp, RAROS } = await import('./sim/app.mjs');
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL ${t}${x ? ' · ' + String(x).slice(0, 400) : ''}`); } };
const prog = [], pend = new Map();
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 47, antes: w => {
  const P0 = w.Capacitor.Plugins;
  const LN = new Proxy({}, { get: (t, k) => k === 'then' ? undefined : k === 'schedule' ? async o => { (o.notifications || []).forEach(x => pend.set(x.id, x)); return {}; } : k === 'cancel' ? async o => { (o.notifications || []).forEach(x => pend.delete(x.id)); return {}; }
    : k === 'checkPermissions' || k === 'requestPermissions' ? async () => ({ display: 'granted' }) : k === 'getPending' ? async () => ({ notifications: [...pend.values()].map(x => ({ id: x.id })) }) : k === 'addListener' ? async () => ({ remove() {} }) : async () => ({}) });
  w.Capacitor.Plugins = new Proxy({}, { get: (t, k) => k === 'LocalNotifications' ? LN : P0[k] });
} });
const ev = c => a.ev(c);
const tick = async () => { for (let k = 0; k < 8; k++) await new Promise(r => setImmediate(r)); };
const hay = async () => { a.avanzar(3000); await tick(); a.avanzar(1500); await tick(); const r = [...pend.values()]; pend.clear(); return r; };
for (const lang of ['es', 'en', 'pt']) {
  await hay();
  ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${lang}';
    S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true;
    const n=nut(); n.fast.screened=true; n.fast.blocked=false; n.fast.plan='16:8'; n.fast.active={start:Date.now()-1*3600000,goalH:16}; save(true);`);
  ev(`(async()=>{ if (window.pfNotif) await window.pfNotif.ask(); })()`); a.avanzar(2000); await tick();
  ev(`scheduleNotifs()`); const L = await hay(); if (process.env.VER) console.log(lang, L.length, ev('LANG()'), ev('window.pfNotif&&window.pfNotif.ok()'), L.slice(0,3).map(x=>x.title));
  ok(`[${lang}] se programan avisos`, L.length > 5, L.length);
  const mala = L.filter(x => RAROS.test(x.title + ' ' + x.body) || !x.title || !x.body);
  ok(`[${lang}] ningún aviso con NaN/undefined ni vacío`, !mala.length, JSON.stringify(mala.slice(0, 2)));
  const ids = L.map(x => x.id), dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  ok(`[${lang}] sin ids repetidos`, !dup.length, dup.join(','));
  ok(`[${lang}] todos en el futuro`, L.every(x => +new Date(x.schedule.at) > a.ahora?.() || +new Date(x.schedule.at) > Date.UTC(2026, 11, 22, 15)), '');
  const tt = L.map(x => x.title + ' | ' + x.body).join('\n');
  if (lang !== 'es') ok(`[${lang}] sin español evidente`, !/ayuno|Agua|entreno|Tu racha|semana|Toca para/.test(tt.replace(/Agua/g, lang === 'pt' ? '' : 'Agua')) || lang === 'pt' && !/ayuno|Toca para|entreno|Llevas/.test(tt), (tt.match(/.*(ayuno|Toca para|entreno|Llevas|Vas por).*/) || [''])[0]);
  if (lang === 'es') ok('[es] sin inglés evidente', !/Time to|Tap to|You already|goal/.test(tt), (tt.match(/.*(Time to|Tap to|You already).*/) || [''])[0]);
  const fase = L.filter(x => /\d+ h · /.test(x.title));
  ok(`[${lang}] avisos de fase del ayuno con nombre`, fase.length >= 3 && fase.every(x => x.body.length > 10), fase.map(x => x.title).join(';'));
  // fases: no hay un aviso con la hora ya pasada y el de 4 h (1 h de ayuno) sale a las 4 h
  const f4 = fase.find(x => /^4 h/.test(x.title)); const ini = Date.UTC(2026, 11, 22, 14);
  ok(`[${lang}] la fase de 4 h llega a las 4 h de ayuno`, !f4 || Math.abs(+new Date(f4.schedule.at) - (ini + 4 * 3600000)) < 120000, f4 && new Date(f4.schedule.at).toISOString());
}
console.log(`PRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
