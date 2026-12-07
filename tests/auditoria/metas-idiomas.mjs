// Auditoría nocturna 1.13 · metas con fecha (Historial › Metas): mensajes de PandarIA en inglés y portugués, con kg y con libras
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
const w = dom.window; await espera(300);
w.eval(`window.isPremium=()=>true; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'A',age:30,height:178,weight:85,sex:'h',fitness:'activo',injuries:[]});
  S.measures=[{id:'m1',date:Date.now()-60*DAY,peso:88,cintura:95},{id:'m2',date:Date.now()-30*DAY,peso:86,cintura:93},{id:'m3',date:Date.now()-2*DAY,peso:85,cintura:92}];
  S.goals=[{id:'g1',type:'peso',target:80,deadline:Date.now()+40*DAY,created:Date.now()-60*DAY,startVal:88},{id:'g2',type:'peso',target:84,deadline:Date.now()+90*DAY,created:Date.now()-60*DAY,startVal:88},{id:'g3',type:'cintura',target:96,deadline:Date.now()+30*DAY,created:Date.now()-60*DAY,startVal:95},{id:'g4',type:'peso',target:70,deadline:Date.now()+300*DAY,created:Date.now(),startVal:85},{id:'g5',type:'fuerza',exId:'press_banca',target:100,deadline:Date.now()+60*DAY,created:Date.now()-30*DAY,startVal:80},{id:'g6',type:'fuerza',exId:'remo_man',target:40,deadline:Date.now()+60*DAY,created:Date.now()-30*DAY,startVal:30}]; save();`);
for (const [l, u] of [['es', 'kg'], ['en', 'lb'], ['pt', 'kg']]){
  w.eval(`A.setLang('${l}'); S.settings.unit='${u}'; HSEG='metas'; A.tab('historial');`); await espera(80);
  const t = w.document.getElementById('view').textContent.replace(/\s+/g, ' ');
  const i = t.search(/Nueva meta|New goal|Nova meta/); console.log(l + ': ' + t.slice(i, i + 700));
}
process.exit(0);
