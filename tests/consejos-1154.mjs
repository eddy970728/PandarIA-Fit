// 1.15.4 (25 dic 2026) · 1) quien no debe ayunar (menor, embarazo, trastorno alimentario, IMC bajo) no ve consejos de ayuno aunque antes tuviera el ayuno aprobado;
// 2) una serie sin peso anotado toma el de la serie más cercana, también tras una pausa; 3) nada de la 2.0 dentro. Uso: node tests/consejos-1154.mjs
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
if (!process.env.C4) {
  let mal = 0;
  for (const env of [{}, { PLAT: 'android', NATIVO: '1' }, { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, C4: '1' }, encoding: 'utf8', timeout: 300000 });
    process.stdout.write(`${env.PLAT || 'web'}: ${r.stdout || ''}`); if (r.status) { mal++; process.stderr.write((r.stderr || '').slice(-1500)); } }
  console.log(mal ? '✗ con fallos' : '✓ Todo correcto'); process.exit(mal ? 1 : 0);
}
const { abrirApp } = await import('./sim/app.mjs');
let n = 0, mal = 0; const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL ${t}${x ? ' · ' + String(x).slice(0, 400) : ''}`); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 18), seed: 7 }); const ev = c => a.ev(c);
const casos = { base: '', embarazo: 'S.profile.embarazo=true;', tca: 'saludSet("tca",true);', menor: 'S.profile.age=16;', imc: 'S.profile.weight=48;', bloqueado: 'nut().fast.blocked=true;' };
for (const [k, js] of Object.entries(casos)) {
  // entrena a las 8:00 en ayunas de 16 h, con energía más baja en los ayunos largos: a un adulto sano sí le salen los consejos
  const r = JSON.parse(ev(`(()=>{ window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='es'; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true;
    const H=36e5,D=864e5,now=Date.now(),hist=[]; for(let i=14;i>=1;i--){ const e=new Date(now-i*D); e.setHours(13,0,0,0); const L=i%2; hist.push({start:+e-(L?17:12)*H,end:+e,goalH:L?16:12,ok:true}); }
    nut().fast={plan:'16:8',active:null,history:hist,screened:true,blocked:false,motivos:[],days52:[1,4]};
    S.sessions=[]; for(let i=1;i<=14;i++){ const t=new Date(now-i*D); t.setHours(8,0,0,0); S.sessions.push({id:'s'+i,start:+t,end:+t+H,intensity:6,routineName:'A',items:[{exId:'sentadilla',sets:[{t:'n',kg:40,reps:8,done:true}]}]}); }
    ${js} save(true);
    return JSON.stringify({ae:!!ayunoEntreno(), veto:ayunoVetado()}); })()`));
  ok(`${k}: «Mejor hora para entrenar con tu ayuno» ${k === 'base' ? 'sale' : 'no sale'}`, r.ae === (k === 'base'), JSON.stringify(r));
  for (const tab of ['inicio', 'nutricion', 'hoy']) { ev(`try{ A.tabNav('${tab}') }catch(e){}`); a.avanzar(300); if (k !== 'base') ok(`${k}: ${tab} no aconseja ayunar`, !/Mejor hora para entrenar con tu ayuno|Probar el plan 14:10|Ayunas y entrenas fuerza/.test(a.texto()), a.texto().slice(0, 200)); }
}
const src = readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
ok('ningún consejo mira solo el cuestionario del ayuno', !/f\.screened\s*&&\s*!f\.blocked/.test(src) && !/!f\.screened\|\|f\.blocked/.test(src));
// 2) pesos
const peso = (sets, dias, i) => JSON.parse(ev(`(()=>{ S=DEF(); S.settings.onboarded=true; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; const t=Date.now()-${dias}*864e5;
  S.sessions=[{id:'s1',start:t-36e5,end:t,intensity:6,items:[{exId:'sentadilla',sets:${JSON.stringify(sets)}}]}];
  const R={id:'r1',name:'R',pandaria:true,items:[{uid:'u1',exId:'sentadilla',rest:60,range:[8,12],sets:[1,2,3].map(()=>({t:'n',kg:0,reps:10}))}]}; return JSON.stringify(suggestSet(R,R.items[0],${i})); })()`));
const s = kg => ({ t: 'n', kg, reps: 10, done: true });
for (const dias of [3, 70]) { const p = peso([s(0), s(60), s(60)], dias, 0); ok(`serie sin peso, hace ${dias} días: sugiere cerca de 60, no el mínimo`, p.kg >= 40 && p.kg <= 65 && (dias < 30 || p.kg <= 60), JSON.stringify(p)); }
{ const p = peso([s(60), s(60), s(60)], 3, 0), q = peso([s(60), s(60), s(60)], 70, 0); ok('con todos los pesos anotados nada cambia', p.kg >= 60 && q.kg < 60 && q.kg >= 30, JSON.stringify([p, q])); }
{ const p = peso([s(0), s(0), s(0)], 70, 0); ok('sin ningún peso ese día no se inventa uno', !(p.kg > 0), JSON.stringify(p)); }
// modo hábitos: «Tu punto de partida» sin cifras de comida (con y sin Premium); sin modo hábitos, todo como antes
const CIF = /\d[\d.,]*\s*kcal|\d+\s*g (de|of) prot/i, par = (l, prem, js) => ev(`(()=>{ window.isPremium=()=>${prem}; S=DEF(); S.settings.onboarded=true; S.settings.lang='${l}'; S.profile={name:'P',age:30,height:178,weight:80,sex:'h',injuries:[]}; nut().goal='bajar'; ${js} const d=document.createElement('div'); d.innerHTML=partidaHtml(false); return d.textContent; })()`);
for (const l of ['es', 'en', 'pt']) for (const pr of [true, false]) { let t = par(l, pr, ''); ok(`${l}: sin modo hábitos salen las cifras de siempre`, CIF.test(t), t); t = par(l, pr, 'nut().habitos=true;'); ok(`${l}: en modo hábitos, ninguna cifra`, !CIF.test(t) && /modo hábitos|habits mode/.test(t), t);
  t = par(l, pr, `nut().habitos=true; S.profile.sex='m'; S.profile.embarazo=true;`); ok(`${l}: hábitos y embarazo: aviso sin cifras`, !CIF.test(t) && /embarazo y la lactancia|pregnancy and breastfeeding|gravidez e na amamentação/.test(t), t); t = par(l, pr, 'nut().habitos=true; S.profile.weight=48;'); ok(`${l}: hábitos y peso bajo: aviso sin cifras`, !CIF.test(t) && /saludable|healthy|saudável/.test(t), t); }
// 3) nada de la 2.0
ok('nada de la 2.0 dentro (guardado en archivos, despensa, recetario, clima)', !/PFArchivos|almMasNuevo|KEY_N=|rdTagsBien|ia20\b/.test(src));
ok('sin errores de JS', !a.errores.filter(e => !/Not implemented/.test(e)).length, a.errores.join(' | '));
console.log(`PRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
