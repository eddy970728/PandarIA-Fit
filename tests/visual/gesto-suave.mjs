// 1.13 · Gesto de volver deslizando (iPhone) sin tirones: mide fotograma a fotograma la pantalla de arriba y la de debajo al soltar
// rápido, lento y sin llegar. Ninguna debe retroceder. Uso: node tests/visual/gesto-suave.mjs (Chrome + Playwright)
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright');
const nav = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const pag = await nav.newPage({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true });
await pag.goto('file://' + new URL('../../www/index.html', import.meta.url).pathname + '');
await pag.waitForFunction(() => typeof S === 'object' && document.getElementById('nav'));
await pag.evaluate(() => { document.documentElement.classList.add('native-ios'); window.PF_IOS = true; S.settings.onboarded = true; S.settings.notif = Object.assign(S.settings.notif || {}, {asked: true}); MODALS.length = 0; renderModals(); LAYERS.length = 0; renderLayers(); TAB = 'ajustes'; render(); });
await pag.waitForTimeout(1500);
await pag.evaluate(() => { MODALS.length = 0; renderModals(); LAYERS.length = 0; renderLayers(); openLayer('profile'); openLayer('hcMenu'); });
await pag.waitForTimeout(800);
for (const [nombre, pasos, ms] of [['rápido', 4, 8], ['lento', 30, 25], ['corto', 3, 60]]) {
  await pag.evaluate(() => { if (LAYERS.length < 2) openLayer('hcMenu'); });
  await pag.waitForTimeout(700);
  await pag.evaluate(() => { window.__m = []; const t0 = performance.now(); const deb = () => document.querySelector('#layers').children[0], top = () => document.querySelector('#layers').children[1] || document.querySelector('#pfSalen .layer');
    const f = () => { const d = deb(); const u = top(); if (d) window.__m.push([Math.round(performance.now() - t0), Math.round(new DOMMatrix(getComputedStyle(d).transform).m41), u ? Math.round(new DOMMatrix(getComputedStyle(u).transform).m41)+'@'+u.parentNode.id+'.'+u.className.replace(/ /g,'_')+(u.dataset.ya||'') : 999]); if (performance.now() - t0 < 2200) requestAnimationFrame(f); }; f(); });
  const cdp = await pag.context().newCDPSession(pag);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 6, y: 400 }] });
  const fin = nombre === 'rápido' ? 150 : nombre === 'corto' ? 60 : 330;
  for (let k = 1; k <= pasos; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 6 + (fin - 6) * k / pasos, y: 401 }] }); await pag.waitForTimeout(ms); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await pag.waitForTimeout(1500);
  const m = await pag.evaluate(() => window.__m); const L = await pag.evaluate(() => LAYERS.map(l => l.t));
  // tras soltar, la pantalla de debajo solo debe ir hacia la derecha (de -94 px a 0): cualquier retroceso es un tirón
  let atras = 0, prev = -1e9, sup = 0, pu = -1e9; for (const [, x, u] of m) { if (u !== 999 && nombre !== 'corto') { if (u < pu - 2) sup = Math.max(sup, pu - u); pu = u; } }; for (const [, x] of m) { if (x < prev - 2) atras = Math.max(atras, prev - x); prev = x; }
  console.log(nombre, 'pantallas:', L.join('>'), '· mayor retroceso de la de debajo:', atras, 'px · retroceso de la de arriba:', sup, 'px · recorrido:', m.filter((_, i) => i % 2 === 0).map(x => x[0]+':'+x[2]).join(' '));
}
await nav.close();
