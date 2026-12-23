// 2.0 (23 dic) · promo «Primer mes a 0,99» en iPhone: pone en www/premium.js el código de oferta personalizado de Apple, que la
// compilación recibe del secreto IOS_PROMO_PRIMER_MES de GitHub. El código nunca está en el repositorio (que es público) ni se
// imprime. Sin secreto, la app sale sin promo en iPhone (no es un fallo: solo no se ofrece). Se ejecuta solo en la copia para la tienda.
import fs from 'node:fs';
const f = 'www/premium.js', c = String(process.env.IOS_PROMO_PRIMER_MES || '').trim();
let s = fs.readFileSync(f, 'utf8');
const a = "const PROMO_IOS = '';";
if (s.split(a).length - 1 !== 1) { console.error('ERROR: no se encontró en premium.js el sitio del código de la promo'); process.exit(1); }
if (!c) { console.log('Promo de 0,99 en iPhone: sin código (falta el secreto IOS_PROMO_PRIMER_MES); la app sale sin la promo'); process.exit(0); }
if (!/^[A-Z0-9]{4,64}$/.test(c)) { console.error('ERROR: el secreto IOS_PROMO_PRIMER_MES no parece un código de oferta (solo mayúsculas y números, de 4 a 64)'); process.exit(1); }
fs.writeFileSync(f, s.replace(a, 'const PROMO_IOS = ' + JSON.stringify(c) + ';'));
console.log('Promo de 0,99 en iPhone: código puesto desde el secreto');
