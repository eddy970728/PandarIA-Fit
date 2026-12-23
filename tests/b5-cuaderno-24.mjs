// 2.0 · Batería 5, entrega 3 · el cuaderno de PandarIA (lo que aprende de cada persona) y Ajustes › Qué aprendió PandarIA.
//  1. aprende cada cosa solo al llegar a su mínimo de datos (y no antes), con su confianza
//  2. seguridad: con TCA, menores o IMC bajo no guarda nada de peso corporal, calorías ni ayuno
//  3. borrar una cosa: no vuelve hasta que haya datos nuevos; borrar todo; pausa (no aprende ni se usa)
//  4. las 3 copias: se escriben de una en una y, si el cuaderno se daña, se usa la copia sana más nueva; sin copias, se rehace
//  5. la pantalla: gratis ve cuántas y los títulos (detalle con candado), Premium todo; en inglés y portugués sin español
//  6. viaja con los datos (partir y unir, exportar) y «Borrar todos los datos» borra las copias
import { spawnSync } from 'node:child_process';
if (!process.env.B5C_HIJO) { const r = spawnSync(process.execPath, ['--max-old-space-size=3072', new URL(import.meta.url).pathname], { stdio: 'inherit', env: { ...process.env, B5C_HIJO: '1' } }); process.exit(r.status == null ? 1 : r.status); }
const { fondo, abrir, lsDe, espera, KEY } = await import('./b5-comun.mjs');
let mal = 0; const ok = (n, c, x) => { console.log(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + String(x || '').slice(0, 400)}`); if (!c) mal++; };
const D = 864e5;
// una persona con datos hechos a medida: N entrenos de press banca (barra) y press con mancuernas, series con objetivo, sueño, pausas…
function datos(a, n, extra = '') {
  return a.ev(`(()=>{ S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'P',age:30,height:178,weight:80,sex:'h'}); const D=${D}, ahora=Date.now(); S.measures=[{id:'m0',date:ahora-D*5,weight:80}]; S.sessions=[]; S.diaLog={};
    for (let i=0;i<${n};i++){ const t=ahora-(${n}-i)*3*D, h=[8,15,20][i%3]; const st=new Date(t); st.setHours(h,0,0,0); const ini=st.getTime();
      S.sessions.push({id:'s'+i,start:ini,end:ini+50*60000,intensity:6,items:[
        {exId:'press_banca',sets:[{kg:60+i*2.5,reps:8,sr:8,done:true},{kg:60+i*2.5,reps:7,sr:8,done:true},{kg:60+i*2.5,reps:6,sr:8,done:true}]},
        {exId:'press_banca_man',sets:[{kg:20+i*2,reps:10,sr:10,done:true},{kg:20+i*2,reps:9,sr:10,done:true},{kg:20+i*2,reps:8,sr:10,done:true}]}]});
      S.diaLog[dayKey(ini)]={su:i%2?300:480}; }
    ${extra}
    save(true); return S.sessions.length; })()`);
}
const prem = (a, si) => a.ev(`window.isPremium=()=>${si}`);
const items = a => a.ev('JSON.parse(JSON.stringify(cuadLista()))');
const tipos = a => items(a).map(x => x.tipo).sort();

// =============== 1 · mínimos ===============
{
  const a = await abrir({ B: fondo() }); prem(a, true);
  datos(a, 2); a.ev('cuadAprender()');
  ok('con 2 entrenos no aprende la fuerza (mínimo 3)', !tipos(a).includes('fuerza'), tipos(a).join());
  datos(a, 3); a.ev('S.cuaderno=null; cuadAprender()');
  const f = items(a).find(x => x.k === 'fuerza:press_banca');
  ok('con 3 entrenos fiables aprende la fuerza de press banca, con confianza baja', f && f.conf === 'baja' && f.n === 3 && f.f > 60, JSON.stringify(f));
  datos(a, 9); a.ev('S.cuaderno=null; cuadAprender()');
  const f9 = items(a).find(x => x.k === 'fuerza:press_banca');
  ok('con 9 sube a confianza alta', f9 && f9.conf === 'alta', JSON.stringify(f9));
  const T = tipos(a);
  ok(`aprende cansancio, sinceridad, saltos y proporción al llegar a sus mínimos (${T.join(', ')})`, ['cansancio', 'sinceridad', 'saltos', 'proporcion'].every(t => T.includes(t)));
  const s = items(a).find(x => x.tipo === 'sinceridad'), c = items(a).find(x => x.k === 'cansancio:press_banca'), sal = items(a).find(x => x.k === 'saltos:barra'), pr = items(a).find(x => x.tipo === 'proporcion');
  ok('los números son los de los datos (−1 repetición frente a lo previsto, pierde 2 de la primera a la última, saltos de 2,5 kg en barra)', s && s.dif === -1 && c && c.caida === 2 && sal && sal.salto === 2.5, JSON.stringify({ s, c, sal }));
  ok('proporción mancuernas / barra con su porcentaje', pr && pr.a === 'press_banca' && pr.b === 'press_banca_man' && pr.r > 20 && pr.r < 100, JSON.stringify(pr));
  datos(a, 14, `for (const i of [5,10]) for (let j=0;j<i;j++){ S.sessions[j].start-=12*D; S.sessions[j].end-=12*D; }`);   // dos pausas de 15 días
  a.ev('S.cuaderno=null; cuadAprender()');
  ok('con 2 pausas de más de 10 días aprende cómo para y vuelve', tipos(a).includes('pausas'), tipos(a).join());
  datos(a, 13, `S.gustos={quita:{sentadilla:3},pone:{}};`); a.ev('S.cuaderno=null; cuadAprender()');
  ok('un ejercicio cambiado 3 veces queda anotado', items(a).some(x => x.k === 'cambios:sentadilla'));
  a.ev(`A.cuadBorrar('cambios:sentadilla')`); await espera(20); a.w.document.querySelector('#modals .scrim:last-child [data-a="cbm"]').click(); await espera(150); a.ev('cuadAprender()');
  ok('borrado, no vuelve con los cambios de antes', !items(a).some(x => x.k === 'cambios:sentadilla'));
  a.ev(`S.gustos.quita.sentadilla=5; cuadAprender()`); ok('con 2 cambios más todavía no (hacen falta 3 nuevos)', !items(a).some(x => x.k === 'cambios:sentadilla'));
  ok('nada aprendido tiene textos vacíos, NaN ni undefined', items(a).every(x => { const T = a.ev(`cuadTexto(${JSON.stringify(x)})`); return T.t && T.d && !/NaN|undefined|null/.test(T.t + T.d); }), JSON.stringify(items(a).map(x => a.ev(`cuadTexto(${JSON.stringify(x)}).d`))).slice(0, 300));
  ok('sin errores', !a.errores.length, a.errores.join(' | '));
  a.cerrar();
}

// =============== 2 · seguridad ===============
{
  const a = await abrir({ B: fondo() }); prem(a, true);
  const comidas = `const n=nut(); nd(); for (let d=1; d<=40; d++){ const k=dayKey(Date.now()-d*${D}); n.diario[k]=[{id:'a'+d,fid:'09003',gr:100,m:'almuerzo'},{id:'c'+d,fid:'09003',gr:100,m:'cena'}].concat(d%3?[]:[{id:'d'+d,fid:'09003',gr:50,m:'desayuno'}]); }
    n.fast.history=[]; for (let i=1;i<=6;i++){ const s=Date.now()-i*2*${D}; n.fast.history.push({start:s,end:s+12*3600000,goalH:16}); }`;
  datos(a, 9, comidas); a.ev('S.cuaderno=null; cuadAprender()');
  ok('aprende las comidas que se salta y los ayunos que corta', tipos(a).includes('comidas') && tipos(a).includes('ayuno'), tipos(a).join());
  for (const [n, cod] of [['TCA', `saludSet('tca',true)`], ['menor de 18', `S.profile.age=16`], ['IMC bajo', `S.profile.weight=45; S.measures=[{id:'m0',date:Date.now()-${D},weight:45}]`]]) {
    datos(a, 9, comidas + cod + ';'); a.ev('S.cuaderno=null; cuadAprender()');
    ok(`${n}: nada de comidas ni ayuno`, !items(a).some(x => x.g === 'alimentacion') && !a.ev(`Object.values(S.cuaderno.items).some(x=>x.g==='alimentacion')`), tipos(a).join());
  }
  // si ya lo había aprendido y después marca TCA, deja de verse y se olvida
  datos(a, 9, comidas); a.ev('S.cuaderno=null; cuadAprender()'); a.ev(`saludSet('tca',true); cuadAprender()`);
  ok('si marca TCA después, lo de alimentación se olvida', !a.ev(`Object.values(S.cuaderno.items).some(x=>x.g==='alimentacion')`));
  a.cerrar();
}

// =============== 3 · borrar, borrar todo, pausa ===============
{
  const a = await abrir({ B: fondo() }); prem(a, true);
  datos(a, 9); a.ev('S.cuaderno=null; cuadAprender()');
  a.ev(`A.cuadBorrar('fuerza:press_banca')`); await espera(20); a.w.document.querySelector('#modals .scrim:last-child [data-a="cbm"]').click(); await espera(150);
  a.ev('cuadAprender()');
  ok('borrar una cosa: no vuelve con los datos de antes', !items(a).some(x => x.k === 'fuerza:press_banca') && items(a).some(x => x.k === 'fuerza:press_banca_man'));
  a.ev(`for (let i=0;i<3;i++){ const t=Date.now()+(i+1)*60000; S.sessions.push({id:'n'+i,start:t-36e5,end:t,items:[{exId:'press_banca',sets:[{kg:90,reps:5,done:true}]}]}); } save(true);`);
  a.ev(`(()=>{ const d=Date.now; Date.now=()=>d()+4*60000; try{ cuadAprender(); } finally{ Date.now=d; } })()`);
  ok('vuelve a aprenderla con 3 entrenos nuevos de después de borrarla', items(a).some(x => x.k === 'fuerza:press_banca' && x.n === 3), JSON.stringify(items(a).find(x => x.k === 'fuerza:press_banca')));
  a.ev('A.cuadBorrarTodo()'); await espera(20); a.w.document.querySelector('#modals .scrim:last-child [data-a="cbm"]').click(); await espera(150); a.ev('cuadAprender()');
  ok('borrar todo: solo vuelve lo que sale de los entrenos de después (los 3 nuevos), nada de los de antes', items(a).length === 1 && items(a)[0].k === 'fuerza:press_banca' && items(a)[0].n === 3, JSON.stringify(items(a).map(x => x.k + ':' + x.n)));
  datos(a, 9); a.ev('S.cuaderno=null; cuadAprender()'); a.ev('A.cuadPausa()');
  const n0 = items(a).length; a.ev(`S.sessions.push({id:'x',start:Date.now()-36e5,end:Date.now(),items:[{exId:'peso_muerto',sets:[{kg:100,reps:5,done:true}]}]});`); a.ev('cuadAprender()');
  ok('en pausa no aprende y PandarIA no usa lo aprendido', a.ev('S.cuaderno.pausa===true') && items(a).length === n0 && a.ev('PF_cuaderno().length') === 0);
  a.ev('A.cuadPausa()'); ok('al reanudar, se usa otra vez', a.ev('PF_cuaderno().length') > 0);
  prem(a, false); ok('en gratis las sugerencias no usan nada (aprende en silencio)', a.ev('PF_cuaderno().length') === 0 && items(a).length > 0);
  ok('sin errores', !a.errores.length, a.errores.join(' | '));
  a.cerrar();
}

// =============== 4 · las 3 copias ===============
{
  const B = fondo(), a = await abrir({ B }); prem(a, true);
  datos(a, 9); await a.ev('almArrancar()'); await a.cola(); a.ev('S.cuaderno=null; cuadAprender(); save(true)'); await a.cola(); await a.ev('almPedir(true)'); await a.cola();
  const copias = [1, 2, 3].map(i => B.F.get('cuaderno/copia-' + i));
  ok('las 3 copias están escritas, iguales y con su huella', copias.every(c => typeof c === 'string' && c === copias[0] && a.ev(`(()=>{ const t=${JSON.stringify(copias[0])}, j=t.lastIndexOf('\\n'); return almSuma(t.slice(0,j))===t.slice(j+1); })()`)));
  const orden = B.st.escr; ok('el cuaderno va en su propio archivo (cuaderno.json)', a.ev('!!ALM.ind.f["cuaderno.json"]'));
  const bueno = a.ev('JSON.stringify(S.cuaderno.items)'); const ls = lsDe(a); a.cerrar();
  // se daña el cuaderno guardado (sin su huella): al abrir se usa la copia
  const L = JSON.parse(ls[KEY]); L.cuaderno.items['fuerza:press_banca'].f = 9999; const ls2 = Object.assign({}, ls, { [KEY]: JSON.stringify(L) });
  const b = await abrir({ B: fondo(B.F), ls: ls2 }); await b.ev('almArrancar()'); await b.cola(); await espera(50);
  ok('cuaderno dañado: al abrir se usa la copia sana más nueva', b.ev('JSON.stringify(S.cuaderno.items)') === bueno && b.ev('PF_almacen().diag.some(x=>/se usa la copia/.test(x))'));
  b.cerrar();
  // y si también están dañadas las copias, se rehace desde el historial
  for (const i of [1, 2, 3]) B.F.set('cuaderno/copia-' + i, 'x');
  const c = await abrir({ B: fondo(B.F), ls: ls2 }); prem(c, true); await c.ev('almArrancar()'); await c.cola(); await espera(50);
  ok('sin copias sanas, se rehace desde el historial (sin avisar)', c.ev(`S.cuaderno.items['fuerza:press_banca'].f`) < 1000 && c.ev('almSuma(cuadContenido(S.cuaderno))===S.cuaderno.h') && !c.w.document.querySelector('#modals .scrim'));
  ok('sin errores', !c.errores.length, c.errores.join(' | '));
  c.cerrar();
}

// =============== 5 · la pantalla en 3 idiomas, gratis y Premium ===============
{
  const a = await abrir({ B: fondo() });
  datos(a, 9, `S.gustos={quita:{sentadilla:3},pone:{}};`); a.ev('S.cuaderno=null; cuadAprender()');
  const pant = () => { a.ev(`LAYERS.length=0; renderLayers(); openLayer('cuaderno')`); return a.w.document.querySelector('#layers .layer:last-child').textContent; };
  prem(a, false); const g = pant();
  ok('gratis: cuántas cosas y sus títulos, con candado, sin el detalle, y «Ver Premium»', /ya aprendió \d+ cosas/.test(g) && /Tu fuerza en/.test(g) && /🔒/.test(g) && !/fuerza estimada/.test(g) && /Ver Premium/.test(g));
  ok('gratis también puede borrar y pausar', !!a.w.document.querySelector('#layers [data-a="cuadBorrar"]') && !!a.w.document.querySelector('#layers [data-a="cuadPausa"]'));
  prem(a, true); const p = pant();
  ok('Premium: el detalle, la confianza, desde cuándo y en qué se basa', /fuerza estimada/.test(p) && /confianza (alta|media|baja)/.test(p) && /desde el/.test(p) && /sesiones/.test(p) && !/🔒/.test(p));
  const ES = /\b(fuerza|sesiones|confianza|desde el|repeticiones|semanas|Aprender de mis datos|Borrar)\b/;
  for (const lg of ['en', 'pt']) { a.ev(`S.settings.lang='${lg}'`); const t = pant(); ok(`en ${lg === 'en' ? 'inglés' : 'portugués'}, sin español`, !ES.test(t) && t.length > 200, (t.match(ES) || [])[0]); }
  a.ev(`S.settings.lang='es'`);
  ok('Ajustes › Mi cuenta lleva a «Qué aprendió PandarIA»', a.ev(`SCREENS.ajGrupo({g:'cuenta'})`).includes('data-a="cuadAbrir"'));
  ok('sin NaN, undefined ni «…» cortando', !/NaN|undefined/.test(g + p));
  ok('sin errores', !a.errores.length, a.errores.join(' | '));
  a.cerrar();
}

// =============== 6 · viaja con los datos; «Borrar todos los datos» ===============
{
  const B = fondo(), a = await abrir({ B }); prem(a, true);
  datos(a, 9); a.ev('S.cuaderno=null; cuadAprender(); save(true)');
  ok('partir y unir los datos conserva el cuaderno idéntico', a.ev(`(()=>{ const D=JSON.parse(datosJSON()); const {T,ind}=almTextos(D,1); const U=almLeerTextos(T,ind); return almIgual(D,U) && !!T['cuaderno.json']; })()`));
  ok('la copia que se exporta lleva el cuaderno', a.ev(`!!JSON.parse(datosParaExportar()).cuaderno`));
  await a.ev('almArrancar()'); await a.cola(); await a.ev('almPedir(true)'); await a.cola();
  ok('antes de borrar están las copias', B.F.has('cuaderno/copia-1'));
  a.ev('A.wipeData()'); await espera(30); { const fu = a.w.document.querySelector('#fundM [data-a="cbm"]'); if (fu) { fu.click(); await espera(800); } } a.w.document.querySelector('#modals .scrim:last-child [data-a="cbm"]').click(); await espera(300); await a.cola(); await espera(50); await a.cola();
  ok('«Borrar todos los datos» borra el cuaderno y sus copias', !a.ev('S.cuaderno') && ![1, 2, 3].some(i => B.F.has('cuaderno/copia-' + i)), [...B.F.keys()].join());
  a.cerrar();
}
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(mal ? 1 : 0);
