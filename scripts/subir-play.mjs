#!/usr/bin/env node
// 1.13 · Sube el AAB a Google Play (prueba interna y/o cerrada) con las notas de la versión.
// Sin dependencias: firma el JWT de la cuenta de servicio con crypto de Node y usa la API REST de Android Publisher.
//
// Uso (en GitHub Actions):
//   PLAY_JSON='<contenido del JSON>' node scripts/subir-play.mjs --aab PandarIA-Fit.aab --vc 210 --nombre "1.13.210" --pistas interna,cerrada
// Variables opcionales:
//   PLAY_PISTA_CERRADA  nombre de la pista cerrada si no es «alpha» (se detecta sola si solo hay una)
//   PLAY_API            otra dirección de la API (solo para las pruebas con un servidor falso)
// La llave nunca se imprime ni se guarda en disco.

import { readFileSync, existsSync } from 'node:fs';
import { createSign } from 'node:crypto';
import { permitidaPlay as permitida } from './tiendas-lista.mjs';

const PKG = 'com.pandaria.fit';
const API = (process.env.PLAY_API || 'https://androidpublisher.googleapis.com').replace(/\/$/, '');
const IDIOMAS = ['es-419', 'en-US', 'pt-BR'];
const MAX_NOTA = 500;

const arg = (k, def) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : def; };
const AAB = arg('aab', 'PandarIA-Fit.aab');
const VC = String(arg('vc', '') || '');
const NOMBRE = arg('nombre', VC);
const PISTAS = (arg('pistas', 'interna,cerrada') || '').split(',').map(s => s.trim()).filter(Boolean);
const DIR_NOTAS = arg('notas', 'notas-tienda');
const SOLO_COMPROBAR = process.argv.includes('--comprobar');
const PROBAR = process.argv.includes('--probar');   // prueba de conexión: abre una edición, lee y la descarta
const BORRADOR = process.argv.includes('--borrador');   // 1.13.1: la versión queda como borrador (no se publica ni va a revisión)

const fallo = m => { console.error('ERROR: ' + m); process.exit(1); };

// ---------- Notas ----------
export function leerNotas(dir = DIR_NOTAS) {
  const notas = {};
  for (const l of IDIOMAS) {
    const f = `${dir}/play-${l}.txt`;
    if (!existsSync(f)) fallo(`falta ${f}`);
    const t = readFileSync(f, 'utf8').replace(/\r/g, '').trim();
    if (!t) fallo(`${f} está vacío`);
    const n = [...t].length;
    if (n > MAX_NOTA) fallo(`${f} tiene ${n} caracteres (máximo ${MAX_NOTA} en Google Play)`);
    if (/(…|\.\.\.)\s*$/m.test(t)) fallo(`${f} tiene una línea cortada con puntos suspensivos`);
    notas[l] = t;
  }
  return notas;
}

const notas = leerNotas();
if (SOLO_COMPROBAR) {
  for (const l of IDIOMAS) console.log(`${l}: ${[...notas[l]].length} caracteres`);
  console.log('Notas de Google Play correctas');
  process.exit(0);
}

if (!PROBAR) {
  if (!/^\d+$/.test(VC)) fallo('falta --vc (versionCode)');
  if (!existsSync(AAB)) fallo(`no existe ${AAB}`);
}
for (const p of PISTAS) if (!['interna', 'cerrada'].includes(p)) fallo(`pista desconocida: ${p} (usa interna y/o cerrada)`);

// ---------- Acceso ----------
let cuenta;
try { cuenta = JSON.parse(process.env.PLAY_JSON || ''); } catch { fallo('el secreto PLAY_SERVICE_ACCOUNT_JSON no es un JSON válido (pégalo completo, con las llaves { })'); }
if (!cuenta.client_email || !cuenta.private_key) fallo('al JSON le falta client_email o private_key: ¿es la llave de la cuenta de servicio?');

const b64u = b => Buffer.from(b).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
async function token() {
  const ahora = Math.floor(Date.now() / 1000);
  const aud = cuenta.token_uri || 'https://oauth2.googleapis.com/token';
  const cab = b64u(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const cue = b64u(JSON.stringify({ iss: cuenta.client_email, scope: 'https://www.googleapis.com/auth/androidpublisher', aud, iat: ahora, exp: ahora + 3600 }));
  const s = createSign('RSA-SHA256'); s.update(`${cab}.${cue}`);
  const jwt = `${cab}.${cue}.${b64u(s.sign(cuenta.private_key))}`;
  const r = await fetch(aud, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) fallo(`Google no dio acceso a la cuenta de servicio (${r.status} ${j.error || ''} ${j.error_description || ''}). Revisa que la API esté habilitada y que la llave sea la última que creaste.`);
  return j.access_token;
}

let TK;
async function api(metodo, ruta, { cuerpo, binario, subida, query = '' } = {}) {
  const base = subida ? `${API}/upload/androidpublisher/v3/applications/${PKG}` : `${API}/androidpublisher/v3/applications/${PKG}`;
  if (!permitida(metodo, ruta, cuerpo)) fallo(`llamada no permitida por la lista cerrada: ${metodo} ${ruta}`);
  const headers = { authorization: `Bearer ${TK}` };
  let body;
  if (binario) { headers['content-type'] = 'application/octet-stream'; body = binario; }
  else if (cuerpo) { headers['content-type'] = 'application/json'; body = JSON.stringify(cuerpo); }
  for (let intento = 1; ; intento++) {
    const r = await fetch(base + ruta + query, { method: metodo, headers, body });
    const txt = await r.text();
    let j = {}; try { j = txt ? JSON.parse(txt) : {}; } catch { j = { texto: txt }; }
    if (r.ok) return j;
    const msg = j.error?.message || j.texto || txt;
    if (r.status >= 500 && intento < 3) { console.log(`Google respondió ${r.status}; reintento ${intento}…`); await new Promise(z => setTimeout(z, 4000 * intento)); continue; }
    const e = new Error(`${metodo} ${ruta} → ${r.status}: ${msg}`); e.status = r.status; e.msg = msg; throw e;
  }
}

function explicar(e) {
  const m = e.msg || e.message || '';
  if (m && (e.status === 401 || e.status === 403)) console.error('Respuesta de Google: ' + m.slice(0, 700)); // 26 dic: el mensaje exacto (p. ej. falta una declaración)
  if (e.status === 401 || e.status === 403) {
    if (/permission|caller does not have/i.test(m)) return 'la cuenta de servicio no tiene permiso en Play Console. Invítala en Usuarios y permisos con «Publicar apps en canales de prueba» para PandarIA Fit (puede tardar hasta 24 h en activarse).';
    if (/not been used|disabled|SERVICE_DISABLED/i.test(m)) return 'la API de Google Play no está habilitada en el proyecto de Google Cloud de la cuenta de servicio.';
  }
  return m;
}

// ---------- Subida ----------
(async () => {
  TK = await token();
  const edit = await api('POST', '/edits', { cuerpo: {} });
  const E = `/edits/${edit.id}`;
  const cancelar = async () => { try { await api('DELETE', E); } catch {} };
  if (PROBAR) {
    try {
      const tr = await api('GET', `${E}/tracks`);
      console.log('Google Play: conexión correcta');
      for (const t of tr.tracks || []) {
        const rel = (t.releases || []).map(r => `${r.name || r.versionCodes?.join('/') || '?'} [${r.status}]`).join(', ');
        console.log(`  Pista ${t.track}: ${rel || '(vacía)'}`);
      }
      const li = await api('GET', `${E}/listings`);
      console.log('  Idiomas de la ficha: ' + ((li.listings || []).map(x => x.language).join(', ') || '(ninguno)'));
    } catch (e) { await cancelar(); fallo('Google Play: ' + explicar(e)); }
    await cancelar();
    console.log('Prueba de conexión con Google Play terminada: no se cambió nada.');
    return;
  }
  try {
    // Idiomas de la ficha: Play solo guarda notas en idiomas que tiene la app
    let idiomasFicha = IDIOMAS;
    try {
      const li = await api('GET', `${E}/listings`);
      const tiene = new Set((li.listings || []).map(x => x.language));
      if (tiene.size) idiomasFicha = IDIOMAS.filter(l => tiene.has(l));
      const sin = IDIOMAS.filter(l => !idiomasFicha.includes(l));
      if (sin.length) console.log(`Aviso: la ficha de Play no tiene ${sin.join(', ')}; esas notas no se suben.`);
      if (!idiomasFicha.length) idiomasFicha = ['es-419'];
    } catch (e) { console.log('Aviso: no se pudieron leer los idiomas de la ficha; se suben las 3 notas. ' + e.message); }

    // AAB (si se vuelve a ejecutar el mismo run, ya está subido y se reutiliza)
    const bytes = readFileSync(AAB);
    console.log(`Subiendo ${AAB} (${(bytes.length / 1048576).toFixed(1)} MB)…`);
    try {
      const b = await api('POST', `${E}/bundles`, { binario: bytes, subida: true, query: '?uploadType=media' });
      if (String(b.versionCode) !== VC) throw new Error(`el AAB dice versionCode ${b.versionCode} y se esperaba ${VC}`);
      console.log(`AAB subido: versionCode ${b.versionCode}`);
    } catch (e) {
      if (/already been used|ya se ha usado/i.test(e.msg || '')) console.log(`El versionCode ${VC} ya estaba en Play: se reutiliza.`);
      else throw e;
    }

    // Pistas
    const tr = await api('GET', `${E}/tracks`);
    const nombres = (tr.tracks || []).map(t => t.track);
    console.log('Pistas de Play: ' + (nombres.join(', ') || '(ninguna)'));
    const destino = [];
    if (PISTAS.includes('interna')) destino.push('internal');
    if (PISTAS.includes('cerrada')) {
      let c = process.env.PLAY_PISTA_CERRADA || '';
      if (!c) {
        const otras = nombres.filter(n => !['production', 'beta', 'internal'].includes(n) && !/^wear:|^tv:|^automotive:/.test(n));
        c = otras.includes('alpha') ? 'alpha' : (otras.length === 1 ? otras[0] : 'alpha');
        if (otras.length > 1 && !otras.includes('alpha')) fallo(`hay varias pistas cerradas (${otras.join(', ')}); define la variable PLAY_PISTA_CERRADA`);
      }
      destino.push(c);
    }
    const releaseNotes = idiomasFicha.map(l => ({ language: l, text: notas[l] }));
    for (const t of destino) {
      await api('PUT', `${E}/tracks/${encodeURIComponent(t)}`, { cuerpo: { track: t, releases: [{ name: NOMBRE, versionCodes: [VC], status: BORRADOR ? 'draft' : 'completed', releaseNotes }] } });
      console.log(`Pista ${t === 'internal' ? 'interna' : t + ' (cerrada)'}: ${NOMBRE} con notas en ${idiomasFicha.join(', ')}${BORRADOR ? ' (BORRADOR: no se publica)' : ''}`);
    }

    // Confirmar
    try {
      if (BORRADOR){
        // Un borrador no se publica ni va a revisión. Play decide si el parámetro hace falta: primero sin él y, si lo pide, con él.
        try { await api('POST', `${E}:commit`); }
        catch (e) { if (/changesNotSentForReview/i.test(e.msg || '') && !/must not be set/i.test(e.msg || '')) await api('POST', `${E}:commit`, { query: '?changesNotSentForReview=true' }); else throw e; }
        console.log('Listo: la versión está como BORRADOR en la prueba interna. Completa en Play Console lo que pida (Apps de salud) y publícala desde allí.');
        return;
      }
      await api('POST', `${E}:commit`);
      console.log('Listo: Google Play tiene la versión. La interna llega en minutos; la cerrada pasa por la revisión de Google.');
    } catch (e) {
      if (/changesNotSentForReview/i.test(e.msg || '')) {
        await api('POST', `${E}:commit`, { query: '?changesNotSentForReview=true' });
        console.log('AVISO: Play no deja enviar a revisión desde aquí. Abre Play Console › Resumen de publicación › «Enviar cambios a revisión».');
      } else throw e;
    }
  } catch (e) {
    await cancelar();
    fallo('Google Play: ' + explicar(e));
  }
})().catch(e => fallo(e.message));
