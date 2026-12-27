// Auditoría 4 (dic 2026) · Botones que ninguna persona simulada tocaba.
// 1) mapaAcciones(): recorre la app pantalla por pantalla (búsqueda en anchura, hasta 3 toques de profundidad) y apunta,
//    para cada acción de botón (data-a), el camino de toques que lleva hasta ella. Se guarda en tests/sim/rutas-acciones.json
//    con:  node tests/sim/acciones.mjs --mapa
// 2) probarAcciones(a, lista): una persona simulada repite el camino de cada acción que le tocó y toca el botón de verdad
//    (si el camino ya no lleva hasta él, llama a la acción directamente). Antes guarda todo y después lo deja como estaba,
//    así lo que haga el botón (cambiar idioma, borrar, reiniciar la bienvenida…) no cambia el resto de su vida simulada.
import fs from 'node:fs';
export const RUTAS_F = new URL('./rutas-acciones.json', import.meta.url);

// cosas del navegador que jsdom no tiene: sin ellas, los botones de compartir, copiar o exportar fallan por la prueba, no por la app
export const STUBS = `(()=>{ try{ if (!window.fetch) window.fetch=async()=>({ok:false,status:0,json:async()=>({}),text:async()=>''}); }catch(e){}
  try{ URL.createObjectURL=URL.createObjectURL||(()=>'blob:x'); URL.revokeObjectURL=URL.revokeObjectURL||(()=>{}); }catch(e){}
  try{ if (!navigator.share) navigator.share=async()=>{}; }catch(e){}
  try{ if (!navigator.clipboard) Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{},readText:async()=>''},configurable:true}); }catch(e){}
  try{ window.open=()=>null; window.print=()=>{}; }catch(e){}
  try{ HTMLCanvasElement.prototype.toBlob=function(cb){ cb(new Blob([''],{type:'image/png'})); }; HTMLCanvasElement.prototype.toDataURL=function(){ return 'data:image/png;base64,'; }; }catch(e){}
  // «Qué hay de nuevo» solo se abre de verdad cuando la app ya guardó su versión (S.upd); aquí se abre suelto
  try{ S.upd=S.upd||{seen:0}; }catch(e){} })()`;

// guardar y restaurar todo el estado (S y lo que hay en pantalla)
const GUARDAR = `(()=>{ window.__snap={S:JSON.stringify(S), tab:typeof TAB!=='undefined'?TAB:null, nseg:typeof NSEG!=='undefined'?NSEG:null, ls:JSON.stringify(Object.assign({},localStorage))}; return 1; })()`;
const RESTAURAR = `(()=>{ const z=window.__snap; if(!z) return 0; try{ MODALS.length=0; LAYERS.length=0; }catch(e){}
  S=JSON.parse(z.S); try{ localStorage.clear(); Object.entries(JSON.parse(z.ls)).forEach(([k,v])=>localStorage.setItem(k,v)); }catch(e){}
  try{ if (typeof INT!=='undefined') INT=null; }catch(e){} try{ if (typeof GUI!=='undefined') GUI=null; }catch(e){}
  try{ if (z.nseg!=null) NSEG=z.nseg; }catch(e){} try{ closeRestOv(); }catch(e){}
  try{ renderModals(); renderLayers(); if (z.tab) A.tab(z.tab); else render(); }catch(e){} return 1; })()`;

// raíces del recorrido: pestañas, secciones de Nutrición, la bienvenida y un entreno en marcha
export const RAICES = [ // (se le añaden las pantallas sueltas más abajo)
  [['tab', 'rutinas']], [['tab', 'nutricion'], ['nseg', 'comida']], [['tab', 'nutricion'], ['nseg', 'agua']], [['tab', 'nutricion'], ['nseg', 'ayuno']],
  [['tab', 'historial']], [['tab', 'mipandaria']], [['tab', 'ajustes']],
  [['@js', `S.settings.onboarded=false; openLayer('onboard',{step:0,level:'principiante',preset:null});`]],
  [['@js', `A.startWorkout(S.routines.find(r=>!r.archived).id); [...document.querySelectorAll('#modals .btn.pri[data-a="cbm"]')].slice(-1).forEach(b=>b.click());`]],
];
// además, cada pantalla de la app abierta tal cual (las que necesitan datos usan la primera rutina, sesión o ejercicio)
const PANTALLAS = ['aguaStats','alimBuscar','alimNuevo','archived','avoid','cardio','changelog','ciencia','cloudIntro','consulta','contacto','createEx','equip',
  'estadoDia','explorar','fastStats','goalForm','guiado','hazte','hcMenu','intervals','measure','menu','mpCal','mpComo','mpCont','mpDia','mpLiga','nfMenu','partida',
  'periodo','permisos','photoCmp','plan','premium','premiumRegalo','privacy','profile','recuMapa','regreso','reloj','relojComplicaciones','relojSecciones',
  'relojZonas','retoNuevo','suplementos','tarjeta','updNew','updWhatsNew','wizPandaria','session','routine','exercise','summary','editor'];
const PARAMS = `({intervals:{cfg:Object.assign(intDefaults(),clone(S.intCfg||{}))}, session:{id:(S.sessions[S.sessions.length-1]||{}).id}, summary:{id:(S.sessions[S.sessions.length-1]||{}).id}, routine:{id:(S.routines[0]||{}).id},
  editor:{id:(S.routines[0]||{}).id}, exercise:{id:'press_banca'}, wizPandaria:{step:0}, updNew:{v:'1.14',notas:['Prueba']}, updWhatsNew:{}})`;
// 13 dic (Eddy: «explora secciones que pasamos por alto»): estados que la persona del mapa no tenía, para que sus botones tengan camino
const W1 = `A.startWorkout(S.routines.find(r=>!r.archived).id); [...document.querySelectorAll('#modals .btn.pri[data-a="cbm"]')].slice(-1).forEach(b=>b.click());`;
export const ESTADOS = [
  `S.routines[S.routines.length-1].archived=true; save(true); openLayer('archived',{});`,
  `S.settings.avoid={press_banca:'molesta',sentadilla:'gusta'}; save(true); openLayer('avoid',{});`,
  `A.tab('nutricion'); NSEG='agua'; A.water(250,'Vaso'); A.water(500,'Botella'); render();`,
  `(()=>{ const f=nut().fast; f.deshacer={a:{start:Date.now()-15*3600e3,goalH:16},end:Date.now()-60000,guardado:true}; save(true); A.tab('nutricion'); NSEG='ayuno'; render(); })()`,
  `(()=>{ const s0=S.sessions[0]; for(let k=0;k<160;k++){ const s=JSON.parse(JSON.stringify(s0)); s.id='v'+k; s.end=Date.now()-(60+k*4)*DAY; s.start=s.end-3600e3; S.sessions.unshift(s);} save(true); A.tab('historial'); })()`,
  `A.tab('historial'); try{ HSEG='retos'; }catch(e){} render();`,
  `openLayer('wizGrupo',{muscles:['pecho','dorsales'],goal:'musculo',minutes:45});`,
  `A.mpPausaIni(5); A.tab('mipandaria');`,
  `A.openIntervals(); A.intStart();`,
  W1 + ` A.guiAbrir && A.guiAbrir();`,
  W1 + ` (()=>{ const it=S.active.items.find(i=>['bar','smi','hex'].some(q=>getEx(i.exId).eq.includes(q))); if (it) plateCalc(60,getEx(it.exId)); })()`,
  `A.tab('ajustes'); window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'ios',Plugins:{}}; render();`,
  `openLayer('permisos',{}); `,
  `openLayer('alimBuscar',{}); `,
  `A.tab('mipandaria'); (S.mp=S.mp||{}); render();`,
];
for (const j of ESTADOS) RAICES.push([['@js', j]]);
// la bienvenida, paso a paso (el recorrido no repite «Siguiente», así que cada paso es una raíz); también la de menores y con «recuperar»
for (const paso of ['idioma','hola','cuenta','recuperar','ia','nombre','unidades','edad','menor','cuerpo','semana','lesiones','objetivos','analisis','partida','premium','permisos','listo'])
  RAICES.push([['@js', `LAYERS.length=0; S.settings.onboarded=false; openLayer('onboard',{step:0,level:'principiante',preset:null,paso:'${paso}',info:${paso==='recuperar'?"{at:Date.now()-DAY,modelo:'iPhone',r:{entrenos:3,rutinas:2,dias:1,fotos:0}}":'null'},premPaso:true,pf:{injuries:[],age:${paso==='menor'?15:30},name:'Ana'}});`]]);
for (const k of PANTALLAS) RAICES.push([['@js', `openLayer('${k}', (${PARAMS})['${k}']||{});`]]);

function botones(a) {
  return JSON.parse(a.ev(`JSON.stringify([...document.querySelectorAll('[data-a]')]
    .filter(b=>!b.closest('#layers .layer:not(:last-child)') && !b.closest('#modals .scrim:not(:last-child)')).map(b=>[b.dataset.a, b.dataset.v==null?null:b.dataset.v]).slice(0,200))`));
}
// toca el botón: con su valor si está; si no (los ids de rutinas o sesiones cambian de una persona a otra), el primero de esa acción
function boton(a, acc, v) {
  return a.ev(`(()=>{ const L=[...document.querySelectorAll('[data-a=${JSON.stringify(acc)}]')].filter(b=>!b.closest('#layers .layer:not(:last-child)') && !b.closest('#modals .scrim:not(:last-child)'));
    const b=L.find(x=>x.dataset.v===${JSON.stringify(v ?? null)}) || L.find(x=>x.dataset.v==null) || L[0]; if (!b) return false; b.click(); return true; })()`);
}
function paso(a, [acc, v]) {
  if (acc === '@js') { try { a.ev(v); } catch (e) {} a.avanzar(300); return true; }
  let ok = false; try { ok = boton(a, acc, v); } catch (e) {} a.avanzar(400); return ok;
}
let TIMERS0 = null, nRep = 0;
const PESADAS = /^(openLib|openExplorar|openTplSec|xjump|exPick|openPicker)$/;
function volver(a) { a.ev(RESTAURAR); if (TIMERS0 && a.soloTimers) a.soloTimers(TIMERS0); if (a.purgar) a.purgar(); a.avanzar(200); }
function repetir(a, camino) { volver(a); for (const p of camino) paso(a, p); }

// búsqueda en anchura: para cada acción, el camino más corto que la muestra en pantalla
export function mapaAcciones(a, { prof = +process.env.PROF || 3, maxNodos = 700, raices = RAICES } = {}) {
  a.ev(STUBS); a.ev(GUARDAR); TIMERS0 = a.timers ? a.timers() : null;
  const rutas = {}, cola = raices.map(r => ({ camino: r.slice(), base: r.length })), visto = new Set(); let nodos = 0;
  while (cola.length && nodos < maxNodos) {
    const { camino, base } = cola.shift(); nodos++;
    if (process.env.DBGM) console.log(nodos, Math.round(process.memoryUsage().heapUsed / 1e6) + 'MB', JSON.stringify(camino).slice(0, 160));
    repetir(a, camino);
    const bs = botones(a), d = camino.length - base;
    for (const [acc, v] of bs) {
      if (!rutas[acc]) rutas[acc] = { camino, v };
      if (/^(tab|nseg)$/.test(acc) || d >= prof) continue;
      // pantallas muy pesadas para jsdom (la biblioteca de 400 ejercicios con sus dibujos): se apuntan sus botones, pero no se entra más
      if (camino.some(([x]) => PESADAS.test(x)) || process.memoryUsage().heapUsed > 2.2e9) continue;
      // cerca de la raíz se prueba cada valor (cada fila de Ajustes, cada rutina…); más abajo, una vez por acción
      const clave = acc + '|' + (d < 2 ? v : '');
      if (!visto.has(clave)) { visto.add(clave); cola.push({ camino: [...camino, [acc, v]], base }); }
    }
  }
  volver(a); TIMERS0 = null;
  return { rutas, nodos };
}

// lo que nunca hay que tocar de verdad en una persona simulada (sale de la app o necesita una cuenta real)
const NO_TOCAR = /^(updDownload|kbUrl)$/;
export function probarAcciones(a, lista, RUTAS) {
  const res = { tocadas: [], directas: [], errores: [] };
  a.ev(STUBS); a.ev(GUARDAR); TIMERS0 = a.timers ? a.timers() : null;
  for (const acc of lista) {
    if (NO_TOCAR.test(acc)) continue;
    const r = RUTAS[acc];
    let ok = false;
    if (r) { repetir(a, r.camino); a.errores.splice(0); ok = paso(a, [acc, r.v]); }
    // sin camino o sin el botón en pantalla: se llama a la acción sin datos (cuenta para la cobertura; sus errores no son de la app)
    if (!ok) { volver(a); try { a.ev(`try{ if (typeof A[${JSON.stringify(acc)}]==='function') Promise.resolve(A[${JSON.stringify(acc)}]()).catch(()=>{}); }catch(e){}`); } catch (e) {} }
    const n0 = ok ? 0 : a.errores.length;
    a.avanzar(600);
    // si abrió una confirmación, también se toca su botón principal (es el camino que haría la persona)
    try { a.ev(`(()=>{ const b=document.querySelector('#modals .scrim:last-child .btn.pri'); if (b && !/Borrar|Eliminar|Delete|Apagar|Cerrar sesión|Sign out/i.test(b.textContent)) b.click(); })()`); } catch (e) {}
    a.avanzar(600);
    (ok ? res.tocadas : res.directas).push(acc);
    if (ok) a.errores.slice(n0).forEach(e => res.errores.push(`${acc}: ${String(e).slice(0, 300)}`));
    a.errores.splice(0);
  }
  volver(a); TIMERS0 = null;
  return res;
}

// --- generar el mapa con una persona completa (Premium, rutinas, historial, medidas, ayunos y diario) ---
if (process.argv[1] && process.argv[1].endsWith('acciones.mjs') && process.argv.includes('--mapa')) {
  const { abrirApp } = await import('./app.mjs');
  const a = await abrirApp({ t0: Date.UTC(2027, 2, 10, 15), seed: 11 });
  a.ev(`S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='es'; window.isPremium=()=>true;
    S.profile={name:'Mapa',age:32,height:170,weight:72,sex:'m',fitness:'activo',injuries:[]}; save(true); render();`);
  for (const t of ['gym|3', 'gym|1', 'piernas|0']) { a.tocar('openTpl', t); a.tocar('tplAdd'); a.ev('MODALS.length=0; LAYERS.length=0; renderModals(); renderLayers();'); }
  a.ev(`(()=>{ const D=DAY; S.plan={days:[1,3,5],order:S.routines.map(r=>r.id)};
    for (let k=0;k<12;k++){ const r=S.routines[k%S.routines.length], end=Date.now()-(40-k*3)*D;
      const s={id:'s'+k,routineId:r.id,routineName:r.name,start:end-3600e3,end,intensity:7,checkin:null,items:r.items.map(it=>({exId:it.exId,uid:it.uid,sets:it.sets.filter(x=>x.t!=='c').map(x=>({t:'n',kg:20+k,reps:10,done:true}))}))};
      s.vol=sessionVolume(s); s.prs=[]; S.sessions.push(s); S.firstSession=S.firstSession||end; }
    for (let k=0;k<8;k++) S.measures.push({id:'m'+k,date:Date.now()-(40-k*5)*D,peso:72-k*0.3,cintura:80-k*0.2});
    const n=nut(); n.goal='bajar'; n.diario=n.diario||{}; for (let k=1;k<10;k++) n.diario[diaMenos(k)]=[{id:'c'+k,fid:'01077',n:'Leche',gr:250,m:'desayuno',k:150,p:8,c:12,g:8,t:Date.now()-k*D}];
    n.fast=n.fast||{}; n.fast.screened=true; n.fast.plan='16:8'; n.fast.history=[{start:Date.now()-30*3600e3,end:Date.now()-14*3600e3,goalH:16,ok:true}];
    save(true); render(); })()`);
  // una raíz por proceso (jsdom acumula memoria): node tests/sim/acciones.mjs --mapa <n.º de raíz>; las rutas se suman al archivo
  // raíces: un número, una lista «3,4,5» o «nuevo» para empezar el archivo de cero
  const arg = process.argv[process.argv.indexOf('--mapa') + 1] || '0', nuevo = process.argv.includes('--nuevo');
  const ir = arg.split(',').map(Number).filter(i => RAICES[i]);
  const t0 = Date.now(); const { rutas, nodos } = mapaAcciones(a, { raices: ir.map(i => RAICES[i]), maxNodos: (+process.env.NODOS || 250) * ir.length });
  const prev = !nuevo && fs.existsSync(RUTAS_F) ? JSON.parse(fs.readFileSync(RUTAS_F, 'utf8')) : {};
  for (const [k, v] of Object.entries(rutas)) if (!prev[k] || prev[k].camino.length > v.camino.length) prev[k] = v;
  fs.writeFileSync(RUTAS_F, JSON.stringify(prev, null, 0).replace(/\},"/g, '},\n"'));
  console.log(`${Object.keys(rutas).length} acciones con camino · ${nodos} pantallas recorridas · ${Math.round((Date.now() - t0) / 1000)} s · errores: ${a.errores.length}`);
  a.errores.slice(0, 8).forEach(e => console.log('  ' + String(e).slice(0, 200)));
  process.exit(0);
}
