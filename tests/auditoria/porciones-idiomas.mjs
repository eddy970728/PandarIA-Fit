// Auditoría nocturna 1.13 · nombres de las porciones de cada alimento (1 taza, 1 cucharón…) en inglés y portugués
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300);
const labels = JSON.parse(w.eval(`JSON.stringify([...new Set(Object.values(ALIM).flatMap(f=>f.por.map(p=>p[0])))])`));
for (const l of ['en', 'pt']){
  w.eval(`A.setLang('${l}')`); await espera(50);
  const r = JSON.parse(w.eval(`JSON.stringify(${JSON.stringify(labels)}.map(x=>[x,trS(x)]))`));
  const mal = r.filter(([a, b]) => b === a || b == null || /[ñ]|(?<![\\p{L}])(de|con|taza|cucharada|cucharadita|unidad|porción|rebanada|plato|vaso|lata|pieza|feta|cucharón|puñado|grande|mediana|pequeña|chica|rodaja)(?![\\p{L}])/iu.test(b || '') && l === 'en');
  const malPt = r.filter(([a, b]) => b === a && /[a-z]/.test(a));
  console.log(`${l}: ${labels.length} nombres de porción · ${l === 'en' ? mal.length : malPt.length} sin traducir`);
  (l === 'en' ? mal : malPt).slice(0, 30).forEach(([a, b]) => console.log(`   «${a}» → «${b}»`));
}
process.exit(0);
