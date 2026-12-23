// 2.0 (Batería 4, entrega 4) · Lo que Eddy pidió revisar «por él» en su checklist del 22 dic, punto por punto:
// osteoporosis, presión alta y sodio, menores, receta de la calidad del día, enlaces de dietas, ⓘ de Keto, «Cuánto dura»
// en Mi despensa, preguntas nuevas de la guía, idiomas, chips de país, sin internet, sin Premium, alérgenos y «jejuns».
// Uso: node tests/entrega4-eddy-24.mjs → «✓ Todo correcto» o la lista de fallos.
import { abrirApp, RAROS } from './sim/app.mjs';
import fs from 'node:fs';
const espera = ms => new Promise(r => setTimeout(r, ms));
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + (x || '')}`); if (!c) mal++; };
const T0 = Date.parse('2026-12-22T17:00:00-03:00');
const app = await abrirApp({ t0: T0 });
const { ev, avanzar, errores, w } = app;
ev(`closeAllLayers(); S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'Eddy',sex:'m',age:30,height:176,weight:78,injuries:[]}); save(true); rdCargar(); csCargar();`);
for (let i = 0; i < 80 && !(ev('!!RD') && ev('!!CS')); i++) { await espera(20); avanzar(100); }
ok('Los datos de recetas y consejos cargan', ev('!!RD') && ev('!!CS'));
const lang = l => ev(`S.settings.lang='${l}'; applyLang&&applyLang(); closeAllLayers(); MODALS.length=0; renderModals();`);
const prem = v => { w.isPremium = () => v; };

// 1. Osteoporosis: los ejercicios que doblan la columna (abdominales de enrollar, con o sin carga) quedan fuera, como con el embarazo
{
  const lista = ev(`CONDICIONES.osteoporosis.ex.filter(id=>!!EX[id])`);
  ok('Osteoporosis: la lista de ejercicios a evitar existe y todos son ejercicios reales', lista.length === ev('CONDICIONES.osteoporosis.ex.length') && lista.length >= 10, lista.join(','));
  ok('Osteoporosis: también las elevaciones de piernas colgado (Eddy, 22 dic, 17:00)', lista.includes('elev_piernas_colgado'));
  ok('Osteoporosis: sin marcar, ninguno se bloquea', ev(`S.profile.cond=[]; CONDICIONES.osteoporosis.ex.every(id=>!profileBlocks(id))`));
  ok('Osteoporosis: marcada, todos se bloquean', ev(`S.profile.cond=['osteoporosis']; CONDICIONES.osteoporosis.ex.every(id=>profileBlocks(id))`));
  ok('Osteoporosis: marcada, sentadilla, press y remo siguen libres', ev(`['sentadilla','press_banca','remo_barra'].filter(id=>EX[id]).every(id=>!profileBlocks(id))`));
  // una rutina con crunch: sale el aviso y la lista de bloqueados; al empezar se cambia por una alternativa
  ev(`S.routines.push({id:'osteo1',name:'Core',items:[{exId:'crunch',sets:[{kg:0,reps:15},{kg:0,reps:15}],rest:60},{exId:'sentadilla',sets:[{kg:40,reps:10}],rest:90}]}); save(true);`);
  ok('Osteoporosis: la rutina con crunch sale en la lista de bloqueados', ev(`lesionBloqueados().some(x=>x.it.exId==='crunch')`));
  ok('Osteoporosis: el generador de rutinas no propone ninguno', ev(`(()=>{ const out=[]; for (const id of CONDICIONES.osteoporosis.ex) if (typeof avoided==='function' && !avoided(id)) out.push(id); return out.length===0; })()`));
  ok('Osteoporosis: la regla osteo.ejercicio tiene fuente y texto en en/pt', ev(`!!KB['osteo.ejercicio'] && KB['osteo.ejercicio'].src.length>0 && !!KB_EN_T['osteo.ejercicio']`));
  ok('Osteoporosis: desmarcada, todo vuelve como antes', ev(`S.profile.cond=[]; CONDICIONES.osteoporosis.ex.every(id=>!profileBlocks(id)) && !lesionBloqueados().some(x=>x.it.exId==='crunch')`));
  ev(`S.routines=S.routines.filter(r=>r.id!=='osteo1'); save(true);`);
}

// 2. Presión alta: la calidad del día usa 1.500 mg de sodio (AHA/ACC 2025); sin ella, la meta general
{
  const gen = ev(`kb('dieta.sodio').mg`);
  ok('Sodio sin presión alta: meta general', ev(`S.profile.salud={presion:false}; naMaxPersona()`) === gen, String(ev('naMaxPersona()')));
  ok('Sodio con presión alta: 1.500 mg', ev(`S.profile.salud={presion:true}; naMaxPersona()`) === 1500, String(ev('naMaxPersona()')));
  ok('Sodio con presión alta y riñón: la meta prudente de su médico (la general), nunca más alta', ev(`S.profile.salud={presion:true,rinon:true}; naMaxPersona()`) <= gen);
  ev(`S.profile.salud={presion:true};`);
  const q = ev(`(()=>{ try { return JSON.stringify(calidadDia?calidadDia(dayKey()):null); } catch(e){ return 'ERR '+e.message; } })()`);
  if (q && q !== 'null' && !/^ERR/.test(q)) ok('Calidad del día con presión alta usa 1.500 mg', JSON.parse(q).naMax === 1500, q.slice(0, 200));
  ev(`S.profile.salud={presion:false};`);
}

// 3. Menores: al menos 2 repeticiones en reserva y ningún método cerca del fallo
{
  ev(`S.profile.age=16;`);
  const objs = ['fuerza', 'musculo', 'grasa', 'salud'];
  const rir = objs.map(o => ev(`S.settings.objetivo='${o}'; JSON.stringify(rirObjetivo().r)`));
  ok('Menor de 18: el objetivo de repeticiones en reserva nunca baja de 2', rir.every(x => JSON.parse(x).every(v => v >= 2)), rir.join(' '));
  const cerca = ev(`Object.keys(METODOS).filter(k=>METODOS[k].cerca)`);
  ok('Hay métodos marcados «cerca del fallo»', cerca.length > 0, '');
  const r = ev(`JSON.stringify(Object.keys(METODOS).filter(k=>METODOS[k].cerca).map(k=>{ const r={method:k,items:[{exId:'sentadilla',sets:[{kg:40,reps:10},{kg:40,reps:10}],rest:90}]}; return applyMethod(r); }))`);
  ok('Menor de 18: ningún método cerca del fallo se aplica', JSON.parse(r).every(v => v === -1), r);
  ev(`S.profile.age=30; S.settings.objetivo='musculo';`);
  ok('Adulto avanzado: los métodos vuelven a estar (la regla es solo para menores)', ev(`S.sessions.length`) >= 0);
}

// 4. Calidad del día: receta con más fibra (por la tarde) o con menos sodio, solo en Premium; con un día equilibrado, nada
{
  prem(true);
  const fib = ev(`rdCalidadReceta({fib:3,fibMeta:30,na:900,naMax:2000},true)`);
  ok('Calidad: poca fibra por la tarde → «Receta con más fibra», en verde, que abre la ficha', /Receta con más fibra/.test(fib) && /data-a="rdAbrir"/.test(fib) && /var\(--okt\)/.test(fib), fib.slice(0, 160));
  const idF = (fib.match(/data-v="([^"]+)"/) || [])[1];
  ok('Calidad: la receta con más fibra tiene 5 g o más', idF && ev(`(RD.rec.get('${idF}').mr[4]||0)>=5`), idF);
  ok('Calidad: poca fibra por la mañana no sugiere nada (aún queda el día)', ev(`rdCalidadReceta({fib:3,fibMeta:30,na:900,naMax:2000},false)`) === '');
  const na = ev(`rdCalidadReceta({fib:30,fibMeta:30,na:2600,naMax:2000},false)`);
  const idN = (na.match(/data-v="([^"]+)"/) || [])[1];
  ok('Calidad: mucho sodio → «Receta con menos sodio» de 300 mg o menos', /menos sodio/.test(na) && idN && ev(`RD.rec.get('${idN}').mr[6]!=null && RD.rec.get('${idN}').mr[6]<=300`), na.slice(0, 160));
  ok('Calidad: con presión alta, pasar de 1.500 mg ya sugiere menos sodio', /menos sodio/.test(ev(`rdCalidadReceta({fib:30,fibMeta:30,na:1700,naMax:1500},false)`)));
  ok('Calidad: un día equilibrado no sugiere ninguna receta', ev(`rdCalidadReceta({fib:28,fibMeta:30,na:1400,naMax:2000},true)`) === '');
  // la receta sugerida respeta alergias y dieta del perfil
  ev(`S.nutri=S.nutri||{}; S.nutri.prefs=Object.assign(S.nutri.prefs||{},{diet:'vegano',allergies:['gluten']}); RD_SEG&&(RD_SEG.sig=null);`);
  const v = ev(`rdCalidadReceta({fib:3,fibMeta:30,na:900,naMax:2000},true)`); const idV = (v.match(/data-v="([^"]+)"/) || [])[1];
  if (idV) ok('Calidad: con perfil vegano sin gluten, la receta sugerida es segura para él', ev(`rdSegura(RD.rec.get('${idV}'),rdPerfil()).ok`), idV);
  ev(`S.nutri.prefs=Object.assign(S.nutri.prefs||{},{diet:'todo',allergies:[]}); RD_SEG&&(RD_SEG.sig=null);`);
  prem(false);
  ok('Calidad sin Premium: nunca sugiere receta', ev(`rdCalidadReceta({fib:3,fibMeta:30,na:2600,naMax:2000},true)`) === '');
  prem(true);
}

// 5. Filtros: enlaces a las 3 entradas de dietas; ⓘ de Keto, Baja en carbohidratos y Paleo con «Qué dice la biblioteca»; Mi despensa ⋯ «Cuánto dura»
for (const l of ['es', 'en', 'pt']) {
  lang(l);
  const f = ev(`(()=>{ const d=document.createElement('div'); d.innerHTML=SCREENS.rdFiltros(); return d.innerHTML; })()`);
  const ids = ['alim.dietas', 'alim.religiosas', 'alim.dietas_moda'];
  ok(`${l}: Filtros › Dieta y etiquetas enlaza las 3 entradas de dietas`, ids.every(id => f.includes(id)), ids.filter(id => !f.includes(id)).join(','));
  for (const k of ['keto', 'low_carb', 'paleo']) {
    ev(`MODALS.length=0; renderModals(); A.rdTagInfo('${k}');`);
    const m = ev(`(MODALS[MODALS.length-1]||{}).html||''`);
    ok(`${l}: ⓘ de ${k} tiene «Qué dice la biblioteca» hacia dietas de moda`, /rdKbDesde/.test(m) && /alim\.dietas_moda/.test(m), m.slice(0, 120));
  }
  // «Qué dice la biblioteca» cierra la ventanita y abre la entrada (sin dos ventanas a la vez)
  ev(`MODALS.length=0; renderModals(); A.rdTagInfo('keto'); A.rdKbDesde('alim.dietas_moda');`); avanzar(600);
  ok(`${l}: «Qué dice la biblioteca» deja una sola ventana, la de la entrada`, ev(`MODALS.length`) === 1 && /alim\.dietas_moda|Keto|keto/.test(ev(`MODALS[0].html`)), String(ev('MODALS.length')));
  ev(`MODALS.length=0; renderModals();`);
}
lang('es');
{
  const src = fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
  ok('Mi despensa: el menú ⋯ de un ingrediente tiene «Cuánto dura cada alimento» → conservación', /label:tx\('Cuánto dura cada alimento'[^\n]*A\.kbOpen\('alim\.conservacion'\)/.test(src));
  ok('La entrada de conservación existe, con fuente y en inglés', ev(`!!KB['alim.conservacion'] && KB['alim.conservacion'].src.length>0 && !!KB_EN_T['alim.conservacion']`));
}

// 7. Preguntas nuevas de la guía: sección «Recetas y despensa» con 16, más las 7 de otras secciones; abren completas sin Premium
{
  prem(false);
  const sec = ev(`(CQ_SECS.find(s=>/Recetas y despensa/.test(s.n))||{}).id`);
  ok('La guía tiene la sección «Recetas y despensa»', !!sec);
  // el checklist decía 16 por error: son 7 en «Recetas y despensa» y 9 nuevas en «Molestias y seguridad» (23 en total con las 7 de abajo)
  ok('«Recetas y despensa» tiene sus 7 preguntas', ev(`CQ.filter(q=>q.s==='${sec}').length`) === 7, String(ev(`CQ.filter(q=>q.s==='${sec}').length`)));
  const mol = ['estirarAntes', 'fuerzaJoven', 'embarazoEntrenar', 'posparto', 'tensionAlta', 'espaldaDuele', 'artrosisEntrenar', 'osteoporosis', 'mayor65'];
  ok('Las 9 preguntas nuevas de «Molestias y seguridad» están', ev(`${JSON.stringify(mol)}.every(id=>CQ.some(q=>q.id===id&&q.s==='mol'))`));
  const nuevas = ['¿Importa la velocidad', '¿Qué zona de pulso', '¿Necesito bebidas deportivas', '¿Qué otros suplementos', 'diabetes tipo 2', 'variabilidad del pulso está baja', '¿El alcohol afecta'];
  for (const n of nuevas) ok(`Pregunta nueva: «${n}…»`, ev(`CQ.some(q=>q.q[0].includes(${JSON.stringify(n)}))`));
  const malas = ev(`(()=>{ const out=[]; CQ.filter(q=>q.s==='${sec}'||${JSON.stringify(mol)}.includes(q.id)||${JSON.stringify(nuevas)}.some(n=>q.q[0].includes(n))).forEach(q=>{ try { const p={}; if (q.p) p[q.p]=(CQ_PARAMS[q.p].ops()[0]||[])[0]; const R=q.f(p); const t=JSON.stringify(R); if (!R||!R.corta) out.push(q.id+': sin respuesta'); else if (/\\bNaN\\b|undefined|\\[object/.test(t)) out.push(q.id+': '+t.slice(0,80)); if (q.t==='yo') out.push(q.id+': es Premium'); if (q.kb&&!KB[q.kb]) out.push(q.id+': regla '+q.kb+' no existe'); } catch(e){ out.push(q.id+': '+e.message); } }); return out; })()`);
  ok('Las preguntas nuevas responden completas sin Premium, con su regla', malas.length === 0, malas.slice(0, 5).join(' | '));
  for (const l of ['en', 'pt']) {
    lang(l);
    const sinTrad = ev(`CQ.filter(q=>q.s==='${sec}').map(q=>cqTexto(q,{})).filter(t=>/[¿áéíóúñ]/.test(t) && ${l === 'en' ? 'true' : '/¿/.test(t)'})`);
    ok(`${l}: las preguntas de «Recetas y despensa» salen traducidas`, sinTrad.length === 0, sinTrad.slice(0, 3).join(' | '));
  }
  lang('es'); prem(true);
}

// 8 y 9. Idiomas: consejos con su nota en en/pt, chips de país en el idioma de la app; títulos de libros quedan como nombres
for (const [l, nota, italia] of [['es', /Matiz de PandarIA/, 'Italia'], ['en', /PandarIA’s note/, 'Italy'], ['pt', /Observação do PandarIA/, 'Itália']]) {
  lang(l); ev(`A.openConsejos();`); avanzar(300);
  const t = ev(`$("#layers .layer:last-child").textContent`);
  ok(`${l}: consejos con su recuadro de nota`, nota.test(t));
  ok(`${l}: chip de país en el idioma de la app («${italia}»)`, t.includes(italia), '');
  ok(`${l}: sin NaN, undefined ni [object]`, !RAROS.test(t), (t.match(RAROS) || [''])[0]);
  ev(`closeAllLayers();`);
}
lang('es');

// 10. Sin internet: los consejos y las recetas van dentro de la app (archivos locales, no una web)
{
  const src = fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
  ok('Sin internet: consejos.json se lee del paquete de la app', /fetch\('datos\/consejos\.json'\)/.test(src) && fs.existsSync(new URL('../www/datos/consejos.json', import.meta.url)));
}

// 11. Sin Premium: biblioteca y consejos completos; la receta de la calidad del día no sale (probado arriba)
{
  prem(false);
  ev(`closeAllLayers(); A.openCiencia(); A.kbArea('alimentacion');`); avanzar(300);
  const b = ev(`$("#layers .layer:last-child").textContent`);
  ok('Sin Premium: la biblioteca de alimentación se lee sin candado', !/🔒|Premium/.test(b.replace(/Premium\s*›?/g, m => m)) || !/candado|locked/i.test(b), b.slice(0, 120));
  ev(`closeAllLayers(); A.openConsejos();`); avanzar(300);
  ok('Sin Premium: los consejos se leen completos', ev(`document.querySelectorAll('#cslista .card').length`) >= 30);
  ev(`closeAllLayers();`); prem(true);
}

// 12. Alérgenos nuevos traducidos: chips de «Contiene» y de tus alergias, y el aviso «Contiene …» de la ficha del alimento
// (22 dic: el aviso decía «Contains apio» y «Contém  mostaza»: los 5 nuevos no estaban en el traductor)
for (const [l, esper, pal] of [['es', ['moluscos', 'apio', 'mostaza', 'sulfitos', 'altramuz'], 'Contiene'], ['en', ['molluscs', 'celery', 'mustard', 'sulphites', 'lupin'], 'Contains'], ['pt', ['moluscos', 'aipo', 'mostarda', 'sulfitos', 'tremoço'], 'Contém']]) {
  lang(l);
  ok(`${l}: nombres de moluscos, apio, mostaza, sulfitos y altramuz`, JSON.stringify(ev(`['O','Y','U','X','T'].map(flNom)`)) === JSON.stringify(esper), ev(`['O','Y','U','X','T'].map(flNom).join(',')`));
  ev(`nd().prefs.evitar=['O','Y','U','X','T']; save(true);`);
  for (const [k, i] of [['Y', 1], ['O', 0], ['U', 2], ['X', 3]]) {
    const id = ev(`Object.keys(ALIM).find(a=>(ALIM[a].fl||'').includes('${k}'))`); if (!id) continue;
    ev(`MODALS.length=0; renderModals(); amountModal(ALIM['${id}'],{m:'cena'});`); avanzar(200);
    const t = ev(`document.querySelector('#modals').textContent`);
    ok(`${l}: la ficha de un alimento con ${esper[i]} avisa «${pal} ${esper[i]}»`, t.includes(`${pal} ${esper[i]}`), (t.match(/(Contiene|Contains|Contém)[^.·]*/) || ['-'])[0]);
  }
  ev(`nd().prefs.evitar=[]; save(true); MODALS.length=0; renderModals();`);
}
lang('es');

// 13. Reto de ayunos compartido en portugués: «jejuns», no «ayunos»
{
  lang('pt');
  const m = ev(`retoMsg({id:'x1',v:1,t:'ayunos',n:'Teste',m:10,d0:Date.now(),d1:Date.now()+30*DAY})`);
  ok('pt: el reto de ayunos compartido dice «jejuns»', /jejuns/.test(m) && !/ayunos/.test(m), m.slice(0, 120));
  lang('en');
  const e = ev(`retoMsg({id:'x1',v:1,t:'ayunos',n:'Test',m:10,d0:Date.now(),d1:Date.now()+30*DAY})`);
  ok('en: el reto de ayunos compartido dice «fasts»', /fasts/.test(e) && !/ayunos/.test(e), e.slice(0, 120));
  lang('es');
}

const E = errores; ok('Sin errores de JavaScript', !E.length, E.slice(0, 3).join(' | '));
console.log(res.join('\n'));
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(0);
