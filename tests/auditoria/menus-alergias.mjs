// Auditoría nocturna 1.13 · menús de ejemplo y «ideas de proteína» con alergias y dieta: 300 menús por perfil, ningún alimento prohibido
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(e.message));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300);
const PERF = [['todo', []], ['vegetariano', []], ['vegano', []], ['todo', ['M']], ['todo', ['L']], ['todo', ['G']], ['todo', ['H']], ['todo', ['P', 'C']], ['todo', ['N', 'M', 'S', 'Z']], ['vegano', ['G', 'S']]];
const r = JSON.parse(w.eval(`(()=>{ window.isPremium=()=>true; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'Ana',age:30,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]});
  const out=[]; const perf=${JSON.stringify(PERF)};
  for (const [dieta,evitar] of perf){ const n=nd(); n.prefs={dieta,evitar:evitar.slice()}; const c=calcNutrition(); let malos={}, vacios=0, kcalErr=[];
    for (let s=1;s<=300;s++){ const M=buildMenu(c,s*7919); const ids=M.meals.flatMap(m=>m.items.map(i=>i.id)); if (!ids.length) vacios++;
      ids.forEach(id=>{ const f=ALIM[id]; const conf=alimConflicts(f); const fl=f.fl||''; const prohib=evitar.filter(a=>fl.includes(a)); const animal=(dieta!=='todo')&&(fl.includes('A')||(dieta==='vegano'&&fl.includes('V'))); if (conf.length||prohib.length||animal) malos[f.n+' ['+fl+']']=(malos[f.n+' ['+fl+']']||0)+1; });
      const k=M.T.k; if (Math.abs(k-c.kcal)/c.kcal>0.15) kcalErr.push(Math.round(k)); }
    out.push({dieta,evitar:evitar.join(''),malos:Object.entries(malos).slice(0,6),vacios,kcalFuera:kcalErr.length,kcalEj:kcalErr.slice(0,4),meta:Math.round(c.kcal)}); }
  return JSON.stringify(out); })()`));
r.forEach(x => console.log(`${x.dieta}${x.evitar ? ' sin ' + x.evitar : ''}: ${x.malos.length ? 'PROHIBIDOS ' + x.malos.map(([a, b]) => a + '×' + b).join(', ') : 'ningún alimento prohibido'} · menús vacíos ${x.vacios} · calorías fuera de ±15 % de ${x.meta}: ${x.kcalFuera}/300 ${x.kcalEj.join(',')}`));
if (errs.length) console.log('errores', [...new Set(errs)].slice(0, 3));
process.exit(0);
