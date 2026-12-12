// Publica en la App Store una versión ya aprobada por Apple (pedido de Eddy, 12 dic 2026: «publícalos con sumo cuidado»).
// Uso: node scripts/publicar-ios.mjs 1.13.2 [--publicar]
// Sin --publicar solo consulta y explica qué haría. Con --publicar:
//  - si la versión espera al desarrollador (PENDING_DEVELOPER_RELEASE), la publica;
//  - si tenía fecha programada y Apple ya la aprobó, quita la fecha (lanzamiento manual) y la publica;
//  - en cualquier otro estado no toca nada.
import { sign } from 'node:crypto';
const API = 'https://api.appstoreconnect.apple.com', BUNDLE = 'com.pandaria.fit';
const VER = process.argv[2], PUBLICAR = process.argv.includes('--publicar');
const KID = process.env.ASC_KEY_ID, ISS = process.env.ASC_ISSUER_ID, P8 = process.env.ASC_KEY_P8;
const fallo = m => { console.error('ERROR: ' + m); process.exit(1); };
if (!/^\d+\.\d+(\.\d+)?$/.test(VER || '')) fallo('falta la versión (p. ej. 1.13.2)');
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
const ver = async id => (await api('GET', `/v1/appStoreVersions/${id}`)).data;
(async () => {
  const app = (await api('GET', `/v1/apps?filter[bundleId]=${BUNDLE}`)).data[0]; if (!app) fallo('no encuentro la app');
  const vs = (await api('GET', `/v1/apps/${app.id}/appStoreVersions?filter[versionString]=${VER}&filter[platform]=IOS`)).data;
  if (vs.length !== 1) fallo(`encontré ${vs.length} versiones ${VER} de iOS`);
  let v = vs[0]; const a = () => v.attributes;
  console.log(`Versión ${VER}: estado ${a().appStoreState} · ${a().appVersionState || ''} · lanzamiento ${a().releaseType} · fecha ${a().earliestReleaseDate || '—'}`);
  if (a().appStoreState === 'READY_FOR_SALE' || a().appVersionState === 'READY_FOR_DISTRIBUTION') { console.log('Ya está publicada: no hago nada.'); return; }
  const aprobada = ['PENDING_DEVELOPER_RELEASE', 'PENDING_APPLE_RELEASE'].includes(a().appStoreState) || ['PENDING_DEVELOPER_RELEASE', 'ACCEPTED'].includes(a().appVersionState);
  if (!aprobada) { console.log('No está aprobada y lista para publicar: no hago nada.'); return; }
  if (!PUBLICAR) { console.log('Modo consulta: con --publicar ' + (a().releaseType === 'MANUAL' ? 'la publicaría.' : 'pasaría el lanzamiento a manual y la publicaría.')); return; }
  if (a().releaseType !== 'MANUAL') {
    await api('PATCH', `/v1/appStoreVersions/${v.id}`, { data: { type: 'appStoreVersions', id: v.id, attributes: { releaseType: 'MANUAL', earliestReleaseDate: null } } });
    v = await ver(v.id); console.log(`Lanzamiento pasado a manual: estado ${a().appStoreState} · ${a().appVersionState || ''}`);
  }
  await api('POST', '/v1/appStoreVersionReleaseRequests', { data: { type: 'appStoreVersionReleaseRequests', relationships: { appStoreVersion: { data: { type: 'appStoreVersions', id: v.id } } } } });
  for (let i = 0; i < 6; i++) { await new Promise(r => setTimeout(r, 10000)); v = await ver(v.id); if (/READY_FOR_SALE|PROCESSING_FOR_APP_STORE|READY_FOR_DISTRIBUTION|PROCESSING_FOR_DISTRIBUTION/.test(`${a().appStoreState} ${a().appVersionState}`)) break; }
  console.log(`Publicación pedida a Apple: estado ${a().appStoreState} · ${a().appVersionState || ''}`);
})().catch(e => fallo(e.message));
