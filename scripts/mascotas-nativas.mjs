// 2.0 (Eddy, 24 dic) · Mascotas de Agua para los widgets y el Apple Watch. Se ejecuta a mano si cambia una mascota (www/img/mascotas) y se guarda lo que genera:
// - assets/mascotas-nativas/{apple,android}: por mascota, la imagen a color (<id>) y su cristal vacío (<id>-c), que va encima del agua
// - MASC_LVL en www/index.html: a qué altura (por mil, desde arriba) llega el agua con 0, 5, 10… 100 % de la meta, por área, como en la app
import sharp from 'sharp';
import { readdirSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
const H = 300, M = 0.94, SAL = 'assets/mascotas-nativas';
rmSync(SAL, { recursive: true, force: true }); mkdirSync(SAL + '/apple', { recursive: true }); mkdirSync(SAL + '/android', { recursive: true });
const LVL = {};
for (const f of readdirSync('www/img/mascotas').filter(x => x.endsWith('.webp')).sort()) {
  const id = f.replace('.webp', ''), meta = await sharp('www/img/mascotas/' + f).metadata();
  const h = Math.round(H * M), w = Math.round(meta.width * h / meta.height), W = Math.round(w / M), dx = Math.floor((W - w) / 2), dy = Math.floor((H - h) / 2);
  const full = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: await sharp('www/img/mascotas/' + f).resize(w, h).png().toBuffer(), left: dx, top: dy }]).png().toBuffer();
  const d = await sharp(full).ensureAlpha().raw().toBuffer(), al = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : d[(y * W + x) * 4 + 3];
  const area = new Float64Array(H); let T = H, B = 0, L = W, R = 0, tot = 0;
  for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) if (al(x, y) > 128) { area[y]++; L = Math.min(L, x); R = Math.max(R, x); } if (area[y]) { T = Math.min(T, y); B = y; tot += area[y]; } }
  const lv = []; let acc = 0, y = B + 1; for (let i = 0; i <= 20; i++) { while (y > T && acc < tot * i / 20) { y--; acc += area[y]; } lv.push(Math.round(y / H * 1000)); }
  LVL[id] = lv;
  // cristal: borde claro, brillo y la mascota apenas visible (mismos valores que mascDibujar)
  const g = Buffer.alloc(W * H * 4), brillo = t => { const P = [[0, 0], [.16, .22], [.24, 0], [.78, 0], [.84, .10], [.9, 0], [1, 0]]; for (let i = 1; i < P.length; i++) if (t <= P[i][0]) { const [a, va] = P[i - 1], [b, vb] = P[i]; return va + (vb - va) * (t - a) / (b - a || 1); } return 0; };
  const rr = 2.6, DIR = [...Array(16)].map((_, a) => [Math.round(Math.cos(a / 16 * 6.283) * rr), Math.round(Math.sin(a / 16 * 6.283) * rr)]);
  for (let yy = 0; yy < H; yy++) for (let x = 0; x < W; x++) {
    const a = al(x, yy) / 255, o = (yy * W + x) * 4; let r = 0, v = 0, b = 0, t = 0; // alfa premultiplicado
    const mas = (cr, cg, cb, ca) => { r = cr * ca + r * (1 - ca); v = cg * ca + v * (1 - ca); b = cb * ca + b * (1 - ca); t = ca + t * (1 - ca); };
    mas(d[o], d[o + 1], d[o + 2], a * .10); mas(255, 255, 255, a * .08); mas(255, 255, 255, a * Math.max(0, brillo((x - L) / Math.max(1, R - L))));
    let e = 0; for (const [ex, ey] of DIR) e = Math.max(e, al(x + ex, yy + ey) / 255); mas(215, 232, 255, Math.max(0, e - a) * .62);
    if (t > 0) { g[o] = r / t; g[o + 1] = v / t; g[o + 2] = b / t; g[o + 3] = t * 255; }
  }
  const cristal = await sharp(g, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer(), nom = id.replace(/-/g, '_');
  for (const [buf, s] of [[full, ''], [cristal, '-c']]) {
    await sharp(buf).png({ palette: true, quality: 92, effort: 9 }).toFile(`${SAL}/apple/${id}${s}.png`);
    await sharp(buf).webp({ quality: 84, alphaQuality: 90, effort: 6 }).toFile(`${SAL}/android/pf_masc_${nom}${s ? '_c' : ''}.webp`);
  }
}
const p = 'www/index.html', s = readFileSync(p, 'utf8'), re = /const MASC_LVL=\{.*?\};/;
if (!re.test(s)) throw new Error('falta MASC_LVL en www/index.html');
writeFileSync(p, s.replace(re, 'const MASC_LVL=' + JSON.stringify(LVL).replace(/"(\w+)":/g, '$1:') + ';'));
console.log(Object.keys(LVL).length + ' mascotas');
