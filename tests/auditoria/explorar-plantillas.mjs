// Auditoría nocturna 1.13 · rutinas de Explorar: cada ejercicio existe, no hay repetidos y el material encaja con la sección
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300);
const r = JSON.parse(w.eval(`(()=>{ const out={secciones:EXPLORE.length,rutinas:0,falta:[],rep:[],material:[],nombres:[]};
  const SET={casa:PRESETS[1][2], sinequipo:PRESETS[0][2], casa_sin:PRESETS[0][2], calistenia:['pc','est','dom','par','barra_dom','anillas']};
  EXPLORE.forEach(sec=>{ const txt=(sec.n+' '+(sec.d||'')).toLowerCase(); const eq=/sin peso|sin equipo|sin material|peso corporal|solo tu cuerpo/.test(txt)?PRESETS[0][2]:/mancuerna/.test(txt)?PRESETS[1][2]:/casa/.test(txt)?PRESETS[2][2]:null;
    (sec.r||[]).forEach(t=>{ out.rutinas++; const ids=t.ex||[]; ids.forEach(id=>{ if(!getEx(id)) out.falta.push(sec.n+' › '+t.n+': '+id); });
      const rep=ids.filter((x,i)=>ids.indexOf(x)!==i); if (rep.length) out.rep.push(sec.n+' › '+t.n+': '+rep.join(','));
      if (eq) ids.forEach(id=>{ const e=getEx(id); if (e && !hasEquip(e,eq)) out.material.push(sec.n+' ('+(sec.d||'')+') › '+t.n+': '+e.n+' ['+e.eq.join(',')+']'); });
      if (!t.n || t.n.length>32) out.nombres.push(sec.n+' › '+t.n); }); });
  return JSON.stringify(out); })()`));
console.log(`${r.secciones} secciones · ${r.rutinas} rutinas`);
for (const k of ['falta', 'rep', 'material', 'nombres']){ console.log(`${k}: ${r[k].length}`); r[k].slice(0, 15).forEach(x => console.log('   ' + x)); }
process.exit(0);
