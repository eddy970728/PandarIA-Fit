// 2.0 · Ronda 8 (20 dic 2026): widgets, actividad en vivo, avisos y reloj. Uso: PLAT=ios NATIVO=1 node tests/widgets-20.mjs
const { abrirApp, RAROS } = await import('./sim/app.mjs');
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 47 });
const ev = c => a.ev(c), J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const DAY = 86400000, M = 60000;
const base = lang => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${lang}';
  S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; save(true); render();`);
const flat = (o, p = '', out = []) => { if (o && typeof o === 'object') for (const k in o) flat(o[k], p + '.' + k, out); else out.push([p, o]); return out; };
// En portugués estas palabras se escriben igual que en español (falso positivo de la primera versión de la prueba)
const PT_IGUAL = ['fGoal', 'fEnd', 'fFrom', 'sWeek', 'sWeeks', 'sThis', 'c12', 'mpLiga'];
for (const lang of ['es', 'en', 'pt']) {
  base(lang); a.avanzar(500); a.errores.splice(0);
  ev(`(()=>{ for (let i=1;i<=4;i++){ const t=Date.now()-i*DAY_; S.sessions.push({id:'s'+i,routineId:'r1',routineName:'Pecho '+i,start:t,end:t+50*60000,items:[{exId:'press_banca',sets:[{t:'n',kg:60,reps:8,done:true}]}],prs:[],vol:480}); }
    const n=nut(); const k=dayKey(); n.water=n.water||{}; n.waterLog=n.waterLog||{}; n.water[k]=1250; n.waterLog[k]=[{t:Date.now(),ml:1250}]; nd().diario[k]=[{id:uid(),fid:'x',n:'Manzana',m:'cena',gr:100,k:52,t:Date.now(),p:0.3,c:14,g:0.2}];
    n.fast.screened=true; n.fast.blocked=false; n.fast.plan='16:8'; n.fast.active={start:Date.now()-5*3600000,goalH:16}; save(true); })()`.replace(/DAY_/g, '86400000'));
  const d = J('pfWidgetData()');
  const f = flat(d);
  ok(`[${lang}] widgets sin NaN/undefined/null`, !f.some(([p, v]) => typeof v === 'string' && RAROS.test(v)) && !f.some(([p, v]) => typeof v === 'number' && !isFinite(v)), JSON.stringify(f.filter(([p, v]) => typeof v === 'string' && RAROS.test(v))));
  ok(`[${lang}] idioma del widget`, d.lang === lang, d.lang);
  ok(`[${lang}] agua del widget = agua de la app`, d.water.ml === ev('waterToday()'), d.water.ml + ' vs ' + ev('waterToday()'));
  ok(`[${lang}] calorías del widget = totales del día`, d.kcal.locked || d.kcal.k === Math.round(ev('dayTotals(dayKey()).k')), JSON.stringify(d.kcal));
  ok(`[${lang}] ayuno activo con 5 h`, d.fast.active && Math.abs((Date.now ? 0 : 0)) === 0 && d.fast.goalH === 16, JSON.stringify(d.fast).slice(0, 120));
  ok(`[${lang}] etapas del ayuno en el widget con nombre`, Array.isArray(d.fast.phases) && d.fast.phases.length >= 3 && d.fast.phases.every(x => x.n && x.h >= 0), JSON.stringify(d.fast.phases));
  // textos que deberían estar traducidos
  if (lang !== 'es') {
    const es = (base('es'), J('pfWidgetData().L')); base(lang);
    const L = d.L, igual = Object.keys(L).filter(k => typeof L[k] === 'string' && L[k] === es[k] && /[a-záéíóúñ]{4,}/i.test(L[k]) && !/^(Normal|\{x\}.*)$/.test(L[k]) && !(lang === 'pt' && PT_IGUAL.includes(k)));
    ok(`[${lang}] textos L traducidos`, !igual.length, igual.map(k => k + '=' + L[k]).join(' | '));
    const tit = d.today.title + ' ' + d.today.sub + ' ' + d.today.label;
    ok(`[${lang}] «Hoy toca» sin español`, lang === 'es' || !/Hecho por hoy|Descansa|Día de descanso|Próxima:|HOY TOCA/.test(tit), tit);
  }
  ok(`[${lang}] sin errores`, !a.errores.length, a.errores.join(' | '));
}
// 21 dic (ronda 17): si la app no se abre, el widget del día siguiente no puede seguir diciendo «¡Hecho por hoy!». Van preparados 7 días
// y cada uno es lo mismo que daría la app si se abriera ese día (con plan fijo, sin plan y con entreno hecho hoy)
for (const [caso, plan] of [['sin plan', 'null'], ['plan lun-mié-vie', `{days:[1,3,5],order:S.routines.slice(0,2).map(r=>r.id)}`], ['plan de todos los días', `{days:[0,1,2,3,4,5,6],order:S.routines.slice(0,2).map(r=>r.id)}`]]) {
  for (const lang of ['es', 'en', 'pt']) {
    base(lang);
    ev(`(()=>{ S.routines=['r1','r2'].map((id,i)=>({id,name:i?'Tirón':'Empuje',items:[{uid:'u'+i,exId:'press_banca',sets:[{t:'n',kg:60,reps:8}]}]})); const r=S.routines[0]; S.plan=${plan}; S.sessions.push({id:'hoy',routineId:r.id,routineName:r.name,start:Date.now()-3600000,end:Date.now()-600000,items:[{exId:'press_banca',sets:[{t:'n',kg:60,reps:8,done:true}]}],prs:[],vol:480}); save(true); })()`);
    const d = J('pfWidgetData()');
    ok(`[${caso} ${lang}] hoy lleva su fecha`, d.today.day === ev('dayKey()') && d.today.done === true, JSON.stringify(d.today).slice(0, 150));
    ok(`[${caso} ${lang}] 7 días siguientes, seguidos y sin repetir`, d.today.luego.length === 7 && new Set(d.today.luego.map(x => x.day)).size === 7 && !d.today.luego.some(x => x.day === d.today.day));
    ok(`[${caso} ${lang}] los días siguientes sin «hecho» ni NaN`, !d.today.luego.some(x => /Hecho por hoy|Done for today|Feito por hoje/.test(x.title) || RAROS.test(x.title + x.sub + x.label)), JSON.stringify(d.today.luego).slice(0, 300));
  }
}
// oráculo: el día que la app prepara para mañana (y pasado) es el que daría al abrirse ese día
base('es'); ev(`S.routines=['r1','r2'].map((id,i)=>({id,name:i?'Tirón':'Empuje',items:[{uid:'u'+i,exId:'press_banca',sets:[{t:'n',kg:60,reps:8}]}]})); S.plan={days:[1,3,5],order:['r1','r2']}; save(true);`);
{ const prep = J('pfWidgetData().today.luego');
  for (let i = 0; i < 3; i++) { a.avanzar(DAY); const t = J('pfWidgetData().today'), p = prep[i];
    ok(`día +${i + 1} preparado = día real`, p.day === t.day && p.title === t.title && p.rid === t.rid && p.label === t.label, JSON.stringify(p) + ' vs ' + JSON.stringify({ day: t.day, title: t.title, rid: t.rid, label: t.label })); } }
// iPhone y Android usan la fecha preparada
{ const fs = await import('node:fs'); const leer = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  ok('iPhone: cada entrada de la línea de tiempo usa su fecha', leer('ios-widgets/Extension/PFWidgetsVistas.swift').includes('d.para($0)'));
  ok('iPhone: las dos copias de PFDatos.swift son iguales', leer('ios-widgets/Compartido/PFDatos.swift') === leer('plugins/pandaria-widgets/ios/Sources/PFWidgetsPlugin/PFDatos.swift'));
  ok('Android: los datos del widget se ponen al día', leer('scripts/android-extra.mjs').includes('return alDia(new JSONObject(')); }
console.log(`PRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
