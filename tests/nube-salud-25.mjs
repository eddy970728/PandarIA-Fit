// 2.0 (25 dic) · iPhone: la copia general (iCloud) va sin lo leído de Salud y, al restaurar, no se pierde nada
// - la copia para la nube no lleva ni un valor de Salud y sí todo lo demás; en memoria y en el teléfono no cambia nada
// - lo demás solo se aparta de iCloud cuando esa copia está escrita y comprobada; si no se puede escribir, todo sigue como antes
// - en un iPhone nuevo la app abre con esa copia, pide conectar Salud y vuelve a leer lo que faltaba (aunque llegue por partes)
// - en Android no hace nada
// Uso: node tests/nube-salud-25.mjs
import { spawnSync } from 'node:child_process';
if (!process.env.HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone', { PLAT: 'ios', NATIVO: '1' }]]) {
    const r = spawnSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, ...env, HIJO: '1' }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    console.log(`— ${nombre}\n` + (r.stdout || '').trim() + (r.status ? '\n' + (r.stderr || '').slice(-1500) : ''));
    if (r.status !== 0 || !/✓ Todo correcto/.test(r.stdout || '')) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataformas con fallos` : '\n✓ Todo correcto · copia de iCloud sin datos de Salud');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, IOS, GLASS } = await import('./sim/app.mjs');
const KEY = 'pandaria-fit-v1', T0 = Date.UTC(2026, 11, 23, 13, 0, 0), D = 864e5, H = 36e5;
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + String(x || '').slice(0, 500)}`); if (!c) mal++; };
const tick = async (n = 40) => { for (let i = 0; i < n; i++) await new Promise(r => setImmediate(r)); };
function fsFalso(M = new Map()) { const k = o => o.directory + ':' + o.path, F = { M, falla: null,
  readFile: async o => { if (!M.has(k(o))) throw new Error('File does not exist'); return { data: M.get(k(o)) }; },
  writeFile: async o => { if (F.falla && F.falla.test(o.path)) throw new Error('sin espacio'); M.set(k(o), String(o.data)); return { uri: k(o) }; },
  deleteFile: async o => { if (!M.has(k(o))) throw new Error('File does not exist'); M.delete(k(o)); return {}; },
  stat: async o => { if (!M.has(k(o))) throw new Error('File does not exist'); return { type: 'file' }; },
  readdir: async o => ({ files: [...M.keys()].filter(x => x.startsWith(o.directory + ':') && !x.slice(o.directory.length + 1).includes('/')).map(x => ({ name: x.slice(o.directory.length + 1) })) }), mkdir: async () => ({}) }; return F; }
const iso = t => new Date(t).toISOString(), dk = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
// Salud simulada, con los mismos datos en los dos teléfonos
const S0 = { w: [], steps: {}, weight: [], sleep: [], rhr: [], hrv: [] };
const E1 = T0 - 200 * D, E2 = T0 - 40 * D, P1 = T0 - 190 * D, P2 = T0 - 20 * D, R1 = T0 - 50 * D, R2 = T0 - 49 * D;
S0.w = [{ platformId: 'AAA', workoutType: 'running', startDate: iso(E1), endDate: iso(E1 + 30 * 6e4), sourceName: 'Strava', sourceId: 'com.strava', totalEnergyBurned: 311, totalDistance: 5012 },
  { platformId: 'BBB', workoutType: 'cycling', startDate: iso(E2), endDate: iso(E2 + 45 * 6e4), sourceName: 'Mi Fitness', sourceId: 'x', totalEnergyBurned: 422 },
  { platformId: 'BORRADO', workoutType: 'cycling', startDate: iso(E2 + 5 * D), endDate: iso(E2 + 5 * D + 45 * 6e4), sourceName: 'Mi Fitness', sourceId: 'x' },
  { platformId: 'PROPIO', workoutType: 'strengthTraining', startDate: iso(R2), endDate: iso(R2 + H), sourceName: 'PandarIA Fit', sourceId: 'com.pandaria.fit', totalEnergyBurned: 377 }];
for (let i = 0; i < 100; i++) { const k = dk(T0 - i * D); S0.steps[k] = 7001 + i; S0.rhr.push({ startDate: iso(T0 - i * D - 5 * H), value: 53 + i % 3 }); S0.hrv.push({ startDate: iso(T0 - i * D - 5 * H), value: 61 + i % 4 });
  const fin = T0 - i * D - 5 * H, min = i % 10 === 3 ? 301 : 447; S0.sleep.push({ startDate: iso(fin - min * 6e4), endDate: iso(fin), sleepState: 'asleep' }); }
S0.weight = [{ startDate: iso(P1), value: 83.7 }, { startDate: iso(P2), value: 81.3 }];
function salud(o) { const c = { pide: 0, on: true, solo: null, ...o }; const en = (L, q) => L.filter(x => Date.parse(x.startDate) >= Date.parse(q.startDate) && Date.parse(x.startDate) <= Date.parse(q.endDate)), hay = t => c.on && (!c.solo || c.solo.includes(t));
  return { c, requestAuthorization: async q => { c.pide++; return { readAuthorized: q.read, readDenied: [], writeAuthorized: q.write, writeDenied: [] }; }, isAvailable: async () => ({ available: true }), checkAuthorization: async q => ({ readAuthorized: q.read || [] }),
    queryAggregated: async q => q.dataType === 'steps' && q.bucket === 'day' && hay('steps') ? { samples: Object.keys(S0.steps).filter(k => new Date(k + 'T00:00') >= Date.parse(q.startDate)).map(k => ({ startDate: iso(new Date(k + 'T00:00')), value: S0.steps[k] })) } : { samples: [] },
    readSamples: async q => { const t = q.dataType; if (t === 'heartRate') return { samples: hay('hr') ? [139, 143, 150, 148, 145, 144, 146, 145].map((v, i) => ({ startDate: iso(Date.parse(q.startDate) + i * 6e4), value: v })) : [] };
      const L = { weight: S0.weight, sleep: S0.sleep, restingHeartRate: S0.rhr, heartRateVariability: S0.hrv }[t]; return { samples: L && hay(t) ? en(L, q) : [] }; },
    queryWorkouts: async q => ({ workouts: hay('wk') ? en(S0.w, q) : [] }), saveSample: async () => ({}), saveWorkout: async () => ({}) }; }
async function abrir(F, storage = {}, hc = salud(), t0 = T0) { const marcas = [];
  const a = await abrirApp({ t0, storage, antes: w => { const old = w.Capacitor.Plugins, W = old.PandaWidgets; w.Capacitor.Plugins = new Proxy({}, { get: (t, k) => k === 'Filesystem' ? F : k === 'Health' ? hc : k === 'PandaWidgets' ? new Proxy({}, { get: (_, m) => m === 'then' ? undefined : m === 'copiaNube' ? async o => { marcas.push({ fuera: o.fuera, rutas: o.rutas, nube: [...F.M.keys()].filter(x => /LIBRARY:nube/.test(x)).length }); return { hechas: 1, fallos: [] }; } : W[m] }) : old[k] });
    w.__escr = []; const set = w.Storage.prototype.setItem; w.Storage.prototype.setItem = function (k, v) { if (k === KEY) w.__escr.push(String(v)); return set.call(this, k, v); }; } });
  a.marcas = marcas; await tick(); a.avanzar(500); await tick(); return a; }
const orden = x => { if (Array.isArray(x)) return x.map(orden); if (x && typeof x === 'object') { const o = {}; for (const k of Object.keys(x).sort()) if (x[k] !== undefined) o[k] = orden(x[k]); return o; } return x; };
const datos = a => { const d = JSON.parse(a.ev('datosJSON()')); delete d.settings.tVisto; delete d.settings.edadDesde; return d; };
const J = x => JSON.stringify(orden(x));
const sembrar = a => a.ev(`(()=>{ const D=864e5, H=36e5; S.settings.onboarded=true; S.settings.lang='es'; S.profile=Object.assign(S.profile||{},{name:'Eddy',age:30,height:178,weight:80,sex:'h'});
  S.settings.hc={on:true,steps:true,weight:true,hr:true,sleep:true,hrv:true,wk:true,wkPerm:true,wkDesde:${E1 - D},wkUlt:Date.now(),perm13:true,perm20:true,lastWeightTs:${P2},useInPandaria:true}; S.hkVistos=['AAA','BBB','BORRADO'];
  S.sessions=[PF_wk.wkSesion({w:${JSON.stringify(S0.w[0])},ini:${E1},fin:${E1 + 30 * 6e4},dur:1800},145), {id:'mio1',start:${R1},end:${R1 + H},items:[{exId:'sentadilla',note:'bien',sets:[{kg:60,reps:10,done:true}]}],reloj:{hr:145,max:150,n:8,pasos:0,at:1}}, {id:'mio2',start:${R2},end:${R2 + H},items:[{exId:'sentadilla',sets:[{kg:62,reps:10,done:true}]}],relojAW:true,relojDatos:{kcal:377,pulso:145}}, PF_wk.wkSesion({w:${JSON.stringify(S0.w[1])},ini:${E2},fin:${E2 + 45 * 6e4},dur:2700},145)];
  S.sessions[0].tReg=123456; S.sessions[0].intensity=S.sessions[0].intensity;
  S.measures=[{id:'m0',date:${P1 - D},peso:85.2},{id:'m1',date:${P1},peso:83.7,src:'hc',tReg:777},{id:'m2',date:${P1 + D},peso:84.4,cintura:90},{id:'m3',date:${P2},peso:81.3,src:'hc'}];
  S.diaLog={}; S.pasos={d:{},h:{},s:{},obj:8000,hr:Array(24).fill(311),hn:9}; for (let i=1;i<100;i++){ const t=Date.now()-i*D, k=dayKey(t), su=i%10===3?301:447; S.diaLog[k]={su,rhr:53+i%3,hrv:61+i%4}; if (i===5) S.diaLog[k].ck={sleep:1,energy:2,sore:2,mood:null}; S.pasos.d[k]=7001+i; S.pasos.h[k]=8000; if (su<360) S.pasos.s[k]=1; }
  S.nutri=S.nutri||{}; S.nutri.water={'2026-12-01':2100}; S.nutri.diario={'2026-12-01':[{id:'f1',n:'Arroz',k:333}]};
  localStorage.setItem('pf-hubo-sub','1'); save(true); })()`);

// la ventana de Salud puede venir detrás de otra (avisos): se cierra la otra y sale la nuestra
const ventana = a => a.ev("(document.querySelector('.modal')||{}).textContent||''");
async function esperarVentana(a) { for (let i = 0; i < 10 && !/Tus datos ya están aquí/.test(ventana(a)); i++) { a.ev("(()=>{ const m=document.querySelector('.modal'); if (MODALS.length&&!(m&&/Tus datos ya/.test(m.textContent))) closeModal(); })()"); a.avanzar(5200); await tick(60); } return /Tus datos ya están aquí/.test(ventana(a)); }
const tocar = (a, x) => a.ev(`[...document.querySelectorAll('.modal button')].find(b=>b.textContent.trim()==='${x}')?.click()`);
const F = fsFalso(), a = await abrir(F); sembrar(a); const antes = J(datos(a));
if (!IOS) {
  a.avanzar(400000); await tick();
  ok('en Android no hay copia aparte ni marcas: sigue la de Google', a.ev('typeof PF_nube') === 'undefined' && !a.marcas.length && ![...F.M.keys()].some(k => /nube/.test(k)));
} else {
  ok('native.js prepara la copia para la nube', a.ev('typeof PF_nube') === 'object');
  // 1 · no se puede escribir: nada se aparta
  F.falla = /^nube\//; const r0 = await a.ev('PF_nube.hacer()'); await tick();
  ok('si la copia no se puede escribir, nada se aparta de iCloud', r0 === false && a.marcas.length && a.marcas.every(m => m.fuera === false), JSON.stringify(a.marcas.map(m => m.fuera)));
  F.falla = null; const n0 = a.marcas.length;
  // 2 · copia hecha
  const r1 = await a.ev('PF_nube.hacer()'); await tick(); const txt = [...F.M.entries()].filter(([k]) => /LIBRARY:nube/.test(k)).map(x => x[1])[0] || '';
  ok('la copia se escribe y se comprueba', r1 === true && txt.length > 500);
  const m1 = a.marcas[a.marcas.length - 1]; ok('solo después de escribirla se aparta lo demás', a.marcas.length > n0 && m1.fuera === true && m1.nube > 0);
  ok('se apartan los datos del WebView, los archivos y las copias internas; nunca «nube» ni «fotos»', ['L:WebKit', 'L:datos', 'L:anterior', 'L:antes', 'L:cuaderno', 'D:pandaria-backup.json', 'D:pandaria-backup-anterior.json'].every(x => m1.rutas.some(r => r.b + ':' + r.p === x)) && !m1.rutas.some(r => /nube|fotos/.test(r.p)), JSON.stringify(m1.rutas));
  ok('en el teléfono no cambia ni un dato', J(datos(a)) === antes);
  const o = JSON.parse(txt.slice(0, txt.lastIndexOf('\n'))), d = o.d, dj = JSON.stringify(d);
  ok('sin entrenos de otras apps', d.sessions.length === 2 && !/Strava|Mi Fitness|"ext"/.test(dj)); ok('sin pulso ni calorías del reloj', !/"reloj":|"relojDatos"|"kcal":377/.test(dj));
  ok('sin pesos leídos y con los escritos a mano', d.measures.map(m => m.id).join() === 'm0,m2' && !/83\.7|81\.3/.test(dj));
  ok('sin pasos, sueño, pulso en reposo ni variabilidad', !/"su":|"rhr":|"hrv":\d|"hr":\[/.test(dj) && !d.pasos.d && !Object.keys(d.pasos.s).length, dj.match(/"su":|"rhr":|"hrv":\d|"hr":\[/));
  ok('con el check-in, la comida, el agua, el objetivo de pasos y las series', dj.includes('"ck":{"sleep":1') && d.nutri.water['2026-12-01'] === 2100 && d.nutri.diario['2026-12-01'][0].k === 333 && d.pasos.obj === 8000 && d.sessions[0].items[0].sets[0].kg === 60);
  ok('con las claves pequeñas y sin copias de los datos', o.ls['pf-hubo-sub'] === '1' && !Object.keys(o.ls).some(k => k.startsWith(KEY)));
  // 3 · escribir otra vez usa la otra casilla; si la última sale dañada, sirve la anterior
  a.ev('S.nutri.water["2026-12-02"]=1500; save(true)'); await a.ev('PF_nube.hacer()'); await tick(); const kn = [...F.M.keys()].filter(k => /LIBRARY:nube/.test(k));
  ok('dos casillas', kn.length === 2); a.ev('delete S.nutri.water["2026-12-02"]; save(true)'); await a.ev('PF_nube.hacer()'); await tick();
  const nm = JSON.stringify(a.marcas.length); await a.ev('PF_nube.hacer()'); await tick(); ok('sin cambios no se reescribe, pero se vuelve a marcar', a.marcas.length === +nm + 1);
  F.falla = /^nube\//; a.ev('S.nutri.water["2026-12-03"]=900; save(true)'); await a.ev('PF_nube.hacer()'); await tick(); ok('si una escritura falla y ya había copia buena, lo de Salud sigue apartado', a.marcas[a.marcas.length - 1].fuera === true); F.falla = null; a.ev('delete S.nutri.water["2026-12-03"]; save(true)'); await a.ev('PF_nube.hacer()'); await tick();
  // 4 · iPhone nuevo: solo llega lo que iCloud copia
  const viaja = () => new Map([...F.M.entries()].filter(([k]) => /LIBRARY:(nube|fotos)\//.test(k)));
  const restaurar = async (M, hc, t0 = T0) => { const b = await abrir(fsFalso(M), {}, hc, t0); await tick(80); const esc = b.ev('__escr.slice()'); return { b, raw: esc[0] || null, ls: b.ev('localStorage.getItem("pf-hubo-sub")') }; };
  const x = await restaurar(viaja(), salud());
  ok('en el iPhone nuevo la app recupera la copia', !!x.raw && JSON.parse(x.raw).sessions.length === 2 && x.ls === '1', x.raw);
  const mm = viaja(); const nue = [...mm.keys()].filter(k => /nube/.test(k)).sort((p, q) => +/"gen":(\d+)/.exec(mm.get(q))[1] - +/"gen":(\d+)/.exec(mm.get(p))[1])[0]; mm.set(nue, mm.get(nue).slice(0, 400));
  const y = await restaurar(mm, salud()); ok('si la última casilla llega dañada, usa la otra', !!y.raw && JSON.parse(y.raw).sessions.length === 2);
  const z = await restaurar(new Map(), salud()); ok('sin copia, la app abre como nueva y no falla', (!z.raw || !JSON.parse(z.raw).sessions.length) && !z.b.errores.length, z.b.errores.join());
  // 5 · se conecta Salud y vuelve todo
  const hc = salud(), M2 = viaja(), c = await abrir(fsFalso(M2), { [KEY]: x.raw }, hc); c.avanzar(4000); await tick(80); const v5 = await esperarVentana(c);
  ok('explica qué falta y ofrece conectar Salud', GLASS || v5 && c.ev('S.sessions.length') === 2, ventana(c));
  ok('no pide el permiso sin que la persona toque', GLASS || hc.c.pide === 0); // con Liquid Glass el aviso es una alerta nativa (no hay botón en pantalla)
  tocar(c, 'Conectar Salud'); for (let i = 0; i < 12; i++) { c.avanzar(400); await tick(120); }
  const des = datos(c), ori = JSON.parse(antes);
  const lim = v => { v = JSON.parse(JSON.stringify(v)); return v; };
  ok('vuelven los entrenos de otras apps, en su sitio y con su fecha de registro', J(lim(des.sessions.map(s => s.id))) === J(ori.sessions.map(s => s.id)) && des.sessions[0].tReg === 123456 && J(des.sessions[0]) === J(ori.sessions[0]), J(des.sessions[0]) + ' / ' + J(ori.sessions[0]));
  ok('el entreno que la persona había borrado no vuelve', !J(des.sessions).includes('BORRADO'));
  ok('vuelven los pesos leídos, en orden', J(des.measures) === J(ori.measures), J(des.measures));
  ok('vuelve el pulso del entreno propio', des.sessions[1].reloj && des.sessions[1].reloj.hr === 145 && des.sessions[1].reloj.max === 150, J(des.sessions[1])); ok('vuelven el pulso y las calorías del reloj', J(des.sessions[2].relojDatos) === J({ kcal: 377, pulso: 145 }), J(des.sessions[2]));
  const quita = L => { const q = JSON.parse(JSON.stringify(L)); delete q[dk(T0)]; return q; };
  ok('vuelven el sueño, el pulso y la variabilidad de cada día, con el check-in', J(quita(des.diaLog)) === J(quita(ori.diaLog)), J(quita(des.diaLog)).slice(0, 300));
  ok('vuelven los pasos de cada día', J(quita(des.pasos.d)) === J(quita(ori.pasos.d)) && J(quita(des.pasos.s)) === J(quita(ori.pasos.s)), J(des.pasos.s) + J(ori.pasos.s));
  ok('no queda nada pendiente', !des.saludVuelve && !/relojVuelve/.test(J(des)), J(des.saludVuelve)); ok('sin errores', !c.errores.length, c.errores.join());
  // 6 · «Ahora no»: nada se pierde de la lista; al conectar más tarde, vuelve
  const h6 = salud(), e = await abrir(fsFalso(viaja()), { [KEY]: x.raw }, h6); e.avanzar(4000); await tick(80); await esperarVentana(e); tocar(e, 'Ahora no'); e.avanzar(400); await tick();
  ok('«Ahora no» no pide permiso, deja Salud desconectada y guarda la lista', GLASS || h6.c.pide === 0 && e.ev('S.settings.hc.on') === false && Object.keys(e.ev('S.saludVuelve').ses).length === 2);
  await e.ev('PF_nube.hacer()'); await tick();
  // 7 · Salud tarda en bajar de iCloud: llega por partes
  const h7 = salud({ solo: ['weight'] }), g = await abrir(fsFalso(viaja()), { [KEY]: x.raw }, h7); g.avanzar(4000); await tick(80); await esperarVentana(g); tocar(g, 'Conectar Salud'); for (let i = 0; i < 8; i++) { g.avanzar(400); await tick(120); }
  let v7 = g.ev('S.saludVuelve'); ok('si Salud aún no tiene todo, lo que falta sigue en la lista', v7 && Object.keys(v7.med).length === 0 && Object.keys(v7.ses).length === 2 && Object.keys(v7.dias).length > 90, JSON.stringify(v7 || null).slice(0, 200));
  await g.ev('PF_nube.hacer()'); await tick(); h7.c.solo = null; await g.ev('PF_saludVolver(true)'); await tick(200);
  ok('y al llegar lo demás se completa, sin repetir nada', !g.ev('S.saludVuelve') && g.ev('S.sessions.map(s=>s.id).join()') === ori.sessions.map(s => s.id).join() && g.ev('S.measures.length') === 4, JSON.stringify(g.ev('S.saludVuelve') || null).slice(0, 300) + g.ev('S.sessions.map(s=>s.id).join()'));
  // 8 · otra copia hecha con cosas pendientes conserva la lista
  const p8 = await abrir(fsFalso(viaja()), { [KEY]: x.raw }, salud({ on: false })); const s8 = p8.ev('PF_nube.separa(JSON.parse(datosCompletosJSON()))'); ok('una copia hecha con cosas pendientes conserva la lista entera', Object.keys(s8.saludVuelve.ses).length === 2 && Object.keys(s8.saludVuelve.med).length === 2 && s8.sessions.filter(q => q.relojVuelve).length === 2);
  // 8b · en mitad de un entreno no se copia sola (con muchos datos se notaría); al terminar, sí
  { const h = await abrir(fsFalso(viaja()), { [KEY]: x.raw }, salud({ on: false })); await tick(60); h.avanzar(400000); await tick(60); const n0 = h.marcas.length; h.ev('S.active={id:"e",routineId:"r",routineName:"Día",start:Date.now(),items:[],cur:0}; PF_nube.pedir()');
    h.avanzar(700000); await tick(60); ok('con un entreno en curso, la copia sola espera', h.marcas.length === n0, h.marcas.length + ' ' + n0); h.ev('S.active=null; PF_nube.pedir()'); h.avanzar(320000); await tick(60); ok('y al terminar el entreno se hace', h.marcas.length > n0 && h.marcas.at(-1).fuera === true, J(h.marcas.at(-1))); }
  // 9 · borrar todo
  await a.ev('PF_borrarCopias()'); await tick(); ok('«Borrar todos los datos» borra también esta copia', ![...F.M.keys()].some(k => /nube/.test(k)));
}
console.log(res.join('\n')); console.log(mal ? `\n✗ ${mal} fallos` : `\n✓ Todo correcto · ${res.length} comprobaciones`); process.exit(mal ? 1 : 0);
