// PandarIA Fit · rama apple-watch · Graba la animación de cada ejercicio (el mismo monigote del iPhone) en vídeos
// pequeños para el reloj: watch/PandarIAWatch/Anims/<id>.mp4 (240×240, H.264, en bucle) + <id>.jpg (imagen quieta, 180×180) + anims.json.
// Uso: node scripts/watch-anims.mjs [id1,id2,...]   (necesita Chrome y ffmpeg; se ejecuta a mano cuando cambian las animaciones)
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright');
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(RAIZ, 'watch/PandarIAWatch/Anims'); fs.mkdirSync(OUT, { recursive: true });
const SOLO = process.argv[2] ? process.argv[2].split(',') : null;
const FPS = 12, MAXS = 5.2, PX = 240;
const nav = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const pag = await nav.newPage({ viewport: { width: 400, height: 400 }, deviceScaleFactor: 1 });
await pag.goto('file://' + path.join(RAIZ, 'www/index.html'));
await pag.waitForFunction(() => typeof EX === 'object' && Object.keys(EX).length > 300 && typeof figureSVG === 'function');
// Fotograma T (ms) de un ejercicio: la misma lógica que animLoop en index.html
await pag.evaluate(() => {
  window.__ciclo = id => { const ex = getEx(id), A3 = a3of(ex);
    if (A3) { if (A3.hold) return 2 * Math.PI * (A3.sway === true ? 1500 : (A3.sway || 1500)); if (A3.loop) return A3.tm ? A3.tm[0] : 1600; const tm = A3.tm || [1100, 1100], hd = A3.hd ?? 300; return tm[0] + tm[1] + 2 * hd; }
    const t = tplFor(ex), n = t.k.length; if (n < 2) return 2 * Math.PI * 700; if (t.hold) return 2 * Math.PI * 1400;
    const ph = phaseNames(ex, t), tm = t.tm || [ph && ECC.has(ph[0]) ? 1500 : 1050, ph && ECC.has(ph[1]) ? 1500 : 1050], hold = t.hd ?? 300;
    const segs = n === 2 ? [[0, 1, tm[0]], [1, 0, tm[1]]] : t.k.map((_, i) => [i, (i + 1) % n, t.tmk || 1150]);
    return segs.reduce((a, s) => a + s[2] + hold, 0); };
  window.__frame = (id, T) => { const ex = getEx(id), A3 = a3of(ex);
    if (A3) { let u; if (A3.hold) u = A3.sway ? (Math.sin(T / (A3.sway === true ? 1500 : A3.sway)) + 1) / 2 : 1; else if (A3.loop) u = (T % (A3.tm ? A3.tm[0] : 1600)) / (A3.tm ? A3.tm[0] : 1600);
      else { const tm = A3.tm || [1100, 1100], hd = A3.hd ?? 300, cyc = tm[0] + tm[1] + 2 * hd; const tt = T % cyc; u = tt < hd ? 0 : tt < hd + tm[0] ? ease((tt - hd) / tm[0]) : tt < 2 * hd + tm[0] ? 1 : 1 - ease((tt - 2 * hd - tm[0]) / tm[1]); }
      return figWrap(render3(exMus(ex), A3, u, PAL.stage, 0), '', frame3(ex, A3, 0), PAL.stage); }
    const t = tplFor(ex), n = t.k.length; let pose;
    if (n < 2 || t.hold) { const b = (Math.sin(T / 700) + 1) / 2; pose = t.k[0].slice(); pose[10] = Object.assign({}, pose[10]); pose[0] += b * 1.2; pose[10].sh = (pose[10].sh || 0) + b * .6; if (n >= 2 && t.hold) pose = lerpPose(t.k[0], t.k[1], (Math.sin(T / 1400) + 1) / 2); }
    else { const ph = phaseNames(ex, t), tm = t.tm || [ph && ECC.has(ph[0]) ? 1500 : 1050, ph && ECC.has(ph[1]) ? 1500 : 1050], hold = t.hd ?? 300;
      const segs = n === 2 ? [[0, 1, tm[0]], [1, 0, tm[1]]] : t.k.map((_, i) => [i, (i + 1) % n, t.tmk || 1150]);
      const cyc = segs.reduce((a, s) => a + s[2] + hold, 0); let tt = T % cyc, si = 0; while (tt > segs[si][2] + hold) { tt -= segs[si][2] + hold; si++; }
      const [a, b, d] = segs[si]; let u = Math.max(0, Math.min(1, (tt - hold) / d)); u = ease(u); pose = lerpPose(t.k[a], t.k[b], u); }
    return figWrap(figureSVG(exMus(ex), pose, t, null, PAL.stage), '', frameOf(ex, t), PAL.stage); };
  document.body.innerHTML = '<div id="caja" class="exanim" style="width:240px;height:240px;max-width:none;border-radius:0;padding:6px;box-sizing:border-box"><div class="exsvg" id="fig"></div></div>';
  document.body.style.cssText = 'margin:0;background:#000';
  if (window.S && S.settings) S.settings.animMus = true;
});
let ids = SOLO || await pag.evaluate(() => Object.values(EX).filter(e => !e.custom).map(e => e.id));
if (process.env.REVES) ids = ids.reverse();          // un segundo proceso puede ir desde el final
if (process.env.SALTAR) ids = ids.filter(id => !fs.existsSync(path.join(OUT, id + '.mp4')));
const datos = {}; const tmp = '/tmp/pf-anim' + (process.env.REVES ? '-r' : ''); let n = 0; const t0 = Date.now();
for (const id of ids) {
  if (process.env.SALTAR && fs.existsSync(path.join(OUT, id + '.mp4'))) continue;
  const info = await pag.evaluate(id => { const ex = getEx(id); document.getElementById('caja').style.setProperty('--exc', exColor(ex)); return { ciclo: __ciclo(id) }; }, id);
  const dur = Math.min(info.ciclo, MAXS * 1000), nf = Math.max(2, Math.round(dur / 1000 * FPS));
  fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp);
  const caja = await pag.$('#caja');
  for (let i = 0; i < nf; i++) {
    await pag.evaluate(([id, T]) => { document.getElementById('fig').innerHTML = __frame(id, T); }, [id, i * dur / nf]);
    await caja.screenshot({ path: `${tmp}/${String(i).padStart(3, '0')}.png` });
  }
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', String(FPS), '-i', `${tmp}/%03d.png`, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '30', '-preset', 'veryfast', '-movflags', '+faststart', path.join(OUT, id + '.mp4')]);
  // 1.13: imagen quieta (gratis) del momento más reconocible, hacia el 42 % del vídeo: Anims/<id>.jpg
  { const pngs = fs.readdirSync(tmp).filter(f => f.endsWith('.png')).sort(), q = pngs[Math.floor(pngs.length * 0.42)] || pngs[0];
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.join(tmp, q), '-vf', 'scale=180:180', '-q:v', '5', path.join(OUT, id + '.jpg')]); }
  datos[id] = { s: +(dur / 1000).toFixed(2) };
  if (++n % 25 === 0) console.log(n, '/', ids.length, Math.round((Date.now() - t0) / 1000) + ' s');
}
// (la duración de cada bucle va en el propio vídeo)
console.log('Listo:', n, 'vídeos en', Math.round((Date.now() - t0) / 1000), 's');
await nav.close();
