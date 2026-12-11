#!/usr/bin/env node
// 1.13 · Notas de la versión en App Store Connect, sin dependencias (JWT ES256 con crypto de Node).
//  - «Qué probar» de TestFlight (betaBuildLocalizations) en la compilación recién subida.
//  - «Novedades de esta versión» (appStoreVersionLocalizations.whatsNew) en la versión de la App Store,
//    si se puede editar. Si la versión no existe, intenta crearla (Apple no deja mientras otra está en revisión).
//
// Uso:
//   node scripts/notas-ios.mjs --comprobar                       (solo revisa los textos, sin red)
//   node scripts/notas-ios.mjs --probar                          (prueba de conexión: solo lee, no cambia nada)
//   node scripts/notas-ios.mjs --version 1.13 --build 215        (espera a la compilación y pone las notas)
// Secretos: ASC_KEY_ID, ASC_ISSUER_ID, ASC_KEY_P8 (texto del .p8). Nunca se imprimen.
// ASC_API: otra dirección de la API (solo para las pruebas con un servidor falso).

import { readFileSync, existsSync } from 'node:fs';
import { sign } from 'node:crypto';
import { permitidaApple as permitida } from './tiendas-lista.mjs';

const BUNDLE = 'com.pandaria.fit';
const API = (process.env.ASC_API || 'https://api.appstoreconnect.apple.com').replace(/\/$/, '');
const DIR = 'notas-tienda';
const IDI = ['es', 'en', 'pt'];
const MAX = 4000;
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const tiene = k => process.argv.includes('--' + k);
const fallo = m => { console.error('ERROR: ' + m); process.exit(1); };
const aviso = m => console.log('AVISO: ' + m);

function leer(tipo) {
  const r = {};
  for (const l of IDI) {
    const f = `${DIR}/ios-${tipo}-${l}.txt`;
    if (!existsSync(f)) fallo(`falta ${f}`);
    const t = readFileSync(f, 'utf8').replace(/\r/g, '').trim();
    if (!t) fallo(`${f} está vacío`);
    if ([...t].length > MAX) fallo(`${f} tiene ${[...t].length} caracteres (máximo ${MAX})`);
    if (/(…|\.\.\.)\s*$/m.test(t)) fallo(`${f} tiene una línea cortada con puntos suspensivos`);
    r[l] = t;
  }
  return r;
}
const NOV = leer('novedades'), QUE = leer('que-probar');
const texto = (m, locale) => m[(locale || '').slice(0, 2)] || m.en;

if (tiene('comprobar')) {
  for (const l of IDI) console.log(`${l}: novedades ${[...NOV[l]].length} · qué probar ${[...QUE[l]].length} caracteres`);
  console.log('Notas de la App Store correctas');
  process.exit(0);
}

const KID = process.env.ASC_KEY_ID, ISS = process.env.ASC_ISSUER_ID, P8 = process.env.ASC_KEY_P8;
if (!KID || !ISS || !P8) fallo('faltan los secretos ASC_KEY_ID, ASC_ISSUER_ID o ASC_KEY_P8');

const b64u = b => Buffer.from(b).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
let jwt = '', jwtHasta = 0;
function token() {
  const ahora = Math.floor(Date.now() / 1000);
  if (jwt && ahora < jwtHasta - 60) return jwt;
  const cab = b64u(JSON.stringify({ alg: 'ES256', kid: KID, typ: 'JWT' }));
  const cue = b64u(JSON.stringify({ iss: ISS, iat: ahora, exp: ahora + 1080, aud: 'appstoreconnect-v1' }));
  let firma;
  try { firma = sign('sha256', Buffer.from(`${cab}.${cue}`), { key: P8, dsaEncoding: 'ieee-p1363' }); }
  catch { fallo('ASC_KEY_P8 no es una clave .p8 válida'); }
  jwt = `${cab}.${cue}.${b64u(firma)}`; jwtHasta = ahora + 1080;
  return jwt;
}

async function api(metodo, ruta, cuerpo) {
  if (!permitida(metodo, ruta, cuerpo)) fallo(`llamada no permitida por la lista cerrada: ${metodo} ${ruta.split('?')[0]}`);
  for (let i = 1; ; i++) {
    const r = await fetch(API + ruta, { method: metodo, headers: { authorization: `Bearer ${token()}`, ...(cuerpo ? { 'content-type': 'application/json' } : {}) }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
    const txt = await r.text(); let j = {}; try { j = txt ? JSON.parse(txt) : {}; } catch {}
    if (r.ok) return j;
    if ((r.status >= 500 || r.status === 429) && i < 4) { await new Promise(z => setTimeout(z, 5000 * i)); continue; }
    const det = (j.errors || []).map(e => `${e.title || ''}: ${e.detail || ''}`).join(' | ') || txt;
    const e = new Error(`${metodo} ${ruta.split('?')[0]} → ${r.status} ${det}`); e.status = r.status; throw e;
  }
}
const explicar = e => e.status === 401 ? 'Apple rechazó la clave (revisa ASC_KEY_ID, ASC_ISSUER_ID y ASC_KEY_P8)'
  : e.status === 403 ? 'la clave no tiene permiso para esto (hace falta Administración o Gestor de apps)' : e.message;

const EDITABLE = new Set(['PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED', 'INVALID_BINARY']);
const estado = v => v.attributes.appVersionState || v.attributes.appStoreState || '';

(async () => {
  let app;
  try { app = (await api('GET', `/v1/apps?filter[bundleId]=${BUNDLE}&fields[apps]=name,bundleId,primaryLocale`)).data?.[0]; }
  catch (e) { fallo(explicar(e)); }
  if (!app) fallo(`no aparece la app ${BUNDLE} en App Store Connect`);
  const A = app.id;

  if (tiene('probar')) {
    console.log(`Apple: conexión correcta · app «${app.attributes.name}» · idioma principal ${app.attributes.primaryLocale}`);
    const bl = await api('GET', `/v1/apps/${A}/betaAppLocalizations?fields[betaAppLocalizations]=locale`).catch(e => ({ error: e }));
    console.log('TestFlight, idiomas: ' + (bl.error ? explicar(bl.error) : (bl.data || []).map(x => x.attributes.locale).join(', ') || '(ninguno)'));
    const vs = await api('GET', `/v1/apps/${A}/appStoreVersions?filter[platform]=IOS&limit=5&fields[appStoreVersions]=versionString,appVersionState,appStoreState`).catch(e => ({ error: e }));
    console.log('Versiones App Store: ' + (vs.error ? explicar(vs.error) : (vs.data || []).map(v => `${v.attributes.versionString} (${estado(v)})`).join(', ')));
    const bs = await api('GET', `/v1/builds?filter[app]=${A}&sort=-uploadedDate&limit=3&fields[builds]=version,processingState,uploadedDate`).catch(e => ({ error: e }));
    console.log('Últimas compilaciones: ' + (bs.error ? explicar(bs.error) : (bs.data || []).map(b => `${b.attributes.version} (${b.attributes.processingState})`).join(', ')));
    console.log('Prueba de conexión con Apple terminada: no se cambió nada.');
    return;
  }

  const VER = arg('version'), BUILD = arg('build');
  if (!VER || !BUILD) fallo('faltan --version y --build');
  const espera = Number(arg('espera-min', '40'));

  // 1) Esperar a que Apple procese la compilación
  let build = null;
  const fin = Date.now() + espera * 60000;
  while (Date.now() < fin) {
    const r = await api('GET', `/v1/builds?filter[app]=${A}&filter[version]=${BUILD}&filter[preReleaseVersion.version]=${VER}&limit=1&fields[builds]=version,processingState`);
    build = r.data?.[0];
    const st = build?.attributes?.processingState;
    if (st === 'VALID') break;
    if (st === 'FAILED' || st === 'INVALID') fallo(`Apple marcó la compilación ${VER} (${BUILD}) como ${st}`);
    console.log(`Esperando a que Apple procese ${VER} (${BUILD})… ${st || 'todavía no aparece'}`);
    await new Promise(z => setTimeout(z, 1000 * Number(process.env.ASC_PAUSA_SEG || 30)));
  }
  if (build?.attributes?.processingState !== 'VALID') fallo(`la compilación ${VER} (${BUILD}) no terminó de procesarse en ${espera} min; vuelve a lanzar este paso más tarde`);
  console.log(`Compilación ${VER} (${BUILD}) lista en App Store Connect`);

  // 2) «Qué probar» de TestFlight en cada idioma de TestFlight
  let errores = 0, pendientes = 0;
  try {
    const locs = ((await api('GET', `/v1/apps/${A}/betaAppLocalizations?fields[betaAppLocalizations]=locale`)).data || []).map(x => x.attributes.locale);
    if (!locs.length) locs.push(app.attributes.primaryLocale || 'es-MX');
    const ya = (await api('GET', `/v1/builds/${build.id}/betaBuildLocalizations?fields[betaBuildLocalizations]=locale,whatsNew`)).data || [];
    for (const loc of locs) {
      const whatsNew = texto(QUE, loc);
      const ex = ya.find(x => x.attributes.locale === loc);
      if (ex) await api('PATCH', `/v1/betaBuildLocalizations/${ex.id}`, { data: { type: 'betaBuildLocalizations', id: ex.id, attributes: { whatsNew } } });
      else await api('POST', '/v1/betaBuildLocalizations', { data: { type: 'betaBuildLocalizations', attributes: { locale: loc, whatsNew }, relationships: { build: { data: { type: 'builds', id: build.id } } } } });
      console.log(`TestFlight «Qué probar» (${loc}): puesto`);
    }
  } catch (e) { errores++; aviso('no se pudo poner «Qué probar»: ' + explicar(e)); }

  // 3) «Novedades de esta versión» en la App Store
  // 1.14 · Si otra versión está en revisión o esperando su lanzamiento, no se crea ni se toca ninguna versión:
  // así una subida a TestFlight nunca puede afectar a un lanzamiento en curso. Las novedades se ponen en la próxima subida.
  const ENCURSO = new Set(['WAITING_FOR_REVIEW', 'IN_REVIEW', 'PENDING_DEVELOPER_RELEASE', 'PROCESSING_FOR_DISTRIBUTION', 'PENDING_APPLE_RELEASE', 'READY_FOR_REVIEW', 'ACCEPTED']);
  let otraEnCurso = null;
  try {
    const todas = (await api('GET', `/v1/apps/${A}/appStoreVersions?filter[platform]=IOS&limit=10&fields[appStoreVersions]=versionString,appVersionState,appStoreState`)).data || [];
    otraEnCurso = todas.find(x => x.attributes.versionString !== VER && ENCURSO.has(estado(x))) || null;
  } catch (e) { otraEnCurso = { attributes: { versionString: '?' } }; }
  if (otraEnCurso) { pendientes++; aviso(`la versión ${otraEnCurso.attributes.versionString} está en revisión o esperando su lanzamiento: no se crea ni se toca la versión ${VER} (las novedades irán en la próxima subida)`); }
  else try {
    let v = (await api('GET', `/v1/apps/${A}/appStoreVersions?filter[platform]=IOS&filter[versionString]=${VER}&fields[appStoreVersions]=versionString,appVersionState,appStoreState`)).data?.[0];
    if (!v) {
      try {
        v = (await api('POST', '/v1/appStoreVersions', { data: { type: 'appStoreVersions', attributes: { platform: 'IOS', versionString: VER }, relationships: { app: { data: { type: 'apps', id: A } } } } })).data;
        console.log(`Versión ${VER} creada en la App Store (en preparación, sin enviar a revisión)`);
      } catch (e) {
        pendientes++;
        aviso(`la versión ${VER} todavía no existe en la App Store y Apple no deja crearla ahora (normal si otra versión está en revisión). Las novedades se pondrán en la próxima subida. Detalle: ${explicar(e)}`);
        v = null;
      }
    }
    if (v) {
      const st = estado(v);
      if (!EDITABLE.has(st)) { pendientes++; aviso(`la versión ${VER} está en «${st}» y no se puede editar: las novedades quedan como estaban`); }
      else {
        const ls = (await api('GET', `/v1/appStoreVersions/${v.id}/appStoreVersionLocalizations?fields[appStoreVersionLocalizations]=locale,whatsNew`)).data || [];
        for (const l of ls) {
          const whatsNew = texto(NOV, l.attributes.locale);
          if (l.attributes.whatsNew === whatsNew) { console.log(`Novedades (${l.attributes.locale}): ya estaban`); continue; }
          try {
            await api('PATCH', `/v1/appStoreVersionLocalizations/${l.id}`, { data: { type: 'appStoreVersionLocalizations', id: l.id, attributes: { whatsNew } } });
            console.log(`Novedades (${l.attributes.locale}): puestas`);
          } catch (e) { errores++; aviso(`novedades (${l.attributes.locale}): ${explicar(e)}`); }
        }
        if (!ls.length) aviso(`la versión ${VER} no tiene idiomas todavía`);
      }
    }
  } catch (e) { errores++; aviso('no se pudieron poner las novedades: ' + explicar(e)); }

  // 4) 1.14 · Texto promocional (notas-tienda/ios-promo-*.txt, máx. 170): Apple deja cambiarlo sin revisión.
  // Se pone en la versión que está a la venta y en la que se prepara; nunca en una en revisión o esperando su lanzamiento.
  if (existsSync(`${DIR}/ios-promo-es.txt`)) try {
    const PRO = leer('promo');
    for (const l of IDI) if ([...PRO[l]].length > 170) fallo(`ios-promo-${l}.txt tiene más de 170 caracteres`);
    const todas = (await api('GET', `/v1/apps/${A}/appStoreVersions?filter[platform]=IOS&limit=10&fields[appStoreVersions]=versionString,appVersionState,appStoreState`)).data || [];
    const destino = todas.filter(x => ['READY_FOR_SALE', 'READY_FOR_DISTRIBUTION'].includes(estado(x)) || EDITABLE.has(estado(x)));
    for (const v of destino) {
      const ls = (await api('GET', `/v1/appStoreVersions/${v.id}/appStoreVersionLocalizations?fields[appStoreVersionLocalizations]=locale,promotionalText`)).data || [];
      for (const l of ls) {
        const promotionalText = texto(PRO, l.attributes.locale);
        if (l.attributes.promotionalText === promotionalText) continue;
        try { await api('PATCH', `/v1/appStoreVersionLocalizations/${l.id}`, { data: { type: 'appStoreVersionLocalizations', id: l.id, attributes: { promotionalText } } }); console.log(`Texto promocional (${v.attributes.versionString}, ${l.attributes.locale}): puesto`); }
        catch (e) { errores++; aviso(`texto promocional (${l.attributes.locale}): ${explicar(e)}`); }
      }
    }
  } catch (e) { errores++; aviso('no se pudo poner el texto promocional: ' + explicar(e)); }

  console.log(errores ? `Terminado con ${errores} aviso(s): la compilación está subida igual.`
    : pendientes ? '«Qué probar» puesto; las novedades de la versión quedan para cuando Apple deje editarla.' : 'Notas de Apple puestas («Qué probar» y novedades).');
})().catch(e => fallo(explicar(e)));
