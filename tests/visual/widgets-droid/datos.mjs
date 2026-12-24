// Datos de los widgets en 3 idiomas, sacados de la app en el simulador: node tests/visual/widgets-droid/datos.mjs <carpeta>
import { writeFileSync, mkdirSync } from 'node:fs';
process.env.PLAT = 'android'; process.env.NATIVO = '1';
const { abrirApp } = await import('../../sim/app.mjs');
const a = await abrirApp({ t0: Date.UTC(2026, 11, 24, 15), seed: 8 }), dir = process.argv[2]; mkdirSync(dir, { recursive: true });
for (const l of ['es', 'en', 'pt']) {
  a.ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='${l}'; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true;
    for (let i=0;i<24;i++){ const x=Date.now()-i*864e5; S.sessions.push({id:'s'+i,routineId:'r1',routineName:'A',start:x-36e5,end:x-6e5,items:[{exId:'press_banca',sets:[{t:'n',kg:60,reps:8,done:true}]}],prs:[],vol:480}); }
    { const n=nut(), k=dayKey(); n.water={[k]:1450}; n.waterLog={[k]:[{t:1,ml:500},{t:3,ml:950}]}; } mascS().sel='bao-turbo'; save(true); render();`);
  a.avanzar(300); a.ev('rdCargar()'); for (let i = 0; i < 80 && !a.ev('!!RD'); i++) { a.avanzar(200); await new Promise(z => setTimeout(z, 100)); }
  const hoy = a.ev('dayKey()'), d = JSON.parse(a.ev('JSON.stringify(pfWidgetData())'));
  d.masc.capas = [{ ml: 500, c: '#4AA8FF' }, { ml: 150, c: '#8A5A44' }, { ml: 800, c: '#4AA8FF' }];
  writeFileSync(`${dir}/widgets-${l}.json`, JSON.stringify(d).split(hoy).join('@HOY@'));
  console.log(l, d.masc.id, d.mp.rango, d.receta.dias[0] && d.receta.dias[0].n, JSON.stringify(d.mp.liga));
}
process.exit(0);
