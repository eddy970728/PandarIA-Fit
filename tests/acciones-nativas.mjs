// 13 dic 2026 (Eddy: «verifica todas las acciones que hacen todos los tipos de widgets y actividades en vivo», con cariño
// especial al Apple Watch y a Android). Cada forma de entrar a la app desde fuera, en cada estado de la app:
//   · enlaces de widgets, actividad en vivo, Siri, notificaciones y controles (pandariafit://…), con la app abierta y al arrancar
//   · botones de la actividad en vivo / notificación del entreno (setdone, plus30, skip, intervalos) y «widgetAction»
//   · toques guardados por los widgets (agua, deshacer, ayuno, check-in) con los nombres de iPhone (fastStart) y de Android (fstart)
//   · Android: botones de las notificaciones (agua, ayuno, empezar rutina, abrir sección)
//   · Apple Watch: todas las órdenes del reloj, con datos buenos, datos viejos o que ya no existen y llegando tarde
// Comprueba que no haya errores, que el entreno en marcha no cambie ni se duplique su pantalla, que no salga «¿Cómo llegas hoy?»
// ni «Ya tienes un entreno en curso» donde no toca y lo que cada acción debe hacer (sumar agua, empezar o no el ayuno…).
// Uso: node tests/acciones-nativas.mjs   (lanza iPhone con reloj y Android)
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.AN_HIJO) {
  let mal = 0;
  for (const [plat, reloj] of [['ios', '1'], ['android', '0']]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, AN_HIJO: '1', PLAT: plat, NATIVO: '1', RELOJ: reloj }, encoding: 'utf8', timeout: 900000 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    if (r.status !== 0) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · todas las acciones nativas');
  process.exit(mal ? 1 : 0);
}

const { abrirApp, IOS } = await import('./sim/app.mjs');
const PLAT = IOS ? 'iPhone + Apple Watch' : 'Android';
const a = await abrirApp({ t0: Date.UTC(2027, 4, 12, 13), seed: 7 });
const ev = c => a.ev(c);
ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='es'; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true});
  S.profile={name:'N',age:31,height:175,weight:78,sex:'h',fitness:'activo',injuries:[]}; save(true); render();`);
for (const t of ['gym|3', 'gym|1']) { a.tocar('openTpl', t); a.tocar('tplAdd'); ev('MODALS.length=0; LAYERS.length=0; renderModals(); renderLayers();'); }
ev(`(()=>{ const n=nut(); n.fast=n.fast||{}; n.fast.screened=true; n.fast.plan='16:8'; n.fast.history=n.fast.history||[]; n.water=n.water||{};
  for(let k=0;k<4;k++){ const r=S.routines[k%S.routines.length], end=Date.now()-(10-k*2)*DAY;
    const s={id:'s'+k,routineId:r.id,routineName:r.name,start:end-3600e3,end,intensity:7,checkin:null,items:r.items.map(it=>({exId:it.exId,uid:it.uid,sets:it.sets.filter(x=>x.t!=='c').map(x=>({t:'n',kg:30,reps:10,done:true}))}))};
    s.vol=sessionVolume(s); s.prs=[]; S.sessions.push(s); }
  window.isPremium=()=>true; save(true); A.tab('rutinas'); })()`);
a.avanzar(3000); a.errores.splice(0);
ev(`window.__snapN={S:JSON.stringify(S), ls:JSON.stringify(Object.assign({},localStorage))}`);
const T0 = a.timers();

const RID = ev(`S.routines[0].id`);
// (pasos separados por «§»: entre uno y otro pasa 1 s, como en el teléfono)
const empezar = `A.startWorkout('${RID}');§[...document.querySelectorAll('#modals .btn.pri[data-a="cbm"]')].slice(-1).forEach(b=>b.click());§`;
const ESTADOS = {
  'libre': ``,
  'libre gratis': `window.isPremium=()=>false;`,
  'sin rutinas': `S.routines=[]; save(true); render();`,
  'entreno en serie': empezar,
  'entreno en descanso': empezar + ` (()=>{ const it=S.active.items.find(i=>i.sets.some(s=>s.t!=='c')); const i=it.sets.findIndex(s=>s.t!=='c'); A.wkCheck(it.uid+'|'+i); })()`,
  'entreno, descanso viejo': empezar + ` (()=>{ const it=S.active.items.find(i=>i.sets.some(s=>s.t!=='c')); const i=it.sets.findIndex(s=>s.t!=='c'); A.wkCheck(it.uid+'|'+i); if (S.active.rest){ S.active.rest.end=Date.now()-20*60000; } })()`,
  'entreno todo hecho': empezar + ` S.active.items.forEach(it=>it.sets.forEach(s=>{s.done=true;})); S.active.rest=null; save(true); refreshTop();`,
  'entreno gratis': `window.isPremium=()=>false; ` + empezar,
  'entreno saltando el 1.º': empezar + ` (()=>{ const its=S.active.items.filter(i=>i.sets.some(s=>s.t!=='c')&&getEx(i.exId).mode!=='t'); const it=its[1]; const i=it.sets.findIndex(s=>s.t!=='c'); A.wkCheck(it.uid+'|'+i); window.__salto=it.uid; })()§S.active.rest=null; save(true);`,
  'intervalos': `A.openIntervals(); A.intStart();`,
  'ayuno activo': `nut().fast.active={start:Date.now()-5*3600e3,goalH:16}; save(true); render();`,
  'ayuno sin cribado': `nut().fast.screened=false; save(true); render();`,
  'ayuno bloqueado': `nut().fast.blocked=true; save(true); render();`,
  'ayuno terminado hace 1 h': `nut().fast.history.push({start:Date.now()-17*3600e3,end:Date.now()-3600e3,goalH:16,ok:true}); save(true); render();`,
};

const URLS = ['pandariafit://entreno', 'pandariafit://entreno/vivo', `pandariafit://entreno?rid=${RID}`, 'pandariafit://entreno?rid=NOEXISTE',
  'pandariafit://rutinas', 'pandariafit://historial', 'pandariafit://mipandaria', 'pandariafit://comida', 'pandariafit://agua', 'pandariafit://agua/vaso',
  'pandariafit://agua/250', 'pandariafit://ayuno', 'pandariafit://ayuno/empezar', 'pandariafit://ayuno/terminar', 'pandariafit://premium',
  'pandariafit://premium?c=PRUEBA123', 'pandariafit://rutina?c=basura%%', 'pandariafit://', 'pandariafit://cosa/rara?x=1', 'https://ejemplo.com/entreno'];
const ENTRADAS = [];
for (const u of URLS) { ENTRADAS.push({ n: `enlace ${u}`, url: u, f: () => a.aviso('appUrlOpen', { url: u }) });
  ENTRADAS.push({ n: `al arrancar ${u}`, url: u, f: () => { ev(`window.pfOpenUrl(${JSON.stringify(u)}, true)`); a.avanzar(1500); } }); }
for (const x of ['setdone', 'plus30', 'skip', 'ipause', 'iresume', 'iskip', 'idone', 'widgetAction', 'widgetWater', 'nada'])
  ENTRADAS.push({ n: `botón nativo ${x}`, nat: x, f: () => a.aviso('nativeAction', { action: x }) });
// (también con la app en segundo plano: el botón llega, y luego se vuelve)
for (const x of ['setdone', 'skip', 'plus30'])
  ENTRADAS.push({ n: `botón nativo ${x} en segundo plano`, nat: x, f: () => { a.aviso('pause'); a.avanzar(20000); a.aviso('nativeAction', { action: x }); a.avanzar(5000); a.aviso('resume'); } });
const W = (n, acts) => ENTRADAS.push({ n: `widget ${n}`, w: acts, f: () => { ev(`window.pfWidgetApply(${JSON.stringify(acts)})`); a.avanzar(800); } });
W('agua 250', [{ type: 'water', ml: 250 }]); W('agua con nombre', [{ type: 'water', ml: 330, n: 'Botella' }]); W('agua y deshacer', [{ type: 'water', ml: 250 }, { type: 'wundo' }]);
W('deshacer solo', [{ type: 'wundo' }]); W('ayuno empezar (iPhone)', [{ type: 'fastStart' }]); W('ayuno terminar (iPhone)', [{ type: 'fastEnd' }]);
W('ayuno empezar (Android)', [{ type: 'fstart' }]); W('ayuno terminar (Android)', [{ type: 'fend' }]); W('ayuno empezar hace 3 h (Android)', [{ type: 'fstart', at: 'HACE3H' }]);
W('check-in', [{ type: 'chk', k: 'sleep', v: 3 }, { type: 'chk', k: 'energy', v: 2 }]); W('check-in raro', [{ type: 'chk', k: 'nada', v: 99 }]);
W('tipo desconocido', [{ type: 'algo' }, null, 5]); W('agua sin ml', [{ type: 'water' }]);
if (!IOS) {
  const N = (n, actionId, extra) => ENTRADAS.push({ n: `notificación ${n}`, notif: actionId || extra.go, f: () => a.aviso('localNotificationActionPerformed', { actionId: actionId || 'tap', notification: { extra } }) });
  N('+250 ml', 'w250', {}); N('+500 ml', 'w500', {}); N('empezar ayuno', 'faststart', {}); N('terminar ayuno', 'fastend', {});
  N('empezar rutina', 'start', { rid: RID }); N('empezar rutina borrada', 'start', { rid: 'NOEXISTE' });
  for (const go of ['workout', 'train', 'water', 'fast', 'report', 'routine', 'backup', 'mp', 'otra']) N(`abrir ${go}`, null, { go, rid: RID });
}
if (IOS) {
  const R = (n, o, quiere) => ENTRADAS.push({ n: `reloj ${n}`, reloj: o.c, quiere, f: () => { const ahora = Math.floor(ev('Date.now()') / 1000); const m = JSON.stringify(typeof o === 'function' ? o() : o).replace(/"T-(\d+)"/g, (x, k) => String(ahora - +k)); ev(`window.__WL.mensaje && window.__WL.mensaje({m:${JSON.stringify(m)}})`); a.avanzar(1500); } });
  const serie = `(()=>{ if(!S.active) return {}; const it=S.active.items.find(i=>i.sets.some(s=>!s.done&&s.t!=='c'))||S.active.items[0]; return {uid:it.uid,i:Math.max(0,it.sets.findIndex(s=>!s.done&&s.t!=='c'))}; })()`;
  const hecha = `(()=>{ if(!S.active) return {}; const it=S.active.items.find(i=>i.sets.some(s=>s.done))||S.active.items[0]; return {uid:it.uid,i:Math.max(0,it.sets.findIndex(s=>s.done))}; })()`;
  const con = (c, q, extra = {}) => () => Object.assign({ c }, JSON.parse(ev(`JSON.stringify(${q})`)), extra);
  R('hecha', con('hecha', serie, { kg: 42.5, reps: 9 })); R('hecha que llega 10 s tarde', con('hecha', serie, { t: 'T-10' }));
  R('hecha de una serie que no existe', { c: 'hecha', uid: 'NOEXISTE', i: 99 }); R('hecha con índice fuera', con('hecha', serie, { i: 999 }));
  R('deshacer', con('deshacer', hecha)); R('corregir', con('corregir', hecha, { kg: 50, reps: 8 })); R('corregir con texto', con('corregir', hecha, { kg: 'abc', reps: null }));
  R('añadir serie', con('anadirSerie', serie)); R('borrar serie', con('borrarSerie', serie)); R('borrar serie inexistente', { c: 'borrarSerie', uid: 'NOEXISTE', i: 0 });
  R('+30 s', { c: 'mas30' }); R('+30 s viejo', { c: 'mas30', t: 'T-120' }); R('saltar descanso', { c: 'saltarDescanso' });
  R('intervalos pausa', { c: 'ivPausa', pausa: true }); R('intervalos seguir', { c: 'ivPausa', pausa: false }); R('intervalos saltar', { c: 'ivSaltar' }); R('intervalos +1 ronda', { c: 'ivRonda' });
  R('guiada pausa', { c: 'guiPausa' }); R('guiada saltar', { c: 'guiSaltar' }); R('guiada hecho', { c: 'guiHecho' });
  R('terminar (abre la hoja)', { c: 'terminar' }); R('terminar y guardar', { c: 'terminar', modo: 'guardar' }); R('terminar y actualizar', { c: 'terminar', modo: 'actualizar' }); R('terminar y descartar', { c: 'terminar', modo: 'descartar' });
  R('empezar rutina', { c: 'empezar', rid: RID }); R('empezar rutina vieja (2 min tarde)', { c: 'empezar', rid: RID, t: 'T-120' }); R('empezar rutina borrada', { c: 'empezar', rid: 'NOEXISTE' });
  R('sesión hecha solo en el reloj', { c: 'sesionReloj', s: { id: 'reloj-1', rid: RID, inicio: 'T-3600', fin: 'T-60', series: [] } });
  R('sesión del reloj vacía', { c: 'sesionReloj', s: null }); R('datos de sesión', { c: 'sesionDatos', kcal: 300, fcMedia: 130 });
  R('agua', { c: 'agua', ml: 250 }); R('agua deshacer', { c: 'aguaDeshacer' }); R('día de calor', { c: 'diaCalor', on: true });
  R('comida', { c: 'comida', k: 'desayuno' }); R('comida deshacer', { c: 'comidaDeshacer' });
  R('ayuno empezar', { c: 'ayunoEmpezar' }); R('ayuno terminar', { c: 'ayunoTerminar' }); R('ayuno plan 18:6', { c: 'ayunoPlan', plan: '18:6' }); R('ayuno plan 5:2 (no se puede)', { c: 'ayunoPlan', plan: '5:2' });
  R('extra de Mi PandarIA', { c: 'mpExtraHecho', id: 'x' }); R('hola', { c: 'hola' }); R('sesión on', { c: 'sesion', on: true }); R('orden desconocida', { c: 'nada' });
  R('mensaje roto', { c: 'hecha', uid: null, i: null });
  ENTRADAS.push({ n: 'reloj mensaje que no es JSON', reloj: 'roto', f: () => { ev(`window.__WL.mensaje && window.__WL.mensaje({m:'{no json'})`); a.avanzar(800); } });
}

const PELIGRO = /Cómo llegas hoy|How are you (feeling )?today|Ya tienes un entreno en curso|You already have a workout/i;
const foto = () => JSON.parse(ev(`JSON.stringify({act:S.active?{start:S.active.start,rid:S.active.routineId,done:S.active.items.reduce((n,i)=>n+i.sets.filter(s=>s.done).length,0),sets:S.active.items.reduce((n,i)=>n+i.sets.length,0),rest:S.active.rest?{end:S.active.rest.end}:null}:null,
  wk:LAYERS.filter(l=>l.t==='workout').length, ly:LAYERS.length, dom:document.getElementById('layers').children.length, md:(document.getElementById('modals')||{}).textContent||'',
  agua:(nut().water||{})[dayKey()]||0, ayuno:!!nut().fast.active, ses:S.sessions.length, int:typeof INT!=='undefined'&&!!INT, rutinas:S.routines.length})`));
const res = []; let mal = 0, n = 0;
const fallo = (est, ent, x) => { mal++; res.push(`MAL [${est}] ${ent}: ${x}`); };

for (const [est, js] of Object.entries(ESTADOS)) {
  for (const e of ENTRADAS) {
    // volver al punto de partida (datos, pantallas, temporizadores)
    ev(`MODALS.length=0; LAYERS.length=0; S=JSON.parse(window.__snapN.S); try{ localStorage.clear(); Object.entries(JSON.parse(window.__snapN.ls)).forEach(([k,v])=>localStorage.setItem(k,v)); }catch(e){}
      try{ INT=null; }catch(e){} try{ GUI=null; }catch(e){} try{ closeRestOv(); }catch(e){} window.isPremium=()=>true; try{ localStorage.removeItem('pfLaunchUrl'); }catch(e){} renderModals(); renderLayers(); A.tab('rutinas');`);
    a.soloTimers(T0); a.avanzar(300);
    try { for (const p of js.split('§')) { ev(p); a.avanzar(1000); } } catch (x) { fallo(est, '(preparar)', String(x).slice(0, 160)); continue; }
    a.avanzar(200); ev(`while(MODALS.length) closeModal();`); a.avanzar(200);
    a.errores.splice(0);
    const A0 = foto();
    // el estado tiene que ser el que dice su nombre (si no, la prueba no probaría nada)
    const okEst = /^entreno/.test(est) ? !!A0.act && (/en descanso/.test(est) ? !!A0.act.rest : true) : est === 'intervalos' ? A0.int : est === 'ayuno activo' ? A0.ayuno : !A0.act;
    if (!okEst) { fallo(est, '(preparar)', 'el estado no quedó como se pedía: ' + JSON.stringify(A0).slice(0, 160)); continue; }
        const orig = e.f;
    const fn = e.w && JSON.stringify(e.w).includes('HACE3H') ? () => { ev(`window.pfWidgetApply([{type:'fstart',at:Date.now()-3*3600e3}])`); a.avanzar(800); } : orig;
    try { fn(); } catch (x) { fallo(est, e.n, 'excepción ' + String(x).slice(0, 200)); continue; }
    a.avanzar(1500); n++;
    const B = foto();
    const errs = a.errores.filter(x => !/Not implemented: navigation|readFile|BILLING/.test(String(x)));
    if (errs.length) fallo(est, e.n, 'error: ' + String(errs[0]).slice(0, 260));
    if (B.wk > 1) fallo(est, e.n, `${B.wk} pantallas de entreno`);
    if (B.dom !== B.ly) fallo(est, e.n, `${B.dom} capas en pantalla para ${B.ly}`);
    const terminaOK = e.reloj === 'terminar' || e.nat === 'idone';
    if (A0.act && !terminaOK) {
      if (!B.act) fallo(est, e.n, 'el entreno en marcha desapareció');
      else if (B.act.start !== A0.act.start) fallo(est, e.n, 'cambió el entreno en marcha');
    }
    const empiezaOK = !A0.act && (/^pandariafit:\/\/entreno(\?|$)/.test(e.url || '') || e.notif === 'start' || e.reloj === 'empezar');
    if (PELIGRO.test(B.md) && !empiezaOK) fallo(est, e.n, `ventana «${B.md.trim().slice(0, 70)}»`);
    if (!A0.act && B.act && !empiezaOK) fallo(est, e.n, 'empezó un entreno sin pedirlo');
    if (e.url === 'pandariafit://entreno/vivo' && !A0.act && B.act) fallo(est, e.n, 'la actividad en vivo empezó un entreno nuevo');
    // lo que cada acción tiene que hacer
    if (e.w && /ayuno empezar/.test(e.n)) {
      const debe = !A0.ayuno && !/sin cribado|bloqueado/.test(est);
      if (debe && !B.ayuno) fallo(est, e.n, 'el ayuno empezado en el widget no llegó a la app');
      if (/sin cribado|bloqueado/.test(est) && B.ayuno) fallo(est, e.n, 'empezó un ayuno no permitido');
    }
    if (e.w && /ayuno terminar/.test(e.n) && A0.ayuno && B.ayuno) fallo(est, e.n, 'el ayuno terminado en el widget sigue activo en la app');
    if ((e.url === 'pandariafit://ayuno/empezar' || e.notif === 'faststart' || e.reloj === 'ayunoEmpezar') && /sin cribado|bloqueado/.test(est) && B.ayuno) fallo(est, e.n, 'empezó un ayuno no permitido');
    if (e.n === 'widget agua 250' && B.agua - A0.agua !== 250) fallo(est, e.n, `agua ${A0.agua} → ${B.agua}`);
    if (e.n === 'widget agua y deshacer' && B.agua !== A0.agua) fallo(est, e.n, `agua ${A0.agua} → ${B.agua}`);
    if (e.notif === 'w500' && B.agua - A0.agua !== 500) fallo(est, e.n, `agua ${A0.agua} → ${B.agua}`);
    if (e.nat === 'setdone' && est === 'entreno en serie' && !/segundo plano/.test(e.n) && B.act && B.act.done !== A0.act.done + 1) fallo(est, e.n, `series hechas ${A0.act.done} → ${B.act.done}`);
    if (e.nat === 'skip' && est === 'entreno en descanso' && !/segundo plano/.test(e.n) && B.act && B.act.rest) fallo(est, e.n, 'el descanso no se saltó');
    if (e.nat === 'plus30' && est === 'entreno en descanso' && !/segundo plano/.test(e.n) && B.act && A0.act.rest && (!B.act.rest || B.act.rest.end - A0.act.rest.end !== 30000)) fallo(est, e.n, 'el descanso no sumó 30 s');
    if ((e.nat === 'setdone' || e.nat === 'skip' || e.nat === 'plus30') && !A0.act && B.act) fallo(est, e.n, 'un botón del entreno sin entreno hizo algo');
    if (e.reloj === 'empezar' && /vieja|borrada/.test(e.n) && !A0.act && B.act) fallo(est, e.n, 'una orden vieja o de una rutina borrada empezó un entreno');
    if (e.reloj === 'terminar' && /descartar/.test(e.n) && A0.act && B.act) fallo(est, e.n, 'descartar desde el reloj no terminó el entreno');
    if (e.reloj === 'terminar' && /guardar|actualizar/.test(e.n) && A0.act && A0.act.done && B.ses !== A0.ses + 1) fallo(est, e.n, `sesiones ${A0.ses} → ${B.ses}`);
    // Apple Watch: cada orden hace lo suyo
    if (e.n === 'reloj hecha' && est === 'entreno en serie' && B.act && B.act.done !== A0.act.done + 1) fallo(est, e.n, `series hechas ${A0.act.done} → ${B.act.done}`);
    if (e.n === 'reloj hecha que llega 10 s tarde' && est === 'entreno en serie' && B.act && B.act.done !== A0.act.done + 1) fallo(est, e.n, `series hechas ${A0.act.done} → ${B.act.done}`);
    if (e.n === 'reloj deshacer' && est === 'entreno en descanso' && B.act && B.act.done !== A0.act.done - 1) fallo(est, e.n, `series hechas ${A0.act.done} → ${B.act.done}`);
    if (e.n === 'reloj añadir serie' && est === 'entreno en serie' && B.act && B.act.sets !== A0.act.sets + 1) fallo(est, e.n, `series ${A0.act.sets} → ${B.act.sets}`);
    if (e.n === 'reloj borrar serie' && est === 'entreno en serie' && B.act && B.act.sets !== A0.act.sets - 1) fallo(est, e.n, `series ${A0.act.sets} → ${B.act.sets}`);
    if (e.n === 'reloj saltar descanso' && est === 'entreno en descanso' && B.act && B.act.rest) fallo(est, e.n, 'el descanso no se saltó');
    if (e.n === 'reloj +30 s' && est === 'entreno en descanso' && B.act && (!B.act.rest || B.act.rest.end - A0.act.rest.end !== 30000)) fallo(est, e.n, 'el descanso no sumó 30 s');
    if (e.n === 'reloj +30 s viejo' && est === 'entreno en descanso' && B.act && B.act.rest && B.act.rest.end !== A0.act.rest.end) fallo(est, e.n, 'una orden vieja cambió el descanso');
    if (e.n === 'reloj empezar rutina' && est === 'libre' && !B.act) fallo(est, e.n, 'no empezó el entreno (Premium)');
    if (e.n === 'reloj empezar rutina' && est === 'libre gratis' && B.act) fallo(est, e.n, 'empezó desde el reloj sin Premium');
    if (e.n === 'reloj terminar y descartar' && A0.act && B.ses !== A0.ses) fallo(est, e.n, 'descartar guardó una sesión');
    if (e.n === 'reloj agua' && B.agua - A0.agua !== 250) fallo(est, e.n, `agua ${A0.agua} → ${B.agua}`);
    if (e.n === 'reloj ayuno empezar' && est === 'libre' && !B.ayuno) fallo(est, e.n, 'el ayuno no empezó');
    if (e.n === 'reloj ayuno terminar' && est === 'ayuno activo' && B.ayuno) fallo(est, e.n, 'el ayuno no terminó');
    if (e.n === 'reloj intervalos saltar' && est === 'intervalos' && !B.int) fallo(est, e.n, 'saltar terminó los intervalos');
    if (e.n === 'widget ayuno empezar hace 3 h (Android)') { const sol = ev(`(()=>{ const H=nut().fast.history, a=nut().fast.active, fin=H.reduce((m,x)=>Math.max(m,x.end||0),0); return !!(a && fin && a.start < fin); })()`); if (sol) fallo(est, e.n, 'el ayuno empieza antes de que terminara el anterior'); }
    // 14 dic (Eddy): con un ejercicio saltado, «✓ Hecha» marca la siguiente del ejercicio en curso, no la del saltado; el reloj recibe «Pendiente»
    if (est === 'entreno saltando el 1.º' && e.nat === 'setdone' && !/segundo plano/.test(e.n)) { const r = ev(`(()=>{ const it=wkItem(window.__salto); return it.sets.filter(s=>s.done).length; })()`); if (r !== 2) fallo(est, e.n, `«Hecha» no marcó la serie siguiente del ejercicio en curso (${r} hechas)`); }
    if (A0.rutinas !== B.rutinas && !/rutina\?c=/.test(e.url || '')) fallo(est, e.n, `rutinas ${A0.rutinas} → ${B.rutinas}`);
  }
}
const unicos = [...new Set(res)];
unicos.slice(0, 80).forEach(x => console.log(x));
console.log(`${PLAT}: ${n} combinaciones (${Object.keys(ESTADOS).length} estados × ${ENTRADAS.length} entradas) · ${mal ? mal + ' fallos' : 'todo correcto'}`);
process.exit(mal ? 1 : 0);
