// Auditoría 2 (dic 2026) · Datos de versiones viejas: abre versiones publicadas de verdad (sacadas de las etiquetas de git),
// las usa como una persona (rutinas, entrenos, agua, peso, ayuno), y después abre la versión actual con esos mismos datos,
// como cuando el teléfono se actualiza. Comprueba que no se pierde nada, que no hay errores y que ninguna pantalla muestra basura.
//   node tests/auditoria/versiones-viejas.mjs [etiquetas…]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const RAIZ = new URL('../../', import.meta.url).pathname;
const FASE = process.env.FASE;

if (!FASE) {
  let tags = process.argv.slice(2);
  if (!tags.length) { // una de cada etapa: la primera de cada versión «mayor.menor» desde la 0.9, más la última publicada
    const todas = execFileSync('git', ['tag', '--sort=creatordate'], { cwd: RAIZ, encoding: 'utf8' }).split('\n').filter(t => /^v\d+\.\d+\.\d+$/.test(t));
    const vistas = new Set(); for (const t of todas) { const mm = t.split('.').slice(0, 2).join('.'); if (!vistas.has(mm) && !/^v0\.[0-8]\./.test(t)) { vistas.add(mm); tags.push(t); } }
    if (todas.length && !tags.includes(todas[todas.length - 1])) tags.push(todas[todas.length - 1]);
  }
  if (!tags.length) { console.log('sin etiquetas de versiones (¿git fetch --tags?)'); process.exit(1); }
  let mal = 0;
  for (const t of tags) {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'pf-vieja-')), www = path.join(d, 'www'); fs.mkdirSync(www);
    let ok = true; for (const f of ['index.html', 'premium.js']) { try { fs.writeFileSync(path.join(www, f), execFileSync('git', ['show', `${t}:www/${f}`], { cwd: RAIZ, maxBuffer: 1e9 })); } catch (e) { if (f === 'index.html') ok = false; else fs.writeFileSync(path.join(www, f), ''); } }
    if (!ok) { console.log(`${t}: no se pudo sacar de git`); continue; }
    const alm = path.join(d, 'datos.json'); fs.writeFileSync(alm, '{}');
    const correr = (fase, extra) => { try { return JSON.parse(execFileSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, ...extra, FASE: fase, ALM: alm }, encoding: 'utf8', maxBuffer: 1e8, timeout: 300000 }).trim().split('\n').pop()); } catch (e) { return { problemas: [`fase ${fase} no terminó: ${String(e.stderr || e.message).split('\n').filter(Boolean).slice(-3).join(' | ').slice(0, 300)}`] }; } };
    const v = correr('vieja', { PF_WWW: www }), n = correr('nueva', { PF_WWW: '' });
    const p = [...(v.problemas || []).map(x => 'en la vieja: ' + x), ...(n.problemas || [])];
    if (v.cuenta && n.cuenta) for (const k of Object.keys(v.cuenta)) if ((n.cuenta[k] || 0) < v.cuenta[k]) p.push(`se perdieron datos: ${k} ${v.cuenta[k]} → ${n.cuenta[k] || 0}`);
    console.log(`${t} → actual: ${p.length ? 'MAL' : 'bien'} · ${JSON.stringify(v.cuenta || {})}`); p.forEach(x => console.log('   ✗ ' + x)); mal += p.length;
    fs.rmSync(d, { recursive: true, force: true });
  }
  console.log(mal ? `${mal} fallos` : '✓ Todo correcto'); process.exit(mal ? 1 : 0);
}

const { abrirApp, RAROS } = await import('../sim/app.mjs');
const storage = JSON.parse(fs.readFileSync(process.env.ALM, 'utf8'));
const T = FASE === 'vieja' ? Date.UTC(2026, 5, 1, 12) : Date.UTC(2026, 5, 20, 12);
const a = await abrirApp({ t0: T, storage, seed: 9 });
const problemas = [], mal = m => problemas.push(m);
const prueba = (d, js) => { try { a.ev(js); } catch (e) { if (FASE === 'nueva') mal(`${d}: ${String(e.message).slice(0, 160)}`); } a.avanzar(300); };
const cuenta = () => JSON.parse(a.ev(`JSON.stringify({ rutinas:(S.routines||[]).length, entrenos:(S.sessions||[]).length, medidas:(S.measures||[]).filter(m=>m.peso).length,
  agua:Object.values((S.nutri&&S.nutri.water)||{}).filter(v=>v>0).length, ayunos:((S.nutri&&S.nutri.fast&&S.nutri.fast.history)||[]).length })`));
if (FASE === 'vieja') {
  // usar la versión vieja con sus propias acciones, sin escribir los datos a mano (así quedan con el formato de esa versión)
  prueba('perfil', `S.settings.onboarded=true; S.settings.cloudAsked=true; S.profile=Object.assign(S.profile||{},{name:'Vieja',age:40,height:170,weight:75,sex:'h',fitness:'activo',injuries:[]}); window.isPremium=()=>true; save&&save(true); render();`);
  for (const t of ['gym|0', 'casa|0']) { prueba('plantilla', `LAYERS.length=0; renderLayers();`); try { a.tocar('openTpl', t); a.tocar('tplAdd'); } catch (e) {} }
  for (let d = 0; d < 6; d++) {
    a.w.__T = T + d * 86400e3 + 3600e3;
    prueba('agua', `A.water&&A.water(250)`);
    prueba('entreno', `LAYERS.length=0; renderLayers(); MODALS.length=0; renderModals(); A.startWorkout&&A.startWorkout(S.routines[0].id)`);
    prueba('empezar', `(document.querySelector('#modals .btn.pri[data-a="cbm"]')||{click(){}}).click()`);
    prueba('series', `S.active&&S.active.items.forEach(it=>it.sets.forEach(s=>{ s.done=true; if(s.kg==null) s.kg=s.sk??20; if(s.reps==null) s.reps=s.sr??10; }))`);
    a.w.__T += 45 * 60e3;
    prueba('terminar', `A.wkFinish&&A.wkFinish()`); prueba('guardar', `(document.querySelector('[data-a="finDo"][data-v="keep"]')||document.querySelector('#modals .btn.pri[data-a="cbm"]')||{click(){}}).click()`);
    prueba('limpiar', `if (S.active) S.active=null; MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers();`);
    if (d % 2 === 0) prueba('peso', `S.measures.push({id:'mv'+${d},date:Date.now(),peso:${75 - d * 0.3}}); save&&save(true);`);
  }
  prueba('ayuno', `const f=(S.nutri||{}).fast; if (f){ f.screened=true; f.plan=f.plan||'16:8'; (f.history=f.history||[]).push({start:Date.now()-20*3600e3,end:Date.now()-4*3600e3}); save&&save(true); }`);
  console.log(JSON.stringify({ problemas, cuenta: cuenta() }));
} else {
  // la versión actual con los datos de la vieja: todas las pantallas, sin errores ni textos rotos
  for (const t of ['hoy', 'rutinas', 'explorar', 'nutricion', 'ayuno', 'mipandaria', 'historial', 'ajustes']) {
    try { a.ev(`MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); A.tab('${t}')`); } catch (e) { mal(`${t}: ${e.message}`); }
    a.avanzar(300); const tx = a.texto(), m = tx.match(RAROS); if (m) mal(`${t}: texto roto «${tx.slice(Math.max(0, m.index - 40), m.index + 20).replace(/\s+/g, ' ')}»`);
  }
  // y se puede seguir usando: un entreno nuevo se guarda
  const n0 = a.ev('S.sessions.length'); prueba('entreno nuevo', `A.startWorkout(S.routines.find(r=>!r.archived).id)`); prueba('empezar', `(document.querySelector('#modals .btn.pri[data-a="cbm"]')||{click(){}}).click()`);
  prueba('series', `S.active&&S.active.items.forEach(it=>it.sets.forEach(s=>{ s.done=true; s.kg=s.kg??s.sk??20; s.reps=s.reps??s.sr??10; }))`); a.w.__T += 40 * 60e3;
  prueba('terminar', `A.wkFinish()`); prueba('guardar', `(document.querySelector('[data-a="finDo"][data-v="keep"]')||{click(){}}).click()`); a.avanzar(800);
  if (a.ev('S.sessions.length') <= n0) mal('tras actualizar no se pudo guardar un entreno nuevo');
  a.errores.forEach(e => mal('error: ' + e.slice(0, 200)));
  console.log(JSON.stringify({ problemas, cuenta: cuenta() }));
}
fs.writeFileSync(process.env.ALM, a.ev(`JSON.stringify(Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)])))`));
process.exit(0);
