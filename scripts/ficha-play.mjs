#!/usr/bin/env node
// 1.13 · Ficha de Google Play (aprobada por Eddy el 6 dic): título, descripción corta y larga, capturas del teléfono
// y gráfico de funciones en es-419, en-US y pt-BR. Crea la ficha de un idioma si no existe.
// Los archivos están en tienda/play/<idioma>/ (titulo.txt, corta.txt, larga.txt, phoneScreenshots/*.png, featureGraphic.png).
// Lista cerrada: permitidaFicha (scripts/tiendas-lista.mjs). Las etiquetas no se pueden poner por la API: van a mano.
// Uso:
//   node scripts/ficha-play.mjs --comprobar        (revisa textos e imágenes, sin red)
//   PLAY_JSON='…' node scripts/ficha-play.mjs      (sube la ficha)
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { createSign } from 'node:crypto';
import { permitidaFicha } from './tiendas-lista.mjs';

const PKG = 'com.pandaria.fit';
const API = (process.env.PLAY_API || 'https://androidpublisher.googleapis.com').replace(/\/$/, '');
const DIR = process.env.FICHA_DIR || 'tienda/play';
const IDIOMAS = ['es-419', 'en-US', 'pt-BR', 'es-ES', 'es-US'];   // 1.14: fichas de España y de EE. UU.
const fallo = m => { console.error('ERROR: ' + m); process.exit(1); };

// ---------- Comprobar los archivos ----------
function medidasPNG(b) {
  if (b.slice(0, 8).toString('hex') === '89504e470d0a1a0a') return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b[0] === 0xff && b[1] === 0xd8) { // JPEG: busca el SOF
    let i = 2; while (i < b.length) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1], l = b.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + l; } }
  return null;
}
function leer() {
  const F = {};
  for (const l of IDIOMAS) {
    const d = `${DIR}/${l}`;
    const txt = f => { const p = `${d}/${f}`; if (!existsSync(p)) fallo(`falta ${p}`); return readFileSync(p, 'utf8').replace(/\r/g, '').trim(); };
    const title = txt('titulo.txt'), shortDescription = txt('corta.txt'), fullDescription = txt('larga.txt');
    const n = s => [...s].length;
    if (!title || n(title) > 30) fallo(`${l}: el título tiene ${n(title)} caracteres (máx. 30)`);
    if (!shortDescription || n(shortDescription) > 80) fallo(`${l}: la descripción corta tiene ${n(shortDescription)} (máx. 80)`);
    if (!fullDescription || n(fullDescription) > 4000) fallo(`${l}: la descripción larga tiene ${n(fullDescription)} (máx. 4000)`);
    if (/(…|\.\.\.)\s*$/m.test(title + '\n' + shortDescription + '\n' + fullDescription)) fallo(`${l}: hay texto cortado con puntos suspensivos`);
    const cd = `${d}/phoneScreenshots`;
    const caps = existsSync(cd) ? readdirSync(cd).filter(f => /\.(png|jpe?g)$/i.test(f)).sort().map(f => `${cd}/${f}`) : [];
    if (caps.length < 2 || caps.length > 8) fallo(`${l}: hacen falta de 2 a 8 capturas del teléfono (hay ${caps.length})`);
    for (const c of caps) {
      if (statSync(c).size > 8 * 1048576) fallo(`${c} pesa más de 8 MB`);
      const m = medidasPNG(readFileSync(c)); if (!m) fallo(`${c} no es PNG ni JPEG`);
      const [w, h] = m; if (Math.min(w, h) < 320 || Math.max(w, h) > 3840 || Math.max(w, h) / Math.min(w, h) > 2) fallo(`${c}: ${w}×${h} no vale para Play (lado de 320 a 3840 px, proporción hasta 2:1)`);
    }
    const g = `${d}/featureGraphic.png`; let grafico = null;
    if (existsSync(g)) { const m = medidasPNG(readFileSync(g)); if (!m || m[0] !== 1024 || m[1] !== 500) fallo(`${g} tiene que medir 1024×500`); grafico = g; }
    F[l] = {title, shortDescription, fullDescription, caps, grafico};
  }
  return F;
}
const F = leer();
if (process.argv.includes('--comprobar')) {
  for (const l of IDIOMAS) console.log(`${l}: «${F[l].title}» · corta ${[...F[l].shortDescription].length} · larga ${[...F[l].fullDescription].length} · ${F[l].caps.length} capturas${F[l].grafico ? ' · gráfico' : ''}`);
  console.log('Ficha de Google Play correcta'); process.exit(0);
}

// ---------- Acceso (igual que subir-play.mjs) ----------
let cuenta; try { cuenta = JSON.parse(process.env.PLAY_JSON || ''); } catch { fallo('falta el secreto PLAY_SERVICE_ACCOUNT_JSON o no es un JSON válido'); }
const b64u = b => Buffer.from(b).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
async function token() {
  const ahora = Math.floor(Date.now() / 1000), aud = cuenta.token_uri || 'https://oauth2.googleapis.com/token';
  const cab = b64u(JSON.stringify({alg: 'RS256', typ: 'JWT'})), cue = b64u(JSON.stringify({iss: cuenta.client_email, scope: 'https://www.googleapis.com/auth/androidpublisher', aud, iat: ahora, exp: ahora + 3600}));
  const s = createSign('RSA-SHA256'); s.update(`${cab}.${cue}`);
  const r = await fetch(aud, {method: 'POST', headers: {'content-type': 'application/x-www-form-urlencoded'}, body: new URLSearchParams({grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${cab}.${cue}.${b64u(s.sign(cuenta.private_key))}`})});
  const j = await r.json().catch(() => ({})); if (!r.ok || !j.access_token) fallo(`Google no dio acceso (${r.status} ${j.error || ''})`); return j.access_token;
}
let TK;
async function api(metodo, ruta, {cuerpo, binario, tipo, subida, query = ''} = {}) {
  if (!permitidaFicha(metodo, ruta, cuerpo)) fallo(`llamada no permitida por la lista cerrada: ${metodo} ${ruta}`);
  const base = `${API}${subida ? '/upload' : ''}/androidpublisher/v3/applications/${PKG}`;
  const headers = {authorization: `Bearer ${TK}`};
  let body; if (binario) { headers['content-type'] = tipo; body = binario; } else if (cuerpo) { headers['content-type'] = 'application/json'; body = JSON.stringify(cuerpo); }
  for (let i = 1; ; i++) {
    const r = await fetch(base + ruta + (subida ? '?uploadType=media' : query), {method: metodo, headers, body});
    const txt = await r.text(); let j = {}; try { j = txt ? JSON.parse(txt) : {}; } catch {}
    if (r.ok) return j;
    if (r.status >= 500 && i < 3) { await new Promise(z => setTimeout(z, 4000 * i)); continue; }
    const e = new Error(`${metodo} ${ruta} → ${r.status}: ${j.error?.message || txt}`); e.msg = j.error?.message || txt; throw e;
  }
}

(async () => {
  TK = await token();
  const E = `/edits/${(await api('POST', '/edits', {cuerpo: {}})).id}`;
  try {
    const vivas = (await api('GET', `${E}/listings`)).listings || [], antes = new Set(vivas.map(x => x.language));
    // 30 dic · FICHA_SOLO=larga: solo la descripción larga y solo si lo publicado es igual a lo de aquí salvo las líneas de FICHA_LINEA (así nunca se pisa algo cambiado a mano)
    if (process.env.FICHA_SOLO === 'larga') {
      const re = new RegExp(process.env.FICHA_LINEA || '^$'), lim = t => String(t || '').replace(/\r/g, '').trim().split('\n').map(x => x.trimEnd()), cambios = [];
      for (const v of vivas) {
        if (!F[v.language]) { console.log(`${v.language}: publicada y sin archivo aquí; no se toca`); continue; }
        const A = lim(v.fullDescription), B = lim(F[v.language].fullDescription), dif = [];
        for (let i = 0; i < Math.max(A.length, B.length); i++) if (A[i] !== B[i]) dif.push([A[i] || '', B[i] || '']);
        dif.forEach(([x, y]) => console.log(`${v.language}: «${x}» → «${y}»`));
        if (dif.some(([x, y]) => !re.test(x) || !re.test(y))) throw new Error(`${v.language}: lo publicado es distinto en algo más; no se cambia nada`);
        if (dif.length) cambios.push(v.language); else console.log(`${v.language}: ya está igual`);
      }
      if (process.env.FICHA_MIRAR || !cambios.length) { await api('DELETE', E); console.log(`Solo mirar: cambiarían ${cambios.length}`); return; }
      for (const l of cambios) await api('PATCH', `${E}/listings/${l}`, {cuerpo: {language: l, fullDescription: F[l].fullDescription}});
    } else
    for (const l of IDIOMAS) {
      const f = F[l];
      // la ficha que ya existe se cambia (PATCH, sin tocar lo demás); la de un idioma nuevo se crea (PUT)
      await api(antes.has(l) ? 'PATCH' : 'PUT', `${E}/listings/${l}`, {cuerpo: {language: l, title: f.title, shortDescription: f.shortDescription, fullDescription: f.fullDescription}});
      console.log(`${l}: textos ${antes.has(l) ? 'actualizados' : '(ficha nueva)'} · «${f.title}»`);
      await api('DELETE', `${E}/listings/${l}/phoneScreenshots`);
      for (const c of f.caps) await api('POST', `${E}/listings/${l}/phoneScreenshots`, {binario: readFileSync(c), tipo: /\.png$/i.test(c) ? 'image/png' : 'image/jpeg', subida: true});
      console.log(`${l}: ${f.caps.length} capturas del teléfono`);
      if (f.grafico) {
        await api('DELETE', `${E}/listings/${l}/featureGraphic`);
        await api('POST', `${E}/listings/${l}/featureGraphic`, {binario: readFileSync(f.grafico), tipo: 'image/png', subida: true});
        console.log(`${l}: gráfico de funciones`);
      }
    }
    try { await api('POST', `${E}:commit`); console.log('Listo: la ficha se envió a Google (los cambios de ficha pasan una revisión corta).'); }
    catch (e) {
      if (!/changesNotSentForReview/i.test(e.msg || '')) throw e;
      await api('POST', `${E}:commit`, {query: '?changesNotSentForReview=true'});
      console.log('AVISO: la ficha quedó guardada, pero Play pide enviarla a revisión a mano: Play Console › Resumen de publicación › «Enviar cambios a revisión».');
    }
  } catch (e) { try { await api('DELETE', E); } catch {} fallo('Google Play: ' + (e.msg || e.message)); }
})().catch(e => fallo(e.message));
