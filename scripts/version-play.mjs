// Prepara www/index.html para la versión de Google Play (el .aab):
// - apaga el aviso de versiones (AVISOS_DEV=false);
// - borra entero el código que busca versiones en GitHub y descarga el APK (Google Play no permite actualizar por fuera);
// - borra el texto de «instalar apps desconocidas»;
// - quita GitHub de la política de seguridad (CSP).
// Si algo no está como se espera, termina con error y no se crea el .aab.
import { readFileSync, writeFileSync } from 'node:fs';
const p = process.argv[2] || 'www/index.html';
let h = readFileSync(p, 'utf8');
const fallo = m => { console.error('ERROR (versión de Play): ' + m); process.exit(1); };
if (!h.includes('const AVISOS_DEV=true;')) fallo('no se encontró AVISOS_DEV');
h = h.replace('const AVISOS_DEV=true;', 'const AVISOS_DEV=false;');
const A = '/*@GITHUB-INICIO*/', B = '/*@GITHUB-FIN*/';
const a = h.indexOf(A), b = h.indexOf(B);
if (a < 0 || b < a || h.indexOf(A, a + 1) >= 0 || h.indexOf(B, b + 1) >= 0) fallo('marcas del bloque de GitHub');
h = h.slice(0, a) + "const updOn=()=>false; function updPending(){ return null; } function updCard(){ return ''; } function updCardNew(){ return ''; } function updInit(){}" + h.slice(b + B.length);
h = h.split('\n').filter(l => !l.startsWith('Se descarga el archivo PandarIA-Fit.apk')).join('\n');
// 1.9.5: y su traducción al portugués (PT_DATA, pares ["español","portugués"])
h = h.replace(/\["Se descarga el archivo PandarIA-Fit\.apk(?:[^"\\]|\\.)*","(?:[^"\\]|\\.)*"\],?/g, '');
// 1.10.1: desde esta versión los textos en portugués van como cadena JSON (PT_TXT): se decodifica, se quita el par y se vuelve a codificar
{ const m = h.match(/\nconst PT_TXT=("(?:[^"\\]|\\.)*");\n/);
  if (m) { const pares = JSON.parse(JSON.parse(m[1])).filter(([es]) => !es.startsWith('Se descarga el archivo PandarIA-Fit.apk'));
    const nuevo = '\nconst PT_TXT=' + JSON.stringify(JSON.stringify(pares).replace(/<\//g, '<\\/')) + ';\n';
    h = h.slice(0, m.index) + nuevo + h.slice(m.index + m[0].length); } }
// La política de seguridad (CSP) de la versión de Play no permite conectar con GitHub.
if (!h.includes("connect-src 'self' https://www.googleapis.com https://api.github.com;")) fallo('política de seguridad (CSP)');
h = h.replace("connect-src 'self' https://www.googleapis.com https://api.github.com;", "connect-src 'self' https://www.googleapis.com;");
h = h.replace('y, en la versión de GitHub, con GitHub (avisos de versión)', 'y con nada más');
for (const x of ['api.github.com', 'browser_download_url', 'PandarIA-Fit.apk', 'apps desconocidas', 'updDownload'])
  if (h.includes(x)) fallo('queda «' + x + '»');
writeFileSync(p, h);
console.log('Versión de Play lista: sin aviso ni descarga de GitHub');
