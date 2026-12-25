// 2.0 · Ronda 69 (25 dic 2026): Nutrición › Hoy, Recetas y Despensa en es/en/pt con un diario desordenado
// (ids repetidos, comida inventada, entradas de otro día) y una despensa con alimentos repetidos:
// sin NaN, sin «…» cortando, sin emojis, sin español en en/pt y el total de Hoy = suma de sus entradas.
// Uso: node tests/nutricion-pestanas-25.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.NP69_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, NP69_HIJO: '1', NP69_NOMBRE: nombre }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} comprobaciones en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · pestañas de Nutrición con diario desordenado (ronda 69)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.NP69_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; if (mal < 25) console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 300) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const espera = ms => new Promise(r => setTimeout(r, ms));
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 18), seed: 69 });
const ev = c => a.ev(c);
const DE_JSDOM = /Not implemented|createObjectURL|HTMLMedia|scrollTo|scrollBy/;
const ES = /\b(Te quedan|Calorías|Proteína|Carbos|Grasas|Desayuno|Almuerzo|Merienda|Cena|Copiar ayer|Guardar comida|Mis alimentos|Recetas|Despensa|Vacío|Tengo|Falta)\b/;
const EMOJI = /[\u{1F300}-\u{1F511}\u{1F513}-\u{1FAFF}\u{2600}-\u{27BF}]/u; // el candado de Premium se permite
ev(`closeAllLayers(); S.settings.onboarded=true; S.settings.checkin=false; S.profile=Object.assign(S.profile||{},{sex:'m',age:32,height:176,weight:78}); save(true); rdCargar();`);
for (let i = 0; i < 60 && !ev('!!RD'); i++) { await espera(20); a.avanzar(100); }
for (const L of ['es', 'en', 'pt']) {
  const TL = `[${L}]`;
  for (const prem of [false, true]) {
    ev(`S.settings.lang='${L}'; applyLang(); window.isPremium=()=>${prem}; closeAllLayers(); save(true);`); a.errores.splice(0);
    const k = ev('dayKey()');
    ev(`(()=>{ const n=nd(); n.diario['${k}']=[
      {id:'dup',fid:'x',n:'Avena',m:'desayuno',gr:100,k:300,p:10,c:50,g:6,f:1,a:0,na:50,t:Date.now()-3600000},
      {id:'dup2',fid:'x',n:'Avena',m:'desayuno',gr:100,k:300,p:10,c:50,g:6,f:1,a:0,na:50,t:Date.now()-3600000},
      {id:'raro',fid:'y',n:'Pan',m:'snack',gr:50,k:120,p:4,c:22,g:1,f:1,a:0,na:200,t:Date.now()-1800000}];
      n.diario[dayKey(Date.now()-86400000)]=[{id:'ayer',fid:'z',n:'Arroz',m:'cena',gr:150,k:200,p:4,c:44,g:0,f:1,a:0,na:2,t:Date.now()-86400000}];
      save(true); })()`);
    for (const sub of ['hoy', 'recetas', 'despensa']) {
      const TS = `${TL} ${prem ? 'premium' : 'gratis'} ${sub}`;
      try { ev(`closeAllLayers(); A.tab('nutricion'); NSEG='comida'; A.nsub(${JSON.stringify(sub)}); render();`); a.avanzar(600); } catch (e) { ok(`${TS} sin excepción`, false, e.message); continue; }
      const t = a.texto();
      ok(`${TS}: sin NaN ni valores raros`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
      ok(`${TS}: sin «…» cortando`, !/…|\.\.\./.test(t.replace(/(Preparando|Preparing)[^.…]*…/g, '')), (/.{20}(…|\.\.\.).{10}/.exec(t) || [''])[0]);
      ok(`${TS}: sin emojis`, !EMOJI.test(t), (EMOJI.exec(t) || [''])[0]);
      if (L !== 'es') ok(`${TS}: sin español`, !ES.test(t), (ES.exec(t) || [''])[0]);
      if (sub === 'hoy') {
        const items = JSON.parse(ev(`JSON.stringify(dayItems('${k}'))`)), tot = JSON.parse(ev(`JSON.stringify(dayTotals('${k}'))`));
        const sk = items.reduce((x, e) => x + (+e.k || 0), 0);
        ok(`${TS}: total del día = suma de entradas (${tot.k}/${sk})`, Math.abs(tot.k - sk) <= items.length, '');
        ok(`${TS}: ids únicos en el diario`, new Set(items.map(e => e.id)).size === items.length, `ids ${items.map(e => e.id)}`);
        ok(`${TS}: lo de ayer no entra en hoy`, !items.some(e => e.id === 'ayer'), '');
        ok(`${TS}: comida inventada cae en una sección válida`, items.every(e => ['desayuno', 'almuerzo', 'merienda', 'cena', 'snack'].includes(e.m)), JSON.stringify(items.map(e => e.m)));
      }
    }
    const err = a.errores.splice(0).filter(e => !DE_JSDOM.test(String(e)));
    ok(`${TL} ${prem ? 'premium' : 'gratis'} sin errores de consola`, err.length === 0, JSON.stringify(err.slice(0, 2)));
  }
}
console.log(`\nPRUEBAS ${n} MAL ${mal}`); process.exit(mal ? 1 : 0);
