// 2.0 · Tono de la app (auditoría pedida por Eddy el 23 dic: «la app es seria, no es un juego»).
// Recorre pestañas, apartados, pantallas y ventanas en es/en/pt, con Premium y gratis, en Android, iPhone y navegador, y comprueba que:
//   1. no hay emojis (el candado 🔒 de Premium es el único que se queda) ni confeti;
//   2. no aparece ninguna palabra de juego (jugar, partida de juego, trampas, legendario, «has perdido», misión cumplida…);
//   3. los avisos programados tampoco los llevan;
//   4. nunca se propone ayunar a quien la app ya le dice que no ayune (menores, embarazo, TCA, peso bajo).
// Uso: node tests/tono-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.TONO_HIJO) {
  let mal = 0;
  for (const [n, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, TONO_HIJO: '1', TONO_NOMBRE: n }, encoding: 'utf8', timeout: 900000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-2500)); if (r.status !== 0) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · tono de la app'); process.exit(mal ? 1 : 0);
}
const { abrirApp } = await import('./sim/app.mjs');
const NOMBRE = process.env.TONO_NOMBRE; let n = 0, mal = 0; const vistos = new Set();
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 260) : ''}`); } };
const EMO = /[\u{1F300}-\u{1F511}\u{1F513}-\u{1FAFF}\u2B50\u2705\u274C\u26A1\u231A\u231B\u23E9-\u23FA]/u;
const JUEGO = /\b(jug(ar|ando|ador|adores|ada|ón)|videojueg\w*|trampas?|legendari[oa]s?|has perdido|épic[oa]s?|confeti|cheat\w*|legendary|you lost|epic|gam(e|er|ing)|play(er|ing)?|confetti|jog(ar|ador|adores|ando)|trapaças?|lendári[oa]s?|épic[oa]s?|confete)\b/i;
// títulos de obras y ejercicios que llevan esas palabras como nombre propio, y el botón de reproducir
const VALE = /Google Play|Play Store|Play Integrity|Play Console|App Store/g;
const rev = (donde, t) => { t = String(t || '').replace(VALE, ''); if (vistos.has(t)) return; vistos.add(t); n++;
  if (EMO.test(t)) { mal++; console.log(`MAL [${NOMBRE}] emoji en ${donde}: ${t.slice(0, 140)}`); }
  if (JUEGO.test(t)) { mal++; console.log(`MAL [${NOMBRE}] palabra de juego en ${donde}: «${JUEGO.exec(t)[0]}» · ${t.slice(0, 140)}`); } };
console.log(`\n== ${NOMBRE} ==`);
const a = await abrirApp({ t0: Date.UTC(2026, 11, 23, 18), seed: 24 }); const ev = c => a.ev(c);
const semilla = `S.settings.onboarded=true; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true}); S.profile=Object.assign(S.profile||{},{name:'Eva',age:30,height:178,weight:80,sex:'h',injuries:[]});
  S.sessions=[]; for (let i=0;i<60;i++){ const t=Date.now()-i*864e5*1.2-36e5; const s={id:'s'+i,routineId:'x',routineName:'Pierna',start:t-36e5,end:t,intensity:9,items:[{exId:['sentadilla','press_banca','dominadas'][i%3],sets:[1,2,3].map(()=>({t:'n',kg:100-i,reps:8,done:true}))}],prs:i<4?[{exId:'sentadilla',type:'peso',val:100}]:[],vol:2400}; S.sessions.push(s); }
  S.sessions.sort((p,q)=>p.start-q.start); const n=nut(), N=nd(); n.water=n.water||{}; n.waterLog=n.waterLog||{}; n.fast.history=[];
  for (let i=0;i<40;i++){ const t=Date.now()-i*864e5,k=dayKey(t); N.diario[k]=[1,2].map(j=>({id:'c'+i+j,fid:'x',n:'Arroz',m:'almuerzo',gr:800,k:1100,p:60,c:150,g:30,t})); n.water[k]=3600; n.waterLog[k]=[{t,ml:3600}]; n.fast.history.push({start:t-16*36e5,end:t,goalH:16,ok:true,s:{e:2}}); }
  S.masc=S.masc||{}; S.masc.pio={n:80,ok:Date.now()}; mpS().unl=true; mpS().vista=true; MP_MEMO=null; save(true);`;
ev(semilla); a.avanzar(2000);
const txt = () => { for (const r of ['#view', '#layers', '#modals']) { const el = a.w.document.querySelector(r); if (!el) continue; const it = a.w.document.createTreeWalker(el, 4); let x; while ((x = it.nextNode())) { if (/SCRIPT|STYLE/.test(x.parentNode.nodeName)) continue; const t = x.nodeValue.replace(/\s+/g, ' ').trim(); if (t.length > 1) yield_(t); } } a.w.document.querySelectorAll('.toast').forEach(t => yield_(t.textContent)); };
let DONDE = ''; const yield_ = t => rev(DONDE, t);
const limpia = () => { try { ev('MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers();'); } catch (e) { } };
const pasa = (d, c) => { limpia(); DONDE = d; try { ev(c); a.avanzar(200); txt(); } catch (e) { if (!/pantalla /.test(d) || /is not defined/.test(e.message)) ok(d, false, e.message); } };   // una pantalla sin su dato puede fallar; un nombre que ya no existe, nunca
const P = { exercise: { id: 'sentadilla' }, session: { id: 's0', sid: 's0' }, summary: { id: 's0', sid: 's0', ach: ['first', 's50', 'early'] }, fuerzaEj: { id: 'sentadilla' }, periodo: { t: 'mes' } };
// el historial de cambios y el contenido del día citan versiones viejas y títulos de obras: van aparte
const FUERA = new Set(['changelog', 'mpCont', 'animRev', 'hcDiag']);
const scr = JSON.parse(ev('JSON.stringify(Object.keys(SCREENS))'));
for (const lang of ['es', 'en', 'pt']) for (const prem of [true, false]) {
  ev(`window.isPremium=()=>${prem}; A.setLang('${lang}'); MP_MEMO=null; render();`); a.avanzar(300); ok(`idioma ${lang}`, ev('LANG()') === lang, ev('LANG()')); const D = `${lang}${prem ? '' : ' gratis'} · `;
  for (const t of ['mipandaria', 'rutinas', 'agua', 'ayuno', 'ajustes']) pasa(D + t, `TAB='${t}'; render()`);
  for (const s of ['hoy', 'recetas', 'despensa']) pasa(D + 'nutrición ' + s, `TAB='nutricion'; NSUB='${s}'; render()`);
  for (const h of ['resumen', 'dias', 'informes', 'progreso', 'records', 'metas', 'cuerpo', 'logros', 'retos']) pasa(D + 'historial ' + h, `TAB='historial'; HSEG='${h}'; render()`);
  for (const s of scr) if (!FUERA.has(s)) pasa(D + 'pantalla ' + s, `openLayer('${s}',${JSON.stringify(P[s] || {})})`);
  for (const x of ['mascotas', 'mpMenu', 'mpPausa', 'mpPausaIni', 'mpPausaFin', 'mpLiga', 'mpComo', 'retoNuevo', 'finishWorkout', 'animoSesion', 'appGuia']) pasa(D + x, `A['${x}']&&A['${x}']()`);
  pasa(D + 'bienvenida', 'mpBienvenida()');
  for (const c of [`toast('Logro: '+ACHIEVEMENTS[4].n)`, `S.retos={logros:{},amigos:[]}; retosPremios()`, `S.hitos={}; S.repes={sem:[],mes:[],agua:[]}; hitosRevisar()`]) { DONDE = D + 'aviso'; try { ev(c); a.avanzar(1500); txt(); a.avanzar(4000); } catch (e) { ok(D + c.slice(0, 40), false, e.message); } }
}
limpia();
// avisos, widgets y reloj: se miran en el código (los textos salen en momentos que aquí no llegan)
{ const { readFileSync, readdirSync } = await import('node:fs'); const R = new URL('..', import.meta.url).pathname;
  const F = ['www/native.js', 'www/premium.js', 'www/glass.js', 'scripts/android-extra.mjs', ...readdirSync(R + 'watch/PandarIAWatch').filter(x => x.endsWith('.swift')).map(x => 'watch/PandarIAWatch/' + x), ...readdirSync(R + 'ios-widgets/Extension').filter(x => x.endsWith('.swift')).map(x => 'ios-widgets/Extension/' + x)];
  for (const f of F) readFileSync(R + f, 'utf8').split('\n').forEach((l, i) => { if (/✅.*❌|sale con ❌/.test(l)) return;   // la pantalla de diagnóstico
    n++; const m = EMO.exec(l); if (m) { mal++; console.log(`MAL [${NOMBRE}] emoji en ${f}:${i + 1}: ${l.slice(Math.max(0, m.index - 60), m.index + 30)}`); } }); }
// el código no vuelve a tener confeti
ok('sin confeti en el código', !ev(`typeof confetti==='function'||typeof burstAt==='function'`));
// ayuno: no se propone a quien no debe ayunar
ev(`window.isPremium=()=>true; A.setLang('es');`); a.avanzar(300);
const prof = async (nombre, perfil, extra, esperado) => { ev(`S.profile=Object.assign({},{name:'Eva',age:30,height:178,weight:80,sex:'m',injuries:[]},${JSON.stringify(perfil)}); S.measures=[{id:'m',date:Date.now()-864e5,peso:${perfil.weight || 80}}]; S.nutri.salud=${JSON.stringify(extra || {})}; MP_MEMO=null; limpiaMem=0; TAB='mipandaria'; render();`.replace('limpiaMem=0; ', '')); a.avanzar(200);
  const mis = /Tu ayuno/.test(ev(`document.querySelector('#view').textContent`)), reto = ev(`retosMes().some(r=>r.id==='ayunos')`), veto = !!ev('!!(ayunoVetado()||riesgoPeso())');
  ok(`${nombre}: el veto del ayuno es ${!esperado}`, veto === !esperado); ok(`${nombre}: Mi PandarIA ${esperado ? 'propone' : 'no propone'} el ayuno`, mis === esperado); ok(`${nombre}: reto del mes de ayunos ${esperado ? 'sí' : 'no'}`, reto === esperado); };
await prof('adulto sano', {}, {}, true); await prof('16 años', { age: 16 }, {}, false); await prof('embarazo', { embarazo: true }, { embarazo: true }, false); await prof('peso bajo', { weight: 50 }, {}, false); await prof('TCA', { salud: { tca: true } }, {}, false);
console.log(`PRUEBAS ${n} MAL ${mal}`); console.log(mal ? `✗ ${mal} fallos` : `✓ ${n} comprobaciones`); process.exit(mal ? 1 : 0);
