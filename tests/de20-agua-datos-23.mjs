// 1.15.1: prueba traída de la rama 2.0 (tests/agua-datos-23.mjs) para comprobar el mismo arreglo en la 1.15.1; A.tabNav es de la 2.0 y aquí se usa A.tab o A.irAgua
// 2.0 · Ronda 30 (22 dic 2026): Agua y mascotas con datos desordenados (copia dañada, editada a mano o unida de dos teléfonos).
// Los datos pasan por `sanearDatos` como al cargar o importar; después se abren Agua, la ventanita de mascotas, Nutrición › Hoy, Historial y Mi PandarIA en es/en/pt, gratis y Premium.
// Uso: node tests/agua-datos-23.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.AD23_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, AD23_HIJO: '1', AD23_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Agua y mascotas con datos desordenados 2.0');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
let n = 0, mal = 0;
const NOMBRE = process.env.AD23_NOMBRE;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 45 });
const ev = c => a.ev(c);
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const base = prem => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='es'; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true}); S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>${prem}; NUT_DAY=null; NSEG='agua'; NSUB='hoy'; save(true); render();`);
base(true); a.avanzar(2000); a.errores.splice(0); limpiar();
const H = 'dayKey()';
const casos = {
  'masc.sel número': "d.masc={sel:5}",
  'masc.sel inexistente': "d.masc={sel:'zzz'}",
  'masc.sel objeto': "d.masc={sel:{a:1}}",
  'masc.desde texto': "d.masc={desde:'x',sel:'bao-sediento'}",
  'masc.got nulos': "d.masc={got:{a:null,b:'x',c:1}}",
  'masc.pio roto': "d.masc={pio:{n:'abc',base:null,ok:'x'}}",
  'masc.pio negativo': "d.masc={pio:{n:-5,base:-1}}",
  'masc.pio ok texto': "d.masc={pio:{n:70,ok:'ayer'}}",
  'masc.imp texto': "d.masc={imp:'x',pio:{n:3}}",
  'water texto': "d.nutri={water:{[dayKey()]:'abc','x':5,'2026-12-01':null}}",
  'waterLog roto': "d.nutri={water:{[dayKey()]:500},waterLog:{[dayKey()]:[null,{t:'x',ml:'a'},{t:Date.now()-3600000,ml:250},5,'a',[]]}}",
  'waterLog no lista': "d.nutri={water:{[dayKey()]:500},waterLog:{[dayKey()]:{a:1},'2026-12-01':'x',zz:[{t:1,ml:2}]}}",
  'waterLog sin agua': "d.nutri={waterLog:{[dayKey()]:[{t:Date.now()-60000,ml:400,n:5},{t:Date.now()-30000,ml:100,n:{a:1}}]}}",
  'waterLog texto': "d.nutri={water:{},waterLog:'x'}",
  'waterLog lista': "d.nutri={water:{},waterLog:[1,2]}",
  'water texto suelto': "d.nutri={water:'x',waterLog:{}}",
  'water número': "d.nutri={water:7}",
  'waterGoalDia raro': "d.nutri={water:{'2026-12-01':900},waterGoalDia:{'2026-12-01':'x','2026-12-02':-3,'2026-12-03':1e9}}",
  'waterExtra lista': "d.nutri={waterExtra:[1,2]}",
  'vasos mezcla': "d.nutri={vasos:[null,{n:5,ml:'250'},{n:'x',ml:99999},'a',{n:'Tazón',ml:350}]}",
  'vasos texto': "d.nutri={vasos:'x'}",
  'agua enorme': "d.nutri={water:{[dayKey()]:1e12},waterLog:{[dayKey()]:[{t:Date.now()-1000,ml:1e12}]}}",
  'agua en el futuro': "d.nutri={water:{'2031-01-01':500},waterLog:{'2031-01-01':[{t:Date.now()+9e10,ml:500}]}}",
};
for (const prem of [true, false]) for (const lang of ['es', 'en', 'pt']) for (const [k, js] of Object.entries(casos)) {
  base(prem); const e0 = a.errores.length;
  try { ev(`(()=>{ const d=DEF(); ${js}; const s=sanearDatos(d); Object.assign(S,s); S.settings.lang='${lang}'; S.settings.onboarded=true; S.settings.cloudAsked=true; window.isPremium=()=>${prem}; NUT_DAY=null; NSEG='agua'; NSUB='hoy'; save(true); render(); })()`); } catch (e) { ok('preparar ' + k, false, e); }
  for (const v of ['agua', 'nutricion', 'historial', 'mipandaria', 'ajustes']) {   // 1.15.1: sin «mascotas» (son de la 2.0)
    try { limpiar(); if (v === 'mascotas') { ev('(A.tabNav||(v=>v==="agua"?A.irAgua():v==="ayuno"&&A.irAyuno?A.irAyuno():A.tab(v)))("agua")'); a.avanzar(300); ev('A.mascotas()'); } else ev(`(A.tabNav||(v=>v==="agua"?A.irAgua():v==="ayuno"&&A.irAyuno?A.irAyuno():A.tab(v)))("${v}")`); a.avanzar(300); } catch (e) { ok(`${prem ? 'P' : 'G'} ${lang}: ${k} · ${v}`, false, e); continue; }
    const t = a.texto(); ok(`${prem ? 'P' : 'G'} ${lang}: ${k} · ${v} sin NaN ni undefined`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
  }
  try { limpiar(); ev('(A.tabNav||(v=>v==="agua"?A.irAgua():v==="ayuno"&&A.irAyuno?A.irAyuno():A.tab(v)))("agua")'); ev('A.water(250)'); ev('A.water(-1)'); a.avanzar(300); } catch (e) { ok(`${k}: sumar y deshacer`, false, e); }
  const T = ev('waterToday()'); ok(`${prem ? 'P' : 'G'} ${lang}: ${k} · agua de hoy es un número sano`, Number.isFinite(T) && T >= 0, T);
  const er = a.errores.slice(e0).filter(e => !/Not implemented|createObjectURL|HTMLMedia|scrollTo|scrollBy/.test(e)); ok(`${prem ? 'P' : 'G'} ${lang}: ${k} sin errores en la consola`, !er.length, er.slice(0, 2).join(' | '));
}
console.log(`PRUEBAS ${n} MAL ${mal}`); await a.cerrar(); process.exit(mal ? 1 : 0);
