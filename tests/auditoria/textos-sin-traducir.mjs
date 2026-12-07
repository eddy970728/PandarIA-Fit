// Auditoría nocturna 1.13 · Frases en español del código de la app que el traductor no sabe pasar a inglés o portugués.
// Saca las frases entre comillas (sin ${…}) de la parte de pantallas del código, quita las que ya llevan su traducción
// en tx('es','en',{pt}) y pregunta al traductor de la app (trS) por cada una en en y pt. Lo que vuelve igual, en español, es candidato.
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8');
const L = html.split('\n');
// zonas de datos (ejercicios, alimentos, base de conocimiento, diccionarios) fuera: allí hay otras traducciones
const esDato = i => /^(\d{5}\||[a-z_0-9]+\|)/.test(L[i]) || /const (PT_TXT|EN_EXTRA|EN_TXT|TR_|KB_EN)/.test(L[i]) || L[i].length > 5000;
const frases = new Map();
const ES = /[áéíóúñ¿¡]|\b(tu|tus|de|del|la|las|los|con|para|una|que|por|más|sin|hoy|semana|entreno|entrenos|rutina|agua|comida|puedes|tienes)\b/i;
for (let i = 0; i < L.length; i++){
  if (esDato(i)) continue;
  const lin = L[i];
  // primeros argumentos de tx(...) que ya tienen traducción: fuera
  const conTx = new Set(); for (const m of lin.matchAll(/tx\(\s*(['`])((?:\\.|(?!\1).)*)\1\s*,/g)) conTx.add(m[2]);
  for (const m of lin.matchAll(/(['`])((?:\\.|(?!\1).){12,240})\1/g)){
    const s = m[2]; if (s.includes('${') || conTx.has(s) || !/ /.test(s) || !ES.test(s) || /[<>{}=;]|=>|\bfunction\b|\.\w+\(/.test(s)) continue;
    // pares o tríos de traducción ['es','en','pt'] o T('es','en','pt'): la siguiente cosa es otra cadena → ya traducida
    const tras = lin.slice(m.index + m[0].length, m.index + m[0].length + 4); if (/^\s*,\s*['`"]/.test(tras)) continue;
    // ya está en portugués
    if (/[ãõç]|ê|\b(você|não|seu|sua|está|também|então)\b/i.test(s)) continue;
    if (s.split(' ').length < 3) continue;
    if (!frases.has(s)) frases.set(s, i + 1);
  }
}
const vc = new VirtualConsole();
const dom = new JSDOM(html, {runScripts: 'dangerously', url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await new Promise(r => setTimeout(r, 400));
const malas = [];
for (const lang of ['en', 'pt']){
  w.eval(`S.settings.lang='${lang}'`);
  for (const [s, lin] of frases){
    let r; try{ r = w.eval(`trS(${JSON.stringify(s)})`); }catch(e){ r = s; }
    if (r === s) malas.push({lang, lin, s});
  }
}
const porFrase = {}; malas.forEach(m => { (porFrase[m.s] = porFrase[m.s] || {lin: m.lin, langs: []}).langs.push(m.lang); });
const lista = Object.entries(porFrase).sort((a, b) => a[1].lin - b[1].lin);
fs.writeFileSync('/tmp/aud/textos-sin-traducir.json', JSON.stringify(lista, null, 1));
console.log(`${frases.size} frases revisadas · ${lista.length} sin traducción en en o pt`);
lista.slice(0, 200).forEach(([s, x]) => console.log(`  línea ${x.lin} [${x.langs.join(',')}] ${s.slice(0, 140)}`));
process.exit(0);
