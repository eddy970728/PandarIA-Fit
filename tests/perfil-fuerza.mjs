// 1.15 (16 dic 2026) · Perfil de fuerza al cambiar de ejercicio (press de banca con barra → con mancuernas).
// El peso del ejercicio nuevo ya no depende de un solo día: un mal día no lo hunde, un error al escribir (200 en vez de 20)
// no lo dispara, con una sola sesión da lo mismo que antes y nunca pasa de lo que hiciste en tus dos últimas sesiones.
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 160)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300);
const R = JSON.parse(w.eval(`(()=>{ S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{age:30,weight:80,sex:'h'});
  const mk=kgs=>{ S.sessions=[]; kgs.forEach((k,i)=>S.sessions.push({id:'s'+i,start:Date.now()-(kgs.length-i)*3*DAY-3600e3,end:Date.now()-(kgs.length-i)*3*DAY,
    items:[{exId:'press_banca',uid:'u',sets:[1,2,3].map(()=>({t:'n',kg:k,reps:8,done:true}))}]})); };
  const o={}; for (const [n,k] of [['normal',[80,80,82.5,82.5,85]],['mal',[80,82.5,82.5,85,60]],['error',[80,82.5,82.5,85,200]],['una',[80]],['sube',[60,65,70,75,80]],['vacio',[]]]){ mk(k); o[n]=estimateKg('press_banca_man',10); }
  o.techo=e1rm(85,8)*eqFactor(EX.press_banca_man)/eqFactor(EX.press_banca)/(1+10/30);
  return JSON.stringify(o); })()`));
let mal = 0; const ok = (c, t) => { console.log((c ? 'OK  ' : '✗ ') + t); if (!c) mal++; };
console.log(JSON.stringify(R));
ok(Object.values(R).every(v => v == null || Number.isFinite(v)), 'sin NaN ni valores raros');
ok(R.una === 28, 'con una sola sesión, lo mismo que antes de la 1.15 (28 kg)');
ok(R.mal >= R.normal - 2, 'un mal día no hunde el peso del ejercicio nuevo');
ok(R.error <= R.normal + 2, 'un error al escribir (200 kg) no dispara el peso del ejercicio nuevo');
ok(Object.values(R).every(v => v == null || v <= R.techo + 2), 'nunca pasa de lo que hiciste en tus últimas sesiones');
ok(R.sube <= R.normal, 'subiendo de peso sigue siendo prudente');
if (errs.length) ok(false, 'errores: ' + errs.slice(0, 3).join(' | '));
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto'); process.exit(mal ? 1 : 0);
