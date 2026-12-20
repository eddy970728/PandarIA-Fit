// 2.0 · Ronda 9 (20 dic 2026): contexto del reloj y actividad en vivo (enVivo) con entreno, intervalos y sin datos. Uso: PLAT=ios NATIVO=1 RELOJ=1 node tests/reloj-vivo-20.mjs
const { abrirApp, RAROS } = await import('./sim/app.mjs');
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
if (process.env.PLAT !== 'ios') { console.log('PRUEBAS 0 MAL 0 (solo iPhone)'); process.exit(0); }
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 53 });
const ev = c => a.ev(c), J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const flat = (o, p = '', out = []) => { if (o && typeof o === 'object') for (const k in o) flat(o[k], p + '.' + k, out); else out.push([p, o]); return out; };
const base = lang => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${lang}';
  S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; save(true); render();`);
for (const lang of ['es', 'en', 'pt']) {
  base(lang); a.avanzar(500); a.errores.splice(0);
  if (ev('typeof window.PF_watchDebug')!=='function'){ ok(`[${lang}] watch.js cargado`, false); continue; }
  for (const caso of ['vacio', 'con datos', 'entreno en curso']) {
    if (caso === 'con datos') ev(`(()=>{ for (let i=1;i<=3;i++){ const t=Date.now()-i*86400000; S.sessions.push({id:'s'+i,routineId:'r1',routineName:'Pecho '+i,start:t,end:t+50*60000,items:[{exId:'press_banca',sets:[{t:'n',kg:60,reps:8,done:true}]}],prs:[],vol:480}); }
      const n=nut(); const k=dayKey(); n.water=n.water||{}; n.water[k]=900; n.waterLog=n.waterLog||{}; n.waterLog[k]=[{t:Date.now(),ml:900}]; save(true); })()`);
    if (caso === 'entreno en curso') { try { ev(`S.settings.watch=Object.assign(S.settings.watch||{},{envivo:true}); startEmpty&&startEmpty()`); } catch (e) {} a.avanzar(300); }
    let d; try { d = J('PF_watchDebug()'); } catch (e) { ok(`[${lang}/${caso}] PF_watchDebug`, false, e.message); continue; }
    const f = flat(d);
    const raros = f.filter(([p, v]) => (typeof v === 'string' && RAROS.test(v)) || (typeof v === 'number' && !isFinite(v)));
    ok(`[${lang}/${caso}] contexto sin NaN/undefined`, !raros.length, JSON.stringify(raros.slice(0, 4)));
    ok(`[${lang}/${caso}] idioma del contexto`, d.contexto.idioma === lang, d.contexto.idioma);
    const ag = d.contexto.agua; if (ag && caso !== 'vacio') ok(`[${lang}/${caso}] agua del reloj = agua de la app`, JSON.stringify(ag).includes(String(ev('waterToday()'))) || ev('waterToday()') === 0, JSON.stringify(ag).slice(0, 150) + ' vs ' + ev('waterToday()'));
    const ids = (d.contexto.rutinas || []).map(r => r.id); ok(`[${lang}/${caso}] ids de rutinas únicos`, new Set(ids).size === ids.length);
    const ult = d.contexto.ultimos || []; ok(`[${lang}/${caso}] últimos: duración ≥1 y sin repetidos`, ult.every(u => u.min >= 1) && new Set(ult.map(u => u.id)).size === ult.length, JSON.stringify(ult).slice(0, 150));
    ok(`[${lang}/${caso}] secciones del reloj sin repetir`, new Set(d.contexto.secciones).size === d.contexto.secciones.length, d.contexto.secciones);
    if (caso === 'entreno en curso') ok(`[${lang}] enVivo con entreno (o null) sin NaN`, !d.enVivo || !flat(d.enVivo).some(([p, v]) => (typeof v === 'string' && RAROS.test(v)) || (typeof v === 'number' && !isFinite(v))), JSON.stringify(d.enVivo).slice(0, 200));
  }
  ok(`[${lang}] sin errores`, !a.errores.length, a.errores.join(' | '));
}
console.log(`PRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
