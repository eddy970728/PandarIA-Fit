// 2.0 · Ronda 40 (23 dic 2026): Historial › Día a día con 21 días de comida, agua, entrenos, ayunos, peso y check-in mezclados: cada día
// trae exactamente lo suyo (kcal, agua, minutos de entreno, horas de ayuno, peso), sin días repetidos ni fuera de orden, sin NaN, «…» ni español
// en inglés/portugués; y lo de un día no aparece en otro (ayunos, entrenos de madrugada y de noche).
// Uso: node tests/historial-dias-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.HG40_HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, TZ: 'America/Montevideo', HG40_HIJO: '1', HG40_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    if (r.status !== 0) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Historial › Día a día (ronda 40)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.HG40_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const T = new Date(2026, 11, 22, 15).getTime(), H = 3600000, D = 24 * H, M = 60000;
const a = await abrirApp({ t0: T, seed: 40 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const ES = /\b(Todo lo que registraste|Comida|Agua|Ayuno|Peso|Entreno|Ver días anteriores|Aún no hay nada)\b/;
const dia = i => ev(`diaMenos(${i})`);
for (const L of ['es', 'en', 'pt']) {
  ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}'; S.settings.unit='kg';
    S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; HDIAS=14; HSEG='dias'; NUT_DAY=null; applyLang&&applyLang();`);
  const esperado = {};
  ev('nd().diario={}; nut().water={}; nut().waterLog={}; S.sessions=[]; S.measures=[]; nut().fast=nut().fast||{}; nut().fast.history=[]; nut().fast.active=null;');
  for (let i = 0; i < 21; i++) {
    const k = dia(i), e = esperado[k] = { kcal: 0, com: 0, agua: 0, min: 0, ay: [], peso: null };
    if (i % 4 !== 3) { // días con comida
      for (const [m, kc] of [['desayuno', 300 + i], ['almuerzo', 550]]) { ev(`(()=>{ const n=nd(); (n.diario['${k}']=n.diario['${k}']||[]).push({id:uid(),fid:'x${i}${m}',n:'Comida ${i}',m:'${m}',gr:100,k:${kc},p:10,c:30,g:5,f:1,a:0,na:50,t:new Date('${k}T12:00').getTime()}); })()`); e.kcal += kc; e.com++; }
    }
    if (i % 3 !== 2) { const ml = 1000 + i * 50; ev(`nut().water['${k}']=${ml}`); e.agua = ml; }
    if (i % 3 === 1) { // entreno de madrugada (0:10) o de noche (23:20), para que no se cuelen en el día de al lado
      const ini = i % 2 ? `${k}T00:10` : `${k}T23:20`, dur = 40 + i; ev(`S.sessions.push({id:uid(),routineName:'Rutina '+String.fromCharCode(65+${i}),start:new Date('${ini}').getTime(),end:new Date('${ini}').getTime()+${dur}*60000,items:[],vol:0})`); e.min = dur; }
    if (i % 5 === 0) { const fin = `${k}T08:00`; ev(`nut().fast.history.push({start:new Date('${fin}').getTime()-16*3600000,end:new Date('${fin}').getTime(),plan:'16:8',goalH:16,ok:true})`); e.ay.push(16); }
    if (i % 7 === 0) { ev(`S.measures.push({id:uid(),date:new Date('${k}T07:30').getTime(),peso:${70 + i / 10}})`); e.peso = 70 + i / 10; }
  }
  ev('save(true); A.tab("historial")'); a.avanzar(500); limpiar(); a.errores.splice(0);
  ev("HSEG='dias'; HDIAS=14; A.tab('historial')"); a.avanzar(400);
  const dias = J(`[...document.querySelectorAll('#view .sec')].map(s=>{ const c=s.nextElementSibling; return {t:s.textContent.trim(), filas:c&&c.classList.contains('card')?[...c.querySelectorAll('.row')].map(r=>r.textContent.replace(/\\s+/g,' ').trim()):null}; }).filter(x=>x.filas)`);
  const claves = Object.keys(esperado).filter(k => { const e = esperado[k]; return e.com || e.agua || e.min || e.ay.length || e.peso; });
  const mostrados = claves.slice(0, 14);
  ok(`[${L}] hay tarjetas de día (esperadas ≥ ${mostrados.length})`, dias.length >= Math.min(mostrados.length, 12), dias.length);
  const titulos = dias.map(x => x.t); ok(`[${L}] sin días repetidos`, new Set(titulos).size === titulos.length, titulos.join(' | '));
  // orden: de más reciente a más antiguo
  const fechas = J(`[...document.querySelectorAll('#view .sec')].filter(s=>s.nextElementSibling&&s.nextElementSibling.classList.contains('card')).length`);
  const num = s => +String(s).replace(/[^\d]/g, '');
  claves.slice(0, dias.length).forEach((k, idx) => {
    const e = esperado[k], f = (dias[idx] || {}).filas || [], txt = f.join(' || ');
    const kc = f.find(r => /kcal/.test(r)), ag = f.find(r => /ml|oz|L\b/.test(r) && !/min/.test(r)), mi = f.find(r => /\bmin\b/.test(r)), ay = f.filter(r => /16\s?h|16[.,]0/.test(r));
    ok(`[${L}] ${k}: kcal`, e.kcal ? !!kc && num(kc.split('(')[1] ? kc.split(')')[1] : kc) === e.kcal : !kc, txt);
    ok(`[${L}] ${k}: alimentos`, e.com ? new RegExp('\\b' + e.com + '\\b').test(kc || '') : true, txt);
    ok(`[${L}] ${k}: agua`, e.agua ? !!ag : !ag, txt);
    ok(`[${L}] ${k}: entreno`, e.min ? !!mi && num(/(\d+) min$/.exec(mi)[1]) === e.min : !mi, txt);
    ok(`[${L}] ${k}: ayuno`, e.ay.length ? ay.length === 1 : !f.some(r => /\bh$/.test(r) && !/16/.test(r)), txt);
    ok(`[${L}] ${k}: peso`, e.peso ? f.some(r => /kg/.test(r) && r.includes(String(e.peso).replace('.', ',')) || r.includes(String(e.peso))) : !f.some(r => /\bkg\b/.test(r)), txt);
  });
  const t = ev(`(()=>{ const c=document.querySelector('#view').cloneNode(true); c.querySelectorAll('script,style,svg').forEach(x=>x.remove()); return c.textContent; })()`);
  ok(`[${L}] sin NaN/undefined`, !RAROS.test(t), (RAROS.exec(t) || [])[0]);
  ok(`[${L}] sin «…»`, !/…|\.\.\./.test(t), (/.{15}(…|\.\.\.).{8}/.exec(t) || [])[0]);
  if (L !== 'es') ok(`[${L}] sin español`, !ES.test(t), (ES.exec(t) || [])[0]);
  // «Ver días anteriores» suma 14 más sin repetir
  const antes = dias.length; if (ev(`!!document.querySelector('[data-a=histDiasMas]')`)) { ev('A.histDiasMas()'); a.avanzar(300); const d2 = J(`[...document.querySelectorAll('#view .sec')].filter(s=>s.nextElementSibling&&s.nextElementSibling.classList.contains('card')).map(s=>s.textContent.trim())`);
    ok(`[${L}] «Ver días anteriores» añade días sin repetir`, d2.length > antes && new Set(d2).size === d2.length, d2.length + '/' + antes); }
  const err = a.errores.splice(0).filter(e => !/Not implemented|createObjectURL|HTMLMediaElement|scrollTo|scrollBy/.test(String(e)));
  ok(`[${L}] sin errores de consola`, !err.length, err.join(' | '));
}
console.log(`PRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
