// Auditoría en GitHub (auditoria.yml) · junta los resultados de todas las máquinas en un solo informe en Markdown.
// Uso: node tests/auditoria/informe-ci.mjs <carpeta con los artefactos> <informe.md>
import fs from 'node:fs'; import path from 'node:path';
const RAIZ = process.argv[2] || 'res', SAL = process.argv[3] || 'informe.md';
const todos = []; (function walk(d){ for (const f of fs.readdirSync(d)){ const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else todos.push(p); } })(RAIZ);
const lee = p => { try{ return fs.readFileSync(p, 'utf8'); }catch(e){ return ''; } };
const out = []; const P = s => out.push(s);
P(`# Informe de la auditoría · ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`);
P(`Commit ${process.env.GITHUB_SHA ? process.env.GITHUB_SHA.slice(0, 7) : '—'} · rama ${process.env.GITHUB_REF_NAME || '—'}\n`);
const alertas = [];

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
  J.forEach(f => { try{ const d = JSON.parse(lee(f)); if ((d.enPantalla || []).length) alertas.push(`idiomas ${path.basename(f, '.json').slice(4)}: ${(d.enPantalla || []).length} textos para revisar`); }catch(e){} });
  P(''); }

// 4. Capturas
{ const L = todos.filter(f => /cap-[^/]+\.log$/.test(f)).sort(); const imgs = todos.filter(f => /\.(png|jpe?g)$/i.test(f));
  P(`## 4. Capturas (${imgs.length} imágenes en el artefacto)`);
  for (const f of L){ const t = lee(f).trim().split('\n'); const res = t.filter(l => /hallazgo|error|cortad|tapad|sale|español/i.test(l)).slice(0, 12);
    P(`- **${path.basename(f, '.log').slice(4)}**: ${t.filter(l => !/^exit/.test(l)).slice(-1)[0] || '—'}`); res.forEach(x => P(`  - ${x.slice(0, 200)}`));
    if (!/exit 0\s*$/.test(lee(f)) || /[1-9]\d* hallazgos/.test(t.join(' '))) alertas.push(`capturas ${path.basename(f, '.log').slice(4)}`); }
  P(''); }

P('## Resumen'); P(alertas.length ? alertas.map(a => `- ${a}`).join('\n') : 'Sin alertas.');
fs.writeFileSync(SAL, out.join('\n') + '\n'); console.log(`Informe: ${SAL} · ${alertas.length} alertas`);
