// 2.0 (Eddy, 24 dic 2026): Siri en el iPhone y el Apple Watch: 10 acciones, sus frases en es/en/pt y lo que contestan.
// Uso: node tests/asistentes-24.mjs
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
process.env.PLAT = 'ios'; process.env.NATIVO = '1'; process.env.RELOJ = '1';
const { abrirApp } = await import('./sim/app.mjs'); const { FRASES } = await import('../scripts/frases-siri.mjs');
let n = 0, mal = 0; const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL ${t}${x !== undefined ? ' · ' + String(x).slice(0, 400) : ''}`); } };
// ---------- frases ----------
const lee = f => readFileSync(f, 'utf8'), SW = { ios: lee('ios-widgets/App/PFAtajos.swift'), reloj: lee('watch/PandarIAWatch/IntentsReloj.swift') }, DIR = { ios: 'ios-widgets/App', reloj: 'watch/PandarIAWatch' };
ok('10 acciones como mucho (límite de Apple)', FRASES.length === 10);
const claves = s => [...s.matchAll(/^"((?:[^"\\]|\\.)*)" = "((?:[^"\\]|\\.)*)";$/gm)].map(m => [m[1], m[2]]);
FRASES.forEach(([k, , , L]) => { ok(`${k}: 5 frases o más`, L.length >= 5); [0, 1, 2].forEach(i => ok(`${k}: frases sin repetir`, new Set(L.map(f => f[i])).size === L.length));
  L.forEach(f => ok(`${k}: mismos datos en los tres idiomas`, f.length === 3 && f.every(x => (x.match(/@/g) || []).length === 1 && x.includes('{x}') === f[0].includes('{x}')), f)); });
for (const i of [0, 1, 2]) { const T = FRASES.flatMap(x => x[3].map(f => f[i].replace('{x}', '{' + ({ comida: 'comida', agua: 'bebida' }[x[0]] || 'dato') + '}')));   // «Añade {comida}» y «Añade {bebida}» no chocan: se dicen distinto
  ok('ninguna frase sirve para dos acciones', new Set(T).size === T.length, T.filter((x, j) => T.indexOf(x) !== j)); }
for (const p of ['ios', 'reloj']) {
  const s = SW[p], fr = s.slice(s.indexOf('// @frases'), s.indexOf('// @fin')); ok(`${p}: 10 atajos`, (fr.match(/AppShortcut\(intent/g) || []).length === 10);
  [...fr.matchAll(/intent: (\w+)\(\)/g)].forEach(m => ok(`${p}: existe ${m[1]}`, s.includes(`struct ${m[1]}: AppIntent`) || s.includes(`struct ${m[1]}: AudioPlaybackIntent`)));
  const enSwift = [...fr.matchAll(/^\s+"(.*)",?$/gm)].map(m => m[1].replace(/\\\(\\\.\$(\w+)\)/g, '${$1}').replace('\\(.applicationName)', '${applicationName}'));
  const usados = [...s.matchAll(/(?:LocalizedStringResource = |IntentDescription\(|TypeDisplayRepresentation = |title: |shortTitle: |Summary\(|\.(?:desayuno|almuerzo|merienda|cena|semana|deficit|agua|ayuno|proteina|recuperacion|puntos|entreno|cafe|te|infusion|leche|jugo|refresco): )"((?:[^"\\]|\\.)*)"/g)].map(m => m[1].replace(/\\\(\\\.\$(\w+)\)/g, '${$1}'));
  ok(`${p}: hay textos que mirar`, usados.length > 25, usados.length);
  for (const l of ['es', 'en', 'pt-BR']) {
    const A = new Map(claves(lee(`${DIR[p]}/${l}.lproj/AppShortcuts.strings`))), B = new Map(claves(lee(`${DIR[p]}/${l}.lproj/Localizable.strings`)));
    ok(`${p} ${l}: todas las frases traducidas`, enSwift.length === A.size && enSwift.every(x => A.has(x)), enSwift.filter(x => !A.has(x)));
    usados.forEach(x => ok(`${p} ${l}: texto «${x}»`, B.has(x)));
  }
}
ok('PFDatos.swift es igual en la app y en el plugin', lee('ios-widgets/Compartido/PFDatos.swift') === lee('plugins/pandaria-widgets/ios/Sources/PFWidgetsPlugin/PFDatos.swift'));
// ---------- respuestas ----------
const a = await abrirApp({ t0: Date.UTC(2026, 11, 24, 18), seed: 9 }), ev = c => a.ev(c), J = c => JSON.parse(ev(`JSON.stringify(${c})`)), tick = async () => { for (let i = 0; i < 6; i++) { a.avanzar(150); await new Promise(r => setTimeout(r, 5)); } };
const base = (lang, prem, prof = '') => ev(`(()=>{ window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${lang}';
  S.profile=Object.assign({name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]},{${prof}}); window.isPremium=()=>${prem}; if (typeof NUT_DAY!=='undefined') NUT_DAY=null; save(true); render(); })()`);
const F = J('Object.keys(ALIM).slice(0,400).filter(k=>ALIM[k]&&ALIM[k].k>40).slice(0,6)'); if (F.length < 4) ok('hay alimentos', false, F);
const come = (dias, m, ids) => ev(`(()=>{ const D=nd().diario; ${JSON.stringify(dias)}.forEach(i=>{ const k=dayKey(Date.now()-i*864e5); D[k]=(D[k]||[]).concat(${JSON.stringify(ids)}.map(f=>Object.assign(alimMac(alimGet(f),120),{id:uid(),fid:f,n:alimGet(f).n,gr:120,m:'${m}',t:Date.now()-i*864e5}))); }); save(true); if (typeof NUT_DAY!=='undefined') NUT_DAY=null; })()`);
const limpio = s => typeof s === 'string' && s && !/NaN|undefined|null|…|\s{2}|\.\.|«|~/.test(s);
const textos = v => [v.puntos, v.ult && v.ult.x, v.recu, v.prot, ...Object.values(v.beb || {}).map(b => b.t), v.semana, v.deficit, v.resta, ...Object.values(v.comer || {}), ...Object.values(v.comidas).map(c => c.t)].filter(x => x !== undefined);
if (!ev('!!RD')) { ev('rdCargar()'); for (let i = 0; i < 80 && !ev('!!RD'); i++) { a.avanzar(200); await new Promise(z => setTimeout(z, 100)); } } ok('recetas cargadas', ev('!!RD'));
const ES = /\b(llevas|semana|comida|hoy|entreno|días|proteína|recomiendo|Apuntado|desayuno|ración|todavía)\b/i;
for (const lang of ['es', 'en', 'pt']) for (const prem of [true, false]) {
  const t = `[${lang} ${prem ? 'premium' : 'gratis'}]`; base(lang, prem); a.errores.splice(0);
  let v = J('vozDatos()'); ok(`${t} sin datos no inventa comidas`, !Object.keys(v.comidas).length); textos(v).forEach(x => ok(`${t} texto limpio`, limpio(x), x));
  ok(`${t} gratis no recibe nada Premium`, prem ? !!v.deficit && !!v.comer : v.deficit === undefined && v.comer === undefined && v.resta === undefined, JSON.stringify(v));
  come([1, 2], 'desayuno', F.slice(0, 2)); ok(`${t} dos días no bastan`, !J('vozDatos()').comidas.desayuno);
  come([3], 'desayuno', F.slice(0, 2)); v = J('vozDatos()'); ok(`${t} tres días iguales: es la de siempre`, v.comidas.desayuno && v.comidas.desayuno.it.length === 2, JSON.stringify(v.comidas));
  ev(`nut().comidas=[{id:'c1',n:${JSON.stringify({ es: 'Mi desayuno', en: 'My breakfast', pt: 'Meu café da manhã' }[lang])},items:[{f:'${F[3]}',gr:200}]},{id:'c2',n:'Cena rota',items:[{f:'no_existe',gr:5}]}]; save(true)`);
  v = J('vozDatos()'); ok(`${t} la guardada con ese nombre va antes`, v.comidas.desayuno && v.comidas.desayuno.it.length === 1 && v.comidas.desayuno.it[0][0] === F[3], JSON.stringify(v.comidas)); ok(`${t} una guardada con un alimento que no existe no sale`, !v.comidas.cena);
  come([0], 'almuerzo', [F[0]]); v = J('vozDatos()'); textos(v).forEach(x => { ok(`${t} texto limpio`, limpio(x), x); if (lang === 'en') ok(`${t} sin español`, !ES.test(x.replace(/: .*/, '')), x); });
  if (prem) { ok(`${t} recomienda en las cuatro comidas`, Object.keys(v.comer).length >= 3, JSON.stringify(v.comer)); ok(`${t} el déficit cuenta lo comido`, /\d/.test(v.deficit), v.deficit); }
  // por voz: se apunta en su día y con su hora, una vez por orden
  const it = v.comidas.desayuno.it, ayer = ev('Date.now()-864e5'), n0 = ev(`(nd().diario[dayKey(${ayer})]||[]).length`);
  ev(`pfWidgetApply([{type:'comida',m:'desayuno',it:${JSON.stringify(it)},at:${ayer}}])`); a.avanzar(50); ok(`${t} apuntada en su día`, ev(`(nd().diario[dayKey(${ayer})]||[]).length`) === n0 + 1);
  for (const x of [`{type:'comida'}`, `{type:'comida',m:'desayuno',it:[null,5,['no_existe',3]]}`, `{type:'comida',m:'otra',it:[['${F[0]}',100]]}`]) { const b = ev('JSON.stringify(nd().diario).length'); ev(`pfWidgetApply([${x}])`); if (x !== `{type:'comida'}`) ok(`${t} orden rota no apunta nada`, ev('JSON.stringify(nd().diario).length') === b, x); }
  // reloj
  const w = J('PF_watchDebug().contexto'); ok(`${t} el reloj lleva las respuestas y no los alimentos`, w.voz && w.voz.semana && !JSON.stringify(w.voz.comidas).includes('"it"'), JSON.stringify(w.voz).slice(0, 200)); ok(`${t} el contexto del reloj cabe`, JSON.stringify(w).length < 60000);
  const h0 = ev('(nd().diario[dayKey()]||[]).length'), o = { c: 'comidaVoz', m: 'desayuno', id: 'v' + lang + prem, t: ev('Date.now()/1000') }; for (let i = 0; i < 2; i++) { ev(`__WL.mensaje(${JSON.stringify({ m: JSON.stringify(o) })})`); await tick(); }
  ok(`${t} desde el reloj: ${prem ? 'una sola vez' : 'sin Premium no apunta'}`, ev('(nd().diario[dayKey()]||[]).length') === h0 + (prem ? 1 : 0), ev('(nd().diario[dayKey()]||[]).length') + ' ' + h0);
  // ayuno por voz: terminar lo guarda con la hora pedida
  ev(`nut().fast.active={start:Date.now()-10*36e5,goalH:16}; pfWidgetApply([{type:'fastEnd',at:Date.now()-36e5}])`); ok(`${t} terminar ayuno`, !ev('!!nut().fast.active') && Math.abs(ev('(()=>{const L=nut().fast.history; const x=L.find(y=>Date.now()-y.end<72e5); return x?(x.end-x.start)/36e5:0})()') - 9) < .1);
  // modo hábitos y trastorno alimentario: ninguna cifra de comida
  ev('S.nutri.habitos=true'); v = J('vozDatos()'); [v.deficit, v.resta, ...Object.values(v.comer || {}), ...Object.values(v.comidas).map(c => c.t)].filter(Boolean).forEach(x => ok(`${t} modo hábitos sin calorías`, !/\d+ (kilocal|calories|quilocal|gram)/.test(x), x)); ev('S.nutri.habitos=false');
  // Ajustes › Siri
  ok(`${t} Siri está en Ajustes`, /data-v="siri"/.test(ev('viewAjustes()'))); ev(`A.ajGrupo('siri')`); a.avanzar(400); const tx0 = () => ev(`document.querySelector('#layers .layer:last-child, .layer:last-of-type')?.textContent||''`); ok(`${t} pantalla de Siri`, /PandarIA/.test(tx0()) && !/…|undefined/.test(tx0()) && (lang === 'es' || !/bloqueado, |Contestar|repites|Oye Siri/.test(tx0())), tx0());
  ev('A.vozBloqTog()'); a.avanzar(400); await tick(); ok(`${t} apagar «con el iPhone bloqueado»`, J('vozDatos()').bloq === false && /aria-checked="false"/.test(ev(`document.body.innerHTML`)) && J('LAYERS.map(l=>l.t)').pop() === 'ajGrupo', J('LAYERS.map(l=>l.t)')); ev('closeLayer()'); a.avanzar(500);
  ok(`${t} sin errores`, !a.errores.length, a.errores.join(' | '));
}
// menores y datos rotos: contesta sin fallar
base('es', true, 'age:15'); come([0], 'almuerzo', [F[0]]); ok('menor: no se habla de déficit', !/déficit/.test(J('vozDatos()').deficit), J('vozDatos()').deficit);
for (const r of [`nut().comidas=[null,5,{n:'desayuno'},{n:'desayuno',items:[null]}]`, `nd().diario={[dayKey(Date.now()-864e5)]:5}`, `rdS().voz=7`, `rdS().voz={dia:dayKey(),sig:1}`, `S.sessions=[{}]`, `S.plan={}`]) { let e = ''; base('es', true); try { ev(r); J('vozDatos()'); } catch (x) { e = x.message; } ok('datos rotos: ' + r, !e, e); }
// 25 dic (Eddy): Siri dice que PandarIA quiere comentar algo antes de ayunar → al abrir la app sale la pregunta, y el ayuno empieza a la hora en que se pidió
ev(`Object.defineProperty(document,'hidden',{value:false,configurable:true})`);
for (const lang of ['es', 'en', 'pt']) { base(lang, true); ev(`riesgoPeso=()=>({poco:true}); nut().fast={plan:'16:8',active:null,history:[],screened:true,blocked:false,motivos:[],days52:[1,4]}; window.__cb=null; if(!window.__cb0){ window.__cb0=confirmBox; confirmBox=o=>{ window.__cb=o; }; }`);
  ok(`${lang}: los datos de Siri avisan del riesgo`, J('vozDatos()').riesgo === true); ev(`window.__hace=Date.now()-20*6e4; pfWidgetApply([{type:'fastAsk',at:window.__hace}])`); await tick();
  ok(`${lang}: al abrir sale la pregunta`, !!ev('window.__cb&&window.__cb.title') && !ev('!!nut().fast.active'), ev(`JSON.stringify([S.watchAyuno||0,document.hidden,MODALS.length,!!S.active,typeof INT!=='undefined'&&!!INT,!!nut().fast.active,nut().fast.screened,typeof PF_ayunoPendiente,ayunoVetado()])`)); if (ev('!!window.__cb')) ev('window.__cb.ok()'); ok(`${lang}: si dice que sí, cuenta desde que se pidió`, Math.abs(ev('(nut().fast.active||{}).start') - ev('window.__hace')) < 1000);
  ev(`nut().fast.active=null; window.__cb=null; pfWidgetApply([{type:'fastAsk',at:Date.now()-2*36e5}])`); await tick(); ok(`${lang}: pasada una hora ya no pregunta`, !ev('!!window.__cb') && !ev('!!S.watchAyuno')); }
// 25 dic: proteína, recuperación (Premium), puntos, último entreno y otras bebidas
for (const lang of ['es', 'en', 'pt']) for (const prem of [true, false]) { const t = `[${lang} ${prem ? 'premium' : 'gratis'}] datos nuevos:`; a.errores.splice(0); base(lang, prem); let v = J('vozDatos()');
  ok(`${t} sin entrenos no inventa el último`, v.ult === undefined); ok(`${t} siete bebidas menos el agua`, Object.keys(v.beb).length === 6 && Object.values(v.beb).every(b => limpio(b.t)), JSON.stringify(v.beb)); if (lang !== 'es') ok(`${t} bebidas traducidas`, !/Leche|Jugo|Refresco|Café negro/.test(JSON.stringify(v.beb)), JSON.stringify(v.beb));
  ok(`${t} recuperación y proteína solo en Premium`, prem ? limpio(v.recu) && limpio(v.prot) : v.recu === undefined && v.prot === undefined, JSON.stringify([v.recu, v.prot]));
  ev(`S.sessions=[1,2,3,4].map(i=>({id:'z'+i,start:Date.now()-(i-1)*864e5-90*6e4,end:Date.now()-(i-1)*864e5-38*6e4,intensity:7,routineName:'Pierna A',items:[{exId:'sentadilla',sets:[1,2,3,4,5,6].map(()=>({t:'n',kg:60,reps:8,done:true}))}]})); save(true)`); v = J('vozDatos()'); textos(v).forEach(x => { ok(`${t} texto limpio`, limpio(x), x); });
  ok(`${t} último entreno: el más reciente, con sus minutos`, v.ult && /^(Pierna|Legs|Pernas) A, 52 min/.test(v.ult.x) && ev('Date.now()') - v.ult.t < 36e5, JSON.stringify(v.ult)); ok(`${t} puntos de hoy iguales que en la app`, new RegExp('\\b' + ev('mpCalc().dias[dayKey()].total') + '\\b').test(v.puntos), v.puntos);
  if (prem) { ok(`${t} dice qué se recupera`, /\d+ (por ciento|percent|por cento)/.test(v.recu), v.recu); come([0], 'almuerzo', [F[0]]); v = J('vozDatos()'); ok(`${t} proteína con cifras`, /\d/.test(v.prot), v.prot);
    ev('S.nutri.habitos=true'); ok(`${t} modo hábitos: proteína sin cifras`, !/\d/.test(J('vozDatos()').prot)); ev(`S.nutri.habitos=false; saludSet('tca',true)`); ok(`${t} trastorno alimentario: proteína sin cifras`, !/\d/.test(J('vozDatos()').prot)); ev(`saludSet('tca',false)`); }
  // bebida pedida por voz en el iPhone: una entrada en el diario, con su hora, y cuenta para el agua
  const ag = ev('waterToday()'), nd0 = ev('dayItems(dayKey()).length'); ev(`window.__h=Date.now()-6e5; pfWidgetApply([{type:'bebida',b:'cafe',at:window.__h}])`); a.avanzar(50);
  ok(`${t} café apuntado y suma agua`, ev('dayItems(dayKey()).length') === nd0 + 1 && ev('waterToday()') - ag >= 200 && ev(`dayItems(dayKey()).some(e=>e.fid==='14209'&&e.gr===237&&e.t===window.__h)`), [ag, ev('waterToday()')]);
  for (const b of ['', 'agua', 'cerveza', 'constructor']) { const n1 = ev('dayItems(dayKey()).length'); ev(`pfWidgetApply([{type:'bebida',b:'${b}',at:Date.now()}])`); ok(`${t} bebida rara «${b}» no apunta nada`, ev('dayItems(dayKey()).length') === n1); }
  const n2 = ev('dayItems(dayKey()).length'), o = { c: 'comidaVoz', beb: 'te', id: 'b' + lang + prem, t: ev('Date.now()/1000') }; for (let i = 0; i < 2; i++) { ev(`__WL.mensaje(${JSON.stringify({ m: JSON.stringify(o) })})`); await tick(); } ok(`${t} té desde el reloj: ${prem ? 'una vez' : 'sin Premium no'}`, ev('dayItems(dayKey()).length') === n2 + (prem ? 1 : 0));
  ok(`${t} sin errores`, !a.errores.length, a.errores.join(' | ')); }
// la tabla y los archivos van a la par
const antes = ['ios-widgets/App/PFAtajos.swift', 'watch/PandarIAWatch/IntentsReloj.swift', ...['es', 'en', 'pt-BR'].flatMap(l => Object.values(DIR).map(d => `${d}/${l}.lproj/AppShortcuts.strings`))], q = antes.map(lee); execFileSync(process.execPath, ['scripts/frases-siri.mjs']); ok('frases al día (node scripts/frases-siri.mjs)', antes.every((f, i) => lee(f) === q[i]));
console.log(`PRUEBAS ${n} MAL ${mal}`); console.log(mal ? `✗ ${mal}` : `✓ Todo correcto · Siri en iPhone y reloj · ${n} comprobaciones`); process.exit(mal ? 1 : 0);
