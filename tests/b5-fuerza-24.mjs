// 2.0 · Batería 5, entrega 4 · «Tu fuerza», avisos «Aprendí…», lo aprendido en las sugerencias de Premium y la pantalla de Premium.
//  1. «Tu fuerza» en Premium: los 5 patrones, fuerza de hoy y cambio en 3 meses; el detalle con gráfica por meses, mejor marca,
//     saltos, proporciones, fuerza relativa y récord previsto (solo confianza alta y al alza; nunca en menores ni con dolor o lesión)
//  2. «Tu fuerza» en gratis: su mejor serie real (sin la fuerza estimada, que es Premium), la gráfica borrosa con su curva y,
//     sin datos, una gráfica «Ejemplo»; nada de récords previstos ni proporciones
//  3. avisos «Aprendí…»: la primera vez no se avisa lo ya sabido; Premium 1 al día y 3 por semana; gratis 1 por semana, con
//     candado y solo en el resumen; el mismo resumen enseña siempre el mismo; no en resúmenes viejos; interruptor; seguridad
//  4. lo aprendido en las sugerencias, solo en Premium: saltos reales (en kg, sin lastre y dentro de lo razonable), la última
//     serie un salto por debajo de la primera si se cansa (estable y nunca con dolor) y repeticiones previstas dentro del rango.
//     En gratis o en pausa, exactamente lo de antes
//  5. en inglés y portugués, sin español
import { spawnSync } from 'node:child_process';
if (!process.env.B5F_HIJO) { const r = spawnSync(process.execPath, ['--max-old-space-size=3072', new URL(import.meta.url).pathname], { stdio: 'inherit', env: { ...process.env, B5F_HIJO: '1' } }); process.exit(r.status == null ? 1 : r.status); }
const { abrir, espera } = await import('./b5-comun.mjs');
let mal = 0; const ok = (n, c, x) => { console.log(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + String(x || '').slice(0, 400)}`); if (!c) mal++; };
const D = 864e5;
// press banca con barra (sube 2,5 kg) y press con mancuernas (sube 2,5 kg: distinto de los 2 de serie), cada `cada` días;
// en press banca pierde 2 repeticiones de la primera a la última serie y hace 1 menos de las previstas
function datos(a, n, cada = 3, extra = '') {
  return a.ev(`(()=>{ S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'P',age:30,height:178,weight:80,sex:'h'}); const D=${D}, ahora=Date.now(); S.measures=[{id:'m0',date:ahora-D*5,weight:80}]; S.sessions=[]; S.cuaderno=undefined; S.settings.aprAv=[];
    for (let i=0;i<${n};i++){ const t=ahora-(${n}-i)*${cada}*D;
      S.sessions.push({id:'s'+i,start:t-50*60000,end:t,intensity:6,prs:[],items:[
        {exId:'press_banca',sets:[{kg:60+i*2.5,reps:8,sr:8,done:true},{kg:60+i*2.5,reps:7,sr:8,done:true},{kg:60+i*2.5,reps:6,sr:8,done:true}]},
        {exId:'press_banca_man',sets:[{kg:20+i*2.5,reps:10,sr:10,done:true},{kg:20+i*2.5,reps:10,sr:10,done:true},{kg:20+i*2.5,reps:10,sr:10,done:true}]}]}); }
    ${extra}
    save(true); return S.sessions.length; })()`);
}
const prem = (a, si) => a.ev(`window.isPremium=()=>${si}`);
const capa = a => a.ev("(document.getElementById('layers').lastElementChild||{}).innerHTML||''");
const texto = a => a.ev("(document.getElementById('layers').lastElementChild||{}).textContent||''").replace(/\s+/g, ' ');
const abre = async (a, js) => { a.ev(js); await espera(40); };

// =============== 1 · «Tu fuerza» en Premium ===============
{
  const a = await abrir({ B: null, sinArchivos: true }); prem(a, true); await espera(300); a.ev("LAYERS.length=0; renderLayers()");
  datos(a, 30, 6); a.ev('cuadAprender()');
  await abre(a, "openLayer('fuerza')"); let t = texto(a);
  ok('Premium: los 5 patrones, con press banca en empuje horizontal (fuerza y % en 3 meses) y «Entrena…» donde no hay datos',
    ['Empuje horizontal', 'Empuje vertical', 'Sentadilla', 'Bisagra de cadera', 'Tirón'].every(p => t.includes(p)) && /Press de banca con barra\s*[\d,]+ kg \+[\d,]+ % en 3 meses/.test(t) && /Entrena un ejercicio de este tipo 3 veces/.test(t), t.slice(0, 600));
  await abre(a, "A.fzEj('press_banca')"); t = texto(a); const h = capa(a);
  ok('detalle: fuerza estimada hoy, mejor marca real, gráfica por meses (svg), fuerza relativa, saltos y proporción',
    /Fuerza estimada hoy/.test(t) && /Tu mejor marca real: [\d,]+ kg × \d+/.test(t) && /<svg/.test(h) && /veces tu peso/.test(t) && /saltos en barra son de 2,5 kg/.test(t) && /es el \d+ % de tu/.test(t), t.slice(0, 900));
  ok('récord previsto con confianza alta y al alza', /A este ritmo, tu fuerza estimada en Press de banca con barra llegará a \d+ kg hacia (principios|mediados|finales) de/.test(t), t.slice(0, 900));
  a.ev("S.settings.avoid={press_banca:'molesta'}; FZ.dv=-1"); await abre(a, "renderLayers()");
  ok('sin récord previsto si el ejercicio le molesta', !/A este ritmo/.test(texto(a)));
  a.ev("S.settings.avoid={}; S.settings.dolor={press_banca:[{d:Date.now(),n:2}]}"); await abre(a, "renderLayers()");
  ok('sin récord previsto con dolor rojo en ese ejercicio', !/A este ritmo/.test(texto(a)));
  a.ev("S.settings.dolor={}; S.profile.age=16"); await abre(a, "renderLayers()"); t = texto(a);
  ok('menores: sin récord previsto ni fuerza relativa', !/A este ritmo/.test(t) && !/veces tu peso/.test(t), t.slice(0, 500));
  a.ev("S.profile.age=30"); await abre(a, "renderLayers()");
  ok('y con 30 años vuelven', /A este ritmo/.test(texto(a)) && /veces tu peso/.test(texto(a)));
  // la ficha del ejercicio tiene el botón y la tarjeta de Historial abre la pantalla
  await abre(a, "openLayer('exercise',{id:'press_banca',key:'press_banca'})");
  ok('la ficha del ejercicio tiene el botón «Tu fuerza»', /data-a="fzEj" data-v="press_banca"/.test(capa(a)));
  a.ev("LAYERS.length=0; renderLayers(); HSEG='resumen'; TAB='historial'; render()"); await espera(60);
  ok('arriba de Historial, la tarjeta «Tu fuerza»', /data-a="fzAbrir"/.test(a.ev("document.getElementById('view').innerHTML")));
  // con lastre: tu peso (la parte que mueves) más el lastre; sin lastre, repeticiones
  a.ev(`S.sessions.push({id:'x1',start:Date.now()-2*${D},end:Date.now()-2*${D}+3e6,intensity:6,prs:[],items:[{exId:'dominadas',sets:[{reps:9,done:true},{reps:7,done:true}]}]},{id:'x2',start:Date.now()-${D},end:Date.now()-${D}+3e6,intensity:6,prs:[],items:[{exId:'dominadas_lastre',sets:[{kg:10,reps:5,done:true}]}]}); save(true)`);
  await abre(a, "A.fzEj('dominadas')"); t = texto(a);
  ok('calistenia sin lastre: el máximo de repeticiones', /9 reps/.test(t) && !/Fuerza estimada hoy/.test(t), t.slice(0, 300));
  const f = a.ev("fzTodos()['dominadas_lastre'].v[0].v"), esp = a.ev('Math.round(e1rm(bodyWeight()*1+10,5)*10)/10');
  ok('calistenia con lastre: cuenta tu peso más el lastre', f === esp, `${f} ≠ ${esp}`);
  ok('sin errores', !a.errores.length, a.errores.join(' | '));
  a.cerrar();
}

// =============== 2 · «Tu fuerza» en gratis ===============
{
  const a = await abrir({ B: null, sinArchivos: true }); prem(a, false); await espera(300); a.ev("LAYERS.length=0; renderLayers()");
  datos(a, 30, 6); a.ev('cuadAprender()');
  await abre(a, "openLayer('fuerza')"); let t = texto(a), h = capa(a);
  ok('gratis: los 5 patrones con su mejor serie real de 3 meses, sin fuerza estimada ni %', /Press de banca con barra[\d,]+ kg × \d+ · mejor serie en 3 meses/.test(t) && !/% en 3 meses/.test(t) && /Tu fuerza completa · Premium/.test(t) && /data-a="openPremium"/.test(h), t.slice(0, 700));
  await abre(a, "A.fzEj('press_banca')"); t = texto(a); h = capa(a);
  ok('detalle gratis: gráfica borrosa con su curva real y botón a Premium; sin récord, proporciones ni fuerza relativa',
    /filter:blur/.test(h) && /<svg/.test(h) && !/Ejemplo/.test(t) && !/A este ritmo|veces tu peso|es el \d+ % de tu|Fuerza estimada hoy/.test(t) && /data-a="openPremium"/.test(h), t.slice(0, 600));
  a.ev("S.sessions=S.sessions.slice(-1); FZ.dv=-1"); await abre(a, "renderLayers()");
  ok('sin datos para la gráfica: una de ejemplo marcada «Ejemplo»', /Ejemplo/.test(texto(a)) && /filter:blur/.test(capa(a)), texto(a).slice(0, 400));
  ok('sin errores', !a.errores.length, a.errores.join(' | '));
  a.cerrar();
}

// =============== 3 · avisos «Aprendí…» ===============
{
  const a = await abrir({ B: null, sinArchivos: true }); prem(a, true); await espera(300); a.ev("LAYERS.length=0; renderLayers()");
  datos(a, 12, 3); a.ev('cuadAprender()');
  { const h0 = a.ev('S.cuaderno.h'), t0 = a.ev('S.cuaderno.t'); ok('sin nada nuevo, volver a aprender no toca el cuaderno (abrir la app no lo reescribe)', a.ev('cuadAprender()') === false && a.ev('S.cuaderno.h') === h0 && a.ev('S.cuaderno.t') === t0); }
  ok('la primera vez (al actualizar con historia) lo ya sabido no se avisa', a.ev("Object.values(S.cuaderno.items).every(x=>x.avisado&&!x.nuevo)") && a.ev('aprCandidato()') === null);
  // algo nuevo: se marca como recién aprendido
  const nuevo = k => a.ev(`(()=>{ const x=S.cuaderno.items['${k}']; x.nuevo=1; delete x.avisado; x.conf='media'; cuadSellar(S.cuaderno); })()`);
  const ses = (id, horas) => a.ev(`(()=>{ const s=S.sessions.find(x=>x.id==='${id}'); s.end=Date.now()-${horas}*36e5; return s.id; })()`);
  nuevo('fuerza:press_banca'); ses('s11', 0.1);
  let h1 = a.ev("aprAviso('resumen','s11')");
  ok('Premium: el aviso sale al final del resumen, con la frase y lo que cambia', /Aprendí algo nuevo: tu fuerza en/.test(h1) && /data-a="cuadAbrir"/.test(h1) && !/🔒/.test(h1), h1.slice(0, 300));
  ok('el mismo resumen enseña siempre el mismo aviso', a.ev("aprAviso('resumen','s11')") === h1);
  nuevo('fuerza:press_banca_man'); ses('s10', 0.2);
  ok('como mucho 1 al día', a.ev("aprAviso('resumen','s10')") === '' && a.ev("aprAviso('mi')") === '');
  // pasan los días: 3 por semana
  const ayer = () => a.ev("S.settings.aprAv.forEach(y=>{ y.t-=1.1*864e5; y.dia='2000-01-0'+(1+S.settings.aprAv.indexOf(y)); })");
  ayer(); ok('al día siguiente, otro (en Mi PandarIA si no fue tras un entreno)', /Aprendí algo nuevo/.test(a.ev("aprAviso('mi')")));
  ok('y Mi PandarIA enseña el mismo todo el día', /Aprendí algo nuevo/.test(a.ev("aprAviso('mi')")));
  ayer(); nuevo('saltos:barra'); ok('tercero de la semana', /Aprendí algo nuevo/.test(a.ev("aprAviso('mi')")));
  ayer(); nuevo('saltos:mancuernas'); ok('el cuarto de la semana, no', a.ev("aprAviso('mi')") === '' && a.ev("aprAviso('resumen','s9')") === '');
  a.ev("S.settings.aprAv=[]"); ses('s5', 30);
  ok('no sale en el resumen de un entreno viejo abierto desde el historial', a.ev("aprAviso('resumen','s5')") === '');
  a.ev("S.cuaderno.avisos=false; cuadSellar(S.cuaderno)"); ses('s9', 0.1);
  ok('con el interruptor apagado, ninguno', a.ev("aprAviso('resumen','s9')") === '' && a.ev("aprAviso('mi')") === '');
  a.ev("S.cuaderno.avisos=true; cuadSellar(S.cuaderno); S.settings.aprAv=[]");
  // gratis: 1 por semana, con candado y solo en el resumen
  prem(a, false);
  ok('gratis: nunca en Mi PandarIA', a.ev("aprAviso('mi')") === '');
  const g = a.ev("aprAviso('resumen','s9')");
  ok('gratis: el tema a la vista, el detalle con candado y el botón a Premium', /Aprendí algo nuevo: .*🔒/.test(g) && /data-a="openPremium"/.test(g) && !/saltos en .* son de/.test(g), g.slice(0, 400));
  nuevo('cansancio:press_banca'); ses('s8', 0.1); a.ev("S.settings.aprAv.forEach(y=>{ y.t-=2*864e5; y.dia='2000-01-01'; })");
  ok('gratis: 1 por semana', a.ev("aprAviso('resumen','s8')") === '');
  // seguridad
  prem(a, true); a.ev(`S.settings.aprAv=[]; S.profile.age=16; S.cuaderno.items['comidas:x']={k:'comidas:x',tipo:'comidas',g:'alimentacion',m:'cena',pct:40,conf:'alta',nuevo:1,n:30,ult:Date.now()}; Object.values(S.cuaderno.items).forEach(x=>{ if (x.g!=='alimentacion'){ x.avisado=1; delete x.nuevo; } }); cuadSellar(S.cuaderno)`);
  ok('menores: nada de comida, peso ni ayuno', a.ev('aprCandidato()') === null);
  a.ev("S.profile.age=30"); ok('y con 30 años, sí', a.ev("(aprCandidato()||{}).k") === 'comidas:x');
  ok('detecta cuando algo cambia de verdad (saltos de 2,5 a 2 kg) y no por poco', a.ev("cuadCambioReal({tipo:'saltos',salto:2.5},{tipo:'saltos',salto:2})") && !a.ev("cuadCambioReal({tipo:'cansancio',caida:2},{tipo:'cansancio',caida:2.4})"));
  ok('sin errores', !a.errores.length, a.errores.join(' | '));
  a.cerrar();
}

// =============== 4 · lo aprendido en las sugerencias ===============
{
  const a = await abrir({ B: null, sinArchivos: true }); prem(a, true); await espera(300);
  datos(a, 12, 3); a.ev('cuadAprender()');
  ok('aprendido: saltos de 2,5 kg en mancuernas y cansancio en press banca', a.ev("S.cuaderno.items['saltos:mancuernas'].salto") === 2.5 && a.ev("S.cuaderno.items['cansancio:press_banca'].caida") >= 2 && ['media', 'alta'].includes(a.ev("S.cuaderno.items['cansancio:press_banca'].conf")));
  ok('Premium: las mancuernas suben de 2,5 en 2,5 (lo de su gimnasio)', a.ev("incFor(getEx('press_banca_man'))") === 2.5);
  prem(a, false); ok('gratis: de 2 en 2, como siempre', a.ev("incFor(getEx('press_banca_man'))") === 2);
  prem(a, true); a.ev("S.settings.exUnit={press_banca_man:'lb'}");
  ok('en libras, los de siempre en libras', Math.abs(a.ev("incFor(getEx('press_banca_man'))") - 5 / 2.20462) < 1e-9);
  a.ev("S.settings.exUnit={}; S.cuaderno.items['saltos:mancuernas'].salto=17; cuadSellar(S.cuaderno)");
  ok('un salto que no es razonable para ese equipo no se usa', a.ev("incFor(getEx('press_banca_man'))") === 2);
  a.ev("S.cuaderno.items['saltos:mancuernas'].salto=2.5; S.cuaderno.pausa=true; cuadSellar(S.cuaderno)");
  ok('en pausa, los de siempre', a.ev("incFor(getEx('press_banca_man'))") === 2);
  a.ev("S.cuaderno.pausa=false; cuadSellar(S.cuaderno)");
  // una rutina de PandarIA con press banca, 3 series
  a.ev("window.__r=newRoutine({name:'T',items:[buildItem('press_banca','musculo',1)]}); __r.items[0].sets=[{t:'n',reps:8},{t:'n',reps:8},{t:'n',reps:8}]; __r.items[0].range=[6,10]; S.routines=[__r]");
  const sug = () => JSON.parse(a.ev("JSON.stringify(__r.items[0].sets.map((x,i)=>suggestSet(__r,__r.items[0],i)))"));
  const base = () => JSON.parse(a.ev("JSON.stringify(__r.items[0].sets.map((x,i)=>suggestSet0(__r,__r.items[0],i)))"));
  a.ev("S.cuaderno.items['sinceridad'].dif=-1.2; cuadSellar(S.cuaderno)");   // (hace 1 repetición menos de las previstas)
  let s = sug(), b = base();
  ok('cansancio: la última serie va un salto por debajo de la primera', s[2].kg === b[0].kg - 2.5 && /última serie/.test(s[2].why) && s[0].kg === b[0].kg, JSON.stringify(s));
  ok('sinceridad: las repeticiones previstas bajan 1, dentro del rango', s.every((x, i) => x.reps === Math.max(6, Math.min(10, b[i].reps - 1))), JSON.stringify(s.map(x => x.reps)) + ' / ' + JSON.stringify(b.map(x => x.reps)));
  a.ev("S.settings.dolor={press_banca:[{d:Date.now(),n:2}]}");
  ok('con dolor rojo, nada de lo aprendido (manda la seguridad)', JSON.stringify(sug()) === JSON.stringify(base()));
  a.ev("S.settings.dolor={}"); prem(a, false);
  ok('gratis: exactamente lo de antes', JSON.stringify(sug()) === JSON.stringify(base()));
  prem(a, true); a.ev("__r.pandaria=false");
  ok('en rutinas sin PandarIA, lo de antes', JSON.stringify(sug()) === JSON.stringify(base()));
  ok('sin errores', !a.errores.length, a.errores.join(' | '));
  a.cerrar();
}

// =============== 4b · la prueba gratis cuando ya aprendió 5 cosas ===============
{
  const a = await abrir({ B: null, sinArchivos: true }); prem(a, false); await espera(300);
  datos(a, 12, 3); a.ev('cuadAprender()');
  const n = a.ev('cuadLista().length');
  a.ev("window.pfPlanes=()=>({mensual:{plan:'mensual',trial:true},trimestral:{plan:'trimestral',trial:true}}); localStorage.removeItem(PRUEBA_K)");
  ok(`con ${n} cosas aprendidas y la prueba en la tienda: la tarjeta en Mi PandarIA`, n >= 5 && /Probar gratis/.test(a.ev('pruebaOfertaHtml()')) && /PandarIA ya aprendió \d+ cosas de ti/.test(a.ev('pruebaOfertaHtml()')));
  a.ev('A.pruebaNo()'); ok('al cerrarla no vuelve (una vez por teléfono)', a.ev('pruebaOfertaHtml()') === '');
  a.ev("localStorage.setItem(PRUEBA_K,JSON.stringify({t:Date.now()-8*864e5}))"); ok('a los 7 días deja de salir', a.ev('pruebaOfertaHtml()') === '');
  a.ev("localStorage.removeItem(PRUEBA_K); window.pfPlanes=()=>({mensual:{plan:'mensual',trial:false}})"); ok('si la tienda no le da la prueba, no sale', a.ev('pruebaOfertaHtml()') === '');
  a.ev("window.pfPlanes=()=>({mensual:{plan:'mensual',trial:true}})"); prem(a, true); ok('con Premium, no sale', a.ev('pruebaOfertaHtml()') === '');
  prem(a, false); a.ev("S.cuaderno.items={}; cuadSellar(S.cuaderno)"); ok('con menos de 5 cosas, no sale', a.ev('pruebaOfertaHtml()') === '');
  ok('sin errores', !a.errores.length, a.errores.join(' | '));
  a.cerrar();
}

// =============== 5 · inglés y portugués ===============
for (const L of ['en', 'pt']) {
  const a = await abrir({ B: null, sinArchivos: true }); prem(a, true); await espera(300); a.ev(`S.settings.lang='${L}'; LAYERS.length=0; renderLayers()`);
  datos(a, 30, 6); a.ev('cuadAprender()');
  const es = /(Entrena|fuerza|Empuje|Tirón|Bisagra|mejor serie|veces tu peso|A este ritmo|Cómo se calcula|hacia (principios|mediados|finales))/;
  await abre(a, "openLayer('fuerza')"); let t = texto(a);
  ok(`${L}: «Tu fuerza» sin español`, !es.test(t) && (L === 'en' ? /Horizontal push/.test(t) : /Empurrar horizontal/.test(t)), t.slice(0, 500));
  await abre(a, "A.fzEj('press_banca')"); t = texto(a);
  ok(`${L}: el detalle sin español`, !es.test(t) && (L === 'en' ? /At this pace/.test(t) : /Neste ritmo/.test(t)), t.slice(0, 600));
  a.ev("(()=>{ const x=S.cuaderno.items['fuerza:press_banca']; x.nuevo=1; delete x.avisado; x.conf='media'; cuadSellar(S.cuaderno); const s=S.sessions[S.sessions.length-1]; s.end=Date.now(); })()");
  const h = a.ev(`aprAviso('resumen','s29')`);
  ok(`${L}: el aviso «Aprendí…» sin español`, (L === 'en' ? /I learned something new/.test(h) : /Aprendi algo novo/.test(h)) && !/Aprendí|fuerza/.test(h), h.slice(0, 300));
  a.cerrar();
}

console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(mal ? 1 : 0);
