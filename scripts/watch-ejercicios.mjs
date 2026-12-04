// PandarIA Fit · rama apple-watch · Saca de la app del iPhone el nombre, la clave, «Cómo se hace» y «Errores comunes»
// de cada ejercicio en español, inglés y portugués para el reloj: watch/PandarIAWatch/ejercicios.json
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright');
import fs from 'fs'; import path from 'path';
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const nav = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const pag = await nav.newPage();
await pag.goto('file://' + path.join(RAIZ, 'www/index.html'));
await pag.waitForFunction(() => typeof EX === 'object' && Object.keys(EX).length > 300 && typeof exTecnica === 'function' && typeof trS === 'function');
const datos = await pag.evaluate(() => {
  const out = {}, langs = ['es', 'en', 'pt'];
  const ids = Object.values(EX).filter(e => !e.custom).map(e => e.id);
  for (const l of langs) {
    S.settings.lang = l;
    for (const id of ids) {
      const ex = getEx(id), P = exTecnica(ex), o = out[id] = out[id] || {};
      o[l] = { n: trS(ex.n), tip: ex.tip ? trS(ex.tip) : '', steps: (P.steps || []).map(trS), err: (P.err || []).map(trS) };
    }
  }
  S.settings.lang = 'es';
  return out;
});
fs.writeFileSync(path.join(RAIZ, 'watch/PandarIAWatch/ejercicios.json'), JSON.stringify(datos));
console.log('Ejercicios:', Object.keys(datos).length, '·', Math.round(fs.statSync(path.join(RAIZ, 'watch/PandarIAWatch/ejercicios.json')).size / 1024), 'KB');
await nav.close();
