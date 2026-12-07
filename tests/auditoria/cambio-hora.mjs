// Auditoría nocturna 1.13 · cambios de hora (horario de verano) y fin de año (semana 53 de 2026).
// Uso: TZ=America/New_York node tests/auditoria/cambio-hora.mjs "2027-03-15T00:30"   (hora local)
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const [y, mo, d, h, mi] = process.argv[2].split(/[-T:]/).map(Number);
const NOW = new Date(y, mo - 1, d, h, mi).getTime();
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message).slice(0, 150)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
  w.__pfSinSalida = true; w.PF_REGION = 'US'; let now = NOW; const RD = w.Date;
  class FD extends RD { constructor(...a){ if (a.length === 0) super(now); else super(...a); } static now(){ return now; } }
  w.Date = FD; w.__setNow = t => { now = t; }; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
const w = dom.window; await espera(300);
const r = JSON.parse(w.eval(`(()=>{ window.isPremium=()=>true; S.settings.onboarded=true;
  // calendario real de los últimos 10 días (paso por el mediodía, que no se ve afectado por el cambio de hora)
  const real=[]; for (let i=0;i<10;i++){ const t=new Date(); t.setHours(12,0,0,0); t.setDate(t.getDate()-i); real.push(dayKey(t.getTime())); }
  const ingenuo=[...Array(10).keys()].map(i=>typeof diaMenos==='function'?diaMenos(i):dayKey(Date.now()-i*DAY));   // 1.13: lo que usa la app
  // agua: objetivo cumplido todos los días menos el de hace 1 día (real[1]) y hoy
  const n=nut(); real.forEach((k,i)=>{ n.water[k]= (i===0||i===1)?200:4000; }); save();
  const wr=wRachas();
  // semana de agua (7 barras) y «Ayer»
  const sem=[...Array(7).keys()].reverse().map(i=>typeof diaMenos==='function'?diaMenos(i):dayKey(Date.now()-i*DAY));
  return JSON.stringify({ahora:new Date().toString().slice(0,24), real, ingenuo, rachaAgua:wr.act, semanaAgua:sem, ayer:typeof diaMenos==='function'?diaMenos(1):dayKey(Date.now()-DAY), semanaKey:new Date(weekKey(Date.now())).toDateString()});
})()`));
const faltan = r.real.filter(k => !r.ingenuo.includes(k)), dobles = r.ingenuo.filter((k, i) => r.ingenuo.indexOf(k) !== i);
console.log(`${process.env.TZ} · ${r.ahora}`);
console.log(`  últimos días: ${faltan.length || dobles.length ? `MAL (falta ${faltan.join(',') || '—'}, repetido ${dobles.join(',') || '—'})` : 'bien'}`);
console.log(`  «ayer» = ${r.ayer} (debería ser ${r.real[1]}) ${r.ayer === r.real[1] ? 'bien' : 'MAL'}`);
console.log(`  racha de agua = ${r.rachaAgua} (debería ser 0: ayer no se cumplió) ${r.rachaAgua === 0 ? 'bien' : 'MAL'}`);
console.log(`  semana empieza: ${r.semanaKey}`);
if (errs.length) console.log('  errores: ' + [...new Set(errs)].slice(0, 3).join(' | '));
process.exit(0);
