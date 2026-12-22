// 2.0 · Fluidez (Eddy aprobó las 3 fases el 22 dic): que lo que se hizo para quitar parones no cambie nada de los datos
// ni de lo que se ve, y que lo nuevo (indicador de la barra, filas con clave, miniaturas como imagen) esté en su sitio.
//  1. El ayuno: con datos ya limpios no se toca nada; con datos raros (copia vieja, nube, reloj, a mano) queda exactamente
//     igual que con la limpieza de siempre (sanearAyuno), en 400 casos al azar.
//  2. Guardar: espera a que terminen las animaciones (como mucho 1 s), al salir de la app guarda al momento, y si los datos
//     no cambiaron no vuelve a escribir.
//  3. Los retos del panda se recalculan al cambiar los datos (nada se queda viejo).
//  4. Al cerrar una pantalla, la de debajo se rehace si algo cambió y no si sigue igual.
//  5. Barra de abajo: al cambiar de pestaña no se rehace (mismos botones) y el indicador sabe a cuál ir.
//  6. Miniaturas de ejercicios como imagen; filas con clave; pantalla de atrás oscurecida sin filtro; barras de descanso.
import { abrirApp, rng } from './sim/app.mjs';
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + (x || '')}`); if (!c) mal++; };
const T0 = Date.UTC(2026, 11, 22, 15, 0, 0);
const app = await abrirApp({ t0: T0, seed: 24 });
const { w, ev, avanzar, errores } = app;
ev(`S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'P',age:30,height:175,weight:75,sex:'h',fitness:'activo',injuries:[]}); MODALS.length=0; renderModals(); render();`);
avanzar(500);

// 1 · ayuno
const r = rng(7);
const raro = () => { const t = T0 - Math.floor(r() * 400) * 864e5; const op = Math.floor(r() * 14);
  const x = { start: t - 16 * 36e5, end: t, goalH: 16 };
  if (op === 0) x.start = String(x.start); if (op === 1) x.end = new Date(x.end).toISOString(); if (op === 2) x.goalH = '18';
  if (op === 3) x.goalH = 0; if (op === 4) x.end = x.start - 5; if (op === 5) x.plan = 16; if (op === 6) x.s = { e: '2', h: 7 };
  if (op === 7) x.s = 'mal'; if (op === 8) return null; if (op === 9) return [1, 2]; if (op === 10) x.goalH = NaN; if (op === 11) x.plan = '16:8';
  if (op === 12) x.s = { e: 1, h: 3 }; return x; };
let iguales = 0, limpiosIntactos = 0;
for (let c = 0; c < 400; c++){
  const H = Array.from({ length: 1 + Math.floor(r() * 30) }, raro);
  const f = { plan: r() < .1 ? 5 : (r() < .1 ? undefined : '16:8'), active: r() < .2 ? { start: String(T0 - 36e5), goalH: '16' } : (r() < .2 ? undefined : null),
    history: H, screened: true, blocked: false, days52: r() < .1 ? 'x' : [1, 4] };
  if (r() < .1) f.motivos = 'x'; if (r() < .1) f.horario = { hora: '25:00' }; if (r() < .1) f.horario = { hora: '07:30' };
  const json = JSON.stringify(f);
  const a = ev(`(()=>{ const f=JSON.parse(${JSON.stringify(json)}); sanearAyuno(f); return JSON.stringify(f); })()`);
  const b = ev(`(()=>{ S.nutri=S.nutri||{}; S.nutri.fast=JSON.parse(${JSON.stringify(json)}); save(); return JSON.stringify(nut().fast); })()`);
  if (a === b) iguales++;
  // ya limpio: nut() no lo vuelve a tocar (misma lista, mismos datos)
  const c2 = ev(`(()=>{ const h=nut().fast.history, s0=JSON.stringify(nut().fast); for(let i=0;i<5;i++) nut(); return h===nut().fast.history && s0===JSON.stringify(nut().fast); })()`);
  if (c2) limpiosIntactos++;
}
ok('Ayuno: 400 casos con datos raros quedan exactamente igual que con la limpieza de siempre', iguales === 400, `${iguales}/400`);
ok('Ayuno: con datos ya limpios nut() no rehace la lista ni cambia nada', limpiosIntactos === 400, `${limpiosIntactos}/400`);
ok('Ayuno: un dato raro que llega después (sin guardar) se limpia en cuanto cambia la lista', ev(`(()=>{ const f=nut().fast; f.history.push({start:'x',end:5}); return nut().fast.history.every(x=>typeof x.start==='number'); })()`));

// 2 · guardar
ev(`window.__esc=0; window.__si=Storage.prototype.setItem; Storage.prototype.setItem=function(k,v){ if(k===KEY) window.__esc++; return window.__si.call(this,k,v); };`);
ev(`S.settings.__p=1; save();`); avanzar(260);
ok('Guardar: sin animaciones se guarda a los 250 ms como antes', ev('window.__esc') === 1, ev('window.__esc'));
ev(`pfAnimando(600); S.settings.__p=2; save();`); avanzar(300);
ok('Guardar: con una pantalla moviéndose espera a que termine', ev('window.__esc') === 1, ev('window.__esc'));
avanzar(800);
ok('Guardar: y guarda en cuanto termina (antes de 1 s)', ev('window.__esc') === 2 && ev(`JSON.parse(localStorage.getItem(KEY)).settings.__p`) === 2, ev('window.__esc'));
ev(`pfAnimando(5000); S.settings.__p=3; save();`); avanzar(1100);
ok('Guardar: aunque siga habiendo movimiento, nunca espera más de 1 s', ev('window.__esc') === 3, ev('window.__esc'));
ev(`save();`); avanzar(1100);
ok('Guardar: si nada cambió no vuelve a escribir', ev('window.__esc') === 3, ev('window.__esc'));
ev(`S.settings.__p=4; save(); document.dispatchEvent(new Event('visibilitychange'));`);
ev(`Object.defineProperty(document,'hidden',{value:true,configurable:true}); document.dispatchEvent(new Event('visibilitychange')); Object.defineProperty(document,'hidden',{value:false,configurable:true});`);
ok('Guardar: al salir de la app guarda al momento', ev(`JSON.parse(localStorage.getItem(KEY)).settings.__p`) === 4);
ev(`S.settings.__p=5; save(true);`);
ok('Guardar: save(true) sigue guardando al momento', ev(`JSON.parse(localStorage.getItem(KEY)).settings.__p`) === 5);

// 3 · retos del panda
const p0 = ev(`mascRetoVal('pingo')`);
ev(`S.sessions.push({id:'sx1',routineName:'X',start:Date.now()-20*60000,end:Date.now(),items:[],prs:[]}); `);
const p1 = ev(`mascRetoVal('pingo')`);
ok('Retos: un entreno nuevo cuenta al momento (aunque aún no se haya guardado)', p1 === p0 + 1, `${p0} → ${p1}`);
ev(`S.sessions[S.sessions.length-1].prs=[{a:1},{b:2}]; save();`);
ok('Retos: al guardar un cambio se recalcula (récords)', ev(`mascRetoVal('mate')`) >= 2);

// 4 · cerrar pantalla (una vuelta antes para que el panda y los retos ya hayan guardado lo suyo)
ev(`TAB='rutinas'; render(); openLayer('profile');`); avanzar(2000); ev(`goBack();`); avanzar(2000);
ev(`openLayer('profile');`); avanzar(500);
ev(`window.__rv=0; const _r=render; render=function(){ window.__rv++; return _r.apply(this,arguments); }; render.keep=false;`);
ev(`goBack();`); avanzar(500);
ok('Cerrar: sin cambios, la pantalla de debajo no se rehace', ev('window.__rv') === 0, ev('window.__rv'));
ev(`openLayer('profile');`); avanzar(300); ev(`S.profile.name='Otro'; save(); goBack();`); avanzar(500);
ok('Cerrar: si algo cambió, sí se rehace', ev('window.__rv') >= 1, ev('window.__rv'));
ev(`openLayer('profile');`); avanzar(300); ev(`window.__rv=0;`); avanzar(21000); ev(`goBack();`); avanzar(500);
ok('Cerrar: pasados 20 s se rehace igual (horas y cuentas al día)', ev('window.__rv') >= 1, ev('window.__rv'));

// 5 · barra de abajo
ev(`A.tab('rutinas');`); avanzar(800);
const b0 = ev(`(()=>{ window.__b=document.querySelector('#nav button[data-v="nutricion"]'); return !!window.__b; })()`);
ev(`A.tab('nutricion');`); avanzar(800);
ok('Barra: al cambiar de pestaña los botones son los mismos (no se rehace)', b0 && ev(`document.querySelector('#nav button[data-v="nutricion"]')===window.__b`));
ok('Barra: el encendido cambia y el indicador sabe a cuál ir', ev(`document.querySelector('#nav button.on').dataset.v`) === 'nutricion' && ev(`(()=>{ const bs=[...document.querySelectorAll('#nav button[data-v]')]; return +document.getElementById('nav').style.getPropertyValue('--i')===bs.findIndex(b=>b.dataset.v==='nutricion'); })()`));
ok('Barra: hay un único indicador', ev(`document.querySelectorAll('#nav .navind').length`) === 1);
ev(`A.tab('ajustes');`); avanzar(800);
ok('Barra: Ajustes enciende «Más»', ev(`document.querySelector('#nav button.on').dataset.v`) === 'mas');

// 6 · miniaturas, filas, capas
ev(`(()=>{ const r=newRoutine({name:'Fl',items:['press_banca','sentadilla'].map(id=>buildItem(id,'musculo',3))}); S.routines=[r]; openLayer('routine',{id:r.id,key:r.id}); })()`); avanzar(500);
ok('Miniaturas: van como imagen (la misma figura) y no como cientos de piezas', ev(`(()=>{ const im=[...document.querySelectorAll('#layers .exi .exfig img')]; return im.length>=2 && im.every(i=>i.src.startsWith('data:image/svg+xml')) && !document.querySelector('#layers .exi .exfig svg'); })()`));
ok('Miniaturas: la imagen es la misma figura de siempre', ev(`decodeURIComponent(exFigImg(getEx('sentadilla')).split(',').slice(1).join(',')).includes(exFigureStatic(getEx('sentadilla')).slice(30,200))`));
ev(`closeAllLayers();`); avanzar(500);
ev(`A.tab('nutricion'); NSUB='hoy'; const n=nut(), k=dayKey(); n.diario=n.diario||{}; n.diario[k]=[{id:'q1',fid:'09003',n:'Manzana',gr:150,m:'desayuno',t:Date.now(),k:78,p:.5,c:20,g:.3}]; save(); render(); openModal(mealWinHtml('desayuno'));`); avanzar(300);
ok('Filas: las comidas de la ventana de cada comida llevan su clave', ev(`!!document.querySelector('#modals [data-fk="dq1"]')`), ev(`document.getElementById('modals').textContent.slice(0,120)`));
ev(`closeModal();`); avanzar(400);
ok('Capas: la de atrás se oscurece sin filtro de brillo', ev(`(()=>{ const css=[...document.querySelectorAll('style')].map(s=>s.textContent).join(''); return !/\\.layer\\.atras\\{[^}]*filter/.test(css) && /\\.layer\\.atras\\{[^}]*--dim/.test(css); })()`));
ok('Descanso: la barra baja con --f (escala) y no con el ancho', ev(`(()=>{ const a=S.active; S.active={start:Date.now(),items:[],rest:{end:Date.now()+45000,total:90,uid:null,i:0}}; let h=''; try{ h=restBarHtml(); }catch(e){ h='ERR '+e.message; } S.active=a; return /class="fill" style="--f:0\.5/.test(h) && !/class="fill" style="width/.test(h); })()`));
ok('Sin errores de JavaScript', !errores.length, errores.slice(0, 3).join(' | '));
console.log(res.join('\n'));
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(0);
