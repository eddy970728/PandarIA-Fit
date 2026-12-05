// 1.13 · Nombres de rutinas y sesiones traducidos enteros en inglés y portugués (antes salían a medias: «Mobility y flexibilidad A»,
// «Routine: pecho y espalda», «Mi PandarIA · Core exprés»).
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html=fs.readFileSync('www/index.html','utf8');
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://localhost/',virtualConsole:new VirtualConsole(),beforeParse(w){w.PF_REGION='UY';w.HTMLCanvasElement.prototype.getContext=()=>null;w.matchMedia=()=>({matches:false,addEventListener(){},addListener(){}});}});
const w=dom.window; await new Promise(r=>setTimeout(r,500));
const G=JSON.parse(w.eval(`JSON.stringify(MUSCLE_GROUPS.map(x=>x[1]))`));
const nm=a=>'Rutina de '+(a.length>2?a.slice(0,-1).join(', ')+' y '+a.slice(-1):a.join(' y ')).toLowerCase();
const D=JSON.parse(w.eval(`JSON.stringify([...new Set(Object.values(DAYS).map(d=>d.n))])`)), MP=JSON.parse(w.eval(`JSON.stringify(MP_EXTRAS.map(x=>'Mi PandarIA · '+x.n[0]))`));
const L=[...G.map(g=>nm([g])), nm([G[0],G[4]]), nm([G[1],G[2],G[3]]),'Glúteos y piernas', ...D, ...D.map(d=>d+' A'), ...D.map(d=>d+' B'), ...MP, 'Sesión de PandarIA · Yoga'];
let bad=0; for (const l of ['en','pt']) for (const n of L){ const r=w.eval(`(()=>{A.setLang('${l}'); return trS(${JSON.stringify(n)});})()`); const mal=r===n&&!/^(Torso|Cardio)/.test(n)&&l==='en'&&!/HIIT|Core/.test(n) || / y |Rutina|Movilidad|completo|exprés|Sesión|pecho|espalda|hombros|oblicuos|isquios|gemelos|antebrazos|aductores|abductores|cuádriceps/.test(r)&&!(l==='pt'&&/oblíquos|isquiotibiais/.test(r)); if (mal) bad++; if (mal) console.log('MAL', l, n,'→', r); }
console.log(bad ? `\n✗ ${bad} fallo(s)` : '\n✓ Todo correcto'); process.exit(bad ? 1 : 0);
