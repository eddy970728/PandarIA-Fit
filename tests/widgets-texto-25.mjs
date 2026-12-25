// 2.0 · Ronda 66 (25 dic 2026): textos de widgets, reloj y actividad en vivo: sin «…» cortando, sin emojis, sin ayuno a quien no debe ayunar; es/en/pt, iPhone con reloj y Android.
if (!process.env.PLAT) {
  const { execFileSync } = await import('node:child_process'); let mal = 0;
  for (const [plat, extra] of [['ios', { RELOJ: '1', GLASS: '1' }], ['android', {}]]) {
    let out = ''; try { out = execFileSync(process.execPath, [new URL(import.meta.url).pathname], { encoding: 'utf8', timeout: 280000, env: { ...process.env, PLAT: plat, NATIVO: '1', ...extra } }); } catch (e) { out = String(e.stdout || e.message); }
    const m = out.match(/PRUEBAS (\d+) MAL (\d+)/); if (!m || m[2] !== '0') { mal++; console.log(`[${plat}] ` + out.split('\n').filter(l => /^MAL/.test(l)).slice(0, 12).join('\n')); }
  }
  console.log(mal ? `✗ ${mal} plataforma(s) con fallos` : '✓ Todo correcto · textos de widgets y reloj'); process.exit(mal ? 1 : 0);
}
const { abrirApp } = await import('./sim/app.mjs');
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 25, 15), seed: 66 });
const ev = c => a.ev(c);
const strs = (o, p = '', out = []) => { if (o && typeof o === 'object') for (const k in o) strs(o[k], p + '.' + k, out); else if (typeof o === 'string') out.push([p, o]); return out; };
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F000}-\u{1F2FF}]/u;
const PERFILES = {
  normal: `{name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}`,
  embarazo: `{name:'Ana',age:30,height:165,weight:70,sex:'m',fitness:'activo',injuries:[],pregnant:true,embarazo:true}`,
  menor: `{name:'Leo',age:15,height:170,weight:55,sex:'h',fitness:'activo',injuries:[]}`,
  imcBajo: `{name:'Eva',age:28,height:175,weight:48,sex:'m',fitness:'activo',injuries:[]}`
};
for (const lang of ['es', 'en', 'pt']) for (const [pn, pf] of Object.entries(PERFILES)) {
  a.errores.splice(0);
  try { ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='${lang}'; S.profile=${pf}; window.isPremium=()=>true; (function(){ const f=nut().fast; f.screened=true; f.blocked=false; })(); nut().water[dayKey()]=1200; save(true); NUT_DAY=null; render()`); } catch (e) { ok(`[${lang}/${pn}] preparar`, false, e.message); continue; }
  for (const fn of ['pfWidgetData', 'pfWatchData', 'pfLiveData']) {
    let r = '-'; try { r = ev(`typeof ${fn}==='function'?JSON.stringify(${fn}()):'-'`); } catch (e) { ok(`[${lang}/${pn}] ${fn} no falla`, false, e.message); continue; }
    if (r === '-' || r === undefined) continue;
    const d = JSON.parse(r); const f = strs(d);
    ok(`[${lang}/${pn}] ${fn}: sin «…»`, !f.some(([p, v]) => /…|\.\.\./.test(v)), JSON.stringify(f.filter(([p, v]) => /…|\.\.\./.test(v)).slice(0, 3)));
    ok(`[${lang}/${pn}] ${fn}: sin emojis`, !f.some(([p, v]) => EMOJI.test(v)), JSON.stringify(f.filter(([p, v]) => EMOJI.test(v)).slice(0, 3)));
    if (fn === 'pfWidgetData' && d.fast) ok(`[${lang}/${pn}] ${fn}: canStart ${pn === 'normal' ? 'sí' : 'no'} y sin ayuno en curso`, d.fast.canStart === (pn === 'normal') && !d.fast.active, JSON.stringify({ c: d.fast.canStart, a: d.fast.active }));
  }
  ok(`[${lang}/${pn}] sin errores`, !a.errores.length, JSON.stringify(a.errores.slice(0, 2)));
}
console.log(`PRUEBAS ${n} MAL ${mal}`);
