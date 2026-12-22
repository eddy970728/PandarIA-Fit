// 1.15.1: prueba traída de la rama 2.0 (tests/entreno-curso-23.mjs) para comprobar el mismo arreglo en la 1.15.1; A.tabNav es de la 2.0 y aquí se usa A.tab o A.irAgua
// 2.0 · Ronda 28 (22 dic 2026): entreno EN CURSO con datos desordenados (sin ejercicios, series nulas, hora de inicio de texto, descanso raro) tras importar o bajar de la nube;
// pasa por `sanearDatos`, se abre el entreno y las pestañas en es/en/pt sin errores ni «undefined».
// Uso: node tests/entreno-curso-23.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.ED23_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, ED23_HIJO: '1', ED23_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Entreno en curso con datos desordenados 2.0');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
let n = 0, mal = 0;
const NOMBRE = process.env.ED23_NOMBRE;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 41 });
const ev = c => a.ev(c);
const DE_JSDOM = /Not implemented|createObjectURL|HTMLMedia|scrollTo|scrollBy/;
const base = () => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='es'; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true}); S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; save(true); render();`);
base(); a.avanzar(2000); a.errores.splice(0);
const it = "{uid:'a',exId:'press_banca',rest:90,sets:[{t:'n',kg:1,reps:1}]}";
const casos = {
  'items nulos': "{routineId:'x',name:'R',start:Date.now()-60000,items:[null,5]}",
  'items texto': "{routineId:'x',name:'R',start:Date.now()-60000,items:'x'}",
  'sin items': "{routineId:'x',name:'R',start:Date.now()-60000}",
  'series nulas': "{routineId:'x',name:'R',start:Date.now()-60000,items:[{uid:'a',exId:'press_banca',rest:90,sets:[null,{t:'n',kg:'60',reps:'8'}]}]}",
  'sin series': "{routineId:'x',name:'R',start:Date.now()-60000,items:[{uid:'a',exId:'press_banca',rest:90}]}",
  'inicio texto': `{routineId:'x',name:'R',start:'abc',items:[${it}]}`,
  'sin nombre': `{routineId:'x',start:Date.now()-60000,items:[${it}]}`,
  'descanso raro': `{routineId:'x',name:'R',start:Date.now()-60000,rest:{end:'x'},items:[${it}]}`,
  'descanso texto': `{routineId:'x',name:'R',start:Date.now()-60000,rest:'x',items:[${it}]}`,
  'activo lista': "[1,2]",
  'activo texto': "'x'",
};
for (const lang of ['es', 'en', 'pt']) for (const [k, js] of Object.entries(casos)) {
  base(); const e0 = a.errores.length;
  try { ev(`(()=>{ const d=DEF(); d.active=${js}; const s=sanearDatos(d); S.active=s.active; S.settings.lang='${lang}'; save(true); render(); })()`); } catch (e) { ok('preparar ' + k, false, e); }
  for (const v of ['mipandaria', 'rutinas', 'historial']) {
    try { ev('while(LAYERS.length) LAYERS.pop(); renderLayers()'); ev(`(A.tabNav||(v=>v==="agua"?A.irAgua():v==="ayuno"&&A.irAyuno?A.irAyuno():A.tab(v)))("${v}")`); a.avanzar(300); } catch (e) { ok(`${lang}: ${k} · ${v}`, false, e); continue; }
    const t = a.texto(); ok(`${lang}: ${k} · ${v} sin NaN ni undefined`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
  }
  if (ev('!!S.active')) { try { ev('openLayer("workout")'); a.avanzar(300); } catch (e) { ok(`${lang}: ${k} · abrir el entreno`, false, e); } const t = a.texto(); ok(`${lang}: ${k} · entreno abierto sin NaN`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]); }
  const er = a.errores.slice(e0).filter(e => !DE_JSDOM.test(e)); ok(`${lang}: ${k} sin errores en la consola`, !er.length, er.slice(0, 2).join(' | '));
  ev('S.active=null; while(LAYERS.length) LAYERS.pop(); save(true)');
}
console.log(`PRUEBAS ${n} MAL ${mal}`); await a.cerrar(); process.exit(mal ? 1 : 0);
