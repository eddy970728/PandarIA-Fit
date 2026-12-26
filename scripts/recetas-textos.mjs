// Limpia los textos de las recetas de la app (www/datos/pasos-*.json): quita las notas de trabajo que se veían en «Preparación»
// (cómo se calculó cada ficha, fechas, decisiones) y deja solo las que ayudan a cocinar. También cambia «enmantecado» por «engrasado»
// en las recetas que no declaran leche. Es repetible: pasarlo dos veces no cambia nada. Pásalo siempre después de regenerar los datos.
// Uso: node scripts/recetas-textos.mjs [--mira]
import fs from 'fs'; const DIR = new URL('../www/datos/', import.meta.url), L = ['es', 'en', 'pt'], mira = process.argv.includes('--mira');
const lee = f => JSON.parse(fs.readFileSync(new URL(f, DIR), 'utf8')), R = new Map(lee('recetas.json').r.map(r => [r[0], r])), P = Object.fromEntries(L.map(l => [l, lee(`pasos-${l}.json`)]));
export const TRABAJO = /cuent|contad|contar|ficha|el libro|del libro|folleto|la guía|la fuente|las fuentes|supuest|supus|supon|corregid|revisada el|fase \d|\bbase\b|≈|\(\d{4,}\)|se tom|raciones:|calculad|c\/n|estimad|rinde|equivale|aquí|original|: \d|sodio real|no trae|decisión de|dar? negativo|se usa pero|receta de las colonias|composición|no den negativo/i;
let notas = 0, pasos = 0, leche = 0;
for (const id in P.es) { const alerg = R.get(id).find(c => Array.isArray(c) && c.every(x => typeof x === 'string') && c.some(x => /^(leche|huevo|gluten|pescado|soja|mani|frutos_secos|mariscos|sulfitos|apio|mostaza|sesamo|moluscos|altramuz)$/.test(x))) || [];
  const deja = P.es[id].n.map(n => !TRABAJO.test(n)); if (deja.includes(false)) { for (const l of L) { P[l][id].n = P[l][id].n.filter((n, i) => deja[i]); } notas += deja.filter(x => !x).length; }
  P.es[id].p.forEach((x, i) => { // «(Se supusieron 60 g de queso…)» al final de un paso
    if (/\([^()]*(supues|supus|del libro trae|a gusto»)[^()]*\)\s*$/i.test(x[0])) { for (const l of L) P[l][id].p[i][0] = P[l][id].p[i][0].replace(/\s*\([^()]*(\([^()]*\)[^()]*)*\)\s*$/, ''); pasos++; }
    if (/ (Los gramos de la ficha son)[^.]*\.\s*$/.test(x[0])) { for (const l of L) P[l][id].p[i][0] = P[l][id].p[i][0].replace(/\s*[^.]+\.\s*$/, ''); pasos++; }
    if (!alerg.includes('leche')) { const a = L.map(l => P[l][id].p[i][0]); P.es[id].p[i][0] = a[0].replace(/enmantecad([oa]s?)/gi, 'engrasad$1'); if (P.es[id].p[i][0] !== a[0]) { leche++;
      P.en[id].p[i][0] = a[1].replace(/\bbuttered(?= (and floured )?(\w+ )?(mold|mould|pan|dish|tin|tray|sheet|baking|loaf|cake|ring|tins|molds|pans))/gi, 'greased').replace(/\bbutter (?=(and flour )?(a|the) (\w+ )?(mold|pan|dish|tin))/gi, 'grease ');
      P.pt[id].p[i][0] = a[2].replace(/untad([oa]s?) com manteiga/gi, 'untad$1').replace(/amanteigad([oa]s?)/gi, 'untad$1'); if (mira) console.log(id, i, '|', P.es[id].p[i][0], '|', P.en[id].p[i][0], '|', P.pt[id].p[i][0]); } } }); }
// recetas con pescado, marisco o huevo crudo que no lo declaraban (en el embarazo se ofrecían): [receta, ingrediente, motivo]
const CRUDO = [['CU89', '15034', 'pescado_curado'], ['MX15', 'PD00321', 'pescado_curado'], ['VE129', 'PD00063', 'pescado_curado'], ['MX53', /camar/i, 'marisco_crudo'], ['AR181', /yema/i, 'huevo_crudo'], ['LB619', /clara/i, 'huevo_crudo']];
const RJ = lee('recetas.json'), IJ = lee('ingredientes.json'), IL = Array.isArray(IJ) ? IJ : IJ.i || Object.values(IJ).at(-1), nom = new Map(IL.map(x => [x[0], x[1][0]])); let crudo = 0;
for (const [id, ref, mot] of CRUDO) { const r = RJ.r.find(x => x[0] === id), k = r[13].map(x => x[0]).find(x => typeof ref === 'string' ? x === ref : ref.test(nom.get(x))); if (!k) { console.log('SIN INGREDIENTE', id, ref, r[13].map(x => nom.get(x[0])).join(', ')); continue; }
  if (!r[14].some(e => e[0] === k && e[1] === mot)) { r[14].push([k, mot, 'evitar']); crudo++; } }
if (!mira && crudo) fs.writeFileSync(new URL('recetas.json', DIR), JSON.stringify(RJ));
console.log(`${crudo} recetas crudas marcadas · ${notas} notas de trabajo fuera · ${pasos} pasos limpios · ${leche} «enmantecado» → «engrasado»`);
if (mira) for (const id in P.es) P.es[id].n.forEach((n, i) => console.log(id, '|', n, '|', P.en[id].n[i], '|', P.pt[id].n[i]));
else for (const l of L) fs.writeFileSync(new URL(`pasos-${l}.json`, DIR), JSON.stringify(P[l]));
