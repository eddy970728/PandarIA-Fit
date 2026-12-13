// Envía a revisión de Apple una versión de iOS (pedido de Eddy, 13 dic 2026: «Publica la 1.13.3 en App Store ya»).
// Uso: node scripts/enviar-revision-ios.mjs 1.13.3 73 [--enviar]
// Sin --enviar solo comprueba y explica qué haría. Con --enviar:
//  1. crea la versión si no existe y pone «Novedades» (es-MX, en-US, pt-BR) desde notas-tienda/ios-novedades-*.txt si faltan;
//  2. espera a que la compilación esté procesada (VALID) y marca el cifrado exento si Apple lo pide;
//  3. engancha esa compilación a la versión y deja el lanzamiento automático tras la aprobación;
//  4. crea (o reutiliza) el envío a revisión, le añade la versión y lo envía.
// Nunca toca otra versión ni una ya enviada o aprobada.
import { sign } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
const API = 'https://api.appstoreconnect.apple.com', BUNDLE = 'com.pandaria.fit';
const VER = process.argv[2], BUILD = process.argv[3], ENVIAR = process.argv.includes('--enviar');
const KID = process.env.ASC_KEY_ID, ISS = process.env.ASC_ISSUER_ID, P8 = process.env.ASC_KEY_P8;
const fallo = m => { console.error('ERROR: ' + m); process.exit(1); };
if (!/^\d+\.\d+(\.\d+)?$/.test(VER || '') || !/^\d+$/.test(BUILD || '')) fallo('uso: enviar-revision-ios.mjs 1.13.3 73 [--enviar]');
if (!KID || !ISS || !P8) fallo('faltan los secretos ASC_KEY_ID, ASC_ISSUER_ID o ASC_KEY_P8');
const b64u = b => Buffer.from(b).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
function token() { const t = Math.floor(Date.now() / 1000);
  const c = b64u(JSON.stringify({ alg: 'ES256', kid: KID, typ: 'JWT' })), p = b64u(JSON.stringify({ iss: ISS, iat: t, exp: t + 900, aud: 'appstoreconnect-v1' }));
  return `${c}.${p}.${b64u(sign('sha256', Buffer.from(`${c}.${p}`), { key: P8, dsaEncoding: 'ieee-p1363' }))}`; }
async function api(m, ruta, cuerpo) {
  const r = await fetch(API + ruta, { method: m, headers: { authorization: 'Bearer ' + token(), ...(cuerpo ? { 'content-type': 'application/json' } : {}) }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
  const t = await r.text(); let j = {}; try { j = t ? JSON.parse(t) : {}; } catch {}
  if (!r.ok) throw new Error(`${m} ${ruta.split('?')[0]} → ${r.status} ${(j.errors || []).map(e => e.detail || e.title).join(' | ') || t}`);
  return j; }
const espera = s => new Promise(r => setTimeout(r, s * 1000));
const NOTAS = { 'es-MX': 'es', 'en-US': 'en', 'pt-BR': 'pt' };
const notas = l => { const f = `notas-tienda/ios-novedades-${l}.txt`; return existsSync(f) ? readFileSync(f, 'utf8').trim() : ''; };
(async () => {
  const app = (await api('GET', `/v1/apps?filter[bundleId]=${BUNDLE}`)).data[0]; if (!app) fallo('no encuentro la app');
  let v = (await api('GET', `/v1/apps/${app.id}/appStoreVersions?filter[versionString]=${VER}&filter[platform]=IOS`)).data[0];
  // Apple solo deja una versión en preparación: si hay otra (p. ej. la 1.14 que crea TestFlight para sus notas), se le cambia el número
  // a esta y se le ponen sus Novedades; la siguiente versión se vuelve a crear después con su número.
  let renombrada = false;
  if (!v) { const prep = (await api('GET', `/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS&filter[appStoreState]=PREPARE_FOR_SUBMISSION`)).data[0];
    if (prep) { console.log(`Hay otra versión en preparación (${prep.attributes.versionString})${ENVIAR ? ': la paso a ' + VER : ': con --enviar la pasaría a ' + VER}.`);
      if (ENVIAR) { v = (await api('PATCH', `/v1/appStoreVersions/${prep.id}`, { data: { type: 'appStoreVersions', id: prep.id, attributes: { versionString: VER } } })).data; renombrada = true; } } }
  if (!v) { if (!ENVIAR) console.log(`La versión ${VER} no existe: con --enviar la crearía.`);
    else { v = (await api('POST', '/v1/appStoreVersions', { data: { type: 'appStoreVersions', attributes: { platform: 'IOS', versionString: VER, releaseType: 'AFTER_APPROVAL' }, relationships: { app: { data: { type: 'apps', id: app.id } } } } })).data; console.log(`Versión ${VER} creada.`); } }
  if (v) { const a = v.attributes; console.log(`Versión ${VER}: ${a.appStoreState} · ${a.appVersionState || ''} · lanzamiento ${a.releaseType}`);
    if (!['PREPARE_FOR_SUBMISSION', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED', 'INVALID_BINARY'].includes(a.appStoreState)) { console.log('Esta versión ya está enviada o aprobada: no hago nada.'); return; }
    const locs = (await api('GET', `/v1/appStoreVersions/${v.id}/appStoreVersionLocalizations`)).data;
    for (const L of locs) { const k = NOTAS[L.attributes.locale], txt = k && notas(k);
      if (k && txt && (!L.attributes.whatsNew || (renombrada && L.attributes.whatsNew !== txt))) { console.log(`Novedades ${L.attributes.locale}: ${renombrada ? 'las de ' + VER : 'faltan'}${ENVIAR ? ' → las pongo' : ''}`); if (ENVIAR) await api('PATCH', `/v1/appStoreVersionLocalizations/${L.id}`, { data: { type: 'appStoreVersionLocalizations', id: L.id, attributes: { whatsNew: txt } } }); }
      else console.log(`Novedades ${L.attributes.locale}: ${L.attributes.whatsNew ? 'ok («' + L.attributes.whatsNew.split('\n')[0] + '»)' : 'vacías'}`); } }
  let b = null;
  for (let i = 0; i < (ENVIAR ? 35 : 1); i++) {
    b = (await api('GET', `/v1/builds?filter[app]=${app.id}&filter[version]=${BUILD}&filter[preReleaseVersion.version]=${VER}&filter[preReleaseVersion.platform]=IOS`)).data[0];
    if (b && b.attributes.processingState === 'VALID') break;
    console.log(`Compilación ${BUILD}: ${b ? b.attributes.processingState : 'aún no aparece'}${ENVIAR ? ' · espero 1 min' : ''}`); if (ENVIAR) await espera(60); }
  if (!b || b.attributes.processingState !== 'VALID') { if (ENVIAR) fallo(`la compilación ${BUILD} no está lista`); return; }
  console.log(`Compilación ${BUILD}: VALID · cifrado ${b.attributes.usesNonExemptEncryption}`);
  if (!ENVIAR || !v) { console.log('Modo consulta: con --enviar engancharía la compilación, dejaría el lanzamiento automático tras la aprobación y la enviaría a revisión.'); return; }
  if (b.attributes.usesNonExemptEncryption == null) { await api('PATCH', `/v1/builds/${b.id}`, { data: { type: 'builds', id: b.id, attributes: { usesNonExemptEncryption: false } } }); console.log('Cifrado: marcado como exento (solo HTTPS).'); }
  await api('PATCH', `/v1/appStoreVersions/${v.id}/relationships/build`, { data: { type: 'builds', id: b.id } });
  await api('PATCH', `/v1/appStoreVersions/${v.id}`, { data: { type: 'appStoreVersions', id: v.id, attributes: { releaseType: 'AFTER_APPROVAL' } } });
  console.log(`Compilación ${BUILD} enganchada a ${VER}; lanzamiento automático al aprobarse.`);
  let rs = (await api('GET', `/v1/reviewSubmissions?filter[app]=${app.id}&filter[platform]=IOS&filter[state]=READY_FOR_REVIEW`)).data[0];
  if (!rs) rs = (await api('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: { data: { type: 'apps', id: app.id } } } } })).data;
  try { await api('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: { data: { type: 'reviewSubmissions', id: rs.id } }, appStoreVersion: { data: { type: 'appStoreVersions', id: v.id } } } } }); }
  catch (e) { if (!/already|ya /i.test(e.message)) throw e; console.log('La versión ya estaba en el envío.'); }
  await api('PATCH', `/v1/reviewSubmissions/${rs.id}`, { data: { type: 'reviewSubmissions', id: rs.id, attributes: { submitted: true } } });
  await espera(10);
  const v2 = (await api('GET', `/v1/appStoreVersions/${v.id}`)).data.attributes;
  console.log(`Enviada a revisión: estado ${v2.appStoreState} · ${v2.appVersionState || ''}`);
})().catch(e => fallo(e.message));
