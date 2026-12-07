// Auditoría nocturna 1.13 · buscar alimentos comunes en los 3 idiomas: ¿el primer resultado es el que espera la gente?
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300);
// [búsqueda, palabra que debería estar en el nombre (en español) del primer resultado]
const L = {
 es: [['arroz','arroz'],['huevo','huevo'],['pollo','pollo'],['pechuga','pechuga'],['banana','banan'],['platano','plátano|banan'],['manzana','manzana'],['leche','leche'],['pan','pan'],['avena','avena'],['atun','atún'],['papa','papa'],['batata','batata|boniato'],['carne picada','picada'],['yogur','yogur'],['queso','queso'],['frijoles','frijol|poroto'],['lentejas','lenteja'],['aguacate','aguacate|palta'],['cafe','café'],['coca cola','coca'],['cerveza','cerveza'],['pasta','pasta|fideo'],['tomate','tomate'],['aceite de oliva','aceite'],['mani','maní|cacahuete'],['whey','prote|suero'],['milanesa','milanesa'],['empanada','empanada'],['pizza','pizza']],
 en: [['rice','arroz'],['egg','huevo'],['chicken','pollo'],['chicken breast','pechuga'],['banana','banan|plátano'],['apple','manzana'],['milk','leche'],['bread','pan'],['oats','avena'],['tuna','atún'],['potato','papa|patata'],['sweet potato','batata|boniato|camote'],['ground beef','picada'],['yogurt','yogur'],['cheese','queso'],['beans','frijol|poroto|alubia'],['lentils','lenteja'],['avocado','aguacate|palta'],['coffee','café'],['coke','coca'],['beer','cerveza'],['pasta','pasta|fideo'],['tomato','tomate'],['olive oil','aceite'],['peanut butter','maní|cacahuete'],['whey','prote|suero'],['salmon','salmón'],['steak','bife|filete|carne|bistec'],['oatmeal','avena'],['pizza','pizza']],
 pt: [['arroz','arroz'],['ovo','huevo'],['frango','pollo'],['peito de frango','pechuga'],['banana','banan'],['maca','manzana'],['leite','leche'],['pao','pan'],['aveia','avena'],['atum','atún'],['batata','papa|patata'],['batata doce','batata|boniato|camote'],['carne moida','picada'],['iogurte','yogur'],['queijo','queso'],['feijao','frijol|poroto|alubia'],['lentilha','lenteja'],['abacate','aguacate|palta'],['cafe','café'],['coca cola','coca'],['cerveja','cerveza'],['macarrao','pasta|fideo'],['tomate','tomate'],['azeite','aceite'],['pasta de amendoim','maní|cacahuete'],['whey','prote|suero'],['tapioca','tapioca'],['pao de queijo','pan de queso|chipa|queijo'],['acai','açaí|asaí|acai'],['cuscuz','cuscús|cuscuz']]
};
const mal = [];
for (const lang of ['es','en','pt']){
  w.eval(`A.setLang('${lang}')`); await espera(80);
  for (const [q, esperado] of L[lang]){
    const top = JSON.parse(w.eval(`JSON.stringify((alimSearch(${JSON.stringify(q)})||[]).slice(0,3).map(f=>f.n))`));
    const ok = top.length && new RegExp(esperado, 'i').test(top[0]);
    const ok3 = top.some(n => new RegExp(esperado, 'i').test(n));
    if (!ok) mal.push(`${lang} «${q}» → ${top.length ? top.join(' | ') : '(nada)'}${ok3 ? '  [está en el top 3]' : ''}`);
  }
}
console.log(`${L.es.length + L.en.length + L.pt.length} búsquedas · ${mal.length} con primer resultado raro`);
mal.forEach(m => console.log(' - ' + m));
process.exit(0);
