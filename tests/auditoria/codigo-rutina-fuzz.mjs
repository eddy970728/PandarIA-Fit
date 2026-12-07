// Auditoría nocturna 1.13 · Importar rutina con código: 3.000 códigos dañados (una letra cambiada, cortados, alargados, al azar).
// ¿Alguno se acepta y luego rompe el editor, el entreno o el guardado? ¿Alguno crea una rutina enorme?
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 160)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
  w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
const w = dom.window; await espera(300);
const r = JSON.parse(w.eval(`(()=>{ window.isPremium=()=>true; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'A',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]});
  const P=generateProgram({goal:'musculo',days:3,minutes:60,level:1,priorities:[],equip:S.settings.equip}); const base=newRoutine({name:'X',items:P[0].items||P[0],pandaria:true,goal:'musculo'});
  const ok=encodeRoutine(base).code; let seed=11; const rnd=n=>{ seed=(seed*16807)%2147483647; return Math.floor(seed/2147483647*n); };
  const AB='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567abcdefghijklmnopqrstuvwxyz0123456789-_'; const res={aceptados:0, rechazados:0, rompen:[], grandes:0, raros:[], ok, porTipo:[0,0,0,0], distinto:[0,0,0,0]}; const firma=x=>x.items.map(it=>it.exId+':'+(it.sets||[]).length).join(',');
  for (let i=0;i<3000;i++){ let c=ok; const t=i%4;
    if (t===0){ const p=rnd(c.length); c=c.slice(0,p)+AB[rnd(AB.length)]+c.slice(p+1); }
    else if (t===1) c=c.slice(0,rnd(c.length));
    else if (t===2) c=c+Array.from({length:1+rnd(40)},()=>AB[rnd(AB.length)]).join('');
    else c='PF'+Array.from({length:10+rnd(80)},()=>AB[rnd(AB.length)]).join('');
    let d; try{ d=decodeRoutine(c); }catch(e){ res.rechazados++; continue; }
    res.aceptados++; res.porTipo[t]++; try{ if (firma(d)!==firma(decodeRoutine(ok))) res.distinto[t]++; }catch(e){}
    try{ if (!d||!Array.isArray(d.items)) { res.raros.push('sin items: '+c.slice(0,30)); continue; }
      if (d.items.length>60) res.grandes++;
      const bad=d.items.filter(it=>!it||!EX[it.exId]&&!getEx(it.exId)); if (bad.length) res.raros.push(bad.length+' ejercicios que no existen');
      d.items.forEach(it=>{ const s=it.sets||[]; if (s.some(x=>!isFinite(+x.reps||0)||!isFinite(+x.kg||0)||(+x.kg||0)>1000)) res.raros.push('serie rara '+JSON.stringify(s[0]).slice(0,60)); });
      const rr=newRoutine({name:'Rutina compartida',items:d.items,pandaria:true,goal:d.goal,source:'codigo'}); S.routines.push(rr); MODALS.length=0; LAYERS.length=0; openEditor(rr,true); routineMinutes(rr); S.routines.pop();
    }catch(e){ res.rompen.push(e.message.slice(0,80)+' · '+c.slice(0,24)); } }
  res.raros=[...new Set(res.raros)].slice(0,8); res.rompen=[...new Set(res.rompen)].slice(0,8); return JSON.stringify(res); })()`));
console.log(`por tipo (una letra cambiada, cortado, alargado, al azar) · aceptados: ${r.porTipo.join(', ')} de 750 cada uno · con otra rutina distinta de la original: ${r.distinto.join(', ')}`);
console.log(`código bueno de ${r.ok.length} caracteres · 3.000 dañados: aceptados ${r.aceptados}, rechazados ${r.rechazados} · rompen la app: ${r.rompen.length} · rutinas de más de 60 ejercicios: ${r.grandes}`);
r.rompen.forEach(x => console.log('  ROMPE ' + x)); r.raros.forEach(x => console.log('  raro: ' + x));
if (errs.length) console.log('errores JS:', [...new Set(errs)].slice(0, 4).join(' | '));
process.exit(0);
