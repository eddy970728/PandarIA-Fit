// Funciones del guardián de la 1.15.x (nada de la 2.0 por error). Las usan scripts/guardian-generar.mjs y tests/guardian-2.0.mjs.
export function definidos(txt) {
  const s = new Set();
  const pon = (re) => { for (const m of txt.matchAll(re)) if (m[1].length >= 4) s.add(m[1]); };
  pon(/\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/g);
  pon(/\bA\.([A-Za-z_$][\w$]*)\s*=(?!=)/g);
  pon(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=(?!=)/g);
  pon(/\bwindow\.([A-Za-z_$][\w$]*)\s*=(?!=)/g);
  return s;
}
export function clavesDatos(txt) {
  const s = new Set();
  for (const m of txt.matchAll(/\bS\.settings\.([A-Za-z_$][\w$]*)/g)) s.add('settings.' + m[1]);
  for (const m of txt.matchAll(/\bS\.([A-Za-z_$][\w$]*)\s*=(?!=)/g)) s.add(m[1]);
  return s;
}
export function permisos(txt) {
  const s = new Set();
  for (const m of txt.matchAll(/android\.permission\.[A-Z_]+|android\.permission\.health\.[A-Z_]+|NS[A-Za-z]+UsageDescription|HK(?:Quantity|Category|Workout|Characteristic)TypeIdentifier[A-Za-z]+/g)) s.add(m[0]);
  return s;
}

