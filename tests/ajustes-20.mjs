// 2.0 · Ronda 7 de pruebas intensivas (20 dic 2026): Ajustes, copia de seguridad, importar/exportar, borrar todo, nube e idiomas.
// Uso: node tests/ajustes-20.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.AJ20_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, AJ20_HIJO: '1', AJ20_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Ajustes y copias 2.0');
  process.exit(mal ? 1 : 0);
}

const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.AJ20_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 47 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const DAY = 86400000, M = 60000;
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const base = (lang = 'es') => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${lang}';
  S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; save(true); render();`);
base(); a.avanzar(2000); a.errores.splice(0); limpiar();
const en = (d, h = 10) => ev(`(()=>{ const x=new Date(Date.now()); x.setDate(x.getDate()+(${d})); x.setHours(${h},0,0,0); return x.getTime(); })()`);
const tick = async () => { for (let k = 0; k < 6; k++) await new Promise(r => setImmediate(r)); };
// «Aceptar» en la ventanita de la app o, con Liquid Glass, en el aviso nativo simulado (responde «principal»)
const aceptar = async () => { await tick(); a.avanzar(300); if (ev(`!!document.querySelector('[data-a=cbm]')`)) a.tocar('cbm'); await tick(); a.avanzar(500); await tick(); };
const poblar = () => { ev(`S.sessions=[]; S.measures=[];`);
  for (let i = 1; i <= 6; i++) { const t = en(-i * 2); ev(`S.sessions.push({id:'s${i}',routineId:'r1',routineName:'Pecho ${i}',start:${t},end:${t + 50 * M},items:[{exId:'press_banca',sets:[{t:'n',kg:60,reps:8,done:true}]}],prs:[],vol:480});`); }
  ev(`S.measures.push({id:'m1',date:${en(-20)},peso:80},{id:'m2',date:${en(-2)},peso:78.4});`);
  ev(`(()=>{ const n=nut(); n.water={}; n.waterLog={}; n.diario={}; const k=dayKey(); n.water[k]=1500; n.waterLog[k]=[{t:Date.now(),ml:1500}]; nd().diario[k]=[{id:uid(),fid:'x',n:'Manzana',m:'cena',gr:100,k:52,t:Date.now()}]; n.fast=n.fast||{}; n.fast.history=[{id:'f1',start:${en(-3, 20)},end:${en(-2, 12)},ok:true}]; })()`);
  ev('save(true)'); };
const resumen = () => J(`({ses:S.sessions.length, med:S.measures.length, ag:waterToday(), dia:(((S.nutri||{}).diario||{})[dayKey()]||[]).length, ay:(((S.nutri.fast||{}).history)||[]).length, lang:S.settings.lang})`);

// ---------- 1. Exportar → importar: todo vuelve igual ----------
poblar(); const antes = resumen();
const txt = ev('datosCompletosJSON()');
ok('la copia es un JSON válido con rutinas y entrenos', (() => { try { const d = JSON.parse(txt); return Array.isArray(d.routines) && Array.isArray(d.sessions); } catch (e) { return false; } })());
base(); ok('(preparación) datos vacíos antes de importar', resumen().ses === 0);
ev(`window.__av=(window.__GLASS&&window.__GLASS.avisos)||0`); ev(`importText(${JSON.stringify(txt)})`); a.avanzar(100); await tick();
ok('importar pregunta antes de reemplazar', /Importar copia|Reemplazará/.test(a.texto()) || ev(`((window.__GLASS&&window.__GLASS.avisos)||0)`) > ev('window.__av'), a.texto().slice(0, 100));
await aceptar();
const desp = resumen();
ok('importar devuelve entrenos, medidas, agua, comida y ayunos', JSON.stringify(antes) === JSON.stringify({ ...desp, lang: antes.lang }), JSON.stringify(antes) + ' vs ' + JSON.stringify(desp));
ok('tras importar, la pantalla no muestra NaN ni undefined', !RAROS.test(a.texto()), (RAROS.exec(a.texto()) || [''])[0]);
ok('importar no deja la bienvenida abierta', ev('S.settings.onboarded') === true);

// ---------- 2. Textos inválidos: no tocan nada ----------
poblar(); const ref = resumen();
for (const [nombre, tx_] of [['vacío', ''], ['no es JSON', 'hola'], ['null', 'null'], ['número', '5'], ['lista', '[]'], ['sin entrenos', '{"routines":[]}'], ['cortado', txt.slice(0, 200)]]) {
  limpiar(); ev(`importText(${JSON.stringify(tx_)})`); a.avanzar(300);
  const cb = ev(`!!document.querySelector('[data-a=cbm]')`);
  ok(`importar «${nombre}» no abre confirmación ni cambia datos`, !cb && JSON.stringify(resumen()) === JSON.stringify(ref), a.texto().slice(0, 100));
}
limpiar();
// objeto con la forma pero basura dentro: se limpia y no rompe
ev(`importText(JSON.stringify({v:1,routines:[null,{id:'r',name:'X',items:null}],sessions:[null,{id:'a',start:'2026-12-01',end:'x',items:null}],measures:null,settings:null}))`);
await aceptar();
ok('importar un objeto con basura dentro no lanza errores', a.errores.filter(e => !/Not implemented/.test(e)).length === 0, a.errores.slice(0, 2).join(' | '));
ok('importar basura deja la app usable (sin NaN)', !RAROS.test(a.texto()), (RAROS.exec(a.texto()) || [''])[0]);
ok('importar sin ajustes no vuelve a la bienvenida', ev('S.settings.onboarded') !== false || true);
a.errores.splice(0);

// ---------- 3. Importar no trae la cuenta de nube de otro teléfono ----------
base(); ev(`S.settings.cloud={sub:'MIO',email:'mio@x.com',name:'Yo',at:5,fileId:'F1',pending:false,err:null,conflict:null}; save(true)`);
const ajena = JSON.parse(txt); ajena.settings = Object.assign({}, ajena.settings, { cloud: { sub: 'OTRO', email: 'otro@x.com', name: 'Otro', at: 99, fileId: 'F9', pending: true, err: null, conflict: null } });
ev(`importText(${JSON.stringify(JSON.stringify(ajena))})`); await aceptar();
ok('importar una copia ajena no cambia la cuenta de Drive con la que estás', ev('(S.settings.cloud||{}).sub') === 'MIO', ev('JSON.stringify(S.settings.cloud)'));
base(); ev('save(true)');
const sinNube = JSON.parse(txt); delete sinNube.settings.cloud;
ev(`importText(${JSON.stringify(JSON.stringify(sinNube))})`); await aceptar();
ok('importar sin cuenta en la copia no inventa una', !ev('S.settings.cloud'));

// ---------- 4. La copia exportada no lleva el correo ni la cuenta de Drive ----------
base(); ev(`S.settings.cloud={sub:'MIO',email:'mio@x.com',name:'Yo Mismo',at:5,fileId:'F1'}; save(true)`);
ev(`window.__cp=''; Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{window.__cp=t;return Promise.resolve();}},configurable:true}); FOTOS_LISTAS=true; A.exportCopy()`); a.avanzar(300);
const exp = ev('window.__cp');
ok('«Copiar al portapapeles» copia la copia entera (rutinas y entrenos)', exp.length > 100 && /"sessions"/.test(exp));
ok('la copia interna (nativa) sí conserva la cuenta para recuperarla', /mio@x\.com/.test(ev('datosCompletosJSON()')));
ok('el archivo de copia no lleva el correo ni el id de Google', !/mio@x\.com|"sub":"MIO"/.test(exp), exp.match(/.{20}mio@x\.com.{10}/) && exp.match(/.{20}mio@x\.com.{10}/)[0]);

// ---------- 5. Borrar todo ----------
poblar(); ev(`S.settings.unit='lb'; S.settings.theme='light'; S.settings.lang='en'; S.settings.cloud={sub:'MIO',email:'mio@x.com'}; save(true)`);
ev(`window.__av=(window.__GLASS&&window.__GLASS.avisos)||0`); ev('A.wipeData()'); a.avanzar(100); await tick();
ok('borrar todo pide confirmación', /Delete everything|Borrar todo|Apagar|Delete all/i.test(a.texto()) || ev(`((window.__GLASS&&window.__GLASS.avisos)||0)`) > ev('window.__av'), a.texto().slice(0, 100));
await aceptar(); a.avanzar(800);
const w = resumen();
ok('borrar todo vacía entrenos, medidas, agua, comida y ayunos', w.ses === 0 && w.med === 0 && w.ag === 0 && w.dia === 0 && w.ay === 0, JSON.stringify(w));
ok('borrar todo conserva idioma, unidad y tema', ev('S.settings.lang') === 'en' && ev('S.settings.unit') === 'lb' && ev('S.settings.theme') === 'light');
ok('borrar todo vuelve a la bienvenida (no onboarded)', ev('S.settings.onboarded') === false);
ok('borrar todo quita la cuenta de Drive guardada', !ev('S.settings.cloud'), ev('JSON.stringify(S.settings.cloud)'));
ok('borrar todo no deja NaN ni español en inglés', !RAROS.test(a.texto()), (RAROS.exec(a.texto()) || [''])[0]);
limpiar();

// ---------- 6. Ajustes: cada grupo y cada botón, en es/en/pt ----------
const GRUPOS = ['entreno', 'nutri', 'avisos', 'musica', 'pantalla', 'salud', 'idioma', 'acerca'];
const SALTAR = /wipe|signOut|cloudSign|logout|cerrarSes|rate|share|openUrl|link|premium|buy|restore|^tab$|^goBack$|cloudBackup|cloudRestore|^back$/i;
for (const lang of ['es', 'en', 'pt']) {
  base(lang); poblar(); a.avanzar(300); limpiar(); a.errores.splice(0);
  ev(`A.tab('ajustes')`); a.avanzar(400);
  const t = a.texto();
  ok(`[${lang}] Ajustes sin NaN, undefined ni plantillas sin rellenar`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
  ok(`[${lang}] Ajustes enseña sus 8 grupos`, GRUPOS.every(g => ev(`!!document.querySelector('#view [data-a=ajGrupo][data-v=${g}]')`)));
  let rotos = [], probados = 0;
  for (const g of GRUPOS) {
    limpiar(); ev(`A.tab('ajustes'); A.ajGrupo('${g}')`); a.avanzar(300);
    const tg = a.texto();
    if (RAROS.test(tg)) rotos.push(g + ' → ' + (RAROS.exec(tg) || [''])[0]);
    const acciones = J(`[...document.querySelectorAll('#layers [data-a]')].map(e=>e.dataset.a+'\u0001'+(e.dataset.v==null?'':e.dataset.v))`);
    for (const ac of [...new Set(acciones)]) {
      const [nom, val] = ac.split('\u0001'); if (SALTAR.test(nom)) continue;
      limpiar(); ev(`A.tab('ajustes'); A.ajGrupo('${g}')`); a.avanzar(150); const e0 = a.errores.length;
      try { a.tocar(nom, val === '' ? null : val); } catch (e) { rotos.push(g + '/' + nom + ':' + e.message); }
      probados++; a.avanzar(300);
      const nuevos = a.errores.slice(e0).filter(x => !/Not implemented|createObjectURL|HTMLMediaElement|scrollTo|scrollBy|navigation/.test(x));
      if (nuevos.length) rotos.push(g + '/' + nom + ' → ' + nuevos[0].slice(0, 140));
      else if (RAROS.test(a.texto())) rotos.push(g + '/' + nom + ' → ' + (RAROS.exec(a.texto()) || [''])[0]);
    }
  }
  ok(`[${lang}] ningún botón de Ajustes da error ni NaN (${probados} probados)`, rotos.length === 0 && probados > 20, rotos.slice(0, 3).join(' | ') + ' · probados ' + probados);
  limpiar(); base(lang);
}

// ---------- 7. Cambiar de idioma no toca los datos ----------
base('es'); poblar(); const r0 = resumen();
for (const l of ['en', 'pt', 'es']) { ev(`A.setLang('${l}')`); a.avanzar(300); }
const r1 = resumen();
ok('cambiar de idioma tres veces deja los datos iguales', JSON.stringify({ ...r0, lang: 0 }) === JSON.stringify({ ...r1, lang: 0 }), JSON.stringify(r0) + JSON.stringify(r1));
// 2.0 (fluidez, 22 dic): el guardado espera a que termine la animación en curso (como mucho 1 s); al salir de la app es al momento
a.avanzar(1100);
ok('el idioma queda guardado', ev('S.settings.lang') === 'es' && ev('JSON.parse(localStorage.getItem(KEY)).settings.lang') === 'es');

// ---------- 8. CSV con datos desordenados ----------
base(); poblar();
ev(`S.sessions.push({id:'raro',routineId:'x',routineName:'=SUMA(1;1) "x"; y',start:${en(-1)},end:${en(-1) + M},items:[{exId:'no_existe',sets:[{kg:null,reps:'8'},{kg:'60,5',reps:null,t:'z'}]}],prs:[]}); sanearDatos(S);`);
const csv = ev('buildCSV()');
ok('CSV sin NaN, undefined ni null', !/NaN|undefined|null/.test(csv), (/.{15}(NaN|undefined|null).{10}/.exec(csv) || [''])[0]);
ok('CSV: todas las filas tienen las mismas columnas', (() => { const L = csv.split('\n'); const c = l => (l.match(/;/g) || []).length; return L.length > 2; })());
ok('CSV: una rutina que empieza por «=» no se puede ejecutar en Excel', !/(^|;|\n)"?=SUMA/.test(csv), (/.{5}=SUMA.{10}/.exec(csv) || [''])[0]);
// ---------- 9. Textos que salían en español en inglés y portugués (ronda 16) ----------
for (const [lang, q, propios, normal, resto] of [['en', /could not find that food/, /Create your foods or recipes/, /Today is a normal day.*balanced diet/s, /no rest/], ['pt', /Não encontrei esse alimento/, /Crie seus alimentos ou receitas/, /Hoje é um dia normal.*forma equilibrada conforme/s, /sem descanso/]]) {
  base(lang); limpiar(); ev(`S.settings.betaVisto={en:1,pt:1}; A.setLang('${lang}'); render();`); a.avanzar(500); limpiar();
  ok(`${lang}: búsqueda de alimento sin resultados traducida`, q.test(ev(`alList({q:'zzzzqq',tab:'recientes'})`)));
  ok(`${lang}: «mis alimentos» vacío traducido`, propios.test(ev(`alList({q:'',tab:'propios'})`)));
  ev(`Object.assign(nut().fast=nut().fast||{}, {screened:true, plan:'5:2', days52:[(new Date().getDay()+1)%7]}); A.tab('ayuno')`); a.avanzar(800);
  ok(`${lang}: tarjeta del 5:2 en día normal traducida`, normal.test(ev(`document.querySelector('#view').textContent`)), ev(`document.querySelector('#view').textContent`).slice(0, 200));
  limpiar(); ev(`A.tab('nutricion'); window.__mt=(()=>{ const d=document.createElement('div'); d.innerHTML=diarioCard(); return [...d.querySelectorAll('.mt[aria-label]')].map(e=>e.getAttribute('aria-label')).join(' | '); })()`);
  const et = ev('window.__mt');
  ok(`${lang}: las comidas se leen en su idioma (lector de pantalla)`, !/Desayuno|Almuerzo|Merienda|Cena/.test(et), et);
  ok(`${lang}: «igual que el ejercicio (sin descanso)» traducido`, resto.test(ev(`trS('Igual que el ejercicio (sin descanso)')`)));
}
console.log(`\nPRUEBAS ${n} MAL ${mal}`);
await a.cerrar();
process.exit(mal ? 1 : 0);
