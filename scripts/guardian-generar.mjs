// Genera tests/guardian-2.0.json: lo que solo existe en la 2.0 (nombres definidos, claves de datos,
// archivos nuevos y permisos), comparando la 1.15 publicada con la rama v2.0.
// Uso (en un clon con las dos ramas): node scripts/guardian-generar.mjs 6defa1f origin/v2.0
// La prueba tests/guardian-2.0.mjs usa el resultado para que nada de la 2.0 entre en la 1.15.x por error.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { definidos, clavesDatos, permisos } from '../tests/guardian-2.0-lib.mjs';

const [base = '6defa1f', nueva = 'origin/v2.0'] = process.argv.slice(2);
const git = (...a) => execFileSync('git', a, { encoding: 'utf8', maxBuffer: 1 << 30 });
const leer = (ref, f) => { try { return git('show', `${ref}:${f}`); } catch { return ''; } };
const WEB = ['www/index.html', 'www/native.js', 'www/premium.js', 'www/watch.js', 'www/glass.js'];

const web = (ref) => WEB.map((f) => leer(ref, f)).join('\n');
const wBase = web(base), wNueva = web(nueva);
const dBase = definidos(wBase), dNueva = definidos(wNueva);
const kBase = clavesDatos(wBase), kNueva = clavesDatos(wNueva);

const archivos = (ref) => new Set(git('ls-tree', '-r', '--name-only', ref).split('\n').filter(Boolean));
const aBase = archivos(base), aNueva = archivos(nueva);
const FUERA = /^(tests\/|documentos\/|\.github\/|scripts\/|revision\/|tienda\/|notas-tienda\/|docs\/(?!web\/))/;
const archivosNuevos = [...aNueva].filter((f) => !aBase.has(f) && !FUERA.test(f)).sort();

const NATIVO = ['scripts/android-extra.mjs', 'scripts/ios-extra.mjs', 'capacitor.config.json', 'package.json',
  ...[...aBase].filter((f) => /(Info\.plist|\.entitlements|AndroidManifest\.xml)$/.test(f))];
const pBase = new Set(); NATIVO.forEach((f) => permisos(leer(base, f)).forEach((p) => pBase.add(p)));

const out = {
  generado: new Date().toISOString().slice(0, 10),
  base, nueva: git('rev-parse', '--short', nueva).trim(),
  nota: 'Lo que solo existe en la 2.0. La 1.15.x no puede definir estos nombres, usar estas claves de datos, traer estos archivos ni pedir permisos que la 1.15 no tenía, salvo lo que está en «permitidos» de tests/guardian-2.0.mjs con su motivo.',
  nombres: [...dNueva].filter((n) => !dBase.has(n)).sort(),
  claves: [...kNueva].filter((k) => !kBase.has(k)).sort(),
  archivos: archivosNuevos,
  permisos115: [...pBase].sort(),
  nativos: NATIVO,
};
writeFileSync('tests/guardian-2.0.json', JSON.stringify(out, null, 1) + '\n');
console.log(`nombres ${out.nombres.length} · claves ${out.claves.length} · archivos ${out.archivos.length} · permisos de la 1.15 ${out.permisos115.length}`);
