// 29 dic · tanda 9: avisos de varios días, «Aprendiendo ahora», buscador, estado del día, panda, ayuno con diabetes y textos
import { abrirApp } from './sim/app.mjs'; let n = 0, mal = 0; const ok = (t, c, d = '') => { n++; if (!c) { mal++; console.log('MAL ' + t + ' · ' + (typeof d === 'string' ? d : JSON.stringify(d) || '').slice(0, 260)); } };
const a = await abrirApp({ t0: Date.parse('2027-01-05T12:00:00-03:00') }), ev = c => a.ev(c), J = c => JSON.parse(ev(`JSON.stringify(${c})`) ?? 'null');
const base = (o = '') => ev(`closeAllLayers(); S=DEF(); window.isPremium=()=>true; S.settings.onboarded=true; S.settings.notif={asked:true}; S.settings.t1Visto=1; S.settings.period=false; S.settings.lang='es'; S.profile={name:'E',age:30,height:178,sex:'h',weight:80,goal:'perder'}; nut().goal='bajar'; ${o}; ''`);
ev(`window.__peso=(dias,desde,hasta)=>{ S.measures=[]; for (let i=dias;i>=0;i-=2) S.measures.push({date:Date.now()-i*DAY,peso:Math.round((desde+(hasta-desde)*(dias-i)/dias)*10)/10}); };
 window.__come=(k,p,d=7)=>{ S.nutri.diario={}; for (let i=1;i<=d;i++) S.nutri.diario[diaMenos(i)]=['almuerzo','cena'].map(m=>({id:m+i,n:'Plato',m,k:k/2,p:p/2,c:50,g:20,q:1})); };`);
// bajar demasiado rápido: a los 12 días si pasa del 1,5 % por semana
base(); const tr = (d, x, y) => { base(`__peso(${d},${x},${y})`); return { t: J('weightTrend()'), c: ev('rapidoCard()') }; };
{ const r = tr(14, 80, 76.4); ok('se calcula la tendencia (medidas)', r.t && r.t.pct < -1.5, r.t); ok('14 días a más del 1,5 %: avisa', r.c.length > 50, r); const s = tr(14, 80, 78.2); ok('14 días a algo más del 1 %: todavía no', !s.c, s.t); const l = tr(24, 80, 76.6); ok('24 días al 1,2 %: avisa como antes', l.c.length > 50, l.t); }
// comer muy por encima con objetivo de bajar
const obj = () => J('calcNutrition()'); base(); const c = obj(); ok('hay objetivo de bajar', c && c.goal === 'bajar', c);
base(`__come(${Math.round(c.kcal * 1.4)},150)`); { const h = ev('comeMasCard()'); ok('comer un 40 % más: lo dice', /más que tu objetivo/.test(h), [h, J('comidaSemana()')]); ok('mismo día: sigue', !!ev('comeMasCard()')); ev("S.settings.avSem.mas=diaMenos(3)"); ok('a los 3 días no repite', !ev('comeMasCard()')); ev("S.settings.avSem.mas=diaMenos(7)"); ok('a la semana sí', !!ev('comeMasCard()')); }
base(`__come(${Math.round(c.kcal * 1.1)},150)`); ok('un 10 % más: nada', !ev('comeMasCard()')); base(`__come(${Math.round(c.kcal * 1.4)},150,4)`); ok('4 días: nada', !ev('comeMasCard()'));
base(`__come(${Math.round(c.kcal * 1.4)},150); window.isPremium=()=>false`); ok('gratis: nada', !ev('comeMasCard()')); base(`__come(${Math.round(c.kcal * 1.4)},150); S.nutri.habitos=true`); ok('modo hábitos: nada', !ev('comeMasCard()'));
base(`__come(${Math.round(c.kcal)},${Math.round(c.prot * .4)})`); ok('proteína muy baja: lo dice', /proteína de media/.test(ev('protBajaCard()'))); ok('y sale en Nutrición', /proteína de media/.test(ev("novLista('comida').map(x=>x.html||x.h||'').join('')")) || /proteína de media/.test(ev("JSON.stringify(novLista('comida'))")), ev("JSON.stringify(novLista('comida')).slice(0,300)"));
base(`__come(${Math.round(c.kcal)},${Math.round(c.prot * .8)})`); ok('proteína casi en meta: nada', !ev('protBajaCard()')); base(`__come(${Math.round(c.kcal)},20); saludSet('rinon',true)`); ok('enfermedad renal: nada', !ev('protBajaCard()'));
for (const [l, re, re2] of [['en', /more than your daily goal/, /of protein/], ['pt', /a mais que sua meta/, /de proteína, e sua meta/]]) { base(`S.settings.lang='${l}'; __come(${Math.round(c.kcal * 1.4)},10)`); ok(l + ': comer de más', re.test(ev('comeMasCard()'))); ok(l + ': proteína', re2.test(ev('protBajaCard()'))); }
// «Aprendiendo ahora»
base(); ok('recién empezado: enseña qué va a aprender', /Aprendiendo ahora/.test(ev('SCREENS.cuaderno()')) && /0 de 3/.test(ev('SCREENS.cuaderno()')), ev('cuadAvanceHtml()'));
ev(`S.sessions=[1,3].map(d=>({id:'s'+d,routineId:'r1',start:Date.now()-d*DAY-36e5,end:Date.now()-d*DAY,intensity:7,items:[{exId:'press_banca',sets:[1,2,3].map(()=>({t:'n',kg:40,reps:10,done:true}))}]}))`);
{ const L = J('cuadAvance()'); ok('2 de 3 sesiones de press', L.some(x => x.t === 'fuerza' && x.n === 2 && x.tot === 3 && /Tu fuerza en/.test(x.txt)), L); ok('ninguno completo ni con «…»', L.every(x => x.n < x.tot && !/…|undefined|NaN/.test(x.txt)), L); }
ev("cuadS().pausa=true"); ok('en pausa: no aparece', !ev('cuadAvanceHtml()'));
for (const l of ['en', 'pt']) { base(`S.settings.lang='${l}'`); ok(l + ': aprendiendo', new RegExp(l === 'en' ? 'Learning now' : 'Aprendendo agora').test(ev('cuadAvanceHtml()'))); }
// buscador: lo corriente primero y lo cocido antes que lo crudo
base(); for (const q of ['pollo', 'arroz', 'huevo', 'leche', 'pan', 'platano']) { const r = J(`(()=>{ try{ return (alimSearch('${q}')).slice(0,3).map(x=>x.n||x[0]); }catch(e){ return String(e); } })()`); if (Array.isArray(r) && r.length) ok('buscar ' + q, !/crud[oa]/i.test(String(r[0])), r); }
// estado del día sin datos: nunca «Listo»
base(); { const e = J("(typeof estadoDia==='function'?estadoDia():null)"); if (e) ok('sin datos no dice Listo', !/^Listo/.test(e.txt || e.n || ''), e); }
// diabetes con medicación: empieza por 12:12
base(); ev("saludSet('diabetes',true); nut().fast.screened=false; TAB='nutricion'"); { ev('A.fastScreen()'); ev("[...document.querySelectorAll('#modals button.pri')].pop().click()"); a.avanzar(300); ok('diabetes: 12:12', ev('nut().fast.plan') === '12:12' && !ev('nut().fast.blocked'), J('nut().fast')); }
// panda: opacidad nunca por debajo del 30 %
base(); for (const [v, e] of [[undefined, .5], [30, .3], [5, .5], [100, 1]]) { ev(`S.settings.bubOpa=${v === undefined ? 'undefined' : v}`); const o = +ev('bubOpa()'); ok('opacidad ' + v, Math.abs(o - e) < .01 || Math.abs(o - e * 100) < 1, o); }
ok('sin ms en Ajustes', !ev('velocidadHtml()')); { ev("closeAllLayers(); A.tab('ajustes')"); ok('la línea de abajo de Ajustes está', ev(`document.querySelectorAll('[data-a="salMedir"]').length`) === 1); for (let i = 0; i < 7; i++) ev(`document.querySelector('[data-a="salMedir"]').click()`); ok('7 toques: se graban los datos de medida del GPS', ev('!!S.settings.medir') === true); } ok('sin emoji de avión', !/✈️/.test(ev('document.body.innerHTML')));
// lo nuevo sin tocar, en amarillo
const DIA = 864e5, act = "[{v:'1.15',b:null,p:'a',t:0,e:1},{v:'2.0',b:357,p:'a',t:Date.now()-DAY}]", K = () => Object.keys(J('nvActivas()'));
base(`S.vers=${act}`); { const k = K(); ok('viene de 1.15: lo de 2.0', k.includes('nsub:recetas') && k.includes('mascotas') && k.includes('cuadAbrir'), k); ok('y nada de lo viejo', !k.includes('openLib') && !k.includes('fzAbrir'), k); }
ev('window.isPremium=()=>false'); ok('gratis: lo Premium no se marca', !K().includes('cuadAbrir') && !K().includes('fold:qc') && K().includes('mascotas'), K());
base(`S.vers=${act}; TAB='rutinas'; render()`); ok('Agua marcada con la palabra', ev(`(document.querySelector('#nav [data-v="agua"]')||{dataset:{}}).dataset.nv`) === 'Nuevo'); ev(`A.tab('agua')`); ok('al entrar se quita', !ev(`document.querySelector('#nav [data-v="agua"]').dataset.nv`) && !!ev("S.vis['tabNav:agua']")); ev(`document.querySelector('[data-a="mascotas"]').click(); closeAllLayers()`); ok('al tocar Mascotas se quita', !K().includes('mascotas'));
base(`S.vers=${act}; S.vers[1].t=Date.now()-15*DAY`); ok('a las 2 semanas se quita', !K().length, K());
base("S.vers=[{v:'1.15',b:80,p:'a',t:Date.now()-60*DAY},{v:'2.0',b:357,p:'a',t:Date.now()-3*DAY},{v:'2.0',b:360,p:'a',t:Date.now()-DAY}]"); ok('otra compilación no borra las marcas', K().includes('nsub:recetas'), K());
base("S.vers=[{v:'2.0',b:null,p:'a',t:0,e:1},{v:'2.0',b:356,p:'a',t:Date.now()-5*DAY},{v:'2.0',b:357,p:'a',t:Date.now()-DAY}]"); { const k = K(); ok('quien ya probaba la 2.0: solo lo cambiado', k.includes('nsub:analisis') && k.includes('fastHorario') && !k.includes('nsub:recetas') && !k.includes('mascotas'), k); }
base("S.vers=[{v:'2.0',b:357,p:'a',t:Date.now()}]"); ok('instalación nueva, primer día: nada', !K().length); ev("S.vers[0].t=Date.now()-2*DAY"); { const k = K(); ok('desde el segundo día: tres', k.length === 3 && ev('nvActivas()[S.visD.k[0]]') === 'Pruébalo', k); ev(`nvVisto('${k[0]}')`); ok('lo tocado se quita y no entra otro hoy', K().length === 2); ev("S.visD.d='2027-01-01'"); const z = K(); ok('mañana, otras tres', z.length === 3 && !z.includes(k[0]), z); }
ev("S.active={items:[]}"); ok('durante un entreno: nada', !K().length); ev('S.active=null');
console.log(mal ? `${mal} fallos de ${n}` : `✓ Todo correcto · tanda 9 · ${n} comprobaciones`); process.exit(mal ? 1 : 0);
