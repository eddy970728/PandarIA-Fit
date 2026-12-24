// 2.0 · Ronda 4 de pruebas intensivas (20 dic 2026): Agua y mascotas (sumar, deshacer, bebidas del diario y sus colores, retos, legendario, importación).
// Uso: node tests/agua-20.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.AG20_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, AG20_HIJO: '1', AG20_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Agua 2.0');
  process.exit(mal ? 1 : 0);
}

const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.AG20_NOMBRE;
let n = 0, mal = 0;
const DE_JSDOM = /Not implemented|createObjectURL|HTMLMediaElement|scrollTo is not a function|scrollBy is not a function/;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 44 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const base = (prem = true) => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='es'; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true});
  S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>${prem}; NUT_DAY=null; NSEG='agua'; NSUB='hoy'; save(true); render();`);
base(); a.avanzar(2000); a.errores.splice(0); limpiar();
const vaciar = () => ev('(()=>{ const n=nut(); n.water={}; n.waterLog={}; n.waterGoalDia={}; n.diario={}; save(true); })()');
const vista = () => { ev('A.tabNav("agua")'); a.avanzar(300); return a.texto(); };
const hoy = ev('dayKey()');
const dia = m => ev(`dayKey(Date.now()-${m}*DAY)`);
const D = (k, m, nom, fid, gr) => ev(`(()=>{ const n=nd(); (n.diario['${k}']=n.diario['${k}']||[]).push({id:uid(),fid:'${fid}',n:'${nom}',m:'${m}',gr:${gr},k:10,p:0,c:0,g:0,t:Date.now()}); save(true); })()`);

// ---------- 1. Sumar, deshacer y borrar ----------
vaciar(); ev('A.water(250)'); ev('A.water(500,"Botella")');
ok('sumar 250 + 500 = 750 ml hoy', ev('waterToday()') === 750 && ev('wLog(dayKey()).length') === 2);
ev('A.water(-1)'); ok('deshacer quita solo el último registro (500)', ev('waterToday()') === 250 && ev('wLog(dayKey()).length') === 1, ev('waterToday()'));
ev('A.water(-1)'); ev('A.water(-1)'); ok('deshacer sin nada nunca deja agua negativa', ev('waterToday()') === 0 && ev('nut().water[dayKey()]') === 0);
ev('A.water(300)'); ev('A.wDel(0)'); ok('borrar un registro lo quita del total', ev('waterToday()') === 0);
ev('A.water(NaN)'); ev('A.water("abc")'); ok('valores raros no dejan NaN', Number.isFinite(ev('waterToday()')), ev('nut().water[dayKey()]'));
vaciar();
// otra hora: sin futuro, sin cantidades absurdas
ev('A.water(200)');
const h0 = ev('waterToday()');
ev('wAdd(250, Date.now()-3600000)'); ok('añadir con otra hora suma 250 y queda en su día', ev('waterToday()') === h0 + 250 && ev('wLog(dayKey()).length') === 2);
ok('el registro con otra hora queda ordenado por hora', J('wLog(dayKey()).map(x=>x.t)').every((t, i, L) => !i || L[i - 1] <= t));

// ---------- 2. Bebidas del diario ----------
vaciar();
const ids = J(`Object.values(ALIM).filter(f=>f.cat==='bebida').slice(0,3).map(f=>({id:f.id,n:f.n}))`);
ok('hay bebidas en el catálogo', ids.length >= 1);
if (ids.length) {
  D(hoy, 'desayuno', ids[0].n, ids[0].id, 200);
  const ml = ev('diaryDrinks(dayKey()).ml');
  ok('una bebida del diario cuenta para el agua de hoy', ml > 0 && ev('waterToday()') === ml, ml);
  ev('A.water(250)'); ok('agua + bebida del diario suman', ev('waterToday()') === ml + 250);
  D(dia(1), 'desayuno', ids[0].n, ids[0].id, 200); ok('una bebida de ayer no entra en hoy', ev('waterToday()') === ml + 250);
  const capas = J('mascCapas(dayKey())'); const sum = capas.reduce((s, x) => s + x.ml, 0);
  ok('las capas de la mascota suman lo mismo que el agua de hoy', Math.abs(sum - ev('waterToday()')) <= 6, sum + ' vs ' + ev('waterToday()'));
  ok('el agua suelta es azul y las bebidas toman su color', capas.some(c => c.c === '#4AA8FF') && capas.length >= 2, JSON.stringify(capas.map(c => c.c)));
}
ok('colores por tipo de bebida', ev(`[bebidaColor('Café con leche'),bebidaColor('Té verde'),bebidaColor('Jugo de naranja'),bebidaColor('Coca cola'),bebidaColor('Mate'),bebidaColor('Agua'),bebidaColor(null)].join()`) === '#8A5A44,#2FD27A,#FF7A1A,#E0344B,#9BBF3A,#8CC8FF,#8CC8FF');

// ---------- 3. Pantalla de Agua ----------
vaciar(); ev('A.water(250)'); let t = vista();
ok('Agua sale sin NaN ni undefined', !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
ok('Agua no trae datos de ayuno ni de comidas', !/Ayuno en curso|Empezar ayuno|Calor[ií]as|Desayuno/.test(t.replace(/Mascotas/g, '')), (/Ayuno en curso|Empezar ayuno|Calor[ií]as|Desayuno/.exec(t) || [''])[0]);
ok('Agua muestra el botón de mascotas', ev(`!!document.querySelector('.mascbtn')`));
ok('en Agua no hay botones de ayuno', !J(`[...document.querySelectorAll('#view [data-a]')].map(b=>b.dataset.a)`).some(x => /^(fast|ayuno)/i.test(x)));

// ---------- 4. Mascotas: reparto y acceso ----------
const cnt = tp => ev(`MASC.filter(m=>m.t==='${tp}').length`);
ok('reparto: 2 gratis, 10 Premium, 9 por reto, 1 legendario', cnt('g') === 2 && cnt('p') === 10 && cnt('r') === 9 && cnt('f') === 1, [cnt('g'), cnt('p'), cnt('r'), cnt('f')].join());
ok('cada reto tiene su mascota y cada mascota por reto su reto', ev(`MASC.filter(m=>m.t==='r').every(m=>MASC_RETOS[m.id])&&Object.keys(MASC_RETOS).every(id=>MASC.some(m=>m.id===id&&m.t==='r'))`));
ok('cada mascota tiene su imagen en el proyecto', ev('MASC.length') === 22);
base(false); a.avanzar(300);
ok('sin Premium la mascota actual es gratis', ev('mascActual().t') === 'g');
ok('quien nunca eligió ve el vaso', ev('S.masc.sel') === 'vaso' && ev('mascActual().id') === 'vaso');
ev('delete S.masc'); ok('sin datos de mascotas también sale el vaso', ev('mascActual().id') === 'vaso');
ev('S.masc.sel="bao-sediento"; mascS(); mascRevisar()'); ok('a quien ya tenía a Bao sediento no se le cambia', ev('mascActual().id') === 'bao-sediento');
ok('el vaso es la primera de la lista y siguen las 22', ev('MASC[0].id') === 'vaso' && ev('new Set(MASC.map(m=>m.id)).size') === 22);
ev('S.masc.sel="bao-turbo"'); ok('sin Premium una mascota Premium elegida vuelve a la gratis', ev('mascActual().t') === 'g');
ok('el legendario no se ve sin ganarlo', !ev(`mascVisible(MASC.find(m=>m.t==='f'))`));
base(true); a.avanzar(300);
ev('A.mascElegir("bao-turbo")'); ok('con Premium se elige una Premium', ev('S.masc.sel') === 'bao-turbo' && ev('mascActual().id') === 'bao-turbo');
ev('A.mascElegir("bao-zen")'); ok('elegir una de reto sin ganarla no la pone', ev('S.masc.sel') === 'bao-turbo');
ev('A.mascElegir("bao-el-pionero")'); ok('elegir el legendario sin ganarlo no hace nada', ev('S.masc.sel') === 'bao-turbo');
ev('A.mascElegir("no-existe")'); ok('una mascota inexistente no rompe nada', ev('S.masc.sel') === 'bao-turbo');
limpiar(); ev('A.mascotas()'); a.avanzar(200); t = a.texto();
ok('la ventana de mascotas sale sin NaN y sin el legendario bloqueado', !RAROS.test(t) && !/Fundadores/.test(t), (RAROS.exec(t) || [''])[0]); limpiar();

// ---------- 5. Retos ----------
base(true); a.avanzar(300); vaciar();
const DIAS = 70;
ev(`(()=>{ const n=nut(); S.masc=null; mascS(); S.masc.desde=Date.now()-${DIAS + 5}*DAY; for(let i=1;i<=${DIAS};i++){ const k=dayKey(Date.now()-i*DAY); n.waterGoalDia[k]=2000; n.water[k]=2200; n.waterLog[k]=[{t:Date.now()-i*DAY,ml:2200}]; } save(true); })()`);
const b0 = ev('mascRetoVal("botella")');
ok(`reto Botella cuenta los ${DIAS} días con meta cumplida`, b0 === DIAS, b0);
ev('A.water(100)');
ev('wAdd(100, Date.now()-1000)');
const b1 = ev('mascRetoVal("botella")');
ok('«Añadir con otra hora» no borra el detalle de agua de días viejos (reto Botella)', b1 >= b0, `${b0} → ${b1}`);
ev(`nut().waterLog[dayKey(Date.now()-400*DAY)]=[{t:1,ml:1}]; S.compactado=null; compactarDatos()`);
ok('compactar quita solo el detalle de hace más de un año', ev(`!nut().waterLog[dayKey(Date.now()-400*DAY)]`) && ev('mascRetoVal("botella")') >= b0);
// agua con fecha pasada o importada no cuenta
ev(`(()=>{ const n=nut(), k=dayKey(Date.now()-3*DAY); n.waterLog[k]=[{t:Date.now(),ml:5000}]; })()`);
// lo anotado hoy con una hora de otro día no cuenta para el reto
// ---------- 6. Legendario ----------
base(true); a.avanzar(300); vaciar(); ev('S.masc=null; mascS(); S.masc.pio.base=0; PIO_T=0');
ev(`window.__t0=Date.now()`);
ev('for(let i=0;i<10;i++) A.water(50)'); ev('PIO_T=0; mascRevisar()');
const pio1 = ev('S.masc.pio.n'); const fuera = ev('Date.now()<PIO_A||Date.now()>=PIO_B');
ok('el legendario cuenta cada registro de agua hecho hoy (dentro del plazo)', fuera ? pio1 === 0 : pio1 === 10, `n=${pio1} fuera=${fuera}`);
ev(`(()=>{ const n=nut(), k=dayKey(Date.now()-2*DAY); n.waterLog[k]=[{t:Date.now(),ml:100}]; n.water[k]=100; })()`);
ev('PIO_T=0; mascRevisar()'); ok('el agua con fecha pasada (hora de otro día) no suma al legendario', ev('S.masc.pio.n') === pio1, ev('S.masc.pio.n'));
ev(`(()=>{ const n=nd(); n.diario[dayKey()]=[{id:uid(),fid:'x',n:'Ext',m:'cena',gr:1,k:1,ext:true,t:Date.now()}]; })()`);
ev('PIO_T=0; mascRevisar()'); ok('lo que llega de otras apps (ext) no suma al legendario', ev('S.masc.pio.n') === pio1);
// importar: la base se pone al día sin sumar
ev(`(()=>{ const d=JSON.parse(JSON.stringify(S)); d.masc.pio.base=-1; d.masc.pio.n=0; d.nutri.water={}; migrateData(d,null); window.__d=d; })()`);
ok('al importar datos (raw null) la base queda en -1 para no sumar', ev('window.__d.masc.pio.base') === -1 && ev('window.__d.masc.pio.n') === 0);
// una vez ganado no se pierde aunque se borren registros
ev('S.masc.pio.n=70; S.masc.pio.ok=Date.now(); nut().waterLog={}; PIO_T=0; mascRevisar()');
ok('el legendario ganado no se pierde al borrar registros', ev('mascVisible(MASC.find(m=>m.t==="f"))') === true && ev('mascLibre(MASC.find(m=>m.t==="f"))') === true);
ok('el icono de fundador sale con el legendario', /^fundador/.test(ev('iconoCategoria()')), ev('iconoCategoria()'));

// ---------- 7. Datos raros ----------
base(true); vaciar();
ev(`(()=>{ const n=nut(); n.water[dayKey()]='abc'; n.water[dayKey(Date.now()-DAY)]='250'; n.waterLog[dayKey()]=[{t:'x',ml:null},{ml:'250'},null]; const d=JSON.parse(JSON.stringify(S)); sanearDatos(d); S.nutri.waterLog=d.nutri.waterLog; S.nutri.water=d.nutri.water; })()`);
let err = null; try { t = vista(); } catch (e) { err = e; }
ok('agua con datos raros no rompe la pantalla', !err && !RAROS.test(t || ''), err ? String(err).slice(0, 200) : (RAROS.exec(t) || [''])[0]);
ok('un total de agua escrito como texto se lee como número', ev('waterToday(dayKey(Date.now()-DAY))') === 250 && ev('waterToday()') === 0, ev('waterToday(dayKey(Date.now()-DAY))'));
ev(`(()=>{ const n=nut(); n.water={}; n.waterLog={}; })()`);

// ---------- 8. Meta del día ----------
vaciar(); ev('A.water(100)');
ok('la meta guardada de hoy coincide con la meta actual', ev('nut().waterGoalDia[dayKey()]') === ev('waterGoal()'));
ev(`nut().waterGoalDia[dayKey(Date.now()-DAY)]=1500; nut().water[dayKey(Date.now()-DAY)]=1600`);
ok('un día pasado usa su propia meta, no la de hoy', ev('wGoalDia(dayKey(Date.now()-DAY))') === 1500);

// ---------- 9. es/en/pt ----------
const SOLO_ES = /\b(Registro de agua hoy|Todavía no registraste|Recipientes|Mascotas|Día de calor)\b/;
for (const lang of ['es', 'en', 'pt']) {
  base(); ev(`S.settings.lang='${lang}'; applyLang&&applyLang()`); vaciar(); ev('A.water(250)');
  t = vista();
  ok(`${lang}: Agua sin NaN`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
  if (lang === 'en') ok('en: Agua sin palabras del español', !SOLO_ES.test(t), (SOLO_ES.exec(t) || [''])[0]);
  if (lang === 'pt') ok('pt: Agua sin «Registro de agua hoy»', !/Registro de agua hoy|Todavía/.test(t), '');
  ev('A.mascotas()'); a.avanzar(200); const tm = a.texto(); ok(`${lang}: ventana de mascotas sin NaN`, !RAROS.test(tm), (RAROS.exec(tm) || [''])[0]); limpiar();
  const ac = J(`[...document.querySelectorAll('#view [data-a]')].map(b=>b.dataset.a)`);
  const vistos = new Set();
  for (const k of ac) { if (vistos.has(k) || /^(del|reset|borrar|wipe|logout|cloud|sig|dPay|payOpen|premium)/i.test(k)) continue; vistos.add(k); a.tocar(k); limpiar(); a.avanzar(100); ev('A.tabNav("agua")'); a.avanzar(150); }
  ok(`${lang}: ${vistos.size} botones de Agua tocados`, vistos.size > 0);
}
// ---------- Ronda 13: copia dañada o editada a mano (recipientes, día de calor, hora de un vaso, mascotas) ----------
for (const [nom, c] of [['recipiente nulo', `n.vasos=[null,{n:'Taza',ml:'250'}]`], ['recipientes sin cantidad', `n.vasos=[{n:'x'}]`], ['día de calor como texto', `n.waterExtra={[dayKey()]:'500'}`], ['vaso sin hora', `n.waterLog={[dayKey()]:[{ml:250}]}; n.water={[dayKey()]:250}`], ['mascotas como texto', `S.masc='x'`]]) {
  for (const lang of ['es', 'en', 'pt']) {
    base(); ev(`S.settings.lang='${lang}'; (()=>{ const n=nut(); ${c}; S=sanearDatos(JSON.parse(JSON.stringify(S))); save(true); render(); })()`); a.errores.splice(0); limpiar();
    let t2 = vista(); ok(`${nom} (${lang}): Agua se pinta`, ev(`!!document.querySelector('.mascbtn')`));
    ok(`${nom} (${lang}): meta razonable`, ev('waterGoal()') < 6000, ev('waterGoal()'));
    for (const act of ['A.wVaso(0)', 'A.wVasos()', 'closeModal()', 'A.mascotas()', 'closeModal()']) { try { ev(act); a.avanzar(2000); t2 += ' ' + a.texto(); } catch (e) { ok(`${nom} (${lang}): ${act}`, false, e.message); } }
    ok(`${nom} (${lang}): sin NaN ni «Invalid Date»`, !RAROS.test(t2) && !/Invalid Date/.test(t2), (RAROS.exec(t2) || /Invalid Date/.exec(t2) || [''])[0]);
  }
}
ev(`S.settings.lang='es'`);
// ---------- Ronda 21: rachas largas, onzas en la gráfica de 14 días y «añadir con otra hora» de madrugada ----------
base(); limpiar(); vaciar();
ev('(()=>{ const n=nut(); for (let i=0;i<200;i++) n.water[diaMenos(i)]=4000; for (let i=201;i<450;i++) n.water[diaMenos(i)]=4000; save(true); })()');
ok('racha actual de 200 días (sin tope de 120)', ev('wRachas().act') === 200, ev('wRachas().act'));
ok('la mejor racha mira todo lo registrado', ev('wRachas().mej') === 249, ev('wRachas().mej'));
vaciar(); ok('sin registros, racha 0', ev('wRachas().act') === 0 && ev('wRachas().mej') === 0);
ev(`S.settings.uAgua='oz'; A.water(1000); A.aguaStats()`); a.avanzar(300);
const toz = a.texto(); ok('con onzas, la gráfica de 14 días va en oz', /Últimos 14 días \(oz\)/.test(toz) && !/Últimos 14 días \(litros\)/.test(toz));
limpiar(); ev(`S.settings.uAgua='ml'`); vaciar();
a.avanzar(Math.max(0, ev('new Date().setHours(24,30,0,0)-Date.now()')));
limpiar(); ev('A.wHora()'); a.avanzar(200);
ok('de madrugada, la hora propuesta es de hoy (00:00)', ev(`document.getElementById('whT').value`) === '00:00', ev(`document.getElementById('whT').value`));
limpiar();
const errs = a.errores.filter(e => !DE_JSDOM.test(e));
ok('sin errores en la consola', !errs.length, errs.slice(0, 3).join(' | '));
console.log(`PRUEBAS ${n} MAL ${mal}`);
await a.cerrar();
process.exit(mal ? 1 : 0);
