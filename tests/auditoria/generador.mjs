// Auditoría nocturna 1.13 · rutinas que arma PandarIA: para cada objetivo × días × minutos × material × lesión, comprueba que
// todo ejercicio se pueda hacer con el material, que ninguno esté bloqueado por la lesión, que no se repita en el día
// y que la duración se acerque a los minutos pedidos.
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(e.message));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300);
const r = JSON.parse(w.eval(`(()=>{ const goals=Object.keys(GOALS), inj=[[]].concat(Object.keys(INJURIES).map(k=>[k])), out={n:0,equipo:[],lesion:[],repetido:[],duracion:[],vacio:[],error:[]};
  const lv=Object.keys(typeof LEVELS==='object'&&!Array.isArray(LEVELS)?LEVELS:{principiante:1,intermedio:1,avanzado:1});
  for (const goal of goals) for (const days of [2,3,4,5,6]) for (const minutes of [30,45,60,90]) for (const pi of [0,1,2,3]) for (const I of inj) for (const level of ['principiante','avanzado']){
    S.profile=Object.assign(S.profile||{},{injuries:I}); const equip=PRESETS[pi][2].slice(); S.settings.equip=equip;
    let prog; try{ prog=generateProgram({goal,days,minutes,level,priorities:[],equip}); }catch(e){ out.error.push(goal+' '+days+'d '+minutes+'m '+PRESETS[pi][0]+' '+I+' '+e.message); continue; }
    prog.forEach(d=>{ out.n++; const its=d.items.filter(it=>!it.warm&&!it.cool);
      if (!its.length) out.vacio.push(goal+' '+days+'d '+minutes+'m '+PRESETS[pi][0]+' '+I.join(',')+' '+d.name);
      const ids=its.map(i=>i.exId); const rep=ids.filter((x,i)=>ids.indexOf(x)!==i); if (rep.length) out.repetido.push(goal+' '+days+'d '+d.name+': '+rep.join(','));
      its.forEach(it=>{ const ex=getEx(it.exId); if (!hasEquip(ex,equip)) out.equipo.push(PRESETS[pi][0]+' · '+goal+' '+d.name+': '+ex.n+' ['+ex.eq.join(',')+']');
        if (I.length && profileBlocks(it.exId)) out.lesion.push(I.join(',')+' · '+goal+' '+d.name+': '+ex.n); });
      const mins=routineMinutes({items:d.items}); if (goal!=='flexibilidad' && (mins>minutes*1.35||mins<minutes*0.6)) out.duracion.push(goal+' '+days+'d pedido '+minutes+' min → '+mins+' min ('+PRESETS[pi][0]+', '+level+(I.length?', '+I:'')+') '+d.name);
    }); }
  for (const k of ['equipo','lesion','repetido','duracion','vacio','error']) { out[k+'N']=out[k].length; if (k==='duracion') out.durTodo=out[k].slice(); out[k]=[...new Set(out[k])].slice(0,12); }
  return JSON.stringify(out); })()`));
console.log(`${r.n} días de rutina generados`);
const G = {}; (r.durTodo || []).forEach(x => { const m = x.match(/pedido (\d+) min → (\d+) min \(([^,]+)/); const key = m ? `${m[3]} · pedido ${m[1]} · ${+m[2] > +m[1] ? 'más largo' : 'más corto'}` : '?'; G[key] = (G[key] || 0) + 1; });
Object.entries(G).sort((a, b) => b[1] - a[1]).slice(0, 15).forEach(([a, b]) => console.log('   · ' + a + ': ' + b));
for (const k of ['equipo', 'lesion', 'repetido', 'duracion', 'vacio', 'error']){ console.log(`${k}: ${r[k + 'N']}`); r[k].forEach(x => console.log('   ' + x.slice(0, 170))); }
process.exit(0);
