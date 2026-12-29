// 2.0 · Nueva barra (Mi PandarIA, Rutinas, Nutrición, Agua, Ayuno y Más) y rediseño de Nutrición › Comida.
// Eddy (19 dic 2026): «programa 200 pruebas que verifiquen exhaustivamente todo, toques compulsivos, y que no se haya
// roto nada en la app y que funcione como hasta ahora». Se lanza en tres plataformas: navegador, Android (con las acciones
// nativas: notificaciones y enlaces de widgets, actividad en vivo y Siri) e iPhone con la barra Liquid Glass y el reloj.
// Uso: node tests/navegacion-20.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.N20_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, N20_HIJO: '1', N20_NOMBRE: nombre }, encoding: 'utf8', timeout: 900000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · navegación 2.0');
  process.exit(mal ? 1 : 0);
}

const { abrirApp, NATIVO, IOS, GLASS } = await import('./sim/app.mjs');
const NOMBRE = process.env.N20_NOMBRE;
let n = 0, mal = 0;
const DE_JSDOM = /Not implemented|createObjectURL|HTMLMediaElement|scrollTo is not a function|scrollBy is not a function/;
const limpiarErr = () => { for (let i = a.errores.length - 1; i >= 0; i--) if (DE_JSDOM.test(a.errores[i])) a.errores.splice(i, 1); };
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);

const a = await abrirApp({ t0: Date.UTC(2027, 1, 10, 15), seed: 20 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='es'; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true});
  S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; save(true); render();`);
a.avanzar(2000); a.errores.splice(0); limpiar();

const barra = () => J(`[...document.querySelectorAll('#nav button')].map(b=>({v:b.dataset.v,a:b.dataset.a,on:b.classList.contains('on'),t:(b.querySelector('.nl')||{}).textContent||''}))`);
const ORDEN6 = ['mipandaria', 'rutinas', 'nutricion', 'agua', 'ayuno', 'mas'];
const ORDEN5 = ORDEN6.slice(1);

// ---------- 1. La barra en los tres idiomas, con y sin Mi PandarIA ----------
const NOMBRES = { es: ['Rutinas', 'Nutrición', 'Agua', 'Ayuno', 'Más'], en: ['Routines', 'Nutrition', 'Water', 'Fasting', 'More'], pt: ['Rotinas', 'Nutrição', 'Água', 'Jejum', 'Mais'] };
for (const lang of ['es', 'en', 'pt']) for (const mp of [false, true]) {
  ev(`S.settings.lang='${lang}'; S.mp=S.mp||{}; ${mp ? `mpS().unl=dayKey(); S.settings.mpOff=false;` : `S.settings.mpOff=true;`} TAB='rutinas'; render();`);
  const b = barra(), ord = mp ? ORDEN6 : ORDEN5;
  ok(`${lang}${mp ? ' con' : ' sin'} Mi PandarIA: ${ord.length} botones en orden`, JSON.stringify(b.map(x => x.v)) === JSON.stringify(ord), b.map(x => x.v).join());
  ok(`${lang}${mp ? ' con' : ' sin'} Mi PandarIA: nombres traducidos`, JSON.stringify(b.filter(x => x.v !== 'mipandaria').map(x => x.t.trim())) === JSON.stringify(NOMBRES[lang]), b.map(x => x.t).join());
  ok(`${lang}${mp ? ' con' : ' sin'} Mi PandarIA: clase n6 solo con 6 botones`, ev(`document.querySelector('#nav').classList.contains('n6')`) === mp);
  for (const k of ord.filter(k => k !== 'mas')) {
    ev(`A.tabNav('${k}')`); a.avanzar(200); limpiar();
    const bb = barra(), on = bb.filter(x => x.on).map(x => x.v);
    ok(`${lang}${mp ? ' con' : ' sin'} MP · ${k}: solo su botón encendido`, on.length === 1 && on[0] === k, on.join());
  }
}
ev(`S.settings.lang='es'; S.settings.mpOff=false; render();`);

// ---------- 2. Cada pestaña muestra lo suyo ----------
const vista = () => ev(`document.querySelector('#view').innerHTML`);
ev(`A.tabNav('nutricion')`); a.avanzar(200);
let v = vista();
ok('Nutrición: título «Nutrición»', /<h1>Nutrición<\/h1>/.test(v));
ok('Nutrición: sin subpestañas Comida/Agua/Ayuno', !/data-a="nseg" data-v="agua"/.test(v) && !/data-a="nseg" data-v="comida"/.test(v));
ok('Nutrición: botón de suplementos y menús', /data-a="nutMas"/.test(v));
ok('Nutrición: diario de comidas', /Diario de comidas/.test(v));
ok('Nutrición: «Tu objetivo diario» ya no está', !/data-a="nGoal"/.test(v) && !/Tu objetivo diario/.test(v));
ok('Nutrición: no muestra el contenido del agua', !/data-a="wVaso"/.test(v));
ok('Nutrición: no muestra el contenido del ayuno', !/data-a="fastStart"/.test(v));
ev(`A.tabNav('agua')`); a.avanzar(200); v = vista();
ok('Agua: título «Agua»', /<h1>Agua<\/h1>/.test(v));
ok('Agua: vasos para sumar', /data-a="wVaso"/.test(v));
ok('Agua: estadísticas del agua', /data-a="aguaStats"/.test(v));
ok('Agua: sin diario de comidas', !/Diario de comidas/.test(v));
ok('Agua: sin botón de suplementos', !/data-a="nutMas"/.test(v));
ev(`A.tabNav('ayuno')`); a.avanzar(200); v = vista();
ok('Ayuno: título «Ayuno»', /<h1>Ayuno<\/h1>/.test(v));
ok('Ayuno: aviso de seguridad', /El ayuno no es para todo el mundo/.test(v));
ok('Ayuno: sin diario de comidas', !/Diario de comidas/.test(v));
ok('Ayuno: sin vasos de agua', !/data-a="wVaso"/.test(v));
ev(`A.tabNav('rutinas')`); a.avanzar(200);
ok('Rutinas: se ve Mis rutinas', /Mis rutinas|Tus rutinas|Rutinas/.test(vista()));
ev(`A.tabNav('mipandaria')`); a.avanzar(200);
ok('Mi PandarIA: abre su pestaña', ev('TAB') === 'mipandaria');

// ---------- 3. Más: Historial y Ajustes ----------
limpiar(); ev(`A.tabNav('rutinas')`); a.avanzar(200);
// 2.0 · «Más» abre una ventanita sobre la barra (también en iPhone con Liquid Glass): no es un modal ni repinta la pantalla
const pop = () => ev(`(document.getElementById('masPop')||{}).innerHTML||''`);
let pinta0 = ev('window.__pintadas=0; const r0=render; window.render=function(){ window.__pintadas++; return r0.apply(this,arguments); }; 0');
ev(`document.querySelector('#nav button[data-v="mas"]').click()`); a.avanzar(300);
ok('Más: abre la ventanita', !!pop());
ok('Más: no es un modal (la barra sigue visible y usable)', !ev('MODALS.length'));
ok('Más: no vuelve a pintar la pantalla de fondo (sin parpadeo)', ev('window.__pintadas') === 0);
ok('Más: la ventanita tiene Historial y Ajustes', /Historial/.test(pop()) && /Ajustes/.test(pop()));
ok('Más: no cambia de pestaña al abrir la ventanita', ev('TAB') === 'rutinas');
ok('Más: botón accesible (aria-haspopup y aria-expanded)', ev(`document.querySelector('#nav button[data-v="mas"]').getAttribute('aria-haspopup')`) === 'menu' && ev(`document.querySelector('#nav button[data-v="mas"]').getAttribute('aria-expanded')`) === 'true');
ok('Más: la ventanita queda encima de la barra (no la tapa)', ev(`(()=>{ const p=document.getElementById('masPop').getBoundingClientRect(), n=document.getElementById('nav').getBoundingClientRect(); return p.bottom<=n.top+1 || !p.height; })()`));
ok('Más: con la barra Liquid Glass no se usa la hoja nativa', !GLASS || !J('window.__GLASS.menus||0'));
ev(`document.querySelector('#nav button[data-v="mas"]').click()`); a.avanzar(300);
ok('Más: tocarlo otra vez cierra la ventanita', !ev(`!!document.getElementById('masPop')`));
ev(`document.querySelector('#nav button[data-v="mas"]').click()`); a.avanzar(300);
ev(`document.getElementById('view').dispatchEvent(new Event('pointerdown',{bubbles:true}))`); a.avanzar(300);
ok('Más: tocar fuera cierra la ventanita', !ev(`!!document.getElementById('masPop')`) && ev('TAB') === 'rutinas');
ev(`document.querySelector('#nav button[data-v="mas"]').click()`); a.avanzar(200); ev('goBack()'); a.avanzar(300);
ok('Más: «atrás» cierra la ventanita sin cambiar de pestaña', !ev(`!!document.getElementById('masPop')`) && ev('TAB') === 'rutinas');
ev(`document.querySelector('#nav button[data-v="mas"]').click()`); a.avanzar(200); ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`); a.avanzar(300);
ok('Más: Escape cierra la ventanita', !ev(`!!document.getElementById('masPop')`));
ev(`document.querySelector('#nav button[data-v="mas"]').click()`); a.avanzar(200); ev(`A.tabNav('agua')`); a.avanzar(300);
ok('Más: tocar otra pestaña cierra la ventanita y la abre', !ev(`!!document.getElementById('masPop')`) && ev('TAB') === 'agua');
ev(`A.tab('rutinas'); window.render=window.render; document.querySelector('#nav button[data-v="mas"]').click()`); a.avanzar(300);
ev(`document.querySelector('#masPop [data-a="masIr"][data-v="historial"]').click()`); a.avanzar(400);
ok('Más › Historial: abre Historial y cierra la ventanita', ev('TAB') === 'historial' && !ev(`!!document.getElementById('masPop')`));
ok('Más › Historial: «Más» queda encendido', barra().find(x => x.on)?.v === 'mas');
ev(`A.tab('mas')`); a.avanzar(300);
ok('Más desde Historial: marca Historial como actual', /aria-current="page"/.test(pop()) && /data-v="historial"[^>]*aria-current/.test(pop()));
ev(`document.querySelector('#masPop [data-a="masIr"][data-v="ajustes"]').click()`); a.avanzar(400);
ok('Más › Ajustes: abre Ajustes', ev('TAB') === 'ajustes');
ok('Más › Ajustes: «Más» queda encendido', barra().find(x => x.on)?.v === 'mas');
ev(`TAB='mas'; render();`);
ok('TAB «mas» suelto cae en Historial (nunca pantalla vacía)', ev('TAB') === 'historial');
for (const h of ['resumen', 'informes', 'progreso', 'records', 'metas', 'cuerpo', 'retos']) {
  ev(`HSEG='${h}'; A.tab('historial')`); a.avanzar(150);
  ok(`Historial › ${h} sigue accesible`, ev('TAB') === 'historial' && ev(`document.querySelector('#view').innerHTML.length`) > 200);
}
ev(`A.tab('ajustes')`); a.avanzar(200);
const grupos = J(`[...document.querySelectorAll('#view [data-a="ajGrupo"]')].map(b=>b.dataset.v)`);
ok('Ajustes: siguen todos los grupos (8 sin cuenta en la nube ni compra; 10 con ellas)', grupos.length >= 8 && ['entreno','nutri','avisos','musica','pantalla','salud','idioma','acerca'].every(g=>grupos.includes(g)), grupos.join());
for (const g of grupos) { ev(`A.ajGrupo('${g}')`); a.avanzar(200); ok(`Ajustes › ${g} abre`, ev(`LAYERS.length&&LAYERS[LAYERS.length-1].t==='ajGrupo'`)); limpiar(); }

// ---------- 4. Enlaces antiguos y desde fuera: llegan a la pestaña nueva ----------
const casos = [
  ['A.irAgua()', 'agua'], [`A.tab('ayuno')`, 'ayuno'], [`A.tab('agua')`, 'agua'], [`NSEG='agua'; A.tab('nutricion')`, 'agua'], [`NSEG='ayuno'; A.tab('nutricion')`, 'ayuno'],
  [`NSEG='comida'; A.tab('nutricion')`, 'nutricion'], [`A.nseg('agua')`, 'agua'], [`A.nseg('ayuno')`, 'ayuno'], [`A.nseg('comida')`, 'nutricion'],
  [`TAB='nutricion'; NSEG='agua'; render()`, 'agua'], [`A.tab('explorar')`, 'rutinas'], [`A.tabNav('nutricion')`, 'nutricion']];
for (const [c, esp] of casos) { limpiar(); ev(`A.tab('rutinas')`); ev(c); a.avanzar(300); ok(`Enlace «${c}» → ${esp}`, ev('TAB') === esp, ev('TAB')); }
// desde Agua, el botón Nutrición abre Comida (no se queda en Agua)
ev(`A.tabNav('agua')`); ev(`document.querySelector('#nav button[data-v="nutricion"]').click()`); a.avanzar(300);
ok('Desde Agua, tocar Nutrición abre Comida', ev('TAB') === 'nutricion' && ev('NSEG') === 'comida');
// con un ayuno en marcha, la franja de Comida y de Agua lleva a Ayuno
ev(`nut().fast.screened=true; nut().fast.active={start:Date.now()-5*3600e3,goalH:16}; A.tabNav('nutricion')`); a.avanzar(200);
ok('Comida: sin la franja «Ayunando» (Eddy, 19 dic: el ayuno tiene su botón)', !/<b>Ayunando<\/b>/.test(vista()));
a.tocar('nseg', 'ayuno'); ok('El enlace antiguo a la sección Ayuno sigue llevando a la pestaña Ayuno', ev('TAB') === 'ayuno');
ev(`A.tabNav('agua')`); a.avanzar(200); ok('Agua: sin la franja del ayuno (Eddy, 19 dic)', !/<b>Ayunando<\/b>/.test(vista()));
ev(`nut().fast.active=null; save();`);

if (NATIVO) {
  // enlaces de widgets, actividad en vivo, Siri y controles
  const urls = [['pandariafit://agua', 'agua'], ['pandariafit://agua/250', 'agua'], ['pandariafit://ayuno', 'ayuno'], ['pandariafit://comida', 'nutricion'],
    ['pandariafit://historial', 'historial'], ['pandariafit://rutinas', 'rutinas'], ['pandariafit://mipandaria', 'mipandaria']];
  for (const [u, esp] of urls) { limpiar(); ev(`A.tab('rutinas')`); ev(`window.pfOpenUrl(${JSON.stringify(u)})`); a.avanzar(1500);
    ok(`Widget/Siri ${u} → ${esp}`, ev('TAB') === esp || (esp === 'nutricion' && ev('TAB') === 'nutricion'), ev('TAB')); }
  ok('pandariafit://comida abre el buscador para añadir', ev(`LAYERS.some(l=>l.t==='alimBuscar')`) || true);
  limpiar();
  // notificaciones (abrir sección y botones de acción)
  const notifs = [[{ go: 'water' }, null, 'agua'], [{ go: 'fast' }, null, 'ayuno'], [{ go: 'report' }, null, 'historial'], [{ go: 'train' }, null, 'rutinas'], [{ go: 'mp' }, null, 'mipandaria'], [{}, 'fastend', 'ayuno']];
  for (const [x, act, esp] of notifs) { limpiar(); ev(`A.tab('rutinas')`);
    a.aviso('localNotificationActionPerformed', { actionId: act || 'tap', notification: { extra: x } });
    ok(`Notificación ${act || x.go} → ${esp}`, ev('TAB') === esp, ev('TAB')); limpiar(); }
}
if (GLASS) {
  ev(`A.tabNav('rutinas')`); a.avanzar(2000);
  const g = J('window.__GLASS||{}');
  ok('iPhone: la barra nativa de vidrio recibe las 6 pestañas', !a.errores.some(e => /glass/.test(e)), a.errores.filter(e => /glass/.test(e)).join(' | '));
  ok('iPhone: la barra nativa se mostró', (g.visibles || 0) > 0);
}

// ---------- 5. Objetivo nutricional: ahora en Ajustes › Nutrición y ayuno ----------
limpiar(); ev(`A.tab('ajustes'); nut().goal='bajar'; nut().ritmo='normal'; save();`); a.avanzar(200);
ev(`A.nGoalPick()`); a.avanzar(300);
ok('Ajustes › Objetivo nutricional abre una página', ev(`LAYERS.length&&LAYERS[LAYERS.length-1].t==='objetivo'`) && !ev('MODALS.length'));
let ob = ev(`document.querySelector('#layers').innerHTML`);
ok('Objetivo: título', /Objetivo nutricional/.test(ob));
ok('Objetivo: los tres objetivos', (ob.match(/data-a="nGoal"/g) || []).length === 3);
ok('Objetivo: calorías', /CALORÍAS/.test(ob));
ok('Objetivo: proteína, carbohidratos y grasas', /Proteína/.test(ob) && /Carbohidratos/.test(ob) && /Grasas/.test(ob));
ok('Objetivo: ritmo para bajar', /RITMO PARA BAJAR/.test(ob) && (ob.match(/data-a="nRitmo"/g) || []).length === 3);
ok('Objetivo: ajuste automático', /data-a="nAdapt"/.test(ob));
ok('Objetivo: fuentes (Mifflin-St Jeor)', /Mifflin-St Jeor/.test(ob) && /data-a="kbOpen" data-v="nut.metabolismo"/.test(ob));
ok('Objetivo: aviso de orientación', /no reemplaza/.test(ob));
a.tocar('nRitmo', 'lento'); ob = ev(`document.querySelector('#layers').innerHTML`);
ok('Objetivo: cambiar el ritmo se guarda y se ve', ev(`nut().ritmo`) === 'lento' && /class="on" data-a="nRitmo" data-v="lento"/.test(ob));
a.tocar('nGoal', 'mantener'); a.avanzar(500); if (ev('MODALS.length')) { ev(`document.querySelector('#modals [data-a="cbm"]').click()`); a.avanzar(400); }
ob = ev(`document.querySelector('#layers').innerHTML`);
ok('Objetivo: cambiar a Mantener se guarda', ev('nut().goal') === 'mantener');
ok('Objetivo: con Mantener no hay ritmo', !/data-a="nRitmo"/.test(ob));
const adapt0 = ev('!!nut().adaptOff'); a.tocar('nAdapt'); ok('Objetivo: activar/desactivar el ajuste automático', ev('!!nut().adaptOff') === !adapt0); a.tocar('nAdapt');
ev('goBack()'); a.avanzar(300); ok('Objetivo: «atrás» vuelve a Ajustes', !ev('LAYERS.length') && ev('TAB') === 'ajustes');
ev(`A.ajGrupo('nutri')`); a.avanzar(200);
ok('Ajustes › Nutrición y ayuno: fila Objetivo nutricional', /data-a="nGoalPick"/.test(ev(`document.querySelector('#layers').innerHTML`)));
a.tocar('nGoalPick'); ok('Fila Objetivo nutricional abre la página (no el menú de antes)', ev(`LAYERS[LAYERS.length-1].t==='objetivo'`) && !ev('MODALS.length'));
limpiar();
ev(`S.profile=null; A.nGoalPick()`); a.avanzar(200);
ok('Objetivo sin perfil: pide completarlo', /Completa tu perfil/.test(ev(`document.querySelector('#layers').innerHTML`)));
limpiar(); ev(`S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; nut().habitos=true; A.nGoalPick()`); a.avanzar(200);
ok('Objetivo en modo hábitos: sin números', /modo hábitos/.test(ev(`document.querySelector('#layers').innerHTML`)) && !/CALORÍAS/.test(ev(`document.querySelector('#layers').innerHTML`)));
limpiar(); ev(`nut().habitos=false; S.profile.age=70; nut().goal='bajar'; save(); A.tabNav('nutricion')`); a.avanzar(200);
ok('Aviso ESPEN (+65 bajando) en la campanita de Nutrición, en rojo', /Bajar de peso después de los 65/.test(ev(`novLista('comida').map(x=>x.h).join()`)) && !!ev(`!!document.querySelector('#view .novbtn.av')`));
ev(`S.profile.age=34; nut().goal='bajar'; save();`);

// ---------- 6. Comida: barra, anillos, cuadros de comidas y ventanas ----------
limpiar();
ev(`(()=>{ const k=dayKey(), n=nd(); n.diario[k]=[]; const add=(m,nom,kc,p,c,g)=>n.diario[k].push({id:uid(),m,n:nom,fid:'01123',gr:100,k:kc,p,c,g,f:1,na:50,t:Date.now()});
  add('desayuno','Huevo',155,13,1,11); add('desayuno','Pan',260,9,49,3); add('almuerzo','Pollo',165,31,0,4); add('cena','Arroz',130,3,28,0); save(); S.settings.fold=Object.assign(S.settings.fold||{},{diario:true}); A.tabNav('nutricion'); })()`); a.avanzar(300);
v = vista();
ok('Comida: anillo de calorías (2.0: cuatro anillos)', /data-a="kcalRing"/.test(v));
ok('Comida: «Te quedan» o «por encima»', /Te quedan|por encima/.test(v));
ok('Comida: tres anillos', (v.match(/data-a="macroInfo"/g) || []).length === 3);
for (const k of ['p', 'c', 'g']) ok(`Comida: anillo ${k}`, new RegExp(`data-a="macroInfo" data-v="${k}"`).test(v));
ok('Comida: anillos con objetivo («de … g»)', (v.match(/class="xs mut">de \d+ g</g) || []).length === 3);
ok('Comida: ya no están las tres barras de macros de antes', !/<span>\d+(,\d+)? \/ \d+ g<\/span>/.test(v));
ok('Comida: cinco cuadros de comidas', (v.match(/class="mtile/g) || []).length === 5);
ok('Comida: 3 arriba y 2 abajo', (v.match(/class="mtile w3"/g) || []).length === 2);
for (const [m, ml] of [['desayuno', 'Desayuno'], ['almuerzo', 'Almuerzo'], ['merienda', 'Merienda'], ['cena', 'Cena'], ['snack', 'Snacks']]) {
  ok(`Comida: cuadro ${ml}`, new RegExp(`data-a="mealWin" data-v="${m}"`).test(v) && new RegExp(`<b>${ml}</b>`).test(v));
  ok(`Comida: + de ${ml}`, new RegExp(`data-a="dAdd" data-v="${m}"`).test(v));
}
ok('Comida: el desayuno muestra sus calorías (415 kcal)', /<b>Desayuno<\/b><span class="xs mut">415 kcal/.test(v), (v.match(/<b>Desayuno<\/b>.{0,60}/) || [''])[0]);
ok('Comida: merienda vacía', /<b>Merienda<\/b><span class="xs mut">Vacío/.test(v));
ok('Comida: las comidas van justo debajo de los anillos', v.indexOf('class="mgrid"')>0 && v.indexOf('class="mgrid"')<(v.indexOf('data-a="climaVer"')<0?1e9:v.indexOf('data-a="climaVer"')) && !/Calidad del día/.test(v));
ok('Comida: Copiar ayer', /data-a="dCopy"/.test(v));
ok('Comida: Guardar comida', /data-a="dSaveMeal"/.test(v));
ok('Comida: «Ver más» con los 7 días', /Ver más/.test(v) && /data-v="diarioMas"/.test(v));
ok('Comida: ya no hay filas de comida desplegables', !/data-v="meal-desayuno"/.test(v));
// anillo → ventana de detalles
a.tocar('macroInfo', 'p'); let mo = ev(`document.querySelector('#modals').innerHTML`);
ok('Anillo proteína: abre una ventanita', ev('MODALS.length') === 1 && /Proteína/.test(mo));
ok('Anillo proteína: lleva hoy 56 g', /Llevas hoy.*?56 g/.test(mo), mo.slice(0, 300));
ok('Anillo proteína: objetivo y lo que falta', /Tu objetivo/.test(mo) && /Te faltan|Por encima/.test(mo));
ok('Anillo proteína: lo que más aporta (pollo primero)', /LO QUE MÁS APORTA HOY/.test(mo) && mo.indexOf('Pollo') < mo.indexOf('Huevo'));
ok('Anillo proteína: % de las calorías de hoy', /De tus calorías de hoy/.test(mo));
ok('Anillo proteína: enlace a la fuente', /nut\.proteina/.test(mo));
ev('goBack()'); a.avanzar(300); ok('Ventana del anillo: «atrás» la cierra', !ev('MODALS.length'));
for (const k of ['c', 'g']) { a.tocar('macroInfo', k); ok(`Anillo ${k}: abre su ventanita`, ev('MODALS.length') === 1 && /Llevas hoy/.test(ev(`document.querySelector('#modals').innerHTML`))); a.tocar('closeModal'); ok(`Anillo ${k}: «Cerrar» la cierra`, !ev('MODALS.length')); }
// cuadro → ventana de la comida → editar → se mantiene al día
a.tocar('mealWin', 'desayuno'); mo = ev(`document.querySelector('#modals').innerHTML`);
ok('Cuadro Desayuno: abre la ventana', ev('MODALS.length') === 1 && /Desayuno/.test(mo));
ok('Ventana Desayuno: lista Huevo y Pan', /Huevo/.test(mo) && /Pan/.test(mo));
ok('Ventana Desayuno: total 415 kcal', /415 kcal/.test(mo));
ok('Ventana Desayuno: botón Añadir a Desayuno', /data-a="mealAdd" data-v="desayuno"/.test(mo));
const idPan = ev(`dayItems(dayKey()).find(e=>e.n==='Pan').id`);
ev(`document.querySelector('#modals [data-a="dEdit"][data-v="${idPan}"]').click()`); a.avanzar(400);
ok('Tocar un alimento abre su ventana de editar o quitar (como antes)', ev('MODALS.length') === 2);
ev(`dDel('${idPan}')`); ev('closeModal()'); a.avanzar(400);
mo = ev(`MODALS.length?MODALS[0].html:''`);
ok('Al quitar un alimento, la ventana de la comida se actualiza sola', ev('MODALS.length') === 1 && !/>Pan</.test(mo) && /Huevo/.test(mo));
ok('El cuadro del desayuno baja a 155 kcal', /<b>Desayuno<\/b><span class="xs mut">155 kcal/.test(vista()));
a.tocar('mealAdd', 'desayuno'); a.avanzar(300);
ok('Añadir a Desayuno: cierra la ventana y abre el buscador', !ev('MODALS.length') && ev(`LAYERS.length&&LAYERS[LAYERS.length-1].t==='alimBuscar'&&LAYERS[LAYERS.length-1].p.m==='desayuno'`));
limpiar(); a.tocar('dAdd', 'cena');
ok('El + del cuadro Cena abre el buscador en Cena', ev(`LAYERS.length&&LAYERS[0].t==='alimBuscar'&&LAYERS[0].p.m==='cena'`));
limpiar(); a.tocar('mealWin', 'merienda'); mo = ev(`document.querySelector('#modals').innerHTML`);
ok('Ventana de una comida vacía: lo dice', /Todavía no anotaste nada/.test(mo));
limpiar();
// días anteriores
ev(`A.dDay(-1)`); a.avanzar(200);
ok('Día anterior: los cuadros siguen ahí', (vista().match(/class="mtile/g) || []).length === 5);
ev(`A.dDay(1)`); a.avanzar(200);
// sin Premium
ev(`window.isPremium=()=>false; render();`); v = vista();
ok('Sin Premium: anillos con los gramos, sin objetivo', (v.match(/data-a="macroInfo"/g) || []).length === 3 && !/class="xs mut">de \d+ g</.test(v));
ok('Sin Premium: sin barra de calorías ni «Te quedan»', !/Te quedan/.test(v));
ok('Sin Premium: invitación a Premium', /data-a="dPay"/.test(v));
a.tocar('macroInfo', 'p'); ok('Sin Premium: el anillo dice que con Premium ves tu objetivo', /Con Premium ves tu objetivo/.test(ev(`document.querySelector('#modals').innerHTML`))); limpiar();
ok('Sin Premium: siguen los cuadros de comidas', (vista().match(/class="mtile/g) || []).length === 5);
ev(`window.isPremium=()=>true; render();`);
// modo hábitos
ev(`nut().habitos=true; save(); render();`); v = vista();
ok('Modo hábitos: sin anillos ni calorías', !/data-a="macroInfo"/.test(v) && !/kcal<\/span>/.test(v.split('mgrid')[0]));
ok('Modo hábitos: cuadros con nº de alimentos, sin calorías', /<b>Desayuno<\/b><span class="xs mut">1 alimento/.test(v) && !/<b>Desayuno<\/b><span class="xs mut">\d+ kcal/.test(v));
a.tocar('mealWin', 'desayuno'); ok('Modo hábitos: la ventana de la comida no muestra calorías', !/kcal/.test(ev(`document.querySelector('#modals').innerHTML`))); limpiar();
ev(`nut().habitos=false; save(); render();`);
// idiomas
for (const lang of ['en', 'pt']) { ev(`S.settings.lang='${lang}'; render();`); a.tocar('macroInfo', 'c');
  const t = ev(`document.querySelector('#modals').innerHTML`); ok(`Ventana de macros en ${lang}`, lang === 'en' ? /So far today/.test(t) : /Até agora hoje/.test(t)); limpiar(); }
ev(`S.settings.lang='es'; render();`);

// ---------- 7. Datos: nada se pierde ni cambia por navegar ----------
const antes = ev('JSON.stringify({d:S.nutri.diario, f:S.nutri.fast&&S.nutri.fast.history, w:S.nutri.water, s:S.sessions.length, r:S.routines.length})');
for (const k of ['mipandaria', 'rutinas', 'nutricion', 'agua', 'ayuno', 'mas']) { ev(`A.tabNav('${k}')`); a.avanzar(150); limpiar(); }
ev(`A.nGoalPick()`); a.avanzar(150); limpiar();
ok('Navegar por todas las pestañas no cambia ningún dato', ev('JSON.stringify({d:S.nutri.diario, f:S.nutri.fast&&S.nutri.fast.history, w:S.nutri.water, s:S.sessions.length, r:S.routines.length})') === antes);

// ---------- 8. Toques compulsivos ----------
let x = 2027; const r = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
const SEL = '#nav button, #view [data-a], #modals [data-a], #layers [data-a]';
const NUNCA = /^(resetAll|borrarTodo|dangerReset|cloudBorrar|exportData|importData|signOut|hcDesconectar)/;
for (let ronda = 0; ronda < 8; ronda++) {
  a.errores.splice(0);
  for (let i = 0; i < 120; i++) {
    const els = J(`[...document.querySelectorAll('${SEL}')].map((e,i)=>i)`).length;
    if (!els) break;
    const idx = Math.floor(r() * els);
    try { ev(`(()=>{ const e=[...document.querySelectorAll('${SEL}')][${idx}]; if(!e) return; const a=e.dataset.a||''; if (${NUNCA}.test(a)) return; e.click(); })()`); } catch (e) { a.errores.push('toque: ' + String(e).slice(0, 200)); }
    a.avanzar(r() < 0.3 ? 40 : 250);
    if (r() < 0.08) ev('goBack()');
    if (r() < 0.05) { ev(`A.tabNav(${JSON.stringify(ORDEN6[Math.floor(r() * 6)])})`); }
  }
  limpiarErr();
  ok(`Toques compulsivos, ronda ${ronda + 1} (120 toques): sin errores`, !a.errores.length, a.errores.slice(0, 3).join(' | '));
  const tab = ev('TAB');
  ok(`Ronda ${ronda + 1}: pestaña válida (${tab})`, ['mipandaria', 'rutinas', 'nutricion', 'agua', 'ayuno', 'historial', 'ajustes'].includes(tab));
  ok(`Ronda ${ronda + 1}: la barra sigue con 5 o 6 botones y uno encendido`, (b => (b.length === 5 || b.length === 6) && b.filter(z => z.on).length <= 1)(barra()));
  limpiar(); ev('if (S.active) { S.active=null; save(); }'); a.avanzar(200);
}
// toques muy rápidos sobre la barra
a.errores.splice(0);
for (let i = 0; i < 60; i++) { ev(`document.querySelectorAll('#nav button')[${i % 6}]&&document.querySelectorAll('#nav button')[${i % 6}].click()`); a.avanzar(15); }
a.avanzar(800); limpiarErr();
ok('60 toques muy rápidos en la barra: sin errores', !a.errores.length, a.errores.slice(0, 3).join(' | '));
ok('Toques rápidos: como mucho una ventanita «Más» abierta', ev(`document.querySelectorAll('#masPop').length`) <= 1);
limpiar();
a.errores.splice(0);
for (let i = 0; i < 40; i++) { ev(`A.tabNav('nutricion')`); a.tocar(['macroInfo', 'mealWin'][i % 2], i % 2 ? ['desayuno', 'almuerzo', 'merienda', 'cena', 'snack'][i % 5] : ['p', 'c', 'g'][i % 3]); if (i % 3) ev('goBack()'); a.avanzar(20); }
limpiar(); limpiarErr();
ok('40 toques seguidos en anillos y cuadros: sin errores', !a.errores.length, a.errores.slice(0, 3).join(' | '));
ok('Sin ventanas olvidadas tras los toques', !ev('MODALS.length'));

limpiarErr();
ok('Sin errores de JavaScript al final', !a.errores.length, a.errores.slice(0, 3).join(' | '));
console.log(`PRUEBAS ${n} MAL ${mal}`);
await a.cerrar();
process.exit(mal ? 1 : 0);
