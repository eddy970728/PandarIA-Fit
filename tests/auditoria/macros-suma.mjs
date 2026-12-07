// Auditoría nocturna 1.13 · Objetivo diario: ¿las calorías cuadran con los macros (4·P + 4·C + 9·G)? 600 perfiles al azar (edad, peso, altura, sexo, actividad, objetivo).
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
  w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
const w = dom.window; await espera(300);
const r = JSON.parse(w.eval(`(()=>{ window.isPremium=()=>true; S.settings.onboarded=true; let seed=7; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  const out={n:0, mal:[], nan:0, bajo:0, keys:[]};
  for (let i=0;i<600;i++){ const sex=['h','m','x'][i%3], age=12+Math.floor(rnd()*80), h=140+Math.floor(rnd()*70), wt=35+Math.floor(rnd()*140);
    S.profile={name:'P',age,height:h,weight:wt,sex,fitness:['sedentario','activo','muy_activo'][Math.floor(rnd()*3)],injuries:[]}; S.measures=[{id:'m',date:Date.now()-DAY,peso:wt}];
    nut().goal=['bajar','mantener','ganar'][Math.floor(rnd()*3)]; let c; try{ c=calcNutrition(); }catch(e){ out.mal.push('error '+e.message); continue; }
    if (!c) continue; if (!out.keys.length) out.keys=Object.entries(c).filter(([k,v])=>typeof v!=="object").map(([k,v])=>k+"="+v).slice(0,30); out.n++; const P=+c.prot||+c.p||0, C=+c.carbs||0, G=+c.fat||+c.g||0, K=+c.kcal;
    if (![P,C,G,K].every(isFinite)) { out.nan++; if (out.nan<4) out.mal.push('NaN '+sex+' '+age+'a '+wt+'kg '+S.profile.fitness+': '+JSON.stringify(c).slice(0,200)); continue; }
    const s=4*P+4*C+9*G, d=(s-K)/K; if (Math.abs(d)>0.06) out.mal.push(sex+' '+age+'a '+h+'cm '+wt+'kg '+nut().goal+': '+K+' kcal vs macros '+Math.round(s)+' ('+Math.round(d*100)+' %) P'+P+' C'+C+' G'+G);
    if (C<100 && K>1200) out.bajo++; }
  return JSON.stringify(out); })()`));
console.log(`campos: ${r.keys.join(', ')}\n${r.n} perfiles con objetivo · NaN: ${r.nan} · descuadre de más del 6 %: ${r.mal.length} · hidratos < 100 g: ${r.bajo}`);
r.mal.slice(0, 12).forEach(x => console.log('  ' + x));
process.exit(0);
