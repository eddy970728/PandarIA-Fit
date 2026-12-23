// 2.0 · Batería 5, entrega 1 · el guardado en archivos dentro de la app instalada (native.js con un Filesystem simulado):
// - iPhone guarda en la carpeta Library de la app y Android en sus datos internos, en «datos/…» y «fotos/…»
// - la mudanza se hace con los archivos de verdad (escribir, leer de vuelta y comparar)
// - si localStorage llega vacío o dañado, native.js recupera primero de estos archivos (antes que de la copia interna)
// - si no hay archivos, sigue la copia interna y, como último recurso, la copia «antes de la 2.0» que dejó la 1.15.1
// - «Borrar todos los datos» borra todo eso
// Uso: node tests/b5-nativo-24.mjs (corre Android y iPhone)
import { spawnSync } from 'node:child_process';
if (!process.env.HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone', { PLAT: 'ios', NATIVO: '1' }]]) {
    const r = spawnSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, ...env, HIJO: '1' }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    console.log(`— ${nombre}\n` + (r.stdout || '').trim() + (r.status ? '\n' + (r.stderr || '').slice(-800) : ''));
    if (r.status !== 0 || !/✓ Todo correcto/.test(r.stdout || '')) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataformas con fallos` : '\n✓ Todo correcto · guardado en archivos de la app instalada (Android e iPhone)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, IOS } = await import('./sim/app.mjs');
const KEY = 'pandaria-fit-v1', T0 = Date.UTC(2026, 11, 23, 10, 0, 0);
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + String(x || '').slice(0, 300)}`); if (!c) mal++; };
const tick = async (n = 12) => { for (let i = 0; i < n; i++) await new Promise(r => setImmediate(r)); };
// Filesystem simulado: un mapa «directorio:ruta» → texto, con las llamadas anotadas
function fsFalso(M = new Map()) {
  const log = [];
  const k = o => o.directory + ':' + o.path;
  return { M, log,
    readFile: async o => { log.push(['leer', o.directory, o.path]); if (!M.has(k(o))) throw new Error('File does not exist'); return { data: M.get(k(o)) }; },
    writeFile: async o => { log.push(['escribir', o.directory, o.path, !!o.recursive, o.encoding]); M.set(k(o), String(o.data)); return { uri: k(o) }; },
    deleteFile: async o => { log.push(['borrar', o.directory, o.path]); if (!M.has(k(o))) throw new Error('File does not exist'); M.delete(k(o)); return {}; },
    stat: async o => { if (!M.has(k(o))) throw new Error('File does not exist'); return { type: 'file' }; },
    readdir: async o => ({ files: [...M.keys()].filter(x => x.startsWith(o.directory + ':') && !x.slice(o.directory.length + 1).includes('/')).map(x => ({ name: x.slice(o.directory.length + 1) })) }),
    mkdir: async () => ({}) };
}
async function abrir(F, storage = {}) {
  const a = await abrirApp({ t0: T0, storage, antes: w => { const old = w.Capacitor.Plugins; w.Capacitor.Plugins = new Proxy({}, { get: (t, k) => k === 'Filesystem' ? F : old[k] });
    // lo que se escribe en localStorage (la app instalada recarga tras recuperar; jsdom no recarga, así que se mira lo escrito)
    w.__escr = []; const set = w.Storage.prototype.setItem; w.Storage.prototype.setItem = function (k, v) { if (k === KEY) w.__escr.push(String(v)); return set.call(this, k, v); }; } });
  await tick(); a.avanzar(500); await tick();
  return a;
}
const DIR = IOS ? 'LIBRARY' : 'DATA';
const datosApp = a => { const d = JSON.parse(a.ev('datosJSON()')); delete d.settings.tVisto; delete d.settings.edadDesde; return d; };
const igual = (x, y) => JSON.stringify(orden(x)) === JSON.stringify(orden(y));
function orden(x) { if (Array.isArray(x)) return x.map(orden); if (x && typeof x === 'object') { const o = {}; for (const k of Object.keys(x).sort()) if (x[k] !== undefined) o[k] = orden(x[k]); return o; } return x; }

// 1 · un usuario con datos se muda a los archivos de la app
const F = fsFalso();
const a = await abrir(F);
a.ev(`(()=>{ S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'Eddy',age:30,height:178,weight:80,sex:'h'}); const D=864e5;
  for (let d=60; d>=1; d--){ const t=Date.now()-d*D; S.sessions.push({id:'s'+d,start:t-36e5,end:t,items:[{exId:'sentadilla',sets:[{kg:60,reps:10,done:true}]}]}); }
  save(true); })()`);
a.avanzar(500); await tick();
ok('native.js pone el almacén de archivos de la app (' + (IOS ? 'iPhone' : 'Android') + ')', a.ev('!!(window.PFArchivos&&PFArchivos.ok)') && a.ev('PFArchivos.tipo') === (IOS ? 'ios' : 'android'));
await a.ev('almArrancar()'); await tick(30); await a.ev('ALM.cola'); await tick(30);
const st = a.ev('PF_almacen()');
ok('mudanza hecha con el Filesystem de la app', st.migrado && st.fondo === (IOS ? 'ios' : 'android') && st.archivos >= 3, JSON.stringify(st));
const escr = F.log.filter(x => x[0] === 'escribir' && /^(datos|fotos)\//.test(x[2]));
ok(`todo en la carpeta ${IOS ? 'Library (iPhone)' : 'de datos internos (Android)'}, con carpetas creadas y en texto UTF-8`, escr.length >= 4 && escr.every(x => x[1] === DIR && x[3] === true && x[4] === 'utf8'), JSON.stringify(escr.slice(0, 3)));
ok('copia de rescate y los dos índices en su sitio', F.M.has(DIR + ':datos/rescate-1.15.json') && (F.M.has(DIR + ':datos/indice.a') || F.M.has(DIR + ':datos/indice.b')));
ok('cada archivo se vuelve a leer después de escribirlo (comprobado)', escr.every(e => F.log.some((x, i) => x[0] === 'leer' && x[2] === e[2] && i > F.log.indexOf(e))));
ok('sin errores al mudarse', !a.errores.length, a.errores.join(' | '));
a.ev('save(true)'); a.avanzar(4000); await tick(30); await a.ev('ALM.cola'); await tick(10);
const esperado = datosApp(a);
const lsDe = x => { const o = {}; for (let i = 0; i < x.w.localStorage.length; i++) { const k = x.w.localStorage.key(i); o[k] = x.w.localStorage.getItem(k); } return o; };
const ls = lsDe(a); await a.cerrar();

// 2 · localStorage vacío: native.js recupera primero de los archivos (y no de la copia interna, que aquí es más vieja)
{
  F.M.set('DATA:pandaria-backup.json', JSON.stringify({ routines: [], sessions: [], settings: { onboarded: true, vieja: 1 } }));
  const sin = Object.assign({}, ls); delete sin[KEY];
  const b = await abrir(F, sin); await tick(30);
  const raw = b.w.__escr[0]; let d = null; try { d = JSON.parse(raw); } catch (e) {}
  ok('localStorage vacío: se recupera de los archivos de datos (no de la copia interna más vieja)', d && d.sessions && d.sessions.length === 60 && !(d.settings && d.settings.vieja) && b.w.sessionStorage.getItem('pf-restored') === '1', raw && raw.slice(0, 120));
  ok('lo recuperado es exactamente lo guardado', d && igual((() => { const x = JSON.parse(JSON.stringify(d)); delete x.settings.tVisto; delete x.settings.edadDesde; return x; })(), esperado));
  await b.cerrar();
}
// 3 · localStorage dañado: lo mismo (y el texto dañado queda aparte)
{
  const dan = Object.assign({}, ls, { [KEY]: ls[KEY].slice(0, 300) });
  const b = await abrir(F, dan); await tick(30);
  const raw = b.w.__escr.find(x => { try { JSON.parse(x); return true; } catch (e) { return false; } }); let d = null; try { d = JSON.parse(raw); } catch (e) {}
  ok('localStorage dañado: se recupera de los archivos y el texto dañado queda en «-rescate»', d && d.sessions && d.sessions.length === 60 && (b.w.localStorage.getItem(KEY + '-rescate') || '').length === 300);
  await b.cerrar();
}
// 4 · sin archivos: la copia interna; sin copia interna: la copia «antes de la 2.0» de la 1.15.1
{
  const G = fsFalso(); G.M.set('DATA:pandaria-antes-2.0.json', JSON.stringify({ routines: [], sessions: [{ id: 'z', start: T0 - 9e6, end: T0 - 5e6, items: [] }], settings: { onboarded: true } }));
  const b = await abrir(G, {}); await tick(30);
  let d = null; try { d = JSON.parse(b.w.__escr[0]); } catch (e) {}
  ok('sin archivos ni copia interna: se recupera la copia «antes de la 2.0» de la 1.15.1', d && d.sessions && d.sessions.length === 1 && d.sessions[0].id === 'z');
  await b.cerrar();
}
// 5 · «Borrar todos los datos» borra los archivos de datos, las fotos, el rescate y las copias
{
  const b = await abrir(F, ls); await tick(10); await b.ev('almArrancar()'); await tick(30); await b.ev('ALM.cola'); await tick(30);
  F.M.set('DATA:pandaria-antes-2.0.json', '{}');
  b.ev('A.wipeData()'); b.avanzar(300); { const fu = b.w.document.querySelector('#fundM [data-a="cbm"]'); if (fu) { fu.click(); b.avanzar(400); await tick(10); } } const btn = b.w.document.querySelector('#modals .scrim:last-child [data-a="cbm"]'); if (btn) btn.click(); b.avanzar(400); await tick(40); await b.ev('ALM.cola'); await tick(40);
  const dbg = b.ev('JSON.stringify({ses:S.sessions.length, on:S.settings.onboarded, diag:ALM.diag.slice(-3), mig:ALM.migrado, modals:MODALS.length})');
  const quedan = [...F.M.keys()].filter(k => /:(datos|fotos)\//.test(k) || /pandaria-antes/.test(k));
  let bk = null; try { bk = JSON.parse(F.M.get('DATA:pandaria-backup.json') || 'null'); } catch (e) {}
  ok('«Borrar todos los datos» borra los archivos de datos, el rescate y las copias (la copia interna, si se vuelve a escribir, ya va vacía)', !!btn && quedan.length === 0 && (!bk || !(bk.sessions || []).length), quedan.length + ' archivos · ' + dbg);
  await b.cerrar();
}
console.log(res.join('\n'));
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(mal ? 1 : 0);
