// Auditoría nocturna 1.13 · marcas de alérgenos de la base de alimentos frente a su nombre y sinónimos (palabra completa).
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300);
const A = JSON.parse(w.eval('JSON.stringify(Object.values(ALIM))'));
const R = {
  M: /\b(maní|mani|cacahuete|cacahuate|amendoim|peanut)\b/i,
  N: /\b(almendras?|nuez|nueces|avellanas?|pistachos?|anacardos?|castañas? de cajú|cajú|caju|macadamia|pecanas?|nozes|amêndoas?)\b/i,
  H: /\b(huevos?|ovo|omelette|tortilla española|mayonesa|merengue|flan)\b/i,
  G: /\b(trigo|harina|pan|panes|fideos?|pasta|galletas?|galletitas?|cuscús|sémola|cebada|centeno|seitán|empanadas?|pizza|croissant|medialunas?|bizcochos?|bizcochuelo|tortas?|tartas?|milanesas?|rebozad[oa]s?|apanad[oa]s?|cerveza)\b/i,
  S: /\b(soja|soya|tofu|edamame|tempeh|miso|salsa de soja)\b/i,
  L: /\b(leche|queso|quesos|yogur|yogures|crema de leche|nata|dulce de leche|helado|mantequilla|requesón|ricota|ricotta|leite|queijo)\b/i,
  P: /\b(pescado|atún|salmón|merluza|sardinas?|anchoas?|bacalao|trucha|tilapia|caballa|corvina|lenguado|mero|lubina|pejerrey|pargo|bagre|abadejo|dorado|lisa|sierra)\b/i,
  C: /\b(camarones?|langostinos?|gambas?|mejillones?|almejas?|calamares?|calamar|pulpo|cangrejo|langosta|mariscos?|ostras?|vieiras?)\b/i,
  Z: /\b(sésamo|ajonjolí|tahini|tahina)\b/i };
const NO = {L: /\b(helado de agua|sin lactosa|de soja|de almendras?|de coco|de avena|de arroz|vegetal|leche de coco)\b|mantequilla de (maní|almendras?)|manteca de cerdo|grasa de cerdo/i,
  G: /\b(pasta de (tomate|sésamo|maní|cacahuate)|para pasta|sin empanar|trigo sarraceno|alforfón|levadura nutricional|sin gluten|de arroz|de maíz|de mandioca|de tapioca|pan de queso|casabe|fruta de pan|pan de yuca|arepa|tortilla de maíz|de garbanzo|de almendras?|de coco)\b/i,
  H: /\b(sin huevo)\b/i,
  S: /\b(aceite de soja|aceite de soya|brotes de soja|germinado de soya)\b/i, // aceite refinado: exento en la UE y EE. UU.; los «brotes de soja» son de frijol mungo
  N: /\b(nuez moscada|noz-moscada|noz moscada|nutmeg)\b/i}; // 1.15: la nuez moscada es una especia, no un fruto seco
const B = rx => new RegExp(rx.source.replace(/^\\b/, '(?<![\\p{L}])').replace(/\\b$/, '(?![\\p{L}])'), 'iu');
for (const k of Object.keys(R)) R[k] = B(R[k]); for (const k of Object.keys(NO)) NO[k] = B(NO[k]);
const out = [];
for (const f of A){ const t = (f.n + ' · ' + f.syn.join(', ')); const tn = f.n;
  for (const [k, rx] of Object.entries(R)){
    if (rx.test(t) && !(NO[k] && NO[k].test(t)) && !f.fl.includes(k)) out.push(`${k} falta · ${f.id} ${f.n} [${f.fl || '—'}] (${f.syn.slice(0, 4).join(', ')})`);
  } }
console.log(`${A.length} alimentos · ${out.length} posibles marcas que faltan (revisar a mano)`); out.forEach(x => console.log(' - ' + x.slice(0, 170)));
if (!out.length) console.log('✓ Todo correcto');
// 1.15 (15 dic): ya no es solo un aviso: si falta una marca, la prueba falla (la batería no deja subir)
process.exit(out.length ? 1 : 0);
