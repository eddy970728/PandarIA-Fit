// Auditoría 2 (dic 2026) · La APK de verdad en un emulador de Android (en GitHub): se instala, se abre, se conecta al WebView real
// (versión de depuración) y recorre la app con datos, con capturas de la pantalla del emulador. Además: permisos y plugins nativos,
// notificaciones programadas, botón atrás, pantalla girada, 1.500 toques al azar (monkey) y errores en el registro del sistema.
//   PW=<ruta de playwright> node tests/auditoria/emulador-android.mjs <carpeta de capturas>
import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module';
const { _android } = createRequire(import.meta.url)(process.env.PW || 'playwright');
const OUT = process.argv[2] || 'out/emu-android'; fs.mkdirSync(OUT, { recursive: true });
const PKG = 'com.pandaria.fit', hall = [], info = [];
const mal = m => { hall.push(m); console.log(' - ' + m); }, dato = m => { info.push(m); console.log('   · ' + m); };
const [dev] = await _android.devices(); if (!dev) { console.log(' - no hay emulador conectado'); console.log('1 hallazgos'); process.exit(1); }
const sh = async c => { try { return String(await dev.shell(c)); } catch (e) { return 'ERROR ' + e.message; } };
const foto = async n => { try { fs.writeFileSync(path.join(OUT, n + '.png'), await dev.screenshot()); } catch (e) {} };
await sh('logcat -c'); await sh(`pm grant ${PKG} android.permission.POST_NOTIFICATIONS`); // como si la persona aceptara las notificaciones
const t0 = Date.now(); dato('arranque: ' + (await sh(`am start -W -n ${PKG}/.MainActivity`)).match(/TotalTime: \d+/)?.[0]);
let page; const errores = [];
const conectar = async () => { const wv = await dev.webView({ pkg: PKG }, { timeout: 90000 }); page = await wv.page(); page.on('pageerror', e => errores.push('JS: ' + String(e.message).slice(0, 200))); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errores.push('consola: ' + m.text().slice(0, 200)); }); page.on('response', r => { if (r.status() >= 400) errores.push(`recurso ${r.status()}: ${r.url().slice(0, 160)}`); }); await page.waitForFunction(() => typeof S === 'object' && document.getElementById('nav'), null, { timeout: 60000 }); };
try { await conectar(); } catch (e) { mal('no se pudo abrir la app o su WebView: ' + e.message.slice(0, 200)); }
if (page) {
  dato(`abierta en ${Math.round((Date.now() - t0) / 1000)} s`); await page.waitForTimeout(2500); await foto('01-bienvenida');
  const nat = await page.evaluate(() => ({ nativo: !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()), plat: window.Capacitor && Capacitor.getPlatform && Capacitor.getPlatform(),
    nativeJs: typeof window.PFCloud !== 'undefined' || typeof window.pfPay === 'function', premiumJs: typeof window.pfPay === 'function', ver: typeof APP_VERSION !== 'undefined' ? APP_VERSION : '?' }));
  dato('nativo: ' + JSON.stringify(nat));
  if (!nat.nativo || nat.plat !== 'android') mal('la app no se reconoce como Android nativa');
  if (!nat.premiumJs) mal('premium.js no está cargado en la APK');
  // datos de una persona y recorrido por las pantallas, con capturas del emulador (lo que se ve de verdad en Android)
  await page.evaluate(() => { S.settings.onboarded = true; S.settings.cloudAsked = true; S.settings.t1Visto = 1; S.settings.notif = Object.assign(S.settings.notif || {}, { asked: true });
    S.profile = Object.assign(S.profile || {}, { name: 'Emu', age: 33, height: 176, weight: 79, sex: 'h', fitness: 'activo', injuries: [] });
    S.measures.push({ id: 'm0', date: Date.now() - 20 * DAY, peso: 80 }, { id: 'm1', date: Date.now() - DAY, peso: 79 }); const n = nut(); n.goal = 'mantener'; n.fast.screened = true; n.fast.plan = '16:8';
    save(true); LAYERS.length = 0; renderLayers(); MODALS.length = 0; renderModals(); render(); });
  for (const t of ['gym|0', 'casa|0']) await page.evaluate(t => { LAYERS.length = 0; renderLayers(); A.openTpl && A.openTpl(t); A.tplAdd && A.tplAdd(); LAYERS.length = 0; renderLayers(); }, t).catch(e => mal('crear rutina: ' + e.message.slice(0, 120)));
  await page.evaluate(() => { S.plan = { days: [1, 3, 5], order: S.routines.map(r => r.id) }; for (let i = 0; i < 6; i++) S.sessions.push({ id: 'e' + i, routineId: S.routines[0].id, routineName: S.routines[0].name, start: Date.now() - (i * 2 + 1) * DAY - 3600e3, end: Date.now() - (i * 2 + 1) * DAY, intensity: 7, items: [], vol: 3000 }); save(true); render(); });
  let k = 2; for (const t of ['hoy', 'rutinas', 'explorar', 'nutricion', 'ayuno', 'mipandaria', 'historial', 'ajustes']) {
    await page.evaluate(t => { MODALS.length = 0; renderModals(); LAYERS.length = 0; renderLayers(); A.tab(t); }, t).catch(e => mal(`${t}: ${e.message.slice(0, 120)}`));
    await page.waitForTimeout(1200); await foto(String(k++).padStart(2, '0') + '-' + t);
    const roto = await page.evaluate(() => { const t = document.getElementById('view').innerText; const m = t.match(/\bNaN\b|\bundefined\b|\[object Object\]|\bInfinity\b/); return m ? t.slice(Math.max(0, m.index - 40), m.index + 20).replace(/\s+/g, ' ') : ''; });
    if (roto) mal(`${t}: texto roto «${roto}»`);
  }
  // un entreno real en pantalla: empezar, marcar dos series y terminar
  try { await page.evaluate(() => { A.tab('rutinas'); A.startWorkout(S.routines[0].id); }); await page.waitForTimeout(800);
    await page.evaluate(() => { const b = document.querySelector('#modals .btn.pri[data-a="cbm"]'); if (b) b.click(); }); await page.waitForTimeout(800); await foto('10-entreno');
    await page.evaluate(() => { [...document.querySelectorAll('[data-a="wkCheck"]')].slice(0, 2).forEach(b => b.click()); }); await page.waitForTimeout(600);
    await page.evaluate(() => { A.wkFinish(); }); await page.waitForTimeout(500); await page.evaluate(() => { const b = document.querySelector('[data-a="finDo"][data-v="keep"]'); if (b) b.click(); }); await page.waitForTimeout(1500); await foto('11-fin-entreno');
    if (await page.evaluate(() => !!S.active)) mal('el entreno no se cerró en el emulador');
  } catch (e) { mal('entreno en el emulador: ' + e.message.slice(0, 150)); }
  // notificaciones programadas de verdad por Android (recordatorios de entreno, agua o ayuno)
  try { const p = await page.evaluate(async () => { const L = Capacitor.Plugins.LocalNotifications; if (!L) return -1; try { await (window.scheduleNotifs || (() => {}))(); } catch (e) {} const r = await L.getPending(); return (r.notifications || []).length; });
    dato('notificaciones pendientes: ' + p); if (p < 0) mal('el plugin de notificaciones no está en la APK'); } catch (e) { dato('notificaciones: ' + e.message.slice(0, 120)); }
  // Health Connect: está el plugin y el sistema lo ofrece (Android 14 lo trae de serie)
  try { const h = await page.evaluate(async () => { const P = Capacitor.Plugins; const hc = P.Health || P.HealthConnect; if (!hc) return 'sin plugin'; try { const r = await (hc.checkAvailability || hc.isAvailable || (() => ({})))(); return JSON.stringify(r); } catch (e) { return 'error ' + e.message; } });
    dato('Health Connect: ' + h); if (h === 'sin plugin') mal('el plugin de Health Connect no está en la APK'); } catch (e) {}
  // botón atrás con una pantalla abierta: la cierra y la app sigue delante
  await page.evaluate(() => { A.tab('ajustes'); }); await page.waitForTimeout(500);
  // siempre la misma pantalla (el perfil): el primer botón de Ajustes puede ser «Iniciar sesión con Google», que abre una ventana
  // del sistema; el botón atrás cierra antes esa ventana (y en el emulador no hay cuenta de Google)
  // (se cierran de verdad, con su historial: vaciar LAYERS a mano dejaba entradas viejas y el «atrás» caía en una de ellas)
  await page.evaluate(() => { while (MODALS.length) closeModal(); closeAllLayers(); }); await page.waitForTimeout(700);
  await page.evaluate(() => { A.openProfile(); }); await page.waitForTimeout(800);
  // la sugerencia de Premium puede salir justo aquí: «atrás» la cierra primero, y está bien (parecía un fallo intermitente, 24-26 dic)
  const sug = () => page.evaluate(() => !!(document.getElementById('pfSug') && window.pfSug && pfSug.visible())).catch(() => false);
  if (await sug()) { await sh('input keyevent 4'); await page.waitForTimeout(800); dato('atrás quitó antes la sugerencia de Premium'); if (await sug()) mal('el botón atrás no quitó la sugerencia de Premium'); }
  const nomCapas = () => page.evaluate(() => LAYERS.map(l => l.t).concat(MODALS.map((m, i) => 'ventana ' + ((document.querySelectorAll('#modals .modal h3')[i] || {}).textContent || ''))).join(' › ')).catch(() => '?'), antesN = await nomCapas();
  const capas = await page.evaluate(() => LAYERS.length + MODALS.length); await sh('input keyevent 4'); await page.waitForTimeout(1000);
  const capas2 = await page.evaluate(() => LAYERS.length + MODALS.length).catch(() => -1), foco = await sh('dumpsys window | grep -E "mCurrentFocus|mFocusedApp"'), delante = /com\.pandaria\.fit/.test(foco);
  const despuesN = await nomCapas(); dato(`atrás: capas ${capas} → ${capas2} (${antesN} → ${despuesN})`);
  // si se abrió otra ventana justo después (subir de rango, un aviso), la pantalla sí se cerró
  if (capas > 0 && capas2 >= capas && despuesN.includes(antesN)) mal('el botón atrás no cerró la pantalla abierta'); if (!delante) mal('el botón atrás sacó de la app con una pantalla abierta (foco: ' + foco.replace(/\s+/g, ' ').slice(0, 140) + ')'); await foto('15-tras-atras');
  // pantalla girada
  await sh('settings put system accelerometer_rotation 0'); await sh('settings put system user_rotation 1'); await page.waitForTimeout(2000); await foto('20-horizontal');
  const ancho = await page.evaluate(() => [innerWidth, innerHeight, document.documentElement.scrollWidth]).catch(() => null); dato('horizontal: ' + JSON.stringify(ancho));
  if (ancho && ancho[2] > ancho[0] + 2) mal(`en horizontal la página es más ancha que la pantalla (${ancho[2]} > ${ancho[0]})`);
  await sh('settings put system user_rotation 0'); await page.waitForTimeout(1000);
}
// 1.500 toques, deslizamientos y teclas al azar sobre la app (sin teclas del sistema)
const mk = await sh(`monkey -p ${PKG} --pct-syskeys 0 --pct-appswitch 0 --pct-anyevent 0 --throttle 150 -s 42 -v 1500`);
const crash = mk.match(/CRASH[^\n]*|ANR in[^\n]*|Monkey aborted[^\n]*/g); dato('monkey: ' + (mk.match(/Events injected: \d+/) || ['?'])[0]);
if (crash) crash.slice(0, 3).forEach(c => mal('toques al azar: ' + c.slice(0, 200)));
await foto('30-tras-monkey');
if (!/com\.pandaria\.fit/.test(await sh(`pidof ${PKG}`) + await sh(`ps -A | grep ${PKG}`))) mal('la app no sigue viva tras los toques al azar');
// registro del sistema: cierres, ANR y errores de JavaScript
const log = await sh('logcat -d -v brief AndroidRuntime:E ActivityManager:W chromium:E Capacitor/Console:E *:S');
// la línea entera: Capacitor/Console pone «File: … - Line N - Msg: Uncaught …» y chromium «"Uncaught …", source: … (N)»; así se ve dónde falla
const lineasLog = log.split('\n');
let nReg = 0; lineasLog.forEach((l, i) => { if (/FATAL EXCEPTION|ANR in com\.pandaria|Uncaught /.test(l) && nReg++ < 6) mal('registro: ' + l.replace(/^[A-Z]\/[^:]*:\s*/, '').slice(0, 380) + (/FATAL EXCEPTION/.test(l) ? ' ‖ ' + lineasLog.slice(i + 1, i + 4).join(' ‖ ').slice(0, 300) : '')); });
[...new Set(errores)].slice(0, 8).forEach(e => mal(e));
fs.writeFileSync(path.join(OUT, 'logcat.txt'), log.slice(-200000));
console.log(`${hall.length} hallazgos · ${info.length} datos`);
process.exit(0);
