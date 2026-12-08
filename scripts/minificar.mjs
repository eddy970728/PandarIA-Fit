// Seguridad (dic 2026) · Comprime el código de la app SOLO en la copia que se compila para las tiendas (APK, iPhone),
// nunca en el repositorio: quien desarme la app ve un código mucho más difícil de leer y copiar.
// Solo index.html (el corazón de la app). Prudente para no romper nada: no renombra nombres globales (native.js, premium.js y watch.js los usan),
// conserva los nombres de las funciones y no reordena código con efectos. Si algo falla, deja el archivo como estaba.
//   node scripts/minificar.mjs [carpeta www]
import fs from 'node:fs'; import path from 'node:path';
import { createRequire } from 'node:module';
// TERSER_DIR: carpeta aparte donde se instaló terser (así no se toca node_modules de la app ya preparada para compilar)
const { minify } = process.env.TERSER_DIR ? createRequire(import.meta.url)(path.join(process.env.TERSER_DIR, 'node_modules', 'terser')) : await import('terser');
const WWW = process.argv[2] || 'www';
const OPC = { ecma: 2020, module: false, toplevel: false, keep_fnames: true, keep_classnames: true,
  compress: { passes: 1, unsafe: false, pure_getters: false, drop_console: false, toplevel: false, reduce_funcs: false },
  mangle: { toplevel: false, keep_fnames: true, keep_classnames: true }, format: { comments: false, ascii_only: false } };
let antes = 0, despues = 0;
const comp = async (codigo, nombre) => { try { const r = await minify(codigo, OPC); if (!r.code) throw new Error('vacío'); return r.code; } catch (e) { console.log(`  ${nombre}: se deja sin comprimir (${String(e.message).slice(0, 120)})`); return codigo; } };
// index.html: el <script> en línea (sin src)
{ const f = path.join(WWW, 'index.html'); let h = fs.readFileSync(f, 'utf8'); antes += h.length; const partes = []; let i = 0;
  const re = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g; let m;
  while ((m = re.exec(h))) { if (/type=["'](?!text\/javascript|module)/i.test(m[1])) continue; partes.push([m.index + m[0].indexOf('>') + 1, m.index + m[0].length - 9, m[2]]); }
  let out = ''; for (const [a, b, js] of partes) { out += h.slice(i, a) + (await comp(js, 'index.html')).replace(/<\/script/gi, '<\\/script'); i = b; } out += h.slice(i);
  fs.writeFileSync(f, out); despues += out.length; }
// native.js, watch.js, premium.js y glass.js se dejan tal cual: son el puente con el teléfono y el reloj, y solo se pueden probar en el aparato
for (const n of (process.env.MIN_JS || '').split(',').filter(Boolean)) { const f = path.join(WWW, n); if (!fs.existsSync(f)) continue;
  const c = fs.readFileSync(f, 'utf8'); antes += c.length; const o = await comp(c, n); fs.writeFileSync(f, o); despues += o.length; }
console.log(`código comprimido: ${Math.round(antes / 1024)} KB → ${Math.round(despues / 1024)} KB`);
