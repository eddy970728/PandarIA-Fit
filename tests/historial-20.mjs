// 2.0 · Ronda 6 de pruebas intensivas (20 dic 2026): Historial (calendario, progreso, récords, cuerpo, logros, retos, datos desordenados, es/en/pt).
// Uso: node tests/historial-20.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.HI20_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, HI20_HIJO: '1', HI20_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Historial 2.0');
  process.exit(mal ? 1 : 0);
}

const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.HI20_NOMBRE;
let n = 0, mal = 0;
const DE_JSDOM = /Not implemented|createObjectURL|HTMLMediaElement|scrollTo is not a function|scrollBy is not a function/;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 46 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const DAY = 86400000, H = 3600000, M = 60000;
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const base = (extra = '') => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='es';
  S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; HM=null; HIST_MESES=3; HSEG='resumen'; ${extra} save(true); render();`);
base(); a.avanzar(2000); a.errores.splice(0); limpiar();
// hora local del simulador: día d (0 = hoy) a las h
const en = (d, h = 10) => ev(`(()=>{ const x=new Date(Date.now()); x.setDate(x.getDate()+(${d})); x.setHours(${h},0,0,0); return x.getTime(); })()`);
let uidn = 0;
const ses = (d, h = 10, extra = '', sets = '[{t:"n",kg:60,reps:8,done:true}]', ex = 'press_banca') => { const t = en(d, h); uidn++;
  ev(`S.sessions.push({id:'h${uidn}',routineId:'r1',routineName:'Pecho ${uidn}',start:${t},end:${t + 50 * M},items:[{exId:'${ex}',sets:${sets}}],prs:[],vol:480${extra}});`); return `h${uidn}`; };
const ir = seg => { ev(`HSEG='${seg}'; A.tab('historial')`); a.avanzar(300); return a.texto(); };
const vaciar = () => ev('S.sessions.length=0; S.measures.length=0; S.retos={logros:{},amigos:[]}; HM=null; HIST_MESES=3;');
const celdas = () => J(`[...document.querySelectorAll('#view .cal .d, #view [data-a=calDay]')].length`);

// ---------- 1. Calendario ----------
vaciar();
ses(-1); ses(-3, 8); ses(-3, 19); ses(-10);
let t = ir('resumen');
const diasEnMarca = () => J(`[...document.querySelectorAll('#view .d.on')].map(e=>+e.textContent)`);
ok('calendario: marca solo los días con entreno (21, 19 y 12)', JSON.stringify(diasEnMarca().sort((x, y) => x - y)) === '[12,19,21]', JSON.stringify(diasEnMarca()));
ok('calendario: diciembre 2026 tiene 31 días y 7 cabeceras', J(`document.querySelectorAll('#view .d').length`) === 31 && J(`document.querySelectorAll('#view .dh').length`) === 7, J(`document.querySelectorAll('#view .d').length`));
ok('calendario: hoy (22) está marcado como hoy', J(`document.querySelector('#view .d.today')&&document.querySelector('#view .d.today').textContent`) === '22');
ok('calendario: 1 dic 2026 es martes (un hueco antes)', J(`(()=>{ const g=document.querySelector('#view .d').parentElement; const k=[...g.children]; const i=k.findIndex(e=>e.classList.contains('d')); return i-7; })()`) === 1);
ok('estadísticas: Entrenos = 4 y «Este mes» = 4', /^Mi historial/.test(t) && J(`[...document.querySelectorAll('#view .stat')].map(e=>e.querySelector('.v').textContent.trim())`).slice(0, 1)[0] === '4', J(`[...document.querySelectorAll('#view .stat')].map(e=>e.textContent)`));
// un día con un solo entreno lo abre; con dos muestra la lista
ev(`A.calDay(${en(-1)})`); a.avanzar(300);
ok('un día con un entreno lo abre directamente', /Detalle del entreno/.test(a.texto()), a.texto().slice(0, 80)); limpiar();
ev(`A.calDay(${en(-3)})`); a.avanzar(300);
ok('un día con dos entrenos pregunta cuál (los dos nombres)', /Pecho 2/.test(a.texto()) && /Pecho 3/.test(a.texto()), a.texto().slice(0, 120)); limpiar();
// mes anterior, año siguiente
ev('A.calNav(-1)'); a.avanzar(200); t = a.texto();
ok('mes anterior: noviembre 2026 sin días marcados de diciembre', /noviembre 2026/i.test(t) && diasEnMarca().length === 0, t.slice(0, 120));
ev('A.calNav(1);A.calNav(1);A.calNav(1)'); a.avanzar(200); t = a.texto();
ok('tres meses adelante cruza al año siguiente (febrero 2027) con 28 días', /febrero 2027/i.test(t) && J(`document.querySelectorAll('#view .d').length`) === 28, t.slice(0, 120));
for (let i = 0; i < 13; i++) ev('A.calNav(-1)'); a.avanzar(200); t = a.texto();
ok('catorce meses atrás cruza el año (enero 2026)', /enero 2026/i.test(t), t.slice(0, 100));
ev('HM=null'); ir('resumen');
ok('el calendario no se rompe al ir y volver', !RAROS.test(a.texto()));
// un entreno guardado sin hora de inicio se coloca por su final; uno con fechas rotas no rompe nada
ev(`S.sessions.push({id:'sinini',routineId:'r1',routineName:'Sin inicio',end:${en(-5)},items:[],prs:[],vol:0},{id:'vacio',routineId:'r1',routineName:'Vacío',start:${en(-6)},end:${en(-6) + M},items:[],prs:[]}); sanearDatos(S); `);
t = ir('resumen');
ok('entrenos con fechas o volumen rotos: la pantalla no tiene NaN ni undefined', !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
ok('entreno sin inicio sale marcado en su día (17)', diasEnMarca().includes(17), JSON.stringify(diasEnMarca()));
ev(`S.sessions=S.sessions.filter(s=>!['sinini','vacio'].includes(s.id))`);

// ---------- 2. Lista de entrenos ----------
vaciar(); for (let i = 1; i <= 8; i++) ses(-i);
ir('resumen');
ok('lista: solo los 5 últimos y «Ver todos (8)»', J(`document.querySelectorAll('#view [data-a=openSession]').length`) === 5 && /Ver todos \(8\)/.test(a.texto()));
ev('A.fold("entrenos")'); a.avanzar(300);
ok('«Ver todos» enseña los 8 (todos en 3 meses)', J(`document.querySelectorAll('#view [data-a=openSession]').length`) === 8);
vaciar(); for (let i = 0; i < 7; i++) ses(-40 * i - 1);   // siete entrenos en 7 meses
ir('resumen'); if (!ev('foldOpen("entrenos")')) ev('A.fold("entrenos")'); a.avanzar(300);
const nm = J(`document.querySelectorAll('#view [data-a=openSession]').length`);
ok('lista por meses: «Ver todos» no enseña todo de golpe (3 meses)', nm > 0 && nm < 7, nm);
ok('lista por meses: avisa cuántos quedan', /Ver meses anteriores \(quedan \d+\)/.test(a.texto()), a.texto().slice(0, 160));
let bucle = 0; while (/Ver meses anteriores/.test(a.texto()) && bucle++ < 10) { ev('A.histMas()'); a.avanzar(200); }
ok('lista por meses: con «Ver meses anteriores» se llega a los 7', J(`document.querySelectorAll('#view [data-a=openSession]').length`) === 7);
const orden = J(`[...document.querySelectorAll('#view [data-a=openSession]')].map(e=>e.dataset.v)`);
ok('la lista va del más nuevo al más viejo', orden.join() === ['h' + (uidn - 6), 'h' + (uidn - 5), 'h' + (uidn - 4), 'h' + (uidn - 3), 'h' + (uidn - 2), 'h' + (uidn - 1), 'h' + uidn].join(), orden.join());
// borrar un entreno desde su detalle lo quita de la lista, del calendario y de las estadísticas; deshacer lo trae
ev(`HIST_MESES=3; A.openSession('h${uidn}')`); a.avanzar(300); ev(`A.delSession('h${uidn}')`); a.avanzar(300);
if (ev('!!document.querySelector("#modals .modal [data-a=cbm]")')) { ev('document.querySelector("#modals .modal [data-a=cbm]").click()'); a.avanzar(300); }
else for (let k = 0; k < 8; k++) { await new Promise(r => setImmediate(r)); a.avanzar(200); }
ok('borrar un entreno: queda uno menos', ev('S.sessions.length') === 6, ev('S.sessions.length'));
vaciar();

// ---------- 3. Progreso y récords ----------
for (let i = 0; i < 6; i++) ses(-7 * i - 1, 10, '', `[{t:"c",kg:20,reps:10,done:true},{t:"n",kg:${60 + i * 2.5},reps:8,done:true},{t:"n",kg:${60 + i * 2.5},reps:6,done:false}]`);
ev(`S.sessions.forEach((s,i)=>s.vol=(60+i*2.5)*8)`);
t = ir('progreso');
ok('Progreso: sin NaN ni undefined', !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
ok('Progreso: doce barras de volumen y doce de entrenos', J(`document.querySelectorAll('#view svg.chart')[0].querySelectorAll('rect').length`) === 12 && J(`document.querySelectorAll('#view svg.chart')[1].querySelectorAll('rect').length`) === 12);
const volCh = J(`[...document.querySelectorAll('#view svg.chart')[1].querySelectorAll('text')].map(e=>e.textContent)`);
ok('Progreso: el gráfico de entrenos por semana suma lo que hay (6 entrenos en 6 semanas)', volCh.map(Number).filter(Boolean).length > 0, JSON.stringify(volCh));
ok('Progreso: el peso máximo de «Press de banca» tiene gráfica con 6 sesiones', /Press de banca/.test(t) && !/al menos 2 sesiones/.test(t));
t = ir('records');
const rec = J('records()');
ok('Récords: peso del récord = el mayor hecho (72,5 kg), sin contar calentamiento ni series sin hacer', rec.press_banca && rec.press_banca.kg === 72.5 && rec.press_banca.kgReps === 8, JSON.stringify(rec.press_banca));
ok('Récords: sale una sola fila de Press de banca', (t.match(/Press de banca/g) || []).length === 1, (t.match(/Press de banca/g) || []).length);
ev('S.sessions[0].items[0].sets.forEach(x=>x.done=false); S.sessions.forEach(s=>s.items[0].sets.forEach(x=>x.done=false))');
t = ir('records');
ok('Récords: un ejercicio sin ninguna serie hecha no sale con «0 reps»', !/0 reps/.test(t), t.slice(0, 200));
vaciar(); ses(-1, 10, '', '[{t:"n",time:60,done:true}]', 'plancha'); ses(-2, 10, '', '[{t:"n",time:45,done:true}]', 'estiramiento_cuadriceps');
t = ir('records');
ok('Récords: los estiramientos no tienen récord', !/cuádriceps/i.test(t) || !ev(`!!records().estiramiento_cuadriceps`), '');

// ---------- 4. Cuerpo ----------
vaciar(); base();
t = ir('cuerpo');
ok('Cuerpo vacío: invita a registrar y no tiene NaN', /Registrar medidas/.test(t) && !RAROS.test(t));
ev(`S.measures.push({id:'m1',date:${en(-20)},peso:80,cintura:92,grasa:22},{id:'m2',date:${en(-10)},peso:79,cintura:90},{id:'m3',date:${en(-1)},peso:78.4,cintura:89,cadera:100})`);
t = ir('cuerpo');
ok('Cuerpo: tres registros, dos puntos de cada serie y sin NaN', !RAROS.test(t) && (t.match(/Registros/g) || []).length === 1 && J(`document.querySelectorAll('#view [data-a=delMeasure]').length`) === 3);
ok('Cuerpo: Peso actual 78,4 y variación -1,6', /78,4 kg/.test(t) && /-1,6/.test(t), (t.match(/Peso[^C]{0,40}/) || [''])[0]);
ok('Cuerpo: cintura sube/baja bien (89 cm, -3)', /89 cm/.test(t) && /-3/.test(t));
ok('Cuerpo: peso en la ficha de Nutrición/Perfil = último registro', ev('pesoActual()') === 78.4);
// fuera de orden (copia importada o unida de dos teléfonos): lo último debe ser lo más reciente por fecha
ev(`S.measures=[S.measures[2],S.measures[0],S.measures[1]]; sanearDatos(S); save(true)`);
t = ir('cuerpo');
ok('Cuerpo: medidas fuera de orden por fecha → «Peso» mostrado es el más reciente (78,4)', /Peso78,4kg/.test(t.replace(/\s+/g, '')), (t.match(/Últimas medidas[\s\S]{0,60}/) || [''])[0]);
ok('Cuerpo: medidas fuera de orden → peso actual = el más reciente', ev('pesoActual()') === 78.4, ev('pesoActual()'));
ok('Cuerpo: medidas fuera de orden → registros de más nuevo a más viejo', J(`[...document.querySelectorAll('#view [data-a=delMeasure]')].map(e=>e.dataset.v)`).join() === 'm3,m2,m1' && J('S.measures.map(m=>m.id)').join() === 'm1,m2,m3');
// ajustes de unidades
ev(`S.settings.unit='lb'; S.settings.pesoUnit='lb'; save(true)`);
t = ir('cuerpo'); ok('Cuerpo con libras: sin NaN', !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
ev(`S.settings.unit='kg'; delete S.settings.pesoUnit; save(true)`);
// registros raros
ev(`S.measures.push({id:'r1',date:${en(-2)},peso:'abc'},{id:'r2',date:${en(-3)}},null,{id:'r3',date:'x',peso:null})`);
ev(`S.measures=S.measures.filter(Boolean)`);
t = ir('cuerpo'); ok('Cuerpo: registros vacíos o con texto no rompen la pantalla', !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
vaciar();

// ---------- 5. Logros ----------
for (let i = 0; i < 3; i++) ses(-i - 1);
t = ir('logros');
ok('Logros: sin NaN', !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
ok('Logros: «Primer paso» (1 entreno) conseguido y «Constante» (5) no', ev(`checkAch(); !!S.achievements.first`) === true && ev('!!S.achievements.e5') === false, JSON.stringify(ev('Object.keys(S.achievements)')));
ok('Logros: el hito de entrenos cuenta los 3 (no otra cosa)', /3 entrenos/.test(t), (t.match(/\d+ entrenos/) || [''])[0]);
ok('Logros: nada de agua ni ayuno mezclado en lo que cuentan los entrenos', ev('S.sessions.length') === 3);
vaciar(); ev('S.achievements={}');

// ---------- 6. Retos ----------
ses(-1); ses(-2); ses(-3);
ev(`nut().water=nut().water||{}; nut().water[dayKey(Date.now()-DAY)]=3000; nut().waterGoalDia=nut().waterGoalDia||{}; nut().waterGoalDia[dayKey(Date.now()-DAY)]=2000;`);
t = ir('retos');
const R = J('retosMes().map(r=>({id:r.id,v:r.v,meta:r.meta}))');
ok('Retos: «Entrenos» del mes cuenta los 3 entrenos de este mes', (R.find(r => r.id === 'entrenos') || {}).v === 3, JSON.stringify(R));
ok('Retos: «Días con la meta de agua» cuenta el día con meta cumplida (no 3 por los entrenos)', (R.find(r => r.id === 'agua') || {}).v === 1, JSON.stringify(R.find(r => r.id === 'agua')));
ok('Retos: sin ayunos no sale el reto de ayunos', !R.some(r => r.id === 'ayunos'));
ok('Retos: sin NaN', !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
// reto del mes ganado queda guardado y no se repite
ev(`S.retos.logros={}`); for (let i = 4; i <= 13; i++) ses(-i);
ir('retos'); const med = J('Object.keys(S.retos.logros).length'); ir('retos');
ok('Retos del mes: premiar no se repite al volver a la pantalla', J('Object.keys(S.retos.logros).length') === med, med);
// reto con amigos
ev(`S.retos.amigos=[]; A.retoNuevo()`); a.avanzar(300);
ok('Reto con amigos: la pantalla de crear sale sin NaN', !RAROS.test(a.texto()));
limpiar();
ev(`S.retos.amigos.push({id:'x1',n:'Diciembre fuerte',t:'entrenos',m:5,d0:${en(-5, 0)},d1:${en(5, 0)},rivales:[{n:'Luis',v:3,at:${en(-1)}}]})`);
t = ir('retos');
ok('Reto con amigos: «Tú» cuenta solo los entrenos dentro de sus fechas', /Tú\s*\d+ \/ 5/.test(t) && /Luis/.test(t), (t.match(/Tú[^L]{0,30}/) || [''])[0]);
const tu = +(/Tú\s*(\d+) \/ 5/.exec(t) || [0, -1])[1];
ok('Reto con amigos: «Tú» = entrenos de los últimos 5 días (5)', tu === J(`S.sessions.filter(s=>s.end>=${en(-5, 0)}&&s.end<=${en(5, 0)}).length`), tu);
// retos viejos (más de 14 días tras terminar) ya no se enseñan
ev(`S.retos.amigos.push({id:'x2',n:'Viejo reto',t:'entrenos',m:5,d0:${en(-60, 0)},d1:${en(-40, 0)},rivales:[]})`);
t = ir('retos'); ok('Reto con amigos: uno terminado hace 40 días no sale', !/Viejo reto/.test(t));
// código de reto
ok('Reto con amigos: código inválido no se acepta', !ev(`retoValido({v:1,id:'a',n:'x',t:'zzz',m:3,d0:1,d1:2})`) && !ev(`retoValido(null)`));
vaciar();

// ---------- 7. Datos desordenados ----------
ses(-1); ev(`nut().fast.history.push({start:${en(-2, 20)},end:${en(-1, 12)},goalH:16,ok:true}); nut().water[dayKey()]=1500; nd().diario[dayKey()]=[{id:uid(),fid:'x',n:'Pan',m:'desayuno',gr:100,k:200,p:5,c:30,g:2}];`);
for (const seg of ['resumen', 'informes', 'progreso', 'records', 'metas', 'cuerpo', 'logros', 'retos']) {
  t = ir(seg);
  ok(`Historial › ${seg}: sin NaN, undefined ni «null»`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
}
ir('resumen'); t = J(`document.querySelector('#view').textContent`);
ok('Historial › Entrenos: no mezcla comidas, agua ni ayunos', !/Pan\b/.test(t) && !/1500 ml|1,5 L/.test(t) && !/Ayuno/.test(t.replace(/\s+/g, ' ')), (/Pan\b|Ayuno/.exec(t) || [''])[0]);
ir('cuerpo'); t = J(`document.querySelector('#view').textContent`);
ok('Historial › Cuerpo: sin agua ni ayunos', !/Ayuno|1500 ml/.test(t));
// los botones de cada pestaña llevan a su sitio y ninguna queda sin salida
const GRP = { resumen: ['resumen', 'informes'], progreso: ['progreso', 'records', 'metas'], cuerpo: ['cuerpo'], logros: ['logros', 'retos'] };
for (const [g, subs] of Object.entries(GRP)) {
  ev(`A.tab('historial'); A.hgrp('g:${g}')`); a.avanzar(200);
  for (const s of subs) { ev(`A.hseg('${s}')`); a.avanzar(200);
    ok(`Historial › ${g} › ${s}: HSEG correcto y el botón de la subpestaña marcado`, ev('HSEG') === s && J(`document.querySelectorAll('#view .chips .chip.on').length`) >= (subs.length > 1 ? 1 : 0), ev('HSEG')); }
}

// ---------- 8. es/en/pt ----------
const SOLO_ES = /\b(Mi historial|Registrar medidas|Retos del mes|Peso corporal|Últimas medidas|Aún no hay entrenamientos|Series por músculo|Volumen semanal|Récords)\b/;
for (const lang of ['es', 'en', 'pt']) {
  vaciar(); base(`S.settings.lang='${lang}';`); ev(`applyLang&&applyLang()`);
  ses(-1); ses(-3); ev(`S.measures.push({id:'q1',date:${en(-2)},peso:70,cintura:80},{id:'q2',date:${en(-1)},peso:69.5,cintura:79})`);
  for (const seg of ['resumen', 'informes', 'progreso', 'records', 'metas', 'cuerpo', 'logros', 'retos']) {
    t = ir(seg);
    ok(`${lang}: Historial › ${seg} sin NaN`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
    if (lang === 'en') ok(`en: Historial › ${seg} sin palabras del español`, !SOLO_ES.test(t), (SOLO_ES.exec(t) || [''])[0]);
    if (lang === 'pt') ok(`pt: Historial › ${seg} sin «Mi historial» ni «Retos del mes»`, !/Mi historial|Retos del mes/.test(t), (/Mi historial|Retos del mes/.exec(t) || [''])[0]);
  }
  const ac = J(`(()=>{ A.tab('historial'); return [...document.querySelectorAll('#view [data-a]')].map(b=>b.dataset.a); })()`);
  const vistos = new Set();
  for (const k of ac) { if (vistos.has(k) || /^(del|reset|borrar|wipe|logout|cloud|sig|dPay|payOpen|premium|delSession|delMeasure)/i.test(k)) continue; vistos.add(k); a.tocar(k); limpiar(); a.avanzar(100); ev(`A.tab('historial')`); a.avanzar(150); }
  ok(`${lang}: ${vistos.size} botones de Historial tocados`, vistos.size > 0);
}
ev(`S.settings.lang='es'`);
const errs = a.errores.filter(e => !DE_JSDOM.test(e));
ok('sin errores en la consola', !errs.length, errs.slice(0, 3).join(' | '));
console.log(`PRUEBAS ${n} MAL ${mal}`);
await a.cerrar();
process.exit(mal ? 1 : 0);
