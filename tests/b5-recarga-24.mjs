// 2.0 · Batería 5 · 23 dic (auditoría de combos, semilla 24, Q057): al recuperar los datos, native.js escribe lo recuperado en
// localStorage y RECARGA la app. Al recargar, el WebView avisa «pagehide» y la app, que todavía estaba abierta vacía (con la
// bienvenida), guardaba su estado vacío encima de lo recuperado: tras la recarga la app abría vacía, ya no recuperaba nada
// (localStorage ya no estaba vacío) y lo siguiente que guardase pisaría los archivos y la copia interna buenos.
// Las pruebas de antes miraban lo primero que se escribía, no lo que quedaba al recargar. Esta prueba hace la recarga entera:
// pagehide, los guardados pendientes y abrir otra vez con lo que quedó en localStorage, por cada camino de recuperación.
// Uso: node tests/b5-recarga-24.mjs (corre Android y iPhone)
import { spawnSync } from 'node:child_process';
if (!process.env.HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone', { PLAT: 'ios', NATIVO: '1' }]]) {
    const r = spawnSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, ...env, HIJO: '1' }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    console.log(`— ${nombre}\n` + (r.stdout || '').trim() + (r.status ? '\n' + (r.stderr || '').slice(-800) : ''));
    if (r.status !== 0 || !/✓ Todo correcto/.test(r.stdout || '')) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataformas con fallos` : '\n✓ Todo correcto · recuperar y recargar no pierde nada (Android e iPhone)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, IOS } = await import('./sim/app.mjs');
const KEY = 'pandaria-fit-v1', T0 = Date.UTC(2026, 11, 23, 10, 0, 0);
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + String(x || '').slice(0, 400)}`); if (!c) mal++; };
const tick = async (n = 12) => { for (let i = 0; i < n; i++) await new Promise(r => setImmediate(r)); };
function fsFalso(M = new Map()) {
  const k = o => o.directory + ':' + o.path;
  return { M,
    readFile: async o => { if (!M.has(k(o))) throw new Error('File does not exist'); return { data: M.get(k(o)) }; },
    writeFile: async o => { M.set(k(o), String(o.data)); return { uri: k(o) }; },
    deleteFile: async o => { if (!M.has(k(o))) throw new Error('File does not exist'); M.delete(k(o)); return {}; },
    stat: async o => { if (!M.has(k(o))) throw new Error('File does not exist'); return { type: 'file' }; },
    readdir: async o => ({ files: [...M.keys()].filter(x => x.startsWith(o.directory + ':') && !x.slice(o.directory.length + 1).includes('/')).map(x => ({ name: x.slice(o.directory.length + 1) })) }),
    mkdir: async () => ({}) };
}
// sessionStorage sobrevive a la recarga (como en el WebView): se pasa de una apertura a la siguiente
async function abrir(F, storage = {}, ses = {}, t0 = T0) {
  const a = await abrirApp({ t0, storage, antes: w => { const old = w.Capacitor.Plugins; w.Capacitor.Plugins = new Proxy({}, { get: (t, k) => k === 'Filesystem' ? F : old[k] });
    for (const [k, v] of Object.entries(ses)) w.sessionStorage.setItem(k, v);
    w.__recargas = 0; try { Object.defineProperty(w.location, 'reload', { configurable: true, value: () => { w.__recargas++; } }); } catch (e) {} } });
  await tick(); a.avanzar(500); await tick();
  return a;
}
const lsDe = x => { const o = {}; for (let i = 0; i < x.w.localStorage.length; i++) { const k = x.w.localStorage.key(i); o[k] = x.w.localStorage.getItem(k); } return o; };
const ssDe = x => { const o = {}; for (let i = 0; i < x.w.sessionStorage.length; i++) { const k = x.w.sessionStorage.key(i); o[k] = x.w.sessionStorage.getItem(k); } return o; };
// la recarga como en el teléfono: native.js pide recargar → el WebView avisa pagehide (la app guarda) → se abre otra vez
async function recargar(b, F) {
  for (let i = 0; i < 80 && !b.w.sessionStorage.getItem('pf-restored'); i++) { await tick(4); b.avanzar(50); }
  const pedida = b.w.sessionStorage.getItem('pf-restored') === '1';
  b.w.dispatchEvent(new b.w.Event('pagehide')); b.avanzar(300); await tick(20);
  const ls = lsDe(b), ss = ssDe(b), t = b.w.__T, errB = b.errores.slice(); await b.cerrar();   // (los errores de antes de cerrar: al cerrar jsdom, lo que quedaba pendiente ya no tiene página)
  const c = await abrir(F, ls, ss, t + 2000); c.avanzar(4000); await tick(30); c.avanzar(1000); await tick(30);
  return { c, pedida, ls, errB };
}
const resumen = x => JSON.parse(x.ev(`JSON.stringify({ses:S.sessions.length, med:S.measures.length, on:!!(S.settings&&S.settings.onboarded), ids:S.sessions.map(s=>s.id).sort().join(',')})`));

// 1 · un usuario con datos, ya mudado a los archivos (y con su copia interna)
const F = fsFalso();
const a = await abrir(F);
a.ev(`(()=>{ S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'Eddy',age:30,height:178,weight:80,sex:'h'}); const D=864e5;
  for (let d=45; d>=1; d--){ const t=Date.now()-d*D; S.sessions.push({id:'s'+d,start:t-36e5,end:t,items:[{exId:'sentadilla',sets:[{kg:60,reps:10,done:true}]}]}); }
  S.measures.push({t:Date.now()-2*D, weight:80.4}); save(true); })()`);
a.avanzar(500); await tick();
await a.ev('almArrancar()'); await tick(30); await a.ev('ALM.cola'); await tick(30);
a.ev('save(true)'); a.avanzar(4000); await tick(30); await a.ev('ALM.cola'); await tick(10);
const esperado = resumen(a);
ok('punto de partida: 45 entrenos, un pesaje y los archivos mudados', esperado.ses === 45 && esperado.med === 1 && esperado.on && a.ev('ALM.migrado'), JSON.stringify(esperado));
const ls0 = lsDe(a); await a.cerrar();
const sinLS = Object.assign({}, ls0); delete sinLS[KEY];
const archivosBuenos = () => [...F.M.entries()].filter(([k]) => /:datos\//.test(k));
const copia = new Map(F.M);

// 2 · localStorage borrado por el sistema → recupera de los archivos, recarga, y tras recargar está todo (y los archivos intactos)
for (const [nombre, prep] of [
  ['de los archivos', () => {}],
  ['de la copia interna (sin archivos de datos)', G => { for (const k of [...G.M.keys()]) if (/:datos\//.test(k)) G.M.delete(k); G.M.set((IOS ? 'DATA' : 'DATA') + ':pandaria-backup.json', ls0[KEY]); }],
]) {
  const G = fsFalso(new Map(copia)); prep(G);
  const antesF = JSON.stringify([...G.M.entries()].filter(([k]) => /:datos\/|pandaria-backup/.test(k)).sort());
  const b = await abrir(G, sinLS);
  const { c, pedida, ls, errB } = await recargar(b, G);
  const r = resumen(c); let d = null; try { d = JSON.parse(ls[KEY] || 'null'); } catch (e) {}
  ok(`localStorage borrado, recupera ${nombre}: native.js pide recargar`, pedida);
  ok(`… lo que queda en localStorage al recargar son tus datos, no la app vacía`, d && (d.sessions || []).length === 45 && d.settings && d.settings.onboarded, d ? `${(d.sessions || []).length} entrenos, onboarded ${!!(d.settings && d.settings.onboarded)}` : 'nada');
  ok(`… tras recargar abre con todo (45 entrenos, el pesaje, sin bienvenida)`, r.ses === 45 && r.med === 1 && r.on && r.ids === esperado.ids, JSON.stringify(r));
  await tick(30); try { await c.ev('ALM.cola'); } catch (e) {} c.avanzar(5000); await tick(30);
  const despF = JSON.stringify([...G.M.entries()].filter(([k]) => /:datos\/|pandaria-backup/.test(k)).sort());
  const r2 = resumen(c);
  ok(`… y los archivos y la copia interna siguen con tus datos`, r2.ses === 45 && (despF === antesF || (() => { const bk = G.M.get('DATA:pandaria-backup.json'); try { return JSON.parse(bk).sessions.length === 45; } catch (e) { return false; } })()), JSON.stringify(r2));
  ok(`… sin errores`, ![...errB, ...c.errores].filter(e => !/Not implemented: navigation/.test(e)).length, [...errB, ...c.errores].join(' | '));
  await c.cerrar();
}
// 3 · localStorage dañado → igual (el texto dañado queda en «-rescate»)
{
  const G = fsFalso(new Map(copia));
  const b = await abrir(G, Object.assign({}, ls0, { [KEY]: ls0[KEY].slice(0, 300) }));
  const { c, ls } = await recargar(b, G); const r = resumen(c);
  ok('localStorage dañado: tras recuperar y recargar abre con todo', r.ses === 45 && r.on && (ls[KEY + '-rescate'] || '').length === 300, JSON.stringify(r));
  await c.cerrar();
}
// 4 · lo de siempre sigue igual: con localStorage sano no se recarga nada y pagehide guarda lo último
{
  const G = fsFalso(new Map(copia));
  const b = await abrir(G, ls0); await tick(30);
  b.ev(`S.sessions.push({id:'nuevo',start:Date.now()-9e5,end:Date.now(),items:[]}); save();`);
  b.w.dispatchEvent(new b.w.Event('pagehide'));
  let d = null; try { d = JSON.parse(b.w.localStorage.getItem(KEY)); } catch (e) {}
  ok('con localStorage sano no se pide recargar, y al salir (pagehide) se guarda lo último', !b.w.__recargas && !b.w.sessionStorage.getItem('pf-restored') && d && d.sessions.length === 46);
  await b.cerrar();
}
// 5 · (25 dic) el sistema cerró la app justo al salir: localStorage quedó en lo de antes y los archivos tienen lo último → native.js lo pone y recarga una vez
for (const falla of [false, true]) {
  const KN = KEY + '-n', G = fsFalso(new Map(copia)); const b0 = await abrir(G, ls0); await b0.ev('almArrancar()'); await tick(30);
  const vieja = lsDe(b0);
  b0.ev(`S.sessions.push({id:'ultimo',start:Date.now()-9e5,end:Date.now(),items:[]}); save(true);`); b0.avanzar(4000); await tick(30); await b0.ev('ALM.cola'); await tick(10); await b0.cerrar();
  const b = await abrir(G, vieja); for (let i = 0; i < 80 && !b.w.__recargas && !b.w.sessionStorage.getItem('pf-nuevo'); i++) { await tick(4); b.avanzar(20); }
  ok('cierre justo al salir: pide recargar con lo último', !!b.w.sessionStorage.getItem('pf-nuevo') && b.ev('window.PF_RECARGANDO===true'));
  b.w.dispatchEvent(new b.w.Event('pagehide')); b.avanzar(300); await tick(20);
  const ls = lsDe(b), ss = ssDe(b); await b.cerrar(); if (falla) ls[KN] = vieja[KN];   // (como si el número no se hubiera podido escribir)
  const c = await abrir(G, ls, ss); for (let i = 0; i < 20; i++) { await tick(4); c.avanzar(50); }
  const r = resumen(c); ok(`… tras recargar está lo último (${r.ses}) y no vuelve a recargar${falla ? ', aunque el número no se guardara' : ''}`, r.ses === 46 && /ultimo/.test(r.ids) && !c.ev('window.PF_RECARGANDO===true'), JSON.stringify(r));
  ok('… sin avisar de una recuperación', !/Recuperamos tus datos/.test(c.texto()));
  await c.cerrar();
}
console.log(res.join('\n'));
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(mal ? 1 : 0);
