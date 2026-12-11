// 1.13 · Lista cerrada de lo que pueden hacer los scripts de las tiendas (subir-play.mjs y notas-ios.mjs).
// Todo lo que no está aquí se para antes de llegar a Google o a Apple. Cambiar esta lista = consultarlo antes con Eddy.

// Lista cerrada: el script solo puede hacer estas llamadas. Producción, precios, productos,
// suscripciones, testers o cualquier otra cosa se paran aquí, antes de llegar a Google.
const PERMITIDAS = [
  ['POST', /^\/edits$/],
  ['DELETE', /^\/edits\/[\w-]+$/],
  ['GET', /^\/edits\/[\w-]+\/(tracks|listings)$/],
  ['POST', /^\/edits\/[\w-]+\/bundles$/],
  ['PUT', /^\/edits\/[\w-]+\/tracks\/[\w%:-]+$/],
  ['POST', /^\/edits\/[\w-]+:commit$/],
];
export function permitidaPlay(metodo, ruta, cuerpo) {
  if (!PERMITIDAS.some(([m, rx]) => m === metodo && rx.test(ruta))) return false;
  if (metodo === 'PUT') {
    const pista = decodeURIComponent(ruta.split('/tracks/')[1] || '');
    if (/^(production|beta)$|^[a-z]+:production$/i.test(pista)) return false;   // ni producción ni prueba abierta
    if (cuerpo && cuerpo.track !== pista) return false;
    // completa o, desde la 1.13.1 (autorizado por Eddy el 8 dic 2026), borrador (no se publica: se termina en Play Console). Nunca por fases ni detenida.
    if ((cuerpo?.releases || []).some(r => r.userFraction != null || !['completed', 'draft'].includes(r.status))) return false;
  }
  return true;
}

// Ficha de Google Play (aprobado por Eddy el 6 dic): textos y capturas de la ficha por idioma, y nada más.
// Solo con el flujo «ficha» lanzado a mano; nunca icono, precios, productos, detalles de la app ni pistas.
const FICHA_IMG = '(phoneScreenshots|featureGraphic)';
const FICHA = [
  ['POST', /^\/edits$/],
  ['DELETE', /^\/edits\/[\w-]+$/],
  ['GET', /^\/edits\/[\w-]+\/listings$/],
  ['PATCH', /^\/edits\/[\w-]+\/listings\/(es-419|en-US|pt-BR|es-ES|es-US)$/],
  ['PUT', /^\/edits\/[\w-]+\/listings\/(es-419|en-US|pt-BR|es-ES|es-US)$/],     // crear la ficha de un idioma nuevo
  ['DELETE', new RegExp('^\\/edits\\/[\\w-]+\\/listings\\/(es-419|en-US|pt-BR|es-ES|es-US)\\/' + FICHA_IMG + '$')],
  ['POST', new RegExp('^\\/edits\\/[\\w-]+\\/listings\\/(es-419|en-US|pt-BR|es-ES|es-US)\\/' + FICHA_IMG + '$')],
  ['POST', /^\/edits\/[\w-]+:commit$/],
];
export function permitidaFicha(metodo, ruta, cuerpo) {
  if (!FICHA.some(([m, rx]) => m === metodo && rx.test(ruta))) return false;
  if (metodo === 'PATCH' || metodo === 'PUT') return Object.keys(cuerpo || {}).every(k => ['language', 'title', 'shortDescription', 'fullDescription'].includes(k));
  return true;
}

// Lista cerrada: solo lectura y las notas. Enviar a revisión, publicar, precios, suscripciones,
// usuarios, testers o cualquier otro cambio se paran aquí, antes de llegar a Apple.
const ESCRITURAS = [
  ['POST', /^\/v1\/betaBuildLocalizations$/, ['locale', 'whatsNew']],
  ['PATCH', /^\/v1\/betaBuildLocalizations\/[\w-]+$/, ['whatsNew']],
  ['POST', /^\/v1\/appStoreVersions$/, ['platform', 'versionString']],
  ['PATCH', /^\/v1\/appStoreVersionLocalizations\/[\w-]+$/, ['whatsNew', 'promotionalText']],   // 1.14: + texto promocional (se cambia sin revisión)
];
const LECTURAS = /^\/v1\/(apps(\/[\w-]+\/(betaAppLocalizations|appStoreVersions))?|builds(\/[\w-]+\/betaBuildLocalizations)?|appStoreVersions\/[\w-]+\/appStoreVersionLocalizations)$/;
export function permitidaApple(metodo, ruta, cuerpo) {
  const camino = ruta.split('?')[0];
  if (metodo === 'GET') return LECTURAS.test(camino);
  const regla = ESCRITURAS.find(([m, rx]) => m === metodo && rx.test(camino));
  if (!regla) return false;
  const attrs = Object.keys(cuerpo?.data?.attributes || {});
  return attrs.length > 0 && attrs.every(a => regla[2].includes(a));
}
