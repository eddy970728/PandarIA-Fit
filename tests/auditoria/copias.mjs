// Auditoría nocturna 1.13 · Copias de seguridad: una copia de antes de la 1.13 (reloj:true, datos v2) se importa bien,
// y una copia nueva (con devFmt, bebidas propias y relojAW) vuelve igual al importarla.
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8');
const espera = ms => new Promise(r => setTimeout(r, ms));
async function app(){ const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message).slice(0, 150)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
  const w = dom.window; await espera(300); w.eval(`window.confetti=()=>{}; S.settings.onboarded=true; MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); render();`); return {w, errs}; }
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + (x || '')}`); if (!c) mal++; };
const aceptar = w => { const b = [...w.document.querySelectorAll('.modal .btn.pri')].pop(); if (b) b.dispatchEvent(new w.MouseEvent('click', {bubbles: true})); };
// 1) copia vieja (v2) con un entreno del reloj marcado reloj:true
{ const {w, errs} = await app();
  const vieja = JSON.parse(w.eval('JSON.stringify(S)')); vieja.v = 2; vieja.routines = []; vieja.sessions = [{id: 'x1', routineId: 'r', routineName: 'Tirón A', start: Date.now() - 30 * 3600e3, end: Date.now() - 29 * 3600e3, items: [], prs: [], vol: 0, reloj: true}];
  w.eval(`importText(${JSON.stringify(JSON.stringify(vieja))})`); await espera(100); aceptar(w); await espera(200);
  const s = JSON.parse(w.eval(`JSON.stringify(S.sessions.find(x=>x.id==='x1')||null)`));
  ok('Copia de antes de la 1.13: el entreno del reloj pasa a relojAW y se vuelve a leer de Salud', s && s.relojAW === true && !('reloj' in s) && s.relojBack === 1, JSON.stringify(s));
  ok('Sin errores (copia vieja)', !errs.length, errs.join(' | ')); }
// 2) copia nueva: ida y vuelta sin perder nada de lo nuevo
{ const {w, errs} = await app();
  w.eval(`S.settings.devFmt={region:'MX',dec:'.'}; nd().alim.push({id:'pX',n:'Gaseosa',k:42,p:0,c:10.5,g:0,cat:'bebida',por:[['1 vaso',250]]}); S.sessions.push({id:'y1',routineId:'r',routineName:'R',start:Date.now()-7200e3,end:Date.now()-3600e3,items:[],prs:[],vol:0,relojAW:true,reloj:{hr:120,max:150,n:40,pasos:0}}); save();`);
  const copia = w.eval('JSON.stringify(S)');
  const {w: w2, errs: e2} = await app();
  w2.eval(`importText(${JSON.stringify(copia)})`); await espera(100); aceptar(w2); await espera(200);
  const r = JSON.parse(w2.eval(`JSON.stringify({fmt:S.settings.devFmt, beb:(nd().alim.find(x=>x.id==='pX')||{}).cat, ses:S.sessions.find(x=>x.id==='y1')||null, num:fmtNum(1.5)})`));
  ok('Copia nueva: se conservan el formato del teléfono, la bebida propia y los datos del reloj', r.fmt && r.fmt.dec === '.' && r.beb === 'bebida' && r.ses && r.ses.relojAW && r.ses.reloj && r.ses.reloj.hr === 120, JSON.stringify(r));
  ok('Copia nueva: los números salen con el separador guardado (1.5 en México)', r.num === '1.5', r.num);
  ok('Sin errores (copia nueva)', !errs.length && !e2.length, errs.concat(e2).join(' | ')); }
console.log(res.join('\n')); console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto'); process.exit(0);
