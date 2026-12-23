// 2.0 · Batería 5, sección 16 (Eddy, 22 dic) · fundador que borra datos:
// - si con el borrado se queda con menos de 70 registros del periodo, ve antes una ventana (Dejar mis datos / Más información / Acepto);
// - sin aceptar no se borra nada ni se pierde nada; si acepta, se borra y pierde la insignia (y vuelve si deshace);
// - si le quedan 70 o más, si no es fundador o si ya tenía menos de 70 (copia restaurada), todo sigue como siempre, sin ventana y
//   sin perder la insignia: nunca se pierde sin haber aceptado;
// - pasa por cada sitio donde se borran datos con fecha: agua (última y del registro), comida, entreno, rutina con sus entrenos,
//   medida, ayuno, «Limpiar datos de prueba» y «Borrar todos los datos».
// Uso: node tests/fundador-borra-24.mjs
import { abrirApp } from './sim/app.mjs';
const T0 = Date.UTC(2026, 11, 23, 18, 0, 0);
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + String(x ?? '').slice(0, 260)}`); if (!c) mal++; };
const tick = async (n = 8) => { for (let i = 0; i < n; i++) await new Promise(r => setImmediate(r)); };
// un usuario con exactamente `extra`+N registros del periodo, repartidos entre todos los tipos
async function abrir({ total = 70, fund = true, lang = 'es', imp = 0 } = {}) {
  const a = await abrirApp({ t0: T0 });
  a.ev(`(()=>{ S.settings.onboarded=true; S.settings.lang='${lang}'; try{ applyLang(); }catch(e){} S.profile=Object.assign(S.profile||{},{name:'Eddy',age:30,height:178,weight:80,sex:'h'});
    const n=nut(), H=36e5, D=864e5, ahora=Date.now(), hoy=dayKey(); nd(); S.sessions=[]; S.measures=[]; n.fast=n.fast||{}; n.fast.history=[]; n.waterLog={}; n.water={}; S.nutri.diario={}; S.diaLog={};
    S.routines=[{id:'r1',name:'Fuerza',items:[{uid:'u1',exId:'sentadilla',sets:[{t:'n',reps:10}]}]}];
    S.sessions.push({id:'s1',routineId:'r1',routineName:'Fuerza',start:ahora-2*D-H,end:ahora-2*D,items:[{exId:'sentadilla',sets:[{t:'n',kg:60,reps:10,done:true}]}],prs:[]});
    S.sessions.push({id:'s2',routineId:'otra',routineName:'Suelto',start:ahora-3*D-H,end:ahora-3*D,items:[{exId:'sentadilla',sets:[{t:'n',kg:60,reps:10,done:true}]}],prs:[]});
    S.sessions.push({id:'corto',routineId:'otra',routineName:'Prueba',start:ahora-4*D-60000,end:ahora-4*D,items:[],prs:[]});
    S.measures.push({id:'m1',date:ahora-D,weight:80});
    n.fast.history.push({start:ahora-5*D-16*H,end:ahora-5*D,goalH:16,ok:true});
    S.nutri.diario[hoy]=[{id:'c1',fid:'x',n:'Arroz',m:'almuerzo',gr:100,k:130,p:3,c:28,g:0,t:ahora-H}];
    let faltan=${total}-6; n.waterLog[hoy]=[]; for (let i=0;i<faltan;i++) n.waterLog[hoy].push({t:ahora-H-i*1000,ml:10}); n.waterLog[hoy].reverse(); n.water[hoy]=faltan*10;
    const M=mascS(); M.pio={n:0,base:0}; if (${fund}) M.pio.ok=ahora-D; if (${imp}) M.imp=ahora; PIO_T=0; save(true); render(); })()`);
  a.avanzar(300); await tick(); return a;
}
const ventana = a => a.ev(`(document.getElementById('fundM')||{}).textContent||''`);
const modales = a => a.ev('MODALS.length');
const esFund = a => a.ev('iaFundador()');
const pulsa = async (a, sel) => { a.ev(`(()=>{ const b=document.querySelector(${JSON.stringify(sel)}); if (b) b.click(); })()`); a.avanzar(700); await tick(); };
const acepta = a => pulsa(a, '#fundM [data-a="cbm"]');
const ok1 = a => pulsa(a, '#modals .scrim:last-child [data-a="cbm"]');
const cerrar = async a => { await a.cerrar(); };

{ const a = await abrir(); ok('punto de partida: 70 registros justos y fundador', a.ev('pioTotal()') === 70 && esFund(a), a.ev('pioTotal()')); await cerrar(a); }

// cada borrado: [nombre, abrir el borrado, cuántos hay antes y después]
const CASOS = [
  ['agua: quitar el último', async a => { a.ev(`A.water('-250')`); a.avanzar(300); }, `wLog(dayKey()).length`],
  ['agua: borrar uno del registro', async a => { a.ev(`A.wDel(3)`); a.avanzar(300); }, `wLog(dayKey()).length`],
  ['comida', async a => { a.ev(`NUT_DAY=null; dDel('c1')`); a.avanzar(300); }, `((S.nutri.diario||{})[dayKey()]||[]).length`],
  ['entreno', async a => { a.ev(`A.delSession('s2')`); a.avanzar(300); await ok1(a); }, `S.sessions.length`],
  ['rutina con sus entrenos', async a => { a.ev(`deleteRoutine('r1')`); a.avanzar(300); }, `S.sessions.length`],
  ['rutina archivada con sus entrenos', async a => { a.ev(`A.openArchived(); A.delArchived('r1')`); a.avanzar(300); await ok1(a); }, `S.sessions.length`],
  ['medida', async a => { a.ev(`A.delMeasure('m1')`); a.avanzar(300); await ok1(a); }, `S.measures.length`],
  ['limpiar datos de prueba', async a => { a.ev(`A.limpiarPruebas(); LP_SEL=new Set(['s:corto']); A.lpBorrar()`); a.avanzar(300); }, `S.sessions.length`],
];
for (const [n, borrar, cuantos] of CASOS) {
  { const a = await abrir(); const x0 = a.ev(cuantos); await borrar(a);
    const v = ventana(a);
    ok(`${n}: sale la ventana del fundador y todavía no se borró nada`, /Eres un usuario importante: eres fundador/.test(v) && /hacen falta 70/.test(v) && a.ev(cuantos) === x0, v.slice(0, 160) + ' · ' + a.ev(cuantos) + '/' + x0);
    await pulsa(a, '#fundM [data-a="closeModal"]');
    ok(`${n}: «Dejar mis datos como están» no borra ni quita la insignia`, a.ev(cuantos) === x0 && esFund(a) && a.ev('pioTotal()') === 70);
    await cerrar(a); }
  { const a = await abrir(); const x0 = a.ev(cuantos); await borrar(a); await acepta(a);
    ok(`${n}: «Acepto» borra y pierde la insignia`, a.ev(cuantos) === x0 - 1 && !esFund(a) && a.ev('mascActual().id') !== 'bao-el-pionero', `${a.ev(cuantos)}/${x0} fund ${esFund(a)}`);
    a.ev(`(()=>{ const b=document.querySelector('.toast.undo button'); if (b) b.click(); })()`); a.avanzar(2500); await tick(); a.ev('PIO_T=0; mascRevisar()'); a.avanzar(300);
    if (n !== 'agua: quitar el último')   // (ese botón ya es un «Deshacer»: no ofrece otro)
      ok(`${n}: al deshacer vuelven los 70 y la insignia`, a.ev(cuantos) === x0 && a.ev('pioTotal()') === 70 && esFund(a), `${a.ev(cuantos)}/${x0} · ${a.ev('pioTotal()')} · ${esFund(a)}`);
    ok(`${n}: sin errores`, !a.errores.length, a.errores.join(' | ')); await cerrar(a); }
  { const a = await abrir({ total: 80 }); const x0 = a.ev(cuantos); await borrar(a);
    ok(`${n}: con 80 registros no sale la ventana, se borra y sigue siendo fundador`, !ventana(a) && a.ev(cuantos) === x0 - 1 && esFund(a), `${a.ev(cuantos)}/${x0}`); await cerrar(a); }
  { const a = await abrir({ fund: false, total: 60 }); const x0 = a.ev(cuantos); await borrar(a);
    ok(`${n}: quien no es fundador borra como siempre`, !ventana(a) && a.ev(cuantos) === x0 - 1, `${a.ev(cuantos)}/${x0}`); await cerrar(a); }
  { const a = await abrir({ total: 70, imp: 1 }); const x0 = a.ev(cuantos); await borrar(a);
    ok(`${n}: fundador con una copia restaurada (0 registros en vivo) borra sin ventana y no pierde nada`, !ventana(a) && a.ev(cuantos) === x0 - 1 && esFund(a), `${a.ev(cuantos)}/${x0} fund ${esFund(a)}`); await cerrar(a); }
}
// ayuno (se borra desde su ventana de corregir)
{ const a = await abrir(); a.ev(`(()=>{ const f=nut().fast; const i=0; if (typeof A.fastEdit==='function') A.fastEdit(String(i)); })()`); a.avanzar(300);
  const hay = a.ev('MODALS.length'); a.ev(`(()=>{ const L=[...document.querySelectorAll('#modals .scrim:last-child [data-a="cbm"]')].find(b=>/Borrar este ayuno/.test(b.textContent)); if (L) L.click(); })()`); a.avanzar(500); await ok1(a);
  ok('ayuno: sale la ventana del fundador', hay > 0 && /eres fundador/.test(ventana(a)) && a.ev('nut().fast.history.length') === 1, `modales ${hay} · ${ventana(a).slice(0, 80)}`);
  await acepta(a); ok('ayuno: «Acepto» lo borra y pierde la insignia', a.ev('nut().fast.history.length') === 0 && !esFund(a)); ok('ayuno: sin errores', !a.errores.length, a.errores.join(' | ')); await cerrar(a); }
// recalcular nunca la quita
{ const a = await abrir({ total: 70 }); a.ev(`S.measures=[]; nut().waterLog={}; PIO_T=0; save(true); mascRevisar(); render()`); a.avanzar(2500);
  ok('si los registros bajan sin pasar por la ventana, la insignia no se pierde', esFund(a)); await cerrar(a); }
// borrar todo
{ const a = await abrir({ total: 300 }); a.ev('A.wipeData()'); a.avanzar(300);
  ok('«Borrar todos los datos»: el fundador ve antes la ventana, tenga los registros que tenga', /Si borras todos los datos/.test(ventana(a)) && a.ev('S.sessions.length') === 3);
  a.ev('A.fundMas()'); ok('«Más información» explica qué se pierde y ofrece exportar antes', a.ev(`document.getElementById('fundMas').style.display`) === 'block' && /exporta antes una copia/.test(ventana(a)) && !/Más información/.test(ventana(a)));
  await acepta(a); a.avanzar(800); await tick();
  ok('… al aceptar sigue la pregunta de siempre («¿Borrar todo?»), sin borrar todavía', /¿Borrar todo\?/.test(a.ev(`document.getElementById('modals').textContent`)) && a.ev('S.sessions.length') === 3);
  await ok1(a); a.avanzar(800); await tick(); ok('… y al confirmar se borra todo', a.ev('S.sessions.length') === 0 && !esFund(a)); await cerrar(a); }
{ const a = await abrir({ fund: false, total: 60 }); a.ev('A.wipeData()'); a.avanzar(300); ok('«Borrar todos los datos»: quien no es fundador ve solo la pregunta de siempre', !ventana(a) && /¿Borrar todo\?/.test(a.ev(`document.getElementById('modals').textContent`))); await cerrar(a); }
// idiomas
for (const [l, re] of [['en', /You are an important user: you are a founder[\s\S]*70 are needed[\s\S]*Leave my data as it is[\s\S]*More information[\s\S]*I accept/], ['pt', /Você é um usuário importante: é fundador[\s\S]*são necessários 70[\s\S]*Deixar meus dados como estão[\s\S]*Mais informações[\s\S]*Aceito/]]) {
  const a = await abrir({ lang: l }); a.ev(`A.water('-250')`); a.avanzar(300); ok(`${l}: la ventana va traducida`, re.test(ventana(a)), ventana(a).slice(0, 200)); await cerrar(a); }
console.log(res.join('\n')); console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto · fundador que borra datos'); process.exit(mal ? 1 : 0);
