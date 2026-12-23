// 2.0 · Batería 5 (pruebas nocturnas, 23 dic): quien prueba la beta de la entrega 1 (TestFlight 124 / Android 2.0.300) y después
// instala la beta con las entregas 2 a 4. La entrega 1 ya mudó sus datos a archivos; la versión nueva tiene que:
//  1. abrir con esos datos sin perder ni cambiar nada (solo puede añadir lo suyo: lo congelado, el cuaderno…)
//  2. leer los archivos que escribió la entrega 1 si localStorage llega vacío (recuperación) y dejarlo todo igual
//  3. seguir guardando en esos archivos (con los años comprimidos, el resumen y las copias) y leerlos de vuelta
//  4. si se vuelve a la beta de la entrega 1 (TestFlight deja instalar una anterior), abrir sin errores y sin perder nada
// La entrega 1 sale de la rama beta-b5e1 (o de E1_HTML=ruta); si no está, la prueba lo dice y no falla.
import { spawnSync, execSync } from 'node:child_process';
import fs from 'node:fs';
if (!process.env.B5E1_HIJO) { const r = spawnSync(process.execPath, ['--max-old-space-size=3072', new URL(import.meta.url).pathname], { stdio: 'inherit', env: { ...process.env, B5E1_HIJO: '1' } }); process.exit(r.status == null ? 1 : r.status); }
const { abrir, prepara, fondo, espera, datos, completos, igual, dif, usarHTML, lsDe, leerDisco, cambio, sinVisto } = await import('./b5-comun.mjs');
let E1 = null;
try { E1 = process.env.E1_HTML ? fs.readFileSync(process.env.E1_HTML, 'utf8') : execSync('git show github/beta-b5e1:www/index.html 2>/dev/null || git show origin/beta-b5e1:www/index.html 2>/dev/null || git show beta-b5e1:www/index.html', { cwd: new URL('..', import.meta.url).pathname, maxBuffer: 64 << 20, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) {}
if (!E1 || !/almArrancar/.test(E1)) { console.log('— sin la rama beta-b5e1 (entrega 1): prueba omitida'); console.log('✓ Todo correcto'); process.exit(0); }
let mal = 0; const ok = (n, c, x) => { console.log(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + String(x || '').slice(0, 400)}`); if (!c) mal++; };
const migrado = async a => { for (let i = 0; i < 600 && !a.ev('!!ALM.migrado'); i++) await espera(50); await a.cola(); return a.ev('!!ALM.migrado'); };
// lo de la versión vieja tiene que estar igual en la nueva (la nueva solo puede añadir)
function contiene(v, n, r = '') {
  if (v === undefined) return null;
  if (v && typeof v === 'object' && n && typeof n === 'object' && Array.isArray(v) === Array.isArray(n)) {
    if (Array.isArray(v) && v.length !== n.length) return r + ': ' + v.length + ' elementos ≠ ' + n.length;
    for (const k of Object.keys(v)) { const d = contiene(v[k], n[k], r + '.' + k); if (d) return d; } return null; }
  return JSON.stringify(v) === JSON.stringify(n) ? null : r + ': ' + String(JSON.stringify(v)).slice(0, 80) + ' ≠ ' + String(JSON.stringify(n)).slice(0, 80);
}
const sinHora = d => { d = JSON.parse(JSON.stringify(d)); if (d.settings) { delete d.settings.tVisto; delete d.settings.edadDesde; } return d; };

// La entrega 1: un usuario de la 1.15 con 3 años y 40 fotos actualiza, la mudanza sale bien y usa la app 30 cambios
usarHTML(E1);
const { ls, IDB } = await prepara(+process.env.ANIOS || 3, +process.env.FOTOS || 40);   // (ANIOS y FOTOS: otro usuario)
const B = fondo();
const a = await abrir({ B, ls, idb: IDB });
const m1 = await migrado(a); await a.ev('fotosListo()');
for (let i = 0; i < 30; i++) { cambio(a, i); if (i % 5 === 4) { a.ev('clearTimeout(ALM.t)'); await a.ev('almPedir(true)'); await a.cola(); } }
await espera(4500);   // (los hitos y retos se revisan 3 s después de un cambio y guardan solos: se deja que terminen, como en el teléfono)
a.ev('clearTimeout(ALM.t); save(true)'); await a.cola(); await espera(100); await a.cola();
const D1 = datos(a), C1 = completos(a), ls1 = lsDe(a), errA = a.errores.slice(); a.cerrar();
ok('Entrega 1: la mudanza sale bien y guarda 30 cambios', m1 && !errA.length, JSON.stringify({ m1, errA: errA.slice(0, 2) }));
const F1 = new Map(B.F);   // el disco tal como lo dejó la entrega 1

// 1 · la versión nueva abre con esos datos
usarHTML(null);
const b = await abrir({ B, ls: ls1, idb: IDB });
const m2 = await migrado(b); await espera(7000); await b.cola();   // (que pasen lo congelado y el cuaderno de después de abrir)
const D2 = datos(b), C2 = completos(b);
ok('La nueva abre con los datos de la entrega 1: no se pierde ni cambia nada (solo añade lo suyo)', m2 && !contiene(sinHora(D1), sinHora(D2)) && !contiene(sinHora(C1), sinHora(C2)), contiene(sinHora(D1), sinHora(D2)) || contiene(sinHora(C1), sinHora(C2)) || 'sin archivos activos');
ok('…con las mismas fotos', JSON.stringify(C1.measures.map(x => [x.id, x.foto && x.foto.length])) === JSON.stringify(C2.measures.map(x => [x.id, x.foto && x.foto.length])));
ok('…y lo nuevo de la 2.0 (cuaderno y marca de lo congelado)', !!(b.ev('!!S.cuaderno') && b.ev('!!S.settings.ia20')) && b.ev('S.settings.ia20.previo') === 1, b.ev('JSON.stringify(S.settings.ia20)'));
// 3 · sigue guardando en esos archivos (años comprimidos, resumen) y se leen de vuelta
for (let i = 30; i < 45; i++) cambio(b, i);
await espera(4500);
b.ev('clearTimeout(ALM.t); save(true)'); await b.cola(); await espera(100); await b.cola();
const disco2 = await leerDisco(b, B.F);
ok('La nueva sigue guardando en los archivos de la entrega 1 y se leen iguales', disco2 && igual(sinVisto(disco2.D), datos(b)), disco2 ? dif(sinVisto(disco2.D), datos(b)) : 'sin disco');
ok('…con el resumen por ejercicio', [...B.F.keys()].some(k => /resumen/.test(k)), [...B.F.keys()].slice(0, 12).join(' '));
const D3 = datos(b), C3 = completos(b), ls3 = lsDe(b), errB = b.errores.slice(); b.cerrar();
ok('La nueva, sin errores', !errB.length, errB.slice(0, 3).join(' | '));

// 2 · localStorage vacío (el sistema lo borró) con el disco de la entrega 1: la nueva recupera de esos archivos
{ const B2 = fondo(new Map(F1)); const c = await abrir({ B: B2, ls: {}, idb: IDB }); await espera(1500); await c.cola();
  const d = datos(c), dd = contiene(sinHora(D1), sinHora(d));
  ok('Sin localStorage, la nueva recupera todo de los archivos que escribió la entrega 1', !dd && d.sessions.length === D1.sessions.length, dd || d.sessions.length + ' ≠ ' + D1.sessions.length);
  ok('…sin errores', !c.errores.length, c.errores.slice(0, 3).join(' | ')); c.cerrar(); }

// 4 · vuelta atrás a la entrega 1 (con su localStorage, como al instalar un build anterior)
usarHTML(E1);
{ const c = await abrir({ B, ls: ls3, idb: IDB }); await migrado(c); await espera(1500); await c.cola();
  const d = datos(c), dd = contiene(sinHora(D3), sinHora(d)) ;
  ok('Volver a la beta de la entrega 1 después de la nueva: abre con todo, sin perder nada', !dd, dd);
  ok('…sin errores', !c.errores.length, c.errores.slice(0, 3).join(' | ')); c.cerrar(); }
usarHTML(null);

console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(mal ? 1 : 0);
