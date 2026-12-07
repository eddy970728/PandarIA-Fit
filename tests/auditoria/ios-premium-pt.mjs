// Auditoría nocturna 1.13 · versión de iPhone en portugués: textos de Premium donde «Google Play» pasa a «App Store» (version-ios.mjs)
// El diccionario portugués tiene la clave con «Google Play», así que estos textos se quedan en español en iPhone.
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const DIR = process.argv[2] || '/tmp/aud/iosv/www';
const html = fs.readFileSync(DIR + '/index.html', 'utf8'), pre = fs.readFileSync(DIR + '/premium.js', 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
const w = dom.window; await espera(300);
// corrección 1.13: los textos llevan ya su portugués ({pt:'…'}); si lo llevan, se comprueba ese texto (sin «Google Play» y en femenino: «na/da/pela App Store»)
const conPt = [...pre.matchAll(/tx\('((?:[^'\\]|\\.)*(?:App Store|Google Play)(?:[^'\\]|\\.)*)','(?:[^'\\]|\\.)*',\{pt:'((?:[^'\\]|\\.)*)'\}\)/g)];
for (const m of conPt) console.log(/Google Play/.test(m[2]) || /\b(no|do|pelo) App Store/.test(m[2]) ? 'MAL' : 'OK ', m[1].slice(0, 60), '→ ' + m[2].slice(0, 70));
const L = [...pre.matchAll(/tx\('((?:[^'\\]|\\.)*(?:App Store|Google Play)(?:[^'\\]|\\.)*)','(?:[^'\\]|\\.)*'\)/g)].map(m => m[1]);
w.eval(`A.setLang('pt')`);
for (const s of L){ const t = w.eval(`trText(${JSON.stringify(s)})`); console.log(t ? 'OK ' : 'ES ', s.slice(0, 90), t ? '→ ' + t.slice(0, 60) : ''); }
process.exit(0);
