// Auditoría nocturna 1.13 · Embarazo marcado en el Perfil: ¿cambian las rutinas que diseña PandarIA (impacto, boca arriba, cargas máximas)?
// Se compara el mismo plan con y sin la casilla. Listas de comprobación: HIGH_IMPACT de la app; «boca arriba» y «abdominal intenso» por nombre del ejercicio.
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
  w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
const w = dom.window; await espera(300);
w.eval(`window.isPremium=()=>true; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'Ana',age:31,height:165,weight:66,sex:'m',fitness:'activo',injuries:[]}); save();`);
for (const goal of ['grasa', 'musculo', 'salud']) for (const emb of [false, true]){
  const r = JSON.parse(w.eval(`(()=>{ S.profile.embarazo=${emb}; const P=generateProgram({goal:'${goal}',days:3,minutes:60,level:1,priorities:[],equip:S.settings.equip});
    const ids=[...new Set(P.flatMap(d=>(d.items||d).map(it=>it.exId)))], n=id=>getEx(id).n;
    const imp=ids.filter(id=>HIGH_IMPACT.includes(id)).map(n), sup=ids.filter(id=>/press (de )?banca|supino|crunch|encogimiento|elevaci[oó]n de piernas|puente|hip thrust|v-ups|bicho muerto|dead bug|press con mancuernas en banco plano/i.test(n(id))).map(n);
    return JSON.stringify({imp, sup, tot:ids.length}); })()`));
  console.log(`${goal.padEnd(8)} ${emb ? 'EMBARAZADA' : 'sin marcar'}: ${r.tot} ejercicios · alto impacto: ${r.imp.join(', ') || '—'} · boca arriba/abdominal: ${r.sup.join(', ') || '—'}`);
}
process.exit(0);
