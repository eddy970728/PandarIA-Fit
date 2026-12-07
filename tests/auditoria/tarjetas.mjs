// Auditoría nocturna 1.13 · imágenes para compartir (tarjeta del entreno, post e historia) en los 3 idiomas, con libras y con kg
import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PW || '/opt/npm-tools/node_modules/playwright');
const RAIZ = path.resolve(new URL('../..', import.meta.url).pathname); const OUT = process.argv[2] || '/tmp/aud/tarjetas'; fs.mkdirSync(OUT, {recursive: true});
const nav = await chromium.launch(); const pag = await nav.newPage({viewport: {width: 430, height: 932}, deviceScaleFactor: 1});
const errores = []; pag.on('pageerror', e => errores.push(e.message));
await pag.addInitScript(() => { window.PF_REGION = 'UY'; });
await pag.goto('file://' + path.join(RAIZ, 'www/index.html'));
await pag.waitForFunction(() => typeof S === 'object' && typeof generateProgram === 'function');
await pag.evaluate(() => { window.isPremium = () => true; window.confetti = () => {}; S.settings.onboarded = true;
  S.profile = Object.assign(S.profile || {}, {name: 'Eddy', age: 30, height: 178, weight: 80, sex: 'h', fitness: 'activo', injuries: []});
  const prog = generateProgram({goal: 'musculo', days: 3, minutes: 60, level: 'intermedio', priorities: [], equip: EQUIP_GYM});
  prog.forEach(d => S.routines.push(newRoutine({name: d.name, items: d.items, pandaria: true, goal: 'musculo'})));
  const r = S.routines[0], end = Date.now() - 3600e3; const items = r.items.map(it => { const ex = getEx(it.exId); return {exId: it.exId, note: '', sets: it.sets.filter(s => s.t !== 'c').map((s, i) => ex.mode === 't' ? {t: 'n', time: 45, done: true} : {t: 'n', kg: ex.mode === 'p' ? 62.5 + i * 2.5 : null, reps: 10 - i, done: true, pr: i === 2})}; });
  const s = {id: 'sx', routineId: r.id, routineName: r.name, start: end - 4100e3, end, intensity: 8, items}; s.vol = sessionVolume(s); s.prs = [{exId: items[0].exId, kg: 67.5, reps: 8}]; S.sessions.push(s); save(); render(); });
for (const [lang, unit] of [['es', 'kg'], ['en', 'lb'], ['pt', 'kg']]){
  for (const fmt of ['post', 'historia']){
    const url = await pag.evaluate(([l, u, f]) => { A.setLang(l); S.settings.unit = u; const c = shareCardCanvas(S.sessions.find(x => x.id === 'sx'), f); return c && c.toDataURL ? c.toDataURL('image/jpeg', 0.8) : null; }, [lang, unit, fmt]);
    if (url) fs.writeFileSync(path.join(OUT, `${lang}-${fmt}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
    else errores.push(`${lang} ${fmt}: sin imagen`);
  }
}
for (const [lang, unit] of [['es', 'kg'], ['en', 'lb'], ['pt', 'kg']]) for (const t of ['mes', 'ano']){
  const url = await pag.evaluate(([l, u, t]) => { A.setLang(l); S.settings.unit = u; const c = periodoCanvas(periodoDatos(t)); return c && c.toDataURL ? c.toDataURL('image/jpeg', 0.8) : null; }, [lang, unit, t]).catch(e => { errores.push(t + ': ' + e.message); return null; });
  if (url) fs.writeFileSync(path.join(OUT, `${lang}-periodo-${t}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
}
console.log('tarjetas en ' + OUT + (errores.length ? ' · errores: ' + errores.slice(0, 3).join(' | ') : ''));
await nav.close();
