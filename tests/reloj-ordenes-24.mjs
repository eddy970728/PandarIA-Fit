// 2.0 (Eddy, 24 dic) · Las órdenes del Apple Watch llegan al iPhone y se confirman: repetidas no se duplican, las guardadas con la app
// cerrada se aplican al abrir, lo que no se puede hacer vuelve con su motivo, y el ayuno que necesita una pregunta se hace en el iPhone.
process.env.RELOJ = '1'; process.env.PLAT = 'ios'; process.env.NATIVO = '1';   // el reloj solo existe en iPhone
const { abrirApp } = await import('./sim/app.mjs');
let mal = 0, n = 0; const ok = (t, c, x) => { n++; if (!c) { mal++; console.log('MAL ' + t + ' · ' + String(x === undefined ? '' : x).slice(0, 300)); } };
const tick = async (k = 30) => { for (let i = 0; i < k; i++) await new Promise(r => setImmediate(r)); };
const D = 864e5, storage = {};
async function app(cod = '', st = {}, cola = []) {
  const a = await abrirApp({ t0: Date.UTC(2026, 11, 24, 18), storage: st, antes: w => { const P = w.Capacitor.Plugins.PFWatch; w.__CONF = []; w.__COLA = cola; P.confirmar = async o => { w.__CONF.push(...o.ids); w.__COLA = w.__COLA.filter(m => { const x = JSON.parse(m); return !o.ids.includes(x.id) && !(x.s && o.ids.includes('s:' + x.s.id)); }); return {}; }; P.pendientes = async () => ({ ordenes: w.__COLA.slice() }); } });
  await tick(); a.ev(`window.isPremium=()=>true; A.setLang('es'); S.settings.onboarded=true; S.settings.ui='completa'; S.profile={name:'P',age:29,height:178,weight:80,sex:'h'}; MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); { const f=nut().fast; f.screened=true; f.blocked=false; f.plan='16:8'; f.active=null; } ${cod}; save();`); a.avanzar(3000); await tick(); a.ev(`Object.defineProperty(document,'hidden',{configurable:true,get:()=>window.__OCULTA||false}); S.settings.viewAsked=true; MODALS.length=0; renderModals();`);
  a.ord = async o => { a.ev(`__WL.mensaje(${JSON.stringify({ m: JSON.stringify(o) })})`); await tick(); }; a.t = () => a.ev('Date.now()/1000'); a.ctx = () => a.ev('PF_watchDebug().contexto'); return a;
}
{ const a = await app(); const t = a.t();
  await a.ord({ c: 'ayunoEmpezar', id: 'fe1', t: t - 600 });
  ok('empezar el ayuno llega, con la hora del reloj', a.ev('Math.abs(nut().fast.active.start-Date.now()+600000)<2000'));
  ok('y se confirma al reloj y a la cola del iPhone', a.ctx().confirmadas.includes('fe1') && a.ev('__CONF').includes('fe1'));
  a.avanzar(3 * 36e5); await a.ord({ c: 'ayunoTerminar', id: 'ft1', t: a.t() }); ok('terminar llega', a.ev('!nut().fast.active && nut().fast.history.length===1'));
  await a.ord({ c: 'ayunoEmpezar', id: 'fe1', t: t - 600 }); await a.ord({ c: 'ayunoTerminar', id: 'ft1', t: a.t() }); ok('repetidas (reintento) no hacen nada', a.ev('!nut().fast.active && nut().fast.history.length===1'));
  const w0 = a.ev('waterToday()'); for (let i = 0; i < 3; i++) await a.ord({ c: 'agua', ml: 250, id: 'wa1', t: a.t() }); ok('un vaso repetido suma una vez', a.ev('waterToday()') === w0 + 250);
  await a.ord({ c: 'aguaDeshacer', ref: 'wa2', id: 'wd1', t: a.t() }); await a.ord({ c: 'agua', ml: 250, id: 'wa2', t: a.t() }); ok('«Deshacer» que llega antes que su vaso: no se suma', a.ev('waterToday()') === w0 + 250);
  await a.ord({ c: 'agua', ml: 0, id: 'wa3', t: a.t() }); await a.ord({ c: 'agua', ml: 'x', id: 'wa4', t: a.t() }); ok('cantidad vacía o rota: no suma', a.ev('waterToday()') === w0 + 250);
  a.ev(`__WL.mensaje({m:'{roto'}); __WL.mensaje({m:'null'}); __WL.mensaje({m:'[]'})`); 
  await a.ord({ c: 'ayunoPlan', plan: '18:6', id: 'fp1', t: a.t() }); ok('cambiar de plan llega y se confirma', a.ev('nut().fast.plan') === '18:6' && a.ctx().confirmadas.includes('fp1'));
  { const h0 = a.ev('nut().fast.history.length'), t9 = a.t(); a.avanzar(5 * 36e5); await a.ord({ c: 'ayunoTerminar', id: 'x2', t: a.t() }); await a.ord({ c: 'ayunoEmpezar', id: 'x1', t: t9 + 60 }); ok('si «Terminar» llega antes que «Empezar», el ayuno entra terminado', !a.ev('nut().fast.active') && a.ev('nut().fast.history.length') === h0 + 1, a.ev('JSON.stringify(nut().fast)').slice(0, 300)); }
  ok('sin errores', !(a.errs || a.errores || []).length, JSON.stringify(a.errs || a.errores)); }
{ // con la app cerrada: la cola del iPhone se aplica al abrir
  const t = Date.UTC(2026, 11, 24, 18) / 1000, q = o => JSON.stringify(o);
  const a = await app('', {}, [q({ c: 'agua', ml: 300, id: 'q1', t: t - 900 }), q({ c: 'comida', fid: '09040', gr: 118, por: '100 g', q: 1, m: 'merienda', id: 'q2', t: t - 800 })]);
  a.ev(`document.dispatchEvent(new Event('visibilitychange'))`); await tick(); a.avanzar(61000); await tick();
  ok('lo que llegó con la app cerrada se aplica al abrir (agua y comida)', a.ev('waterToday()') >= 300 && a.ev(`dayItems(dayKey()).some(e=>e.w==='q2')`), a.ev('waterToday()'));
  ok('con su hora real', a.ev(`nut().waterLog[dayKey()].some(x=>x.w==='q1'&&Math.abs(x.t-${(t - 900) * 1000})<2000)`)); ok('y la cola queda vacía', a.ev('__COLA.length') === 0, a.ev('JSON.stringify(__COLA)')); }
{ // Premium sin comprobar todavía: espera, no se pierde
  const a = await app(); a.ev(`window.isPremium=()=>false`); const o = { c: 'comida', fid: '09040', gr: 100, por: '100 g', q: 1, m: 'cena', id: 'p1', t: a.t() };
  await a.ord(o); ok('sin Premium comprobado, la comida no se confirma ni se pierde', !a.ctx().confirmadas.includes('p1')); a.ev(`window.isPremium=()=>true`); await a.ord(o); ok('al comprobarse, se apunta', a.ev(`dayItems(dayKey()).filter(e=>e.w==='p1').length`) === 1);
  a.ev(`window.isPremium=()=>false`); await a.ord({ ...o, id: 'p2', t: a.t() - 7200 }); ok('pasada 1 hora sin Premium, se descarta y el reloj deja de repetirla', a.ctx().confirmadas.includes('p2') && !a.ev(`dayItems(dayKey()).some(e=>e.w==='p2')`)); }
{ // comer poco: antes el reloj se quedaba igual y nadie decía nada
  const a = await app(`for(let i=1;i<8;i++){const k=dayKey(Date.now()-i*${D});nd().diario[k]=['almuerzo','cena'].map((m,j)=>({id:'x'+i+j,fid:'09040',gr:100,k:300,p:1,c:1,g:1,m,t:Date.now()-i*${D}}));}`);
  ok('(preparación) PandarIA tiene que preguntar', a.ev('!!riesgoPeso()')); const t = a.t() - 120; await a.ord({ c: 'ayunoEmpezar', id: 'r1', t }); a.avanzar(300); await tick();
  ok('el reloj recibe el motivo', a.ctx().rechazos.some(x => x.id === 'r1' && /ábrelo en el iPhone/.test(x.txt)), JSON.stringify(a.ctx().rechazos)); a.avanzar(6000); await tick(); ok('el iPhone hace la pregunta', /¿Ayunar ahora\?/.test(a.ev(`document.getElementById('modals').textContent`)) || a.ev('!!(window.__GLASS&&__GLASS.avisos>0)')); const nat = a.ev('!!(window.__GLASS&&__GLASS.avisos>0)');
  ok('y no empieza sin respuesta', nat || !a.ev('nut().fast.active')); a.ev(`(()=>{const b=[...document.querySelectorAll('#modals .btn')].find(b=>/igualmente/.test(b.textContent)); if (b) b.click();})()`); await tick(); a.avanzar(500); await tick();
  ok('si dice que sí, empieza a la hora en que se tocó', a.ev(`!!nut().fast.active && Math.abs(nut().fast.active.start-${t * 1000})<2000`), a.ev('JSON.stringify(nut().fast.active)'));
  await a.ord({ c: 'ayunoEmpezar', id: 'r1', t }); ok('repetida, no vuelve a preguntar', !/¿Ayunar ahora/.test(a.ev(`document.getElementById('modals').textContent`))); }
{ // menor de 18: rechazo sin pregunta
  const a = await app('S.profile.age=16'); await a.ord({ c: 'ayunoEmpezar', id: 'v1', t: a.t() }); a.avanzar(6000); await tick(); ok('menor de 18: no empieza, con su motivo y sin pregunta', !a.ev('nut().fast.active') && a.ctx().rechazos.some(x => x.id === 'v1' && /18/.test(x.txt)) && !a.ev('MODALS.length')); }
console.log(mal ? `✗ ${mal} fallos` : `✓ Todo correcto · órdenes del reloj · ${n} comprobaciones`); process.exit(mal ? 1 : 0);
