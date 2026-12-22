// Guardián de la 1.15.x · regla de Eddy (22 dic): «No se puede añadir por error nada de la 2.0».
// Falla si la app define un nombre que solo existe en la 2.0, usa una clave de datos de la 2.0,
// trae un archivo de la 2.0 o pide un permiso que la 1.15 no tenía.
// Cada excepción va en PERMITIDOS con su motivo: un arreglo traído a mano que necesita ese nombre.
// La lista de la 2.0 sale de scripts/guardian-generar.mjs (tests/guardian-2.0.json).
import { readFileSync, existsSync } from 'node:fs';
import { definidos, clavesDatos, permisos } from './guardian-2.0-lib.mjs';

const G = JSON.parse(readFileSync(new URL('./guardian-2.0.json', import.meta.url)));
const PERMITIDOS = {
  // nombre: 'motivo (arreglo de la tabla de 1.15.1-plan.md)',
  quitado: 'arreglo 1 (ronda 24): «Deshacer» devuelve solo lo borrado (variable local)',
  quitadas: 'arreglo 1 (ronda 24): «Deshacer» de una fecha del ciclo (variable local)',
  nube: 'arreglo 5 (ronda 7): importar no cambia la cuenta de Drive (variable local)',
  nuevoId: 'arreglo 9 (ronda 12): diario de comidas dañado o unido (función local)',
  sanearAyuno: 'arreglo 9 (ronda 14): Ayuno con una copia dañada o editada a mano',
  hora: 'arreglo 9 (ronda 14): comprobación local dentro de sanearAyuno',
  supJunto: 'arreglo 13 (ronda 19): una superserie que se queda sola deja de serlo',
  trasAtras: 'fallo de Eddy (Batería 4, punto 6): abrir algo justo después de cerrar otra cosa ya no se cierra solo',
  habia: 'fallo de Eddy (Batería 4, punto 6): variable local de trasAtras',
  finPendRevisar: 'arreglo 24 (Batería 4): la ventana de guardar vuelve sola si se pierde',
  finSeguir: 'arreglo 24 (Batería 4): «Seguir entrenando» quita el aviso pendiente',
  cola: 'arreglo 25 (Batería 4): el iPhone manda al reloj las fases que vienen (variable local)',
  etiq: 'arreglo 25 (Batería 4): nombre de cada fase en la cola del reloj (función local)',
  subDe: 'arreglo 25 (Batería 4): subtítulo de cada fase en la cola del reloj (función local)',
  fin0: 'arreglo 25 (Batería 4): los intervalos se ponen al día con la hora real (variable local)',
  histNomCorto: 'arreglo 26 (Batería 4): «Apple Watch» sin el nombre del dueño en los entrenos',
  reponerItems: 'arreglo 2 (ronda 29): «Deshacer» devuelve solo lo borrado al eliminar rutinas o limpiar pruebas',
  datosParaExportar: 'arreglo 5 (ronda 7): el archivo exportado no lleva la cuenta de Google',
};

const WEB = ['www/index.html', 'www/native.js', 'www/premium.js', 'www/watch.js', 'www/glass.js'];
const web = WEB.map((f) => (existsSync(f) ? readFileSync(f, 'utf8') : '')).join('\n');
const mal = [];

const def = definidos(web);
for (const n of G.nombres) if (def.has(n) && !PERMITIDOS[n]) mal.push(`nombre de la 2.0: ${n}`);
const cla = clavesDatos(web);
for (const k of G.claves) if (cla.has(k) && !PERMITIDOS[k]) mal.push(`clave de datos de la 2.0: ${k}`);
for (const f of G.archivos) if (existsSync(f)) mal.push(`archivo de la 2.0: ${f}`);
const per = new Set();
for (const f of G.nativos) if (existsSync(f)) permisos(readFileSync(f, 'utf8')).forEach((p) => per.add(p));
const base = new Set(G.permisos115);
for (const p of per) if (!base.has(p)) mal.push(`permiso nuevo: ${p}`);
for (const n of Object.keys(PERMITIDOS)) if (!G.nombres.includes(n) && !G.claves.includes(n)) mal.push(`permitido que ya no hace falta en la lista: ${n}`);

const ver = (web.match(/const APP_VERSION='([^']+)'/) || [])[1];
if (!/^1\.15$/.test(ver || '')) mal.push(`versión inesperada: ${ver} (esta rama es la 1.15.x)`);

if (mal.length) {
  console.log(`✗ Guardián 2.0: ${mal.length} ${mal.length === 1 ? "cosa" : "cosas"} de la 2.0 en la 1.15.x`);
  mal.forEach((m) => console.log('  - ' + m));
  process.exit(1);
}
console.log(`✓ Guardián 2.0: nada de la 2.0 (${G.nombres.length} nombres, ${G.claves.length} claves, ${G.archivos.length} archivos y ${per.size} permisos revisados; ${Object.keys(PERMITIDOS).length} permitidos con motivo)`);
