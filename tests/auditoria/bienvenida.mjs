// Auditoría nocturna 1.13 · bienvenida completa como persona nueva (teléfono en inglés o portugués): cada paso, con capturas
import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PW || '/opt/npm-tools/node_modules/playwright');
const RAIZ = path.resolve(new URL('../..', import.meta.url).pathname); const LANG = process.argv[2] || 'en'; const OUT = (process.argv[3] || '/tmp/aud/bienvenida') + '-' + LANG; fs.mkdirSync(OUT, {recursive: true});
const nav = await chromium.launch(); const ctx = await nav.newContext({viewport: {width: 430, height: 932}, deviceScaleFactor: 1, locale: LANG === 'en' ? 'en-US' : 'pt-BR'}); const pag = await ctx.newPage();
const errores = []; pag.on('pageerror', e => errores.push(e.message));
await pag.addInitScript(([l]) => { window.PF_REGION = l === 'en' ? 'US' : 'BR'; const plug = n => new Proxy({}, {get: (t, m) => m === 'then' ? undefined : m === 'addListener' ? (() => Promise.resolve({remove(){}})) : (() => Promise.resolve({}))});
  window.Capacitor = {isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: new Proxy({}, {get: (t, n) => plug(n)}), registerPlugin: n => plug(n)}; document.addEventListener('DOMContentLoaded', () => document.documentElement.classList.add('native-ios')); }, [LANG]);
await pag.goto('file://' + path.join(RAIZ, 'www/index.html'));
await pag.waitForTimeout(1500);
let paso = 0; const vistos = [];
for (let i = 0; i < 30; i++){
  const info = await pag.evaluate(() => { const L = typeof LAYERS !== 'undefined' && LAYERS.length ? LAYERS[LAYERS.length - 1] : null; return {t: L ? L.t : (typeof TAB !== 'undefined' ? 'tab:' + TAB : '?'), paso: L && L.p ? L.p.paso : null, txt: (document.querySelector('#layers .layer:last-child') || document.getElementById('view') || document.body).innerText.slice(0, 80)}; });
  const clave = info.t + '|' + info.paso + '|' + info.txt.slice(0, 30);
  if (vistos.includes(clave) && vistos.filter(x => x === clave).length > 1) break; vistos.push(clave);
  await pag.screenshot({path: path.join(OUT, String(++paso).padStart(2, '0') + '-' + String(info.t).replace(/[^a-z0-9:]/gi, '') + '-' + (info.paso || '') + '.jpg'), type: 'jpeg', quality: 70});
  if (String(info.t).startsWith('tab:')) break;
  // rellenar campos visibles y tocar la primera opción de cada grupo y el botón principal
  if (info.paso !== 'idioma') await pag.evaluate(() => { const raiz = document.querySelector('#modals .scrim:last-child') || document.querySelector('#layers .layer:last-child') || document.body;
    const vals = {name: 'Alex', nombre: 'Alex', age: '30', edad: '30', height: '70', altura: '70', weight: '170', peso: '170'};
    raiz.querySelectorAll('input:not([type=checkbox]):not([type=range]):not([type=file])').forEach(el => { if (el.value) return; const k = (el.id + ' ' + (el.dataset.in || '') + ' ' + (el.placeholder || '')).toLowerCase(); let v = '30'; for (const [a, b] of Object.entries(vals)) if (k.includes(a)) v = b; if (/nombre|name|nome/.test(k)) v = 'Alex'; if (/hft/.test(k)) v = '5'; else if (/hin/.test(k)) v = '10'; else if (/weight|peso/.test(k)) v = document.documentElement.lang === 'en' ? '170' : '77'; else if (/height|altura/.test(k)) v = '175'; el.value = v; el.dispatchEvent(new Event('input', {bubbles: true})); el.dispatchEvent(new Event('change', {bubbles: true})); });
    raiz.querySelectorAll('.seg, .chips').forEach(g => { if (!g.querySelector('.on')){ const b = g.querySelector('button'); if (b) b.click(); } });
    const opc = [...raiz.querySelectorAll('button[data-a]')].filter(b => /^ob/.test(b.dataset.a) && !/obNext|obBack|obPrev|obSkip|obGoogle/.test(b.dataset.a) && !b.closest('.seg,.chips'));
    if (opc.length && !opc.some(b => b.classList.contains('on') || b.getAttribute('aria-pressed') === 'true')) opc[Math.min(1, opc.length - 1)].click(); });
  await pag.waitForTimeout(250);
  const ok = await pag.evaluate(() => { const raiz = document.querySelector('#modals .scrim:last-child') || document.querySelector('#layers .layer:last-child') || document.body;
    const b = [...raiz.querySelectorAll('.lfoot .btn.pri, .btn.pri.big, .btn.pri.wide, .btn.pri')].find(x => !x.disabled && x.offsetParent !== null); if (b){ b.click(); return b.innerText.slice(0, 30); } return null; });
  await pag.waitForTimeout(ok ? 1400 : 600);
  if (!ok && info.paso === 'analisis'){ await pag.waitForTimeout(7000); continue; }
  if (!ok) break;
}
console.log(`${paso} capturas en ${OUT}` + (errores.length ? ' · errores: ' + [...new Set(errores)].slice(0, 3).join(' | ') : ''));
await nav.close();
