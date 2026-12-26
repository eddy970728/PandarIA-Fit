// 2.0 (Eddy, 24 dic) · La música de gym y HIIT sale de la app y se descarga de Pandaria-Music; la de yoga sigue dentro.
// - dos interruptores apagados de entrada (Eddy, 24 dic, 11:40): descargas automáticas con wifi y también con datos
// - quien entrena con música y no tiene canciones: una sola pregunta, con wifi o con datos, y ahí mismo los enciende
// - si llegan canciones nuevas se avisa otra vez, una sola vez; cada canción dice desde qué versión de la app se ofrece
// - nunca queda una canción a medias, lo borrado no vuelve solo, y sin internet lo descargado suena
// Uso: node tests/musica-24.mjs (Android e iPhone)
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
if (!process.env.HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone', { PLAT: 'ios', NATIVO: '1' }]]) {
    const r = spawnSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, ...env, HIJO: '1' }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    console.log(`— ${nombre}\n` + (r.stdout || '').trim() + (r.status ? '\n' + (r.stderr || '').slice(-1200) : ''));
    if (r.status !== 0 || !/✓ Todo correcto/.test(r.stdout || '')) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataformas con fallos` : '\n✓ Todo correcto · música que se descarga (Android e iPhone)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, IOS, GLASS } = await import('./sim/app.mjs');
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + String(x ?? '').slice(0, 400)}`); if (!c) mal++; };
const tick = async (n = 40) => { for (let i = 0; i < n; i++) await new Promise(r => setImmediate(r)); };
const RAIZ = new URL('../', import.meta.url);

// Repositorio de música simulado y teléfono simulado (archivos, red y descargas)
function mundo(o = {}) {
  const M = new Map(o.M || []);              // «directorio:ruta» → bytes
  const X = { M, red: o.red || 'wifi', bajadas: [], cat: o.cat || { v: 1, canciones: [], retiradas: [] }, catVeces: 0, pages: o.pages !== false, roto: new Set(), corta: new Set(), alBajar: null, oyentes: [] };
  const k = (d, p) => d + ':' + p, no = () => { throw new Error('File does not exist'); };
  X.FS = {
    mkdir: async a => { if (M.has(k(a.directory, a.path))) throw new Error('Directory exists'); M.set(k(a.directory, a.path), 'dir'); return {}; },
    getUri: async a => ({ uri: 'file:///app/' + a.directory + '/' + a.path }),
    readdir: async a => ({ files: [...M.entries()].filter(([n, v]) => n.startsWith(k(a.directory, a.path ? a.path + '/' : '')) && v !== 'dir').map(([n, v]) => ({ name: n.split('/').pop(), size: v, type: 'file' })) }),
    stat: async a => { const v = M.get(k(a.directory, a.path)); if (v == null) no(); return { size: v, type: 'file' }; },
    deleteFile: async a => { if (!M.has(k(a.directory, a.path))) no(); M.delete(k(a.directory, a.path)); return {}; },
    rename: async a => { const v = M.get(k(a.directory, a.from)); if (v == null) no(); M.delete(k(a.directory, a.from)); M.set(k(a.toDirectory, a.to), v); return {}; },
    readFile: async () => no(), writeFile: async () => ({ uri: 'x' }),
    downloadFile: async a => { X.bajadas.push(a.url); if (X.alBajar) await X.alBajar(a); if (X.red === 'no') throw new Error('offline');
      if (!X.pages && /github\.io/.test(a.url)) throw new Error('404'); const r = a.url.replace(/^https:\/\/[^/]+\/(eddy970728\/)?Pandaria-Music\/(main\/)?/, '');
      if (X.roto.has(r)) throw new Error('404'); const c = X.todas().find(z => z.r === r); if (!c) throw new Error('404 ' + r);
      if (!/^musica-[a-z0-9-]+\.m4a$/.test(a.path) || a.directory !== 'CACHE') throw new Error('sitio raro ' + a.directory + ':' + a.path);
      M.set(k(a.directory, a.path), X.corta.has(r) ? Math.floor(c.b / 2) : c.b); return { path: '/x' }; } };
  X.NET = { getStatus: async () => ({ connected: X.red !== 'no', connectionType: X.red === 'wifi' ? 'wifi' : X.red === 'datos' ? 'cellular' : 'none' }), addListener: (n, f) => { X.oyentes.push(f); return Promise.resolve({ remove() {} }); } };
  X.HTTP = { get: async a => { if (/catalogo\.json$/.test(a.url)) X.catVeces++; if (X.red === 'no' || (!X.pages && /github\.io/.test(a.url))) throw new Error('sin red'); return { status: 200, data: JSON.stringify(X.cat) }; } };
  X.cambia = async r => { X.red = r; const s = await X.NET.getStatus(); X.oyentes.forEach(f => f(s)); };
  X.tengo = () => [...M.keys()].filter(n => /^LIBRARY_NO_CLOUD:musica\/.+\.m4a$/.test(n)).map(n => n.split('/').pop().replace('.m4a', '')).sort();
  X.restos = () => [...M.keys()].filter(n => /^CACHE:/.test(n));
  return X;
}
const BASE = JSON.parse(fs.readFileSync(new URL('www/index.html', RAIZ), 'utf8').match(/const MUSICA=(\{.*?\});\n/)[1]).canciones;
const T1 = [['t1-gym-nueva-uno', 'Nueva Uno', 'gym', 2100000], ['t1-hiit-nueva-dos', 'Nueva Dos', 'hiit', 1800000]].map(([id, t, g, b]) => ({ id, t, g, temp: 't1', d: 160, b, r: `t1/${g}/${id.split('-').slice(2).join('-')}.m4a`, desde: '2.0' }));
let otra = false;
async function abrir(X, storage = {}, prep = '') {
  X.todas = () => BASE.concat(X.cat.canciones);
  const a = await abrirApp({ t0: Date.UTC(2026, 11, 24, 13, 0, 0), storage, antes: w => { Object.defineProperty(w.document, 'hidden', { get: () => false }); const old = w.Capacitor.Plugins; w.Capacitor.convertFileSrc = u => u.replace('file://', 'capacitor://localhost/_capacitor_file_');
    const N = { Filesystem: X.FS, Network: X.NET, CapacitorHttp: X.HTTP };
    w.Capacitor.Plugins = new Proxy({}, { get: (t, k) => N[k] || (k === 'PandaAudio' || k === 'PandaNative' ? new Proxy({}, { get: (z, q) => q === 'otraMusica' ? async () => ({ activa: otra }) : old[k][q] }) : old[k]) });
    w.HTMLMediaElement.prototype.play = function () { this.__p = true; this.dispatchEvent(new w.Event('play')); return Promise.resolve(); };
    w.HTMLMediaElement.prototype.pause = function () { if (this.__p) this.dispatchEvent(new w.Event('pause')); this.__p = false; }; w.HTMLMediaElement.prototype.load = () => {}; } });
  await tick(); a.avanzar(300); await tick();
  a.ev(`(()=>{ if (!S.settings.onboarded) A.setLang('es'); S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'P',age:30,height:175,weight:75,sex:'h'}); if (!S.routines.some(r=>r.id==='rg')) S.routines.push({id:'rg',name:'Pierna',items:[{uid:'g1',exId:'sentadilla',rest:60,sets:[{t:'n',reps:8,kg:60}]}]},{id:'ry',name:'Yoga suave',items:['yoga_saludo','yoga_perro','yoga_nino'].map((e,i)=>({uid:'y'+i,exId:e,rest:10,sets:[{t:'n',time:30}]}))}); ${prep} MODALS.length=0; renderModals(); save(true); })()`);
  a.toasts = []; const v = a.w.toast; a.w.eval('window.__toast=[]; { const t0=toast; toast=function(m){ __toast.push(String(m)); return t0.apply(this,arguments); }; }');
  return a;
}
const pasa = async (a, ms) => { const n = Math.ceil(ms / 1000); for (let i = 0; i < n; i++) { a.avanzar(1000); await tick(12); } };
const guarda = a => { a.ev('save(true)'); const o = {}; for (let i = 0; i < a.w.localStorage.length; i++) { const k = a.w.localStorage.key(i); o[k] = a.w.localStorage.getItem(k); } return o; };
const empieza = async (a, r = 'rg') => { a.ev(`(()=>{ LAYERS.length=0; MODALS.length=0; renderModals(); S.active={routineId:'${r}',name:'X',start:Date.now(),items:JSON.parse(JSON.stringify(S.routines.find(x=>x.id==='${r}').items))}; MUS.ses=null; musPintar(); })()`); await tick(60); await pasa(a, 2000); };
const acaba = async a => { a.ev(`(()=>{ S.active=null; MODALS.length=0; renderModals(); musPintar(); })()`); await tick(); };
const modal = a => a.ev(`(document.querySelector('#modals .modal')||{}).textContent||''`);
const toca = async (a, txt) => { const si = a.ev(`(()=>{ const b=[...document.querySelectorAll('#modals button')].find(x=>x.textContent.includes(${JSON.stringify(txt)})); if (!b) return false; b.click(); return true; })()`); await tick(60); return si; };
const GYM = BASE.filter(x => x.g === 'gym').length, HIIT = BASE.filter(x => x.g === 'hiit').length, TOT = GYM + HIIT;

// 0 · lo que lleva la app
{ const f = BASE.filter(x => x.f), r = BASE.filter(x => x.r);
  ok('la app lleva dentro las 5 de yoga y nada más; las 13 de gym y HIIT tienen su dirección y su tamaño', f.length === 5 && f.every(x => x.g === 'yoga' && fs.existsSync(new URL('www/' + x.f, RAIZ))) && r.length === 13 && r.every(x => x.b > 1e6 && !x.f), JSON.stringify({ f: f.length, r: r.length }));
  const archivos = fs.readdirSync(new URL('www/musica', RAIZ), { recursive: true }).filter(x => /\.m4a$/.test(x)); ok('no queda música de gym ni HIIT en la app', archivos.length === 5 && archivos.every(x => /yoga/.test(x)), archivos.join());
  const pk = JSON.parse(fs.readFileSync(new URL('package.json', RAIZ), 'utf8')).dependencies; ok('la app sabe si hay wifi (@capacitor/network 8)', /^\^8/.test(pk['@capacitor/network'] || '')); }

// 1 · con wifi y usando la música de gym: baja sola la de gym (no la de HIIT, que no usa); después suena sin internet
{ const X = mundo(); let a = await abrir(X, {}, 'musCfg().gym=true; musCfg().auto=true;'); await pasa(a, 40000);
  ok('automáticas con wifi: a quien usa música de gym se le baja sola, y solo la de gym', X.tengo().length === GYM && X.tengo().every(x => /-gym-/.test(x)), X.tengo().length + ' de ' + GYM);
  ok('cada canción pasa por la carpeta temporal y no quedan restos', X.restos().length === 0, X.restos().join());
  const st = guarda(a); X.red = 'no'; ok('sin errores', !a.errores.length, a.errores.join(' | ')); await a.cerrar();
  a = await abrir(X, st); await pasa(a, 5000); await empieza(a);
  const s = JSON.parse(a.ev(`JSON.stringify({on:MUS.on,src:MUS.a&&MUS.a.src,n:MUS.lista.length})`));
  ok('sin internet suena lo descargado, desde el teléfono', s.on && /_capacitor_file_\/app\/LIBRARY_NO_CLOUD\/musica\/t0-gym-/.test(s.src) && s.n === GYM, JSON.stringify(s));
  ok('sin internet no pregunta ni avisa nada', !modal(a) && !a.ev('__toast.length'), modal(a) + a.ev('__toast.join()')); await acaba(a);
  await empieza(a, 'ry'); ok('yoga suena desde dentro de la app', /musica\/t0\/yoga\//.test(a.ev('MUS.a.src')), a.ev('MUS.a.src')); await a.cerrar(); }

// 2 · quien no usa la música no gasta nada
{ const X = mundo(); const a = await abrir(X); await pasa(a, 60000); ok('quien no eligió música no descarga nada ni consulta la lista', !X.bajadas.length && !X.catVeces, X.bajadas.length + '/' + X.catVeces);
  a.ev(`A.musGym('si')`); await pasa(a, 5000); ok('apagadas de entrada: elegir «Con música» no baja nada', !X.bajadas.length); a.ev(`A.musDl('auto')`); await pasa(a, 5000); ok('al encender las automáticas, con wifi se baja ya', X.tengo().length === GYM, X.tengo().length); await a.cerrar(); }

// 3 · primer entreno con wifi y nada bajado: avisa, baja y empieza a sonar con la primera
{ const X = mundo(); const a = await abrir(X, {}, 'musCfg().gym=true; musCfg().auto=true;'); await empieza(a); await pasa(a, 3000);
  const s = JSON.parse(a.ev(`JSON.stringify({on:MUS.on,n:MUS.lista.length,u:new Set(MUS.lista).size,t:__toast})`));
  ok('entreno con wifi y sin música bajada: empieza a sonar sola al llegar y la lista crece', s.on && s.n === GYM && s.u === GYM && /Descargando la música/.test(s.t.join()), JSON.stringify(s)); await a.cerrar(); }

// 4 · datos móviles: se pregunta una sola vez; «Ahora no» y no se vuelve a preguntar
{ const X = mundo({ red: 'datos' }); let a = await abrir(X, {}, 'musCfg().gym=true;'); await pasa(a, 40000);
  ok('datos móviles: no baja nada solo', !X.bajadas.length); await empieza(a); const m = modal(a);
  ok('datos móviles: pregunta una vez, con cuántas son y cuánto pesan', /¿Descargar la música\?/.test(m) && /Descargas automáticas/.test(m) && /Descargas automáticas con datos/.test(m) && m.includes('13 canciones') && m.includes('27,6 MB') && /datos móviles/.test(m) && /Ahora no/.test(m), m);
  await toca(a, 'Ahora no'); await acaba(a); await empieza(a); ok('si dice que no, no vuelve a preguntar en el entreno siguiente', !modal(a) && !X.bajadas.length, modal(a)); await acaba(a);
  const st = guarda(a); await a.cerrar(); a = await abrir(X, st); await empieza(a); ok('ni al cerrar y abrir la app', !modal(a) && !X.bajadas.length, modal(a)); await acaba(a);
  // a mano, sin preguntas
  a.ev(`A.ajGrupo('musica')`); await tick(60); const aj = a.ev(`document.querySelector('#layers').textContent`);
  ok('Ajustes › Música: descargas, tamaño y aviso de datos móviles', /0 de 13 descargadas/.test(aj) && /Descargar todas · 27,6 MB/.test(aj) && /Ahora estás con datos móviles/.test(aj), aj.slice(0, 700));
  a.ev(`A.musBajarUna('t0-hiit-calor-del-atardecer')`); await pasa(a, 3000); ok('a mano, una sola canción, sin preguntar', X.tengo().join() === 't0-hiit-calor-del-atardecer' && !modal(a), X.tengo().join() + modal(a));
  a.ev(`A.musBajarTodas()`); await pasa(a, 3000); ok('a mano, todas, sin preguntar', X.tengo().length === TOT && !modal(a), X.tengo().length);
  ok('avisa al terminar', /Música descargada/.test(a.ev('__toast.join()')), a.ev('__toast.join()')); await a.cerrar(); }

// 5 · datos móviles y dice que sí
{ const X = mundo({ red: 'datos' }); const a = await abrir(X, {}, 'musCfg().gym=true;'); await empieza(a); await toca(a, 'Descargar 27,6 MB'); await pasa(a, 4000);
  ok('dice que sí: baja las 13 y empieza a sonar', X.tengo().length === TOT && a.ev('MUS.on'), X.tengo().length + ' ' + a.ev('MUS.on')); await a.cerrar(); }

// 6 · canciones nuevas
{ const X = mundo({ red: 'datos' }); let a = await abrir(X, {}, 'musCfg().gym=true;'); await empieza(a); await toca(a, 'Ahora no'); await acaba(a); const st = guarda(a); await a.cerrar();
  X.cat = { v: 1, canciones: T1, retiradas: [] }; delete st['pf-musica-lista']; a = await abrir(X, st); await pasa(a, 5000); await empieza(a); const m = modal(a);
  ok('llegan canciones nuevas: avisa otra vez, solo de las nuevas', /Hay 2 canciones nuevas/.test(m) && m.includes('3,9 MB'), m); await toca(a, 'Ahora no'); await acaba(a); await empieza(a); ok('y tampoco insiste con esas', !modal(a), modal(a)); await acaba(a); await a.cerrar();
  // con wifi: se bajan solas y avisa una vez
  const Y = mundo(); a = await abrir(Y, {}, 'musCfg().gym=true; musCfg().auto=true;'); await pasa(a, 40000); ok('la primera música que baja no se anuncia como nueva', !/nueva/.test(a.ev('__toast.join()')), a.ev('__toast.join()')); const s2 = guarda(a); await a.cerrar();
  Y.cat = { v: 1, canciones: T1, retiradas: [] }; delete s2['pf-musica-lista']; a = await abrir(Y, s2); await pasa(a, 40000);
  ok('con wifi, las nuevas del estilo que usa se bajan solas y avisa', Y.tengo().includes('t1-gym-nueva-uno') && !Y.tengo().includes('t1-hiit-nueva-dos') && a.ev(`__toast.filter(x=>/1 canción nueva/.test(x)).length`) === 1, Y.tengo().join() + ' · ' + a.ev('__toast.join()'));
  ok('las de antes siguen', Y.tengo().filter(x => /^t0-gym/.test(x)).length === GYM); await a.cerrar(); }

// 7 · cada versión ve lo suyo
{ const v = a0 => a0; const X = mundo({ cat: { v: 1, retiradas: [], canciones: [Object.assign({}, T1[0], { desde: '2.0.1' }), T1[1], Object.assign({}, T1[0], { id: 't1-gym-otra', r: 't1/gym/otra.m4a', desde: '9.0' })] } });
  const a = await abrir(X, {}, 'musCfg().gym=true; musCfg().auto=true; musCfg().modo="siempre";'); await pasa(a, 40000); const ids = a.ev(`MUSICA.canciones.map(x=>x.id).join()`);
  ok('una versión vieja no ve las canciones que piden otra más nueva', !ids.includes('t1-gym-nueva-uno') && !ids.includes('t1-gym-otra') && ids.includes('t1-hiit-nueva-dos'), ids.slice(-200));
  const c = JSON.parse(a.ev(`JSON.stringify([musVersionOk('2.0','2.0'),musVersionOk('2.0.1','2.0'),musVersionOk('2.0.1','2.0.1'),musVersionOk('2.1','2.0.9'),musVersionOk('2.0','2.10'),musVersionOk('2.9','2.10'),musVersionOk('x','2.0'),musVersionOk(null,'2.0')])`));
  ok('comparación de versiones', c.join() === 'true,false,true,false,true,true,false,true', c.join());
  // la misma persona actualiza: aparece sin tocar nada
  a.ev(`musUnir({canciones:[]})`); ok('listas raras no rompen nada', a.ev(`(()=>{ const n=MUSICA.canciones.length; [null,1,'x',{},{canciones:'a'},{canciones:[null,{},{id:'t1-gym-<img>',t:'x',g:'gym',d:100,b:1e6,r:'t1/gym/x.m4a'},{id:'t1-gym-a',t:'x',g:'gym',d:100,b:1e6,r:'../../x.m4a'},{id:'t1-gym-b',t:'x',g:'hiit',d:100,b:1e6,r:'t1/gym/b.m4a'},{id:'t1-gym-c',t:'x',g:'gym',d:100,b:1e9,r:'t1/gym/c.m4a'}]}].forEach(musUnir); return MUSICA.canciones.length===n; })()`)); await a.cerrar(); }

// 8 · retirar una canción, archivos dañados y fallos
{ const id = 't0-gym-last-set', X = mundo({ cat: { v: 1, canciones: [], retiradas: [id, 't0-yoga-sunrise-flow'] } }); X.M.set('LIBRARY_NO_CLOUD:musica/' + id + '.m4a', BASE.find(x => x.id === id).b); X.M.set('LIBRARY_NO_CLOUD:musica/t0-gym-gym-beast-mode.m4a', 1234); X.M.set('LIBRARY_NO_CLOUD:musica/t9-gym-desconocida.m4a', 5000000);
  const a = await abrir(X, {}, 'musCfg().gym=true; musCfg().auto=true;'); await pasa(a, 40000);
  ok('una canción retirada deja de ofrecerse y se borra; la de yoga no se puede retirar', !X.tengo().includes(id) && !a.ev(`musLista('gym').some(x=>x.id==='${id}')`) && a.ev(`musLista('yoga').length`) === 5, X.tengo().join());
  ok('un archivo que no pesa lo que debe se borra y se vuelve a bajar', X.M.get('LIBRARY_NO_CLOUD:musica/t0-gym-gym-beast-mode.m4a') === BASE.find(x => /beast/.test(x.id)).b);
  ok('un archivo que no está en la lista no se toca (la lista puede faltar un rato)', X.tengo().includes('t9-gym-desconocida'));
  // al reproducir falla el archivo: se borra y sigue con otra
  await empieza(a); const act = a.ev('MUS.act'); a.ev(`MUS.a.dispatchEvent(new Event('error'))`); await pasa(a, 2000); ok('si un archivo no se puede leer, pasa a otra canción y lo borra', a.ev('MUS.on') && a.ev('MUS.act') !== act && !X.tengo().includes(act), act + '→' + a.ev('MUS.act'));
  await a.cerrar(); }
{ const X = mundo(); BASE.filter(x => x.g === 'gym').slice(0, 1).forEach(x => X.corta.add(x.r)); const a = await abrir(X, {}, 'musCfg().gym=true; musCfg().auto=true;'); await pasa(a, 40000);
  ok('una descarga cortada nunca se guarda', X.tengo().length === GYM - 1 && X.restos().length === 0, X.tengo().length + ' ' + X.restos().join()); X.corta.clear(); a.ev('A.musBajarTodas()'); await pasa(a, 5000); ok('y a mano se completa', X.tengo().length === TOT, X.tengo().length); await a.cerrar(); }
{ const X = mundo({ pages: false }); const a = await abrir(X, {}, 'musCfg().gym=true; musCfg().auto=true;'); await pasa(a, 40000); ok('si la primera dirección no responde, usa la segunda', X.tengo().length === GYM && X.bajadas.some(u => /raw\.githubusercontent/.test(u)), X.tengo().length); await a.cerrar(); }
{ const X = mundo(); let n = 0; X.alBajar = async () => { if (++n === 3) X.red = 'datos'; }; const a = await abrir(X, {}); a.ev(`A.ajGrupo('musica')`); await tick(60); a.ev('A.musBajarTodas()'); await pasa(a, 5000);
  ok('pedida a mano con wifi: si el wifi se corta, para y no gasta datos', X.tengo().length === 3 && /Se cortó el wifi/.test(a.ev('__toast.join()')), X.tengo().length + ' ' + a.ev('__toast.join()')); await a.cerrar(); }
{ const X = mundo(); let n = 0; const a = await abrir(X, {}); X.alBajar = async () => { if (++n === 4) a.ev('A.musDetener()'); }; a.ev(`A.ajGrupo('musica')`); await tick(60); a.ev('A.musBajarTodas()'); await pasa(a, 5000); ok('«Detener» para después de la que está bajando', X.tengo().length === 4, X.tengo().length); await a.cerrar(); }
{ const X = mundo({ red: 'no' }); const a = await abrir(X, {}); a.ev(`A.ajGrupo('musica')`); await tick(60); a.ev('A.musBajarTodas()'); await pasa(a, 3000); ok('sin internet: lo dice y no se queda descargando', /Sin conexión/.test(a.ev('__toast.join()')) && !a.ev('MUSD.corre') && /Descargar todas/.test(a.ev(`document.querySelector('#layers').textContent`)), a.ev('__toast.join()')); await a.cerrar(); }

// 9 · borrar: no vuelve sola; a mano sí
{ const X = mundo(); const a = await abrir(X, {}, 'musCfg().gym=true; musCfg().auto=true;'); await pasa(a, 40000); a.ev(`A.ajGrupo('musica')`); await tick(60); a.ev(`A.musBorrarUna('t0-gym-last-set')`); await tick(60);
  ok('borrar una', X.tengo().length === GYM - 1 && !X.tengo().includes('t0-gym-last-set')); a.ev('MUSD.auto=0; musPrevia(true)'); await pasa(a, 5000); ok('lo borrado no vuelve solo con wifi', X.tengo().length === GYM - 1, X.tengo().length);
  a.ev('A.musBorrarTodas()'); const m = modal(a); await pasa(a, 1000); await toca(a, 'Borrar'); await pasa(a, 1000); // con Liquid Glass el aviso es una alerta nativa: no hay ventana con texto que leer; se comprueba que la alerta salió
  ok('borrar todas pide confirmar y dice cuánto libera', GLASS ? a.ev('window.__GLASS.avisos') > 0 : /¿Borrar la música descargada\?/.test(m) && /MB/.test(m) && X.tengo().length === 0, m + X.tengo().length);
  a.ev('MUSD.auto=0; musPrevia(true)'); await pasa(a, 5000); await empieza(a); await pasa(a, 3000); ok('tras borrar todas, ni con wifi ni al entrenar se vuelven a bajar solas', X.tengo().length === 0 && !modal(a), X.tengo().length + modal(a)); await acaba(a);
  a.ev(`A.ajGrupo('musica'); A.musBajarTodas()`); await pasa(a, 5000); ok('a mano, vuelven', X.tengo().length === TOT, X.tengo().length); await a.cerrar(); }

// 10 · otra música sonando: no se pone encima, pero la descarga sigue siendo posible
{ otra = true; const X = mundo(); const a = await abrir(X, {}, 'musCfg().gym=true; musCfg().auto=true;'); await empieza(a); ok('si ya suena otra música, la de PandarIA espera', !a.ev('MUS.on') && a.ev('MUS.otra')); await a.cerrar(); otra = false; }

// 11 · reproductor y Ajustes en los tres idiomas, sin nada en español en los otros
for (const [l, si, no] of [['es', ['Descargar 9 canciones', 'La música de yoga viene con la app', 'Descargar todas · 27,6 MB'], []], ['en', ['Download 9 songs', 'Yoga music comes with the app', 'Download all · 27,6 MB'], ['Descargar', 'canciones', 'Temporada']], ['pt', ['Baixar 9 músicas', 'A música de yoga vem com o app', 'Baixar todas · 27,6 MB'], ['Descargar', 'canciones', 'Borrar']]]) {
  const X = mundo({ red: 'datos' }); const a = await abrir(X, {}, `musCfg().gym=true; musCfg().pide=MUSICA.canciones.map(x=>x.id);`); a.ev(`A.setLang('${l}'); MODALS.length=0; renderModals();`); await empieza(a);
  a.ev(`(()=>{ MUS.win=true; musVentana(true,{left:10,bottom:60}); })()`); const w1 = a.ev(`document.getElementById('pfMusWin').textContent`); a.ev(`S.active=null; LAYERS.length=0; A.ajGrupo('musica')`); await tick(60); const w2 = a.ev(`document.querySelector('#layers').textContent`);
  ok(`${l}: reproductor y Ajustes`, w1.includes(si[0]) && w2.includes(si[1]) && w2.replace(/(\d)[.,](\d) MB/g, '$1,$2 MB').includes(si[2]) && !no.some(x => (w1 + w2).includes(x)), w1 + ' ||| ' + w2.slice(0, 900));
  ok(`${l}: sin emojis ni texto cortado`, !/\p{Extended_Pictographic}/u.test(w1 + w2) && !/…/.test(w1 + w2), w1); ok(`${l}: sin errores`, !a.errores.length, a.errores.join(' | ')); await a.cerrar(); }

// 10 · los cuatro casos del gym (Eddy, 24 dic, 11:40): con las automáticas encendidas, al haber wifi se baja siempre
{ const X = mundo({ red: 'datos' }); const a = await abrir(X, {}, 'musCfg().gym=true; musCfg().auto=true; musCfg().preg1=1;'); await pasa(a, 40000); ok('abre con datos: no baja nada', !X.bajadas.length); await X.cambia('wifi'); await pasa(a, 8000);
  ok('caso 1 · abre con datos y el wifi entra a los pocos segundos: se baja', X.tengo().length === GYM, X.tengo().length); await a.cerrar(); }
{ const X = mundo({ red: 'datos' }); const a = await abrir(X, {}, 'musCfg().gym=true; musCfg().auto=true; musCfg().preg1=1;'); await pasa(a, 5000); await empieza(a); ok('empieza con datos y sin pregunta pendiente', !modal(a) && !X.bajadas.length, modal(a)); await X.cambia('wifi'); await pasa(a, 9000);
  ok('caso 2 · el wifi entra a mitad del entreno: se baja y suena', X.tengo().length === GYM && a.ev('MUS.on'), X.tengo().length + ' ' + a.ev('MUS.on')); await a.cerrar(); }
{ const X = mundo(); X.M.set('LIBRARY_NO_CLOUD:musica/t0-gym-last-set.m4a', BASE.find(x => /last-set/.test(x.id)).b); const a = await abrir(X, {}, 'musCfg().auto=true;'); await pasa(a, 30000); ok('sin «Con música» no baja', X.tengo().length === 1, X.tengo().length); await empieza(a);
  a.ev(`MUS.win=true; musVentana(true,{left:20,top:20,right:60,bottom:60}); document.querySelector('[data-mus-a="play"]').click()`); await pasa(a, 5000); ok('caso 3 · toca la música en el entreno sin haber elegido «Con música»: cuenta como usarla y se bajan las demás', X.tengo().length === GYM && a.ev('MUS.on'), X.tengo().length + ' ' + a.ev('MUS.on')); await a.cerrar(); }
{ const X = mundo(); otra = true; const a = await abrir(X, {}, 'musCfg().gym=true; musCfg().auto=true;'); await empieza(a); await pasa(a, 6000); ok('caso 4 · ya sonaba otra música: la de PandarIA se baja sin sonar encima', X.tengo().length === GYM && !a.ev('MUS.on'), X.tengo().length + ' ' + a.ev('MUS.on')); otra = false; await a.cerrar(); }
// 11 · los interruptores
{ const X = mundo(); let a = await abrir(X, {}, 'musCfg().gym=true;'); await pasa(a, 40000); ok('apagadas de entrada: con wifi no baja nada solo', !X.bajadas.length); await empieza(a); const m = modal(a);
  ok('con wifi y sin canciones también pregunta, una vez, sin hablar de datos', /¿Descargar la música\?/.test(m) && !/datos móviles/.test(m), m); ok('«con datos» no se puede encender sin el primero', a.ev(`(()=>{A.musDl('autoDatos');return !musCfg().autoDatos && document.querySelectorAll('#musDlBox [disabled]').length===1})()`));
  a.ev(`A.musDl('auto')`); a.ev(`A.musDl('autoDatos')`); ok('se encienden ahí mismo, sin cerrar la ventana', a.ev(`musCfg().auto&&musCfg().autoDatos&&document.querySelectorAll('#musDlBox .toggle.on').length===2&&!!document.querySelector('#modals .modal')`));
  await toca(a, 'Ahora no'); await pasa(a, 5000); ok('con las automáticas encendidas, «Ahora no» deja que se bajen solas y suena', X.tengo().length === GYM && a.ev('MUS.on'), X.tengo().length); a.ev(`A.musDl('auto')`); ok('al apagar el primero se apaga el de datos', a.ev('!musCfg().auto&&!musCfg().autoDatos')); await a.cerrar(); }
{ const X = mundo({ red: 'datos' }); const a = await abrir(X, {}, 'musCfg().gym=true; musCfg().auto=true; musCfg().autoDatos=true;'); await pasa(a, 40000); ok('automáticas con datos: baja sin wifi y sin preguntar', X.tengo().length === GYM && !modal(a), X.tengo().length); await a.cerrar(); }
{ const X = mundo(); let n = 0; X.alBajar = async () => { if (++n === 3) X.red = 'datos'; }; const a = await abrir(X, {}, 'musCfg().gym=true; musCfg().auto=true;'); await pasa(a, 40000); const k = X.tengo().length; ok('automática con wifi que se corta: para y no gasta datos', k === 3, k); X.alBajar = null; await X.cambia('wifi'); await pasa(a, 8000); ok('y sigue sola al volver el wifi', X.tengo().length === GYM, X.tengo().length); await a.cerrar(); }
for (const l of ['en', 'pt']) { const X = mundo(); const a = await abrir(X, {}, `musCfg().gym=true; A.setLang('${l}');`); await empieza(a); const m = modal(a); a.ev(`MODALS.length=0;renderModals();A.ajGrupo('musica')`); await tick(60); const j = a.ev(`document.querySelector('#layers').textContent`); const t = { en: /Automatic downloads on mobile data/, pt: /Downloads automáticos com dados/ }[l]; ok(`${l}: pregunta y Ajustes con los dos interruptores`, t.test(m) && t.test(j) && !/Descargas|Ahora no/.test(m), m); await a.cerrar(); }

console.log(res.join('\n')); console.log(mal ? `\n✗ ${mal} fallos` : `\n✓ Todo correcto (${res.length})`); process.exit(mal ? 1 : 0);
