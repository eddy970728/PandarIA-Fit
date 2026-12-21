// 2.0 · Ronda 3 de pruebas intensivas (20 dic 2026): Nutrición › Hoy y diario (añadir, copiar, guardar comida, anillos g/%).
// Comprueba que totales, anillos y cuadros de comida cuadran entre sí, que copiar/guardar no mezcla días, que lo de otro día no entra en hoy
// y que la pantalla salga sin NaN ni español en en/pt.
// Uso: node tests/nutricion-20.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.NT20_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, NT20_HIJO: '1', NT20_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} pruebas en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Nutrición 2.0');
  process.exit(mal ? 1 : 0);
}

const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.NT20_NOMBRE;
let n = 0, mal = 0;
const DE_JSDOM = /Not implemented|createObjectURL|HTMLMediaElement|scrollTo is not a function|scrollBy is not a function/;
const ok = (t, c, x) => { n++; if (!c) { mal++; console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 15), seed: 33 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const base = (prem = true) => ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='es'; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true});
  S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>${prem}; NUT_DAY=null; NSEG='comida'; NSUB='hoy'; save(true); render();`);
base(); a.avanzar(2000); a.errores.splice(0); limpiar();
const dia = (m) => ev(`dayKey(Date.now()-${m}*DAY)`);
// entrada de diario con macros conocidos (fid inexistente: no depende del catálogo)
const E = (k, m, nom, kc, p, c, g) => ev(`(()=>{ const n=nd(); (n.diario['${k}']=n.diario['${k}']||[]).push({id:uid(),fid:'x_${nom}',n:'${nom}',m:'${m}',gr:100,k:${kc},p:${p},c:${c},g:${g},f:1,a:0,na:50,t:horaEn('${k}','${m}')}); save(true); })()`);
const vaciar = () => ev('nd().diario={}; nd().comidas=[]; NUT_DAY=null; save(true); render()');
const vista = () => { ev('A.tabNav("nutricion")'); a.avanzar(300); return a.texto(); };
const hoy = dia(0), ayer = dia(1), antes = dia(5);
const nums = t => (t.match(/\d[\d.,]*/g) || []);

// ---------- 1. Totales y anillos ----------
vaciar();
E(hoy, 'desayuno', 'Avena', 300, 10, 50, 6); E(hoy, 'desayuno', 'Leche', 120, 8, 12, 4); E(hoy, 'almuerzo', 'Pollo', 400, 40, 10, 12); E(hoy, 'cena', 'Pasta', 500, 15, 90, 8);
E(ayer, 'almuerzo', 'AyerArroz', 700, 20, 120, 10); E(antes, 'cena', 'AntesPizza', 900, 30, 100, 40);
ev('render()');
const T = J('dayTotals(dayKey())');
ok('total de hoy suma solo las entradas de hoy (kcal)', T.k === 1320, JSON.stringify(T));
ok('proteína, carbos y grasas de hoy suman bien', T.p === 73 && T.c === 162 && T.g === 30, JSON.stringify(T));
ok('lo de ayer y de hace 5 días no entra en hoy', ev('dayItems(dayKey()).length') === 4 && !ev('dayItems(dayKey()).some(e=>/Ayer|Antes/.test(e.n))'));
let t = vista();
ok('Nutrición › Hoy sale sin NaN ni undefined', !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
const ar = J(`[...document.querySelectorAll('.nring')].map(b=>b.getAttribute('aria-label'))`);
ok('hay cuatro anillos (calorías, proteína, carbos, grasas)', ar.length === 4, ar.join(' | '));
ok('anillo de calorías muestra 1320', /1\.?320/.test(ar[0] || ''), ar[0]);
ok('anillos de macros en gramos coinciden con el total', /73 g/.test(ar[1]) && /162 g/.test(ar[2]) && /30 g/.test(ar[3]), ar.join(' | '));
const tiles = J(`[...document.querySelectorAll('.mtile .mt')].map(b=>b.getAttribute('aria-label'))`);
ok('hay cinco cuadros de comida', tiles.length === 5, tiles.join(' | '));
const kcTile = tiles.map(s => { const m = /: ([\d.,]+) ?kcal/.exec(s); return m ? +m[1].replace(/[.,]/g, '') : 0; });
ok('las calorías de los cuadros suman el total del anillo', kcTile.reduce((x, y) => x + y, 0) === 1320, JSON.stringify(kcTile) + ' ' + tiles.join(' | '));
ok('Desayuno 420 · Almuerzo 400 · Cena 500 · Merienda y Snacks vacíos', kcTile[0] === 420 && kcTile[1] === 400 && kcTile[3] === 500 && kcTile[2] === 0 && kcTile[4] === 0 && /Vac/.test(tiles[2]) && /Vac/.test(tiles[4]), tiles.join(' | '));

// ---------- 2. g / % ----------
ev('S.settings.macroPct=false; render()');
ev('A.macroModo()'); a.avanzar(100);
ok('el interruptor g/% pasa a porcentaje y se guarda', ev('S.settings.macroPct') === true);
t = a.texto();
ok('en % salen signos % en los anillos y sin NaN', /%/.test(t) && !RAROS.test(t));
const pc = J(`[...document.querySelectorAll('.nring .rg b')].map(b=>b.textContent)`);
ok('en % los números de los anillos son enteros de 0 a 100 o calorías', pc.slice(1).every(v => /^\d+$/.test(v) && +v <= 100) || pc.every(v => /^[\d.,]+$/.test(v)), pc.join(','));
ev('A.macroModo()'); ok('volver a g lo deja como estaba', ev('S.settings.macroPct') === false);

// ---------- 3. Copiar ayer ----------
vaciar(); E(ayer, 'desayuno', 'AyerAvena', 300, 10, 50, 6); E(ayer, 'cena', 'AyerSopa', 200, 8, 20, 5);
ev('render()'); const idsAyer = J(`dayItems('${ayer}').map(e=>e.id)`);
ev('A.dCopy()'); a.avanzar(100);
const h1 = J('dayItems(dayKey())');
ok('copiar ayer trae las dos entradas a hoy', h1.length === 2 && ev('dayTotals(dayKey()).k') === 500, JSON.stringify(h1.map(e => e.n)));
ok('las copias tienen id nuevo y ayer sigue igual', h1.every(e => !idsAyer.includes(e.id)) && ev(`dayItems('${ayer}').length`) === 2 && J(`dayItems('${ayer}').map(e=>e.id)`).join() === idsAyer.join());
ok('cada copia conserva la comida y los macros', h1.some(e => e.m === 'desayuno' && e.k === 300 && e.p === 10) && h1.some(e => e.m === 'cena' && e.k === 200 && e.g === 5));
ok('la hora de cada copia cae en HOY (no en ayer)', h1.every(e => e.t && dia(0) === ev(`dayKey(${+e.t})`)), JSON.stringify(h1.map(e => e.t)));
ok('copiar no toca los días de antes', ev(`dayItems('${antes}').length`) === 0);
vaciar(); ev('A.dCopy()'); ok('copiar sin nada ayer no crea nada', ev('dayItems(dayKey()).length') === 0);

// ---------- 4. Guardar comida ----------
vaciar(); ev('A.dSaveMeal()'); ok('guardar comida sin registros no abre nada ni guarda', ev('nd().comidas.length') === 0 && !ev('MODALS.length'));
ev(`(()=>{ const n=nd(); n.diario[dayKey()]=[{id:uid(),fid:'x1',n:'Avena',m:'desayuno',gr:100,k:300,p:10,c:50,g:6,t:horaEn(dayKey(),'desayuno')},{id:uid(),fid:'x2',n:'Pollo',m:'almuerzo',gr:150,k:400,p:40,c:10,g:12,t:horaEn(dayKey(),'almuerzo')}]; save(true); })()`);
ev('A.dSaveMeal()'); a.avanzar(200);
const op = J(`[...document.querySelectorAll('#modals [data-a="sheetPick"], #modals .opt, #modals button')].map(b=>b.textContent.trim().slice(0,40))`);
ok('guardar comida ofrece solo las comidas con datos (Desayuno y Almuerzo)', op.some(x => /Desayuno/.test(x)) && op.some(x => /Almuerzo/.test(x)) && !op.some(x => /^Cena|^Merienda/.test(x)), op.join(' | '));
limpiar();

// ---------- 5. Cambiar de día no mezcla ----------
vaciar(); E(hoy, 'desayuno', 'HoyA', 100, 1, 1, 1); E(ayer, 'desayuno', 'AyerB', 250, 2, 2, 2);
ev(`NUT_DAY='${ayer}'; render()`); ok('viendo ayer, el total es el de ayer', ev('dayTotals(dayKeyOf()).k') === 250);
ev('NUT_DAY=null; render()'); ok('volviendo a hoy, el total es el de hoy', ev('dayTotals(dayKeyOf()).k') === 100);

// ---------- 6. Datos raros ----------
vaciar(); ev(`(()=>{ const n=nd(); n.diario[dayKey()]=[{id:uid(),fid:'x',n:'Raro',m:'desayuno',gr:100,k:'abc',p:null,c:undefined,g:-5},{id:uid(),fid:'y',n:'Sin comida',m:'inventada',gr:0,k:50,p:1,c:1,g:1}]; save(true); })()`);
t = vista(); ok('entradas con datos raros no rompen la pantalla ni muestran NaN', !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
const Tr = J('dayTotals(dayKey())'); ok('los totales con datos raros son números', Object.values(Tr).every(v => Number.isFinite(v)), JSON.stringify(Tr));
ok('una entrada con una comida inventada no se pierde del total', Tr.k === 50, JSON.stringify(Tr));
vaciar();

// ---------- 7. Sin Premium ----------
base(false); a.avanzar(500); E(hoy, 'desayuno', 'Avena', 300, 10, 50, 6);
t = vista(); ok('sin Premium: Hoy sale con cuatro anillos y sin NaN', !RAROS.test(t) && ev(`document.querySelectorAll('.nring').length`) === 4, (RAROS.exec(t) || [''])[0]);
base(true); a.avanzar(300);

// ---------- 8. Orden: nada de Agua ni Ayuno dentro de Nutrición › Hoy ----------
vaciar(); E(hoy, 'desayuno', 'Avena', 300, 10, 50, 6); ev('S.water=S.water||{}; try{ A.water&&A.water(250) }catch(e){}');
t = vista();
ok('Nutrición › Hoy no trae botones de agua ni de ayuno', !J(`[...document.querySelectorAll('#view [data-a]')].map(b=>b.dataset.a)`).some(x => /^(water|waterAdd|aguaAdd|fastStart|fastEnd|ayunoIni|ayunoFin)/i.test(x)));

// ---------- 9. es/en/pt ----------
const SOLO_ES = /\b(Desayuno|Almuerzo|Merienda|Vac[ií]o|Calor[ií]as|Proteína|Grasas|Copiar ayer|Guardar comida|Diario de comidas)\b/;
for (const lang of ['es', 'en', 'pt']) {
  base(); ev(`S.settings.lang='${lang}'; applyLang&&applyLang()`); vaciar(); E(hoy, 'desayuno', 'Avena', 300, 10, 50, 6); E(hoy, 'cena', 'Pasta', 500, 15, 90, 8);
  t = vista();
  ok(`${lang}: Nutrición › Hoy sin NaN`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
  if (lang !== 'es') ok(`${lang}: Nutrición › Hoy sin palabras del español`, !SOLO_ES.test(t.replace(/Avena|Pasta/g, '')), (SOLO_ES.exec(t) || [''])[0]);
  const ac = J(`[...document.querySelectorAll('#view [data-a]')].map(b=>b.dataset.a)`);
  const vistos = new Set();
  for (const k of ac) { if (vistos.has(k) || /^(del|reset|borrar|wipe|logout|cloud|sig|dPay|payOpen|premium)/i.test(k)) continue; vistos.add(k); a.tocar(k); limpiar(); a.avanzar(100); ev('A.tabNav("nutricion")'); a.avanzar(150); }
  ok(`${lang}: ${vistos.size} botones de Hoy tocados`, vistos.size > 0);
}
ev(`S.settings.lang='es'`);
// ---------- 10. Ronda 20: día por horas completo, deshacer y días anteriores ----------
base(); vaciar();
['desayuno', 'almuerzo', 'cena'].forEach(m => E(hoy, m, 'Plato' + m, 300, 10, 30, 5));
ev(`(()=>{ const n=nut(), k='${hoy}'; n.waterLog=n.waterLog||{}; n.waterLog[k]=[...Array(16)].map((_,i)=>({ml:200,t:new Date(k+'T12:00').getTime()+i*60000})); })()`);
const horas = ev(`(()=>{ const d=document.createElement('div'); d.innerHTML=nutDiaHoras('${hoy}'); return [...d.querySelectorAll('.nh')].map(e=>e.textContent).join(' | '); })()`);
ok('el día por horas no esconde comidas aunque haya muchos vasos', /Desayuno/.test(horas) && /Almuerzo/.test(horas) && /Cena/.test(horas), horas);
ev('render()'); ev(`dDel(dayItems(dayKey())[0].id)`); E(hoy, 'snack', 'Despues', 50, 1, 1, 1);
ev(`document.querySelector('.toast.undo .link').click()`);
const tras = J(`dayItems(dayKey()).map(e=>e.n)`);
ok('deshacer devuelve lo quitado sin borrar lo anotado después', tras.join() === 'Platodesayuno,Platoalmuerzo,Platocena,Despues', tras.join());
vaciar(); E(ayer, 'almuerzo', 'Salado', 400, 5, 5, 5); E(ayer, 'cena', 'Salado2', 400, 5, 5, 5);
ev(`nd().diario['${ayer}'].forEach(e=>e.na=1500); A.tabNav('nutricion'); A.dDay(-1)`);
const ficha = ev(`(()=>{ const d=document.createElement('div'); d.innerHTML=macroInfoHtml('k')+macroInfoHtml('p')+dietQualityHtml('${ayer}'); return d.textContent; })()`);
ok('la ficha y la calidad de un día anterior no dicen «hoy» ni «mañana»', !/\bhoy\b|mañana/i.test(ficha), (/.{0,30}(\bhoy\b|mañana).{0,20}/i.exec(ficha) || [''])[0]);
ev('NUT_DAY=null');
const errs = a.errores.filter(e => !DE_JSDOM.test(e));
ok('sin errores en la consola', !errs.length, errs.slice(0, 3).join(' | '));
console.log(`PRUEBAS ${n} MAL ${mal}`);
await a.cerrar();
process.exit(mal ? 1 : 0);
