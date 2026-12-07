// Auditoría 2 (dic 2026) · Textos nuevos o cambiados desde la última revisión que terminó bien (BASE = su commit):
// las líneas añadidas con textos para la pantalla (tx(…), T(…) del reloj, tablas EN/PT), para revisar solo esas traducciones.
//   BASE=<commit> node tests/auditoria/textos-nuevos.mjs
import { execFileSync } from 'node:child_process';
const RAIZ = new URL('../../', import.meta.url).pathname, BASE = process.env.BASE;
if (!BASE) { console.log('sin revisión anterior (BASE): nada que comparar'); process.exit(0); }
let d = ''; try { d = execFileSync('git', ['diff', '-U0', BASE, 'HEAD', '--', 'www/index.html', 'www/native.js', 'www/premium.js', 'www/watch.js', 'watch'], { cwd: RAIZ, encoding: 'utf8', maxBuffer: 1e9 }); }
catch (e) { console.log('no se pudo comparar con ' + BASE + ': ' + String(e.message).slice(0, 200)); process.exit(0); }
const lin = d.split('\n').filter(l => /^\+[^+]/.test(l) && /\btx\(|\bT\(|\btrS\(|\|[^|]{3,}$|\["[^"]{3,}", ?"/.test(l));
const trozos = []; for (const l of lin) { const m = l.match(/tx\(\s*(['`"])(.{3,160}?)\1\s*,\s*(['`"])(.{3,160}?)\3(?:\s*,\s*\{\s*pt\s*:\s*(['`"])(.{3,160}?)\5)?/g); if (m) m.forEach(x => trozos.push(x.replace(/\s+/g, ' ').slice(0, 330))); else trozos.push(l.slice(1).trim().slice(0, 240)); }
const u = [...new Set(trozos)];
u.slice(0, 120).forEach(x => console.log(' · ' + x));
console.log(`${u.length} textos nuevos o cambiados desde ${BASE.slice(0, 7)}`);
