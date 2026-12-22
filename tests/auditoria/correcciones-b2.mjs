// Correcciones de la auditoría 1.13 · batería 2 (datos, Salud y reloj): comprueba que cada arreglo está aplicado.
// Uso: node tests/auditoria/correcciones-b2.mjs
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const leer = p => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const html = leer('www/index.html'), nat = leer('www/native.js'), wjs = leer('www/watch.js'), pre = leer('www/premium.js');
const swift = n => leer('watch/PandarIAWatch/' + n + '.swift');
const espera = ms => new Promise(r => setTimeout(r, ms));
const res = []; let fallos = 0;
const ok = (n, c, info) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${info ? ' · ' + info : ''}`); if (!c) fallos++; };
async function app(o = {}){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 160)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = o.region || 'UY';
    if (o.ls) Object.entries(o.ls).forEach(([k, v]) => w.localStorage.setItem(k, v));
    if (o.now){ let now = o.now; const RD = w.Date; class FD extends RD { constructor(...a){ if (a.length === 0) super(now); else super(...a); } static now(){ return now; } } w.Date = FD; }
    w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
  const w = dom.window; await espera(300); w.__errs = errs;
  if (!o.crudo) w.eval(`window.isPremium=()=>${o.prem !== false}; window.confetti=()=>{}; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'A',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]}); S.measures=[{id:'m',date:Date.now()-DAY,peso:80}]; save();`);
  if (o.lang) w.eval(`A.setLang('${o.lang}')`);
  return w;
}
const clic = (w, sel, re) => { const b = [...w.document.querySelectorAll(sel)].find(x => !re || re.test(x.textContent)); if (b) b.dispatchEvent(new w.MouseEvent('click', {bubbles: true})); return !!b; };

// --- reloj y widget en modo hábitos (#3 pendiente de la batería 1)
ok('Reloj: NutriIPhone tiene «habitos» y la pantalla no muestra kcal en modo hábitos', /var habitos: Bool\? = nil/.test(swift('Datos')) && /if n\.habitos == true \{/.test(swift('Nutricion')) && /tienda\.habitos \? p\.l/.test(swift('Nutricion')));
ok('Reloj: watch.js manda habitos y sin kcal ni meta', /habitos: true, kcal: 0, p: 0, c: 0, g: 0/.test(wjs) && /if \(!o\.habitos\) try\{ const c = calcNutrition\(\)/.test(wjs));
ok('Widget Android: en modo hábitos, sin cifras (kGoal 0 y «Modo hábitos»)', /hab: true\}/.test(nat) && /kLeft: tx\('Modo hábitos'/.test(nat));

// --- #6 Health Connect en tramos de ≤30 días con límite alto
ok('#6 lecturas de Salud en tramos de 30 días y límite 1000', /async function leerTramos/.test(nat) && /limit: 1000/.test(nat) && !/limit: 30\}\)/.test(nat) && !/limit: 40\}\)/.test(nat));
// --- #71 pasos del entreno: una sola fuente
ok('#71 pasos del entreno: la fuente que más contó, no la suma', /pasos = Math\.max\(0, \.\.\.Object\.values\(por\)\)/.test(nat));
// --- #7 libras en el reloj
ok('#7 reloj en lb y oz (unidades del iPhone, corona de 2,5 lb)', /unidades: \{peso:/.test(wjs) && /enum Unidad/.test(swift('EntrenoEnCurso')) && /2\.5 \/ 2\.20462/.test(swift('EntrenoEnCurso')) && /Unidad\.paso(Kg|\(x\))/.test(swift('EnVivoView')));
// --- #70 «corona» con la muñeca bajada
ok('#70 con la muñeca bajada se ve la unidad, no «corona»', (swift('EnVivoView').match(/foco && !aod/g) || []).length >= 3);
// --- #23 tamaño del contexto del reloj
// (PF_watchDebug solo existe con el plugin; se comprueba en el código)
ok('#23 recorte por tamaño en watch.js', /const MAX_CTX = 48000/.test(wjs));

// --- #8 calorías a Salud: energía activa con la regla de la app; nada si pasa de 4 h
{ const w = await app(); const r = JSON.parse(w.eval(`(()=>{ const s={start:Date.now()-3600e3,end:Date.now(),intensity:6}, s6={start:Date.now()-6*3600e3,end:Date.now(),intensity:6};
    return JSON.stringify({app:gastoSesion(s), act:gastoActivo(s), largo:gastoActivo(s6)}); })()`));
  ok('#8 energía activa = (MET − 1) × peso × horas y sin calorías si pasa de 4 h', r.act < r.app && Math.abs(r.act - Math.round((r.app / 80 - 1) * 80)) <= 10 && r.largo == null, JSON.stringify(r));
  ok('#8 native.js usa gastoActivo (no 3 + 0,45 × esfuerzo)', /gastoActivo\(sess\)/.test(nat) && !/3 \+ \(sess\.intensity \|\| 6\) \* 0\.45/.test(nat)); }
// --- #68 nombres traducidos en el aviso y en Salud
ok('#68 aviso del entreno en inglés y entreno en Salud con trS', /for \$\{trS\(r\.name\)\}!/.test(nat) && /trS\(sess\.routineName\)/.test(nat));
// --- #57 SDNN en iPhone
ok('#57 en iPhone la variabilidad se llama SDNN del Apple Watch', /SDNN, del Apple Watch/.test(nat) && /SDNN que toma el Apple Watch/.test(html));
// --- #59 pulso máximo propio
{ const w = await app(); const a = w.eval('fcMax()'); w.eval(`S.settings.watch=Object.assign(S.settings.watch||{},{fcMax:195});`); const b = w.eval('fcMax()');
  ok('#59 fcMax usa el pulso máximo de Ajustes › Apple Watch', a === 187 && b === 195, `${a} → ${b}`); }
// --- #65 motivo «reloj» en Premium
ok('#65 Premium explica el motivo del reloj y no dibuja el recuadro vacío', /reloj:'Las opciones avanzadas del Apple Watch/.test(pre) && /REASONS\[p\.reason\]\) b \+=/.test(pre));
// --- #56 nota de Salud
ok('#56 aviso de que corregir o borrar no llega a Salud', /Si corriges o borras una comida, un vaso de agua, un peso o un entreno/.test(nat));

// --- #25 entreno olvidado: pregunta la hora de fin
{ const w = await app(); w.eval(`const r=newRoutine({name:'X',items:[buildItem('sentadilla','musculo',2)],goal:'musculo'}); S.active={routineId:r.id,name:'X',start:Date.now(),items:r.items.map(it=>activeItemFrom(it,r)),rest:null,rec:{},intensity:6}; save();`); await espera(50);
  w.eval(`S.active.start=Date.now()-10*3600e3; const s=S.active.items[0].sets[0]; s.done=true; s.kg=60; s.reps=8; s.at=Date.now()-9*3600e3; finishWorkout('keep');`); await espera(150);
  const pregunta = !!w.document.getElementById('finHora'), n0 = w.eval('S.sessions.length');
  clic(w, '#modals [data-a="cbm"]', /Guardar con esa hora|Save with that time/); await espera(250);
  const r = JSON.parse(w.eval(`JSON.stringify({n:S.sessions.length, min:Math.round((S.sessions[S.sessions.length-1].end-S.sessions[S.sessions.length-1].start)/60000)})`));
  ok('#25 a las 10 h pregunta la hora real y propone la última serie (+2 min)', pregunta && n0 === 0 && r.n === 1 && r.min >= 60 && r.min <= 63, JSON.stringify(r)); }
{ const w = await app(); w.eval(`const r=newRoutine({name:'X',items:[buildItem('sentadilla','musculo',2)],goal:'musculo'}); S.active={routineId:r.id,name:'X',start:Date.now(),items:r.items.map(it=>activeItemFrom(it,r)),rest:null,rec:{},intensity:6}; save();`); await espera(50);
  w.eval(`S.active.start=Date.now()-50*60e3; finishWorkout('keep');`); await espera(150);
  ok('#25 un entreno normal se guarda sin preguntar', !w.document.getElementById('finHora') && w.eval('S.sessions.length') === 1); }

{ const w = await app(); w.eval(`const r=newRoutine({name:'X',items:[buildItem('sentadilla','musculo',2)],goal:'musculo'}); S.active={routineId:r.id,name:'X',start:Date.now()-5*3600e3,items:r.items.map(it=>activeItemFrom(it,r)),rest:null,rec:{},intensity:6}; save(); finishWorkout('keep');`); await espera(150);
  const t = w.eval(`(()=>{ const d=new Date(S.active.start+45*60e3); return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'); })()`);
  w.document.getElementById('finHora').value = t; clic(w, '#modals [data-a="cbm"]', /Guardar con esa hora/); await espera(250);
  const m = w.eval(`Math.round((S.sessions[S.sessions.length-1].end-S.sessions[S.sessions.length-1].start)/60000)`);
  ok('#25 la hora que escribes es la que se guarda', m >= 44 && m <= 45, m + ' min'); }   // los segundos del inicio cuentan
// --- #17 bonos de retos de semanas pasadas
{ const w = await app({now: new Date(2026, 11, 28, 10).getTime()}); w.eval(`S.plan={days:[1,3,5],order:[]};
    for (let d=new Date(2026,10,30,9);d<new Date(2026,11,28);d.setDate(d.getDate()+1)) if ([1,3,5].includes(d.getDay())) S.sessions.push({id:uid(),routineId:'x',routineName:'X',start:d.getTime(),end:d.getTime()+3600e3,items:[{exId:'sentadilla',sets:[{t:'n',kg:50,reps:8,done:true}]}],intensity:6,prs:[]});
    MP_MEMO=null; save();`);
  const r = JSON.parse(w.eval(`(()=>{ const C=mpCalc(); const D=C.dias||{}; let b=0; Object.keys(D).forEach(k=>{ if (k<'2026-12-28') b+=D[k].bono||0; }); return JSON.stringify({bonos:b}); })()`));
  ok('#17 los bonos de las semanas ya cerradas siguen sumando', r.bonos >= 60, JSON.stringify(r)); }

// --- #18 meta de agua de cada día
ok('#18 Mi PandarIA, informe y retos usan la meta de cada día', /const meta=k=>wGoalDia\(k\)/.test(html) && /waterToday\(k\)>=wGoalDia\(k\)\)\.length/.test(html) && /try\{ wGuardaMeta\(\); \}catch\(e\)\{\}/.test(html));
// --- #20 hora de las comidas
{ const w = await app(); const r = JSON.parse(w.eval(`(()=>{ const ayer=diaMenos(1); return JSON.stringify({cena:new Date(horaEn(ayer,'cena')).getHours(), hoy:Math.abs(horaEn(dayKey(),'cena')-Date.now())<5000}); })()`));
  ok('#20 una cena anotada para ayer queda a las 21 h de ayer', r.cena === 21 && r.hoy, JSON.stringify(r)); }
// --- #34 cambio de hora
{ const w = await app({now: new Date(2027, 2, 15, 0, 30).getTime()}); const a = w.eval('diaMenos(1)');
  ok('#34 «ayer» por fecha (no restando 24 h)', a === '2027-03-14', a); }
// --- #54 entreno que cruza la medianoche
{ const w = await app({now: new Date(2026, 11, 15, 8).getTime()}); w.eval(`S.sessions.push({id:'m',routineId:'x',routineName:'X',start:new Date(2026,11,14,23,20).getTime(),end:new Date(2026,11,15,0,40).getTime(),items:[],intensity:6,prs:[]}); save();`);
  ok('#54 un entreno de 23:20 a 00:40 cuenta el día en que empezó', w.eval('trainedToday().length') === 0); }
// --- #67 ayunos que se cruzan
{ const w = await app(); w.eval(`const f=nut().fast; f.history.push({start:Date.now()-30*3600e3,end:Date.now()-14*3600e3,goalH:16,ok:true}); save(); A.fastEdit('nuevo');`); await espera(80);
  w.eval(`MV.feS=toLocalInput(Date.now()-28*3600e3); MV.feE=toLocalInput(Date.now()-16*3600e3);`); clic(w, '#modals [data-a="cbm"]', /Guardar|Añadir|Save|Add/); await espera(100);
  ok('#67 no deja guardar un ayuno que se cruza con otro', w.eval('nut().fast.history.length') === 1); }
// --- #45 datos raros
{ const w = await app(); const r = JSON.parse(w.eval(`(()=>{ nut(); delete S.nutri.fast; const a=!!nut().fast&&Array.isArray(nut().fast.history);
    const d={routines:[{id:'r',name:'R',items:null}],sessions:[{id:'s',start:'2026-12-01T10:00',end:'1764583200000',items:null}],measures:[{id:'m',date:'2026-12-01',peso:'80,5'}],profile:{weight:'80,5'}}; sanearDatos(d);
    return JSON.stringify({a, items:Array.isArray(d.routines[0].items), st:typeof d.sessions[0].start, en:typeof d.sessions[0].end, peso:d.measures[0].peso, pw:d.profile.weight}); })()`));
  ok('#45 nut() completa el ayuno y se arreglan números y fechas como texto', r.a && r.items && r.st === 'number' && r.en === 'number' && r.peso === 80.5 && r.pw === 80.5, JSON.stringify(r)); }
// --- #66 datos dañados
{ const w = await app({crudo: true, ls: {'pandaria-fit-v1': '{"v":5,"routines":[{"id":"r1","name":"Mi rut'}});
  ok('#66 con datos dañados queda una copia de rescate', (w.localStorage.getItem('pandaria-fit-v1-rescate') || '').startsWith('{"v":5') && w.eval('!!window.PF_DANADO')); }
// --- #26 borrar todo
{ const w = await app({lang: 'en'}); w.eval(`S.settings.unit='lb'; save(true); localStorage.setItem(premigKey(DATA_VER-1),'{}');`);
  w.eval('A.wipeData()'); await espera(50); clic(w, '#modals [data-a="cbm"]', /Borrar|Delete/); await espera(500);
  const r = JSON.parse(w.eval(`JSON.stringify({lang:S.settings.lang, unit:S.settings.unit, onb:S.settings.onboarded, premig:premigList().length, bienvenida:LAYERS.some(l=>l.t==='onboard')})`));
  ok('#26 borrar todo conserva idioma y unidades, borra copias y abre la bienvenida', r.lang === 'en' && r.unit === 'lb' && !r.onb && r.premig === 0 && r.bienvenida, JSON.stringify(r)); }
// --- #52 peso del perfil
{ const w = await app(); w.eval(`S.measures=[{id:'a',date:Date.now()-30*DAY,peso:80},{id:'b',date:Date.now()-2*DAY,peso:78}]; save(); openLayer('profile',{});`); await espera(80);
  const v = w.document.getElementById('pf_weight').value; w.document.getElementById('pf_weight').value = '76'; w.eval('A.pfSave()'); await espera(60);
  ok('#52 el perfil muestra el último peso y guardar uno nuevo crea un registro', v === '78' && w.eval('bodyWeight()') === 76, `${v} → ${w.eval('bodyWeight()')}`); }
// --- #51 avisos de agua que cruzan la medianoche
ok('#51 el horario de agua puede cruzar la medianoche', /const cruza = String\(n\.waterTo\) <= String\(n\.waterFrom\)/.test(nat));

// --- #21 + #60 código de rutina v3
{ const w = await app(); const r = JSON.parse(w.eval(`(()=>{ const tarde=CODE_IDS.slice(300,306); const it=[buildItem('mov_articular','musculo',2),...tarde.filter(exExiste).map(id=>buildItem(id,'musculo',2))]; it[0].warm=true; it[0].rest=10;
    const r=newRoutine({name:'C',items:it,goal:'musculo'}); const {code,skipped}=encodeRoutine(r); const d=decodeRoutine(code);
    let cortado='', cambiado=''; try{ decodeRoutine(code.slice(0,code.length-6)); cortado='aceptado'; }catch(e){ cortado=String(e); }
    const c2=code.slice(0,8)+(code[8]==='A'?'B':'A')+code.slice(9); try{ decodeRoutine(c2); cambiado='aceptado'; }catch(e){ cambiado=String(e); }
    return JSON.stringify({skipped, n:d.items.length, esperado:it.length, warm:!!d.items[0].warm, rest0:d.items[0].rest, cortado, cambiado}); })()`));
  ok('#21 código v3: ejercicios más allá del 256 y calentamiento con 10 s', r.skipped === 0 && r.n === r.esperado && r.warm && r.rest0 === 10, JSON.stringify(r));
  ok('#60 código cortado o cambiado: «incompleto o cambiado»', r.cortado === 'cambiado' && r.cambiado === 'cambiado', JSON.stringify(r)); }
// --- #24 tarjeta historia
ok('#24 récord debajo de la lista en el formato historia y singular', /const yRec=fmt==='historia'\?Math\.min\(H-150,yy\+10\):1205;/.test(html) && /\.length===1\?tx\('Récord','Record'/.test(html));
// --- #48 récords de fuerza estimada en el resumen
ok('#48 el resumen cuenta los récords de fuerza estimada', /session\.prE=L/.test(html) && /s\.prs\.length\+\(s\.prE\|\|\[\]\)\.length/.test(html));
// --- #46 Tu mes / Tu año
{ const w = await app({lang: 'pt'}); w.eval(`S.settings.unit='lb';`); const r = JSON.parse(w.eval(`JSON.stringify({v:volGrande(10500), h:fmtNum(1.5)})`));
  ok('#46 con libras «k lb» y horas con coma', /k lb$/.test(r.v) && r.h === '1,5', JSON.stringify(r)); }
// --- #50 metas
{ const w = await app({lang: 'en'}); ok('#50 nombre del tipo de meta traducido', w.eval(`goalTipoN('cintura')`) === 'Waist'); }
// --- #44 fechas de las gráficas
{ const w = await app({lang: 'en'}); const a = w.eval(`fmtDiaMes(new Date(2026,11,7).getTime())`); ok('#44 fechas de las gráficas con el mes («Dec 7»)', /Dec/.test(a) && /7/.test(a), a); }
// --- #43 CSV
{ const w = await app({lang: 'pt'}); w.eval(`S.sessions.push({id:'c',routineId:'x',routineName:'Empuje A',start:Date.now()-DAY,end:Date.now()-DAY+3600e3,items:[{exId:'press_banca',sets:[{t:'c',kg:42.5,reps:10,done:true}]}],intensity:6,prs:[]}); save();`);
  const L = w.eval('buildCSV()').split('\n'); ok('#43 CSV en portugués con punto y coma y coma decimal', /^data;hora;rotina/.test(L[0]) && /aquecimento/.test(L[1]) && /;42,5;/.test(L[1]), L[0].slice(0, 40) + ' | ' + L[1]); }
// --- #64 ciclo
{ const w = await app(); w.eval(`S.profile.sex='x'; S.ciclo={on:true,inicios:[Date.now()-60*DAY]}; save(); A.cicloOtra();`); await espera(60);
  w.document.getElementById('cicloF').value = w.eval('diaMenos(30)'); clic(w, '#modals [data-a="cbm"]'); await espera(300);
  const r = JSON.parse(w.eval(`JSON.stringify({n:S.ciclo.inicios.length, html:cicloHtml().includes('cicloBorrar')})`));
  ok('#64 ciclo: anotar otra fecha, borrar una y verlo con «otra» opción de sexo', r.n === 2 && r.html, JSON.stringify(r)); }
// --- #61 código de barras
ok('#61 nombre en el idioma de la app, 100 ml para bebidas y mensajes distintos', /product_name_en,product_name_pt/.test(html) && /r\.sinKcal\?tx/.test(html) && /error:'servidor'/.test(html));
// --- #63 modo viaje
{ const w = await app(); const r = JSON.parse(w.eval(`JSON.stringify({sent:travelSwap('sentadilla',VIAJE_EQ.pc,[]), pm:travelSwap('peso_muerto',VIAJE_EQ.pc,[]), gr:travelSwap('paseo_granjero',VIAJE_EQ.pc,[])})`));
  ok('#63 viaje: sin salto para principiantes, bisagra con puente y sin cambio se quita', r.sent !== 'sentadilla_salto' && /puente/.test(r.pm || '') && r.gr == null, JSON.stringify(r)); }
// --- #49 Reto sin pesas
ok('#49 «Reto sin pesas» sin ejercicio con banco', /\{n:'Reto sin pesas',l:3,g:'resistencia',ex:\['flexiones_archer'/.test(html));
// --- #39 porciones
ok('#39 porciones engañosas corregidas', /1 entera:1660/.test(html) && !/1 taza:528/.test(html) && !/1 porción:653/.test(html) && !/1 porción:510/.test(html) && /1 entera:863/.test(html));
// --- #36 Sierra
// Desde la Batería 4 el pescado se llama «Sierra cocida»; las entradas viejas del diario con «Sierra» pasan por dNom.
{ const w = await app({lang: 'en'}); const r = JSON.parse(w.eval(`JSON.stringify({pez:trS(ALIM['15060'].n), viejo:trS(dNom({fid:'15060', n:'Sierra'})), ej:trS(getEx('pil_sierra').n)})`));
  ok('#36 «Sierra» el pescado y «La sierra» de Pilates se traducen bien', r.pez === 'Spanish mackerel, cooked' && r.viejo === 'Spanish mackerel, cooked' && r.ej === 'Saw', JSON.stringify(r)); }
// --- #74 temporada terminada
ok('#74 texto de la pantalla de desbloqueo con la temporada terminada', /mpTerminada\(\)\?tx\('Esta temporada ya terminó/.test(html));

console.log(res.join('\n')); console.log(`\n${res.length - fallos} de ${res.length} correctas`);
process.exit(fallos ? 1 : 0);
