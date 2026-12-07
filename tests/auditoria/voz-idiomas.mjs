// Auditoría nocturna 1.13 · avisos por voz (lo que la app le dice a la persona durante el entreno) en inglés y portugués
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300);
const frases = ['Avisos por voz activados', '¡Entreno completado! Buen trabajo.', '¡Ya!', 'Descanso terminado', 'Descanso terminado. Siguiente: Press de banca con barra', 'Descanso terminado. Siguiente: Sentadilla con barra', 'Press de banca con barra', 'Remo con barra', 'Descanso', 'Plancha', 'Dead bug'];
for (const l of ['en', 'pt']){
  w.eval(`A.setLang('${l}')`); await espera(50);
  const r = JSON.parse(w.eval(`JSON.stringify(${JSON.stringify(frases)}.map(f=>[f,spkTr(f)]))`));
  console.log(l + ':'); r.forEach(([a, b]) => console.log(`   «${a}» → «${b}»${a === b ? '   ← igual (¿en español?)' : ''}`));
}
process.exit(0);
