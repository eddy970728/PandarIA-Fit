// 2.0 (25 dic 2026): el sistema cierra la app justo al salir y localStorage pierde su última escritura (visto en emuladores con Android 14 y 16).
// Al abrir se usa lo más nuevo entre localStorage y los archivos, sin tocar nada cuando no se puede saber. Uso: node tests/b5-cierre-25.mjs [semilla]
import { abrir, fondo, copiaDisco, lsDe, datos, igual, dif, generar, cambio, espera, KEY, sinVisto, usarHTML } from './b5-comun.mjs';
let n = 0, mal = 0; const ok = (t, c, x) => { n++; if (!c) { mal++; console.log('MAL ' + t + (x !== undefined ? ' · ' + String(x).slice(0, 400) : '')); } };
let s = +process.argv[2] || 25; const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
const KN = KEY + '-n', app = w => { w.PFArchivos = { ok: true, tipo: 'android' }; }, num = ls => +String(ls[KN] || '0:0').split(':')[1], IDB = new Map();
// como native.js: nada más abrir pregunta si los archivos tienen algo más nuevo y, si es así, lo pone y recarga
const conNuevo = async (op) => { let b = await abrir(op); const r = await Promise.race([b.ev('PF_almMasNuevo()'), espera(2000).then(() => null)]); if (r) { b.cerrar(); b = await abrir({ ...op, ls: { ...op.ls, [KEY]: r.raw, [r.n]: r.v } }); ok('tras recargar no vuelve a recargar', !(await b.ev('PF_almMasNuevo()'))); } return b; };
const abre = (F, ls) => conNuevo({ B: fondo(F), ls, idb: IDB, antes: app });
const lista = async a => { for (let i = 0; i < 200 && !a.ev('ALM.migrado'); i++) { a.ev('almArrancar()'); await a.cola(); await espera(20); } await a.cola(); };
// lo que hay en los archivos de un disco (número y datos)
const enDisco = async (a, F) => { a.w.__d = fondo(copiaDisco(F)); return a.ev(`(async()=>{ const r=await almLeer(window.__d,{anterior:false}); return r?{n:r.ind.lsN||0,D:r.D}:null; })()`); };
let a = await abre(new Map(), {}); generar(a, 1, 2); await lista(a); a.ev('save(true)'); await a.cola();
let F = a.B.F, ls = lsDe(a); ok('cada escritura lleva su número', /^[a-z0-9]{6,20}:\d+$/.test(ls[KN]), ls[KN]); { const d = await enDisco(a, F); ok('los archivos anotan el número', d.n === num(ls), d.n + ' ' + num(ls)); }
// (la primera apertura con datos anota cosas suyas, como las mascotas ganadas: se abre una vez antes de empezar)
{ const F2 = copiaDisco(a.B.F); a.cerrar(); a = await abre(F2, ls); await lista(a); a.ev('save(true)'); await espera(300); await a.cola(); }
// 1 · cierres al azar: localStorage se queda 0 a 4 escrituras atrás; los archivos, donde llegaran
let usoArch = 0, usoLs = 0; for (let v = 0; v < 60; v++) { const H = [lsDe(a)]; const k = 1 + Math.floor(rnd() * 5);
  for (let i = 0; i < k; i++) { cambio(a, v * 10 + i); H.push(lsDe(a)); if (rnd() < .5) await a.cola(); } if (rnd() < .6) await a.cola();
  const disco = copiaDisco(a.B.F), atras = Math.floor(rnd() * Math.min(5, H.length)), l = H[H.length - 1 - atras], d = await enDisco(a, disco); a.cerrar();
  const espero = d.n > num(l) ? d.D : JSON.parse(l[KEY]); if (d.n > num(l)) usoArch++; else usoLs++;
  a = await abre(disco, l); const r = datos(a), q = sinVisto(espero); for (const x of [r, q]) delete x.settings.edadVal;   // (la edad vista la anota cada apertura)
  ok(`cierre ${v}: abre con lo más nuevo (archivos ${d.n}, localStorage ${num(l)})`, igual(r, q), dif(r, q)); await lista(a); a.ev('save(true)'); await a.cola(); { const z = datos(a); delete z.settings.edadVal; ok(`cierre ${v}: después sigue igual`, igual(z, r), dif(z, r)); } ok(`cierre ${v}: sin errores`, !a.errores.length, a.errores.join(' | ')); }
ok('se probaron los dos casos', usoArch > 10 && usoLs > 10, usoArch + ' ' + usoLs);
// 2 · cuándo NO se toca localStorage
await a.cola(); F = copiaDisco(a.B.F); ls = lsDe(a); const bueno = datos(a), otro = JSON.parse(ls[KEY]); otro.profile.name = 'Solo en localStorage'; a.cerrar(); const nn = num(ls), id = ls[KN].split(':')[0];
const caso = async (t, l, disco, x) => { const b = await abre(disco || copiaDisco(F), l); ok(t, b.ev('S.profile.name') === x, b.ev('S.profile.name')); ok(t + ': sin errores', !b.errores.length, b.errores.join(' | ')); b.cerrar(); }, J = JSON.stringify(otro);
await caso('mismo número: manda localStorage', { ...ls, [KEY]: J }, null, 'Solo en localStorage'); await caso('número mayor: manda localStorage', { ...ls, [KEY]: J, [KN]: id + ':' + (nn + 3) }, null, 'Solo en localStorage');
await caso('otro id (datos de otra instalación): manda localStorage', { ...ls, [KEY]: J, [KN]: 'otroidotro:1' }, null, 'Solo en localStorage'); { const l = { ...ls, [KEY]: J }; delete l[KN]; await caso('sin número (viene de la 1.15): manda localStorage', l, null, 'Solo en localStorage'); }
await caso('número ilegible: manda localStorage', { ...ls, [KEY]: J, [KN]: 'x' }, null, 'Solo en localStorage'); await caso('número menor: mandan los archivos', { ...ls, [KEY]: J, [KN]: id + ':' + (nn - 1) }, null, bueno.profile.name);
{ const roto = copiaDisco(F); for (const k of [...roto.keys()]) if (/nucleo\.json/.test(k)) roto.set(k, roto.get(k).slice(0, 40)); await caso('archivos rotos: manda localStorage', { ...ls, [KEY]: J, [KN]: id + ':' + (nn - 1) }, roto, 'Solo en localStorage'); }
{ const sin = new Map([...F].filter(([k]) => !/indice/.test(k))); await caso('sin índice: manda localStorage', { ...ls, [KEY]: J, [KN]: id + ':' + (nn - 1) }, sin, 'Solo en localStorage'); }
{ const B = fondo(copiaDisco(F)); B.leer = () => new Promise(() => {}); const b = await conNuevo({ B, ls: { ...ls, [KEY]: J, [KN]: id + ':' + (nn - 1) }, idb: IDB, antes: app }); ok('si los archivos no contestan, abre igual', b.ev('S.profile.name') === 'Solo en localStorage'); b.cerrar(); }
// 3 · borrar todo y empezar de cero no resucita nada
a = await abre(copiaDisco(F), ls); await lista(a); a.ev('almBorrarTodo()'); await a.cola(); await espera(50); { const disco = copiaDisco(a.B.F); a.cerrar(); const b = await abre(disco, {}); ok('tras borrar todo no vuelve nada', !b.ev('(S.sessions||[]).length')); b.cerrar(); }
console.log(`PRUEBAS ${n} MAL ${mal}`); console.log(mal ? `✗ ${mal}` : `✓ Todo correcto · cierre justo al salir · ${n}`); process.exit(mal ? 1 : 0);
