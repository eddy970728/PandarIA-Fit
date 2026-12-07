// Auditoría nocturna 1.13 · compartir una rutina con código y abrirla en otro teléfono con otro idioma: mismos ejercicios, series y descansos
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const nuevo = async () => { const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(e.message));
  const d = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
  await espera(300); d.window.eval(`window.isPremium=()=>true; S.settings.onboarded=true; save();`); d.errs = errs; return d.window; };
const A1 = await nuevo(), B1 = await nuevo();
let bien = 0, mal = [];
for (const goal of ['musculo', 'fuerza', 'perder', 'salud']){
  for (const days of [2, 3, 4, 5]){
    const rs = JSON.parse(A1.eval(`(()=>{ S.routines=[]; const prog=generateProgram({goal:'${goal}',days:${days},minutes:60,level:LEVELS[1]||1,priorities:[],equip:S.settings.equip}); prog.forEach(d=>S.routines.push(newRoutine({name:d.name,items:d.items,pandaria:true,goal:'${goal}',source:'pandaria'})));
      return JSON.stringify(S.routines.map(r=>({code:encodeRoutine(r).code, skipped:encodeRoutine(r).skipped, items:r.items.map(it=>[it.exId,it.sets.filter(s=>s.t!=='c').length,it.rest,it.warm?'warm':it.cool?'cool':''])}))); })()`));
    for (const lang of ['en', 'pt']){
      B1.eval(`A.setLang('${lang}')`);
      for (const r of rs){
        const got = JSON.parse(B1.eval(`(()=>{ try{ const d=decodeRoutine(${JSON.stringify(r.code)}); return JSON.stringify(d.items.map(it=>[it.exId,it.sets.filter(s=>s.t!=='c').length,it.rest,it.warm?'warm':it.cool?'cool':''])); }catch(e){ return JSON.stringify({error:String(e)}); } })()`));
        const esperado = r.items.map(x => [x[0], x[1]]), obtenido = Array.isArray(got) ? got.map(x => [x[0], x[1]]) : got;
        if (JSON.stringify(esperado) === JSON.stringify(obtenido)) bien++; else mal.push(`${goal} ${days} días ${lang}: ${JSON.stringify(esperado).slice(0, 120)} → ${JSON.stringify(obtenido).slice(0, 120)}${r.skipped ? ' (omitidos ' + r.skipped + ')' : ''}`);
        const desc = r.items.map(x => x[2]), descG = Array.isArray(got) ? got.map(x => x[2]) : [];
        const fl = r.items.map(x => x[3]).join(','), flG = Array.isArray(got) ? got.map(x => x[3]).join(',') : ''; if (Array.isArray(got) && fl !== flG) mal.push(`${goal} ${days} días ${lang}: calentamiento/vuelta a la calma ${fl} → ${flG}`);
        if (Array.isArray(got) && JSON.stringify(desc) !== JSON.stringify(descG)) mal.push(`${goal} ${days} días ${lang}: descansos ${JSON.stringify(desc)} → ${JSON.stringify(descG)}`);
      }
    }
  }
}
console.log(`${bien} rutinas iguales al abrirlas en otro teléfono · ${mal.length} diferencias`); mal.slice(0, 15).forEach(m => console.log(' - ' + m));
if (A1.document && (A1.errs || []).length) console.log('errores', A1.errs.slice(0, 3));
process.exit(0);
