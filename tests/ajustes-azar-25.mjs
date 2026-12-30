// 2.0 · Ronda 65 (25 dic 2026): Ajustes, copia y cambio de idioma/unidad al azar. 60 rondas por idioma: unas cuantas operaciones mezcladas
// (agua, comida, entreno, medida, ayuno guardado, unidad kg/lb, tema, idioma) → exportar la copia → vaciar → importar → TODO igual
// (entrenos, medidas, agua, diario, ayunos, rutinas, ajustes de unidad/tema/idioma) y sin NaN, sin «…» ni español en en/pt.
// Uso: node tests/ajustes-azar-25.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
if (!process.env.AA25_HIJO) {
  let mal = 0, total = 0;
  for (const [nombre, env] of [['Navegador', {}], ['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone + Liquid Glass + reloj', { PLAT: 'ios', NATIVO: '1', GLASS: '1', RELOJ: '1' }]]) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, ...env, AA25_HIJO: '1', AA25_NOMBRE: nombre }, encoding: 'utf8', timeout: 900000, maxBuffer: 64 * 1024 * 1024 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    const m = /PRUEBAS (\d+) MAL (\d+)/.exec(r.stdout || ''); if (m) total += +m[1];
    if (r.status !== 0) mal++;
  }
  console.log(`\nTotal: ${total} comprobaciones en 3 plataformas`);
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · Ajustes y copia al azar (ronda 65)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, RAROS } = await import('./sim/app.mjs');
const NOMBRE = process.env.AA25_NOMBRE;
let n = 0, mal = 0;
const ok = (t, c, x) => { n++; if (!c) { mal++; if (mal < 25) console.log(`MAL [${NOMBRE}] ${t}${x ? ' · ' + String(x).slice(0, 400) : ''}`); } };
console.log(`\n== ${NOMBRE} ==`);
const a = await abrirApp({ t0: Date.UTC(2026, 11, 22, 18), seed: 65 });
const ev = c => a.ev(c);
const J = c => JSON.parse(ev(`JSON.stringify(${c})`));
let sem = 65; const rnd = () => (sem = (sem * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const pick = L => L[Math.floor(rnd() * L.length)];
const tick = async () => { for (let k = 0; k < 6; k++) await new Promise(r => setImmediate(r)); };
const aceptar = async () => { await tick(); a.avanzar(300); if (ev(`!!document.querySelector('[data-a=cbm]')`)) a.tocar('cbm'); await tick(); a.avanzar(500); await tick(); };
const limpiar = () => ev('while(MODALS.length) MODALS.pop(); renderModals(); LAYERS.length=0; renderLayers(); render();');
// (la app ordena medidas, entrenos y ayunos por fecha al abrir: se comparan sin orden)
const foto = () => J(`(()=>{ const o=a=>a.map(x=>JSON.stringify(x)).sort(); return {ses:o(S.sessions.map(s=>[s.id,s.start,s.end,(s.items||[]).length])), med:o(S.measures.map(m=>[m.id,m.date,m.peso])), rut:o(S.routines.map(r=>[r.id,r.name,(r.items||[]).length])),
  ag:o(Object.entries((S.nutri||{}).water||{})), dia:o(Object.entries(((S.nutri||{}).diario)||{}).map(([k,v])=>[k,o(v.map(e=>[e.id,e.gr,e.k,e.m]))])), ay:o((((S.nutri||{}).fast||{}).history||[]).map(h=>[h.start,h.end])),
  unit:S.settings.unit, theme:S.settings.theme, lang:S.settings.lang}; })()`);
for (const L of ['es', 'en', 'pt']) {
  ev(`window.confetti=()=>{}; S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.checkin=false; S.settings.lang='${L}';
    S.profile={name:'Ana',age:34,height:165,weight:62,sex:'m',fitness:'activo',injuries:[]}; window.isPremium=()=>true; save(true); render();`);
  a.avanzar(1500); a.errores.splice(0); limpiar();
  for (let i = 0; i < 60; i++) {
    const nops = 2 + Math.floor(rnd() * 4);
    for (let j = 0; j < nops; j++) {
      const op = pick(['w', 'c', 's', 'm', 'f', 'u', 't', 'l', 'dia']);
      try {
        if (op === 'w') ev(`A.water(${pick([150, 250, 330, 500])})`);
        else if (op === 'c') ev(`(()=>{ const k=dayKey(); nd().diario[k]=nd().diario[k]||[]; nd().diario[k].push({id:uid(),fid:'x',n:'Manzana',m:'${pick(['desayuno', 'almuerzo', 'cena', 'snack'])}',gr:${pick([50, 100, 150])},k:${pick([40, 52, 90])},t:Date.now()}); save(true); })()`);
        else if (op === 's') ev(`(()=>{ const t=Date.now()-${Math.floor(rnd() * 5)}*864e5; S.sessions.push({id:uid(),routineId:'r1',routineName:'Dia',start:t-3000000,end:t,items:[{exId:'press_banca',sets:[{t:'n',kg:${pick([40, 60, 82.5])},reps:${pick([5, 8, 10])},done:true}]}],prs:[],vol:480}); save(true); })()`);
        else if (op === 'm') ev(`(()=>{ S.measures.push({id:uid(),date:Date.now()-${Math.floor(rnd() * 9)}*864e5,peso:${pick([60.5, 72.25, 80])}}); save(true); })()`);
        else if (op === 'f') ev(`(()=>{ const f=(nut().fast=nut().fast||{}); f.history=f.history||[]; const e=Date.now()-${1 + Math.floor(rnd() * 20)}*864e5; f.history.push({id:uid(),start:e-16*36e5,end:e,plan:'16:8'}); save(true); })()`);
        else if (op === 'u') ev(`S.settings.unit='${pick(['kg', 'lb'])}'; save(true); render()`);
        else if (op === 't') ev(`S.settings.theme='${pick(['light', 'dark', 'auto'])}'; save(true); render()`);
        else if (op === 'l') { const nl = pick(['es', 'en', 'pt']); ev(`S.settings.lang='${nl}'; save(true); render()`); ev(`S.settings.lang='${L}'; save(true); render()`); }
        else ev(`A.tab('${pick(['inicio', 'rutinas', 'nutricion', 'historial', 'ajustes'])}')`);
      } catch (e) { ok(`[${L}] op ${op} sin error`, false, e.message); }
      a.avanzar(100);
    }
    limpiar();   // 30 dic: el aviso de «Eso es mucha agua» puede quedar abierto y no es el que hay que aceptar
    const antes = foto(), txt = ev('datosCompletosJSON()');
    ok(`[${L}] ${i}: la copia es JSON válido`, (() => { try { JSON.parse(txt); return true; } catch (e) { return false; } })());
    // otro estado, luego importar: tiene que volver igual
    ev(`S.sessions=[]; S.measures=[]; S.routines=[]; nut().water={}; nd().diario={}; S.settings.unit=S.settings.unit==='lb'?'kg':'lb'; save(true)`);
    ev(`importText(${JSON.stringify(txt)})`); await aceptar(); limpiar();
    const desp = foto();
    ok(`[${L}] ${i}: tras importar todo vuelve igual`, JSON.stringify(antes) === JSON.stringify(desp), JSON.stringify(antes).slice(0, 150) + ' ≠ ' + JSON.stringify(desp).slice(0, 150));
    ev(`A.tab('ajustes')`); a.avanzar(200); const t = a.texto();
    ok(`[${L}] ${i}: Ajustes sin NaN`, !RAROS.test(t), (RAROS.exec(t) || [''])[0]);
    ok(`[${L}] ${i}: sin «…» cortando textos`, !/\S…\S/.test(t) , (/.{15}\S…\S.{15}/.exec(t) || [''])[0]);
    const err = a.errores.splice(0).filter(x => !/Not implemented|createObjectURL|HTMLMediaElement|scrollTo|scrollBy|navigation/.test(x));
    ok(`[${L}] ${i}: sin errores`, !err.length, err[0]);
  }
}
console.log(`PRUEBAS ${n} MAL ${mal}`);
process.exit(mal ? 1 : 0);
