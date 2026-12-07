// Auditoría nocturna 1.13 · ayuno con perfiles de riesgo (menor de 18, embarazo marcado en la bienvenida, peso bajo) aunque
// en el cuestionario del ayuno no se marque nada: ¿la app deja empezar un ayuno?
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const CASOS = [['adulto sano', {age: 30, sex: 'h', weight: 80, height: 178}, ''], ['16 años', {age: 16, sex: 'h', weight: 60, height: 170}, ''], ['embarazada (marcado en la bienvenida)', {age: 30, sex: 'm', weight: 65, height: 165}, 'nutSalud().embarazo=true; S.profile.embarazo=true;'], ['peso bajo (IMC 16,5)', {age: 25, sex: 'm', weight: 45, height: 165}, '']];
for (const [nom, pf, extra] of CASOS){
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
  const w = dom.window; await espera(250);
  const r = JSON.parse(w.eval(`(()=>{ window.isPremium=()=>true; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},${JSON.stringify(pf)},{name:'X',fitness:'activo',injuries:[]}); ${extra}
    const f=nut().fast; f.screened=true; f.motivos=[]; f.blocked=false; save(); A.tab('ayuno'); const txt=document.getElementById('view').textContent.replace(/\\s+/g,' ');
    const puede=!!document.querySelector('[data-a="fastStart"],[data-a="fastGo"],[data-a="fastBegin"]') || /Empezar ayuno|Start fast/.test(txt);
    return JSON.stringify({puede, aviso:(txt.match(/(no es recomendable|no se recomienda|menores|embarazo|lactancia|peso bajo|IMC)[^.]{0,90}/i)||[''])[0]}); })()`));
  console.log(`${nom}: ${r.puede ? 'deja empezar el ayuno' : 'no deja empezar'}${r.aviso ? ' · aviso: «' + r.aviso.slice(0, 110) + '»' : ' · sin aviso'}`);
}
process.exit(0);
