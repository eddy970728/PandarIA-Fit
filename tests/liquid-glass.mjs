// Rama ios-liquid-glass · Barra de pestañas y avisos nativos con Liquid Glass (iPhone con iOS 26+).
// Simula el plugin nativo PFGlass y comprueba: cuándo se ve la barra, que cada pestaña haga lo mismo que la HTML,
// idiomas, avisos y menús nativos (y cuándo NO deben ser nativos), y que en iOS antiguo y Android no cambie nada.
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const leer = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const html = leer('www/index.html'), nat = leer('www/native.js'), gla = leer('www/glass.js');
const espera = ms => new Promise(r => setTimeout(r, ms));
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + (x || '')}`); if (!c) mal++; };

async function app(plataforma, glass, lang){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
    w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
  const w = dom.window; await espera(300);
  const G = {bars: [], alerts: [], actions: [], resp: [], tap: null, registrado: false};
  const PFGlass = {
    info: async () => ({glass, os: glass ? '26.1' : '18.6', barHeight: 62}),
    setBar: async o => { G.bars.push(JSON.parse(JSON.stringify(o))); return {shown: o.visible}; },
    setBarVisible: async () => ({}),
    alert: async o => { G.alerts.push(o); return {index: G.resp.length ? G.resp.shift() : 0}; },
    actions: async o => { G.actions.push(o); return {index: G.resp.length ? G.resp.shift() : 0}; },
    addListener: (ev, fn) => { if (ev === 'barTap') G.tap = fn; return {remove(){}}; }
  };
  const plug = new Proxy({}, {get: (t, k) => k === 'then' ? undefined : (...a) => Promise.resolve(k === 'addListener' ? {remove(){}} : {})});
  w.Capacitor = {isNativePlatform: () => true, getPlatform: () => plataforma,
    Plugins: new Proxy({}, {get: (t, k) => { if (k === 'PFGlass'){ G.registrado = true; return PFGlass; } return plug; }}),
    registerPlugin: k => { if (k === 'PFGlass'){ G.registrado = true; return PFGlass; } return plug; }};
  w.eval(`window.confetti=()=>{}; S.settings.onboarded=true; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true}); S.settings.lang='${lang || 'es'}'; S.profile=Object.assign(S.profile||{},{name:'E',age:29,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]}); applyLang&&applyLang(); render();`);
  w.eval('MODALS.length=0; renderModals()'); // sin avisos de bienvenida o novedades encima
  // jsdom no calcula posiciones: la barra HTML mide 400×80 abajo y lo que hay encima es lo último abierto
  w.eval(`(()=>{ const nv=()=>document.getElementById('nav'); Element.prototype.getBoundingClientRect=function(){ return this.id==='nav'?{left:0,top:760,width:400,height:80,right:400,bottom:840}:{left:0,top:0,width:0,height:0,right:0,bottom:0}; };
    document.elementFromPoint=()=>{ const sc=document.querySelector('#modals .scrim:last-child'); if (sc) return sc; const ly=document.querySelector('#layers .layer:last-child'); if (ly) return ly; const tapa=document.getElementById('tapaPrueba'); if (tapa) return tapa; return nv(); }; })()`);
  try{ w.eval(nat); w.eval(gla); }catch(e){ errs.push('native ' + e.message); }
  await espera(600); w.eval('MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers();'); // sin avisos ni pantallas de arranque encima
  return {w, G, errs, ult: () => G.bars[G.bars.length - 1]};
}
const sync = async w => { w.eval('window.PF_glassSync && window.PF_glassSync()'); await espera(60); };
// La app abre sola algunos avisos con retraso (bienvenida, novedades…); en un ordenador lento pueden caer en medio de una
// comprobación. Antes de comprobar que la barra «vuelve», se cierran esos avisos automáticos.
const limpio = async w => { w.eval('if (MODALS.length){ MODALS.length=0; renderModals(); } if (LAYERS.length){ LAYERS.length=0; renderLayers(); }'); await sync(w); };
const diag = w => w.eval(`JSON.stringify({m:MODALS.length,l:LAYERS.map(x=>x.t),tapa:!!document.getElementById('tapaPrueba'),nav:document.querySelectorAll('#nav button').length,ef:(document.elementFromPoint(1,1)||{}).id||(document.elementFromPoint(1,1)||{}).className,txt:(document.querySelector('#modals')||{}).textContent.slice(0,120)})`);

// 1) iPhone con iOS 26: barra nativa
{ const {w, G, errs, ult} = await app('ios', true, 'es');
  ok('iOS 26: al activarse se quita glass-wait (no quedan dos barras ni ninguna)', !w.document.documentElement.classList.contains('glass-wait'));
  ok('iOS 26: se registra el plugin y se activa Liquid Glass (clase glass-ios)', G.registrado && w.document.documentElement.classList.contains('glass-ios') && w.PF_GLASS === true);
  const css = [...w.document.querySelectorAll('style')].map(x => x.textContent).join('');
  ok('La barra HTML queda invisible y sin responder a toques (pero sigue en su sitio)', /html\.glass-ios #nav\{opacity:0/.test(css) && /html\.glass-ios #nav button\{pointer-events:none\}/.test(css));
  await sync(w); let b = ult();
  ok('Se manda la barra con las pestañas de la app, en orden y con su símbolo', b && b.items.map(i => i.id).join() === [...w.document.querySelectorAll('#nav button')].map(x => x.dataset.v).join() && b.items.every(i => i.symbol && i.symbol !== 'circle' && i.title) && b.items.find(i => i.id === 'rutinas').symbol === 'dumbbell.fill' && b.items.find(i => i.id === 'agua').symbol === 'drop.fill' && b.items.find(i => i.id === 'mas').symbol === 'ellipsis.circle.fill', JSON.stringify(b));
  ok('Textos en español y pestaña marcada: Rutinas (2.0: Mi PandarIA, Rutinas, Nutrición, Agua, Ayuno, Más)', JSON.stringify(b.items.map(i => i.title).filter(x => x !== 'Mi PandarIA')) === JSON.stringify(['Rutinas', 'Nutrición', 'Agua', 'Ayuno', 'Más']) && b.selected === 'rutinas' && b.visible === true, JSON.stringify(b && b.items.map(i => i.title)));
  ok('Color de acento tomado de la app (hex)', /^#[0-9a-f]{6}$/.test(b.accent), b.accent);
  // 2) tocar una pestaña nativa = tocar la HTML
  G.tap({id: 'nutricion'}); await espera(80); await sync(w); b = ult();
  ok('Tocar «Nutrición» en la barra nativa abre Nutrición y la marca', w.eval('TAB') === 'nutricion' && b.selected === 'nutricion');
  G.tap({id: 'agua'}); await espera(80); await sync(w);
  ok('Tocar «Agua» abre Agua y la marca (2.0)', w.eval('TAB') === 'agua' && ult().selected === 'agua');
  G.tap({id: 'ayuno'}); await espera(80); await sync(w);
  ok('Tocar «Ayuno» abre Ayuno y la marca (2.0)', w.eval('TAB') === 'ayuno' && ult().selected === 'ayuno');
  w.eval("A.tab('historial')"); await espera(80); await sync(w);
  ok('Historial (desde Más) deja marcado «Más» en la barra nativa (2.0)', w.eval('TAB') === 'historial' && ult().selected === 'mas');
  G.tap({id: 'no-existe'}); await espera(50);
  ok('Una pestaña desconocida no rompe nada', w.eval('TAB') === 'historial' && !errs.length, errs.join(' | '));
  // 3) se oculta cuando algo tapa la barra
  w.eval(`openLayer('perfil')`); await espera(50); await sync(w);
  ok('Con una pantalla encima (layer), la barra nativa se oculta', ult().visible === false);
  w.eval(`closeLayer()`); await espera(50); await limpio(w);
  ok('Al cerrarla, vuelve a aparecer', ult().visible === true, JSON.stringify(ult()&&ult().visible)+' '+diag(w));
  w.eval(`openModal('<div class="sheet">x</div>')`); await sync(w);
  ok('Con una ventana abierta (modal), se oculta', ult().visible === false);
  w.eval(`closeModal()`); await limpio(w);
  ok('Al cerrar la ventana, vuelve', ult().visible === true, JSON.stringify(ult()&&ult().visible)+' '+diag(w));
  w.eval(`(()=>{ const d=document.createElement('div'); d.id='tapaPrueba'; d.style.cssText='position:fixed;inset:0;z-index:60'; document.body.appendChild(d); })()`); await sync(w);
  ok('Si cualquier otra cosa tapa la barra (pantalla completa), se oculta', ult().visible === false);
  w.eval(`document.getElementById('tapaPrueba').remove()`); await limpio(w);
  ok('Al quitarla, vuelve', ult().visible === true, JSON.stringify(ult()&&ult().visible)+' '+diag(w));
  w.eval(`S.active={id:'a1',routineId:'x',name:'Prueba',start:Date.now(),items:[]}; openLayer('workout',{})`); await espera(50); await sync(w);
  ok('Durante el entreno a pantalla completa, no hay barra', ult().visible === false);
  w.eval(`LAYERS.length=0; renderLayers(); S.active=null; render();`); await sync(w);
  w.eval(`openModal('<div class="modal"><h3>🔔 Activa las notificaciones</h3></div>',{center:true})`); await sync(w);
  ok('Con el aviso de permisos (notificaciones) abierto, la barra se oculta', ult().visible === false);
  await limpio(w);
  // 4) no se reenvía si nada cambió
  const n0 = G.bars.length; w.eval('window.PF_glassSync()'); await espera(40); const n1 = G.bars.length;
  w.document.getElementById('app').setAttribute('data-x', '1'); await espera(80);
  ok('Si nada cambia, no se vuelve a mandar la barra (sin trabajo de más)', n1 === n0 + 1 && G.bars.length === n1, `${n0} ${n1} ${G.bars.length}`);
  // 5) avisos nativos
  let hecho = '';
  w.eval('MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers();');
  G.resp.push(0); w.eval(`confirmBox({title:'¿Borrar la foto?',text:'Se borrará de esta medida.',okText:'Borrar',danger:true,ok:()=>{window.__h='ok'}})`); await espera(120);
  let al = G.alerts[G.alerts.length - 1]; hecho = w.eval('window.__h');
  ok('Aviso de confirmar sencillo → aviso nativo de iOS, sin ventana HTML', al && al.title === '¿Borrar la foto?' && al.message === 'Se borrará de esta medida.' && w.eval('MODALS.length') === 0, JSON.stringify(al));
  ok('Botón principal rojo (destructivo) y «Cancelar» como cancelar', al.buttons[0].title === 'Borrar' && al.buttons[0].style === 'destructive' && al.buttons[1].style === 'cancel' && al.buttons[1].title === 'Cancelar');
  ok('Elegir el botón principal ejecuta la acción', hecho === 'ok');
  G.resp.push(1); w.eval(`window.__h=''; confirmBox({title:'¿Salir?',text:'Seguro',ok:()=>{window.__h='ok'},no:()=>{window.__h='no'}})`); await espera(120);
  ok('Elegir el segundo botón ejecuta «no» (y es un botón normal porque hace algo)', w.eval('window.__h') === 'no' && G.alerts[G.alerts.length - 1].buttons[1].style === 'default');
  G.resp.push(1); w.eval(`window.__h='x'; confirmBox({title:'¿Seguro?',text:'Nada',ok:()=>{window.__h='ok'}})`); await espera(120);
  ok('Cancelar sin «no» no hace nada', w.eval('window.__h') === 'x');
  const nA = G.alerts.length; w.eval('MODALS.length=0; renderModals()');
  w.eval(`confirmBox({title:'Con lista',text:'Mira <ul><li>uno</li></ul>',ok:()=>{}})`); await espera(60);
  ok('Aviso con HTML (listas, negritas, enlaces) → sigue siendo la ventana de la app', G.alerts.length === nA && w.eval('MODALS.length') === 1);
  w.eval('MODALS.length=0; renderModals()');
  w.eval(`confirmBox({title:'Con campo',text:'x',extra:'<input id="a">',ok:()=>{}})`); await espera(60);
  ok('Aviso con campos extra → ventana de la app', G.alerts.length === nA && w.eval('MODALS.length') === 1);
  w.eval('MODALS.length=0; renderModals()');
  w.eval(`confirmBox({title:'Dos líneas',text:'Primera<br>Segunda',ok:()=>{}})`); await espera(60);
  ok('Los saltos de línea (<br>) pasan a líneas del aviso nativo', G.alerts.length === nA + 1 && G.alerts[G.alerts.length - 1].message === 'Primera\nSegunda');
  // 6) menús nativos
  G.resp.push(1); w.eval(`window.__s=''; sheet('Ordenar',[{label:'Por fecha',fn:()=>{window.__s='f'}},{sep:true},{label:'Por nombre',fn:()=>{window.__s='n'}},{label:'Borrar todo',danger:true,fn:()=>{window.__s='b'}}])`); await espera(120);
  let ac = G.actions[G.actions.length - 1];
  ok('Menú sencillo → hoja nativa con las opciones y «Cancelar» al final', ac && ac.title === 'Ordenar' && ac.buttons.map(b => b.title).join('|') === 'Por fecha|Por nombre|Borrar todo|Cancelar' && ac.buttons[2].style === 'destructive' && ac.buttons[3].style === 'cancel', JSON.stringify(ac));
  ok('Elegir una opción ejecuta la suya (los separadores no cuentan)', w.eval('window.__s') === 'n');
  G.resp.push(3); w.eval(`window.__s='-'; sheet('Ordenar',[{label:'A',fn:()=>{window.__s='a'}},{label:'B',fn:()=>{window.__s='b'}},{label:'C',fn:()=>{window.__s='c'}}])`); await espera(120);
  ok('«Cancelar» en la hoja no ejecuta nada', w.eval('window.__s') === '-');
  const nS = G.actions.length;
  w.eval(`sheet('Con detalle',[{label:'A',desc:'explicación',icon:'plus',fn:()=>{}}])`); await espera(60);
  ok('Menú con descripciones o marcas → ventana de la app', G.actions.length === nS && w.eval('MODALS.length') === 1);
  w.eval('MODALS.length=0; renderModals()');
  // 7) uso real dentro de la app: ¿Eliminar rutina? lleva negrita → ventana de la app; el aviso de cambiar de idioma es sencillo → nativo
  w.eval(`S.routines.push({id:'rq',name:'Q',items:[]}); deleteRoutineAsk('rq')`); await espera(60);
  ok('«¿Eliminar rutina?» (lleva negrita) sigue en la ventana de la app con sus 2 opciones', w.eval('MODALS.length') === 1 && /Archivar en su lugar/.test(w.document.querySelector('#modals').textContent));
  w.eval('MODALS.length=0; renderModals()');
  ok('Sin errores de JavaScript (iOS 26)', !errs.length, errs.join(' | ')); }
// 8) inglés y portugués
for (const lang of ['en', 'pt']){
  const {w, G, errs, ult} = await app('ios', true, lang); await sync(w);
  const t = ult().items.map(i => i.title);
  // 1.13: en la barra nativa, «Ajustes» (como en iOS en portugués) para que no salga cortado
  const esperado = lang === 'en' ? ['Routines', 'Nutrition', 'Water', 'Fasting', 'More'] : ['Rotinas', 'Nutrição', 'Água', 'Jejum', 'Mais'];
  ok(`${lang}: pestañas traducidas en la barra nativa`, esperado.every(x => t.includes(x)), JSON.stringify(t));
  G.resp.push(1); w.eval(`confirmBox({title:'¿Descartar entreno?',text:'No se guardará nada de esta sesión.',okText:'Descartar',danger:true,ok:()=>{}})`); await espera(120);
  const al = G.alerts[G.alerts.length - 1], todo = al ? al.title + ' ' + al.message + ' ' + al.buttons.map(b => b.title).join(' ') : '';
  ok(`${lang}: el aviso nativo sale traducido (título, texto y botones, sin español)`, al && !/¿|guardará|sesión|entreno/.test(todo) && (lang === 'pt' || !/Descartar/.test(todo)) && (lang === 'en' ? al.buttons[1].title === 'Cancel' : al.buttons[1].title === 'Cancelar'), todo);
  ok(`${lang}: sin errores`, !errs.length, errs.join(' | '));
}
// 8b) los textos del aviso/menú nativo son los mismos que verías en la ventana de la app, en cada idioma
for (const lang of ['es', 'en', 'pt']){
  const H = await app('ios', false, lang), N = await app('ios', true, lang);
  for (const a of [H, N]) a.w.eval(`S.routines.push({id:'rp',name:'Pecho',items:[{uid:'u1',exId:Object.keys(EX)[0],sets:[{t:'n',reps:10,kg:20}],rest:90}]}); S.settings.rest=90; save();`);
  const casos = [['Menú de una rutina', `A.routineMenu('rp')`], ['Descanso por defecto (con ✓)', `A.setRestDef()`]];
  for (const [nom, cmd] of casos){
    H.w.eval('MODALS.length=0; renderModals();'); H.w.eval(cmd); await espera(150);
    const html = [...H.w.document.querySelectorAll('#modals .scrim:last-child .mi .grow')].map(e => e.textContent.trim());
    N.G.resp.push(99); N.w.eval(cmd); await espera(150);
    const ac = N.G.actions[N.G.actions.length - 1], nat = ac ? ac.buttons.slice(0, -1).map(b => b.title) : [];
    ok(`${lang}: «${nom}» nativo con los mismos textos que la ventana de la app`, html.length > 1 && JSON.stringify(html) === JSON.stringify(nat), JSON.stringify(html) + ' ≠ ' + JSON.stringify(nat));
  }
  H.w.eval('MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers();'); H.w.eval(`openEditor(clone(findR('rp')),false); edP().dirty=true; A.edBack ? A.edBack() : goBack();`); await espera(150);
  const hm = H.w.document.querySelector('#modals .scrim:last-child .modal');
  const htxt = hm ? [hm.querySelector('h3').textContent.trim(), ...[...hm.querySelectorAll('.btn')].map(b => b.textContent.trim())] : [];
  N.w.eval('LAYERS.length=0; renderLayers();'); N.G.resp.push(1); N.w.eval(`openEditor(clone(findR('rp')),false); edP().dirty=true; A.edBack ? A.edBack() : goBack();`); await espera(150);
  const al = N.G.alerts[N.G.alerts.length - 1], ntxt = al ? [al.title, ...al.buttons.map(b => b.title)] : [];
  ok(`${lang}: «¿Salir sin guardar?» nativo con los mismos textos que la ventana de la app`, htxt.length === 3 && JSON.stringify(htxt) === JSON.stringify(ntxt), JSON.stringify(htxt) + ' ≠ ' + JSON.stringify(ntxt));
  ok(`${lang}: sin errores en la comparación`, !H.errs.length && !N.errs.length, H.errs.concat(N.errs).join(' | '));
}
// 9) iPhone con iOS anterior a 26: nada cambia
{ const {w, G, errs} = await app('ios', false, 'es'); await sync(w);
  ok('iOS < 26: no se activa (sin clase, sin barra nativa)', !w.document.documentElement.classList.contains('glass-ios') && !G.bars.length);
  ok('iOS < 26: la barra de la app vuelve a verse (se quita glass-wait)', !w.document.documentElement.classList.contains('glass-wait'));
  w.eval(`confirmBox({title:'Hola',text:'x',ok:()=>{}})`); await espera(60);
  ok('iOS < 26: los avisos siguen siendo los de la app', !G.alerts.length && w.eval('MODALS.length') === 1);
  ok('iOS < 26: sin errores', !errs.length, errs.join(' | ')); }
// 10) Android: ni se registra el plugin
{ const {w, G, errs} = await app('android', true, 'es'); await sync(w);
  ok('Android: el plugin ni se usa; todo igual que siempre', !G.registrado && !G.bars.length && !w.document.documentElement.classList.contains('glass-ios'));
  ok('Android: sin errores', !errs.length, errs.join(' | ')); }
// 11) el plugin nativo: archivos y registro
const sw = leer('plugins/pandaria-glass/ios/Sources/PFGlassPlugin/PFGlassPlugin.swift'), pj = JSON.parse(leer('package.json')), pod = leer('plugins/pandaria-glass/PandariaGlass.podspec');
ok('Plugin nativo: clase @objc(PFGlassPlugin), jsName PFGlass y sus 5 métodos', /@objc\(PFGlassPlugin\)/.test(sw) && /jsName = "PFGlass"/.test(sw) && ['info', 'setBar', 'setBarVisible', 'alert', 'actions'].every(m => sw.includes(`CAPPluginMethod(name: "${m}"`)));
ok('Plugin nativo: si un aviso no llega a salir, reintenta y si no la app usa el suyo (nunca queda una pregunta sin mostrar)', /isBeingDismissed/.test(sw) && /call\.reject\("no se pudo mostrar"\)/.test(sw));
ok('Plugin nativo: usa el vidrio real de Apple (UIGlassEffect) solo con iOS 26 y avisos UIAlertController', /UIGlassEffect\(\)/.test(sw) && /#available\(iOS 26\.0, \*\)/.test(sw) && /UIAlertController/.test(sw));
ok('Plugin nativo: en iPad el menú es un aviso centrado (no un globo que se cierra sin respuesta)', /userInterfaceIdiom == \.pad \? \.alert : \.actionSheet/.test(sw) && /popoverPresentationController/.test(sw));
ok('Plugin instalado como paquete local (Capacitor lo añade solo al proyecto de iPhone)', pj.dependencies['pandaria-glass'] === 'file:plugins/pandaria-glass' && /s\.name = 'PandariaGlass'/.test(pod));
console.log(res.join('\n'));
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(0);
