// Auditoría 2 (dic 2026) · Compara las capturas de esta revisión con las de la anterior, píxel a píxel.
// Solo copia las que cambiaron (antes, después y una imagen con las diferencias en rojo) y arma una página para verlas lado a lado.
//   node tests/auditoria/comparar-capturas.mjs <carpeta anterior> <carpeta nueva> <carpeta de salida>
import fs from 'node:fs'; import path from 'node:path';
import jpeg from 'jpeg-js'; import { PNG } from 'pngjs'; import pixelmatch from 'pixelmatch';
const [ANT, NUE, SAL] = process.argv.slice(2), UMBRAL = +process.env.UMBRAL || 0.3; // % de píxeles distintos para contar como cambio
const lee = f => { const b = fs.readFileSync(f); return /\.png$/i.test(f) ? PNG.sync.read(b) : jpeg.decode(b, { useTArray: true }); };
if (!fs.existsSync(ANT)) { console.log('sin capturas de la revisión anterior: nada que comparar'); process.exit(0); }
fs.mkdirSync(SAL, { recursive: true });
const ims = fs.readdirSync(NUE).filter(f => /\.(jpe?g|png)$/i.test(f)).sort(), cambios = [], nuevas = [];
for (const f of ims) {
  const a = path.join(ANT, f), b = path.join(NUE, f);
  if (!fs.existsSync(a)) { nuevas.push(f); continue; }
  let A, B; try { A = lee(a); B = lee(b); } catch (e) { continue; }
  if (A.width !== B.width || A.height !== B.height) { cambios.push({ f, pct: 100, tam: `${A.width}×${A.height} → ${B.width}×${B.height}` }); fs.copyFileSync(a, path.join(SAL, 'antes-' + f)); fs.copyFileSync(b, path.join(SAL, 'despues-' + f)); continue; }
  const D = new PNG({ width: B.width, height: B.height });
  const n = pixelmatch(A.data, B.data, D.data, B.width, B.height, { threshold: 0.15, includeAA: false });
  const pct = Math.round(n / (B.width * B.height) * 1000) / 10;
  if (pct >= UMBRAL) { cambios.push({ f, pct }); fs.copyFileSync(a, path.join(SAL, 'antes-' + f)); fs.copyFileSync(b, path.join(SAL, 'despues-' + f)); fs.writeFileSync(path.join(SAL, 'dif-' + f.replace(/\.\w+$/, '.png')), PNG.sync.write(D)); }
}
const quitadas = fs.readdirSync(ANT).filter(f => /\.(jpe?g|png)$/i.test(f) && !ims.includes(f));
cambios.sort((x, y) => y.pct - x.pct);
const fila = c => `<section><h2>${c.f} · ${c.tam || c.pct + ' % distinto'}</h2><div class="g"><figure><img src="antes-${c.f}"><figcaption>Antes</figcaption></figure><figure><img src="despues-${c.f}"><figcaption>Ahora</figcaption></figure>${c.tam ? '' : `<figure><img src="dif-${c.f.replace(/\.\w+$/, '.png')}"><figcaption>Diferencias (rojo)</figcaption></figure>`}</div></section>`;
fs.writeFileSync(path.join(SAL, 'index.html'), `<!doctype html><meta charset="utf-8"><title>Capturas que cambiaron</title><style>body{font:14px system-ui;margin:16px;background:#111;color:#eee}.g{display:flex;gap:8px;overflow-x:auto}figure{margin:0}img{max-height:560px;border:1px solid #444}h2{font-size:15px;margin:20px 0 6px}</style>
<h1>Capturas que cambiaron (${cambios.length})</h1><p>Nuevas: ${nuevas.join(', ') || 'ninguna'} · ya no están: ${quitadas.join(', ') || 'ninguna'}</p>${cambios.map(fila).join('\n')}`);
cambios.forEach(c => console.log(` - cambió: ${c.f.replace(/\.\w+$/, '')} (${c.tam || c.pct + ' %'})`));
nuevas.forEach(f => console.log(` - nueva: ${f.replace(/\.\w+$/, '')}`)); quitadas.forEach(f => console.log(` - ya no está: ${f.replace(/\.\w+$/, '')}`));
console.log(`${cambios.length} capturas cambiaron · ${nuevas.length} nuevas · ${quitadas.length} quitadas · de ${ims.length}`);
