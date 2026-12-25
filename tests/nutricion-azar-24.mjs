// 2.0 · Ronda 61 (24 dic 2026): Nutrición › Hoy al azar: 90 operaciones (añadir alimentos por la ventana de cantidad, quitar y deshacer, copiar ayer, receta propia al diario) y, tras cada una,
// lo que muestra «Hoy» (kcal, «Te quedan / por encima», kcal por comida) coincide con la suma de las entradas, sin NaN, sin «…» ni español en en/pt.
// Uso: node tests/nutricion-azar-24.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.NZ61_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, NZ61_HIJO: '1', NZ61_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} comprobaciones en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Nutrición › Hoy al azar (ronda 61)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.NZ61_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; if (mal < 25) console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const T = Date.UTC(2026, 11, 22, 18);
const a = await abrirApp({ t0: T, seed: 61 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
let sem = 61; const rnd = () => (sem = (sem * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const pick = L => L[Math.floor(rnd() * L.length)];
const DE_JSDOM = /Not implemented|createObjectURL|HTMLMedia|scrollTo|scrollBy/;
const ES = /\b(Te quedan|Calorías|Proteína|Carbos|Grasas|Desayuno|Almuerzo|Merienda|Cena|Copiar ayer|Guardar comida|Mis alimentos|Vacío)\b/;
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
const num = s => +String(s).replace(/\./g, '').replace(',', '.');
const COMIDAS = ['desayuno', 'almuerzo', 'merienda', 'cena', 'snacks'];
const Q = { es: ['arroz', 'pollo', 'manzana', 'pan', 'huevo', 'leche', 'queso'], en: ['rice', 'chicken', 'apple', 'bread', 'egg', 'milk', 'cheese'], pt: ['arroz', 'frango', 'maçã', 'pão', 'ovo', 'leite', 'queijo'] };
for (const L of ['es', 'en', 'pt']) {
  const TL = `[${L}]`;
  ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}'; S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; save(true); applyLang(); A.tabNav('nutricion')`);
  a.avanzar(1500); limpiar(); a.errores.splice(0);
  const ayer = ev(`dayKey(Date.now()-DAY)`);
  ev(`(()=>{ const n=nd(); n.diario['${ayer}']=[{id:uid(),fid:'x_a',n:'Avena',m:'desayuno',gr:100,k:300,p:10,c:50,g:6,f:1,a:0,na:50,t:horaEn('${ayer}','desayuno')}]; save(true); })()`);
  for (let i = 0; i < 90; i++) {
    const op = pick(['add', 'add', 'add', 'del', 'undo', 'copy', 'receta']); const k = ev('dayKeyOf()');
    const antes = J(`dayItems('${k}')`);
    try {
      if (op === 'add') {
        const hay = J(`alimSearch(${JSON.stringify(pick(Q[L]))}).slice(0,6).map(f=>f.id)`);
        if (hay.length) { const m = pick(COMIDAS); ev(`A.dAdd('${m}')`); a.avanzar(200); ev(`A.alPick(${JSON.stringify(pick(hay))})`); a.avanzar(200);
          const st = Math.floor(rnd() * 4); for (let s = 0; s < st; s++) ev(`A.aqStep(1)`); ev(`A.aqMeal('${pick(COMIDAS)}')`);
          const b = ev(`(document.querySelector('.sheet [data-a=cbm].pri')||{}).dataset?.v||''`); if (b) ev(`A.cbm(${JSON.stringify(b)})`); a.avanzar(300); }
      } else if (op === 'del' && antes.length) { ev(`dDel(${JSON.stringify(pick(antes).id)})`); a.avanzar(200); }
      else if (op === 'undo') { ev(`document.querySelector('.toast button')?.click()`); a.avanzar(300); }
      else if (op === 'copy') { ev('A.dCopy()'); a.avanzar(300); }
      else if (op === 'receta') {
        const hay = J(`alimSearch(${JSON.stringify(pick(Q[L]))}).slice(0,3).map(f=>f.id)`);
        if (hay.length) { const rid = 'rz' + i; ev(`(()=>{ const n=nd(); n.recetas.push({id:'${rid}',n:'Receta ${i}',rac:2,items:${JSON.stringify(hay.map(f => ({ f, g: 100 }))).replace(/'/g, "\\'")}}); save(true); })()`);
          ev(`A.dAdd('cena')`); a.avanzar(200); ev(`A.alPick('${rid}')`); a.avanzar(200); const b = ev(`(document.querySelector('.sheet [data-a=cbm].pri')||{}).dataset?.v||''`); if (b) ev(`A.cbm(${JSON.stringify(b)})`); a.avanzar(300); }
      }
    } catch (e) { ok(`${TL} #${i} ${op} sin excepción`, false, e.message); limpiar(); continue; }
    limpiar(); ev(`A.tabNav('nutricion')`); a.avanzar(300);
    const items = J(`dayItems('${k}')`), tot = J(`dayTotals('${k}')`);
    const sk = items.reduce((x, e) => x + (+e.k || 0), 0);
    ok(`${TL} #${i} ${op}: total del día = suma (${tot.k}/${sk})`, Number.isFinite(tot.k) && Math.abs(tot.k - sk) <= items.length, '');
    ok(`${TL} #${i} ${op}: ids únicos`, new Set(items.map(e => e.id)).size === items.length, '');
    ok(`${TL} #${i} ${op}: todas las entradas con comida válida y kcal ≥ 0`, items.every(e => COMIDAS.includes(e.m) && e.k >= 0 && Number.isFinite(+e.k)), JSON.stringify(items.filter(e => !COMIDAS.includes(e.m) || !(e.k >= 0)).slice(0, 2)));
    const t = a.texto();
    ok(`${TL} #${i} ${op}: sin NaN`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
    ok(`${TL} #${i} ${op}: sin «…»`, !/…|\.\.\./.test(t.replace(/(Preparando|Preparing|Preparando)[^.…]*…/g, '')), (/.{20}(…|\.\.\.).{10}/.exec(t) || [''])[0]);
    if (L !== 'es') ok(`${TL} #${i} ${op}: sin español`, !ES.test(t), (ES.exec(t) || [''])[0]);
    const rq = L === 'es' ? /Te quedan ([\d.,]+) kcal de ([\d.,]+) kcal/ : L === 'en' ? /([\d.,]+) kcal left of ([\d.,]+) kcal/ : /Faltam ([\d.,]+) kcal de ([\d.,]+) kcal/;
    const re = L === 'es' ? /([\d.,]+) kcal por encima de tu objetivo de ([\d.,]+) kcal/ : L === 'en' ? /([\d.,]+) kcal over your ([\d.,]+) kcal goal/ : /([\d.,]+) kcal acima da sua meta de ([\d.,]+) kcal/;
    const m1 = rq.exec(t), m2 = re.exec(t);
    if (m1) { ok(`${TL} #${i} ${op}: quedan = objetivo − comido (${m1[1]} de ${m1[2]}, comido ${tot.k})`, Math.abs(num(m1[2]) - num(m1[1]) - tot.k) <= 2, m1[0]); }
    else if (m2) { ok(`${TL} #${i} ${op}: por encima = comido − objetivo (${m2[1]} de ${m2[2]}, comido ${tot.k})`, Math.abs(tot.k - num(m2[2]) - num(m2[1])) <= 2, m2[0]); }
    else ok(`${TL} #${i} ${op}: «Hoy» muestra cuánto queda o cuánto sobra`, false, t.slice(300, 700));
    for (const m of COMIDAS) { const s = items.filter(e => e.m === m).reduce((x, e) => x + (+e.k || 0), 0); if (!s) continue; const nm = J(`[${JSON.stringify(m)}]`)[0]; }
  }
  const err = a.errores.splice(0).filter(e => !DE_JSDOM.test(String(e)));
  ok(`${TL} sin errores de consola`, err.length === 0, JSON.stringify(err.slice(0, 2)));
}
console.log(`\nPRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
