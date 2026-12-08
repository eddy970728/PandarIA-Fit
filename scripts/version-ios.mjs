// 1.4 · Prepara www/ para la versión de iPhone y iPad (se ejecuta DESPUÉS de version-play.mjs, que ya quitó
// el aviso de versiones y la descarga del APK de GitHub, que en iPhone no sirven).
// - Health Connect pasa a ser Apple Health (el mismo plugin usa HealthKit en iPhone);
// - Samsung Health pasa a ser el iPhone o el Apple Watch;
// - «Documentos» pasa a ser la app Archivos;
// - en Premium, Google Play pasa a ser App Store.
// Los cambios se aplican igual al texto en español y a su clave del diccionario inglés, así la traducción sigue funcionando.
// Si algo no está como se espera, termina con error y no se crea la app de iPhone.
import { readFileSync, writeFileSync } from 'node:fs';
const fallo = m => { console.error('ERROR (versión de iPhone): ' + m); process.exit(1); };
const leer = p => readFileSync(p, 'utf8');
const cambiar = (h, a, b, nombre) => { if (!h.includes(a)) fallo('no se encontró ' + nombre); return h.split(a).join(b); };

let idx = leer('www/index.html'), nat = leer('www/native.js'), pre = leer('www/premium.js');
if (idx.includes('/*@GITHUB-INICIO*/') || idx.includes('api.github.com')) fallo('primero hay que ejecutar version-play.mjs');

// Textos concretos (antes del cambio general de nombre)
// 1.13: el aviso va traducido (inglés y portugués) también en iPhone
nat = cambiar(nat, "confirmBox({title:tx('Falta Health Connect', 'Health Connect missing', {pt: 'Falta o Health Connect'}), text:tx('Instala <b>Health Connect</b> de Google desde Play Store (en Android 14 o superior ya viene incluido) y vuelve a intentarlo.', 'Install Google’s <b>Health Connect</b> from the Play Store (it comes built in on Android 14 or later) and try again.', {pt: 'Instale o <b>Health Connect</b> do Google pela Play Store (no Android 14 ou superior ele já vem incluído) e tente de novo.'})",
  "confirmBox({title:tx('Apple Health no está disponible', 'Apple Health is not available', {pt: 'O Apple Health não está disponível'}), text:tx('Este dispositivo no tiene la app Salud de Apple (algunos iPad no la tienen).', 'This device does not have Apple’s Health app (some iPads do not).', {pt: 'Este dispositivo não tem o app Saúde da Apple (alguns iPads não têm).'})", 'aviso de Health Connect');
nat = cambiar(nat, 'A.hcSettings = () => { try{ HC.openHealthConnectSettings(); }catch(e){} };',
  // auditoría 1.13: el aviso va en los 3 idiomas y con un solo botón
  "A.hcSettings = () => confirmBox({title:tx('Permisos de Apple Health', 'Apple Health permissions', {pt: 'Permissões do Apple Health'}), text:tx('Abre la app <b>Salud</b> › tu foto (arriba a la derecha) › <b>Apps</b> › <b>PandarIA Fit</b> y elige qué datos compartes.', 'Open the <b>Health</b> app › your photo (top right) › <b>Apps</b> › <b>PandarIA Fit</b> and choose which data you share.', {pt: 'Abra o app <b>Saúde</b> › sua foto (no canto superior direito) › <b>Apps</b> › <b>PandarIA Fit</b> e escolha quais dados compartilha.'}), okText:tx('Entendido', 'Got it', {pt: 'Entendi'}), sinNo:true, ok:() => {}});", 'permisos de Health Connect');
for (const [a, b] of [
  ['de Samsung Health u otras apps', 'del iPhone, del Apple Watch u otras apps'],
  ['Samsung Health or other apps', 'your iPhone, Apple Watch or other apps'],
  ['Pasos, peso y pulso de Samsung Health', 'Pasos, peso y pulso del iPhone o del Apple Watch'],
  ['Steps, weight and heart rate from Samsung Health', 'Steps, weight and heart rate from your iPhone or Apple Watch'],
  // 1.9.5: portugués (PT_DATA)
  ['do Samsung Health ou de outros apps', 'do iPhone, do Apple Watch ou de outros apps'],
  ['Passos, peso e frequência cardíaca do Samsung Health', 'Passos, peso e frequência cardíaca do iPhone ou do Apple Watch'],
  // 1.13.1: entrenos de Health Connect (solo Android; en iPhone estos textos no se ven, pero no puede quedar el nombre)
  ["'com.sec.android.app.shealth':'Samsung Health', ", ''],
  ['o Samsung Health, o Strava', 'o Strava'],
  ['do Samsung Health, do Strava', 'do Strava'],
  ['Samsung Health, ', '']
]){ const n = (idx.includes(a) ? 1 : 0) + (nat.includes(a) ? 1 : 0); if (!n) fallo('no se encontró «' + a + '»'); idx = idx.split(a).join(b); nat = nat.split(a).join(b); }
// 1.10: en iPhone, Google solo guarda la copia en Drive (no es una cuenta de la app): así no se confunde con un inicio de sesión
// y no hace falta «Iniciar sesión con Apple» (norma 4.8 de la App Store).
idx = cambiar(idx, "tx('Continuar con Google','Continue with Google')", "tx('Copia en Google Drive','Backup to Google Drive',{pt:'Backup no Google Drive'})", 'botón de Google');
// 1.10: en la bienvenida (index.html) la suscripción se cancela en los ajustes del iPhone, no en Google Play
for (const [x, y] of [['Cancela cuando quieras en Google Play', 'Cancela cuando quieras en Ajustes › tu Apple ID › Suscripciones'],
  ['Cancel anytime in Google Play', 'Cancel anytime in Settings › your Apple ID › Subscriptions'],
  ['Cancele quando quiser no Google Play', 'Cancele quando quiser em Ajustes › seu Apple ID › Assinaturas']]) idx = cambiar(idx, x, y, '«' + x + '»');
// 1.10: en iPhone sin etiquetas de «beta» ni «experimental» (la App Store rechaza apps que se presentan como beta, norma 2.2)
idx = cambiar(idx, "{id:'pre',n:['Pretemporada','Preseason','Pré-temporada'],a:'2026-11-27',b:'2026-11-30',beta:true}", "{id:'pre',n:['Pretemporada','Preseason','Pré-temporada'],a:'2026-11-27',b:'2026-11-30',beta:false}", 'pretemporada beta');
idx = cambiar(idx, "{id:'t0',n:['Temporada 0','Season 0','Temporada 0'],a:'2026-12-01',b:'2027-01-31',beta:true}", "{id:'t0',n:['Temporada 0','Season 0','Temporada 0'],a:'2026-12-01',b:'2027-01-31',beta:false}", 'Temporada 0 beta');
idx = cambiar(idx, "tx('Función en desarrollo (experimental)','Feature in development (experimental)')", "tx('Responde con tus datos','Answers with your data',{pt:'Responde com seus dados'})", 'etiqueta experimental de la consulta');
idx = cambiar(idx, "tx('Experimental · con tus datos','Experimental · with your data')", "tx('Con tus datos','With your data',{pt:'Com seus dados'})", 'etiqueta experimental de la guía');
idx = cambiar(idx, "tx('Guía de PandarIA (experimental)','PandarIA guide (experimental)')", "tx('Guía de PandarIA','PandarIA guide')", 'nombre accesible de la guía');
idx = cambiar(idx, "tx('Opinar sobre la beta','Give feedback on the beta',{pt:'Opinar sobre a beta'})", "tx('Enviar tu opinión','Send feedback',{pt:'Enviar sua opinião'})", 'opinar sobre la beta');
for (const [x, y] of [['Temporada 0 (beta) del 1 de diciembre', 'Temporada 0 del 1 de diciembre'], ['Season 0 (beta) from 1 December', 'Season 0 from 1 December'], ['Temporada 0 (beta) de 1º de dezembro', 'Temporada 0 de 1º de dezembro']]) idx = cambiar(idx, x, y, '«' + x + '»');
nat = cambiar(nat, 'Se guarda en Documentos › PandarIA Fit.', 'Se guarda en Archivos › En mi iPhone › PandarIA Fit.', 'texto de Documentos');

// Nombre general
idx = cambiar(idx, 'Health Connect', 'Apple Health', 'Health Connect (index.html)');
nat = cambiar(nat, 'Health Connect', 'Apple Health', 'Health Connect (native.js)');
// auditoría 1.13: en portugués «a App Store» es femenino (na, da, pela); premium.js lleva sus textos en portugués ({pt:…})
for (const [x, y] of [['no Google Play', 'na App Store'], ['do Google Play', 'da App Store'], ['pelo Google Play', 'pela App Store']]) pre = cambiar(pre, x, y, '«' + x + '» (premium.js)');
pre = cambiar(pre, 'Google Play', 'App Store', 'Google Play (premium.js)');

for (const [n, h] of [['index.html', idx], ['native.js', nat]]) for (const x of ['Health Connect', 'Samsung Health', 'Play Store'])
  if (h.includes(x)) fallo(`queda «${x}» en ${n}`);
writeFileSync('www/index.html', idx); writeFileSync('www/native.js', nat); writeFileSync('www/premium.js', pre);
console.log('Versión de iPhone lista: Apple Health, Archivos y App Store');
