// 2.0 · Ronda 53 (24 dic 2026): alimentos propios: crear, usar en el diario, borrar (con «Deshacer») sin tocar el diario, libera sitio del tope de 10 en gratis,
// favoritos y código de barras limpios. es/en/pt × navegador, Android e iPhone.
// Uso: node tests/alimentos-propios-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.AP24_HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, AP24_HIJO: '1', AP24_NOMBRE: nombre }, encoding: 'utf8', timeout: 300000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-2000));
    if (r.status !== 0) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · alimentos propios (ronda 53)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.AP24_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 18), seed: 53 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const DE_JSDOM = /Not implemented|createObjectURL|HTMLMedia|scrollTo|scrollBy/;
const tick = async () => { for (let k = 0; k < 6; k++) await new Promise(r => setImmediate(r)); };
const ES = /\b(Borrar alimento|¿Borrar este alimento\?|Tu diario no cambia|borrado)\b/;
for (const L of ['es', 'en', 'pt']) for (const prem of [false, true]) {
  const T = `[${L}${prem ? ' premium' : ' gratis'}]`;
  ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}'; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>${prem}; NUT_DAY=null; NSEG='comida'; NSUB='hoy'; while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); save(true); render()`); a.avanzar(800); a.errores.splice(0);
  ev(`if(!window.__cbw){ window.__cbw=1; const o0=confirmBox; confirmBox=function(o){ window.__ult=o; return o0.apply(this,arguments); }; }`);
  ev('A.tabNav("nutricion")'); a.avanzar(300);
  // 12 alimentos propios (en gratis el tope es 10)
  ev(`(()=>{ const d=nd(); d.alim=[]; d.fav=[]; d.codigos={}; for(let i=0;i<10;i++) d.alim.push({id:'pz'+i,n:'Propio '+i,k:100+i,p:5,c:10,g:2,f:1,a:1,na:5,fl:'',por:[['1 porción',100]]}); d.codigos['7501']='pz3'; d.fav=['pz3','pz4']; d.diario[dayKey()]=[{id:uid(),fid:'pz3',n:'Propio 3',m:'almuerzo',gr:100,k:103,p:5,c:10,g:2,f:1,a:1,na:5,t:Date.now()}]; save(true) })()`);
  if (!prem) { ev('A.alNew()'); a.avanzar(300); ok(`${T} en gratis, con 10 propios no deja crear otro`, !J(`LAYERS.some(l=>l.t==='alimNuevo')`)); ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render()'); a.avanzar(200); }
  ev(`A.dAdd('almuerzo')`); a.avanzar(400); ev(`A.alTab('propios')`); a.avanzar(300);
  const filas = ev(`document.querySelectorAll('[data-a=alPropDel]').length`); ok(`${T} cada alimento propio tiene su botón de borrar (${filas})`, filas === 10, filas);
  ev(`window.__av=(window.__GLASS&&window.__GLASS.avisos)||0; window.__ult=null; A.alPropDel('pz3')`); await tick(); a.avanzar(300);
  const caja = a.texto() + (ev(`((window.__GLASS&&window.__GLASS.avisos)||0)>window.__av`) ? ' ' + ev('window.__ult.title') : ''); ok(`${T} pide confirmación`, /(Borrar este alimento|Delete this food|Apagar este alimento)/.test(caja), caja.slice(0, 120));
  if (L !== 'es') ok(`${T} confirmación sin español`, !ES.test(caja), (ES.exec(caja) || [''])[0]);
  ev(`window.__ult.ok()`); await tick(); a.avanzar(300); ev('while(MODALS.length) MODALS.pop(); renderModals()');
  let st = J(`({a:nd().alim.length, f:nd().fav, c:nd().codigos, d:dayItems(dayKey()).length, k:dayTotals(dayKey()).k})`);
  ok(`${T} tras confirmar queda 9 propios`, st.a === 9, JSON.stringify(st));
  ok(`${T} sale de favoritos y de códigos`, !st.f.includes('pz3') && st.f.includes('pz4') && !st.c['7501'], JSON.stringify(st));
  ok(`${T} el diario no cambia (1 entrada, 103 kcal)`, st.d === 1 && st.k === 103, JSON.stringify(st));
  const t = ev(`[...document.querySelectorAll('.toast')].map(e=>e.textContent).join(' | ')`); ok(`${T} aviso con «Deshacer»`, /(Deshacer|Undo|Desfazer)/.test(t), t);
  if (L !== 'es') ok(`${T} aviso sin español`, !/borrado/.test(t), t);
  // el diario con el alimento ya borrado sigue editable (quitar)
  // (el menú nativo simulado elige al azar: si le tocaba «Quitar», ese aviso nuevo tapaba el de deshacer el alimento; aquí siempre cancela)
  ev(`if(window.__GLASS&&!window.__mfijo){ window.__mfijo=1; Capacitor.Plugins.PFGlass.actions=async o=>{ window.__GLASS.menus++; return {index:o.buttons.length-1}; }; }`);
  ev(`window.__me=(window.__GLASS&&window.__GLASS.menus)||0`); ev(`A.dEdit(dayItems(dayKey())[0].id)`); await tick(); a.avanzar(300); ok(`${T} editar la entrada de un alimento borrado ofrece quitarla`, /(Quitar|Remove|Remover|Tirar)/i.test(a.texto()) || ev(`((window.__GLASS&&window.__GLASS.menus)||0)>window.__me`), a.texto().slice(0, 100)); ev('while(MODALS.length) MODALS.pop(); renderModals()');
  ev(`document.querySelector('.toast button')?.click()`); a.avanzar(300);
  st = J(`({a:nd().alim.length, f:nd().fav, c:nd().codigos, d:dayItems(dayKey()).length})`);
  ok(`${T} deshacer devuelve el alimento, el favorito y el código`, st.a === 10 && st.f.includes('pz3') && st.c['7501'] === 'pz3' && st.d === 1, JSON.stringify(st));
  // borrar uno de verdad libera sitio en gratis
  ev(`A.alPropDel('pz0')`); await tick(); a.avanzar(200); ev(`window.__ult.ok()`); await tick(); a.avanzar(300);
  if (!prem && J(`nd().alim.length`) === 9) { ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render()'); ev('A.alNew()'); a.avanzar(300); ok(`${T} tras borrar uno ya se puede crear otro`, J(`LAYERS.some(l=>l.t==='alimNuevo')`)); }
  const t2 = a.texto(); ok(`${T} sin NaN`, !RAROS.test(t2), (RAROS.exec(t2) || [''])[0]);
  const errs = a.errores.splice(0).filter(e => !DE_JSDOM.test(e)); ok(`${T} sin errores de consola`, !errs.length, errs.slice(0, 3).join(' | '));
}
console.log(`PRUEBAS ${n} MAL ${mal}`);
await a.cerrar();
process.exit(mal ? 1 : 0);
