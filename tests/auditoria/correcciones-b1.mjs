// Correcciones de la auditoría 1.13 · batería 1 (seguridad, salud y revisión de Apple): comprueba que cada arreglo está aplicado.
// Uso: node tests/auditoria/correcciones-b1.mjs
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const res = []; let fallos = 0;
const ok = (n, c, info) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${info ? ' · ' + info : ''}`); if (!c) fallos++; };
async function app(o = {}){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 160)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = o.region || 'UY'; if (o.ios) w.PF_IOS = true;
    w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
  const w = dom.window; await espera(300); w.__errs = errs;
  w.eval(`window.isPremium=()=>${o.prem !== false}; window.confetti=()=>{}; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'A',age:30,height:165,weight:66,sex:'m',fitness:'activo',injuries:[]}); S.measures=[{id:'m',date:Date.now()-DAY,peso:66}]; save();`);
  if (o.lang) w.eval(`A.setLang('${o.lang}')`);
  return w;
}
const txt = w => (w.document.querySelector('#layers .layer:last-child') || w.document.body).textContent.replace(/\s+/g, ' ');

// #1 · historial del iPhone sin otras plataformas
{ const w = await app({ios: true}); const L = JSON.parse(w.eval('JSON.stringify(changelogPlat())'));
  const malos = L.flatMap(c => [c.t, ...c.items]).filter(x => /Google Play|Play\s?Store|Android|AltStore|\bAPK\b|Health\s?Connect|Samsung/i.test(x));
  ok('#1 historial del iPhone sin Google Play, Android ni AltStore', !malos.length, malos.slice(0, 2).join(' | '));
  const w2 = await app(); const L2 = JSON.parse(w2.eval('JSON.stringify(changelogPlat())'));
  ok('#1 en Android el historial sigue completo', L2.some(c => c.items.some(x => /Android|Google Play/.test(x)))); }

// #5 · ficha de salud única
{ const w = await app(); w.eval(`S.profile.embarazo=true; nut().goal='bajar'; save();`);
  const r = JSON.parse(w.eval(`(()=>{ MODALS.length=0; LAYERS.length=0; openLayer('suplementos',{}); const t=document.querySelector('#layers .layer:last-child').textContent; return JSON.stringify({goal:calcNutrition().goal, caf:cafLimit().mg, creat:/embarazo y lactancia no hay datos/.test(t)}); })()`));
  ok('#5 embarazo del Perfil: Nutrición mantiene', r.goal === 'mantener', r.goal);
  ok('#5 embarazo del Perfil: Suplementos avisa y la cafeína baja a 200 mg', r.creat && r.caf === 200, JSON.stringify(r)); }
{ const w = await app(); w.eval(`nut().goal='bajar'; A.supSalud('embarazo'); save();`);
  const r = JSON.parse(w.eval(`JSON.stringify({goal:calcNutrition().goal, emb:embarazada(), perfil:!!S.profile.embarazo})`));
  ok('#5 embarazo marcado en Suplementos llega al Perfil y a Nutrición', r.emb && r.perfil && r.goal === 'mantener', JSON.stringify(r)); }
{ const w = await app(); w.eval(`nut().goal='bajar'; A.fastScreen(); A.fsTog('embarazo'); document.querySelector('#modals [data-a="cbm"]').dispatchEvent(new window.MouseEvent('click',{bubbles:true}));`); await espera(250);
  const r = JSON.parse(w.eval(`JSON.stringify({goal:calcNutrition().goal, emb:embarazada(), bloq:nut().fast.blocked})`));
  ok('#5 embarazo marcado en el Ayuno llega al Perfil y a Nutrición', r.emb && r.goal === 'mantener' && r.bloq, JSON.stringify(r)); }
{ const w = await app(); w.eval(`saludSet('rinon',true); save();`);
  const r = JSON.parse(w.eval(`(()=>{ const c=calcNutrition(); return JSON.stringify({prot:c.prot, w:bodyWeight(), nota:(c.notes||[]).some(n=>/KDIGO/.test(n))}); })()`));
  ok('#5 riñón: proteína 0,8 g/kg con aviso KDIGO', Math.abs(r.prot - Math.round(r.w * 0.8)) <= 1 && r.nota, JSON.stringify(r)); }
{ const w = await app(); const g0 = w.eval('waterGoal()'); w.eval(`S.profile.embarazo=true; saludSet('corazon',true); save(); NSEG='agua'; TAB='nutricion'; render();`);
  const g1 = w.eval('waterGoal()'), t = w.document.getElementById('view').textContent;
  ok('#5 agua: +300 ml con embarazo y aviso con corazón o riñón', g1 - g0 >= 250 && /limitar los líquidos/.test(t) && /700 ml/.test(t), `${g0} → ${g1}`); }

// #4 · embarazo en las rutinas
{ const w = await app(); w.eval(`S.profile.embarazo=true; save();`);
  const r = JSON.parse(w.eval(`(()=>{ const out=[]; for (const goal of ['grasa','musculo','salud','fuerza']){ const P=generateProgram({goal,days:4,minutes:60,level:2,priorities:[],equip:['bar','ban','man','maq','pol','est']}); P.forEach(d=>(d.items||d).forEach(it=>{ if (profileBlocks(it.exId)&&!it.warm&&!it.cool) out.push(it.exId); if (getEx(it.exId).mode==='r' && !it.warm && !it.cool && it.range && it.range[0]<8) out.push('reps<8:'+it.exId); })); } return JSON.stringify(out); })()`));
  ok('#4 con embarazo, las rutinas de PandarIA no traen impacto, abdominales intensos, press tumbado ni series de menos de 8', !r.length, r.slice(0, 5).join(', '));
  w.eval(`TAB='rutinas'; render();`); ok('#4 aviso en Rutinas con enlace a Explorar › Embarazo y posparto', /Embarazo y posparto/.test(w.document.getElementById('view').textContent)); }

// #62 · Explorar gratis con lesión, edad, IMC o embarazo
{ const w = await app({prem: false}); w.eval(`S.profile.injuries=['rodilla']; S.profile.age=70; save();`);
  const n = w.eval(`(()=>{ let n=0; EXPLORE.forEach(sec=>(sec.r||[]).forEach(t=>{ templateItems(t).forEach(it=>{ if (profileBlocks(it.exId)) n++; }); })); return n; })()`);
  ok('#62 Explorar sin Premium cambia lo que el perfil desaconseja', n === 0, n + ' ejercicios quedan'); }

// #3 · Pregunta a PandarIA con perfiles de riesgo y modo hábitos
for (const [nom, js] of [['menor', `S.profile.age=15;`], ['embarazo', `S.profile.embarazo=true;`], ['IMC bajo', `S.profile.weight=46; S.measures=[{id:'m',date:Date.now()-DAY,peso:46}];`], ['TCA', `saludSet('tca',true);`]]){
  const w = await app(); w.eval(js + ` nut().goal='bajar'; save();`);
  const r = JSON.parse(w.eval(`(()=>{ const o={}; for (const id of ['calorias','ritmo','planAyuno','ayunoAgresivo','noBajo']){ const q=CQ.find(x=>x.id===id); const R=q.f({}); o[id]=[R.corta,...(R.caso||[]),...(R.hacer||[])].join(' '); } return JSON.stringify(o); })()`));
  const malo = Object.entries(r).filter(([k, v]) => /para bajar grasa|entre [\d,.]+ y [\d,.]+ kg|Para ti, 1[246]:|tu ayuno es razonable|baja unas 1[05]0/i.test(v)).map(([k]) => k);
  ok(`#3 Pregunta a PandarIA con ${nom}: sin ritmos de bajada, déficits ni planes de ayuno`, !malo.length, malo.join(', ')); }
{ const w = await app(); w.eval(`nut().habitos=true; saludSet('tca',true); save();`);
  const r = w.eval(`['calorias','antes','despues','ritmo','recomp','polvo','comerProteina','proteina'].map(id=>{ const R=CQ.find(x=>x.id===id).f({}); return [R.corta,...(R.caso||[]),...(R.ej||[])].join(' '); }).filter(t=>/\\d+ ?kcal|\\d+ g de prote|\\d+ g al día|[\\d,.]+ kg/.test(t)).length`);
  ok('#3 modo hábitos: ninguna respuesta personal con cifras', r === 0, r + ' con cifras');
  const k = JSON.parse(w.eval(`JSON.stringify((()=>{ try{ const o={}; window.prem=window.prem||(()=>true); return o; }catch(e){ return {}; } })())`));
  ok('#3 reloj: watch.js no manda calorías en modo hábitos (código)', /habitos\(\)\)\)\{ o\.kcalHoy/.test(fs.readFileSync(new URL('../../www/watch.js', import.meta.url), 'utf8'))); }

// #10 · avisos de seguridad de Nutrición traducidos
for (const lang of ['en', 'pt']){ const w = await app({lang}); w.eval(`S.profile.age=15; save();`);
  const n = JSON.parse(w.eval(`JSON.stringify(calcNutrition().notes)`)); ok(`#10 aviso de menores en ${lang}`, n.length && !/necesidades cambian/.test(n[0]), n[0] && n[0].slice(0, 60)); }

// #22 · alérgenos
{ const w = await app(); const r = JSON.parse(w.eval(`JSON.stringify({t:alimGet('43046').fl||'', s:alimGet('15109').fl||''})`));
  ok('#22 turrón con maní (M) y surimi con gluten y mariscos', /M/.test(r.t) && /G/.test(r.s) && /C/.test(r.s), JSON.stringify(r)); }

// #72 · TCA
{ const w = await app(); w.eval(`nut().goal='bajar'; A.fastScreen(); A.fsTog('tca'); document.querySelector('#modals [data-a="cbm"]').dispatchEvent(new window.MouseEvent('click',{bubbles:true}));`); await espera(900);
  const t = (w.document.querySelector('#modals .modal') || {textContent: ''}).textContent;
  ok('#72 TCA: modo hábitos y propuesta de objetivo Salud', w.eval('habitos()') && w.eval('saludPerfil().tca') && /objetivo a Salud/.test(t), t.slice(0, 60));
  w.eval(`MODALS.length=0; renderModals(); A.dpHab();`); await espera(100);
  ok('#72 TCA: quitar el modo hábitos pide confirmar', /Volver a ver calorías/.test((w.document.querySelector('#modals .modal') || {textContent: ''}).textContent) && w.eval('habitos()')); }

// #81 · líneas de ayuda
for (const [reg, num] of [['UY', '0800 0767'], ['ES', '024'], ['US', '988'], ['BR', '188'], ['MX', 'findahelpline']]){
  const w = await app({region: reg}); const h = w.eval('animoApoyoHtml()'); ok(`#81 línea de ayuda en ${reg}`, h.includes(num) && h.includes('findahelpline.com')); }

// #80 · edad que avanza sola
{ const w = await app(); w.eval(`S.settings.edadDesde=Date.now()-400*DAY; S.settings.edadVal=30; S.profile.age=30; edadAvanza();`);
  ok('#80 la edad sube 1 al pasar un año', w.eval('S.profile.age') === 31, String(w.eval('S.profile.age'))); }

const errs = []; console.log(res.join('\n')); console.log(`\n${res.length - fallos} de ${res.length} correctas`);
process.exit(fallos ? 1 : 0);
