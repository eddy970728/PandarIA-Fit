// 1.15.2 (auditoría del 23 dic): al recuperar los datos de la copia interna, native.js escribe lo recuperado en localStorage y
// RECARGA la app. Al recargar, el WebView avisa «pagehide» (y la página deja de estar visible) y la app, abierta vacía con la
// bienvenida, guardaba su estado vacío encima de lo recuperado: tras la recarga abría vacía y, al día siguiente, la copia interna
// también se perdía. Esta prueba hace la recarga entera (pagehide, visibilidad y guardados pendientes) y abre otra vez con lo que
// QUEDÓ en localStorage. Uso: node tests/recarga-1152.mjs (corre Android y iPhone)
import { spawnSync } from 'node:child_process';
if (!process.env.HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone', { PLAT: 'ios', NATIVO: '1' }]]) {
    const r = spawnSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, ...env, HIJO: '1' }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    console.log(`— ${nombre}\n` + (r.stdout || '').trim() + (r.status ? '\n' + (r.stderr || '').slice(-800) : ''));
    if (r.status !== 0 || !/✓ Todo correcto/.test(r.stdout || '')) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataformas con fallos` : '\n✓ Todo correcto · recuperar la copia interna y recargar no pierde nada (Android e iPhone)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp } = await import('./sim/app.mjs');
const KEY = 'pandaria-fit-v1', T0 = Date.UTC(2026, 11, 23, 10, 0, 0), D = 864e5;
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + String(x || '').slice(0, 400)}`); if (!c) mal++; };
const tick = async (n = 12) => { for (let i = 0; i < n; i++) await new Promise(r => setImmediate(r)); };
function fsFalso(M = new Map()) {
  const k = o => o.directory + ':' + o.path;
  return { M,
    readFile: async o => { if (!M.has(k(o))) throw new Error('File does not exist'); return { data: M.get(k(o)) }; },
    writeFile: async o => { M.set(k(o), String(o.data)); return { uri: k(o) }; },
    deleteFile: async o => { if (!M.has(k(o))) throw new Error('File does not exist'); M.delete(k(o)); return {}; },
    stat: async o => { if (!M.has(k(o))) throw new Error('File does not exist'); return { type: 'file' }; },
    readdir: async o => ({ files: [...M.keys()].filter(x => x.startsWith(o.directory + ':')).map(x => ({ name: x.slice(o.directory.length + 1) })) }),
    mkdir: async () => ({}) };
}
async function abrir(F, storage = {}, ses = {}, t0 = T0) {
  const a = await abrirApp({ t0, storage, antes: w => { const old = w.Capacitor.Plugins; w.Capacitor.Plugins = new Proxy({}, { get: (t, k) => k === 'Filesystem' ? F : old[k] });
    for (const [k, v] of Object.entries(ses)) w.sessionStorage.setItem(k, v); } });
  await tick(); a.avanzar(500); await tick();
  return a;
}
const lsDe = x => { const o = {}; for (let i = 0; i < x.w.localStorage.length; i++) { const k = x.w.localStorage.key(i); o[k] = x.w.localStorage.getItem(k); } return o; };
const ssDe = x => { const o = {}; for (let i = 0; i < x.w.sessionStorage.length; i++) { const k = x.w.sessionStorage.key(i); o[k] = x.w.sessionStorage.getItem(k); } return o; };
const resumen = x => JSON.parse(x.ev(`JSON.stringify({ses:S.sessions.length, med:S.measures.length, on:!!(S.settings&&S.settings.onboarded), ids:S.sessions.map(s=>s.id).sort().join(',')})`));
// la recarga como en el teléfono: native.js pide recargar → el WebView avisa (la app guarda) → se abre otra vez con lo que quedó
async function recargar(b, F) {
  for (let i = 0; i < 80 && !b.w.sessionStorage.getItem('pf-restored'); i++) { await tick(4); b.avanzar(50); }
  const pedida = b.w.sessionStorage.getItem('pf-restored') === '1';
  try { Object.defineProperty(b.w.document, 'hidden', { configurable: true, get: () => true }); } catch (e) {}
  b.w.document.dispatchEvent(new b.w.Event('visibilitychange')); b.w.dispatchEvent(new b.w.Event('pagehide')); b.avanzar(300); await tick(20);
  const ls = lsDe(b), ss = ssDe(b), t = b.w.__T, errB = b.errores.slice(); await b.cerrar();
  const c = await abrir(F, ls, ss, t + 2000); c.avanzar(8000); await tick(30); c.avanzar(2000); await tick(30);
  return { c, pedida, ls, errB };
}
// 1 · un usuario con datos y su copia interna
const a = await abrir(fsFalso());
a.ev(`(()=>{ S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'Eddy',age:30,height:178,weight:80,sex:'h'});
  for (let d=45; d>=1; d--){ const t=Date.now()-d*${D}; S.sessions.push({id:'s'+d,start:t-36e5,end:t,items:[{exId:'sentadilla',sets:[{kg:60,reps:10,done:true}]}]}); }
  S.measures.push({date:Date.now()-2*${D}, weight:80.4}); save(true); })()`);
a.avanzar(500); await tick();
const esperado = resumen(a), ls0 = lsDe(a); await a.cerrar();
ok('punto de partida: 45 entrenos y un pesaje', esperado.ses === 45 && esperado.med === 1 && esperado.on, JSON.stringify(esperado));
const sinLS = Object.assign({}, ls0); delete sinLS[KEY];
const conCopia = () => fsFalso(new Map([['DATA:pandaria-backup.json', ls0[KEY]]]));
const copiaBuena = F => { try { return JSON.parse(F.M.get('DATA:pandaria-backup.json')).sessions.length === 45; } catch (e) { return false; } };
const errores = (x, y) => [...x, ...y].filter(e => !/Not implemented: navigation/.test(e));

// 2 · el sistema borró localStorage → recupera de la copia interna, recarga y abre con todo (y la copia sigue buena)
{
  const F = conCopia();
  const b = await abrir(F, sinLS);
  const { c, pedida, ls, errB } = await recargar(b, F); const r = resumen(c);
  let d = null; try { d = JSON.parse(ls[KEY] || 'null'); } catch (e) {}
  ok('localStorage borrado: native.js recupera de la copia interna y pide recargar', pedida);
  ok('… lo que queda en localStorage al recargar son tus datos, no la app vacía', d && (d.sessions || []).length === 45 && d.settings && d.settings.onboarded, d ? `${(d.sessions || []).length} entrenos, onboarded ${!!(d.settings && d.settings.onboarded)}` : 'nada');
  ok('… tras recargar abre con todo (45 entrenos, el pesaje, sin bienvenida)', r.ses === 45 && r.med === 1 && r.on && r.ids === esperado.ids, JSON.stringify(r));
  c.avanzar(10000); await tick(40);
  ok('… y la copia interna sigue con tus datos', copiaBuena(F));
  ok('… sin errores', !errores(errB, c.errores).length, errores(errB, c.errores).join(' | '));
  await c.cerrar();
}
// 3 · localStorage dañado → igual (el texto dañado queda en «-rescate»)
{
  const F = conCopia();
  const b = await abrir(F, Object.assign({}, ls0, { [KEY]: ls0[KEY].slice(0, 300) }));
  const { c, ls } = await recargar(b, F); const r = resumen(c);
  ok('localStorage dañado: tras recuperar y recargar abre con todo', r.ses === 45 && r.on && (ls[KEY + '-rescate'] || '').length === 300, JSON.stringify(r));
  await c.cerrar();
}
// 4 · lo de siempre sigue igual: con localStorage sano no se recarga nada y al salir se guarda lo último
{
  const F = conCopia();
  const b = await abrir(F, ls0); await tick(30);
  b.ev(`S.sessions.push({id:'nuevo',start:Date.now()-9e5,end:Date.now(),items:[]}); save();`);
  b.w.dispatchEvent(new b.w.Event('pagehide'));
  let d = null; try { d = JSON.parse(b.w.localStorage.getItem(KEY)); } catch (e) {}
  ok('con localStorage sano no se pide recargar y al salir (pagehide) se guarda lo último', !b.w.sessionStorage.getItem('pf-restored') && d && d.sessions.length === 46);
  await b.cerrar();
}
console.log(res.join('\n'));
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(mal ? 1 : 0);
