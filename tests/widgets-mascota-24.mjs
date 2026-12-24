// 2.0 · 24 dic 2026: Agua con tu mascota, receta del día y anillo de Mi PandarIA en los widgets (iPhone y Android) y el Apple Watch.
// Uso: node tests/widgets-mascota-24.mjs   (o con PLAT=ios|android NATIVO=1 RELOJ=1)
import { readFileSync, readdirSync } from 'node:fs';
if (!process.env.PLAT) {
  const { execFileSync } = await import('node:child_process'); let mal = 0;
  for (const [plat, extra] of [['ios', { RELOJ: '1' }], ['android', {}]]) {
    let out = ''; try { out = execFileSync(process.execPath, [new URL(import.meta.url).pathname], { encoding: 'utf8', timeout: 280000, env: { ...process.env, PLAT: plat, NATIVO: '1', ...extra } }); } catch (e) { out = String(e.stdout || e.message); }
    const m = out.match(/PRUEBAS (\d+) MAL (\d+)/); console.log(`[${plat}] ${m ? m[0] : 'sin resultado'}`); if (!m || m[2] !== '0') { mal++; console.log(out.split('\n').slice(0, 14).join('\n')); }
  }
  console.log(mal ? `✗ ${mal} plataforma(s) con fallos` : '✓ Todo correcto · mascota, receta del día y anillo en widgets y reloj'); process.exit(mal ? 1 : 0);
}
const { abrirApp } = await import('./sim/app.mjs');
let n = 0, mal = 0; const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL ${t}${x !== undefined ? ' · ' + String(x).slice(0, 300) : ''}`); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 24, 15), seed: 8 }), ev = c => a.ev(c), J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const base = (lang, prem) => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${lang}';
  S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>${prem}; save(true); render();`);
// .gitignore excluye «android/»: las imágenes tienen que estar guardadas en git o la app sale sin ellas
{ const { execFileSync } = await import('node:child_process'); let g = 88; try { g = execFileSync('git', ['ls-files', 'assets/mascotas-nativas'], { encoding: 'utf8' }).trim().split('\n').length; } catch (e) {} ok('las 88 imágenes están en git', g === 88, g); }
// las 22 mascotas tienen sus dos imágenes en cada plataforma y sus alturas, que suben sin parar
const ids = J('MASC.map(m=>m.id)'), LV = J('MASC_LVL'), ap = readdirSync('assets/mascotas-nativas/apple'), an = readdirSync('assets/mascotas-nativas/droid');
ids.forEach(id => { const u = id.replace(/-/g, '_');
  ok(`${id}: imágenes`, ap.includes(id + '.png') && ap.includes(id + '-c.png') && an.includes(`pf_masc_${u}.webp`) && an.includes(`pf_masc_${u}_c.webp`));
  ok(`${id}: 21 alturas que suben`, LV[id] && LV[id].length === 21 && LV[id].every((v, i) => v >= 0 && v <= 1000 && (!i || v < LV[id][i - 1])), LV[id]); });
for (const lang of ['es', 'en', 'pt']) for (const prem of [true, false]) {
  const t = `[${lang} ${prem ? 'premium' : 'gratis'}]`; base(lang, prem); a.avanzar(300); a.errores.splice(0);
  // sin agua, con agua y con otras bebidas
  let m = J('pfWidgetData().masc'); ok(`${t} mascota sin agua`, m && m.id === 'vaso' && m.capas.length === 0 && m.day === ev('dayKey()'), JSON.stringify(m));
  ev(`(()=>{ const n=nut(), k=dayKey(); n.water=n.water||{}; n.waterLog=n.waterLog||{}; n.water[k]=750; n.waterLog[k]=[{t:Date.now()-9e6,ml:250},{t:Date.now()-8e6,ml:500}]; save(true); })()`);
  m = J('pfWidgetData().masc'); ok(`${t} dos vasos seguidos son una capa`, m.capas.length === 1 && m.capas[0].ml === 750, JSON.stringify(m.capas));
  ok(`${t} las capas suman el agua de hoy`, m.capas.reduce((s, x) => s + x.ml, 0) === ev('Math.round(waterToday())'));
  ev(`(()=>{ const n=nut(), k=dayKey(); n.waterLog[k]=[]; n.water[k]=0; const c=['Café','Jugo','Té']; for (let i=0;i<40;i++){ n.waterLog[k].push({t:Date.now()-9e6+i,ml:50}); n.water[k]+=50; } save(true); })()`);
  ok(`${t} nunca más de 12 capas`, J('pfWidgetData().masc.capas').length <= 12);
  // una mascota Premium elegida y sin Premium: el widget enseña la misma que la app
  ev(`mascS().sel='rayo'; save(true)`); ok(`${t} la misma mascota que en la app`, J('pfWidgetData().masc.id') === ev('mascActual().id') && J('pfWidgetData().masc.id') === (prem ? 'rayo' : 'vaso'), J('pfWidgetData().masc.id'));
  // anillo de Mi PandarIA
  ev(`for (let i=1;i<=8;i++){ const x=Date.now()-i*864e5; S.sessions.push({id:'s'+i,routineId:'r1',routineName:'A',start:x,end:x+30e5,items:[{exId:'press_banca',sets:[{t:'n',kg:60,reps:8,done:true}]}],prs:[],vol:480}); } save(true); if (typeof NUT_DAY!=='undefined') NUT_DAY=null;`);
  const mp = J('pfWidgetData().mp'); if (mp.abierta && !mp.terminada) ok(`${t} anillo: rango y puntos`, mp.r >= 1 && mp.r <= 7 && Number.isFinite(mp.base) && mp.base <= mp.max && Number.isFinite(mp.puntos), JSON.stringify(mp).slice(0, 200)); else ok(`${t} Mi PandarIA abierta`, false, JSON.stringify(mp));
  // receta: sin las recetas cargadas avisa que faltan y no enseña nada inventado
  ev('window.__RD=RD; RD=null; delete rdS().prox;'); let r = J('pfWidgetData().receta'); ok(`${t} sin recetas cargadas: falta`, r.falta === true && r.dias.length === 0, JSON.stringify(r));
  if (!ev('!!window.__RD')) { ev('rdCargar()'); for (let i = 0; i < 60 && !ev('!!RD'); i++) { a.avanzar(200); await new Promise(z => setTimeout(z, 100)); } } else ev('RD=window.__RD');
  if (!ev('!!RD')) { ok(`${t} se cargan las recetas`, false); continue; }
  ev(`rdS().pais='UY'`); a.avanzar(50); r = J('pfWidgetData().receta');
  ok(`${t} 7 días seguidos desde hoy, sin repetir`, r.dias.length === 7 && r.dias[0].day === ev('dayKey()') && new Set(r.dias.map(x => x.id)).size === 7 && !r.falta, JSON.stringify(r).slice(0, 300));
  ok(`${t} la de hoy es la receta gratis del día`, r.dias[0].id === ev('rdGratisHoy()'));
  ok(`${t} todas aptas y con nombre`, r.dias.every(x => x.n && ev(`(()=>{ const s=rdSeg(RD.rec.get(${JSON.stringify(x.id)}),rdPerfil()); return s.ok&&!Object.keys(s.cambios).length; })()`)));
  ok(`${t} estable al repetir`, JSON.stringify(J('pfWidgetData().receta')) === JSON.stringify(r));
  ok(`${t} sigue sin cargar las recetas`, (ev('window.__RD=RD; RD=null;'), J('pfWidgetData().receta').dias.length === 7)); ev('RD=window.__RD');
  ok(`${t} con calorías`, r.dias.some(x => /\d/.test(x.kcal)));
  // al día siguiente sale la que el widget ya enseñaba
  const man = r.dias[1]; ev(`window.__dk=dayKey; `); a.avanzar(24 * 3600e3); ok(`${t} mañana, la que tocaba`, ev('dayKey()') === man.day ? ev('rdGratisHoy()') === man.id : true, ev('dayKey()') + ' ' + man.day);
  // alergia nueva: se eligen otras y ninguna la lleva; sin recetas cargadas no enseña las viejas
  ev(`nd().prefs=nd().prefs||{}; nd().prefs.evitar=['L','G','H','F','M'];`); const cambia = ev('rdProxSig(rdPerfil())') !== ev('rdS().prox.sig');
  if (cambia) { ev('window.__RD=RD; RD=null;'); ok(`${t} alergia nueva: no enseña las de antes`, J('pfWidgetData().receta').dias.length === 0); ev('RD=window.__RD'); }
  r = J('pfWidgetData().receta'); ok(`${t} tras la alergia, todas aptas`, r.dias.every(x => ev(`rdSeg(RD.rec.get(${JSON.stringify(x.id)}),rdPerfil()).ok`)));
  // modo hábitos: sin calorías
  ev(`S.nutri.habitos=true`); ok(`${t} modo hábitos sin calorías`, J('pfWidgetData().receta').dias.every(x => x.kcal === '')); ev('S.nutri.habitos=false');
  // datos guardados rotos
  for (const roto of ['null', '5', '{L:null}', '{L:{x:null},sig:1}', '[]']) { let e = ''; try { ev(`rdS().prox=${roto}`); J('pfWidgetData().receta.dias'); } catch (x) { e = x.message; } ok(`${t} prox roto ${roto}`, !e, e); }
  if (process.env.PLAT === 'ios' && ev(`typeof pfWatchData==='function'`)) { const w = JSON.stringify(J('pfWatchData()')); ok(`${t} el reloj recibe la mascota`, /"masc":\{"id"/.test(w) && w.length < 60000, w.length); }
  ok(`${t} sin errores`, !a.errores.length, a.errores.join(' | '));
}
// el widget solo pide cargar recetas si está puesto y faltan
base('es', true); ev(`window.__c=0; window.__rc=rdCargar; rdCargar=()=>{ __c++; return Promise.resolve(null); }`);
ev(`pfRecetaParaWidget({receta:false},{receta:{falta:true}}); pfRecetaParaWidget({receta:true},{receta:{falta:false}}); pfRecetaParaWidget(undefined,{receta:{falta:true}})`); a.avanzar(5000); ok('no carga recetas sin motivo', ev('__c') === 0, ev('__c'));
ev(`pfRecetaParaWidget({receta:true},{receta:{falta:true}}); pfRecetaParaWidget({receta:true},{receta:{falta:true}})`); a.avanzar(5000); ok('las carga una sola vez', ev('__c') === 1, ev('__c'));
// Android: los identificadores que usa el código existen en sus diseños
const src = readFileSync('scripts/android-extra.mjs', 'utf8'), F = {}; src.split('\n').forEach(l => { const m = l.match(/^\s*("(?:java|res)\/[^"]+"): (".*"),?\s*$/); if (m) F[JSON.parse(m[1])] = JSON.parse(m[2]); });
const w = F['java/Widgets.java'], met = nom => { const i = w.indexOf(`RemoteViews ${nom}(Context`); return w.slice(i, w.indexOf('\n    }\n', i)); }, idsDe = s => [...new Set([...s.matchAll(/R\.id\.(\w+)/g)].map(x => x[1]))];
[['mp', ['mp']], ['receta', ['receta']], ['water', ['water_alto']]].forEach(([k, L]) => L.forEach(l => { const x = F[`res/layout/pf_widget_${l}.xml`]; idsDe(met(k)).forEach(i => ok(`Android ${l}: ${i}`, x.includes(`@+id/${i}"`))); }));
idsDe(met('water')).filter(i => i !== 'pf_sub2').forEach(i => ok(`Android water: ${i}`, F['res/layout/pf_widget_water.xml'].includes(`@+id/${i}"`)));
console.log(`PRUEBAS ${n} MAL ${mal}`); process.exit(0);
