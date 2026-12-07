// Auditoría nocturna 1.13 · coherencia de la base de alimentos: kcal frente a 4·proteína + 4·carbohidratos + 9·grasa (− 2·fibra),
// azúcares ≤ carbohidratos, fibra ≤ carbohidratos, sumas ≤ 100 g, porciones razonables y alérgenos básicos.
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300);
const A = JSON.parse(w.eval('JSON.stringify(Object.values(ALIM))'));
const mal = {kcal: [], azucar: [], fibra: [], suma: [], porcion: [], alerg: [], vacio: []};
for (const f of A){
  const est = 4 * f.p + 4 * f.c + 9 * f.g - 2 * (f.f || 0);
  const alcohol = /cerveza|vino|ron|whisky|vodka|tequila|fernet|licor|sidra|champ|caipiri|mojito|sangr|aguardiente|cachaça|cachaca|gin|pisco/i.test(f.n + ' ' + f.syn.join(' '));
  if (!alcohol && f.k > 40 && Math.abs(f.k - est) / f.k > 0.25 && Math.abs(f.k - est) > 25) mal.kcal.push(`${f.id} ${f.n}: ${f.k} kcal y por macros ${Math.round(est)} (p ${f.p} · c ${f.c} · g ${f.g} · fibra ${f.f ?? '—'})`);
  if (f.a != null && f.a > f.c + 0.5) mal.azucar.push(`${f.id} ${f.n}: azúcares ${f.a} > carbohidratos ${f.c}`);
  if (f.f != null && f.f > f.c + 0.5 && f.c > 0) mal.fibra.push(`${f.id} ${f.n}: fibra ${f.f} > carbohidratos ${f.c}`);
  if (f.p + f.c + f.g > 101) mal.suma.push(`${f.id} ${f.n}: p+c+g = ${Math.round(f.p + f.c + f.g)} g en 100 g`);
  for (const [nom, g] of f.por) if (g > 1500 || (/cucharad/i.test(nom) && g > 40) || (/cucharadita/i.test(nom) && g > 15)) mal.porcion.push(`${f.id} ${f.n}: «${nom}» = ${g} g`);
  const t = (f.n + ' ' + f.syn.join(' ')).toLowerCase();
  if (/(^|\s)(leche|queso|yogur|manteca|mantequilla|crema de leche)(\s|$)/.test(t) && !/(soja|almendra|coco|avena|arroz|vegetal|sin lactosa)/.test(t) && !/L/.test(f.fl)) mal.alerg.push(`${f.id} ${f.n}: parece lácteo y no tiene la marca L`);
  if (/(^|\s)(pan|harina|galleta|fideo|pasta|pizza|empanada|tarta|torta|bizcoch|medialuna|croissant)/.test(t) && !/(sin gluten|arroz|maíz|mandioca|tapioca|quinoa|garbanzo)/.test(t) && !/G/.test(f.fl)) mal.alerg.push(`${f.id} ${f.n}: parece llevar trigo y no tiene la marca G`);
  if (/(^|\s)(maní|mani|cacahuete|cacahuate)/.test(t) && !/M/.test(f.fl)) mal.alerg.push(`${f.id} ${f.n}: lleva maní y no tiene la marca M`);
  if (!f.k && !/agua|café|té|infusión|soda|edulcorante|sal|mate/i.test(f.n)) mal.vacio.push(`${f.id} ${f.n}: 0 kcal`);
}
console.log(`${A.length} alimentos revisados`);
for (const [k, v] of Object.entries(mal)){ console.log(`${k}: ${v.length}`); v.slice(0, 25).forEach(x => console.log('   ' + x)); }
fs.writeFileSync('/tmp/aud/alimentos-macros.json', JSON.stringify(mal, null, 1));
process.exit(0);
