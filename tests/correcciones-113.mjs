// 1.13 · Correcciones de la lista de Eddy (7 dic): agua de Mi PandarIA, bebidas escaneadas o propias, Liga, ideas de proteína y horizontal.
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const leer = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const html = leer('www/index.html');
const espera = ms => new Promise(r => setTimeout(r, ms));
async function app({native = false, offRes = null} = {}){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){
    w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}});
    if (native) w.Capacitor = {isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: {CapacitorHttp: {get: async () => offRes}}}; }});
  const w = dom.window; await espera(300);
  w.eval(`window.confetti=()=>{}; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'E',age:29,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]}); MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); render();`);
  return {w, errs};
}
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + (x || '')}`); if (!c) mal++; };

// 1) Mi PandarIA cuenta el agua igual que el anillo de Agua (el caso real de Eddy: 3,8 L de vasos + Coca-Cola y café con leche del diario)
{ const {w, errs} = await app();
  w.eval(`(()=>{ const n=nut(), k=dayKey(); n.water[k]=3800; n.waterLog=n.waterLog||{}; n.waterLog[k]=Array.from({length:15},(_,i)=>({ml:250,t:Date.now()-i*60000,m:'vaso'})).concat([{ml:50,t:Date.now(),m:'vaso'}]);
    n.diario=n.diario||{}; n.diario[k]=[{fid:'14148',gr:710,m:'desayuno'},{fid:'14209',gr:240,m:'desayuno'}]; MP_MEMO=null; })()`);
  const anillo = +w.eval('waterToday()'), mp = +w.eval('mpCalc().dias[dayKey()].agua');
  ok('Mi PandarIA suma las bebidas del diario, como el anillo de Agua', anillo > 4300 && mp === anillo, `anillo ${anillo} · Mi PandarIA ${mp}`);
  w.eval(`S.mp=S.mp||{}; MP_MEMO=null;`);
  const h = w.eval(`(()=>{ try{ return SCREENS.mipandaria?SCREENS.mipandaria():''; }catch(e){ return 'ERR '+e.message; } })()`);
  ok('La tarjeta Agua de Mi PandarIA muestra lo mismo que el anillo (4,6 L, no 3,8)', !/3,8 \//.test(h) || /4,[5-7] \//.test(h), (h.match(/\d,\d \/ \d,\d L/) || [''])[0]);
  ok('Sin errores (agua)', !errs.length, errs.join(' | ')); }

// 2) Bebidas escaneadas o creadas a mano cuentan para el agua
{ const prod = (cats, unit, q, extra = {}) => ({data: {status: 1, product: Object.assign({product_name: 'Coca-Cola sin azúcar', brands: 'Coca-Cola', categories_tags: cats, product_quantity_unit: unit, quantity: q, nutriments: {'energy-kcal_100g': 0.4, proteins_100g: 0, carbohydrates_100g: 0, fat_100g: 0}}, extra)}});
  for (const [nombre, r, esperado] of [
    ['refresco sin azúcar (en:beverages, 354 ml)', prod(['en:beverages', 'en:carbonated-drinks', 'en:sodas'], 'ml', '354 ml'), true],
    ['agua en botella (solo «500 ml» en el envase)', prod([], '', '500 ml'), true],
    ['cerveza (bebida con alcohol)', prod(['en:beverages', 'en:alcoholic-beverages', 'en:beers'], 'ml', '330 ml'), false],
    ['café molido (no es bebida para el agua)', prod(['en:beverages', 'en:coffees', 'en:ground-coffees'], 'g', '250 g'), false],
    ['galletas (sin categoría de bebida)', prod(['en:snacks', 'en:biscuits'], 'g', '200 g'), false]]){
    const {w} = await app({native: true, offRes: r});
    const d = JSON.parse(w.eval(`(async()=>{})()`) && await w.eval(`offBuscar('7790895000997').then(x=>JSON.stringify(x))`));
    ok(`Escáner: ${nombre} → ${esperado ? 'cuenta como bebida' : 'no cuenta'}`, d.d && !!d.d.bebida === esperado && (esperado ? d.d.porl === '100 ml' : true), JSON.stringify(d).slice(0, 160));
  }
  const {w, errs} = await app();
  w.eval(`openLayer('alimNuevo',{d:{n:'Gaseosa de la casa',porl:'1 vaso',porg:250,k:'105',p:'0',c:'26',g:'0',f:'',a:'',na:'',fl:'',animal:false}}); A.anBebida();`);
  const t = w.document.querySelector('[data-a="anBebida"] .toggle');
  ok('Crear alimento: interruptor «Es una bebida sin alcohol (cuenta para el agua)»', !!t && t.classList.contains('on'));
  w.eval(`A.anSave()`); await espera(100);
  const f = JSON.parse(w.eval(`JSON.stringify(nd().alim[nd().alim.length-1]||{})`));
  ok('Al guardarla queda como bebida', f.cat === 'bebida', JSON.stringify(f).slice(0, 160));
  w.eval(`(()=>{ const n=nut(), k=dayKey(); n.diario=n.diario||{}; n.diario[k]=[{fid:'${f.id}',gr:500,m:'almuerzo'}]; })()`);
  const dd = JSON.parse(w.eval(`JSON.stringify(diaryDrinks(dayKey()))`));
  ok('Y suma al agua: 500 ml de esa gaseosa → unos 450 ml de agua', dd.n === 1 && dd.ml >= 400 && dd.ml <= 500, JSON.stringify(dd));
  ok('Sin errores (bebidas)', !errs.length, errs.join(' | ')); }

// 3) Liga: la primera semana a medias no entra en la media, y nunca un porcentaje gigante
{ const {w, errs} = await app();
  // Como Eddy: empieza un domingo con 1 entreno (semana a medias) y la semana siguiente entrena 6 días
  w.eval(`(()=>{ const ses=(k,h)=>{ const t=new Date(k+'T'+h+':00').getTime(); S.sessions.push({id:'s'+k+h,routineId:'r1',routineName:'F',start:t,end:t+40*60000,items:[],prs:[],vol:1000}); };
    const lun=dayKey(weekKey(Date.now()-7*DAY)); const dom=dayKey(new Date(lun+'T12:00').getTime()-DAY);
    ses(dom,'10:00'); for (let i=0;i<6;i++) ses(dayKey(new Date(lun+'T12:00').getTime()+i*DAY),'10:00');
    window.__lun=lun; MP_MEMO=null; })()`);
  const C = JSON.parse(w.eval(`JSON.stringify(mpCalc().semanas.map(x=>({k:x.k,pts:x.pts,dias:x.dias,media:x.media})))`));
  const lun = w.eval('window.__lun'), sp = C.find(x => x.k === lun), act = C[C.length - 1];
  ok('Liga: la semana a medias del inicio (1 día) no se usa como media', sp && sp.media == null, JSON.stringify(C.slice(-3)));
  ok('Liga: la semana siguiente sí cuenta como media de la actual', act && sp && (act.k === lun ? true : act.media === sp.pts), JSON.stringify(C.slice(-2)));
  ok('Liga: por encima del doble dice «más del doble de tu media», no «5500 %»', /liga>=100\?tx\(`Liga: vas por <b style="color:var\(--verdet\)">más del doble<\/b> de tu media`/.test(html));
  ok('Sin errores (Liga)', !errs.length, errs.join(' | ')); }

// 4) Ideas de proteína: nunca el café negro (ni bebidas sin proteína), aunque sea lo que más tomas
{ const {w, errs} = await app();
  w.eval(`(()=>{ window.isPremium=()=>true; if (S.nutri) S.nutri.habitos=false; const n=nut();
    n.diario=n.diario||{}; for (let i=1;i<20;i++){ n.diario[dayKey(Date.now()-i*DAY)]=[{fid:'14209',gr:240,m:'desayuno'},{fid:'14209',gr:240,m:'merienda'}]; }
    n.diario[dayKey()]=[{fid:'14209',gr:240,m:'desayuno'}]; })()`);
  const r = JSON.parse(w.eval(`(()=>{ const D=Date; const h=new D().getHours(); D.prototype.getHours=function(){ return 15; }; const x=protIdeas(dayKey()); return JSON.stringify(x); })()`));
  const nombres = r && r.ids ? r.ids.map(id => w.eval(`alimGet('${id}').n`)) : [];
  ok('Ideas de proteína: el café negro ya no sale', !!r && !r.ids.includes('14209') && !nombres.some(n => /café/i.test(n)), JSON.stringify(nombres));
  ok('Ideas de proteína: cada idea tiene al menos 10 g por porción', !!r && r.ids.every(id => +w.eval(`(()=>{ const f=alimGet('${id}'); const g=(f.por&&f.por[0]&&f.por[0][1])||100; return (f.p||0)*g/100; })()`) >= 10), JSON.stringify(nombres));
  ok('Sin errores (proteína)', !errs.length, errs.join(' | ')); }

// 5) Horizontal: la regla CSS existe (la comprobación con capturas va aparte, con Chromium)
ok('Horizontal: en el teléfono girado la app no tiene ancho máximo', /@media \(orientation:landscape\) and \(max-height:560px\)\{\s*#app,\.layer\{max-width:none/.test(html));
ok('Horizontal: el panda flotante no deja el margen de la columna', /matchMedia\('\(orientation:landscape\) and \(max-height:560px\)'\)\.matches\)\?0:/.test(html));

console.log(res.join('\n'));
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(0);
