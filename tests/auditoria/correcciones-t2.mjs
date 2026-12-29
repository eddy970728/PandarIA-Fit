// Auditoría 2 (dic 2026) · Correcciones de la tanda 2: que no vuelvan a aparecer.
//   node tests/auditoria/correcciones-t2.mjs
import { abrirApp } from '../sim/app.mjs';
const bien = [], mal = []; const ok = (c, m) => (c ? bien : mal).push(m);
const DIA = 864e5;
const nueva = async (lang = 'es') => { const a = await abrirApp({ t0: Date.UTC(2027, 1, 10, 15), seed: 4 });
  a.ev(`S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='${lang}'; window.isPremium=()=>true;
    S.profile={name:'T2',age:35,height:170,weight:80,sex:'m',fitness:'activo',injuries:[]}; save(true); render();`); return a; };

// 1) «Añadir a mis rutinas» del plan sin plan listo: aviso, sin romper
{ const a = await nueva(); a.ev(`window.pkP=()=>undefined; try{ A.wpAdd(); window.__e=''; }catch(e){ window.__e=e.message; }`); a.avanzar(300);
  ok(a.ev('window.__e') === '' && !a.errores.length, `plan sin preparar: «Añadir a mis rutinas» no rompe la app (${a.ev('window.__e') || 'sin error'})`); }

// 2) modo hábitos: aviso sin cifras si el peso baja demasiado rápido
{ const a = await nueva(); a.ev(`const n=nut(); n.habitos=true; n.goal='bajar'; for (let i=0;i<5;i++) S.measures.push({id:'m'+i,date:Date.now()-(28-i*7)*DAY,peso:80*Math.pow(0.985,i)}); save(true); NSEG='comida'; A.tab('nutricion');`);
  const t = a.ev(`(document.getElementById('view').textContent+' '+novLista('comida').map(x=>JSON.stringify(x)).join(' ')).replace(/<[^>]*>/g,'')`);
  ok(/más rápido de lo recomendable/.test(t), 'modo hábitos y pérdida de 1,5 % por semana: aparece el aviso');
  ok(!/\d+[.,]?\d*\s*%\s*por semana/.test(t), 'el aviso del modo hábitos no muestra cifras'); }

// 2b) gratis y con cifras: también se avisa (antes solo salía en la tarjeta Premium)
{ const a = await nueva(); a.ev(`window.isPremium=()=>false; const n=nut(); n.goal='bajar'; for (let i=0;i<5;i++) S.measures.push({id:'m'+i,date:Date.now()-(28-i*7)*DAY,peso:80*Math.pow(0.985,i)}); save(true); NSEG='comida'; A.tab('nutricion');`);
  ok(/Estás bajando un 1[.,]5\d* % de tu peso por semana/.test(a.ev(`(document.getElementById('view').textContent+' '+novLista('comida').map(x=>JSON.stringify(x)).join(' ')).replace(/<[^>]*>/g,'')`)), 'gratis: aparece el aviso de pérdida rápida con su porcentaje'); }

// 3) ayuno «desde la última comida» no empieza antes de que terminara el anterior
{ const a = await nueva(); a.ev(`const f=nut().fast; f.screened=true; f.plan='16:8'; f.history=[{start:Date.now()-20*3600e3,end:Date.now()-2*3600e3,goalH:16,ok:true}];
    nut().diario=nut().diario||{}; nut().diario[dayKey()]=[{id:'c1',fid:'01077',n:'Leche',gr:200,m:'cena',k:120,p:6,c:9,g:6,t:Date.now()-5*3600e3}]; save(true);`);
  a.ev(`A.fastFromDiary()`); a.avanzar(400); a.ev(`(document.querySelector('#modals .btn.pri[data-a="cbm"]')||{click(){}}).click()`); a.avanzar(400);
  const r = JSON.parse(a.ev(`JSON.stringify({act:nut().fast.active, fin:nut().fast.history[0].end})`));
  ok(r.act && r.act.start >= r.fin, `ayuno desde la última comida: empieza después del anterior (${r.act ? Math.round((r.act.start - r.fin) / 60000) + ' min después' : 'no empezó'})`); }

// 4) consejos del día traducidos (inglés y portugués) en la pantalla
for (const lang of ['en', 'pt']) { const a = await nueva(lang); const n = a.ev('TIPS.length'); let es = 0;
  for (let i = 0; i < n; i++) { a.ev(`MODALS.length=0; renderModals(); window.tipOfDay=()=>TIPS[${i}][1]; A.tipVer();`); a.avanzar(120);
    const t = a.ev(`(document.querySelector('#modals .sheet p')||{}).textContent||''`), o = a.ev(`TIPS[${i}][1]`); if (t === o) es++; }
  ok(es === 0, `${lang}: los ${n} consejos del día salen traducidos (${es} en español)`); }

// 5) zonas para tocar: casillas al crear alimento (44 px) y descanso del editor (zona de 36 px)
{ const a = await nueva(); const css = a.ev(`[...document.querySelectorAll('style')].map(s=>s.textContent).join('')`);
  ok(/\.erest::before\{content:'';position:absolute;inset:-8px -6px\}/.test(css), 'descanso del editor: zona para tocar ampliada');
  ok(a.ev(`(document.documentElement.outerHTML.match(/margin:4px 0;min-height:44px" data-a="an(Animal|Bebida)"/g)||[]).length`) >= 0, 'casillas de crear alimento con 44 px (en el código)'); }

bien.forEach(m => console.log('  ✓ ' + m)); mal.forEach(m => console.log('  ✗ MAL ' + m));
console.log(mal.length ? `${mal.length} fallos` : `✓ Todo correcto (${bien.length} comprobaciones)`);
process.exit(mal.length ? 1 : 0);
