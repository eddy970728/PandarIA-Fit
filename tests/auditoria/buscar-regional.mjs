// Auditoría nocturna 1.13 · palabras de cada país hispano para el mismo alimento: ¿el buscador las entiende?
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300);
const Q = [
 ['España', [['patata','papa|patata'],['fresa','frutilla|fresa'],['melocotón','durazno|melocot'],['cacahuete','maní|cacahu'],['zumo de naranja','jugo de naranja|zumo'],['judías verdes','chaucha|judía|ejote|vainita'],['guisantes','arveja|guisante|chícharo'],['bacon','panceta|bacon|tocino'],['nata','crema|nata'],['calabacín','zapallito|calabac'],['plátano','banan|plátano'],['aguacate','aguacate|palta'],['magdalena','magdalena|muffin|madalena'],['bollería','croissant|medialuna|bollo']]],
 ['México', [['jitomate','tomate'],['elote','choclo|maíz|elote'],['camote','boniato|camote|batata'],['betabel','remolacha|betabel'],['chícharos','arveja|chícharo'],['cacahuate','maní|cacahu'],['frijoles','frijol|poroto'],['tortilla de maíz','tortilla'],['ejotes','chaucha|ejote'],['durazno','durazno']]],
 ['Cuba y Caribe', [['boniato','boniato'],['malanga','malanga'],['fruta bomba','papaya|fruta bomba'],['frijoles negros','frijol'],['plátano macho','plátano|banan'],['yuca','mandioca|yuca'],['tostones','tostones'],['quimbombó','quimbomb|okra']]],
 ['Río de la Plata', [['palta','palta|aguacate'],['choclo','choclo'],['frutilla','frutilla'],['zapallo','zapallo|calabaza'],['porotos','poroto|frijol'],['manteca','mantequilla|manteca'],['ananá','ananá|piña'],['morrón','morrón|pimiento'],['chaucha','chaucha'],['boniato','boniato']]],
 ['Andes y Venezuela', [['caraota','frijol|poroto|caraota'],['arepa','arepa'],['cambur','banan|cambur'],['ají','ají|pimiento|chile'],['vainitas','chaucha|vainita|ejote'],['parchita','maracuyá|parchita'],['lechosa','papaya|lechosa'],['maracuyá','maracuy']]],
];
w.eval(`A.setLang('es')`);
let ok = 0, n = 0; const mal = [];
for (const [pais, L] of Q) for (const [q, esp] of L){ n++;
  const top = JSON.parse(w.eval(`JSON.stringify((alimSearch(${JSON.stringify(q)})||[]).slice(0,3).map(f=>f.n))`));
  if (top.length && new RegExp(esp, 'i').test(top[0])) ok++; else mal.push(`${pais} «${q}» → ${top.join(' | ') || '(nada)'}${top.some(t => new RegExp(esp, 'i').test(t)) ? '  [en el top 3]' : ''}`); }
console.log(`${ok} de ${n} palabras regionales dan el alimento correcto primero`); mal.forEach(m => console.log(' - ' + m));
process.exit(0);
