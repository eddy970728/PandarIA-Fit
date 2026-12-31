// 30 dic 2026 (Eddy): al marcar dolor rojo se pregunta qué duele antes de proponer otro ejercicio, y el que se propone no carga esa zona. Antes prometía «sin cargar esa zona» sin saber cuál (press de banca → inclinado con barra).
process.env.GLASS = ''; // con Liquid Glass los avisos son del sistema y esta prueba lee las ventanas de la app
const { abrirApp } = await import('./sim/app.mjs');
let mal = 0, n = 0; const ok = (t, c, x = '') => { n++; if (!c) { mal++; console.log('✗ ' + t + ' → ' + JSON.stringify(x).slice(0, 400)); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 30, 15), seed: 30 }), ev = a.ev, modal = () => ev(`(document.getElementById('modals')||{}).textContent||''`), errs = () => a.errores.length;
ev("S.settings.lang='es'"); // como app instalada arranca en el idioma del teléfono (en inglés); la prueba lee textos en español
const base = l => ev(`while(MODALS.length)closeModal(); S.settings.onboarded=true; S.settings.t1Visto=1; S.settings.lang='${l}'; applyLang(); S.settings.equip=EQUIP_GYM.slice(); S.settings.dolor={}; S.settings.avoid={}; S.settings.dolorMarca={}; S.profile={name:'A',age:30,sex:'h',height:178,weight:80,fitness:'activo',injuries:[]}; S.routines=[newRoutine({name:'R',items:[buildItem('press_banca','musculo',1),buildItem('peso_muerto','musculo',1)]})]; window.isPremium=()=>true; save()`);
const toca = t => { ev(`(()=>{ const b=[...document.querySelectorAll('#modals button')].find(x=>x.textContent.trim()===${JSON.stringify(t)}); if(!b) throw new Error('sin botón '+${JSON.stringify(t)}+' en '+document.getElementById('modals').textContent.slice(0,300)); b.click(); })()`); a.avanzar(900); };
base('es');
// todas las propuestas posibles, de los 396 ejercicios y con las 8 zonas
const R = ev(`(()=>{ const mal=[], cont={}; let hay=0,no=0; for (const id in EX){ const e=EX[id]; if (e.custom||DOLOR_OTROS.includes(e.pat)) continue; for (const z in DOLOR_PAT){ const x=dolorAlternativa(id,z); if (!x){ no++; continue; } hay++; const o=EX[x], b=(LX[x]&&LX[x].base)||null, L=INJURIES[z].ex; if (L.includes(x)||(b&&L.includes(b))||DOLOR_PAT[z].includes(o.pat)||!o.prim.includes(e.prim[0])||x===id) mal.push([id,z,x]); } } return {mal,hay,no}; })()`);
ok('Ninguna propuesta carga la zona ni cambia de músculo (' + R.hay + ' propuestas)', !R.mal.length && R.hay > 500, R); ok('Cuando no hay, no inventa (' + R.no + ')', R.no > 100);
ok('Press de banca con dolor de hombro: ninguno', ev(`dolorAlternativa('press_banca','hombro')`) === null); ok('Peso muerto con la espalda baja: nunca el rumano', !/rumano|peso_muerto|buenos/.test(ev(`String(dolorAlternativa('peso_muerto','lumbar'))`)));
ok('Sin zona no propone', ev(`dolorAlternativa('press_banca')`) === null && ev(`dolorAlternativa('press_banca','otra')`) === null && ev(`dolorAlternativa('press_banca','musculo')`) === null);
// el recorrido en 3 idiomas
for (const [l, cam, preg, zona, swap, desc] of [['es', 'Cambiar por otro ejercicio', '¿Qué te duele?', 'Espalda baja', 'Cambiarlo en mis rutinas', 'Mejor descansarlo'], ['en', 'Swap for another exercise', 'What hurts?', 'Lower back', 'Swap it in my routines', 'Better to rest it'], ['pt', 'Trocar por outro exercício', 'O que dói?', 'Lombar', 'Trocar nas minhas rotinas', 'Melhor descansar']]) {
  base(l); ev(`dolorGuardar('peso_muerto',8)`); a.avanzar(300); toca(cam); ok(l + ': pregunta qué duele', modal().includes(preg) && ev(`document.querySelectorAll('#modals .chip').length`) === 10, modal());
  toca(zona); ok(l + ': propone uno', modal().includes(ev(`trS(getEx(dolorAlternativa('peso_muerto','lumbar')).n)`)) && !/undefined|NaN/.test(modal()), modal()); if (l !== 'es') ok(l + ': sin español', !/ejercicio|músculo que trabaja|rutinas/.test(modal()), modal());
  toca(swap); ok(l + ': cambiado en la rutina', ev(`S.routines[0].items[1].exId`) === ev(`(()=>{ const z=dolorZona('peso_muerto'); return z==='lumbar'?S.routines[0].items[1].exId:'?'; })()`) && ev(`S.routines[0].items[1].exId`) !== 'peso_muerto', ev(`S.routines[0].items.map(x=>x.exId)`));
  base(l); ev(`dolorGuardar('press_banca',9)`); a.avanzar(300); toca(cam); toca(l === 'es' ? 'Hombro' : l === 'en' ? 'Shoulder' : 'Ombro'); ok(l + ': sin alternativa lo dice y no cambia nada', modal().includes(desc) && ev(`S.routines[0].items[0].exId`) === 'press_banca', modal()); ok(l + ': la carga baja', ev(`dolorRojo('press_banca')`) === true);
  ev(`while(MODALS.length)closeModal()`); a.avanzar(500); }
// las otras listas también respetan la zona, y un verde la olvida
base('es'); ev(`dolorGuardar('press_banca',9); dolorUltimo('press_banca').z='hombro'; save()`);
ok('Recomendados: ninguno carga el hombro', ev(`alternatives('press_banca').every(x=>!dolorCarga('hombro',x,'press_banca'))`)); ev(`dolorGuardar('press_banca',1)`); ok('Con un verde vuelve lo normal', ev(`dolorZona('press_banca')`) === null && ev(`alternatives('press_banca').length`) > 5);
// gratis: el aviso, sin elegir por él
base('es'); ev(`window.isPremium=()=>false; dolorGuardar('press_banca',9)`); a.avanzar(300); ok('Gratis: aviso sin botón de cambio', /Hoy no sigas con él/.test(modal()) && !/Cambiar por otro/.test(modal()), modal());
ok('Datos viejos o rotos no rompen', ev(`(()=>{ S.settings.dolor={press_banca:[null,{d:Date.now(),v:9,n:2,z:'marciano'}]}; return dolorZona('press_banca')===null && alternatives('press_banca').length>5; })()`)); ok('Sin errores', !errs(), a.errores.slice(0, 3));
console.log(mal ? `✗ ${mal} de ${n} mal` : `✓ Todo correcto (${n})`); process.exit(mal ? 1 : 0);
