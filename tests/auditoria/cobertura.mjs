// Auditoría 2 (dic 2026) · Mapa de lo que nunca se probó: junta la cobertura de V8 (NODE_V8_COVERAGE) de las personas simuladas
// y guarda qué funciones con nombre de la app se ejecutaron alguna vez. El informe une todas las máquinas y lista las que nunca.
//   node tests/auditoria/cobertura.mjs <carpeta de cobertura> <salida.json>
import fs from 'node:fs'; import path from 'node:path';
const [DIR, SAL] = process.argv.slice(2);
const todas = new Set(), hechas = new Set();
for (const f of fs.existsSync(DIR) ? fs.readdirSync(DIR) : []) {
  let d; try { d = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')); } catch (e) { continue; }
  for (const r of d.result || []) {
    if (!/^https:\/\/localhost\//.test(r.url)) continue; // el código de la app (index.html y sus .js), no jsdom ni las pruebas
    for (const fn of r.functions || []) {
      const n = fn.functionName; if (!n || /^(get|set) /.test(n)) continue;
      todas.add(n); if (fn.ranges && fn.ranges[0] && fn.ranges[0].count > 0) hechas.add(n);
    }
  }
}
fs.writeFileSync(SAL, JSON.stringify({ todas: [...todas], hechas: [...hechas] }));
console.log(`cobertura: ${hechas.size} de ${todas.size} funciones con nombre ejecutadas`);
