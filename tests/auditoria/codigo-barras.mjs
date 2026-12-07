// Auditoría nocturna 1.13 · Código de barras (Open Food Facts): nombre según el idioma de la app, energía solo en kJ, bebidas para el agua,
// producto sin calorías, respuesta rota y sin red.
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const P = {
  bilingue: {product_name: 'Peanut butter', product_name_es: 'Mantequilla de maní', brands: 'Acme', nutriments: {'energy-kcal_100g': 588, proteins_100g: 25}, categories_tags: ['en:spreads']},
  soloPt: {product_name: 'Pão de queijo', brands: 'Forno', nutriments: {'energy-kcal_100g': 300}, categories_tags: []},
  kj: {product_name: 'Galletas', nutriments: {energy_100g: 2000}, categories_tags: []},
  refresco: {product_name: 'Cola', nutriments: {'energy-kcal_100g': 42}, categories_tags: ['en:beverages', 'en:sodas'], quantity: '500 ml'},
  cerveza: {product_name: 'Cerveza', nutriments: {'energy-kcal_100g': 43}, categories_tags: ['en:beverages', 'en:alcoholic-beverages', 'en:beers'], quantity: '330 ml'},
  cafe: {product_name: 'Café molido', nutriments: {'energy-kcal_100g': 2}, categories_tags: ['en:beverages', 'en:coffees', 'en:ground-coffees']},
  sinKcal: {product_name: 'Sal', nutriments: {}, categories_tags: []},
};
for (const lang of ['es', 'en', 'pt']){
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
    w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
  const w = dom.window; await espera(300);
  w.__resp = null;
  w.Capacitor = {isNativePlatform: () => true, getPlatform: () => 'android', Plugins: {CapacitorHttp: {get: async o => { if (w.__resp === 'red') throw new Error('offline'); return {status: 200, data: w.__resp}; }}}};
  w.eval(`A.setLang('${lang}')`);
  const out = [];
  for (const [k, prod] of Object.entries(P)){ w.__resp = {status: 1, product: prod}; const r = await w.eval('offBuscar("7790000000001")'); out.push(`${k}: ${r.none ? 'no encontrado' : r.sinKcal ? 'sin calorías en la ficha' : r.error ? 'error ' + r.error : `«${r.d.n}» ${r.d.k} kcal/${r.d.porl}${r.d.bebida ? ' · cuenta como agua' : ''}`}`); }
  w.__resp = 'texto que no es JSON'; let r = await w.eval('offBuscar("1")'); out.push('respuesta rota: ' + JSON.stringify(r));
  w.__resp = 'red'; r = await w.eval('offBuscar("1")'); out.push('sin red: ' + JSON.stringify(r));
  console.log(lang + '\n  ' + out.join('\n  '));
}
process.exit(0);
