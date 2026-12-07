// Auditoría nocturna 1.13 · «Modo hábitos» (registrar sin ver calorías ni números): ¿aparecen calorías en alguna pantalla?
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const MAL = /\bkcal\b|calor[ií]as|calories|\bcal\b|macros|prote[ií]na: *\d|\d+ *g de prote|protein: *\d/i;
for (const lang of ['es', 'en', 'pt']){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 150)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = 'UY';
    w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
  const w = dom.window; await espera(300);
  w.eval(`window.isPremium=()=>true; S.settings.onboarded=true; A.setLang('${lang}'); S.profile=Object.assign(S.profile||{},{name:'A',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]});
    nut().habitos=true; const fs=Object.values(ALIM).slice(0,6); const k=dayKey(); nd().diario[k]=fs.map((f,i)=>Object.assign(alimMac(f,150),{id:uid(),fid:f.id,n:f.n,gr:150,m:['desayuno','almuerzo','cena'][i%3],t:Date.now()}));
    S.sessions=[{id:'s1',start:Date.now()-2*3600e3,end:Date.now()-3600e3,routineName:'X',intensity:6,items:[{exId:'press_banca',sets:[{kg:60,reps:8,done:true}]}],prs:[]}];
    save(); MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); render();`);
  const pant = [['Nutrición', `A.tab('nutricion'); NSEG='diario'; render()`], ['Nutrición › ayuno', `A.tab('ayuno'); render()`], ['Mi PandarIA', `A.tab('mipandaria'); render()`], ['Historial', `A.tab('historial'); render()`],
    ['Rutinas (inicio)', `A.tab('rutinas'); render()`], ['Buscar alimento', `openLayer('alimBuscar',{q:'',tab:'todo',cat:''})`], ['Ficha de un alimento', `openLayer('alimBuscar',{q:'pollo',tab:'todo',cat:''}); const b=document.querySelector('#layers [data-a="alimPick"],#layers [data-a="aqOpen"],#layers .alrow'); b&&b.click()`],
    ['Resumen del entreno', `A.openSession('s1')`], ['Informe semanal', `typeof A.openInforme==='function'?A.openInforme():openLayer('informe',{})`], ['Ajustes › Nutrición', `A.tab('ajustes'); render(); A.ajGrupo('nutri')`],
    ['Pregunta a PandarIA', `typeof A.cqAbrir==='function'?A.cqAbrir('proteina'):0`]];
  const out = [];
  for (const [nom, js] of pant){
    try{ w.eval(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); ${js}`); }catch(e){ out.push(`${nom}: no se abrió (${e.message.slice(0, 60)})`); continue; }
    await espera(120);
    const t = ['layers', 'view', 'modals'].map(id => (w.document.getElementById(id) || {}).textContent || '').join(' ').replace(/\s+/g, ' ').replace(/Hola Hello Olá.*?(Continuar|Continue)/, '');
    const ms = [...t.matchAll(new RegExp(MAL.source, 'gi'))].slice(0, 3).map(m => '«…' + t.slice(Math.max(0, m.index - 50), m.index + 35) + '…»');
    if (ms.length) out.push(`${nom}: ${ms.join(' ')}`);
  }
  console.log(`\n== ${lang} modo hábitos: ${out.length} pantallas con calorías o macros`); out.forEach(x => console.log('  ', x));
  if (errs.length) console.log('   errores:', errs.slice(0, 4).join(' | '));
}
process.exit(0);
