// 1.15.1: prueba traída de la rama 2.0 (tests/mipandaria-datos-23.mjs) para comprobar el mismo arreglo en la 1.15.1; A.tabNav es de la 2.0 y aquí se usa A.tab o A.irAgua
// 2.0 · Ronda 27 (22 dic 2026): Mi PandarIA y plan semanal con datos desordenados. Una copia dañada, editada a mano o unida de dos teléfonos
// (mp o plan que no son objetos, plan sin lista de días, historial de plan con huecos, pausa sin fechas, rutina con número en vez de texto) pasa por `sanearDatos`
// como al cargar o importar; después se abren Mi PandarIA, Rutinas, Historial, Nutrición y Agua en es/en/pt sin errores ni «undefined».
// Uso: node tests/mipandaria-datos-23.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.MD23_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, MD23_HIJO: '1', MD23_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Mi PandarIA con datos desordenados 2.0');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
let n = 0, mal = 0;
const NOMBRE = process.env.MD23_NOMBRE;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 41 });
const ev = c => a.ev(c);
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const base = () => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='es'; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true}); S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; MP_MEMO=null; save(true); render();`);
base(); a.avanzar(2000); a.errores.splice(0); limpiar();
const casos = {
  'mp texto': "d.mp='x'",
  'mp lista': "d.mp=[1,2]",
  'mp.vis lista': "d.mp={unl:'2026-12-01',vis:[1,2]}",
  'mp.vis texto': "d.mp={unl:'2026-12-01',vis:'x'}",
  'mp.plan roto': "d.mp={unl:'2026-12-01',vis:{},plan:[null,{desde:'2026-12-01',days:null}]}",
  'mp.plan texto': "d.mp={unl:'2026-12-01',vis:{},plan:'x'}",
  'mp.pausa rara': "d.mp={unl:'2026-12-01',vis:{},pausa:{a:5,b:null}}",
  'mp.pausa texto': "d.mp={unl:'2026-12-01',vis:{},pausa:'x'}",
  'mp.maxTot texto': "d.mp={unl:'2026-12-01',vis:{},maxTot:'abc'}",
  'mp.ck lista': "d.mp={unl:'2026-12-01',vis:{},ck:[1]}",
  'diaLog lista': "d.mp={unl:'2026-12-01',vis:{}}; d.diaLog=[1]",
  'diaLog texto': "d.mp={unl:'2026-12-01',vis:{}}; d.diaLog='x'",
  'plan.days texto': "d.mp={unl:'2026-12-01',vis:{}}; d.plan={days:'lun'}",
  'plan.days nulo': "d.mp={unl:'2026-12-01',vis:{}}; d.plan={days:null}",
  'sesion sin hora': "d.mp={unl:'2026-12-01',vis:{}}; d.sessions=[{id:'a'},{id:'b',start:'x',end:'y'},{id:'c',start:1,end:2,mp:{ok:1}}]",
  'sesion mp rara': "d.mp={unl:'2026-12-01',vis:{}}; d.sessions=[{id:'a',start:Date.now()-86400000,end:Date.now()-86000000,mp:'x'},{id:'b',start:Date.now()-86400000,end:Date.now()-80000000,mp:{ok:1}},{id:'c',start:Date.now()-86400000,end:Date.now()-80000000,routineId:7}]",
};
for (const lang of ['es','en','pt']) for (const [k, js] of Object.entries(casos)) {
  base(); const e0 = a.errores.length;
  try { ev(`(()=>{ const d=DEF(); ${js}; const s=sanearDatos(d); Object.assign(S,s); S.settings.lang='${lang}'; S.settings.onboarded=true; S.settings.cloudAsked=true; MP_MEMO=null; save(true); render(); })()`); } catch(e){ ok('preparar '+k, false, e); }
  for (const v of ['mipandaria','rutinas','historial','nutricion','agua']) {
    try { limpiar(); ev(`(A.tabNav||(v=>v==="agua"?A.irAgua():v==="ayuno"&&A.irAyuno?A.irAyuno():A.tab(v)))("${v}")`); a.avanzar(300); } catch(e){ ok(`${lang}: ${k} · ${v}`, false, e); continue; }
    const t = a.texto(); ok(`${lang}: ${k} · ${v} sin NaN ni undefined`, !RAROS.test(t), (RAROS.exec(t)||[''])[0]);
  }
  const er = a.errores.slice(e0).filter(e => !/Not implemented|createObjectURL|HTMLMedia|scrollTo|scrollBy/.test(e)); ok(`${lang}: ${k} sin errores en la consola`, !er.length, er.slice(0,2).join(' | '));
}
console.log(`PRUEBAS ${n} MAL ${mal}`); await a.cerrar(); process.exit(mal ? 1 : 0);
