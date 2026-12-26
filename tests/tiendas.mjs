#!/usr/bin/env node
// 1.13 · Pruebas de las subidas a las tiendas con servidores falsos (sin red ni secretos reales).
// Comprueba: la lista cerrada, las notas, la firma de los JWT, y qué llamadas hacen subir-play.mjs y notas-ios.mjs.
import { createServer } from 'node:http';
import { generateKeyPairSync, createVerify, verify as verificar } from 'node:crypto';
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { permitidaPlay, permitidaApple, permitidaFicha } from '../scripts/tiendas-lista.mjs';

let ok = 0, mal = 0;
const t = (c, m) => { if (c) ok++; else { mal++; console.log('  ✗ ' + m); } };

// ---------- 1. Lista cerrada ----------
const rel = (track, extra = {}) => ({ track, releases: [{ versionCodes: ['9'], status: 'completed', ...extra }] });
t(permitidaPlay('PUT', '/edits/a1/tracks/internal', rel('internal')), 'Play: interna permitida');
t(permitidaPlay('PUT', '/edits/a1/tracks/alpha', rel('alpha')), 'Play: cerrada permitida');
t(!permitidaPlay('PUT', '/edits/a1/tracks/production', rel('production')), 'Play: producción bloqueada');
t(!permitidaPlay('PUT', '/edits/a1/tracks/beta', rel('beta')), 'Play: prueba abierta bloqueada');
t(!permitidaPlay('PUT', '/edits/a1/tracks/wear:production', rel('wear:production')), 'Play: producción de reloj bloqueada');
t(!permitidaPlay('PUT', '/edits/a1/tracks/internal', rel('production')), 'Play: cuerpo que no coincide con la pista');
t(!permitidaPlay('PUT', '/edits/a1/tracks/alpha', rel('alpha', { status: 'inProgress', userFraction: 0.1 })), 'Play: lanzamiento por fases bloqueado');
t(permitidaPlay('PUT', '/edits/a1/tracks/internal', rel('internal', { status: 'draft' })), 'Play: borrador en la interna permitido (1.13.1)');
t(!permitidaPlay('PUT', '/edits/a1/tracks/production', rel('production', { status: 'draft' })), 'Play: ni siquiera un borrador en producción');
t(!permitidaPlay('PUT', '/edits/a1/tracks/internal', rel('internal', { status: 'halted' })), 'Play: versión detenida bloqueada');
t(!permitidaPlay('PATCH', '/edits/a1/details', {}), 'Play: datos de la app bloqueados');
t(!permitidaPlay('POST', '/inappproducts', {}), 'Play: productos bloqueados');
t(!permitidaPlay('PUT', '/edits/a1/testers/alpha', {}), 'Play: testers bloqueados');
t(!permitidaPlay('PATCH', '/edits/a1/listings/es-419', {}), 'Play: ficha bloqueada en este script');
t(permitidaApple('GET', '/v1/apps?filter[bundleId]=x'), 'Apple: leer app');
t(permitidaApple('POST', '/v1/betaBuildLocalizations', { data: { attributes: { locale: 'es-MX', whatsNew: 'x' } } }), 'Apple: qué probar');
t(permitidaApple('PATCH', '/v1/appStoreVersionLocalizations/1', { data: { attributes: { whatsNew: 'x' } } }), 'Apple: novedades');
t(!permitidaApple('PATCH', '/v1/appStoreVersionLocalizations/1', { data: { attributes: { whatsNew: 'x', description: 'y' } } }), 'Apple: descripción bloqueada');
t(!permitidaApple('POST', '/v1/appStoreVersions', { data: { attributes: { platform: 'IOS', versionString: '1', releaseType: 'AFTER_APPROVAL' } } }), 'Apple: versión con más campos bloqueada');
t(!permitidaApple('POST', '/v1/reviewSubmissions', { data: { attributes: { platform: 'IOS' } } }), 'Apple: enviar a revisión bloqueado');
t(!permitidaApple('POST', '/v1/appStoreVersionSubmissions', { data: { attributes: {} } }), 'Apple: envío antiguo bloqueado');
t(!permitidaApple('PATCH', '/v1/appStoreVersions/1', { data: { attributes: { versionString: '2' } } }), 'Apple: cambiar versión bloqueado');
t(!permitidaApple('POST', '/v1/appPriceSchedules', { data: { attributes: {} } }), 'Apple: precios bloqueados');
t(!permitidaApple('GET', '/v1/users'), 'Apple: usuarios bloqueados');
t(!permitidaApple('DELETE', '/v1/betaBuildLocalizations/1'), 'Apple: borrar bloqueado');

t(permitidaFicha('PATCH', '/edits/a1/listings/en-US', {language: 'en-US', title: 'x', shortDescription: 'y', fullDescription: 'z'}) && permitidaFicha('PUT', '/edits/a1/listings/pt-BR', {language: 'pt-BR', title: 'x'}), 'Ficha: textos permitidos');
t(!permitidaFicha('PUT', '/edits/a1/listings/pt-BR', {video: 'x'}), 'Ficha: PUT con vídeo bloqueado');
t(!permitidaFicha('PATCH', '/edits/a1/listings/en-US', {video: 'x'}), 'Ficha: vídeo bloqueado');
t(permitidaFicha('POST', '/edits/a1/listings/pt-BR/phoneScreenshots') && permitidaFicha('DELETE', '/edits/a1/listings/es-419/featureGraphic'), 'Ficha: capturas y gráfico permitidos');
t(!permitidaFicha('POST', '/edits/a1/listings/pt-BR/icon'), 'Ficha: icono bloqueado');
t(!permitidaFicha('POST', '/edits/a1/listings/de-DE/phoneScreenshots'), 'Ficha: otros idiomas bloqueados');
t(!permitidaFicha('PUT', '/edits/a1/tracks/production', {}) && !permitidaFicha('PATCH', '/edits/a1/details', {}), 'Ficha: pistas y detalles bloqueados');
t(!permitidaFicha('POST', '/edits/a1/bundles'), 'Ficha: no sube AAB');

// ---------- utilidades ----------
const leerCuerpo = req => new Promise(r => { const c = []; req.on('data', d => c.push(d)); req.on('end', () => r(Buffer.concat(c))); });
function servidor(manejar) {
  return new Promise(r => { const s = createServer(async (req, res) => {
    const cuerpo = await leerCuerpo(req);
    const [code, json] = await manejar(req, cuerpo);
    res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(json));
  }); s.listen(0, '127.0.0.1', () => r(s)); });
}
const correr = (args, env) => new Promise(r => {
  const p = spawn(process.execPath, args, { env: { ...process.env, ...env }, cwd: new URL('..', import.meta.url).pathname });
  let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d);
  p.on('close', code => r({ code, out }));
});
const dir = mkdtempSync(join(tmpdir(), 'tiendas-'));

// ---------- 2. Google Play ----------
const rsa = generateKeyPairSync('rsa', { modulusLength: 2048 });
async function probarPlay({ modo = 'normal', yaUsado = false, sinRevision = false, fichas = ['es-419', 'en-US', 'pt-BR'] } = {}) {
  const llamadas = [];
  let jwtOk = false;
  const s = await servidor(async (req, cuerpo) => {
    const u = new URL(req.url, 'http://x');
    llamadas.push({ m: req.method, p: u.pathname, q: u.search, b: cuerpo });
    if (u.pathname === '/token') {
      const jwt = new URLSearchParams(cuerpo.toString()).get('assertion').split('.');
      const v = createVerify('RSA-SHA256'); v.update(jwt[0] + '.' + jwt[1]);
      jwtOk = v.verify(rsa.publicKey, Buffer.from(jwt[2], 'base64url'));
      return [200, { access_token: 'tk' }];
    }
    if (req.headers.authorization !== 'Bearer tk') return [401, {}];
    const base = '/androidpublisher/v3/applications/com.pandaria.fit';
    if (req.method === 'POST' && u.pathname === base + '/edits') return [200, { id: 'e1' }];
    if (req.method === 'GET' && u.pathname.endsWith('/listings')) return [200, { listings: fichas.map(language => ({ language })) }];
    if (req.method === 'GET' && u.pathname.endsWith('/tracks')) return [200, { tracks: [{ track: 'production' }, { track: 'beta' }, { track: 'alpha' }, { track: 'internal' }] }];
    if (u.pathname.includes('/upload/') && u.pathname.endsWith('/bundles')) return yaUsado ? [403, { error: { message: 'APK specifies a version code that has already been used.' } }] : [200, { versionCode: 212 }];
    if (req.method === 'PUT' && u.pathname.includes('/tracks/')) return [200, JSON.parse(cuerpo)];
    if (u.pathname.endsWith(':commit')) return (sinRevision && !u.search.includes('changesNotSentForReview')) ? [400, { error: { message: 'Changes cannot be sent for review automatically. Please set the query parameter changesNotSentForReview to true.' } }] : [200, { id: 'e1' }];
    if (req.method === 'DELETE') return [204, {}];
    return [404, { error: { message: 'no' } }];
  });
  const url = `http://127.0.0.1:${s.address().port}`;
  const json = JSON.stringify({ client_email: 'robot@x.iam.gserviceaccount.com', private_key: rsa.privateKey.export({ type: 'pkcs8', format: 'pem' }), token_uri: url + '/token' });
  const aab = join(dir, 'p.aab'); writeFileSync(aab, Buffer.alloc(1024, 7));
  const args = modo === 'probar' ? ['scripts/subir-play.mjs', '--probar'] : ['scripts/subir-play.mjs', '--aab', aab, '--vc', '212', '--nombre', '1.13.212', '--pistas', 'interna,cerrada'];
  const r = await correr(args, { PLAY_JSON: json, PLAY_API: url });
  s.close();
  return { ...r, llamadas, jwtOk };
}
{
  const r = await probarPlay();
  t(r.code === 0, 'Play: subida normal termina bien\n' + r.out);
  t(r.jwtOk, 'Play: firma RS256 del JWT válida');
  const puts = r.llamadas.filter(c => c.m === 'PUT');
  t(puts.map(c => c.p.split('/').pop()).join(',') === 'internal,alpha', 'Play: sube a interna y a la cerrada (alpha)');
  const b = JSON.parse(puts[0]?.b || '{}');
  t(b.releases?.[0]?.versionCodes?.[0] === '212' && b.releases[0].status === 'completed', 'Play: versión 212 completa');
  t(b.releases?.[0]?.releaseNotes?.length === 3 && b.releases[0].releaseNotes.every(n => n.text.length <= 500), 'Play: 3 notas de ≤500');
  t(r.llamadas.some(c => c.p.endsWith(':commit') && !c.q), 'Play: confirma la edición');
  t(!r.llamadas.some(c => c.p.includes('/production')), 'Play: nunca toca producción');
}
{
  const r = await probarPlay({ fichas: ['es-419'] });
  const b = JSON.parse(r.llamadas.find(c => c.m === 'PUT')?.b || '{}');
  t(r.code === 0 && b.releases?.[0]?.releaseNotes?.length === 1, 'Play: solo sube notas de idiomas que tiene la ficha');
}
{
  const r = await probarPlay({ yaUsado: true });
  t(r.code === 0 && /ya estaba en Play/.test(r.out), 'Play: reutiliza un versionCode ya subido');
}
{
  const r = await probarPlay({ sinRevision: true });
  t(r.code === 0 && r.llamadas.some(c => c.q.includes('changesNotSentForReview=true')) && /Enviar cambios a revisión/.test(r.out), 'Play: avisa si hay que enviar a revisión a mano');
}
{
  const r = await probarPlay({ modo: 'probar' });
  const escrituras = r.llamadas.filter(c => !['GET'].includes(c.m) && c.p !== '/token');
  t(r.code === 0 && /no se cambió nada/.test(r.out), 'Play: prueba de conexión termina bien\n' + r.out);
  t(escrituras.length === 2 && escrituras[0].m === 'POST' && escrituras[1].m === 'DELETE', 'Play: la prueba solo abre y descarta la edición');
}

// ---------- 2b. Ficha de Google Play ----------
{
  const llamadas = [];
  const s = await servidor(async (req, cuerpo) => {
    const u = new URL(req.url, 'http://x');
    llamadas.push({m: req.method, p: u.pathname, q: u.search, n: cuerpo.length, ct: req.headers['content-type'], b: req.headers['content-type'] === 'application/json' ? JSON.parse(cuerpo || '{}') : null});
    if (u.pathname === '/token') return [200, {access_token: 'tk'}];
    if (req.method === 'POST' && u.pathname.endsWith('/edits')) return [200, {id: 'e9'}];
    if (req.method === 'GET' && u.pathname.endsWith('/listings')) return [200, {listings: [{language: 'es-419'}]}];
    if (u.pathname.endsWith(':commit')) return [200, {id: 'e9'}];
    if (req.method === 'PATCH' && !u.pathname.endsWith('/es-419')) return [404, {error: {message: "Listing for language not found."}}];
    return [200, {}];
  });
  const url = `http://127.0.0.1:${s.address().port}`;
  const json = JSON.stringify({client_email: 'robot@x', private_key: rsa.privateKey.export({type: 'pkcs8', format: 'pem'}), token_uri: url + '/token'});
  const r = await correr(['scripts/ficha-play.mjs'], {PLAY_JSON: json, PLAY_API: url});
  s.close();
  const patch = llamadas.filter(c => c.m === 'PATCH' || c.m === 'PUT'), subidas = llamadas.filter(c => c.p.includes('/upload/'));
  t(r.code === 0, 'Ficha: la subida termina bien\n' + r.out);
  t(patch.length === 5 && patch.every(c => Object.keys(c.b).sort().join() === 'fullDescription,language,shortDescription,title'), 'Ficha: textos en los 5 idiomas (1.14: + es-ES y es-US), solo título y descripciones');
  t(subidas.filter(c => c.p.endsWith('/phoneScreenshots')).length === 40 && subidas.filter(c => c.p.endsWith('/featureGraphic')).length === 5, 'Ficha: 8 capturas y el gráfico por idioma');
  t(subidas.every(c => c.ct === 'image/png' && c.n > 1000), 'Ficha: imágenes PNG enteras');
  t(llamadas.filter(c => c.m === 'DELETE').length === 10, 'Ficha: borra las capturas y el gráfico viejos antes de subir');
  t(/en-US: textos \(ficha nueva\)/.test(r.out) && /es-419: textos actualizados/.test(r.out), 'Ficha: crea las fichas de inglés y portugués');
  t(llamadas.filter(c => c.m === 'PUT').map(c => c.p.split('/').pop()).join() === 'en-US,pt-BR,es-ES,es-US' && llamadas.filter(c => c.m === 'PATCH').length === 1, 'Ficha: PATCH en la que existe y PUT en las nuevas');
  t(llamadas.some(c => c.p.endsWith(':commit')) && !llamadas.some(c => /tracks|bundles|details/.test(c.p)), 'Ficha: confirma sin tocar pistas, AAB ni detalles');
}

// ---------- 3. App Store Connect ----------
const ec = generateKeyPairSync('ec', { namedCurve: 'P-256' });
async function probarApple({ modo = 'normal', version = null, crearFalla = true, estadoVersion = 'PREPARE_FOR_SUBMISSION' } = {}) {
  const llamadas = []; let jwtOk = false; let polls = 0;
  const s = await servidor(async (req, cuerpo) => {
    const u = new URL(req.url, 'http://x');
    llamadas.push({ m: req.method, p: u.pathname, q: decodeURIComponent(u.search), b: cuerpo.length ? JSON.parse(cuerpo) : null });
    const jwt = (req.headers.authorization || '').replace('Bearer ', '').split('.');
    jwtOk = verificar('sha256', Buffer.from(jwt[0] + '.' + jwt[1]), { key: ec.publicKey, dsaEncoding: 'ieee-p1363' }, Buffer.from(jwt[2] || '', 'base64url'));
    if (!jwtOk) return [401, { errors: [{ title: 'NOT_AUTHORIZED' }] }];
    const P = u.pathname;
    if (P === '/v1/apps') return [200, { data: [{ id: 'A1', attributes: { name: 'PandarIA Fit', primaryLocale: 'es-MX' } }] }];
    if (P === '/v1/apps/A1/betaAppLocalizations') return [200, { data: [{ attributes: { locale: 'es-MX' } }, { attributes: { locale: 'en-US' } }] }];
    if (P === '/v1/builds' && u.search.includes('filter')) { polls++; return [200, { data: [{ id: 'B1', attributes: { version: '215', processingState: polls > 1 ? 'VALID' : 'PROCESSING' } }] }]; }
    if (P === '/v1/builds') return [200, { data: [] }];
    if (P === '/v1/builds/B1/betaBuildLocalizations') return [200, { data: [{ id: 'L1', attributes: { locale: 'es-MX' } }] }];
    if (P.startsWith('/v1/betaBuildLocalizations')) return [200, { data: {} }];
    if (P === '/v1/apps/A1/appStoreVersions') return [200, { data: version ? [{ id: 'V1', attributes: { versionString: version, appVersionState: estadoVersion } }] : [] }];
    if (P === '/v1/appStoreVersions' && req.method === 'POST') return crearFalla ? [409, { errors: [{ title: 'STATE_ERROR', detail: 'otra versión en revisión' }] }] : [201, { data: { id: 'V1', attributes: { versionString: '1.13', appVersionState: 'PREPARE_FOR_SUBMISSION' } } }];
    if (P === '/v1/appStoreVersions/V1/appStoreVersionLocalizations') return [200, { data: ['es-MX', 'en-US', 'pt-BR'].map((l, i) => ({ id: 'S' + i, attributes: { locale: l, whatsNew: null } })) }];
    if (P.startsWith('/v1/appStoreVersionLocalizations/')) return [200, { data: {} }];
    return [404, { errors: [{ title: 'no ' + P }] }];
  });
  const url = `http://127.0.0.1:${s.address().port}`;
  const args = modo === 'probar' ? ['scripts/notas-ios.mjs', '--probar'] : ['scripts/notas-ios.mjs', '--version', '1.13', '--build', '215', '--espera-min', '2'];
  const r = await correr(args, { ASC_KEY_ID: 'K1', ASC_ISSUER_ID: 'I1', ASC_KEY_P8: ec.privateKey.export({ type: 'pkcs8', format: 'pem' }), ASC_API: url, ASC_PAUSA_SEG: '0.2' });
  s.close();
  return { ...r, llamadas, jwtOk };
}
{
  const r = await probarApple({ crearFalla: true });
  t(r.code === 0, 'Apple: termina bien aunque no pueda crear la versión\n' + r.out);
  t(r.jwtOk, 'Apple: firma ES256 del JWT válida');
  const qp = r.llamadas.filter(c => c.p.startsWith('/v1/betaBuildLocalizations'));
  t(qp.length === 2 && qp[0].m === 'PATCH' && qp[1].m === 'POST' && qp[1].b.data.attributes.locale === 'en-US', 'Apple: «Qué probar» en es-MX (editar) y en-US (crear)');
  t(/^Qué probar/.test(qp[0].b.data.attributes.whatsNew) && /^What to test/.test(qp[1].b.data.attributes.whatsNew), 'Apple: cada idioma con su texto');
  t(/no deja crearla ahora/.test(r.out) && /quedan para cuando Apple deje editarla/.test(r.out), 'Apple: avisa si la versión no se puede crear');
  t(!r.llamadas.some(c => c.p.startsWith('/v1/appStoreVersionLocalizations/')), 'Apple: no toca novedades sin versión');
}
{
  const r = await probarApple({ crearFalla: false });
  const nv = r.llamadas.filter(c => c.p.startsWith('/v1/appStoreVersionLocalizations/'));
  t(r.code === 0 && nv.length === 3, 'Apple: crea la versión y pone novedades en 3 idiomas\n' + r.out);
  t(nv.every(c => Object.keys(c.b.data.attributes).join() === 'whatsNew'), 'Apple: solo cambia «whatsNew»');
  t(/^(O PandarIA chega|Correções em|• Widgets novos|• Jejum|• As dicas|• O Mi PandarIA|• Pesos mais|• Seus dados|• Depois da)/.test(nv[2].b.data.attributes.whatsNew), 'Apple: pt-BR con texto en portugués');
}
{
  const r = await probarApple({ version: '1.13', estadoVersion: 'WAITING_FOR_REVIEW' });
  t(r.code === 0 && /no se puede editar/.test(r.out) && !r.llamadas.some(c => c.p.startsWith('/v1/appStoreVersionLocalizations/')), 'Apple: no toca una versión en revisión');
}
{ // 1.14: con otra versión en revisión (la 1.13.2), una subida de la 1.13 a TestFlight no crea ni toca ninguna versión de la App Store
  const r = await probarApple({ version: '1.13.2', estadoVersion: 'WAITING_FOR_REVIEW' });
  t(r.code === 0 && /está en revisión o esperando su lanzamiento/.test(r.out) && !r.llamadas.some(c => (c.p === '/v1/appStoreVersions' && c.m === 'POST') || c.p.startsWith('/v1/appStoreVersionLocalizations')), 'Apple: con otra versión en revisión no crea ni toca versiones\n' + r.out);
}
{
  const r = await probarApple({ modo: 'probar' });
  t(r.code === 0 && /no se cambió nada/.test(r.out) && r.llamadas.every(c => c.m === 'GET'), 'Apple: la prueba de conexión solo lee\n' + r.out);
}

console.log(`Tiendas: ${ok} bien, ${mal} mal`);
process.exit(mal ? 1 : 0);
