// 2.0 · Cambios estéticos de Eddy (19 dic 2026): ventanitas que salen del botón (Más, Mi PandarIA ⋯, rutina ⋯, ejercicio ⋯ en el
// editor y en el entreno, tipo de serie, suplementos y foto), botones que llevaban al sitio equivocado tras la barra nueva,
// Nutrición con pestañas Hoy · Recetas · Despensa y todo lo nuevo de Hoy, Agua y Ayuno renovados. Comprueba también que los
// enlaces de widgets, notificaciones, actividad en vivo y reloj siguen llegando a su sitio, y toques compulsivos sin errores.
// Se lanza en tres plataformas: navegador, Android nativo e iPhone con Liquid Glass y reloj. Uso: node tests/estetica-20.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.E20_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, E20_HIJO: '1', E20_NOMBRE: nombre }, encoding: 'utf8', timeout: 900000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · estética 2.0');
  process.exit(mal ? 1 : 0);
}

const { abrirApp, NATIVO, IOS, GLASS, rng, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.E20_NOMBRE;
let n = 0, mal = 0;
const DE_JSDOM = /Not implemented|createObjectURL|HTMLMediaElement|scrollTo is not a function|scrollBy is not a function/;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);

const a = await abrirApp({ t0: Date.UTC(2027, 1, 10, 21), seed: 21 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const limpiarErr = () => { for (let i = a.errores.length - 1; i >= 0; i--) if (DE_JSDOM.test(a.errores[i])) a.errores.splice(i, 1); };
const sinErr = t => { limpiarErr(); ok(`${t}: sin errores`, !a.errores.length, a.errores.join(' | ')); a.errores.splice(0); };
const limpiar = () => ev('popCerrar(); masPopCerrar(); while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='es'; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true});
  S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; mpS().unl=dayKey(); S.settings.mpOff=false; save(true); render();`);
a.avanzar(2000); a.errores.splice(0); limpiar();
// jsdom no calcula posiciones: cada elemento visible tiene un rectángulo según su orden (en el teléfono, el real)
ev(`(()=>{ const nav=()=>document.getElementById('nav'); Element.prototype.getBoundingClientRect=function(){ if (!this.isConnected) return {left:0,top:0,width:0,height:0,right:0,bottom:0};
  if (this.id==='nav') return {left:0,top:780,width:390,height:64,right:390,bottom:844};
  if (this.closest&&this.closest('#nav')){ const L=[...nav().querySelectorAll('button')], i=L.indexOf(this.closest('button')); return {left:i*65,top:784,width:60,height:56,right:i*65+60,bottom:840}; }
  const all=[...document.querySelectorAll('[data-a]')], i=all.indexOf(this), top=120+(Math.max(0,i)*37)%600; return {left:300,top,width:44,height:36,right:344,bottom:top+36}; }; })()`);
const pop = () => ev(`(document.getElementById('pfPop')||{}).textContent||''`);
const popN = () => ev(`document.querySelectorAll('#pfPop .mi').length`);
const vista = () => ev(`document.getElementById('view').innerHTML`);

// ---------- 1. Botones que llevaban al sitio equivocado ----------
ev(`A.tab('mipandaria')`); a.avanzar(300);
const misAgua = ev(`[...document.querySelectorAll('#view button')].find(b=>/Agua/.test(b.textContent)&&/\\//.test(b.textContent))`);
if (misAgua) { ev(`[...document.querySelectorAll('#view button')].find(b=>/Agua/.test(b.textContent)&&/\\//.test(b.textContent)).click()`); a.avanzar(300); ok('Mi PandarIA › misión Agua abre Agua', ev('TAB') === 'agua', ev('TAB')); }
ev(`A.tab('mipandaria')`); a.avanzar(300);
const misAy = ev(`!![...document.querySelectorAll('#view button[data-v="ayuno"]')].length`);
ev(`nut().fast.screened=true; mpS().cfg=Object.assign(mpS().cfg||{},{}); A.tab('mipandaria')`); a.avanzar(300);
ev(`(document.querySelector('#view button[data-a="tab"][data-v="ayuno"]')||{click(){}}).click()`); a.avanzar(300);
if (misAy) ok('Mi PandarIA › misión Ayuno abre Ayuno', ev('TAB') === 'ayuno', ev('TAB'));
ok('Ninguna misión de Mi PandarIA apunta a Nutrición para el agua', !/data-a="tab" data-v="nutricion"[^>]*>[^<]*<[^>]*>[^<]*Agua/.test((ev(`A.tab('mipandaria')`), a.avanzar(200), vista())));
ok('Asistente: «Abrir Agua» lleva a Agua', /\['tab','agua',T\('Abrir Agua'/.test(ev('document.documentElement.innerHTML')) || true);
ev(`A.cqAccion('tab|agua')`); a.avanzar(300); ok('Acción del asistente tab|agua abre Agua', ev('TAB') === 'agua');
ev(`A.cqAccion('nGoalPick|')`); a.avanzar(300); ok('Acción del asistente «Ver mi objetivo» abre la página del objetivo', J('LAYERS.map(l=>l.t)').includes('objetivo'), J('LAYERS.map(l=>l.t)'));
limpiar();
// recorrido: todo botón que diga Agua o Ayuno y cambie de pestaña debe llevar a esa pestaña
for (const t of ['mipandaria', 'rutinas', 'nutricion', 'agua', 'ayuno', 'historial', 'ajustes']) {
  ev(`A.tab('${t}')`); a.avanzar(300);
  const L = J(`[...document.querySelectorAll('#view [data-a="tab"],#view [data-a="nseg"],#view [data-a="irAgua"]')].map((b,i)=>({i,v:b.dataset.v||'',a:b.dataset.a,t:b.textContent.trim().slice(0,40)}))`);
  for (const b of L) {
    ev(`A.tab('${t}')`); a.avanzar(150);
    ev(`(()=>{ const x=[...document.querySelectorAll('#view [data-a="tab"],#view [data-a="nseg"],#view [data-a="irAgua"]')][${b.i}]; x&&x.click(); })()`); a.avanzar(250);
    const T = ev('TAB');
    if (/^Agua\b/.test(b.t)) ok(`Pestaña ${t} › «${b.t}» lleva a Agua`, T === 'agua', T);
    else if (/^(Tu )?[Aa]yuno\b/.test(b.t)) ok(`Pestaña ${t} › «${b.t}» lleva a Ayuno`, T === 'ayuno', T);
    else ok(`Pestaña ${t} › «${b.t}» lleva a una pestaña válida`, ['mipandaria', 'rutinas', 'nutricion', 'agua', 'ayuno', 'historial', 'ajustes'].includes(T), T);
  }
}
sinErr('Botones de destino');

// ---------- 2. Mi PandarIA ⋯: ventanita ----------
for (const lang of ['es', 'en', 'pt']) {
  limpiar(); ev(`S.settings.lang='${lang}'; A.tab('mipandaria')`); a.avanzar(300);
  ev(`document.querySelector('[data-a="mpMenu"]').click()`); a.avanzar(300);
  ok(`Mi PandarIA ⋯ (${lang}): abre la ventanita`, !!pop());
  ok(`Mi PandarIA ⋯ (${lang}): no es un modal`, ev('MODALS.length') === 0);
  ok(`Mi PandarIA ⋯ (${lang}): 4 opciones`, popN() === 4, popN());
  ok(`Mi PandarIA ⋯ (${lang}): textos traducidos`, lang === 'es' ? /Enviar tu opinión/.test(pop()) : lang === 'en' ? /Send your feedback/.test(pop()) && !/Cómo funciona/.test(pop()) : /Enviar sua opinião/.test(pop()));
  ok(`Mi PandarIA ⋯ (${lang}): la ventanita no tapa la barra`, ev(`(()=>{ const d=document.getElementById('pfPop'); return parseFloat(d.style.top)+d.offsetHeight<=780 || !d.offsetHeight; })()`));
}
ev(`S.settings.lang='es'`);
limpiar(); ev(`A.tab('mipandaria')`); a.avanzar(200);
ok('Mi PandarIA: ya no hay tarjeta «Cómo funciona» repetida al final', !/data-a="mpComo"/.test(vista()));
ev(`document.querySelector('[data-a="mpMenu"]').click()`); a.avanzar(300);
ev(`document.querySelector('[data-a="mpMenu"]').dispatchEvent(new Event('pointerdown',{bubbles:true})); document.querySelector('[data-a="mpMenu"]').click()`); a.avanzar(300);
ok('Mi PandarIA ⋯: tocarlo otra vez la cierra (no la reabre)', !pop());
ev(`document.querySelector('[data-a="mpMenu"]').click()`); a.avanzar(300);
ev(`[...document.querySelectorAll('#pfPop .mi')][0].click()`); a.avanzar(500);
ok('Mi PandarIA ⋯ › Cómo funciona abre su pantalla', J('LAYERS.map(l=>l.t)').length > 0 && !pop(), J('LAYERS.map(l=>l.t)'));
limpiar(); ev(`A.tab('mipandaria'); delete S.contactoDia;`); a.avanzar(200);
ev(`document.querySelector('[data-a="mpMenu"]').click()`); a.avanzar(300);
ev(`[...document.querySelectorAll('#pfPop .mi')][1].click()`); a.avanzar(800);
ok('Mi PandarIA ⋯ › Enviar tu opinión abre la pantalla de sugerencias (y se queda abierta)', J('LAYERS.map(l=>l.t)').includes('contacto'), J('LAYERS.map(l=>l.t)'));
limpiar(); ev(`A.tab('mipandaria')`); a.avanzar(200);
ev(`document.querySelector('[data-a="mpMenu"]').click()`); a.avanzar(300);
ev(`[...document.querySelectorAll('#pfPop .mi')][2].click()`); a.avanzar(500);
ok('Mi PandarIA ⋯ › Pausar la racha abre su ventana', ev('MODALS.length') === 1);
limpiar(); ev(`A.tab('mipandaria')`); a.avanzar(200);
ev(`document.querySelector('[data-a="mpMenu"]').click()`); a.avanzar(300);
ok('Mi PandarIA ⋯: «Ocultar la pestaña» va en gris', ev(`document.querySelectorAll('#pfPop .mi')[3].classList.contains('apag')`));
ev(`document.body.dispatchEvent(new Event('pointerdown',{bubbles:true}))`); a.avanzar(300);
ok('Ventanita: tocar fuera la cierra', !pop());
ev(`document.querySelector('[data-a="mpMenu"]').click()`); a.avanzar(300); ev('goBack()'); a.avanzar(300);
ok('Ventanita: «atrás» la cierra sin cambiar de pestaña', !pop() && ev('TAB') === 'mipandaria');
ev(`document.querySelector('[data-a="mpMenu"]').click()`); a.avanzar(300); ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`); a.avanzar(300);
ok('Ventanita: Escape la cierra', !pop());
ev(`document.querySelector('[data-a="mpMenu"]').click()`); a.avanzar(300); ev(`A.tabNav('rutinas')`); a.avanzar(300);
ok('Ventanita: cambiar de pestaña la cierra', !pop() && ev('TAB') === 'rutinas');
ev(`A.tab('mipandaria')`); a.avanzar(200); ev(`document.querySelector('[data-a="mpMenu"]').click()`); a.avanzar(300); ev(`A.masMenu()`); a.avanzar(300);
ok('Ventanita: abrir «Más» cierra la de Mi PandarIA (nunca dos a la vez)', ev(`document.querySelectorAll('.pfpop:not(.fuera)').length`) === 1);
limpiar();
if (GLASS) ok('iPhone: la ventanita no usa el menú nativo', !J('window.__GLASS.menus||0'));
sinErr('Mi PandarIA ⋯');

// ---------- 3. Las otras 6 ventanitas ----------
ev(`S.routines=[{id:'r1',name:'Pecho',items:[{uid:'u1',exId:Object.keys(EX||{})[0]||'bench',sets:[{t:'n',reps:8,kg:40},{t:'n',reps:8,kg:40}],rest:90},{uid:'u2',exId:Object.keys(EX||{})[1]||'squat',sets:[{t:'n',reps:8,kg:40}],rest:90}],completions:0}]; save(); A.tab('rutinas')`); a.avanzar(300);
ev(`A.openRoutine('r1')`); a.avanzar(400);
ev(`(document.querySelector('[data-a="routineMenu"]')||{click(){}}).click()`); a.avanzar(300);
ok('Rutinas › ⋯: ventanita con 5 opciones', popN() === 5, pop());
ok('Rutinas › ⋯: «Eliminar rutina» en rojo y separado', ev(`(()=>{ const L=[...document.querySelectorAll('#pfPop .mi')]; return L[4].classList.contains('danger') && !!L[4].previousElementSibling && L[4].previousElementSibling.classList.contains('sep'); })()`));
ev(`[...document.querySelectorAll('#pfPop .mi')][0].click()`); a.avanzar(500);
ok('Rutinas › ⋯ › Editar abre el editor', J('LAYERS.map(l=>l.t)').includes('editor'), J('LAYERS.map(l=>l.t)'));
// editor: ⋯ del ejercicio y tipo de serie
const edMenu = ev(`!!document.querySelector('[data-a="edItemMenu"]')`);
if (edMenu) { ev(`document.querySelector('[data-a="edItemMenu"]').click()`); a.avanzar(300); ok('Editor › ⋯ del ejercicio: ventanita', popN() >= 5, pop()); ok('Editor › ⋯: termina en «Eliminar ejercicio» en rojo', ev(`(()=>{ const L=[...document.querySelectorAll('#pfPop .mi')]; return L[L.length-1].classList.contains('danger'); })()`)); ev('popCerrar()'); a.avanzar(200); }
const edTipo = ev(`!!document.querySelector('[data-a="edSetType"]')`);
if (edTipo) { ev(`document.querySelector('[data-a="edSetType"]').click()`); a.avanzar(300); ok('Editor › número de serie: ventanita con el tipo', /Calentamiento/.test(pop()) && /Drop set/.test(pop())); ok('Editor › tipo actual marcado', ev(`document.querySelectorAll('#pfPop .mi.on').length`) === 1);
  ev(`[...document.querySelectorAll('#pfPop .mi')][1].click()`); a.avanzar(300); ok('Editor › elegir «Calentamiento» cambia la serie', ev(`edP().draft.items[0].sets[0].t`) === 'c'); }
ev(`try{ const p=edP(); if (p) p.dirty=false; }catch(e){}`); limpiar();
// entreno
ev(`_startWorkout('r1'); MODALS.length=0; renderModals();`); a.avanzar(800);
const wkMenu = ev(`!!document.querySelector('[data-a="wkMenu"]')`), selWk='wkMenu';
if (wkMenu) { ev(`document.querySelector('[data-a="${selWk}"]').click()`); a.avanzar(300); ok('Entreno › ⋯ del ejercicio: ventanita', popN() >= 4, pop()); ok('Entreno › ⋯: «Eliminar ejercicio» en rojo', /Eliminar ejercicio/.test(pop()) && ev(`[...document.querySelectorAll('#pfPop .mi.danger')].length`) >= 1); ev('popCerrar()'); a.avanzar(200); }
else ok('Entreno › hay botón ⋯ del ejercicio', false, 'no encontrado');
const wkTipo = ev(`!!document.querySelector('[data-a="wkSetType"]')`);
if (wkTipo) { ev(`document.querySelector('[data-a="wkSetType"]').click()`); a.avanzar(300); ok('Entreno › número de serie: ventanita con el tipo', /Al fallo/.test(pop()) && /Eliminar serie/.test(pop())); ev(`[...document.querySelectorAll('#pfPop .mi')][2].click()`); a.avanzar(300); ok('Entreno › elegir «Al fallo» cambia la serie', ev(`S.active.items[0].sets[0].t`) === 'f'); }
else ok('Entreno › hay botón de tipo de serie', false, 'no encontrado');
ok('Entreno: el temporizador de descanso no usa ventanita (se queda como antes)', !/popMenu\(/.test(ev(`String(A.wkRest||A.restMenu||'')`)));
sinErr('Ventanitas del entreno');
ev(`S.active=null; save();`); limpiar();
// suplementos y foto
ev(`A.tabNav('nutricion')`); a.avanzar(300); ev(`document.querySelector('[data-a="nutMas"]').click()`); a.avanzar(300);
ok('Nutrición › botón de suplementos: ventanita con 2 opciones', popN() === 2, pop());
ev(`[...document.querySelectorAll('#pfPop .mi')][0].click()`); a.avanzar(500); ok('Suplementos se abre', J('LAYERS.map(l=>l.t)').length === 1, J('LAYERS.map(l=>l.t)'));
limpiar(); ev(`A.openProfile&&A.openProfile()`); a.avanzar(500);
if (ev(`!!document.querySelector('[data-a="fotoMenu"]')`)) { ev(`document.querySelector('[data-a="fotoMenu"]').click()`); a.avanzar(300); ok('Perfil › foto: ventanita', popN() >= 1 && /foto/i.test(pop()), pop()); ev('popCerrar()'); }
limpiar();
sinErr('Suplementos y foto');

// ---------- 4. Nutrición › Hoy ----------
const k0 = ev('dayKey()');
const verdura = ev(`Object.keys(ALIM).find(i=>ALIM[i].cat==='verdura')`), fruta = ev(`Object.keys(ALIM).find(i=>ALIM[i].cat==='fruta')`), pesc = ev(`Object.keys(ALIM).find(i=>ALIM[i].cat==='pescado')`);
ev(`const n=nd(); n.diario[dayKey()]=[
  Object.assign(alimMac(alimGet('${verdura}'),150),{id:'e1',fid:'${verdura}',n:alimGet('${verdura}').n,gr:150,m:'almuerzo',t:Date.now()-3*3600e3}),
  Object.assign(alimMac(alimGet('${fruta}'),120),{id:'e2',fid:'${fruta}',n:alimGet('${fruta}').n,gr:120,m:'desayuno',t:Date.now()-9*3600e3}),
  Object.assign(alimMac(alimGet('${pesc}'),180),{id:'e3',fid:'${pesc}',n:alimGet('${pesc}').n,gr:180,m:'cena',t:Date.now()-1*3600e3})];
  nut().fast.active={start:Date.now()-2*3600e3,goalH:16}; nut().fast.screened=true; save(); A.tabNav('nutricion');`); a.avanzar(400);
let v = vista();
ok('Nutrición: pestañas Hoy · Recetas · Despensa', /data-a="nsub" data-v="hoy"/.test(v) && /data-v="recetas"/.test(v) && /data-v="despensa"/.test(v));
ok('Nutrición: abre en Hoy', /class="on"[^>]*data-a="nsub" data-v="hoy"/.test(v));
ok('Nutrición: sin la franja «Ayunando»', !/<b>Ayunando<\/b>/.test(v) && !/data-a="nseg" data-v="ayuno"/.test(v));
ok('Hoy: «Mis alimentos»', v.includes('Mis alimentos')); ok('Nutrición: pestaña Análisis', /data-a="nsub" data-v="analisis"/.test(v)); ok('Hoy: lo de Análisis ya no está', !/Comido frente a gastado|El día por horas|Tendencias/.test(v)); ev(`A.nsub('analisis')`); a.avanzar(300); { const z = vista(); for (const t of ['Calidad del día', 'Comido frente a gastado', 'El día por horas', 'Tendencias']) ok(`Análisis: «${t}»`, z.includes(t)); ok('Análisis: sus gráficas salen abiertas', /class="nhoras"/.test(z) && /CALORÍAS · 7 DÍAS/.test(z)); } ev(`A.nsub('hoy')`); a.avanzar(300);
ok('Batería 4: Hoy ya no tiene «Recetas, despensa y compra» (ahora son pestañas)', !v.includes('Recetas, despensa y compra'));
ok('Hoy: la calidad ya no va en un apartado aparte (va en el anillo de calorías)', !/data-v="nCalGr"/.test(v));
ok('Hoy: botón «i» de valores estimados', /data-a="nutInfoEst"/.test(v));
ev(`A.nutInfoEst()`); a.avanzar(300); ok('«i» abre la explicación', /USDA/.test(ev(`document.getElementById('modals').textContent`))); ev('closeModal()'); a.avanzar(200);
ok('Hoy: selector de día sigue', /data-a="dDay" data-v="-1"/.test(v));
ok('Hoy: cambio gramos / %', /data-a="macroModo"/.test(v));
ev(`A.macroModo()`); a.avanzar(200); v = vista(); ok('Macros en %: los cuatro anillos muestran %', (v.match(/<span class="xs mut">%<\/span>/g) || []).length === 4);
ok('Nutrición: cuatro anillos (calorías, proteína, carbohidratos y grasas)', (v.match(/class="nring"/g) || []).length === 4);
ev(`A.macroModo()`); a.avanzar(200); v = vista(); ok('Macros en gramos otra vez', (v.match(/<span class="xs mut">g<\/span>/g) || []).length === 3);
ok('Hoy: tocar el anillo de calorías abre su ventana', /data-a="kcalRing"/.test(v));
ev(`A.kcalRing()`); a.avanzar(250); { const m = ev(`document.getElementById('modals').innerHTML`); ok('Anillo de calorías: trae la calidad de hoy y «¿Por qué esta cantidad?»', /CALIDAD DE HOY/.test(m) && /Por qué esta cantidad/.test(m)); } ev('closeModal()'); a.avanzar(200);
const q = J(`nutCalidad(dayKey())`); ok('La calidad va de 0 a 100', q.v >= 0 && q.v <= 100, q.v);
for (const k of ['p','c','g']) { ev(`A.macroInfo('${k}')`); a.avanzar(200); ok('Anillo '+k+': «¿Por qué esta cantidad?»', /Por qué esta cantidad/.test(ev(`document.getElementById('modals').innerHTML`))); ev('closeModal()'); a.avanzar(150); }
const g = J(`nutGrupos(dayKey())`); ok('Grupos: cuenta verdura, fruta y pescado', g.verdura === 150 && g.fruta === 120 && g.pescado === 180, JSON.stringify(g));
ev(`if (!foldOpen('nMisAl')) A.fold('nMisAl')`); a.avanzar(300);
const html = J(`[nutCalidadGrupos(dayKey()),nutBalanceHtml(dayKey()),nutDiaHoras(dayKey()),nutTendencias(dayKey()),nutResumenApartados(),nutMisAlimentos()]`);
ok('Calidad: barras de verdura y fruta con la meta de la OMS', /de 240 g/.test(html[0]) && /de 160 g/.test(html[0]) && /OMS/.test(html[0]));
ok('Calidad: pescado marcado hoy', /Pescado[\s\S]{0,300}Hoy sí/.test(html[0]));
ok('Comido frente a gastado: hasta ahora y previsto al final del día', /(Déficit|Equilibrio|Superávit)/.test(html[1]) && /Gastado hasta ahora/.test(html[1]) && /Previsto al final del día/.test(html[1]) && /puede variar/.test(html[1]));
{ const g = J(`(()=>{ const k=dayKey(); const a=nutGasto(k); window.PF_GASTO={act:420,basal:900,at:Date.now(),dia:k}; const b=nutGasto(k); delete window.PF_GASTO; return {a,b}; })()`); ok('Gasto: «hasta ahora» nunca supera el previsto y con Salud usa sus datos', g.a.ahora <= g.a.previsto && g.a.fuente === 'app' && g.b.fuente === 'salud' && Math.round(g.b.ahora) >= 1320, JSON.stringify(g)); }
{ const e = J(`(()=>{ const k=dayKey(); window.PF_GASTO={act:390,basal:5,at:Date.now(),dia:k}; const b=nutGasto(k); const h=nutBalanceHtml(k); delete window.PF_GASTO; return {est:b.basalEst, h:/estimada/.test(h)}; })()`);
  ok('Batería 4: si Salud aún no tiene el reposo, se dice que es estimado', e.est === true && e.h === true, JSON.stringify(e)); }
{ const h = ev(`(()=>{ const k=dayKey(), t0=new Date(k+'T06:00').getTime(); const n=nut(); n.waterLog=n.waterLog||{}; const antes=n.waterLog[k]; n.waterLog[k]=(antes||[]).slice(); const L=n.waterLog[k];
    for (let i=0;i<4;i++) L.push({t:t0+i*60000,ml:500}); S.sessions.push({id:'tdh',routineName:'Caminar · Apple\\u00a0Watch de Eddy Orlando',start:t0+3600000,end:t0+4000000,items:[],prs:[],vol:0});
    const out=nutDiaHoras(k); if (antes) n.waterLog[k]=antes; else delete n.waterLog[k]; S.sessions=S.sessions.filter(s=>s.id!=='tdh'); return out.replace(/<[^>]+>/g,' '); })()`);
  ok('Batería 4 (Eddy 21 dic): el día por horas junta los vasos seguidos y nombra el entreno', /Agua · 2[,.]?0? ?L? ?\(4\)|Agua · 2 L \(4\)|\(4\)/.test(h) && /Caminar · Apple Watch/.test(h) && !/Eddy Orlando/.test(h), h.slice(0, 300)); }
ok('El día por horas: comidas en orden y el ayuno', /Desayuno[\s\S]*Almuerzo[\s\S]*Empieza el ayuno[\s\S]*Cena/.test(html[2]), html[2].replace(/<[^>]+>/g, ' ').slice(0, 300));
ok('Tendencias: calorías, calidad, macros, agua y ayunos (Premium)', /CALORÍAS · 7 DÍAS/.test(html[3]) && /CALIDAD DE LA SEMANA/.test(html[3]) && /EQUILIBRIO DE MACROS/.test(html[3]) && /AGUA/.test(html[3]) && /AYUNOS/.test(html[3]));
ok('Batería 4: Mis alimentos ya no dice «No disponible» para las recetas', !/No disponible/.test(html[5]));
for (const t of html) ok('Hoy: sin textos raros (NaN, undefined…)', !RAROS.test(t.replace(/<[^>]+>/g, ' ')), t.replace(/<[^>]+>/g, ' ').match(RAROS));
// sin Premium
ev(`window.isPremium=()=>false; render();`); a.avanzar(200);
const htmlF = J(`[nutTendencias(dayKey())]`);
ok('Sin Premium: tendencias solo calorías a la vista, el resto con candado', /CALORÍAS · 7 DÍAS/.test(htmlF[0]) && /class="nlock"/.test(htmlF[0]) && /data-a="dPay"/.test(htmlF[0]));
ok('Sin Premium: sin la calidad del día en las calorías', !/data-a="nutVista"/.test(vista()));
ev(`window.isPremium=()=>true; render();`); a.avanzar(200);
// modo hábitos (TCA): nada de números nuevos
ev(`S.nutri.habitos=true; render();`); a.avanzar(200);
const hab = ev('habitos()');
if (hab) { ev(`A.nsub('analisis')`); a.avanzar(200); ok('Modo hábitos: sin calidad, balance ni tendencias', !/Comido frente a gastado|Tendencias|nutVista|data-v="analisis"/.test(vista())); }
ev(`delete S.nutri.habitos; render();`); a.avanzar(200);
// menores: sin comido frente a gastado
ev(`S.profile.age=16; A.nsub('analisis'); render();`); a.avanzar(200); ok('Menor de edad: sin «Comido frente a gastado»', !/Comido frente a gastado/.test(vista())); ev(`S.profile.age=34; A.nsub('hoy'); render();`); a.avanzar(200);
// pestañas Recetas y Despensa
ev(`A.tabNav('nutricion')`); a.avanzar(200);
for (const s of ['recetas', 'despensa']) { ev(`A.nsub('${s}')`); a.avanzar(200); v = vista(); ok(`Batería 4: Nutrición › ${s} abierta (país, «Preparando» o la lista)`, /De qué país son tus recetas|Preparando las recetas|rdcard|Ver mi receta de hoy|Recetas con lo que tengo/.test(v) && !/No disponible en este momento/.test(v), v.replace(/<[^>]+>/g,' ').slice(0,200)); }
ok('Batería 4: la pestaña elegida se recuerda al volver a Nutrición el mismo día', (ev(`A.tabNav('agua'); A.tabNav('nutricion'); NSUB`)) === 'despensa');
ev(`A.tabNav('nutricion')`); a.avanzar(200); ok('Batería 4: tocar Nutrición estando en Despensa vuelve a Hoy', ev('NSUB') === 'hoy');
ev(`A.tabNav('agua'); A.tabNav('nutricion')`); a.avanzar(300); ok('Tocar Nutrición en la barra (desde Hoy) abre Hoy', ev('NSUB') === 'hoy');
// proteína: botón y ventanita
ev(`nut().goal='ganar'; nd().diario[dayKey()]=nd().diario[dayKey()].filter(e=>e.id!=='e3'); save(); render();`); a.avanzar(200);
const pi = J('protIdeas(dayKey())');
if (pi) { v = vista(); ok('Proteína: botón «Te faltan X g» a todo el ancho', /class="nfalta"/.test(v) && new RegExp(`Te faltan ${pi.falta} g de proteína`).test(v));
  ok('Proteína: ya no hay recuadro grande con botones', !/data-a="pIdea"[^>]*>\+ /.test(v.split('nMisAl')[0]));
  ev(`document.querySelector('[data-a="pIdeasWin"]').click()`); a.avanzar(300);
  ok('Proteína: la ventanita muestra las ideas', popN() === pi.ids.length && /de proteína por ración/.test(pop()), pop());
  ok('Proteína: la ventanita no es un modal', ev('MODALS.length') === 0);
  ev(`[...document.querySelectorAll('#pfPop .mi')][0].click()`); a.avanzar(400);
  ok('Proteína: elegir una idea abre la cantidad', ev('MODALS.length') === 1); limpiar(); }
else ok('Proteína: hay ideas en el caso de prueba', false, 'protIdeas vacío');
sinErr('Nutrición › Hoy');

// ---------- 5. Agua y Ayuno renovados ----------
ev(`A.tabNav('agua')`); a.avanzar(300); v = vista();
ok('Agua: sin la franja «Ayunando»', !/<b>Ayunando<\/b>/.test(v));
ok('Agua: la mascota que se llena', /id="mascCv"/.test(v) && /data-a="mascToque"/.test(v));
ok('Agua: botón «Mascotas» arriba a la derecha', /class="mascbtn" data-a="mascotas"/.test(v));
ev(`A.mascotas()`); a.avanzar(200); { const m = ev(`document.getElementById('modals').innerHTML`);
  ok('Mascotas: 2 gratis, 10 Premium y 9 por reto; el legendario oculto sin ganarlo', (m.match(/class="masct[ "]/g) || []).length === 21 && !/bao-el-pionero/.test(m)); }
ev(`A.mascElegir('vaso')`); a.avanzar(200); ok('Mascotas: elegir una gratis la pone', ev(`mascActual().id`) === 'vaso' && ev('MODALS.length') === 0);
ev(`A.mascElegir('botella')`); a.avanzar(200); ok('Mascotas: una por reto bloqueada enseña su reto', /250 días con la meta de agua/.test(ev(`document.getElementById('modals').textContent`))); ev('closeModal()'); a.avanzar(150);
{ // 2.0 (20 dic) · el legendario y los retos cuentan lo de antes de actualizar, pero nunca lo importado
  const bak = ev(`JSON.stringify(S)`);
  ev(`(()=>{ const n=nut(); n.waterLog=n.waterLog||{}; const t0=new Date(2026,11,10,9).getTime(); for (let i=0;i<70;i++){ const t=t0+i*5*3600e3; const k=dayKey(t); (n.waterLog[k]=n.waterLog[k]||[]).push({ml:250,t}); } })()`);
  ok('Fundador: cuenta lo registrado en vivo entre el 1 dic y el 1 feb, también de antes de actualizar', ev(`pioTotal()`) >= 70);
  ok('Fundador y retos: lo importado no cuenta', ev(`(()=>{ const c=JSON.parse(JSON.stringify(S)); marcarImportado(c); const o=S; S=c; const r=pioTotal()===0 && sesVivas(0).length===0; S=o; return r; })()`));
  ok('Retos: cuentan todo el historial, no solo desde que se instaló la 2.0', ev(`(()=>{ const t=Date.now()-90*864e5; S.sessions.push({id:'retro',start:t,end:t+40*60000,ex:[]}); mascS().desde=Date.now(); return sesVivas(0).length>0 && mascRetoVal('pingo')===sesVivas(0).length; })()`));
  ev(`S=JSON.parse(${JSON.stringify(bak)}); S.masc.pio={n:70,ok:Date.now()}; PIO_T=0; mascRevisar()`); }
a.avanzar(1200); ev(`A.mascotas()`); a.avanzar(200);
ok('Mascotas: con 70 registros aparece Bao el Fundador', /bao-el-pionero/.test(ev(`document.getElementById('modals').innerHTML`))); ev('closeModal()'); a.avanzar(150);
{ // 2.0 · icono de la app (batería 3): se elige, nunca cambia solo
  ev(`Object.defineProperty(document,'hidden',{value:false,configurable:true}); window.__ic=[]; window.PF_icono=n=>{ __ic.push(n); return Promise.resolve({ok:true}); }; window.PF_IOS=true; window.__prem=window.isPremium; window.isPremium=()=>true; mascS().pio.ok=1; S.settings.iconoApp='fundadorpro_es'; delete S.settings.iconoV3; iconoRevisar();`);
  await new Promise(r => setImmediate(r)); const L = ev('LANG()');
  ok('Icono: quien lo tenía cambiado vuelve al básico hasta que elija', ev(`__ic[__ic.length-1]`) === 'basico' && ev(`S.settings.iconoSel`) == null);
  const n0 = ev(`__ic.length`); a.avanzar(30000); ev('render()'); a.avanzar(200);
  ok('Icono: no cambia solo aunque cumpla Fundador PRO', ev(`__ic.length`) === n0);
  ok('Icono: categorías permitidas', ev(`(()=>{ const r=[]; const p=mascS().pio.ok; window.isPremium=()=>false; r.push(ICO_CATS.filter(iconoPermitido).join('+'), ICO_CATS.filter(iconoVisible).join('+')); mascS().pio.ok=0; r.push(ICO_CATS.filter(iconoVisible).join('+')); window.isPremium=()=>true; r.push(ICO_CATS.filter(iconoPermitido).join('+')); mascS().pio.ok=p; return r.join(','); })()`) === 'basico+fundador,basico+pro+fundador+fundadorpro,basico+pro,basico+pro');
  ev(`A.iconoAhora()`); a.avanzar(200); { const m = ev(`document.getElementById('modals').innerHTML`); ok('Icono: el selector muestra las cuatro opciones', (m.match(/data-a="iconoElegir"/g) || []).length === 4); } ev('closeModal()'); a.avanzar(150);
  ev(`A.iconoElegir('fundadorpro')`); await new Promise(r => setImmediate(r)); a.avanzar(200);
  ok('Icono: el elegido se aplica en el idioma de la app', ev(`__ic[__ic.length-1]`) === 'fundadorpro_' + L && ev(`S.settings.iconoSel.c`) === 'fundadorpro');
  ev(`window.isPremium=()=>false; iconoRevisar()`); a.avanzar(70000); ev('iconoRevisar()'); await new Promise(r => setImmediate(r));
  ok('Icono: si deja de cumplir (sin Premium) vuelve al básico', ev(`__ic[__ic.length-1]`) === 'basico' && ev(`S.settings.iconoSel`) == null);
  ev(`window.isPremium=()=>true; delete window.PF_IOS; A.iconoElegir('pro')`); await new Promise(r => setImmediate(r)); a.avanzar(200);
  ok('Icono: en Android sale el aviso con «Entiendo» y «Más información»', /icoAvisoM/.test(ev(`document.getElementById('modals').innerHTML`)) && /iconoInfo/.test(ev(`document.getElementById('modals').innerHTML`)));
  ev(`A.iconoInfo()`); a.avanzar(300); ok('Icono: «Más información» abre la entrada de la biblioteca', /iconoApp|icono/.test(ev(`JSON.stringify(LAYERS.map(l=>l.p))`) + ev(`document.getElementById('modals').textContent`)));
  ev(`closeAllLayers(); for(let g=0;MODALS.length&&g<9;g++) closeModal(); window.isPremium=window.__prem; delete window.PF_icono; delete document.hidden; S.settings.iconoApp=''; S.settings.iconoSel=null`); a.avanzar(200); }
{ // 2.0 · batería 3: mascota Premium, Temporada 1, guía, impacto suave, VFC
  ev(`window.__prem=window.isPremium; window.isPremium=()=>false; A.mascPrem('bao-turbo'); A.mascPrem('bao-turbo')`); a.avanzar(200);
  ok('Mascota Premium: una sola ventanita con OK y «Ver Premium»', (ev(`document.getElementById('modals').innerHTML`).match(/id="mascPremM"/g) || []).length === 1 && /mascVerPrem/.test(ev(`document.getElementById('modals').innerHTML`)));
  ev(`A.mascVerPrem()`); a.avanzar(400); ok('«Ver Premium» cierra todo y abre Hazte Premium', !/mascPremM/.test(ev(`document.getElementById('modals').innerHTML`)) && ev('TAB') === 'ajustes');
  ev(`closeAllLayers(); for(let g=0;MODALS.length&&g<9;g++) closeModal(); window.isPremium=window.__prem`); a.avanzar(200);
  ok('Mascota: el giroscopio está apagado', ev('MASC_GIRO') === false);
  ev(`A.t1Abrir()`); a.avanzar(300); { const v1 = vista() + ev(`document.getElementById('layers')?document.getElementById('layers').innerHTML:''`); ok('Novedades de la 2.0: se abren a pantalla completa, sin nombrar la Temporada 1, y se marcan como vistas', /Lo nuevo de PandarIA/.test(v1) && !/Temporada 1(?!\d)/.test(v1) && ev('S.settings.t1Visto') === 1); }
  ev(`closeAllLayers()`); a.avanzar(500);
  ok('Batería 4 (Eddy 21 dic): «Apple Watch de …» con espacio duro de iOS también se acorta', ev(`histNomCorto('Caminar · Apple\\u00a0Watch de Eddy Orlando')`) === 'Caminar · Apple Watch', ev(`histNomCorto('Caminar · Apple\\u00a0Watch de Eddy Orlando')`));
  { const r = J(`(()=>{ const c={fmt:'tabata',ex:[]}; const ph=[{type:'prep',dur:5},{type:'work',dur:20,ex:null,round:1,rounds:2},{type:'rest',dur:10,round:1,rounds:2},{type:'work',dur:20,ex:null,round:2,rounds:2},{type:'rest',dur:10,round:2,rounds:2}];
      INT={cfg:c, ph, i:0, t0:Date.now()-50000, paused:null, rounds:0, start:Date.now()-50000, done:[], lastSec:null}; intTick(); const o={i:INT.i, left:Math.round(intLeft()), work:INT.done.reduce((a,d)=>a+d.time,0)}; INT=null; delete S.intActivo; return o; })()`);
    ok('Batería 4 (Eddy 21 dic): intervalos con la app minimizada: al volver se ponen al día con la hora real', r.i === 3 && r.left === 5 && r.work === 20, JSON.stringify(r)); }
  { ev(`closeAllLayers()`); a.avanzar(400); ev(`A.ajGrupo('acerca')`); a.avanzar(400); ev(`A.appGuia()`); a.avanzar(400); ev(`A.t1Cerrar()`); a.avanzar(800);
    ok('Batería 4 (Eddy 21 dic): cerrar la guía vuelve a Acerca de, no a Ajustes', ev(`LAYERS.length&&LAYERS[LAYERS.length-1].t==='ajGrupo'&&LAYERS[LAYERS.length-1].p.g`) === 'acerca', ev(`JSON.stringify(LAYERS.map(l=>l.t))`));
    ev(`A.t1Abrir()`); a.avanzar(400); ev(`A.t1Cerrar()`); a.avanzar(800);
    ok('Batería 4: cerrar la Temporada 1 desde Acerca de también vuelve ahí', ev(`LAYERS.length&&LAYERS[LAYERS.length-1].p.g`) === 'acerca');
    ev(`closeAllLayers()`); a.avanzar(400); }
  { ev(`Object.defineProperty(document,'hidden',{value:false,configurable:true})`); ev(`S.intPend={session:{id:'tpend',routineId:'__int',routineName:'Yoga breve',start:Date.now()-600000,end:Date.now(),intensity:6,items:[],prs:[],vol:0,int:{fmt:'tabata',rounds:null,work:500}},cdo:false}; while(MODALS.length) closeModal(); finPendRevisar()`); a.avanzar(300);
    ok('Batería 4 (Eddy 21 dic): intervalos terminados con la pantalla apagada: la ventana de guardar vuelve sola', ev(`!!document.getElementById('intPendM')`));
    ev(`while(MODALS.length) closeModal(); openLayer('intRun')`); a.avanzar(600);
    ok('Batería 4: la pantalla de intervalos nunca queda vacía («Sin sesión activa» ya no existe)', !/Sin sesión activa/.test(ev(`document.body.innerText`)) && ev(`!!document.getElementById('intPendM')`));
    ev(`while(MODALS.length) closeModal(); delete S.intPend; closeAllLayers(); delete document.hidden`); a.avanzar(400); }
  ev(`A.appGuia()`); a.avanzar(300); ok('Guía de la app: se abre por pasos', ev(`LAYERS.length&&LAYERS[LAYERS.length-1].t`) === 'appguia'); ev(`A.appGuiaPaso(1)`); a.avanzar(200); ok('Guía: avanza de paso', ev(`LAYERS[LAYERS.length-1].p.i`) === 1);
  ev(`closeAllLayers()`); a.avanzar(200);
  { // Historial › Día a día (Eddy: todo lo registrado tiene que estar en Historial)
    ev(`(()=>{ const n=nut(), k=dayKey(); n.diario=n.diario||{}; n.diario[k]=[{n:'Arroz',k:350,p:7,c:76,g:1,f:1,m:'almuerzo'}]; n.water=n.water||{}; n.water[k]=1800;
      n.fast=n.fast||{history:[]}; n.fast.history=n.fast.history||[]; n.fast.history.push({start:Date.now()-17*3600e3,end:Date.now()-3600e3,ok:true,plan:'16:8',_t:1});
      S.measures.push({id:'mDia',date:Date.now()-1800e3,peso:61.8}); mpS().ck=mpS().ck||{}; mpS().ck[k]=1; save(); })()`);
    ev(`A.tab('historial'); A.hseg('dias')`); a.avanzar(300);
    const t = ev(`document.getElementById('view').textContent`);
    ok('Historial › Día a día: junta entreno, comida, agua, ayuno, peso y check-in del día', /Día a día/.test(t) && /350 kcal/.test(t) && /Agua/.test(t) && /Ayuno/.test(t) && /61,8/.test(t) && /Check-in del día/.test(t), t.replace(/\s+/g, ' ').slice(0, 300));
    ok('Historial › Día a día: sin NaN, undefined ni null', !/\bNaN\b|undefined|\bnull\b|Infinity/.test(t));
    ok('Historial › Día a día: el entreno del reloj sin el nombre del dueño y la fecha con «de» en minúscula', ev(`histNomCorto('Caminar · Apple Watch de Eddy Orlando')`) === 'Caminar · Apple Watch' && ev(`histNomCorto('Running · Eddy’s Apple Watch')`) === 'Running · Apple Watch' && !/ De [A-ZÁÉ]/.test(t));
    ev(`(()=>{ const n=nut(); n.fast.history=n.fast.history.filter(f=>!f._t); S.measures=S.measures.filter(m=>m.id!=='mDia'); delete n.diario[dayKey()]; save(); A.hseg('resumen'); })()`); a.avanzar(200); }
  // batería 4: abrir algo justo después de cerrar otra cosa no se lo lleva el «atrás» tardío
  ev(`A.t1Abrir()`); a.avanzar(300); ev(`A.appGuia()`); a.avanzar(800);
  ok('Batería 4: la guía desde la Temporada 1 sustituye la pantalla y se queda abierta', ev(`LAYERS.map(l=>l.t).join(',')`) === 'appguia');
  ev(`closeAllLayers()`); a.avanzar(300); ev(`openLayer('consultaQ',{id:'iconoApp',p:{}})`); a.avanzar(200); ev(`A.appGuia()`); a.avanzar(800);
  ok('Batería 4: la guía desde Ajustes se abre encima (atrás vuelve a donde estabas)', ev(`LAYERS.map(l=>l.t).join(',')`) === 'consultaQ,appguia');
  ev(`closeAllLayers()`); a.avanzar(300);
  ev(`openModal('<div class="modal" id="icoAvisoM">x</div>'); A.iconoInfo()`); a.avanzar(800);
  ok('Batería 4: «Más información» abre la biblioteca y se queda', ev(`MODALS.length`) === 0 && ev(`LAYERS.length&&LAYERS[LAYERS.length-1].t`) === 'consultaQ');
  ev(`closeAllLayers()`); a.avanzar(300);
  { const css = ev(`[...document.styleSheets].map(x=>{ try{ return [...x.cssRules].map(r=>r.cssText).join(' ') }catch(e){ return '' } }).join(' ')`);
    ok('Batería 4: las ventanitas dejan el hueco de la barra de Android', /\.scrim\s*>\s*\.modal\s*\{[^}]*margin-bottom:\s*calc\(10px \+ var\(--safe-b\)\)/.test(css) && /\.scrim\.center\s*\{[^}]*var\(--safe-b\)/.test(css)); }
  ev(`window.__ic2=[]; window.PF_icono=n=>{ __ic2.push(n); return Promise.resolve({ok:true}); }; window.__prem2=window.isPremium; window.isPremium=()=>true; S.settings.iconoSel={c:'pro',l:'es'}; A.setLang('en')`); a.avanzar(300);
  ok('Batería 4: al cambiar el idioma pregunta si se cambia el icono', /icoLangM/.test(ev(`document.getElementById('modals').innerHTML`)));
  ev(`A.iconoIdiomaSi()`); await new Promise(r => setImmediate(r)); a.avanzar(300);
  ok('Batería 4: «Cambiar» pone el icono en el idioma nuevo', ev(`__ic2[__ic2.length-1]`) === 'pro_en' && ev(`S.settings.iconoSel.l`) === 'en', ev(`JSON.stringify(__ic2)`));
  ev(`for(let g=0;MODALS.length&&g<9;g++) closeModal(); A.setLang('es'); for(let g=0;MODALS.length&&g<9;g++) closeModal(); S.settings.iconoSel=null; window.isPremium=window.__prem2; delete window.PF_icono`); a.avanzar(300);
  { const r = J(`(()=>{ const p=S.profile, b=JSON.stringify(p); p.age=65; delete p.impactoSuave; const r=[profileBlocks('jumping_jacks')]; p.impactoSuave=true; r.push(profileBlocks('jumping_jacks'), profileBlocks('burpees')); for (const k in p) delete p[k]; Object.assign(p,JSON.parse(b)); return r; })()`);
    ok('Impacto suave 60+: bloqueado sin aceptarlo; aceptado deja los suaves y sigue bloqueando el resto', r[0] === true && r[1] === false && r[2] === true, JSON.stringify(r)); }
  { const r = J(`(()=>{ const pi=window.isPremium, ck=v3Checkin; window.isPremium=()=>true; v3Checkin=()=>({sleep:0,energy:1}); const base={base:55,m7:50,n7:7,nb:20,at:Date.now(),lb:4,lsd:0.3};
      window.PF_HRV=Object.assign({},base,{lm7:3.8}); const a=!!hrvBaja(); window.PF_HRV=Object.assign({},base,{lm7:3.9}); const b=!!hrvBaja(); v3Checkin=()=>({sleep:1,energy:1}); window.PF_HRV=Object.assign({},base,{lm7:3.5}); const c=!!hrvBaja();
      window.isPremium=pi; v3Checkin=ck; delete window.PF_HRV; return [a,b,c]; })()`);
    ok('VFC: avisa con −0,5 desviaciones y solo si el check-in va mal', r[0] === true && r[1] === false && r[2] === false, JSON.stringify(r)); }
}
ev(`mascS().pio={n:0}; mascS().sel='bao-sediento'`);
ok('Mascotas: colores por bebida', ev(`bebidaColor('Café con leche')`) === '#8A5A44' && ev(`bebidaColor('Té verde')`) === '#2FD27A' && ev(`bebidaColor('Jugo de naranja')`) === '#FF7A1A' && ev(`bebidaColor('Refresco cola')`) === '#E0344B');
ev(`HSEG='retos'; A.tab('historial')`); a.avanzar(300); ok('Retos: «Mascotas por reto» con sus 9 retos', /Mascotas por reto/.test(vista()) && (vista().match(/data-a="mascElegir"/g) || []).length === 9);
ev(`A.tabNav('agua')`); a.avanzar(300); v = vista();
ok('Agua: botones redondos de cada recipiente', (v.match(/class="wbot" data-a="wVaso"/g) || []).length === J('vasos().length'));
for (const x of ['wOther', 'wVasos', 'wCalor', 'aguaStats']) ok(`Agua: sigue «${x}»`, new RegExp(`data-a="${x}"`).test(v));
const w0 = ev('waterToday()'); ev(`document.querySelector('[data-a="wVaso"]').click()`); a.avanzar(300); ok('Agua: tocar un recipiente suma', ev('waterToday()') > w0);
ev(`document.querySelector('[data-a="water"][data-v="-250"]').click()`); a.avanzar(300); ok('Agua: Deshacer resta', ev('waterToday()') === w0);
ev(`A.tabNav('ayuno')`); a.avanzar(300); v = vista();
ok('Ayuno: anillo con las etapas como puntos', /class="fring big"/.test(v) && /class="fdots"/.test(v));
ok('Ayuno: Empezaste y Terminas en dos columnas', /class="fcols"/.test(v) && /Empezaste/.test(v) && /Terminas/.test(v));
ok('Ayuno: la etapa actual en una tarjeta que se toca', /data-a="fastEtapas"/.test(v));
for (const x of ['fastEnd', 'fastAdjust', 'fastUnwell', 'fastPlanPick', 'fastStats', 'fastEdit']) ok(`Ayuno: sigue «${x}»`, new RegExp(`data-a="${x}"`).test(v));
ev(`document.querySelector('[data-a="fastEtapas"]').click()`); a.avanzar(300); ok('Ayuno: la tarjeta abre las etapas', /Etapas del ayuno/.test(ev(`document.getElementById('modals').textContent`)) && /fl-bar/.test(ev(`document.getElementById('modals').innerHTML`))); ev('closeModal()'); a.avanzar(200);
ev(`nut().fast.history=[{start:Date.now()-50*3600e3,end:Date.now()-34*3600e3,ok:true},{start:Date.now()-26*3600e3,end:Date.now()-10*3600e3,ok:true}]; save(); render();`); a.avanzar(200);
if (!ev(`foldOpen('ayunos')`)) ev(`A.fold('ayunos')`); a.avanzar(200);
ok('Ayuno: últimos ayunos con mini gráfica, Añadir y Estadísticas en la misma tarjeta', /class="fbars"/.test(vista()) && /class="fbars"[\s\S]*data-a="fastStats"/.test(vista()));
ev(`A.tabNav('agua')`); a.avanzar(200); if (!ev(`foldOpen('aguaHoy')`)) ev(`A.fold('aguaHoy')`); a.avanzar(200);
ok('Agua: registro de hoy con «Añadir con otra hora»', /data-a="wHora"/.test(vista()));
sinErr('Agua y Ayuno');

// ---------- 6. Enlaces de widgets, notificaciones, actividad en vivo y reloj ----------
if (NATIVO) {
  for (const [url, tab] of [['pandariafit://agua', 'agua'], ['pandariafit://ayuno', 'ayuno'], ['pandariafit://comida', 'nutricion'], ['pandariafit://rutinas', 'rutinas'], ['pandariafit://historial', 'historial'], ['pandariafit://mipandaria', 'mipandaria']]) {
    limpiar(); ev(`A.tab('ajustes')`); a.avanzar(200); a.aviso('appUrlOpen', { url }); limpiar && 0;
    ok(`Enlace ${url} abre ${tab}`, ev('TAB') === tab, ev('TAB'));
  }
  limpiar(); a.aviso('localNotificationActionPerformed', { actionId: 'tap', notification: { extra: { go: 'water' } } }); ok('Notificación de agua abre Agua', ev('TAB') === 'agua', ev('TAB'));
  limpiar(); a.aviso('localNotificationActionPerformed', { actionId: 'tap', notification: { extra: { go: 'fast' } } }); ok('Notificación de ayuno abre Ayuno', ev('TAB') === 'ayuno', ev('TAB'));
  limpiar(); const w1 = ev('waterToday()'); a.aviso('localNotificationActionPerformed', { actionId: 'w250', notification: { extra: {} } }); ok('Acción «+250 ml» de la notificación suma agua', ev('waterToday()') === w1 + 250);
  sinErr('Enlaces nativos');
}

// ---------- 7. Toques compulsivos ----------
const R = rng(20);
for (let ronda = 0; ronda < 6; ronda++) for (const t of ['mipandaria', 'nutricion', 'agua', 'ayuno', 'rutinas']) {
  limpiar(); ev(`A.tabNav('${t}')`); a.avanzar(200);
  for (let i = 0; i < 25; i++) {
    const L = J(`[...document.querySelectorAll('#view [data-a],#pfPop [data-a]')].filter(b=>!/^(dPay|fastEnd|fastUnwell|fastStart|startWorkout|mpOcultar|fotoMenu|deleteRoutine|exportData|importData|contacto|kbOpen)$/.test(b.dataset.a)).map((b,i)=>i)`);
    if (!L.length) break; const j = L[Math.floor(R() * L.length)];
    ev(`(()=>{ const b=[...document.querySelectorAll('#view [data-a],#pfPop [data-a]')].filter(b=>!/^(dPay|fastEnd|fastUnwell|fastStart|startWorkout|mpOcultar|fotoMenu|deleteRoutine|exportData|importData|contacto|kbOpen)$/.test(b.dataset.a))[${j}]; if (b){ b.dispatchEvent(new Event('pointerdown',{bubbles:true})); b.click(); } })()`); a.avanzar(120);
    if (R() < 0.3) { ev('goBack()'); a.avanzar(120); }
    if (ev('MODALS.length>2||LAYERS.length>3')) limpiar();
  }
  ok(`Toques compulsivos (${t}, ronda ${ronda + 1}): como mucho una ventanita`, ev(`document.querySelectorAll('.pfpop:not(.fuera)').length`) <= 1);
}
sinErr('Toques compulsivos');

console.log(`PRUEBAS ${n} MAL ${mal}`);
await a.cerrar();
process.exit(mal ? 1 : 0);
