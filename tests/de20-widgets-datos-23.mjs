// 1.15.1: prueba traída de la rama 2.0 (tests/widgets-datos-23.mjs) para comprobar el mismo arreglo en la 1.15.1; A.tabNav es de la 2.0 y aquí se usa A.tab o A.irAgua
// 2.0 · Ronda 26 (22 dic 2026): widgets, avisos y reloj con datos desordenados (tras sanearDatos, como al cargar o importar), es/en/pt, iPhone con reloj y Android.
// Uso: node tests/widgets-datos-23.mjs   (o con PLAT=ios|android NATIVO=1 RELOJ=1 para una sola plataforma)
if (!process.env.PLAT) {
  const { execFileSync } = await import('node:child_process'); let mal = 0;
  for (const [plat, extra] of [['ios', { RELOJ: '1', GLASS: '1' }], ['android', {}]]) {
    let out = ''; try { out = execFileSync(process.execPath, [new URL(import.meta.url).pathname], { encoding: 'utf8', timeout: 280000, env: { ...process.env, PLAT: plat, NATIVO: '1', ...extra } }); } catch (e) { out = String(e.stdout || e.message); }
    const m = out.match(/PRUEBAS (\d+) MAL (\d+)/); if (!m || m[2] !== '0') { mal++; console.log(`[${plat}] ` + out.split('\n').filter(l => /^MAL/.test(l)).slice(0, 6).join('\n')); }
  }
  console.log(mal ? `✗ ${mal} plataforma(s) con fallos` : '✓ Todo correcto · widgets y reloj con datos desordenados'); process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 61 });
const ev = c => a.ev(c);
const flat = (o, p = '', out = []) => { if (o && typeof o === 'object') for (const k in o) flat(o[k], p + '.' + k, out); else out.push([p, o]); return out; };
const ROTOS = {
  aguaTexto: `nut().water[dayKey()]='abc'; nut().waterLog[dayKey()]=[null,{t:'x',ml:'y'},5]`,
  aguaNoLista: `nut().waterLog[dayKey()]={a:1}; nut().water=null`,
  diarioNulo: `nd().diario[dayKey()]=[null,{id:1},{n:null,k:'a',gr:'b'}]`,
  diarioNoLista: `nd().diario[dayKey()]='hola'`,
  ayunoSinHora: `nut().fast.active={goalH:'x'}`,
  ayunoTexto: `nut().fast.active={start:'ayer',goalH:null}; nut().fast.plan=7`,
  ayunoFuturo: `nut().fast.active={start:Date.now()+9e9,goalH:16}`,
  sesionesNulas: `S.sessions=[null,{},{start:'a',end:null,items:null}]`,
  sesionesNoLista: `S.sessions=null`,
  rutinasRotas: `S.routines=[null,{id:'r',days:null,items:[null]}]`,
  perfilVacio: `S.profile=null`,
  ajustesNulos: `S.settings=Object.assign({},S.settings,{lang:null,checkin:'si'})`,
};
for (const lang of ['es', 'en', 'pt']) for (const [nombre, rot] of Object.entries(ROTOS)) {
  a.errores.splice(0);
  try { ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='${lang}'; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; try{ nut().fast.screened=true; }catch(e){}`); } catch (e) {}
  let err = null, d = null;
  try { ev(`(()=>{ const n0=nut(); n0.water=n0.water||{}; n0.waterLog=n0.waterLog||{}; nd().diario=nd().diario||{}; ${rot}; const s=sanearDatos(Object.assign(DEF(),S)); S=Object.assign(S,s); save(true); NUT_DAY=null; })()`); } catch (e) { err = 'preparar ' + e.message; }
  try { d = JSON.parse(ev(`JSON.stringify(pfWidgetData())`)); } catch (e) { err = 'widgetData: ' + e.message; }
  ok(`[${lang}] ${nombre}: pfWidgetData no falla`, !err, err);
  if (d) { const f = flat(d); ok(`[${lang}] ${nombre}: sin NaN/undefined/null`, !f.some(([p, v]) => typeof v === 'string' && RAROS.test(v)) && !f.some(([p, v]) => typeof v === 'number' && !isFinite(v)), JSON.stringify(f.filter(([p, v]) => (typeof v === 'string' && RAROS.test(v)) || (typeof v === 'number' && !isFinite(v))).slice(0, 4))); }
  for (const fn of ['pfWatchData', 'pfLiveData']) {
    let r; try { r = ev(`typeof ${fn}==='function'?JSON.stringify(${fn}()):'-'`); ok(`[${lang}] ${nombre}: ${fn} sin NaN`, !/NaN|undefined|Infinity/.test(String(r)), String(r).slice(0, 200)); } catch (e) { ok(`[${lang}] ${nombre}: ${fn} no falla`, false, e.message); }
  }
  try { ev(`render()`); } catch (e) { ok(`[${lang}] ${nombre}: render`, false, e.message); }
  ok(`[${lang}] ${nombre}: sin errores en consola`, !a.errores.length, JSON.stringify(a.errores.slice(0, 2)));
}
console.log(`PRUEBAS ${n} MAL ${mal}`);
