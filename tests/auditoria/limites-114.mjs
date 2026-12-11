// 1.14 · Límites exactos de funciones de salud que la prueba de mutaciones dejaba sin vigilar (auditorías del 9 al 11 dic):
// 5:2 en el día bajo, meta del ayuno al empezarlo, comidas medias con 2 apuntes y 5 días justos, ajuste adaptativo con
// 2 pesajes justos y 3 semanas completas, kg por semana, y la pregunta de la hora de fin con 3 h justas.
// Imprime los resultados: si alguien cambia un «<» por «<=» en esas funciones, la salida cambia y la prueba de mutaciones lo nota.
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
const w = dom.window; await espera(250);
const r = JSON.parse(w.eval(`(()=>{ window.isPremium=()=>true; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'X',age:35,sex:'h',weight:80,height:178,fitness:'activo',injuries:[]});
  const out={};
  // 5:2: el día bajo es el que está en days52 (y no otro)
  const f=nut().fast; f.plan='5:2'; const k='2026-12-14', dw=new Date(k+'T12:00').getDay(); f.days52=[dw];
  out.dia52Bajo=[dia52Bajo(k), dia52Bajo('2026-12-15')];
  // empezar ayuno: la meta son las horas del plan
  f.plan='16:8'; f.screened=true; f.blocked=false; f.motivos=[]; f.active=null; window.ayunoVetoAviso=()=>false; window.toast=()=>{};
  fastStartYa(); out.metaAyuno=f.active&&f.active.goalH; f.active=null;
  // ingesta media: días con 2 apuntes cuentan y con 5 días ya hay media (con 4, no)
  const D=nut().diario=nut().diario||{}; Object.keys(D).forEach(x=>delete D[x]);
  for (let i=1;i<=5;i++) D[diaMenos(i)]=[{k:900},{k:1100}];
  out.media5=ingestaMedia(14); delete D[diaMenos(5)]; out.media4=ingestaMedia(14);
  // adaptativo: 21 días de diario y 2 pesajes separados justo 14 días
  Object.keys(D).forEach(x=>delete D[x]); const end=Date.now()-DAY;
  for (let i=0;i<21;i++) D[diaMenos(i,end)]=[{k:1200},{k:1300}];
  S.measures=[{date:end-14*DAY,peso:80.0},{date:end,peso:79.3}];
  const a2=nutAdapt(2600,80); out.adapt2=[a2.ok, a2.peso, a2.kgWeek, a2.days];
  S.measures=[{date:end-15*DAY,peso:80.2},{date:end-10*DAY,peso:80.0},{date:end-5*DAY,peso:79.7},{date:end,peso:79.4}];
  const a4=nutAdapt(2600,80); out.adapt4=[a4.ok, a4.peso, a4.kgWeek];
  for (let i=19;i<21;i++) delete D[diaMenos(i,end)];
  const a19=nutAdapt(2600,80); out.adapt19=[a19.ok, a19.peso];
  // hora de fin: con 3 h justas no pregunta; con 3 h y 1 min, sí
  const rt=S.routines[0]||null; let preguntas=0; window.confirmBox=()=>{ preguntas++; };
  const T0=Date.now(), dn=Date.now; Date.now=()=>T0;   // reloj quieto: 3 h exactas
  S.active={start:T0-3*3600000, routineId:'nada', items:[]}; out.fin3h=finPreguntar('save');
  S.active={start:T0-3*3600000-60000, routineId:'nada', items:[]}; out.fin3h1=finPreguntar('save'); S.active=null; Date.now=dn;
  return JSON.stringify(out); })()`));
for (const [k, v] of Object.entries(r)) console.log(k + ': ' + JSON.stringify(v));
process.exit(0);
