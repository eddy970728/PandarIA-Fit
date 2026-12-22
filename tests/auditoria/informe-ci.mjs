// Auditoría en GitHub (auditoria.yml) · junta los resultados de todas las máquinas en un solo informe en Markdown.
// Uso: node tests/auditoria/informe-ci.mjs <carpeta con los artefactos> <informe.md>
import fs from 'node:fs'; import path from 'node:path';
import { revisar } from './traduccion-calidad.mjs';
const RAIZ = process.argv[2] || 'res', SAL = process.argv[3] || 'informe.md';
const todos = []; (function walk(d){ for (const f of fs.readdirSync(d)){ const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else todos.push(p); } })(RAIZ);
const lee = p => { try{ return fs.readFileSync(p, 'utf8'); }catch(e){ return ''; } };
const out = []; const P = s => out.push(s);
P(`# Informe de la auditoría · ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`);
P(`Commit ${process.env.GITHUB_SHA ? process.env.GITHUB_SHA.slice(0, 7) : '—'} · rama ${process.env.GITHUB_REF_NAME || '—'} · semilla ${process.env.SEMILLA || '0'} · inicio ${process.env.INICIO || '—'}\n`);
const alertas = [];
const ACEPT = lee(new URL('./aceptados.txt', import.meta.url).pathname).split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')).map(l => { try{ return new RegExp(l, 'i'); }catch(e){ return null; } }).filter(Boolean);
const aceptado = x => ACEPT.some(r => r.test(String(x)));

// 1. Simulación
{ const res = todos.filter(f => /res-u\d+(-2a)?\.jsonl$/.test(f)); let n = 0, secs = 0; const tot = {}, ej = {}, lento = {};
  for (const f of res) for (const l of lee(f).split('\n').filter(Boolean)){ let d; try{ d = JSON.parse(l); }catch(e){ continue; } n++; secs += d.s || 0;
    for (const k of ['errores', 'raros', 'ciencia', 'identidad', 'datos', 'numeros', 'reglas']){ const L = d[k] || []; tot[k] = (tot[k] || 0) + L.length; (ej[k] = ej[k] || []); L.forEach(x => { if (ej[k].length < 15) ej[k].push(`${String(d.p || '').slice(0, 30)} · ${String(x).slice(0, 220)}`); }); }
    for (const [s, v] of Object.entries(d.lento || {})) lento[s] = Math.max(lento[s] || 0, (v && v.max) || 0); }
  const estado = todos.filter(f => /estado\.txt$/.test(f)).map(lee).join('').trim().split('\n').filter(Boolean);
  const fallidas = estado.filter(l => !/rc=0\b/.test(l));
  P(`## 1. Simulación (${n} personas · ${Math.round(secs / 60)} min simulados en total)`);
  P(`Totales: ${Object.entries(tot).map(([k, v]) => `${k} ${v}`).join(' · ') || '—'}`);
  if (fallidas.length){ P(`\nPersonas que no terminaron: ${fallidas.join(' · ')}`); alertas.push(`simulación: ${fallidas.length} personas no terminaron`); }
  P(`\nPantallas más lentas (ms): ${Object.entries(lento).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} ${v}`).join(' · ') || '—'}`);
  { const LIM = 1500, lentas = Object.entries(lento).filter(([k, v]) => v > LIM); if (lentas.length) alertas.push(`pantallas lentas (más de ${LIM} ms en el simulador, que es varias veces más lento que un teléfono): ${lentas.map(([k, v]) => k + ' ' + v).join(', ')}`); }
  { const ex = {}; for (const f of res) for (const l of lee(f).trim().split('\n')){ try{ const d = JSON.parse(l); const m = (d.p || '').match(/\+(\w+)/); if (m) ex[m[1]] = (ex[m[1]] || 0) + 1; }catch(e){} }
    if (Object.keys(ex).length) P(`\nComportamientos extra repartidos: ${Object.entries(ex).map(([k, v]) => k + ' ' + v).join(' · ')}`); }
  { let t = 0, di = 0; for (const f of res) for (const l of lee(f).trim().split('\n')){ try{ const d = JSON.parse(l); t += (d.cuenta || {}).accTocadas || 0; di += (d.cuenta || {}).accDirectas || 0; }catch(e){} }
    if (t + di) P(`\nBotones probados a propósito por las personas (repartidos, 3 personas por botón): ${t} tocando el botón en su pantalla · ${di} sin encontrar el botón (se llamó a la acción directamente)`); }
  // 2.0 (Batería 4): uso de la alimentación por las personas y hallazgos únicos (sin el día ni la persona), para revisarlos todos
  { const b = {}, perf = { alergias: 0, vegano: 0, vegetariano: 0, tca: 0, embarazo: 0, menor: 0 }; let nb = 0; const uni = {};
    for (const f of res) for (const l of lee(f).trim().split('\n')){ let d; try{ d = JSON.parse(l); }catch(e){ continue; }
      if (d.b4){ nb++; for (const [k, v] of Object.entries(d.b4)) if (typeof v === 'number') b[k] = (b[k] || 0) + v; const q = d.b4.perfil || {};
        if (q.evitar) perf.alergias++; if (q.dieta === 'vegano') perf.vegano++; if (q.dieta === 'vegetariano') perf.vegetariano++; if (q.tca) perf.tca++; if (q.embarazo) perf.embarazo++; if (q.menor) perf.menor++; }
      for (const k of ['errores', 'raros', 'ciencia', 'identidad', 'datos', 'numeros', 'reglas']) for (const x of d[k] || []){ const m = String(x).replace(/\s*\(día \d+\)/g, '').replace(/\bQ\d+\b/g, 'Q…').slice(0, 200); const u = (uni[k] = uni[k] || {}); u[m] = (u[m] || 0) + 1; } }
    if (nb){ P(`\n**Alimentación (Batería 4)** · ${nb} personas: ${Object.entries(b).map(([k, v]) => `${k} ${v}`).join(' · ')}`);
      P(`Perfiles de comida: ${Object.entries(perf).map(([k, v]) => `${k} ${v}`).join(' · ')}`); }
    const U = Object.entries(uni).filter(([, o]) => Object.keys(o).length);
    if (U.length){ P('\n**Hallazgos únicos** (cuántas personas los tuvieron)'); for (const [k, o] of U){ P(`\n_${k}_`); Object.entries(o).sort((a, c) => c[1] - a[1]).slice(0, 60).forEach(([m, n]) => P(`- ${n} × ${m}`)); } } }
  for (const [k, L] of Object.entries(ej)) if (L.length){ P(`\n**${k}** (${tot[k]})`); L.forEach(x => P(`- ${x}`)); if (['errores', 'ciencia', 'datos', 'numeros', 'reglas'].includes(k)) alertas.push(`simulación: ${tot[k]} ${k}`); }
  P(''); }

// 2. Batería y pruebas sueltas
{ const T = todos.filter(f => /\/t-[^/]+\.txt$/.test(f)).sort();
  P(`## 2. Pruebas (${T.length})`);
  P('| Prueba | Salida | Lo que avisa |'); P('| --- | --- | --- |');
  for (const f of T){ const t = lee(f), nom = path.basename(f, '.txt').slice(2), ex = (t.match(/exit (\d+)\s*$/) || [, '?'])[1];
    const malas = t.split('\n').filter(l => /^(MAL|✗)|\bMAL\b|falló|Error:|TypeError|ReferenceError|SyntaxError|errores: (?!ninguno)\S|hallazgos? [1-9]|[1-9]\d* fallo/.test(l)).slice(0, 4).map(l => l.trim().slice(0, 160).replace(/\|/g, '/'));
    const ult = t.trim().split('\n').filter(l => !/^exit \d+$/.test(l)).slice(-1)[0] || '';
    if (ex !== '0' || malas.length) alertas.push(`${nom}: ${ex !== '0' ? 'salida ' + ex : malas[0]}`);
    P(`| ${nom} | ${ex === '0' ? 'ok' : '**' + ex + '**'} | ${(malas.length ? malas.join(' · ') : ult.slice(0, 160)).replace(/\|/g, '/')} |`); }
  P(''); }

// 3. Idiomas tocando todo
{ const J = todos.filter(f => /idi-[^/]+\.json$/.test(f)).sort();
  P(`## 3. Idiomas (${J.length} recorridos)`);
  for (const f of J){ let d; try{ d = JSON.parse(lee(f)); }catch(e){ continue; }
    const sin = d.sinTraduccion || [], pan = d.enPantalla || [];
    P(`- **${path.basename(f, '.json').slice(4)}**: ${d.botones || '?'} botones en ${d.sitios || '?'} sitios · ${Array.isArray(pan) ? pan.length : pan} textos en español en pantalla · ${Array.isArray(sin) ? sin.length : sin} sin traducción`);
    (Array.isArray(pan) ? pan : []).slice(0, 8).forEach(x => P(`  - ${JSON.stringify(x).slice(0, 200)}`)); }
  // exit 1 = encontró textos (se listan arriba); otra salida = la prueba no terminó
  todos.filter(f => /idi-[^/]+\.log$/.test(f)).forEach(f => { const t = lee(f); if (!/exit [01]\s*$/.test(t)) alertas.push(`${path.basename(f)}: no terminó bien`); });
  // calidad de la traducción: plurales, glosario y palabras de otro idioma en todos los textos vistos
  { const vistos = new Set(); let n = 0; for (const f of J){ let d; try{ d = JSON.parse(lee(f)); }catch(e){ continue; } const lang = /-pt/.test(f) ? 'pt' : 'en';
      for (const o of revisar(lang, d.todos || [])){ const k = lang + o.t; if (vistos.has(k)) continue; vistos.add(k); if (!n++) P('\n**Calidad de la traducción** (plurales, glosario, palabras de otro idioma)'); if (n <= 30) P(`  - ${lang} · ${o.por}: ${o.t.slice(0, 150)}${aceptado(o.t) ? ' _(aceptado)_' : ''}`); }
    }
    const malas = [...vistos].filter(k => !aceptado(k.slice(2))).length; if (malas) alertas.push(`traducción: ${malas} textos con plurales, glosario o mezcla de idiomas`); }
  { const T = todos.find(f => /t-textos-nuevos\.txt$/.test(f)); if (T){ const L = lee(T).trim().split('\n'); P(`\n**${(L.filter(l => /textos nuevos/.test(l))[0] || 'Textos nuevos').trim()}** (para revisar su traducción)`); L.filter(l => /^\s*·/.test(l)).slice(0, 40).forEach(l => P(`  · ${l.replace(/^\s*·\s*/, '').slice(0, 220)}`)); } }
  J.forEach(f => { try{ const d = JSON.parse(lee(f)), q = (d.enPantalla || []).filter(x => !aceptado(JSON.stringify(x))); if (q.length) alertas.push(`idiomas ${path.basename(f, '.json').slice(4)}: ${q.length} textos para revisar`); }catch(e){} });
  P(''); }

// 4. Capturas
{ const L = todos.filter(f => /cap-[^/]+\.log$/.test(f)).sort(); const imgs = todos.filter(f => /\.(png|jpe?g)$/i.test(f));
  P(`## 4. Capturas (${imgs.length} imágenes en el artefacto)`);
  for (const f of L){ const t = lee(f).trim().split('\n'); const res = t.filter(l => /^\s*-\s/.test(l)).slice(0, 25), sum = t.filter(l => /hallazgos?|errores JS/.test(l) && !/^\s*-\s/.test(l)).slice(-1)[0] || t.filter(l => !/^exit/.test(l)).slice(-1)[0] || '—';
    P(`- **${path.basename(f, '.log').slice(4)}**: ${sum}`); res.forEach(x => P(`  - ${x.replace(/^\s*-\s*/, '').slice(0, 200)}${aceptado(x) ? ' _(aceptado)_' : ''}`));
    const malas = t.filter(l => /^\s*-\s/.test(l) && !aceptado(l)); if (!/exit 0\s*$/.test(lee(f)) || malas.length) alertas.push(`capturas ${path.basename(f, '.log').slice(4)}: ${malas.length} hallazgos`); }
  P(''); }

// 4b. Capturas que cambiaron frente a la revisión anterior (la página con antes y después va en el artefacto capturas-N, carpeta cmp-…)
{ const L = todos.filter(f => /cmp-[^/]+\.log$/.test(f)).sort();
  if (L.length){ P('## 4b. Capturas que cambiaron desde la revisión anterior');
    for (const f of L){ const t = lee(f).trim().split('\n').filter(l => !/^exit/.test(l)); const res = t.filter(l => /^\s*-\s/.test(l));
      P(`- **${path.basename(f, '.log').slice(4)}**: ${t.slice(-1)[0] || '—'}`); res.slice(0, 20).forEach(x => P(`  - ${x.replace(/^\s*-\s*/, '')}`)); }
    P('Para verlas: Actions › esta revisión › artefacto «capturas-N» › carpeta cmp-… › index.html (antes, ahora y diferencias en rojo).'); P(''); } }

// 6. Teléfonos simulados: la APK en un emulador de Android y la app de iPhone en el simulador de Xcode
{ const L = todos.filter(f => /(emu-android|sim-iphone|emu-compilar|sim-compilar)\.log$/.test(f)).sort();
  if (L.length){ P('## 6. Emulador de Android y simulador de iPhone');
    for (const f of L){ const n = path.basename(f, '.log'), t = lee(f).trim().split('\n'), ex = ((t.join('\n').match(/^exit (\d+)\s*$/gm) || []).slice(-1)[0] || 'exit ?').replace(/^exit\s*/, '').trim(); // el último «exit N» (después puede ir la lista de complementos)
      if (/compilar/.test(n)){ if (ex !== '0'){ P(`- **${n}**: no compiló (salida ${ex}) · ${t.filter(l => /error|ERROR|FAIL/.test(l)).slice(-2).join(' / ').slice(0, 200)}`); alertas.push(`${n}: no compiló`); } continue; }
      const res = t.filter(l => /^\s*-\s/.test(l)), dat = t.filter(l => /^\s*·\s/.test(l)), sum = t.filter(l => /hallazgos/.test(l) && !/^\s*-\s/.test(l)).slice(-1)[0] || '—';
      P(`- **${n}**: ${sum}`); dat.slice(0, 10).forEach(x => P(`  · ${x.replace(/^\s*·\s*/, '').slice(0, 200)}`)); res.slice(0, 15).forEach(x => P(`  - ${x.replace(/^\s*-\s*/, '').slice(0, 200)}${aceptado(x) ? ' _(aceptado)_' : ''}`));
      const malas = res.filter(x => !aceptado(x)); if (ex !== '0' || malas.length) alertas.push(`${n}: ${malas.length} hallazgos${ex !== '0' ? ' (salida ' + ex + ')' : ''}`); }
    P('Capturas de la pantalla real: artefactos «emulador-android» y «simulador-iphone».'); P(''); } }

// 7. Mutaciones: ¿las pruebas notan un cambio pequeño en el código de salud y de números?
{ const L = todos.filter(f => /mut-\d+\.log$/.test(f)).sort(); let det = 0, viv = 0; const vivas = [];
  for (const f of L){ const t = lee(f); const m = t.match(/(\d+) detectadas · (\d+) sobreviven/); if (m){ det += +m[1]; viv += +m[2]; } t.split('\n').filter(l => /^\s*- sobrevive/.test(l)).forEach(l => vivas.push(l.replace(/^\s*-\s*sobrevive \(ninguna prueba lo nota\):\s*/, ''))); if (!/exit 0\s*$/.test(t)) alertas.push(`mutaciones ${path.basename(f)}: no terminó`); }
  if (L.length){ P('## 7. Romper la app a propósito (mutaciones)'); P(`${det} cambios detectados por las pruebas · ${viv} que ninguna prueba notó · puntuación ${det + viv ? Math.round(det / (det + viv) * 100) : 0} %`);
    if (vivas.length){ P('\nSitios sin prueba de verdad (para añadir una):'); vivas.slice(0, 20).forEach(x => P(`  · ${x.slice(0, 220)}`)); } P(''); } }

// 5. Mapa de lo que nunca se probó (cobertura de las personas simuladas)
{ const C = todos.filter(f => /cob-u\d+\.json$/.test(f)); const todas = new Set(), hechas = new Set();
  for (const f of C){ try{ const d = JSON.parse(lee(f)); d.todas.forEach(x => todas.add(x)); d.hechas.forEach(x => hechas.add(x)); }catch(e){} }
  if (todas.size){ const nunca = [...todas].filter(x => !hechas.has(x)).sort(), acc = nunca.filter(x => /^A\./.test(x));
    P(`## 5. Código que ninguna persona simulada usó`);
    P(`${hechas.size} de ${todas.size} funciones con nombre se ejecutaron (${Math.round(hechas.size / todas.size * 100)} %). Acciones de botones nunca tocadas: ${acc.length}.`);
    if (acc.length) P(`\n<details><summary>Acciones nunca tocadas</summary>\n\n${acc.map(x => '`' + x.slice(2) + '`').join(' · ')}\n</details>`);
    P(''); } }

// Lo nuevo, lo ya conocido y lo arreglado frente a la revisión anterior; tests/auditoria/aceptados.txt = avisos revisados que no son fallo
const norm = x => x.replace(/^\s*-\s*/, '').replace(/\d+([.,]\d+)?/g, '#').replace(/\s+/g, ' ').trim().slice(0, 200);
const items = out.filter(l => /^\s*-\s/.test(l) && !/^\s*- \*\*/.test(l) && !/^\s*- (cambió|nueva|ya no está|sobrevive)/.test(l)).map(norm).filter(Boolean); // los cambios de capturas no son fallos
// las reglas de aceptados.txt se comprueban con el texto original (con sus números), no con el resumido (los números pasan a «#»)
// (si un aviso aceptado y otro que no lo es quedan iguales al resumirlos, cuenta como real: no se esconde nada)
const crudos = out.filter(l => /^\s*-\s/.test(l) && !/^\s*- \*\*/.test(l) && !/^\s*- (cambió|nueva|ya no está|sobrevive)/.test(l));
const realesN = new Set(crudos.filter(l => !aceptado(l)).map(norm).filter(Boolean));
const esAceptado = x => !realesN.has(x) || aceptado(x);
const actuales = [...new Set(items)], aceptados = actuales.filter(esAceptado), reales = actuales.filter(x => !esAceptado(x));
let previos = null; try{ previos = JSON.parse(fs.readFileSync(process.env.ANTERIOR || 'anterior/hallazgos.json', 'utf8')); }catch(e){}
const cab = ['## 0. Qué cambió desde la revisión anterior'];
if (previos){ const pv = new Set(previos), cu = new Set(reales);
  const nuevos = reales.filter(x => !pv.has(x)), arreglados = previos.filter(x => !cu.has(x) && !esAceptado(x));
  cab.push(`Nuevos: **${nuevos.length}** · ya conocidos: ${reales.length - nuevos.length} · arreglados: ${arreglados.length} · aceptados (revisados, no son fallo): ${aceptados.length}`);
  if (nuevos.length){ cab.push('\n**Nuevos**'); nuevos.slice(0, 40).forEach(x => cab.push(`- ${x}`)); alertas.unshift(`${nuevos.length} hallazgos nuevos desde la revisión anterior`); }
  if (arreglados.length){ cab.push('\n**Ya no aparecen**'); arreglados.slice(0, 25).forEach(x => cab.push(`- ${x}`)); }
} else cab.push(`Primera revisión con comparación: ${reales.length} hallazgos guardados como punto de partida · ${aceptados.length} aceptados.`);
cab.push('');
out.splice(2, 0, ...cab);
fs.writeFileSync(path.join(path.dirname(path.resolve(SAL)), 'hallazgos.json'), JSON.stringify(reales));

P('## Resumen'); P(alertas.length ? alertas.map(a => `- ${a}`).join('\n') : 'Sin alertas.');
fs.writeFileSync(SAL, out.join('\n') + '\n'); console.log(`Informe: ${SAL} · ${alertas.length} alertas`);
