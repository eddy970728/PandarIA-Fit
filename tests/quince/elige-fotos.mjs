// Copia los textos de todas las personas y las fotos que hacen falta: todas las de la persona 1, los días 1 y 15 de unas cuantas, y la de cada fallo de las demás.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const [R, S] = process.argv.slice(2), MIRA = [7, 8, 13, 9, 15]; let n = 0;
const anda = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (!e.isDirectory()) continue; if (fs.existsSync(path.join(p, 'persona.json'))) persona(p); else if (!/^dia-/.test(e.name)) anda(p); } };
function persona(d) { const P = JSON.parse(fs.readFileSync(path.join(d, 'persona.json'), 'utf8')), D = path.join(S, P.id); fs.mkdirSync(D, { recursive: true }); const quiero = new Set();
  for (const f of fs.readdirSync(d)) if (/\.jsonl?$/.test(f)) { const t = fs.readFileSync(path.join(d, f), 'utf8'); fs.writeFileSync(path.join(D, f), t); for (const m of t.matchAll(/"foto": ?"([^"]+)"/g)) quiero.add(m[1]); }
  for (const f of fs.readdirSync(d)) { const m = f.match(/^dia-(\d+)$/); if (!m) continue; for (const x of fs.readdirSync(path.join(d, f))) { const b = x.replace(/\.\w+$/, ''); if (!(P.n === 1 || quiero.has(b) || MIRA.includes(P.n) && [1, 15].includes(+m[1]))) continue; fs.mkdirSync(path.join(D, f), { recursive: true }); const s = path.join(D, f, b + '.webp'); try { /\.webp$/.test(x) ? fs.copyFileSync(path.join(d, f, x), s) : execFileSync('cwebp', ['-quiet', '-q', '50', '-resize', '400', '0', path.join(d, f, x), '-o', s]); n++; } catch (e) {} } } }
anda(R); console.log(n, 'fotos');
