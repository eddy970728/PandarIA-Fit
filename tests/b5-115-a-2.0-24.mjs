// 2.0 · Batería 5 (23 dic) · el camino de todos los usuarios: la app publicada de verdad (1.15, 1.15.1 y 1.15.2, con su propio código)
// con años de datos y fotos actualiza a la 2.0:
//  1. abre con todo, sin perder ni cambiar nada (solo puede añadir lo suyo), con las mismas fotos y sin errores
//  2. lo muda a archivos y, si después el sistema borra localStorage, lo recupera todo de ahí
//  3. si se vuelve a la versión publicada y otra vez a la 2.0 (instalar una versión anterior), tampoco se pierde nada
// El código publicado sale de las ramas v1.15, v1.15.1 y v1.15.2; si no están, esa parte se omite y lo dice.
// Uso: node tests/b5-115-a-2.0-24.mjs   (VERSIONES=v1.15.2 ANIOS=3 FOTOS=20 CAMBIOS=25)
import { spawnSync, execSync } from 'node:child_process';
if (!process.env.B5115_HIJO) { const r = spawnSync(process.execPath, ['--max-old-space-size=3072', new URL(import.meta.url).pathname], { stdio: 'inherit', env: { ...process.env, B5115_HIJO: '1' } }); process.exit(r.status == null ? 1 : r.status); }
const { abrir, prepara, fondo, espera, dif, igual, usarHTML, lsDe, leerDisco, cambio, KEY, sinVisto, datos } = await import('./b5-comun.mjs');
let mal = 0; const ok = (n, c, x) => { console.log(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + String(x || '').slice(0, 400)}`); if (!c) mal++; };
const git = r => { for (const o of ['github', 'origin']) { try { return execSync(`git show ${o}/${r}:www/index.html 2>/dev/null`, { cwd: new URL('..', import.meta.url).pathname, maxBuffer: 64 << 20, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) {} } return null; };
const migrado = async a => { for (let i = 0; i < 600 && !a.ev('!!ALM.migrado'); i++) await espera(50); await a.cola(); return a.ev('!!ALM.migrado'); };
// lo de la versión vieja tiene que estar igual en la nueva (la nueva solo puede añadir)
function contiene(v, n, r = '') { if (v === undefined) return null;
  if (v && typeof v === 'object' && n && typeof n === 'object' && Array.isArray(v) === Array.isArray(n)) {
    if (Array.isArray(v) && v.length !== n.length) return r + ': ' + v.length + ' elementos ≠ ' + n.length;
    for (const k of Object.keys(v)) { const d = contiene(v[k], n[k], r + '.' + k); if (d) return d; } return null; }
  return JSON.stringify(v) === JSON.stringify(n) ? null : r + ': ' + String(JSON.stringify(v)).slice(0, 80) + ' ≠ ' + String(JSON.stringify(n)).slice(0, 80); }
// lo que el usuario registró (los ajustes internos de cada versión, aparte)
const suyo = d => { d = typeof d === 'string' ? JSON.parse(d) : JSON.parse(JSON.stringify(d)); return { sessions: d.sessions, routines: d.routines, customEx: d.customEx, measures: (d.measures || []).map(m => ({ ...m, foto: m.foto ? 1 : undefined })), diario: d.nutri && d.nutri.diario, water: d.nutri && d.nutri.water, waterLog: d.nutri && d.nutri.waterLog, ayunos: d.nutri && d.nutri.fast && d.nutri.fast.history, perfil: d.profile, plan: d.plan }; };
const fotosDe = a => a.ev(`JSON.stringify(S.measures.filter(m=>m.foto).map(m=>[m.id,m.foto.length]))`);
for (const v of (process.env.VERSIONES || 'v1.15.2,v1.15.1,v1.15').split(',')) {
  const V = git(v); if (!V) { console.log(`— sin la rama ${v}: se omite`); continue; } const nom = V.match(/const APP_VERSION='([^']+)'/)[1] + ((V.match(/const APP_PARCHE='([^']*)'/) || [])[1] ? '.' + V.match(/const APP_PARCHE='([^']*)'/)[1] : '');
  usarHTML(V); const { ls, IDB } = await prepara(+process.env.ANIOS || 2, +process.env.FOTOS || 12);
  const a = await abrir({ B: null, sinArchivos: true, ls, idb: IDB }); await a.ev('typeof fotosListo==="function"?fotosListo():0');
  for (let i = 0; i < (+process.env.CAMBIOS || 25); i++) cambio(a, i); await espera(1500); a.ev('save(true)'); await espera(300);
  const D1 = suyo(a.ev('JSON.stringify(S)')), f1 = fotosDe(a), ls1 = lsDe(a), eA = a.errores.slice(); a.cerrar();
  ok(`${nom}: la app publicada guarda ${D1.sessions.length} entrenos, ${Object.keys(D1.diario || {}).length} días de diario y ${JSON.parse(f1).length} fotos`, D1.sessions.length > 20 && !eA.length, eA.slice(0, 2).join(' | '));
  usarHTML(null); const B = fondo(), b = await abrir({ B, ls: ls1, idb: IDB }); const m = await migrado(b); await b.ev('fotosListo()'); await espera(5000); await b.cola();
  const D2 = suyo(b.ev('JSON.stringify(S)'));
  ok(`${nom} → 2.0: no se pierde ni cambia nada`, !contiene(D1, D2), contiene(D1, D2)); ok(`${nom} → 2.0: las mismas fotos`, fotosDe(b) === f1, fotosDe(b).slice(0, 150)); ok(`${nom} → 2.0: queda mudada a archivos y sin errores`, m && !b.errores.length, b.errores.slice(0, 3).join(' | '));
  b.ev('clearTimeout(ALM.t); save(true)'); await b.cola(); await espera(80); await b.cola(); const disco = await leerDisco(b, B.F); ok(`${nom} → 2.0: los archivos tienen lo mismo que la app`, disco && igual(sinVisto(disco.D), datos(b)), disco ? dif(sinVisto(disco.D), datos(b)) : 'sin disco');
  const ls2 = lsDe(b); b.cerrar();
  // el sistema borra el almacenamiento rápido
  { const sin = { ...ls2 }; delete sin[KEY]; const c = await abrir({ B: fondo(new Map(B.F)), ls: sin, idb: IDB }); await espera(1500); await c.cola(); const d = contiene(D1, suyo(c.ev('JSON.stringify(S)'))); ok(`${nom} → 2.0: si el teléfono borra el almacenamiento, vuelve todo`, !d && !c.errores.length, d || c.errores[0]); c.cerrar(); }
  // vuelve a la publicada, la usa y sube otra vez a la 2.0
  usarHTML(V); const e = await abrir({ B: null, sinArchivos: true, ls: ls2, idb: IDB }); await e.ev('typeof fotosListo==="function"?fotosListo():0'); await espera(800); const d3 = contiene(D1, suyo(e.ev('JSON.stringify(S)'))); ok(`2.0 → ${nom}: abre con todo`, !d3 && !e.errores.length, d3 || e.errores[0]);
  for (let i = 100; i < 108; i++) if (i % 7 !== 3 && i % 7 !== 5) cambio(e, i); await espera(1200); e.ev('save(true)'); await espera(200); const D4 = suyo(e.ev('JSON.stringify(S)')), f4 = fotosDe(e), ls4 = lsDe(e); e.cerrar();
  usarHTML(null); const g = await abrir({ B, ls: ls4, idb: IDB }); await migrado(g); await g.ev('fotosListo()'); await espera(1500); await g.cola(); const d5 = contiene(D4, suyo(g.ev('JSON.stringify(S)'))); ok(`2.0 → ${nom} → 2.0: sigue todo, también lo anotado en la ${nom}`, !d5 && fotosDe(g) === f4 && !g.errores.length, d5 || g.errores[0] || 'fotos'); g.cerrar();
}
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto · de la 1.15 publicada a la 2.0'); process.exit(mal ? 1 : 0);
