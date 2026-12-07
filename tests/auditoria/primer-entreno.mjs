// Auditoría nocturna 1.13 · primer entreno completo (check-in, series, descanso, terminar y resumen) en el idioma pedido, con capturas
import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PW || '/opt/npm-tools/node_modules/playwright');
const RAIZ = path.resolve(new URL('../..', import.meta.url).pathname); const LANG = process.argv[2] || 'en'; const OUT = '/tmp/aud/entreno-' + LANG; fs.mkdirSync(OUT, {recursive: true});
const nav = await chromium.launch(); const pag = await nav.newPage({viewport: {width: 430, height: 932}, deviceScaleFactor: 1});
const errores = []; pag.on('pageerror', e => errores.push(e.message));
await pag.addInitScript(() => { window.PF_REGION = 'US'; });
await pag.goto('file://' + path.join(RAIZ, 'www/index.html')); await pag.waitForFunction(() => typeof S === 'object' && typeof generateProgram === 'function');
await pag.evaluate(([l]) => { window.isPremium = () => true; window.confetti = () => {}; S.settings.onboarded = true; S.settings.checkin = true; A.setLang(l); S.settings.unit = l === 'en' ? 'lb' : 'kg';
  S.profile = Object.assign(S.profile || {}, {name: 'Alex', age: 30, height: 178, weight: 80, sex: 'h', fitness: 'activo', injuries: []});
  generateProgram({goal: 'musculo', days: 3, minutes: 45, level: 'principiante', priorities: [], equip: EQUIP_GYM}).forEach(d => S.routines.push(newRoutine({name: d.name, items: d.items, pandaria: true, goal: 'musculo'})));
  // un entreno anterior, para que el resumen compare
  const r = S.routines[0], end = Date.now() - 3 * DAY; const items = r.items.map(it => { const ex = getEx(it.exId); return {exId: it.exId, note: '', sets: it.sets.filter(s => s.t !== 'c').map(s => ex.mode === 't' ? {t: 'n', time: 30, done: true} : {t: 'n', kg: ex.mode === 'p' ? 30 : null, reps: 10, done: true})}; });
  const s = {id: 'prev', routineId: r.id, routineName: r.name, start: end - 3000e3, end, intensity: 6, items}; s.vol = sessionVolume(s); s.prs = []; S.sessions.push(s); save(); render(); }, [LANG]);
let n = 0; const foto = async nom => { await pag.waitForTimeout(500); await pag.screenshot({path: path.join(OUT, String(++n).padStart(2, '0') + '-' + nom + '.jpg'), type: 'jpeg', quality: 70}); };
await foto('inicio');
await pag.evaluate(() => A.startWorkout(S.routines[0].id)); await foto('checkin');
await pag.evaluate(() => { const b = [...document.querySelectorAll('#modals button, #layers button')].find(x => /Start|Começar|Empezar/.test(x.innerText)); if (b) b.click(); }); await foto('entreno');
await pag.evaluate(() => { const a = S.active; if (!a) return; a.items.forEach(it => it.sets.forEach((s, i) => { if (s.t === 'c') return; try{ A.wkCheck(it.uid + '|' + i); }catch(e){} })); MODALS.length = 0; renderModals(); refreshTop(); }); await foto('series-hechas');
await pag.evaluate(() => A.wkFinish()); await foto('terminar');
await pag.evaluate(() => { const b = document.querySelector('[data-a="finDo"][data-v="keep"]'); if (b) b.click(); }); await pag.waitForTimeout(800); await foto('resumen');
const txt = await pag.evaluate(() => (document.querySelector('#modals .scrim:last-child') || document.querySelector('#layers .layer:last-child') || document.getElementById('view')).innerText.replace(/\s+/g, ' ').slice(0, 900));
console.log(txt); console.log(`${n} capturas en ${OUT}` + (errores.length ? ' · errores: ' + [...new Set(errores)].slice(0, 3).join(' | ') : ''));
await nav.close();
