// Auditoría 4 (dic 2026) · Nutrición caso por caso: 70 perfiles distintos y todas las cifras que salen de ellos
// (calorías, gasto, proteína, grasa, carbohidratos, objetivo efectivo, avisos, agua, ayuno, riesgo, deriva, ajuste automático,
// embarazo y lactancia, IMC, peso de referencia, ejercicios desaconsejados). Se comparan con tests/auditoria/nutricion-casos.json:
// si un número cambia sin querer (un «<» por «<=», un 0,8 por 0,9…), esta prueba lo nota. Sirve también para las mutaciones.
//   node tests/auditoria/nutricion-casos.mjs               (comprobar)
//   node tests/auditoria/nutricion-casos.mjs --actualizar  (guardar las cifras nuevas tras un cambio querido)
import fs from 'node:fs';
import { abrirApp } from '../sim/app.mjs';
const ESP = new URL('./nutricion-casos.json', import.meta.url), ACT = process.argv.includes('--actualizar');
const a = await abrirApp({ t0: Date.UTC(2027, 4, 12, 15), seed: 3 });
a.ev(`window.__ok=1; S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='es';`);

// perfiles: sexo, edad, altura, peso, actividad, objetivo, ritmo y extras (salud, embarazo, diario, pesajes, ayuno, entrenos)
const SEX = ['h', 'm', 'x'], ACTV = ['sedentario', 'activo', 'muy_activo'], OBJ = ['bajar', 'mantener', 'ganar'], RIT = ['lento', 'normal', 'rapido'];
const casos = [];
let k = 0;
for (const sex of SEX) for (const act of ACTV) for (const goal of OBJ) {
  const edad = [19, 34, 52, 67, 16][k % 5], alto = [152, 165, 178, 191][k % 4], peso = [41, 58, 74, 96, 128][k % 5];
  casos.push({ n: `${sex}-${act}-${goal}`, sex, edad, alto, peso, act, goal, ritmo: RIT[k % 3], ses: [0, 1, 3, 5][k % 4] }); k++;
}
// casos especiales
const ext = [
  { n: 'imc-bajo-bajar', sex: 'm', edad: 25, alto: 170, peso: 48, goal: 'bajar' },
  { n: 'imc-17-bajar', sex: 'm', edad: 25, alto: 170, peso: 45, goal: 'bajar' },
  { n: 'obesidad-proteina', sex: 'h', edad: 40, alto: 175, peso: 140, goal: 'bajar', ritmo: 'rapido' },
  { n: 'imc-30-justo', sex: 'm', edad: 40, alto: 160, peso: 76.8, goal: 'bajar' },
  { n: 'menor-bajar', sex: 'h', edad: 16, alto: 170, peso: 80, goal: 'bajar' },
  { n: 'menor-ganar', sex: 'm', edad: 17, alto: 160, peso: 50, goal: 'ganar' },
  { n: 'mayor-65-normal', sex: 'h', edad: 70, alto: 172, peso: 74, goal: 'bajar' },
  { n: 'mayor-65-obeso', sex: 'm', edad: 70, alto: 160, peso: 90, goal: 'bajar' },
  { n: 'tca', sex: 'm', edad: 28, alto: 165, peso: 60, goal: 'bajar', js: `S.profile.salud={tca:true};` },
  { n: 'rinon', sex: 'h', edad: 60, alto: 175, peso: 85, goal: 'mantener', js: `S.profile.salud={rinon:true};` },
  { n: 'diabetes-ayuno', sex: 'h', edad: 50, alto: 175, peso: 95, goal: 'bajar', js: `S.profile.salud={diabetes:true}; const f=nut().fast; f.screened=true; f.diabetes=true; f.plan='16:8';` },
  { n: 'emb-sin-etapa', sex: 'm', edad: 30, alto: 165, peso: 62, goal: 'bajar', js: `S.profile.embarazo=true;` },
  { n: 'emb-sem-5', sex: 'm', edad: 30, alto: 165, peso: 62, goal: 'bajar', js: `S.profile.embarazo=true; S.profile.etapa='emb'; S.profile.embIni=Date.now()-5*7*DAY-DAY;` },
  { n: 'emb-sem-13', sex: 'm', edad: 30, alto: 165, peso: 62, goal: 'mantener', js: `S.profile.embarazo=true; S.profile.etapa='emb'; S.profile.embIni=Date.now()-13*7*DAY-DAY;` },
  { n: 'emb-sem-14', sex: 'm', edad: 30, alto: 165, peso: 62, goal: 'mantener', js: `S.profile.embarazo=true; S.profile.etapa='emb'; S.profile.embIni=Date.now()-14*7*DAY-DAY;` },
  { n: 'emb-sem-27', sex: 'm', edad: 30, alto: 165, peso: 66, goal: 'ganar', js: `S.profile.embarazo=true; S.profile.etapa='emb'; S.profile.embIni=Date.now()-27*7*DAY-DAY;` },
  { n: 'emb-sem-28', sex: 'm', edad: 30, alto: 165, peso: 70, goal: 'mantener', js: `S.profile.embarazo=true; S.profile.etapa='emb'; S.profile.embIni=Date.now()-28*7*DAY-DAY;` },
  { n: 'emb-sem-43', sex: 'm', edad: 30, alto: 165, peso: 72, goal: 'mantener', js: `S.profile.embarazo=true; S.profile.etapa='emb'; S.profile.embIni=Date.now()-43*7*DAY-DAY;` },
  { n: 'lac-2m-exc', sex: 'm', edad: 31, alto: 165, peso: 64, goal: 'bajar', js: `S.profile.embarazo=true; S.profile.etapa='lac'; S.profile.lacIni=Date.now()-60*DAY; S.profile.lacExc=true;` },
  { n: 'lac-6m-exc', sex: 'm', edad: 31, alto: 165, peso: 62, goal: 'mantener', js: `S.profile.embarazo=true; S.profile.etapa='lac'; S.profile.lacIni=Date.now()-183*DAY; S.profile.lacExc=true;` },
  { n: 'lac-2m-parcial', sex: 'm', edad: 31, alto: 165, peso: 64, goal: 'mantener', js: `S.profile.embarazo=true; S.profile.etapa='lac'; S.profile.lacIni=Date.now()-60*DAY; S.profile.lacExc=false;` },
  { n: 'lac-bajo-peso', sex: 'm', edad: 31, alto: 165, peso: 49, goal: 'mantener', js: `S.profile.embarazo=true; S.profile.etapa='lac'; S.profile.lacIni=Date.now()-60*DAY; S.profile.lacExc=true;` },
  { n: 'hombre-con-embarazo', sex: 'h', edad: 31, alto: 175, peso: 75, goal: 'bajar', js: `S.profile.embarazo=true; S.profile.etapa='emb'; S.profile.embIni=Date.now()-20*7*DAY;` },
  { n: 'habitos', sex: 'm', edad: 35, alto: 165, peso: 70, goal: 'bajar', js: `nut().habitos=true;` },
  { n: 'come-poco', sex: 'm', edad: 35, alto: 165, peso: 60, goal: 'bajar', diario: 700 },
  { n: 'come-justo-basal', sex: 'h', edad: 35, alto: 178, peso: 80, goal: 'mantener', diario: 1720 },
  { n: 'adapt-premium', sex: 'h', edad: 35, alto: 178, peso: 80, goal: 'bajar', diario: 2100, pesos: [80, 79.6, 79.3, 79.1, 78.8], prem: true },
  { n: 'adapt-gratis', sex: 'h', edad: 35, alto: 178, peso: 80, goal: 'bajar', diario: 2100, pesos: [80, 79.6, 79.3, 79.1, 78.8], prem: false },
  { n: 'adapt-apagado', sex: 'h', edad: 35, alto: 178, peso: 80, goal: 'bajar', diario: 2100, pesos: [80, 79.6, 79.3, 79.1, 78.8], prem: true, js: `nut().adaptOff=true;` },
  { n: 'rapido-1.5', sex: 'm', edad: 30, alto: 165, peso: 75, goal: 'bajar', pesos: [75, 73.9, 72.8, 71.7, 70.6] },
  { n: 'rapido-0.9', sex: 'm', edad: 30, alto: 165, peso: 75, goal: 'bajar', pesos: [75, 74.3, 73.6, 73, 72.3] },
  { n: 'mantener-sube', sex: 'h', edad: 30, alto: 178, peso: 80, goal: 'mantener', pesos: [80, 80.5, 81, 81.5, 82] },
  { n: 'mantener-baja', sex: 'h', edad: 30, alto: 178, peso: 80, goal: 'mantener', pesos: [80, 79.5, 79, 78.5, 78] },
  { n: 'ganar-no-sube', sex: 'h', edad: 25, alto: 178, peso: 70, goal: 'ganar', pesos: [70, 70, 70.1, 69.9, 70] },
  { n: 'ganar-muy-rapido', sex: 'h', edad: 25, alto: 178, peso: 70, goal: 'ganar', pesos: [70, 70.6, 71.2, 71.8, 72.4] },
  { n: 'ayuno-5-2', sex: 'm', edad: 40, alto: 165, peso: 70, goal: 'bajar', ses: 3, diario: 1500, js: `const f=nut().fast; f.screened=true; f.plan='5:2'; f.days52=[1,4];` },
  { n: 'ayuno-fuerza-proteina-baja', sex: 'h', edad: 30, alto: 178, peso: 80, goal: 'mantener', ses: 4, diario: 2200, js: `const f=nut().fast; f.screened=true; f.plan='16:8';` },
  { n: 'deficit-500-entrena', sex: 'h', edad: 30, alto: 185, peso: 110, goal: 'bajar', ritmo: 'rapido', ses: 4 },
  { n: 'sin-perfil', sex: null, edad: 30, alto: 170, peso: 70, goal: 'bajar' },
];
casos.push(...ext.map(c => Object.assign({ act: 'activo', ritmo: 'lento', ses: 0 }, c)));

const EJ = ['sentadilla', 'saltos_caja', 'press_banca', 'crunch', 'burpees', 'peso_muerto', 'curl_man', 'zancadas'];
const out = {};
for (const c of casos) {
  const r = a.ev(`(()=>{ try {
    S=DEF(); S.settings.onboarded=true; S.settings.lang='es'; window.isPremium=()=>${c.prem !== false};
    S.profile={name:'N',age:${c.edad},height:${c.alto},weight:${c.peso},${c.sex ? `sex:'${c.sex}',` : ''}fitness:'${c.act}',injuries:[]};
    const n=nut(); n.goal='${c.goal}'; n.ritmo='${c.ritmo}';
    for (let i=0;i<${c.ses};i++) S.sessions.push({id:'s'+i,start:Date.now()-(i+1)*DAY-3600e3,end:Date.now()-(i+1)*DAY,intensity:7,items:[]});
    ${c.diario ? `n.diario={}; for (let i=1;i<=20;i++){ const k=diaMenos(i); n.diario[k]=[{id:'a'+i,fid:'x',n:'A',gr:100,m:'almuerzo',k:${c.diario}*0.6,p:30,c:50,g:20,t:Date.now()-i*DAY},{id:'b'+i,fid:'x',n:'B',gr:100,m:'cena',k:${c.diario}*0.4,p:20,c:30,g:10,t:Date.now()-i*DAY}]; }` : ''}
    ${c.pesos ? `S.measures=${JSON.stringify(c.pesos)}.map((p,i)=>({id:'m'+i,date:Date.now()-(28-i*7)*DAY,peso:p}));` : ''}
    ${c.js || ''}
    const N=calcNutrition(), rp=riesgoPeso(), tr=weightTrend(), dv=derivaPeso(n.goal), e=embEtapa(), tx0=t=>{ const d=document.createElement('div'); d.innerHTML=t||''; return d.textContent.replace(/\\s+/g,' ').trim(); };
    const r2=x=>x==null?null:Math.round(x*100)/100;
    return JSON.stringify({
      kcal:N&&N.kcal, tdee:N&&N.tdee, bmr:N&&N.bmr, goal:N&&N.goal, prot:N&&N.prot, fat:N&&N.fat, carbs:N&&N.carbs, w:N&&N.w, wr:N&&N.wr, limite:N&&N.limite,
      adapt:N&&N.adapt?{ok:N.adapt.ok, tdee:N.adapt.tdee?Math.round(N.adapt.tdee):null}:null, semana:N&&r2(N.semana), notas:N?N.notes:null,
      agua:waterGoal(), aguaBase:waterGoalBase(), imc:r2(bmi()), pesoRef:pesoRefNut(${c.peso},${c.alto}), mayor:mayorSinObesidad(),
      riesgo:rp?{nivel:rp.nivel, poco:rp.poco, rapido:rp.rapido, ingesta:rp.ingesta}:null, riesgoCard:tx0(riesgoCard()), rapidoCard:tx0(rapidoCard()),
      tendencia:tr?{pct:r2(tr.pct), span:Math.round(tr.span)}:null, deriva:dv?{dir:dv.dir, pct:r2(dv.pct)}:null, ingesta14:ingestaMedia(14),
      vetoAyuno:ayunoVetado(), salud:saludPerfil(), etapa:e, extraEmb:embExtraKcal(), embarazada:embarazada(),
      bloqueados:${JSON.stringify(EJ)}.filter(x=>profileBlocks(x)), ayuno:tx0(fastCard()).slice(0,400)
    }); } catch(err){ return JSON.stringify({error:String(err&&err.stack||err).slice(0,300)}); } })()`);
  out[c.n] = JSON.parse(r);
}

// reglas que deben cumplirse siempre (además de que nada cambie sin querer)
const mal = [];
for (const [n, o] of Object.entries(out)) {
  if (o.error) { mal.push(`${n}: error ${o.error}`); continue; }
  if (o.kcal != null) {
    if (o.goal !== 'bajar' && o.kcal < Math.round(o.tdee / 10) * 10 - 10 && !(o.adapt && o.adapt.ok)) mal.push(`${n}: ${o.kcal} kcal por debajo del gasto ${o.tdee} con objetivo ${o.goal}`);
    if (o.embarazada && o.goal !== 'mantener') mal.push(`${n}: embarazo o lactancia con objetivo ${o.goal}`);
    if (o.carbs < 0 || o.prot <= 0 || o.fat <= 0) mal.push(`${n}: macros imposibles`);
    const s = o.prot * 4 + o.carbs * 4 + o.fat * 9; if (o.carbs > 0 && Math.abs(s - o.kcal) > Math.max(25, o.kcal * 0.02)) mal.push(`${n}: macros suman ${s} y la meta es ${o.kcal}`);
  }
}
const viejo = fs.existsSync(ESP) ? JSON.parse(fs.readFileSync(ESP, 'utf8')) : null;
let cambios = 0;
if (viejo && !ACT) for (const n of Object.keys(out)) {
  const A = JSON.stringify(viejo[n]), B = JSON.stringify(out[n]);
  if (A !== B) { cambios++; const ka = viejo[n] || {}, kb = out[n]; const dif = Object.keys(kb).filter(x => JSON.stringify(ka[x]) !== JSON.stringify(kb[x]));
    console.log(`- ${n}: cambió ${dif.map(x => `${x} ${JSON.stringify(ka[x])?.slice(0, 80)} → ${JSON.stringify(kb[x])?.slice(0, 80)}`).join(' · ')}`); }
}
if (ACT || !viejo) { fs.writeFileSync(ESP, JSON.stringify(out, null, 1)); console.log(`Guardadas las cifras de ${Object.keys(out).length} casos`); }
mal.forEach(m => console.log('✗ ' + m));
console.log(`${Object.keys(out).length} casos de nutrición · ${cambios} con cifras distintas a las guardadas · ${mal.length} reglas incumplidas`);
process.exit(cambios || mal.length ? 1 : 0);
