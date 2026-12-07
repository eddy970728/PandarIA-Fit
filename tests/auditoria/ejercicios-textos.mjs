// Auditoría nocturna 1.13 · textos de cada ejercicio (consejo clave, voz de las clases guiadas) en inglés y portugués
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300);
for (const l of ['en', 'pt']){
  w.eval(`A.setLang('${l}')`); await espera(60);
  const r = JSON.parse(w.eval(`(()=>{ const out={n:0,tip:[],voz:[],nombre:[]}; Object.values(EX).forEach(e=>{ out.n++;
    if (e.tip){ const t=trS(e.tip); if (!t||t===e.tip) out.tip.push(e.id+': '+e.tip.slice(0,60)); }
    const v=guiDesc(e.id); if (v && /[ñ]|(?<![\\p{L}])(los|las|del|con|hacia|despacio|rodillas|espalda|piernas|brazos|suelo)(?![\\p{L}])/iu.test(v) && GUI_VOZ[e.id]) out.voz.push(e.id+': '+v.slice(0,60));
    const n=trS(e.n); if (n===e.n && /[áéíóúñ]|(?<![\\p{L}])(con|de|en|del)(?![\\p{L}])/i.test(e.n)) out.nombre.push(e.id+': '+e.n); });
    return JSON.stringify(out); })()`));
  console.log(`${l}: ${r.n} ejercicios · consejo sin traducir ${r.tip.length} · voz guiada en español ${r.voz.length} · nombre sin traducir ${r.nombre.length}`);
  for (const k of ['tip', 'voz', 'nombre']) r[k].slice(0, 8).forEach(x => console.log(`   ${k} · ${x}`));
}
process.exit(0);
