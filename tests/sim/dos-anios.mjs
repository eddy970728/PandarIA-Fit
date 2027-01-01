// 1.9.5.4 · 120 personas durante 2 años (marzo 2026 → marzo 2028, con el 29 de febrero de 2028).
// Cada una vive su vida con la app: check-in, agua, comidas, entrenos reales en pantalla, cardio, ayuno, peso, cintura,
// ciclo, retos, recetas y alimentos propios, copias de seguridad, cambios de idioma, de modo, de objetivo, de equipo,
// lesiones que aparecen y se curan, Premium que empieza o caduca, embarazo que termina, unidades de EE. UU.
// La app se cierra y se vuelve a abrir cada 45 días (como en un teléfono), y cada 2 semanas recorre todas las pantallas.
// Comprueba errores, textos rotos, culpa, coherencia científica, datos que se pierden y el tiempo de las pantallas con 2 años de datos.
//   node tests/sim/dos-anios.mjs [días=730] [desde-hasta=0-119]
import { abrirApp, rng, RAROS, IOS, versionVieja } from './app.mjs';
import fs from 'node:fs';
import { oraculoJS } from './oraculo.mjs';
import { usarB4 } from './b4.mjs';
// Auditoría 4: botones que nadie tocaba, repartidos entre las 200 personas (cada acción la prueban 3 personas distintas)
import { probarAcciones, RUTAS_F } from './acciones.mjs';
const RUTAS = fs.existsSync(RUTAS_F) ? JSON.parse(fs.readFileSync(RUTAS_F, 'utf8')) : {};
// una promesa rechazada sin capturar dentro de la app ya no tumba a la persona entera: se apunta como error de la app
const RECH = []; process.on('unhandledRejection', e => { const t = String(e && (e.stack || e.message) || e);
  // 13 dic: una promesa de una página que la simulación ya cerró (sin documento: «$» de querySelector sobre undefined) no es un fallo de la app
  if (/reading 'querySelector'\)\s+at \$ \(/.test(t)) return;
  RECH.push('promesa sin capturar: ' + t.slice(0, 300)); });
const hashTxt = t => { let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
// 1.13.2 (auditoría de 500): «Borrar todo» (wipeData) no se toca en la simulación larga: deja a la persona sin perfil ni entrenos y todo lo
// que sigue sale como fallo. Tiene su propia prueba (tests/auditoria/borrar-todo.mjs)
const accionesDe = (todas, i) => todas.filter(k => k !== 'wipeData' && [0, 67, 133].some(d => (hashTxt(k) + SEM) % 200 === (i + d) % 200));

const DIAS = +process.argv[2] || 730, REAB = +process.env.REAB || 45;
const [DESDE, HASTA] = (process.argv[3] || '0-127').split('-').map(Number);
const LISTA = process.env.LISTA ? process.env.LISTA.split(',').map(Number) : null; // p. ej. LISTA=1,5,9: solo esas personas
const T0 = process.env.INICIO ? Date.parse(process.env.INICIO + "T07:00:00Z") : Date.UTC(2026, 2, 2, 7, 0, 0), H = 3600000, D = 24 * H;
// 2.0 (Batería 4): «peixe gordo», «tripa gorda», «pimienta gorda» (Q521, semilla 2)… son cocina (consejos y pasos de las recetas), no hablan del cuerpo de nadie
const COMIDA_GORDA = /\b(peixes? gordos?|tripa gorda|n[aã]o muito gorda|muy gorda la carne|gordo: atum|pimienta gorda|sal gorda|leite (?:meio-)?gordo|meio-gordo)/gi;
const CULPA = /\bvago\b|\bfloj[oa]\b|fracas|deber[ií]as avergonz|sin excusas|no tienes excusa|\bgord[oa]\b|\blazy\b|you failed|no excuses|\bpregui[cç]os/i;
const BLOQ = /^(wipeData|cloud|exportFile|exportCSV|exportCopy|importData|importCode|updDownload|kbUrl|obGoogle|ciGoogle|alScan|mPhoto|retoCompartir|shareSession|shareRoutine|copyCode|openPremium|pfRegalo|buy|restore|setLang|ciLogin|mpLogin|logout)/;
const LES = ['rodilla', 'lumbar', 'hombro', 'muneca', 'tobillo', 'codo', 'cadera', 'cuello'];
const METAS = ['fuerza', 'musculo', 'grasa', 'salud'];
const AYUNOS = [null, null, null, '14:10', '16:8', '18:6', '20:4', 'OMAD', '5:2'];
// avisos nativos (Liquid Glass): la respuesta del aviso llega en una promesa y luego un temporizador; se deja correr antes de seguir
const confirmarNativo = async x => { for (let k = 0; k < 6; k++) await new Promise(z => setImmediate(z)); x.avanzar(100); for (let k = 0; k < 3; k++) await new Promise(z => setImmediate(z)); };
const OUT = new URL(process.env.OUTF || `./resultado-2anios.jsonl`, import.meta.url);

// 120 personas: combinaciones deterministas con mucha variedad
const P = [];
const SEM = +process.env.SEMILLA || 0; // SEMILLA=n: otras personas (otras edades, pesos, lesiones, idiomas…) con el mismo número de cada tipo
const genP = i => {
  const r = rng(5000 + i + SEM * 100003), pick = a => a[Math.floor(r() * a.length)];
  const sexo = i % 7 === 6 ? 'x' : i % 2 ? 'm' : 'h';
  const edad = [16, 17, 19, 22, 25, 28, 31, 34, 37, 40, 43, 46, 49, 52, 55, 58, 61, 64, 67, 70, 73, 77, 81, 85][i % 24];
  const alto = Math.round((sexo === 'h' ? 176 : sexo === 'm' ? 163 : 170) + (r() - 0.5) * 24);
  const imc = [16.5, 19, 21, 23, 25, 27, 29, 31, 34, 38, 43][Math.floor(r() * 11)];
  const peso = Math.round(imc * (alto / 100) ** 2 * 10) / 10;
  const p = { i, sexo, edad, alto, peso, meta: pick(METAS), forma: pick(['sedentario', 'activo', 'activo', 'muy_activo']),
    les: r() < 0.3 ? [pick(LES)].concat(r() < 0.3 ? [pick(LES)] : []).filter((x, k, a) => a.indexOf(x) === k) : [],
    premium: r() < 0.65, lang: pick(['es', 'es', 'en', 'pt']), mini: r() < 0.15, us: r() < 0.12,
    ayuno: edad >= 18 ? pick(AYUNOS) : null, embarazo: sexo === 'm' && edad >= 22 && edad <= 40 && r() < 0.12,
    diabetes: r() < 0.08, ciclo: sexo === 'm' && edad < 50 && r() < 0.4, animo: r() < 0.15 ? 'bajo' : null, sueno: r() < 0.15 ? 'poco' : null,
    constancia: pick(['alta', 'alta', 'alta', 'media', 'media', 'baja', 'abandona', 'temporadas']), cardio: r() < 0.3, doble: r() < 0.06,
    equipo: pick(['gym', 'gym', 'casa', 'mancuernas', 'parque']), nocturno: r() < 0.1, datosRaros: r() < 0.08, comida: pick(['bien', 'bien', 'poco', 'mucho', 'nada']),
    eventos: {} };
  // cambios de vida a lo largo de los 2 años
  const ev = (d, k, v) => { (p.eventos[d] = p.eventos[d] || []).push([k, v]); };
  if (r() < 0.3) ev(60 + Math.floor(r() * 500), 'meta', pick(METAS));
  if (r() < 0.25) { const d = 30 + Math.floor(r() * 500); ev(d, 'lesion+', pick(LES)); ev(d + 30 + Math.floor(r() * 90), 'lesion-', null); }
  if (r() < 0.2) ev(90 + Math.floor(r() * 400), 'premium', !p.premium);
  if (r() < 0.15) ev(100 + Math.floor(r() * 500), 'lang', pick(['es', 'en', 'pt']));
  if (r() < 0.15) ev(50 + Math.floor(r() * 600), 'mini', !p.mini);
  if (r() < 0.2) ev(40 + Math.floor(r() * 600), 'equipo', pick(['gym', 'casa', 'mancuernas', 'parque']));
  if (p.embarazo) ev(120 + Math.floor(r() * 120), 'parto', null);
  if (r() < 0.2) ev(150 + Math.floor(r() * 400), 'ayuno', p.ayuno ? null : pick(['14:10', '16:8']));
  if (r() < 0.15) ev(200 + Math.floor(r() * 300), 'animo', p.animo ? null : 'bajo');
  return p;
};
for (let i = 0; i < 120; i++) P.push(genP(i));
// 1.11: 8 personas que hacen yoga, pilates o movilidad (clase guiada por voz), solas o mezclado con gym
const ESTILOS = ['yoga', 'pilates', 'movilidad', 'mixto', 'yoga', 'pilates', 'mixto', 'yoga'];
for (let k = 0; k < 8; k++) { const base = P[(k * 13 + 7) % 120]; P.push(Object.assign({}, base, { i: 120 + k, estilo: ESTILOS[k], meta: k % 3 ? 'salud' : base.meta, premium: k % 2 === 0, cardio: false, doble: false, eventos: Object.assign({}, base.eventos) })); }
// Auditoría 2 (dic 2026): 72 personas más (128–199) hasta llegar a 200, cada una con un comportamiento nuevo además del perfil al azar:
// hábitos (sin calorías ni números), viajero (modo viaje 10 días cada ~3 meses), olvidadizo (deja entrenos abiertos 5 h),
// cambia de unidades (kg ↔ lb), políglota (cambia de idioma cada 40 días) y caótico (datos raros, dos entrenos al día y de noche).
const NUEVOS = ['habitos', 'viajero', 'olvida', 'unidades', 'poliglota', 'caotico'];
for (let i = 128; i < 200; i++) {
  const p = genP(i), tipo = NUEVOS[(i - 128) % NUEVOS.length]; p.nuevo = tipo;
  const ev = (d, k, v) => { (p.eventos[d] = p.eventos[d] || []).push([k, v]); };
  if (tipo === 'habitos') { p.habitos = true; if (i % 12 < 6) p.tca = true; } // la mitad, con un trastorno de la conducta alimentaria marcado
  if (tipo === 'unidades' && i % 12 < 6) p.rinon = true; // la mitad, con enfermedad del riñón
  if (tipo === 'viajero') { p.premium = true; for (let d = 20 + (i % 30); d < 730; d += 80 + (i % 20)) { ev(d, 'viaje', true); ev(d + 10, 'viaje', false); } }
  if (tipo === 'olvida') p.olvida = true;
  if (tipo === 'unidades') for (let d = 30 + (i % 25), k = 0; d < 730; d += 60, k++) ev(d, 'unit', k % 2 ? 'kg' : 'lb');
  if (tipo === 'poliglota') for (let d = 15, k = 0; d < 730; d += 40, k++) ev(d, 'lang', ['en', 'pt', 'es'][(k + i) % 3]);
  if (tipo === 'caotico') Object.assign(p, { datosRaros: true, doble: true, nocturno: true });
  P.push(p);
}
// Auditoría 5 (8 dic 2026, pedida por Eddy) · COMBOS=1: 300 personas que cubren las combinaciones de uso de la app
// (solo entrena, solo come, solo ayuna, entrena y come, todo…, cardio, clases guiadas, en casa, hábitos, mínimo), cada una con
// un estado de salud (la mayoría sanas; lesiones, diabetes, embarazo y lactancia, mayores, menores, TCA, riñón, IMC bajo,
// dolor, ánimo bajo, poco sueño, pérdida rápida, come poco), en iPhone o Android; en iPhone, algunas con Apple Watch (minoría) y
// casi todas con Liquid Glass; la mitad con Salud / Health Connect conectado (entrenos de otras apps que entran en Mi historial
// y, con Premium, los de PandarIA que se guardan como entreno).
const USOS = ['entrena', 'come', 'ayuna', 'entrena+come', 'entrena+ayuna', 'come+ayuna', 'todo', 'cardio', 'clases', 'casa', 'habitos', 'minimo'];
const SALUDES = ['sano', 'sano', 'sano', 'sano', 'sano', 'sano', 'sano', 'sano', 'sano', 'sano', 'sano', 'sano', 'sano', 'sano', 'sano', 'sano', 'sano', 'sano', 'sano',
  'lesion', 'lesion', 'diabetes', 'embarazoCompleto', 'mayor', 'menor', 'tca', 'rinon', 'imcBajo', 'dolor', 'animo', 'sueno', 'pesoRapido', 'comePoco'];
const comboDe = i => { const uso = USOS[i % USOS.length], salud = SALUDES[(i * 7 + Math.floor(i / USOS.length)) % SALUDES.length];
  const plat = i % 2 === 0 ? 'ios' : 'android', reloj = plat === 'ios' && i % 8 === 0, salud_app = reloj || i % 4 === 0 || i % 4 === 1;
  return { uso, salud, plat, reloj, saludApp: salud_app, glass: plat === 'ios' && i % 10 !== 4 }; };
if (process.env.COMBOS === '1') {
  P.length = 0;
  const N = +process.env.COMBOS_N || 300;   // 9 dic 2026: cuántas personas (300 de siempre; el flujo de GitHub lo elige al lanzar)
  for (let i = 0; i < N; i++) {
    const p = genP(1000 + i); p.i = i; const c = comboDe(i), rr = rng(31000 + i + SEM * 7919), pick = a => a[Math.floor(rr() * a.length)];
    const ev = (d, k, v) => { (p.eventos[d] = p.eventos[d] || []).push([k, v]); };
    Object.assign(p, { uso: c.uso, salud: c.salud, plat: c.plat, reloj: c.reloj, saludApp: c.saludApp, glass: c.glass, nuevo: null, estilo: null, habitos: false, tca: false, rinon: false, embarazo: false, diabetes: false, animo: null, sueno: null });
    const has = k => c.uso.includes(k) || c.uso === 'todo';
    p.noEntrena = !(has('entrena') || ['cardio', 'clases', 'casa', 'todo'].includes(c.uso));
    p.comida = has('come') || c.uso === 'habitos' ? (p.comida === 'nada' ? 'bien' : p.comida) : 'nada';
    p.ayuno = has('ayuna') ? pick(['14:10', '16:8', '16:8', '18:6', '20:4', 'OMAD', '5:2']) : null;
    if (c.uso === 'cardio') { p.cardio = true; p.soloCardio = true; }
    if (c.uso === 'todo') { p.cardio = true; p.constancia = 'alta'; }
    if (c.uso === 'clases') p.estilo = pick(['yoga', 'pilates', 'movilidad', 'mixto']);
    if (c.uso === 'casa') p.equipo = pick(['casa', 'mancuernas', 'parque']);
    if (c.uso === 'habitos') { p.habitos = true; p.comida = 'bien'; }
    if (c.uso === 'minimo') { p.constancia = 'baja'; p.comida = rr() < 0.5 ? 'nada' : 'poco'; }
    // estado de salud
    const S0 = c.salud; p.extraFijo = true; p.extra = null;
    if (S0 === 'lesion') p.les = [pick(LES)].concat(rr() < 0.3 ? [pick(LES)] : []).filter((x, k, a) => a.indexOf(x) === k); else if (S0 === 'sano') p.les = [];
    if (S0 === 'diabetes') p.extra = 'diabetes';
    if (S0 === 'embarazoCompleto') { p.sexo = 'm'; p.edad = [24, 28, 31, 34, 37][i % 5]; p.extra = 'embarazoCompleto'; }
    if (S0 === 'mayor') p.extra = 'mayor';
    if (S0 === 'menor') { p.edad = i % 3 ? 16 : 17; }
    if (S0 === 'tca') p.tca = true;
    if (S0 === 'rinon') p.rinon = true;
    if (S0 === 'imcBajo') { p.peso = Math.round(16.8 * (p.alto / 100) ** 2 * 10) / 10; }
    if (S0 === 'dolor') p.extra = 'dolor';
    if (S0 === 'animo') p.animo = 'bajo';
    if (S0 === 'sueno') p.sueno = 'poco';
    if (S0 === 'pesoRapido' && p.edad >= 18) p.extra = 'pesoRapido';
    if (S0 === 'comePoco' && p.edad >= 18) { p.extra = 'comePoco'; if (p.comida === 'nada') p.comida = 'poco'; }
    // la app no deja ayunar a menores, embarazo, TCA ni IMC bajo: esas personas no lo «fuerzan» por dentro
    if (p.ayuno && (p.edad < 18 || S0 === 'tca' || S0 === 'imcBajo' || S0 === 'embarazoCompleto')) p.ayuno = null;
    // los sanos llevan además, a veces, un comportamiento de uso (pausa larga, cambio de teléfono, códigos, trampas, Premium que caduca…)
    if (S0 === 'sano' && rr() < 0.45) p.extra = pick(['pausaLarga', 'cambioTelefono', 'codigos', 'trampas', 'veterano', 'premiumCaduca']);
    // 10 dic 2026 (Eddy: «todas las combinaciones de uso»): los comportamientos de la auditoría de 200 también en las de 500.
    // Cualquiera (sana o no) puede además cambiar de unidades o de idioma, viajar, olvidarse entrenos abiertos o meter datos caóticos.
    if (rr() < 0.4) { const hab = pick(['unidades', 'poliglota', 'viajero', 'olvida', 'caotico', 'unidades', 'poliglota']); p.nuevo = hab;
      if (hab === 'unidades') for (let d = 30 + (i % 25), k = 0; d < 730; d += 60, k++) ev(d, 'unit', k % 2 ? 'kg' : 'lb');
      if (hab === 'poliglota') for (let d = 15, k = 0; d < 730; d += 40, k++) ev(d, 'lang', ['en', 'pt', 'es'][(k + i) % 3]);
      if (hab === 'viajero') { p.premium = true; for (let d = 20 + (i % 30); d < 730; d += 80 + (i % 20)) { ev(d, 'viaje', true); ev(d + 10, 'viaje', false); } }
      if (hab === 'olvida') p.olvida = true;
      if (hab === 'caotico') Object.assign(p, { datosRaros: true, doble: true, nocturno: true }); }
    if (c.reloj && rr() < 0.7) p.premium = true; // quien tiene reloj suele ser Premium (para entrenar sin el iPhone)
    // 14 dic 2026 (Eddy: «los primeros 500 uso normal y los otros un uso extremo e intensivo»): desde EXTREMO_DESDE cada
    // persona lo usa todo, a diario, a deshoras, con datos caóticos, entrenos olvidados, cambios de unidades e idioma y viajes.
    const XD = process.env.EXTREMO_DESDE; if (XD !== undefined && XD !== '' && i >= +XD) { p.extremo = true;
      Object.assign(p, { constancia: 'alta', doble: true, nocturno: true, datosRaros: true, olvida: rr() < 0.5, premium: true, cardio: true });
      if (p.comida === 'nada') p.comida = 'bien';
      if (!p.ayuno && !(p.edad < 18 || S0 === 'tca' || S0 === 'imcBajo' || S0 === 'embarazoCompleto')) p.ayuno = pick(['16:8', '18:6', '20:4', 'OMAD']);
      for (let d = 10 + (i % 20), k = 0; d < 730; d += 45, k++) { ev(d, 'unit', k % 2 ? 'kg' : 'lb'); ev(d + 7, 'lang', ['en', 'pt', 'es'][(k + i) % 3]); }
      for (let d = 25 + (i % 30); d < 730; d += 70) { ev(d, 'viaje', true); ev(d + 6, 'viaje', false); }
      p.nuevo = 'extremo'; }
    P.push(p);
  }
}
// 16 dic 2026 (Eddy) · USUARIOS=1 BLOQUE=k: las personas salen del público de prueba (tests/usuarios/usuarios-prueba.jsonl.gz,
// 10 400 usuarios únicos de todo el mundo): la persona i es el usuario k·100+i+1. Cada uno con su país, idioma, teléfono, reloj,
// objetivo, lesiones, embarazo, menores y mayores, Premium, cuánto usa cada parte de la app y sus comportamientos difíciles.
// Los que empiezan en la 1.14 o la 1.14.1 abren esa versión (sacada de git) y se ACTUALIZAN a la de ahora el día que les toca
// (el mismo día, a la semana o al mes de salir), sin perder nada. Los de la 1.13 y la 1.13.2 empiezan en la 1.14.
import zlib from 'node:zlib';
const USU = process.env.USUARIOS === '1' ? zlib.gunzipSync(fs.readFileSync(new URL('../usuarios/usuarios-prueba.jsonl.gz', import.meta.url))).toString('utf8').trim().split('\n').map(l => JSON.parse(l)) : null;
const BLOQUE = Math.max(0, (+process.env.BLOQUE || 1) - 1);   // bloque 1 = usuarios 1-100
const usuarioDe = i => USU && USU[(BLOQUE * 100 + i) % USU.length];
const platDe = u => ['iphone', 'ipad'].includes(u.dispositivo) ? 'ios' : u.dispositivo === 'web' ? 'web' : 'android';
const REGION = { 'Uruguay': 'UY', 'Argentina': 'AR', 'Chile': 'CL', 'México': 'MX', 'Colombia': 'CO', 'Perú': 'PE', 'Cuba': 'CU', 'Venezuela': 'VE', 'Ecuador': 'EC', 'Bolivia': 'BO',
  'Paraguay': 'PY', 'Costa Rica': 'CR', 'Panamá': 'PA', 'República Dominicana': 'DO', 'Guatemala': 'GT', 'Brasil': 'BR', 'Estados Unidos': 'US', 'Canadá': 'CA', 'España': 'ES', 'Portugal': 'PT',
  'Reino Unido': 'GB', 'Irlanda': 'IE', 'Alemania': 'DE', 'Francia': 'FR', 'Italia': 'IT', 'Países Bajos': 'NL', 'Polonia': 'PL', 'Suecia': 'SE', 'Sudáfrica': 'ZA', 'Nigeria': 'NG', 'Kenia': 'KE',
  'Ghana': 'GH', 'Egipto': 'EG', 'Marruecos': 'MA', 'Angola': 'AO', 'Mozambique': 'MZ', 'India': 'IN', 'Japón': 'JP', 'Corea del Sur': 'KR', 'China': 'CN', 'Filipinas': 'PH', 'Indonesia': 'ID',
  'Emiratos Árabes Unidos': 'AE', 'Turquía': 'TR', 'Singapur': 'SG', 'Australia': 'AU', 'Nueva Zelanda': 'NZ' };
if (USU && process.env.COMBOS === '1') P.forEach((p, i) => {
  const u = usuarioDe(i), A = u.apartados, rr = rng(91000 + u.id), pick = a => a[Math.floor(rr() * a.length)];
  const ev = (d, k, v) => { (p.eventos[d] = p.eventos[d] || []).push([k, v]); };
  p.eventos = {}; p.usuario = u.id; p.region = REGION[u.pais] || null; p.us = false;
  Object.assign(p, { sexo: u.sexo, edad: u.edad, peso: u.peso_kg, alto: u.altura, lang: u.idioma, plat: platDe(u), reloj: platDe(u) === 'ios' && u.reloj !== 'ninguno',
    glass: platDe(u) === 'ios', saludApp: platDe(u) !== 'web' && A.salud >= 1, extremo: false, nuevo: null, estilo: null, extra: null, extraFijo: true,
    habitos: false, tca: false, rinon: false, embarazo: false, diabetes: false, animo: null, sueno: null, olvida: false, datosRaros: false, codigos: false, veterano: false });
  p.meta = { fuerza: 'fuerza', musculo: 'musculo', grasa: 'grasa' }[u.objetivo] || 'salud';
  const entrena = A.entreno + A.rutinas >= 1, come = A.nutricion >= 1, ayuna = A.ayuno >= 1;
  p.uso = entrena && come && ayuna ? 'todo' : entrena && come ? 'entrena+come' : entrena && ayuna ? 'entrena+ayuna' : come && ayuna ? 'come+ayuna' : entrena ? 'entrena' : come ? 'come' : ayuna ? 'ayuna' : A.cardio ? 'cardio' : 'minimo';
  p.noEntrena = !entrena && !A.cardio;
  p.cardio = A.cardio >= 3 || u.objetivo === 'resistencia'; p.soloCardio = !entrena && A.cardio >= 1;
  if (u.objetivo === 'flexibilidad' || (A.cardio >= 4 && !entrena)) p.estilo = pick(['yoga', 'pilates', 'movilidad', 'mixto']);
  const ie = Math.max(A.entreno, A.rutinas);
  p.constancia = ie >= 4 ? 'alta' : ie === 3 ? 'media' : ie === 2 ? 'temporadas' : ie === 1 ? 'baja' : 'baja';
  p.comida = !come ? 'nada' : A.nutricion <= 2 ? 'poco' : 'bien';
  p.ayuno = ayuna && u.edad >= 18 ? ['14:10', '14:10', '16:8', '18:6', '20:4', 'OMAD'][A.ayuno] : (ayuna ? '14:10' : null);
  const eq = u.equipo || []; p.equipo = eq.includes('bar') || eq.includes('maq') ? 'gym' : eq.includes('man') || eq.includes('kb') ? 'mancuernas' : 'casa';
  const LM = { rodilla: 'rodilla', hombro: 'hombro', 'espalda-baja': 'lumbar', 'muñeca': 'muneca', tobillo: 'tobillo', cadera: 'cadera', cuello: 'cuello', codo: 'codo' };
  p.les = (u.lesiones || []).map(x => LM[x]).filter(Boolean);
  p.premium = ['si', 'prueba', 'codigo', 'caduca'].includes(u.premium);
  p.doble = A.entreno >= 5 && u.dias_semana >= 6; const hh = parseInt(u.hora_entreno) || 12; p.nocturno = hh >= 22 || hh <= 4;
  p.mini = A.ajustes >= 3 && rr() < 0.3;
  const sg = u.seguridad || [];
  p.salud = sg.includes('embarazo') || sg.includes('lactancia') ? 'embarazoCompleto' : sg.includes('imc-bajo-ayuno') ? 'imcBajo' : sg.includes('menor') ? 'menor' : sg.includes('mayor65') ? 'mayor' : sg.includes('dolor') ? 'dolor' : p.les.length ? 'lesion' : 'sano';
  if (p.salud === 'embarazoCompleto' && u.edad >= 18) p.extra = 'embarazoCompleto';
  else if (p.salud === 'dolor') p.extra = 'dolor';
  else if (p.salud === 'mayor' && u.edad >= 76) p.extra = 'mayor';
  if (sg.includes('imc-bajo-ayuno') && u.edad >= 18) p.ayuno = '20:4';   // lo intenta: la app no debe dejarle ayunar
  if (p.ciclo !== undefined) p.ciclo = u.ciclo === 'registra';
  const D0 = u.dificil || [];
  if (D0.includes('cambia-idioma')) for (let d = 15, k = 0; d < 1100; d += 40, k++) ev(d, 'lang', ['en', 'pt', 'es'].filter(x => x !== u.idioma).concat(u.idioma)[k % 3]);
  if (u.zona_viaje || D0.includes('cambia-hora')) { p.premium = true; for (let d = 20 + (u.id % 30); d < 1100; d += 90) { ev(d, 'viaje', true); ev(d + 8, 'viaje', false); } }
  if (D0.includes('cierra-a-mitad')) p.olvida = true;
  if (D0.includes('datos-imposibles') || D0.includes('toques-rapidos')) Object.assign(p, { datosRaros: true });
  if (D0.includes('toques-rapidos')) p.doble = true;
  if (!p.extra && (D0.includes('borra-restaura') || D0.includes('cambia-telefono') || D0.includes('cambia-iphone-android'))) p.extra = 'cambioTelefono';
  if (!p.extra && D0.includes('tres-anos-datos')) p.extra = 'veterano';
  if (!p.extra && (u.premium === 'caduca' || D0.includes('caduca-premium'))) p.extra = 'premiumCaduca';
  if (!p.extra && (u.premium === 'codigo' || D0.includes('codigo-regalo'))) p.extra = 'codigos';
  if (D0.includes('premium-cancela')) ev(10 + (u.id % 20), 'premium', false);
  if (u.unidad === 'lb') ev(1, 'unit', 'lb');
  // versión con la que empieza y cuándo actualiza (la 1.15 sale ~10 días después del inicio de la simulación)
  const vi = { '1.13': 'v1.14', '1.13.2': 'v1.14', '1.14': 'v1.14', '1.14.1': 'v1.14.1' }[u.version_inicial] || null;
  p.vIni = vi; p.updDia = vi ? 10 + { dia: 0, semana: 7, mes: 30 }[u.actualiza] : 0;
  p.nivelUsoFijo = ie >= 4 || A.ajustes >= 4 ? 'avanzado' : ie <= 1 ? 'simple' : 'promedio';
});
if (process.argv[2] === '--entorno') { // para el flujo de GitHub: PLAT, NATIVO, RELOJ y GLASS de esa persona
  if (USU) { const u = usuarioDe(+process.argv[3]), pl = platDe(u); console.log(pl === 'web' ? 'PLAT=web' : `PLAT=${pl} NATIVO=1${pl === 'ios' && u.reloj !== 'ninguno' ? ' RELOJ=1' : ''}${pl === 'ios' ? ' GLASS=1' : ''}`); process.exit(0); }
  const c = comboDe(+process.argv[3]); console.log(`PLAT=${c.plat} NATIVO=1${c.reloj ? ' RELOJ=1' : ''}${c.glass ? ' GLASS=1' : ''}`); process.exit(0); }
// Auditoría 2 (dic 2026, tanda 2): cada una de las 200 personas tiene además UN comportamiento extra, repartidos para que haya de todo:
const EXTRAS = ['embarazoCompleto', 'pesoRapido', 'comePoco', 'diabetes', 'mayor', 'dolor', 'pausaLarga', 'cambioTelefono', 'codigos', 'trampas', 'veterano', 'premiumCaduca'];
P.forEach((p, idx) => {
  const ev = (d, k, v) => { (p.eventos[d] = p.eventos[d] || []).push([k, v]); };
  const k0 = (idx * 5 + Math.floor(idx / 12) + SEM * 7) % EXTRAS.length;
  if (p.extraFijo) {} // COMBOS: el estado de salud ya está elegido
  else if (p.sexo === 'm' && p.edad >= 19 && p.edad <= 43 && !p.embarazo && idx % 3 === 0) p.extra = 'embarazoCompleto'; // 1 de cada 3 mujeres en edad fértil
  else if (p.edad >= 73 && idx % 2 === 0) p.extra = 'mayor';
  else for (let t = 0; t < EXTRAS.length; t++) { const x = EXTRAS[(k0 + t) % EXTRAS.length];
    if (x === 'embarazoCompleto' || x === 'mayor') continue;
    if ((x === 'pesoRapido' || x === 'comePoco') && p.edad < 18) continue;
    p.extra = x; break; }
  if (p.extra === 'embarazoCompleto') { p.embarazo = false; ev(12, 'embarazo', true); ev(12 + 200, 'nace', null); ev(12 + 200 + 170, 'finLactancia', null); } // embarazo ~semana 10 → parto → lactancia ~6 meses
  if (p.extra === 'pesoRapido') { p.rapidoDesde = 28; p.rapidoHasta = 28 + 63; } // 9 semanas perdiendo ~1,5 % por semana
  if (p.extra === 'comePoco') { p.pocoDesde = 20; p.pocoHasta = 75; } // ~8 semanas comiendo unas 700–900 kcal
  if (p.extra === 'diabetes') { p.diabetes = true; if (p.edad >= 18 && !p.ayuno) p.ayuno = '16:8'; }
  if (p.extra === 'mayor') { p.edad = Math.max(p.edad, 76); p.forma = 'sedentario'; }
  if (p.extra === 'dolor') p.dolorCada = 21; // cada 3 semanas marca dolor 7/10 en un ejercicio tras entrenar
  if (p.extra === 'pausaLarga') { p.pausaDesde = 100; p.pausaHasta = 100 + 190; } // ~6 meses sin entrenar y vuelve
  if (p.extra === 'cambioTelefono') ev(170 + (idx % 40), 'telefono', null);
  if (p.extra === 'codigos') p.codigos = true;
  if (p.extra === 'trampas') for (let d = 40 + (idx % 20); d < 730; d += 90) ev(d, 'trampa', null);
  if (p.extra === 'veterano') p.veterano = true;
  if (p.extra === 'premiumCaduca') { p.premium = true; for (let d = 60 + (idx % 30); d < 730; d += 120) ev(d, 'caducaEnEntreno', null); }
});
const desc = p => `${p.nivelUso ? '<' + p.nivelUso + '> ' : ''}${p.usuario ? 'U' + p.usuario + ' ' : ''}Q${String(p.i).padStart(3, '0')}${p.estilo ? ' ' + p.estilo.toUpperCase() : ''} ${p.edad}${p.sexo} ${p.peso}kg/${p.alto} ${p.meta}${p.les.length ? ' [' + p.les + ']' : ''}${p.ayuno ? ' ayuno' + p.ayuno : ''}${p.embarazo ? ' embarazo' : ''}${p.diabetes ? ' diabetes' : ''}${p.animo ? ' ánimo' : ''}${p.sueno ? ' sueño' : ''} ${p.constancia} ${p.equipo}${p.us ? ' US' : ''} ${p.premium ? 'Pre' : 'Grat'} ${p.lang}${p.mini ? ' mini' : ''}${p.tca ? ' TCA' : ''}${p.rinon ? ' riñón' : ''}${p.nuevo ? ' «' + p.nuevo + '»' : ''}${p.extra ? ' +' + p.extra : ''}${p.uso ? ` ·${p.uso}· ${p.salud} ${p.plat}${p.reloj ? '+reloj' : ''}${p.glass ? '+vidrio' : ''}${p.saludApp ? '+salud' : ''}` : ''}`;

if (process.env.LISTAR) { P.forEach(p => console.log(desc(p))); process.exit(0); } // LISTAR=1: solo la lista de personas
const EQ = { gym: 'EQUIP_GYM', casa: "['pc','est']", mancuernas: "['pc','est','man','ban','bnd','bici']", parque: "['pc','est','dom','par','barra_paralelas']" };

for (const p of P.filter(p => LISTA ? LISTA.includes(p.i) : p.i >= DESDE && p.i <= HASTA)) {
  // 1.14 (Eddy, 11 dic): tipo de usuario. «simple» solo usa lo básico y casi no explora; «promedio», lo normal;
  // «avanzado» lo recorre todo con frecuencia y toca muchos más botones. Sale de la semilla, así cambia con ella.
  p.nivelUso = p.nivelUsoFijo || ['simple', 'promedio', 'promedio', 'avanzado'][hashTxt(`uso|${process.env.SEMILLA || 0}|${p.i}`) % 4];
  const t0 = Date.now(), r = rng(7000 + p.i + SEM * 100003);
  const f = { errores: new Set(), raros: new Set(), ciencia: new Set(), identidad: new Set(), datos: new Set(), numeros: new Set(), reglas: new Set(), cuenta: {}, oraculo: 0, lento: {}, reaperturas: 0, toques: 0 };
  const borrados = new Set();
  // Auditoría 1.13: REGIONES=UY,MX,BR,… reparte países (coma o punto decimal) y la persona escribe los números con el separador de su teléfono
  const REGS = process.env.REGIONES ? process.env.REGIONES.split(',') : null, reg = p.region || (REGS ? REGS[p.i % REGS.length] : null);
  // COMBOS · entrenos que graban otras apps durante los 3 años (Salud en iPhone, Health Connect en Android): carreras, bici, yoga…,
  // a veces el mismo desde dos apps, algunos de la propia PandarIA (no deben entrar), escritos a mano (sin puntos) y cortos (fuera)
  const WKS = [];
  if (p.saludApp) { const rw = rng(41000 + p.i), iso = t => new Date(t).toISOString();
    const FU = p.plat === 'ios' ? [['Apple Watch', 'com.apple.health.watch'], ['Strava', 'com.strava'], ['Mi Fitness', 'com.xiaomi.wearable']] : [['samsung SM-R960', 'com.sec.android.app.shealth'], ['com.strava', 'com.strava'], ['com.google.android.apps.fitness', 'com.google.android.apps.fitness']];
    const TIP = ['running', 'walking', 'cycling', 'yoga', 'swimming', 'hiking', 'elliptical', 'highIntensityIntervalTraining'];
    for (let d = 1 + Math.floor(rw() * 3); d < DIAS; d += 2 + Math.floor(rw() * 4)) {
      const ini = T0 + d * D + (7 + Math.floor(rw() * 12)) * H, min = rw() < 0.08 ? 3 : 20 + Math.floor(rw() * 60), tipo = TIP[Math.floor(rw() * TIP.length)], [fn, fid] = FU[Math.floor(rw() * FU.length)];
      const man = rw() < 0.07, base = { workoutType: tipo, startDate: iso(ini), endDate: iso(ini + min * 60000), duration: min * 60, sourceName: fn, sourceId: fid, platformId: `w${p.i}-${d}`,
        metadata: man ? (p.plat === 'ios' ? { HKWasUserEntered: '1' } : { recordingMethod: '3' }) : (p.plat === 'ios' ? {} : { recordingMethod: '1' }), totalEnergyBurned: p.plat === 'ios' ? min * 9 : undefined };
      WKS.push(base);
      if (rw() < 0.12) { const [fn2, fid2] = FU[(FU.findIndex(x => x[1] === fid) + 1) % FU.length]; WKS.push(Object.assign({}, base, { sourceName: fn2, sourceId: fid2, platformId: `w${p.i}-${d}b`, startDate: iso(ini + 60000), endDate: iso(ini + (min - 1) * 60000) })); }
      if (rw() < 0.06) WKS.push(Object.assign({}, base, { workoutType: 'traditionalStrengthTraining', sourceName: 'PandarIA Fit', sourceId: 'com.pandaria.fit', platformId: `w${p.i}-${d}p`, startDate: iso(ini + 3 * H), endDate: iso(ini + 3 * H + 45 * 60000) }));
    } }
  const hcGuardados = { wk: 0, wkGratis: 0, cal: 0, reloj: 0 }, sumaHc = () => { const w = a && a.w; if (!w || !w.__HCWK) return; hcGuardados.wk += w.__HCWK.length; hcGuardados.wkGratis += w.__HCWK.filter(x => x.__prem === false).length; hcGuardados.cal += w.__HCS.filter(x => x.dataType === 'calories').length; hcGuardados.reloj += (w.__PFW || {}).contexto || 0; w.__HCWK.length = 0; w.__HCS.length = 0; if (w.__PFW) w.__PFW.contexto = 0; };
  let a = null;
  let htmlVieja = p.vIni ? versionVieja(p.vIni) : null; if (p.vIni && !htmlVieja) f.cuenta.sinVersionVieja = p.vIni;
  // 2.0 · Batería 5: los archivos de la app de esta persona (sobreviven a cerrar y abrir, como en el teléfono). PF_ARCHIVOS=0 los quita.
  const ARCH = process.env.PF_ARCHIVOS === '0' ? null : new Map(), rArch = rng(7777 + p.i + SEM * 31);
  const abrir = async (storage, t, launchUrl = null) => { const x = await abrirApp({ html: htmlVieja, t0: t, storage, launchUrl, archivos: ARCH, seed: 7000 + p.i + SEM * 100003, antes: w => { if (p.us) w.PF_REGION = 'US'; if (reg) w.PF_REGION = reg; if (WKS.length) w.__WKS = WKS;
      w.__escrKEY = []; const set = w.Storage.prototype.setItem; w.Storage.prototype.setItem = function (k, v) { if (k === 'pandaria-fit-v1' && w.__escrKEY.length < 3) w.__escrKEY.push(String(v)); return set.call(this, k, v); }; } });
    // entrenos que el usuario simulado intentó borrar (toque al azar en «Eliminar entreno»): si faltan al final, no cuentan como pérdida
    x.w.__borrado = id => borrados.add(id); x.ev(`(()=>{ const o=A.delSession; A.delSession=id=>{ window.__borrado(id); return o(id); }; const l=A.lpBorrar; A.lpBorrar=()=>{ (LP_SEL?[...LP_SEL]:[]).filter(k=>k.indexOf('s:')===0).forEach(k=>window.__borrado(k.slice(2))); return l(); }; })()`); return x; }; // 1.12: «Limpiar datos de prueba» también es un borrado del usuario
  a = await abrir({}, T0);
  // GLASS=1: cuántas veces se usó la barra, los avisos y los menús nativos simulados (prueba de que el modo vidrio estaba activo)
  const gl = { barras: 0, visibles: 0, avisos: 0, menus: 0 }; const sumaGlass = () => { const g = a.w.__GLASS; if (g) for (const k in gl) gl[k] += g[k]; };
  const misIds = [];
  const raro = donde => { const t = a.texto(); const m = t.match(RAROS); if (m) f.raros.add(`${donde}: «${t.slice(Math.max(0, m.index - 50), m.index + 30).replace(/\s+/g, ' ').trim()}»`);
    const tApp = CULPA.test(t) ? a.ev(`(()=>{ let s=''; for (const q of ['#view','#layers','#modals','#nav']){ const r=document.querySelector(q); if (!r) continue; const it=document.createTreeWalker(r,4); let n; while ((n=it.nextNode())){ if (n.parentNode&&n.parentNode.closest&&n.parentNode.closest('[translate="no"]')) continue; s+=n.nodeValue+' '; } } return s; })()`) : t;
    // 22 dic (auditoría de los 3000): la culpa se busca en lo que dice la app, no en los datos de los libros (pasos «cierra flojo», «almíbar flojo», nombres de alimentos), que van con translate="no"
    const c = tApp.replace(COMIDA_GORDA, '').match(CULPA); if (c) f.identidad.add(`${donde}: «${tApp.slice(Math.max(0, c.index - 50), c.index + 30).replace(/\s+/g, ' ').trim()}»`); };
  const elegir = x => x[Math.floor(r() * x.length)];
  const limpiar = () => a.ev(`if (S.active) S.active=null; MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers();`);
  const erroresDe = donde => { a.errores.splice(0).forEach(e => f.errores.add(`${htmlVieja ? '[en la ' + p.vIni + ', antes de actualizar] ' : ''}${donde}: ${e.slice(0, 260)}`)); RECH.splice(0).forEach(e => f.errores.add(`${donde}: ${e.slice(0, 260)}`)); };
  const st = { caduca: false, embarazoFin: false, viaje: false, premium: p.premium, lang: p.lang, mini: p.mini, les: [...p.les], meta: p.meta, embarazo: p.embarazo, ayuno: p.ayuno, animo: p.animo, equipo: p.equipo };
  const goalN = m => m === 'grasa' ? 'bajar' : m === 'musculo' ? 'ganar' : 'mantener';
  a.ev(`S=DEF(); unidadesIniciales(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.ui='${st.mini ? 'mini' : 'completa'}'; S.settings.lang='${st.lang}'; S.settings.checkin=true; S.settings.equip=${EQ[st.equipo]};
    S.profile={name:'Q${p.i}',age:${p.edad},height:${p.alto},weight:${p.peso},sex:'${p.sexo}',fitness:'${p.forma}',injuries:${JSON.stringify(st.les)}${st.embarazo ? ',embarazo:true' : ''}};
    S.measures.push({id:'m0',date:Date.now()-7*DAY,peso:${p.peso}}); window.isPremium=()=>${st.premium};
    const n=nut(); n.goal='${goalN(st.meta)}'; ${st.ayuno ? `n.fast.screened=true; n.fast.plan='${st.ayuno}';${p.diabetes ? ' n.fast.diabetes=true;' : ''}` : ''}
    ${p.habitos ? 'n.habitos=true;' : ''}${p.tca ? " saludSet('tca',true);" : ''}${p.rinon ? " saludSet('rinon',true);" : ''}
    ${p.saludApp ? "S.settings.hc=Object.assign(S.settings.hc||{},{on:true,perm13:true,wkPerm:true,wk:true,wkDesde:Date.now()-DAY,writeWorkouts:true,writeFood:true,writeWater:true});" : ''} save(true); render();`);
  const dia0 = () => a.ev('dayKey()');
  const rutinas = () => {
    // 1.13.2: primero deja terminar lo que estaba en marcha. El «Empezar» del check-in abre el entreno 90 ms después y, si quedaba
    // en la cola, el entreno salía encima del asistente y sus toques iban al entreno (sin rutinas nuevas). En el teléfono nadie abre
    // el asistente en esos 90 ms
    a.avanzar(500); limpiar();
    a.ev(`S.routines.forEach(r=>r.archived=true); S.plan=null; save(true);`);
    if (p.estilo) {
      const TPL = { yoga: ['yoga|0', 'yoga|1', 'movilidad|0'], pilates: ['pilates|0', 'pilates|1', 'yoga|0'], movilidad: ['movilidad|0', 'movilidad|1', 'yoga|0'], mixto: [st.equipo === 'gym' ? 'gym|3' : 'casa|0', 'yoga|0', 'pilates|0'] }[p.estilo];
      for (const t of TPL) { limpiar(); a.tocar('openTpl', t); a.tocar('tplAdd'); }
      // una rutina propia con el tipo elegido a mano en el editor (como haría un usuario)
      a.ev(`(()=>{ const r=S.routines.filter(r=>!r.archived).slice(-1)[0]; if (r && ${p.i % 2 === 0}) r.tipo='${p.estilo === 'mixto' ? 'pilates' : p.estilo}'; S.plan={days:[1,3,5],order:S.routines.filter(r=>!r.archived).map(r=>r.id)}; save(true); })()`);
    } else if (st.premium) {
      a.ev(`openLayer('wizPandaria',{step:0,goal:'${st.meta}',days:${p.doble ? 5 : p.edad > 65 ? 2 : 3 + Math.floor(r() * 2)},minutes:${p.edad > 60 ? 35 : [30, 45, 60][Math.floor(r() * 3)]},level:'${p.forma === 'sedentario' ? 'principiante' : p.forma === 'activo' ? 'intermedio' : 'avanzado'}',priorities:[],program:null}); refreshTop();`);
      for (let k = 0; k < 4; k++) a.tocar('wpStep', '1');
      if (process.env.DBGW) console.log('WIZPRE', dia0(), a.ev(`JSON.stringify({L:LAYERS.map(l=>l.t), prem:isPremium(), btn:[...document.querySelectorAll('#layers .layer:last-child [data-a]')].map(b=>b.dataset.a+':'+(b.dataset.v||'')).slice(-12), txt:(document.querySelector('#layers .layer:last-child')||{textContent:''}).textContent.replace(/\\s+/g,' ').slice(0,700)})`));
      a.tocar('wpAdd');
    } else {
      for (const t of st.equipo === 'gym' ? ['gym|3', 'gym|1', 'piernas|0'] : ['casa|0', 'casa|1', 'casa|2']) { limpiar(); a.tocar('openTpl', t); a.tocar('tplAdd'); }
      a.ev(`S.plan={days:[1,3,5],order:S.routines.filter(r=>!r.archived).map(r=>r.id)}; save(true);`);
    }
    limpiar(); erroresDe('rutinas');
    const bloq = JSON.parse(a.ev(`JSON.stringify(S.routines.filter(r=>!r.archived).flatMap(r=>r.items.map(it=>it.exId)).filter(id=>profileBlocks(id)))`));
    if (bloq.length) (st.premium ? f.ciencia : f.identidad).add(`${st.premium ? 'asistente' : 'plantilla'} con ejercicios desaconsejados para su perfil: ${[...new Set(bloq)].slice(0, 4).join(', ')}`);
    if (!a.ev(`S.routines.filter(r=>!r.archived).length`) && !a.ev(`!isPremium() && S.routines.length>=3`) /* gratis: las archivadas cuentan para el límite de 3 (decisión de 1.9.5.4) */) { f.datos.add('sin rutinas activas tras crear'); if (process.env.DBGW) console.log('WIZ', a.ev(`JSON.stringify({L:LAYERS.map(l=>l.t+':'+JSON.stringify(l.p).slice(0,300)),M:MODALS.length,txt:(document.querySelector('#layers')||{}).textContent.slice(0,600),eq:S.settings.equip,rut:S.routines.length})`)); }
  };
  rutinas();

  let peso = p.peso, cintura = Math.round(p.peso * 0.6 + p.alto * 0.15), intentos = 0, sesionesUI = 0, maxSes = 0;
  for (let dia = 0; dia < DIAS; dia++) {
    const b0 = T0 + dia * D; a.w.__T = Math.max(a.w.__T, b0);
    const dow = new Date(b0).getUTCDay();
    // Auditoría 1.13 (AUDIT=1): cada 3 días, el mismo dato en pantallas distintas tiene que coincidir y no hay porcentajes imposibles
    if (process.env.AUDIT && dia % 3 === 2) try {
      const c = JSON.parse(a.ev(`(()=>{ try{ const C=typeof mpCalc==='function'?mpCalc():null, d=C&&C.dias[dayKey()], x=C&&C.semanas[C.semanas.length-1];
        return JSON.stringify({anillo:Math.round(waterToday()), mp:d?Math.round(d.agua):null, liga:x&&x.media?Math.round((x.pts/x.media-1)*100):null, pts:d?d.total:0}); }catch(e){ return JSON.stringify({err:String(e.message)}); } })()`));
      if (c.err) f.datos.add('auditoría: error al calcular · ' + c.err);
      else {
        if (c.mp != null && c.mp !== c.anillo) f.datos.add(`auditoría: agua de Mi PandarIA ${c.mp} ≠ anillo ${c.anillo}`);
        if (c.liga != null && c.liga >= 1000) f.datos.add(`auditoría: Liga ${c.liga} % (semana con media muy baja)`);
        if (c.pts > 400) f.datos.add(`auditoría: ${c.pts} puntos en un día`);
      }
    } catch (e) {}
    try {
      // veterano: llega con 3 años de historia (más de 1.000 entrenos, pesajes, diario y ayunos) para ver velocidad y tamaño de los datos
      if (dia === 0 && p.veterano) {
        a.ev(`(()=>{ const r=S.routines.find(r=>!r.archived); const now=Date.now(); const n=nut(); n.diario=n.diario||{}; n.fast.history=n.fast.history||[];
          for (let i=0;i<1100;i++){ const end=now-(i+1)*Math.round(DAY*0.95)-3600e3; S.sessions.unshift({id:'v'+i,routineId:r?r.id:'x',routineName:r?r.name:'Viejo',start:end-3600e3,end,intensity:6+(i%3),vol:4000+(i%50)*20,
            items:r?r.items.slice(0,6).map(it=>({exId:it.exId,uid:it.uid,sets:(it.sets||[]).map(x=>({t:x.t,kg:+x.kg||20+(i%10),reps:+x.reps||10,done:true}))})):[]}); const s0=S.sessions[0]; s0.vol=s0.items.reduce((a,it)=>a+it.sets.filter(x=>x.done&&x.t!=='c').reduce((b,x)=>b+x.kg*x.reps,0),0); }
          S.sessions.sort((x,y)=>x.start-y.start);
          for (let i=0;i<300;i++) S.measures.unshift({id:'vm'+i,date:now-(i+1)*3.5*DAY,peso:+(S.profile.weight||75)+(i%7)*0.2});
          S.measures.sort((x,y)=>x.date-y.date);
          for (let i=1;i<=900;i++){ const k=diaMenos(i); n.diario[k]=[{id:'vd'+i,fid:'01077',n:'Leche',gr:250,m:'desayuno',k:150,p:8,c:12,g:8,t:now-i*DAY},{id:'ve'+i,fid:'05062',n:'Pollo',gr:180,m:'almuerzo',k:300,p:40,c:0,g:12,t:now-i*DAY}]; }
          for (let i=0;i<300;i++){ const e=now-(i+1)*3*DAY; n.fast.history.push({start:e-16*3600e3,end:e,goalH:16,ok:true}); }
          n.fast.history.sort((x,y)=>x.start-y.start); save(true); render(); })()`);
        erroresDe('veterano');
      }
      if (p.veterano && dia % 30 === 0) { const kb = a.ev(`Math.round(((localStorage.getItem('pandaria-fit-v1')||'').length)/1024)`); (f.cuenta.kbVeterano = f.cuenta.kbVeterano || []).push(kb);
        if (kb > 4300) f.datos.add(`veterano: los datos ocupan ${kb} KB, cerca del límite de ~5 MB del navegador (día ${dia})`); }
      // Auditoría 2: cada semana, el oráculo recalcula aparte las cifras y comprueba todas las reglas de salud que le tocan
      // Auditoría 4: un día (entre el 30 y el 69, y otra vez un año después) prueba los botones que le tocaron
      if (DIAS >= 60 && !process.env.SIN_ACCIONES && (dia === Math.min(DIAS - 1, 30 + (p.i + SEM) % 40) || dia === 30 + (p.i + SEM) % 40 + 365)) { limpiar();
        const todas = JSON.parse(a.ev(`JSON.stringify(Object.keys(A).filter(k=>typeof A[k]==='function').sort())`)), mias = accionesDe(todas, p.i);
        const ra = probarAcciones(a, mias, RUTAS); (f.cuenta.accTocadas = f.cuenta.accTocadas || []).push(...ra.tocadas); (f.cuenta.accDirectas = f.cuenta.accDirectas || []).push(...ra.directas); ra.errores.forEach(e => f.errores.add(`acciones › ${e.slice(0, 260)}`)); a.errores.splice(0); limpiar(); }
      if (dia % 7 === 3) { limpiar(); const o = JSON.parse(a.ev(oraculoJS({ raros: p.datosRaros }))); f.oraculo += o.n; o.numeros.forEach(x => f.numeros.add(x)); o.reglas.forEach(x => f.reglas.add(x)); erroresDe('oráculo'); }
      // cambios de vida
      for (const [k, v] of p.eventos[dia] || []) {
        limpiar();
        if (k === 'meta') { st.meta = v; a.ev(`nut().goal='${goalN(v)}'; save(true);`); rutinas(); }
        if (k === 'lesion+') { if (!st.les.includes(v)) st.les.push(v); a.ev(`S.profile.injuries=${JSON.stringify(st.les)}; save(true);`); rutinas(); }
        if (k === 'lesion-') { st.les = [...p.les]; a.ev(`S.profile.injuries=${JSON.stringify(st.les)}; save(true);`); }
        if (k === 'premium') { st.premium = v; a.ev(`window.isPremium=()=>${v}; render();`); }
        if (k === 'lang') { st.lang = v; a.ev(`S.settings.lang='${v}'; save(true); render();`); }
        if (k === 'mini') { st.mini = v; a.ev(`S.settings.ui='${v ? 'mini' : 'completa'}'; save(true); render();`); }
        if (k === 'equipo') { st.equipo = v; a.ev(`S.settings.equip=${EQ[v]}; save(true);`); rutinas(); }
        if (k === 'parto') { st.embarazo = false; a.ev(`delete S.profile.embarazo; save(true); render();`); }
        if (k === 'ayuno') { st.ayuno = v; a.ev(`const ff=nut().fast; ${v ? `ff.screened=true; ff.plan='${v}';` : `delete ff.active; ff.plan=null;`} save(true);`); }
        if (k === 'animo') st.animo = v;
        if (k === 'viaje') st.viaje = v;
        if (k === 'unit') a.ev(`S.settings.unit='${v}'; save(true); render();`);
        if (k === 'embarazo') { st.embarazo = true; a.ev(`S.profile.embarazo=true; ${p.i % 2 === 0 ? "S.profile.etapa='emb'; S.profile.embIni=Date.now()-10*7*864e5;" : ''} save(true); render();`); } // auditoría 3: la mitad indica la semana (regla nut.embarazo); la otra mitad solo marca la casilla
        if (k === 'nace') { /* sigue marcado: «embarazada o dando el pecho» cubre la lactancia */ st.lactancia = true; if (p.i % 2 === 0) a.ev(`S.profile.etapa='lac'; S.profile.lacIni=Date.now(); S.profile.lacExc=${p.i % 4 === 0}; delete S.profile.embIni; save(true);`); }
        if (k === 'finLactancia') { st.embarazo = false; st.lactancia = false; a.ev(`delete S.profile.embarazo; if (S.nutri&&S.nutri.salud) delete S.nutri.salud.embarazo; save(true); render();`); }
        if (k === 'caducaEnEntreno') st.caduca = true;
        if (k === 'telefono') { // cambiar de teléfono: copia completa → teléfono nuevo (app vacía) → restaurar → todo idéntico
          const txt = a.ev(`datosCompletosJSON()`), huella = a.ev(`JSON.stringify({ses:S.sessions.map(s=>s.id+':'+s.end).join(), med:S.measures.length, rut:S.routines.map(r=>r.id+':'+r.items.length).join(), dia:Object.entries(nut().diario||{}).filter(([k,x])=>x&&x.length).map(([k,x])=>k+':'+x.length).join(), ay:((nut().fast||{}).history||[]).length, uni:S.settings.unit, lang:S.settings.lang})`);
          try { const b = await abrirApp({ t0: a.w.__T, seed: 99 }); b.ev(`window.__txt=${JSON.stringify(txt)}`); b.ev(`importText(window.__txt); const bb=[...document.querySelectorAll('#modals [data-a="cbm"]')].pop(); if (bb) bb.click();`); await confirmarNativo(b); b.avanzar(1500);
            const h2 = b.ev(`JSON.stringify({ses:S.sessions.map(s=>s.id+':'+s.end).join(), med:S.measures.length, rut:S.routines.map(r=>r.id+':'+r.items.length).join(), dia:Object.entries(nut().diario||{}).filter(([k,x])=>x&&x.length).map(([k,x])=>k+':'+x.length).join(), ay:((nut().fast||{}).history||[]).length, uni:S.settings.unit, lang:S.settings.lang})`);
            if (h2 !== huella) { const A1 = JSON.parse(huella), B1 = JSON.parse(h2); f.datos.add(`teléfono nuevo: la copia restaurada no es idéntica en ${Object.keys(A1).filter(k => A1[k] !== B1[k]).join(', ')} (día ${dia})`); }
            b.errores.forEach(e => f.errores.add('teléfono nuevo: ' + e.slice(0, 160))); (f.cuenta.telefono = f.cuenta.telefono || []).push(dia); try { b.w.close(); } catch (e) {} }
          catch (e) { f.errores.add('teléfono nuevo: ' + String(e.message).slice(0, 160)); }
        }
        if (k === 'trampa') { // adelanta la hora del teléfono 2 días, suma agua y una actividad, y vuelve a la hora real
          const t0 = a.w.__T, mp0 = a.ev(`(()=>{ try{ const m=mpCalc(); return String(m&&m.total); }catch(e){ return 'x'; } })()`);
          a.w.__T = t0 + 48 * H; a.ev(`A.water(500); A.water(500);`); a.ev(`S.sessions.push({id:'trampa'+Date.now(),routineId:'__cardio',routineName:'Cardio',start:Date.now()-1800e3,end:Date.now(),intensity:6,items:[],vol:0,cardio:{min:30}}); save(true);`);
          a.w.__T = t0 + 60000; a.ev(`render()`);
          const fut = a.ev(`S.sessions.filter(s=>s.end>Date.now()+3600e3).length + Object.keys(nut().water||{}).filter(k=>k>dayKey()).length`);
          const mp1 = a.ev(`(()=>{ try{ const m=mpCalc(); return String(m&&m.total); }catch(e){ return 'x'; } })()`);
          if (fut && mp1 !== mp0) f.reglas.add(`Mi PandarIA: con la hora del teléfono adelantada, datos «del futuro» cambian los puntos (${mp0} → ${mp1}) (día ${dia})`);
          (f.cuenta.trampas = f.cuenta.trampas || []).push(fut);
        }
        erroresDe(`evento ${k}`);
      }
      if (p.saludApp && dia % 3 === 1) { a.w.__T = Math.max(a.w.__T, b0 + 0.5 * H); a.ev(`try{ window.PF_wk && PF_wk.hcWorkouts(Date.now()); }catch(e){ window.__hcErr=String(e); }`); for (let k = 0; k < 6; k++) await new Promise(z => setImmediate(z)); a.avanzar(2000); for (let k = 0; k < 4; k++) await new Promise(z => setImmediate(z)); if (process.env.DBGHC) console.log('HC', dia, a.ev(`JSON.stringify({ext:S.sessions.filter(x=>x.ext).length, vistos:(S.hkVistos||[]).length, hc:(({on,wk,wkPerm,wkDesde,wkUlt})=>({on,wk,wkPerm,wkDesde,wkUlt}))(S.settings.hc||{}), prem:isPremium()})`)); const he = a.ev(`window.__hcErr||''`); if (he) { f.errores.add('entrenos de Salud/Health Connect: ' + he); a.ev(`window.__hcErr=''`); } a.ev(`MODALS.length&&MODALS.some(m=>/entrenos de|workouts from|treinos do/i.test(JSON.stringify(m)))&&(MODALS.length=0,renderModals())`); erroresDe('entrenos de otras apps'); }
      const activo = !(p.constancia === 'abandona' && dia > 120 && dia < 300) && !(p.constancia === 'temporadas' && Math.floor(dia / 60) % 2 === 1) && !(p.pausaDesde && dia >= p.pausaDesde && dia < p.pausaHasta);
      const prob = { alta: 0.85, media: 0.6, baja: 0.3, abandona: 0.8, temporadas: 0.8 }[p.constancia];
      const rapido = process.env.RAPIDO && dia >= +process.env.RAPIDO && dow !== 1; // años siguientes: 6 de cada 7 días sin pantallas (los lunes, completos)
      if (activo && rapido) {
        a.w.__T = b0 + 3 * H; for (let k = 0; k < 3; k++) a.ev(`A.water(${[250, 330, 500][k]})`);
        if (p.comida !== 'nada' && r() < 0.7) a.ev(`(()=>{ const f=alimGet('05062'), k=dayKey(), n=nd(); const it=Object.assign(alimMac(f,180),{id:uid(),fid:'05062',n:f.n,gr:180,m:'almuerzo',t:Date.now()}); n.diario[k]=(n.diario[k]||[]).concat([it]); save(); })()`);
        a.w.__T = b0 + 11 * H;
        if (!p.noEntrena && a.ev(`!!(S.plan&&S.plan.days.includes(new Date().getDay()))`) && r() < prob) {
          const ok = a.ev(`(()=>{ try{ const x=nextInPlan(); if (!x||!x.r) return 0; const it=x.r.items.map(i=>{ const o=activeItemFrom(i,x.r); o.uid=uid(); o.sets.forEach(s=>{ s.kg=s.sk??s.tk??null; s.reps=s.sr??s.tr??null; s.time=s.st??s.tt??null; s.done=true; }); return o; }); S.sessions.push({id:uid(),routineId:x.r.id,routineName:x.r.name,start:Date.now()-50*60000,end:Date.now(),intensity:7,items:it,prs:[]}); save(); return 1; }catch(e){ return String(e); } })()`);
          if (ok !== 1 && ok !== 0) f.errores.add('entreno rápido: ' + ok); else if (ok) { sesionesUI++; misIds.push(a.ev(`(S.sessions[S.sessions.length-1]||{}).id+'|'+(S.sessions[S.sessions.length-1]||{}).routineId`)); }
        }
        erroresDe('día rápido');
      }
      if (activo && !rapido) {
        // check-in
        if (r() < 0.5) { a.ev(`A.checkinHoy()`); a.avanzar(200);
          for (const k of ['sleep', 'energy', 'sore', 'mood']) { const bajo = (k === 'mood' && st.animo === 'bajo') || (k === 'sleep' && p.sueno === 'poco'); a.tocar('ckhSet', `${k}|${bajo ? (r() < 0.75 ? 0 : 1) : 1 + Math.floor(r() * 2)}`); }
          const bt = a.w.document.querySelector('#modals .btn.pri[data-a="cbm"]'); if (bt) bt.click(); a.avanzar(200); limpiar(); }
        // agua
        for (let k = 0; k < 2 + Math.floor(r() * 4); k++) { a.w.__T = b0 + (1 + k * 2) * H; a.ev(`A.water(${[200, 250, 330, 500][Math.floor(r() * 4)]})`); }
        // comidas
        if ((p.comida !== 'nada' || (p.pocoDesde && dia >= p.pocoDesde && dia < p.pocoHasta)) && (r() < 0.8 || (p.pocoDesde && dia >= p.pocoDesde && dia < p.pocoHasta))) { a.w.__T = b0 + 5 * H; const fac = p.pocoDesde && dia >= p.pocoDesde && dia < p.pocoHasta ? 0.3 : p.comida === 'poco' ? 0.4 : p.comida === 'mucho' ? 1.8 : 1;
          a.ev(`(()=>{ const n=nd(), k=dayKey(), L=[['20038',70,'desayuno'],['01077',250,'desayuno'],['09040',120,'desayuno'],['05062',180,'almuerzo'],['20045',200,'almuerzo'],['04053',10,'almuerzo'],['01116',125,'merienda'],['15121',120,'cena'],['16070',200,'cena'],['18069',60,'cena']];
            const add=L.filter(()=>Math.random()<0.7).map(([id,gr,m])=>{ const f=alimGet(id); return Object.assign(alimMac(f,gr*${fac}*(0.8+Math.random()*0.5)),{id:uid(),fid:id,n:f.n,gr:Math.round(gr*${fac}),m,t:Date.now()}); });
            n.diario[k]=(n.diario[k]||[]).concat(add); save(); diarioAdded(k,add); })()`); }
        // 2.0 (Batería 4): recetas, ficha, diario, Mi despensa, consejos, biblioteca y guía, con su oráculo de seguridad (tests/sim/b4.mjs).
        // Avanzados cada 4 días, promedio cada 7 y simples cada 14; B4=0 lo apaga
        { const B4C = p.nivelUso === 'avanzado' ? 4 : p.nivelUso === 'simple' ? 14 : 7;
          if (process.env.B4 !== '0' && !htmlVieja && dia % B4C === (p.i % B4C)) { a.w.__T = b0 + 6 * H; await usarB4({ a, p, st, r, f, erroresDe, limpiar, raro, reg, dia }); } }
        // ayuno: termina a mediodía y empieza a las 20 h
        if (st.ayuno && st.ayuno !== '5:2') { a.w.__T = b0 + 5 * H; a.ev(`if (nut().fast.active) A.fastEndNow();`); a.avanzar(500); limpiar(); }
        // 1.13.2: en el editor de la rutina cambia un ejercicio a la otra unidad (kg ↔ lb, también los de lastre), escribe el peso
        // de la primera serie en esa unidad con la coma de su región y guarda; se comprueba lo guardado en kg
        if (p.i % 5 === 2 && dia % 45 === 10 && !a.ev(`!!S.active`)) {
          a.w.__T = b0 + 8 * H; limpiar();
          const ed = JSON.parse(a.ev(`(()=>{ const r=S.routines.find(r=>!r.archived&&r.items.some(it=>exUnitOpt(it.exId)&&getEx(it.exId).mode==='p')); if(!r) return 'null';
            A.editRoutine(r.id); const it=edP().draft.items.find(it=>exUnitOpt(it.exId)&&getEx(it.exId).mode==='p'); exUnitOpt(it.exId).fn(); refreshTop();
            return JSON.stringify({rid:r.id, uid:it.uid, ex:it.exId, u:exUnit(it.exId), dec:typeof decSep==='function'?decSep():'.'}); })()`));
          if (ed) {
            const kgObj = 20 + Math.round(r() * 60), vis = ed.u === 'lb' ? Math.round(kgObj * 2.20462 * 2) / 2 : kgObj + 0.5, txt = String(vis).replace('.', ed.dec);
            const diag = a.ev(`(()=>{ const i=document.querySelector('[data-in="edSet"][data-u="${ed.uid}"][data-i="0"][data-f="kg"]'); if(!i){ const d0=edP()&&edP().draft, x=d0&&d0.items.find(x=>x.uid==='${ed.uid}'), el=document.querySelectorAll('[data-in="edSet"]').length, mio=document.querySelectorAll('[data-u="${ed.uid}"]').length; return 'sin casilla, series '+(x?x.sets.length:'?')+' tipos '+(x?x.sets.map(s=>s.t).join(''):'')+' casillas '+el+' del ejercicio '+mio+' items '+(d0?d0.items.length:0)+' capas '+LAYERS.map(l=>l.t).join(); } i.value='${txt}'; i.dispatchEvent(new Event('input',{bubbles:true})); const d=edP()&&edP().draft, di=d&&d.items.find(x=>x.uid==='${ed.uid}'); A.saveEditor(); return 'borrador '+(di&&di.sets[0]?di.sets[0].kg:'?')+', capas '+LAYERS.map(l=>l.t).join()+', modales '+MODALS.length; })()`); a.avanzar(800);
            const g = a.ev(`(()=>{ const r=findR('${ed.rid}'); const it=r&&r.items.find(x=>x.uid==='${ed.uid}'); return it&&it.sets[0]?it.sets[0].kg:null; })()`), esp = ed.u === 'lb' ? vis / 2.20462 : vis;
            if (g == null || Math.abs(g - esp) > 0.05) f.datos.add(`editor de rutina: escribió «${txt}» ${ed.u} en ${ed.ex} y quedó ${g} kg (esperado ${esp.toFixed(2)}) · día ${dia} [${String(diag).replace(/\d+/g, '#')}]`);
            (f.cuenta.editorUnidad = f.cuenta.editorUnidad || []).push(dia);
          }
          limpiar(); erroresDe('editor de rutina kg/lb');
        }
        // entreno
        const toca = a.ev(`!!(S.plan&&S.plan.days.includes(new Date().getDay()))`);
        if (!p.noEntrena && (toca || (p.doble && r() < 0.3)) && r() < prob) {
          for (let vez = 0; vez < (p.doble && r() < 0.4 ? 2 : 1); vez++) {
            // 10 dic: antes de empezar se dejan terminar las órdenes pendientes de lo tocado antes (una hoja ejecuta su opción al cerrarse;
            // si no, saltaba en medio de este entreno y arrancaba otro, p. ej. con el modo viaje ya elegido)
            a.w.__T = b0 + (p.nocturno ? 16 : 10 + vez * 6) * H; a.monotono(); limpiar(); a.avanzar(800); limpiar();
            if (p.cardio && (p.soloCardio || r() < 0.4)) { // cardio ahora, de verdad, con su temporizador
              a.ev(`try{ A.cardioAhora && A.cardioAhora(); }catch(e){}`); a.avanzar(300);
              const cb = a.w.document.querySelector('#modals .btn.pri[data-a="cbm"], #layers .layer:last-child .btn.pri[data-a]'); if (cb) { cb.click(); a.avanzar(300); }
              a.avanzar(25 * 60000); a.ev(`(document.querySelector('#modals .btn.pri[data-a="cbm"]')||{click(){}}).click()`); a.avanzar(500); limpiar(); erroresDe('cardio'); continue;
            }
            const rid = a.ev(`(()=>{ const x=nextInPlan(); return x&&x.r?x.r.id:''; })()`);
            if (!rid) continue;
            const activoPrevio = a.ev(`S.active?S.active.routineId+'@'+S.active.start:''`);
            if (st.viaje) a.ev(`S.settings.viajeEq='pc'; WK_VIAJE={rid:'${rid}',eq:'pc',t:Date.now()};`);
            if (process.env.DBGV && st.viaje) a.ev(`(()=>{ let v=S.active; Object.defineProperty(S,'active',{configurable:true,get(){return v;},set(x){ if (x&&!v) window.__swStack=(new Error()).stack.split('\\n').slice(1,8).join(' | '); v=x; }}); })()`);
            a.tocar('startWorkout', rid); a.avanzar(300); intentos++;
            if (process.env.DBGV && st.viaje) console.log('VJSTACK', dia, a.ev(`window.__swStack||''`).slice(0,900));
            for (let k = 0; k < 5; k++) {
              const sc = a.ev(`(document.querySelector('#modals .scrim:last-child')||{}).textContent||''`); if (!sc) break; if (process.env.DBGV && st.viaje) console.log('VJ', dia, k, sc.slice(0,160).replace(/\s+/g,' '), a.ev(`S.active?S.active.routineId:''`));
              if (/Cómo sigue tu molestia|How is your discomfort|Como está seu incômodo/.test(sc)) { const nb = [...a.w.document.querySelectorAll('#modals .scrim:last-child button')].filter(x => /^\d+$/.test(x.textContent.trim())); if (nb.length) { nb[Math.floor(r() * nb.length)].click(); a.avanzar(200); } const ok = [...a.w.document.querySelectorAll('#modals .scrim:last-child button')].find(x => /^(Entendido|Got it|Entendi|Cerrar|Close|Fechar)$/.test(x.textContent.trim())); if (ok) { ok.click(); a.avanzar(200); } continue; }
              const emp = [...a.w.document.querySelectorAll('#modals .btn.pri[data-a="cbm"]')].find(x => /^(Empezar|Start|Começar|Iniciar|Entrenar|Train|Treinar|Seguir|Continue|Continuar)/.test(x.textContent.trim()));
              // tras contar la molestia, la app responde con el semáforo (verde, amarillo o rojo: «bajar la carga un 25 %»): se acepta y sigue
              const sem = !emp && /^(Verde|Amarillo|Rojo|Green|Yellow|Red|Vermelho|Amarelo)\b|^¡?(Intervalos completados|Intervals complete|Intervalos concluídos)/.test(sc.trim()) ? a.w.document.querySelector('#modals .scrim:last-child .btn.pri[data-a="cbm"]') : null;
              if (sem) { sem.click(); a.avanzar(300); (f.cuenta.semaforo = f.cuenta.semaforo || []).push(dia); continue; }
              if (emp) { emp.click(); a.avanzar(200); } else break;
            }
            if (st.viaje && !a.ev(`!!S.active`) && !a.ev(`/material|equipment|equipamento|rutina primero|routine first|rotina primeiro/i.test((document.querySelector('.toast')||{}).textContent||'')`)) f.datos.add(`modo viaje: no empezó el entreno ni avisó (día ${dia}) · ${a.ev(`LAYERS.map(l=>l.t).join(',')+' | '+((document.querySelector('#modals .scrim:last-child')||{}).textContent||'').slice(0,120)+' | '+[...document.querySelectorAll('.toast')].map(t=>t.textContent).join('/').slice(0,100)`)}`);
            if (!a.ev(`!!S.active`)) { limpiar(); continue; }
            // 12 dic (bugs de Eddy que la simulación no veía): entrar por la actividad en vivo, la notificación o un widget con el
            // entreno en marcha. Tiene que volver al MISMO entreno, con una sola pantalla de entreno y sin preguntar nada.
            if (r() < 0.35) { const ini = a.ev(`S.active.start`), url = elegir(['pandariafit://entreno/vivo', 'pandariafit://entreno', 'pandariafit://entreno?rid=' + rid]);
              // 13 dic (semilla 17): a veces sin enlace y con el teléfono bloqueado mucho rato (25 min, el descanso ya terminó): al volver sigue el mismo entreno
              const bloq = r() < 0.3; a.aviso('pause'); a.avanzar(bloq ? 25 * 60000 : r() < 0.5 ? 40000 : 4 * 60000); if (!bloq) a.aviso('appUrlOpen', { url }); a.aviso('resume'); if (bloq) a.avanzar(1500);
              // 13 dic (semilla 18, Eddy: «todas las acciones de widgets y actividades en vivo»): además, 1 a 3 toques más desde fuera
              // con el entreno en marcha: otros widgets, botones de la actividad en vivo, toques guardados de los widgets, en Android
              // los botones de las notificaciones y en iPhone con reloj, órdenes del Apple Watch
              for (let k = 1 + Math.floor(r() * 3); k > 0; k--) { const x = r();
                if (x < 0.25) a.aviso('appUrlOpen', { url: elegir(['pandariafit://agua/vaso', 'pandariafit://ayuno', 'pandariafit://mipandaria', 'pandariafit://historial', 'pandariafit://comida', 'pandariafit://premium', 'pandariafit://rutinas', 'pandariafit://ayuno/empezar']) });
                else if (x < 0.5) a.aviso('nativeAction', { action: elegir(['setdone', 'plus30', 'skip', 'widgetAction']) });
                else if (x < 0.65) { a.ev(`window.pfWidgetApply && window.pfWidgetApply(${JSON.stringify([elegir([{ type: 'water', ml: 250 }, { type: 'wundo' }, { type: 'fstart' }, { type: 'fastStart' }, { type: 'fend' }, { type: 'chk', k: 'energy', v: 2 }])])})`); a.avanzar(800); }
                else if (!IOS) a.aviso('localNotificationActionPerformed', { actionId: elegir(['w250', 'faststart', 'tap', 'tap']), notification: { extra: { go: elegir(['workout', 'water', 'fast', 'mp', 'report']) } } });
                else if (a.ev(`!!(window.__WL&&window.__WL.mensaje)`)) { const o = JSON.parse(a.ev(`JSON.stringify((()=>{ const it=S.active&&S.active.items.find(i=>i.sets.some(s=>!s.done)); return it?{uid:it.uid,i:it.sets.findIndex(s=>!s.done)}:{}; })())`));
                  const m = elegir([Object.assign({ c: 'hecha' }, o), { c: 'mas30' }, { c: 'saltarDescanso' }, { c: 'agua', ml: 250 }, Object.assign({ c: 'anadirSerie' }, o), { c: 'hola' }, { c: 'empezar', rid }]);
                  a.ev(`window.__WL.mensaje({m:${JSON.stringify(JSON.stringify(m))}})`); a.avanzar(1500); } }
              const E = JSON.parse(a.ev(`JSON.stringify({ini:S.active&&S.active.start, wk:LAYERS.filter(l=>l.t==='workout').length, dom:document.getElementById('layers').children.length, ly:LAYERS.length, md:(document.getElementById('modals')||{}).textContent||''})`));
              (f.cuenta.entradas = f.cuenta.entradas || []).push(dia);
              if (E.ini !== ini) f.errores.add(`entrada nativa (${url}) con el entreno en marcha: cambió el entreno (día ${dia})`);
              if (E.wk !== 1 || E.dom !== E.ly) f.errores.add(`entrada nativa (${url}): ${E.wk} pantallas de entreno, ${E.dom} en pantalla para ${E.ly} (día ${dia})`);
              // (una ventana normal del entreno, como «¡Intervalos completados!» si la clase terminó en segundo plano, no cuenta)
              if (/Cómo llegas hoy|How are you (feeling )?today|Como você chega hoje|Ya tienes un entreno en curso|You already have a workout|Você já tem um treino/i.test(E.md)) f.errores.add(`entrada nativa (${url}) con el entreno en marcha: se abrió una ventana: «${E.md.trim().slice(0, 80)}» (día ${dia})`);
              a.ev(`while(MODALS.length) closeModal();`); }
            if (st.viaje && !a.ev(`!!S.active.viaje`)) f.datos.add(`modo viaje activado pero el entreno empezó normal (día ${dia}) · ${a.ev(`JSON.stringify({rid:'${rid}', act:S.active.routineId, previo:'${activoPrevio}', vj:WK_VIAJE, dt:WK_VIAJE?Date.now()-WK_VIAJE.t:null})`)}`);
            if (st.viaje) (f.cuenta.viajes = f.cuenta.viajes || []).push([dia, a.ev(`(S.active.viaje||{}).n||0`)]);
            // 1.11: rutinas de yoga, pilates o movilidad → clase guiada en pantalla completa (se deja correr el reloj, con pausas, saltos y «Hecho»)
            a.avanzar(800); const guiada = a.ev(`LAYERS.some(l=>l.t==='guiado')`);
            if (guiada) {
              a.ev(`window.__voz=[]; if (!window.__spk){ window.__spk=1; const s0=speak; speak=function(t){ (window.__voz=window.__voz||[]).push(String(t)); }; }`);
              // 17 dic (bloque 1, semilla 40): una clase con posturas largas (más de 9 min cada una) dura más de 1 h y la prueba la cortaba
              // a medias con la clase todavía avanzando. Ahora espera lo que dura la clase entera (con margen para pausas y +15 s).
              const durClase = +a.ev(`GUI?GUI.pasos.slice(GUI.k).reduce((t,p)=>t+p.dur+p.rest,0):0`) || 0;
              const tope = Math.min(6000, Math.max(900, Math.ceil(durClase / 4 * 1.3) + 100));
              let n = 0, saltos = 0, aMano = 0;
              while (n++ < tope && a.ev(`!!(S.active && LAYERS.some(l=>l.t==='guiado'))`)) {
                const x = r();
                if (x < 0.02) { a.tocar('guiPausa'); a.avanzar(15000); a.tocar('guiPausa'); }
                else if (x < 0.05) { a.tocar('guiSaltar'); saltos++; }
                else if (x < 0.07) a.tocar('guiAdj', '15');
                else if (x < 0.6 && a.ev(`!!document.querySelector('[data-a=guiHecho]')`)) { a.tocar('guiHecho'); aMano++; }
                a.avanzar(4000);
              }
              const g = JSON.parse(a.ev(`JSON.stringify({sigue:LAYERS.some(l=>l.t==='guiado'), act:!!S.active, voz:window.__voz||[], ex:S.active?[...new Set(S.active.items.map(i=>i.exId))]:[], hechas:S.active?S.active.items.reduce((n,it)=>n+it.sets.filter(s=>s.done).length,0):0,
                kg:S.active?S.active.items.filter(it=>['yoga','estiramiento','movilidad','pilates'].includes(getEx(it.exId).pat)).flatMap(it=>it.sets.filter(s=>s.done&&+s.kg>0).map(s=>it.exId+':'+s.kg)):[],
                desc:Object.fromEntries((S.active?[...new Set(S.active.items.map(i=>i.exId))]:[]).filter(id=>GUI_VOZ[id]).map(id=>[id,(window.__voz||[]).filter(v=>v.includes(guiDesc(id))).length]))})`));
              if (g.sigue) f.errores.add(`clase guiada que no termina sola (día ${dia}) · ${a.ev(`JSON.stringify(GUI?{k:GUI.k,n:GUI.pasos.length,fase:GUI.fase,pausa:!!GUI.paused,quedan:Math.round(guiLeft()),dur:GUI.dur}:{gui:null})+' capas:'+LAYERS.map(l=>l.t).join(',')+' modales:'+MODALS.length+' viaje:'+!!(S.active&&S.active.viaje)`)}`);
              if (!g.hechas && !(saltos && saltos >= g.ex.length)) f.datos.add(`clase guiada sin ninguna postura guardada (día ${dia}) · ${g.act ? 'entreno abierto' : 'ya sin entreno abierto (la clase terminó y se cerró)'} · ${g.ex.length} ejercicios · ${g.voz.length} frases de voz · ${saltos} saltos`); // 26 dic: si la persona saltó todas las posturas, no guardar ninguna es lo correcto. 20 dic (ronda 3): con S.active nulo la cuenta sale 0 aunque se guardaran
              if (g.kg.length) f.ciencia.add('kilos sugeridos en posturas de yoga/pilates: ' + g.kg.slice(0, 3).join(', '));
              const dos = Object.entries(g.desc).filter(([, n]) => n > 1).map(([id]) => id); if (dos.length) f.datos.add('la voz explicó dos veces la misma postura en una clase: ' + dos.join(', '));
              const nunca = Object.entries(g.desc).filter(([, n]) => n === 0).length; (f.lento.guiada = f.lento.guiada || []).push([dia, g.hechas, g.voz.length, nunca]);
              if (!g.voz.some(v => /Siguiente|Next|Próxim/.test(v)) && g.hechas > 2 && aMano + saltos < g.hechas * .6) f.datos.add(`clase guiada sin aviso de la siguiente postura (día ${dia})`);
              erroresDe('clase guiada');
            }
            const sets = guiada ? [] : JSON.parse(a.ev(`JSON.stringify(S.active.items.flatMap(it=>it.sets.map((s,i)=>({u:it.uid,i,m:getEx(it.exId).mode,kg:s.kg??s.sk??s.tk,reps:s.reps??s.sr??s.tr}))))`));
            const ui = intentos % (+process.env.UICADA || 3) === 1; // 1 de cada 3 entrenos serie a serie en pantalla; el resto se marcan y se terminan
            if (!ui && !guiada) a.ev(`S.active.items.forEach(it=>it.sets.forEach(s=>{ if (Math.random()<0.95){ if (s.kg==null&&s.sk!=null) s.kg=s.sk; if (s.reps==null&&s.sr!=null) s.reps=s.sr; if (s.time==null&&s.st!=null) s.time=s.st; s.done=true; } }))`);
            // 1.13.2 (pedido de Eddy): kilos o libras por ejercicio. 1 de cada 5 personas cambia a veces un ejercicio de peso (o con lastre)
            // a la otra unidad desde el menú ⋯ del entreno y escribe el peso en la casilla, en esa unidad y con la coma de su región.
            const exLbUid = ui && !guiada && p.i % 5 === 2 && r() < 0.5 ? a.ev(`(()=>{ const it=S.active.items.find(it=>exUnitOpt(it.exId)); if(!it) return ''; exUnitOpt(it.exId).fn(); return it.uid; })()`) : '';
            if (exLbUid) (f.cuenta.exUnidad = f.cuenta.exUnidad || []).push(dia);
            for (const s of ui ? sets : []) {
              if (r() < 0.05) continue;
              if (s.u === exLbUid && s.m === 'p' && s.kg > 0 && !p.datosRaros && a.ev(`(render(), !!document.querySelector('[data-in="wk"][data-u="${s.u}"][data-i="${s.i}"][data-f="kg"]'))`)) { // solo si la casilla está en pantalla // la escribe en pantalla, como lo haría la persona
                const u = a.ev(`exUnit(wkItem('${s.u}').exId)`), vis = u === 'lb' ? Math.round(s.kg * 2.20462 * 2) / 2 : Math.round(s.kg * 4) / 4;
                const dec = a.ev(`typeof decSep==='function'?decSep():'.'`), txt = String(vis).replace('.', dec);
                a.ev(`(()=>{ render(); const i=document.querySelector('[data-in="wk"][data-u="${s.u}"][data-i="${s.i}"][data-f="kg"]'); if(!i) return; i.value='${txt}'; i.dispatchEvent(new Event('input',{bubbles:true})); })()`);
                const g = a.ev(`wkItem('${s.u}').sets[${s.i}].kg`), esp = u === 'lb' ? vis / 2.20462 : vis;
                if (g == null || Math.abs(g - esp) > 0.05) f.datos.add(`kilos/libras por ejercicio: escribió «${txt}» ${u} y se guardó ${g} kg (esperado ${esp.toFixed(2)}) · día ${dia}`);
                const cab = a.ev(`(()=>{ const i=document.querySelector('[data-in="wk"][data-u="${s.u}"][data-i="${s.i}"][data-f="kg"]'); return i?i.value:'(sin casilla)'; })()`);
                if (cab !== '(sin casilla)' && cab !== txt.replace(',', '.')) f.datos.add(`kilos/libras por ejercicio: la casilla muestra «${cab}» tras escribir «${txt}» · día ${dia}`);
                a.tocar('wkCheck', `${s.u}|${s.i}`); a.ev(`document.querySelector('#modals [data-a="cbm"]')&&MODALS.filter(m=>!m.locked).length&&document.querySelector('#modals [data-a="cbm"]').click()`); a.avanzar(3000);
                const g2 = a.ev(`(()=>{ const it=S.active&&wkItem('${s.u}'); return it?it.sets[${s.i}].kg:null; })()`);
                if (g2 != null && Math.abs(g2 - esp) > 0.05) f.datos.add(`kilos/libras por ejercicio: al dar la serie por hecha el peso pasó de ${esp.toFixed(2)} a ${g2} kg («${txt}» ${u}) · día ${dia}`);
                continue;
              }
              const kg = p.datosRaros && r() < 0.03 ? [0, 999, -5][Math.floor(r() * 3)] : s.kg;
              a.ev(`(()=>{ const s=wkItem('${s.u}').sets[${s.i}]; ${s.m === 'p' ? `s.kg=${kg == null ? 'null' : kg}; s.reps=${Math.max(1, (s.reps || 8) - (r() < 0.15 ? 2 : 0))};` : s.m === 'r' ? `s.reps=${Math.max(1, s.reps || 10)};` : `s.time=${s.time || 30};`} })()`);
              if (p.reloj && r() < 0.6 && a.ev(`!!(window.__WL&&window.__WL.mensaje)`)) { // la serie se marca en el Apple Watch (a veces la orden llega tarde)
                const tarde = r() < 0.2 ? 4 + Math.floor(r() * 20) : 0;
                a.ev(`window.__WL.mensaje({m: JSON.stringify({c:'hecha', uid:'${s.u}', i:${s.i}, t: Date.now()/1000 - ${tarde}})})`); a.avanzar(500);
                f.cuenta.relojOrdenes = (f.cuenta.relojOrdenes || 0) + 1;
                // 1.13.2 (auditoría de 500): si la persona metió a propósito un peso absurdo (-5, 0 o 999), la app no deja dar la serie por hecha
                // («los números no pueden ser negativos»): es lo correcto, no un fallo del reloj
                if (kg === s.kg && !a.ev(`!!(S.active && (wkItem('${s.u}')||{sets:[]}).sets[${s.i}] && wkItem('${s.u}').sets[${s.i}].done)`) && a.ev(`!!S.active`)) { f.datos.add(`Apple Watch: una serie marcada en el reloj no quedó hecha en el iPhone (día ${dia})`); }
                if (r() < 0.15) a.ev(`window.__WL.mensaje({m: JSON.stringify({c:'${r() < 0.5 ? 'mas30' : 'saltarDescanso'}', t: Date.now()/1000})})`);
                a.avanzar(3000);
              } else { a.tocar('wkCheck', `${s.u}|${s.i}`); a.ev(`document.querySelector('#modals [data-a="cbm"]')&&MODALS.filter(m=>!m.locked).length&&document.querySelector('#modals [data-a="cbm"]').click()`); a.avanzar(3000); }
            }
            if (r() < 0.04) a.ev(`(()=>{ const it=S.active.items[0]; typeof dolorGuardar==='function'&&dolorGuardar(it.exId, ${3 + Math.floor(r() * 5)}); })()`);
            const olv = p.olvida && r() < 0.3; if (olv) a.w.__T += 5 * H; // se olvidó de terminarlo: lo cierra 5 h después
            if (st.caduca && a.ev(`!!S.active`)) { st.caduca = false; st.premium = false; a.ev(`window.isPremium=()=>false; try{ render(); }catch(e){}`); a.avanzar(500); erroresDe('premium caducado en el entreno'); (f.cuenta.caduca = f.cuenta.caduca || []).push(dia); }
            // 1.14 (prueba de Eddy): en modo viaje se intenta siempre «Actualizar rutina»; la rutina de gimnasio no puede cambiar
            const vjAntes = st.viaje && a.ev(`!!(S.active&&S.active.viaje)`) ? a.ev(`JSON.stringify((findR(S.active.routineId)||{items:[]}).items.map(x=>x.exId))`) : '';
            const vjRid = vjAntes ? a.ev(`S.active.routineId`) : '';
            // 31 dic (Eddy: tras la descarga una rutina se quedó con menos series): a veces se reemplaza un ejercicio en pleno entreno desde su menú ⋯,
            // y al «Guardar y actualizar rutina» ningún ejercicio puede acabar con menos series de trabajo de las que tenía la rutina.
            const nuevaV = !htmlVieja && a.ev(`typeof faseHoy==='function'`), cambia = nuevaV && !guiada && !vjAntes && (dia * 7 + p.i) % 9 === 0, serRid = a.ev(`S.active?S.active.routineId:''`), serie = `JSON.stringify((findR('${serRid}')||{items:[]}).items.map(x=>[x.uid,x.exId,x.sets.filter(s=>s.t!=='c').length]))`;
            const serDet = !nuevaV ? '' : a.ev(`S.active?JSON.stringify({dia:${dia},fase:S.active.fase||'',ahora:faseHoy(findR(S.active.routineId)),prem:premOK(),aj:S.active.ajuste||null,dl:S.deload||null,ini:new Date(S.active.start).toISOString().slice(0,16),hoy:new Date(Date.now()).toISOString().slice(0,16),activo:S.active.items.map(i=>i.exId+':'+i.sets.filter(s=>s.t!=='c').length+(i.quita?'q':'')).join(' ')}):''`); const serAntes = JSON.parse(a.ev(serie)), serFase = a.ev(`S.active?S.active.fase||'':''`); let serCambio = '';
            if (cambia) { serCambio = a.ev(`(()=>{ const it=S.active&&S.active.items.find(x=>!x.warm&&!x.cool&&x.sets.filter(s=>s.t!=='c').length>=2); if (!it) return ''; const n=alternatives(it.exId, S.active.items.map(x=>x.exId))[0]; if (!n) return ''; const de=it.exId; const sh0=sheet, op0=openLayer; let L=null, P=null; try{ sheet=(x,l)=>{ L=l; }; openLayer=(x,p)=>{ P=p; }; A.wkMenu(it.uid); const b=(L||[]).find(x=>x&&x.icon==='swap'&&x.label==='Reemplazar ejercicio'); if (b) b.fn(); }finally{ sheet=sh0; openLayer=op0; } if (!P||!P.onPick) return '?'+(L?'picker':'menu'); P.onPick(n); return de+' → '+n; })()`); a.avanzar(500);
              if (serCambio.startsWith('?')) f.datos.add(`prueba de reemplazar: no encontró ${serCambio.slice(1)}`); else if (serCambio) { (f.cuenta.reemplaza = f.cuenta.reemplaza || []).push([dia, serFase]); a.ev(`S.active.items.forEach(it=>it.sets.forEach(s=>{ if (!s.done&&Math.random()<0.95){ if (s.kg==null&&s.sk!=null) s.kg=s.sk; if (s.reps==null&&s.sr!=null) s.reps=s.sr; if (s.time==null&&s.st!=null) s.time=s.st; s.done=true; } }))`); } }
            a.tocar('wkFinish'); a.avanzar(200);
            if (vjAntes && a.ev(`/data-v="update"/.test((document.getElementById('modals')||{}).innerHTML||'')`)) f.datos.add(`modo viaje: al terminar se ofrece «Actualizar rutina» (día ${dia})`);
            const actualiza = vjAntes || r() < 0.15 || !!serCambio; a.tocar('finDo', actualiza ? 'update' : 'keep'); a.avanzar(1500);
            if (actualiza && nuevaV && !vjAntes && !a.ev(`!!S.active`)) { const D = new Map(JSON.parse(a.ev(serie)).map(x => [x[0], x])); for (const [u, ex, n] of serAntes) { const d = D.get(u); if (d && d[2] < n) f.datos.add(`al actualizar la rutina, ${ex}${d[1] !== ex ? ' → ' + d[1] : ''} pasó de ${n} a ${d[2]} series${serFase === 'descarga' ? ' en semana de descarga' : ' FUERA de descarga' + (serCambio ? '' : ' y sin reemplazar') + ' · ' + serDet}`); } }
            if (vjAntes) { (f.cuenta.viajeFin = f.cuenta.viajeFin || []).push(dia);
              const vjDesp = a.ev(`JSON.stringify((findR('${vjRid}')||{items:[]}).items.map(x=>x.exId))`);
              if (vjDesp !== vjAntes && !a.ev(`!!S.active`)) f.datos.add(`modo viaje: la rutina de gimnasio cambió al terminar (día ${dia})`); }
            if (olv && a.ev(`!!S.active`)) {
              if (!a.ev(`/terminaste|did you finish|horas você terminou/i.test((document.querySelector('#modals')||{}).textContent||'')`)) f.datos.add(`entreno olvidado 5 h: no preguntó la hora de fin (día ${dia})`);
              else { a.ev(`(document.querySelector('#modals .btn.pri[data-a="cbm"]')||{click(){}}).click()`); a.avanzar(1500);
                const min = a.ev(`(()=>{ const s=S.sessions[S.sessions.length-1]; return s?Math.round((s.end-s.start)/60000):-1; })()`);
                if (min > 180) f.datos.add(`entreno olvidado guardado con ${min} min aunque eligió la hora propuesta (día ${dia}) · ${a.ev(`(()=>{ const s=S.sessions[S.sessions.length-1]; return new Date(s.start).toISOString().slice(0,16)+' → '+new Date(s.end).toISOString().slice(0,16)+' · '+s.routineName; })()`)}`);  (f.cuenta.olvidos = f.cuenta.olvidos || []).push([dia, min]); }
            }
            limpiar();
            if (a.ev(`!!S.active`)) { f.datos.add('un entreno no se cerró'); a.ev(`S.active=null`); } else { sesionesUI++; misIds.push(a.ev(`(S.sessions[S.sessions.length-1]||{}).id+'|'+(S.sessions[S.sessions.length-1]||{}).routineId`)); }
            erroresDe('entreno');
            if (p.dolorCada && dia % p.dolorCada < 3 && !a.ev(`!!S.active`)) { // le dolió un ejercicio: 7 de 10 (rojo)
              const ex = a.ev(`(()=>{ const s=S.sessions[S.sessions.length-1]; const it=s&&(s.items||[]).find(it=>!it.warm&&!it.cool&&(it.sets||[]).some(x=>x.done&&+x.kg>0)); return it?it.exId:''; })()`);
              if (ex) { a.ev(`dolorGuardar('${ex}', 7)`); a.avanzar(300); limpiar();
                // 30 dic (Eddy): dice qué le duele (cada vez una zona) y lo que se le propone no puede ser el mismo ejercicio ni cargar esa zona; con zona marcada tampoco puede salir en «Alternativas»
                if (a.ev(`typeof DOLOR_ZONAS!=='undefined'`)) { const zs = JSON.parse(a.ev(`JSON.stringify(Object.keys(DOLOR_ZONAS))`)), z = zs[Math.floor(r() * zs.length)];
                  const R = JSON.parse(a.ev(`(()=>{ const x=dolorAlternativa('${ex}','${z}'), id=x&&(x.id||x); return JSON.stringify({id:id||'', carga:!!(id&&dolorCarga('${z}',id,'${ex}'))}); })()`));
                  if (R.id === ex || R.carga) f.reglas.add(`dolor de ${z} en ${ex}: propone ${R.id}, que carga esa zona (día ${dia})`);
                  a.ev(`dolorPideZona('${ex}',()=>{})`); a.avanzar(300); if (!a.ev(`!!document.querySelector('#modals .scrim')`)) f.datos.add(`dolor rojo: no salió la pregunta de la zona (día ${dia})`); a.ev(`(b=>b&&b.click())([...document.querySelectorAll('#modals .scrim:last-child .chip, #modals .scrim:last-child .btn')][${Math.floor(r() * 8)}])`); a.avanzar(600); limpiar(); (f.cuenta.zona = f.cuenta.zona || []).push(z); } (f.cuenta.dolor = f.cuenta.dolor || []).push(ex); erroresDe('dolor'); }
            }
            if (p.codigos && dia % 30 === 7) { // compartir una rutina por código y abrirla (como otra persona)
              const rr = a.ev(`(()=>{ try{ const r=S.routines.find(r=>!r.archived); if(!r) return ''; const c=encodeRoutine(r).code; const d=decodeRoutine(c); const va=r.items.filter(it=>{ const e=getEx(it.exId); return e&&CODE_IDS.indexOf(e.base||it.exId)>=0; }); return JSON.stringify({a:va.map(it=>{ const e=getEx(it.exId); return (e.base||it.exId)+'x'+Math.max(1,Math.min(8,it.sets.filter(s=>s.t!=='c').length)); }).join(), b:d&&d.items?d.items.map(it=>it.exId+'x'+(it.sets||[]).filter(s=>s.t!=='c').length).join():'(no se pudo abrir)'}); }catch(e){ return JSON.stringify({a:'x', b:'error '+e.message}); } })()`);
              if (rr) { const R = JSON.parse(rr); if (R.a !== R.b) { const A1 = R.a.split(','), B1 = R.b.split(','), i0 = A1.findIndex((x, k) => x !== B1[k]); f.datos.add(`código de rutina: al abrirlo cambia el ejercicio ${i0 + 1} de ${A1.length}: ${A1[i0] || '—'} → ${B1[i0] || '(falta)'}${B1.length !== A1.length ? ` (${A1.length} → ${B1.length} ejercicios)` : ''} (día ${dia})`); } (f.cuenta.codigos = f.cuenta.codigos || []).push(dia); }
            }
          }
        }
        // peso cada lunes (con el ritmo que su objetivo y su comida explican), cintura el día 1 de cada mes
        // 1.14 (semilla 7, Q334): antes de volver la hora atrás se deja terminar lo pendiente. Un «Empezar» del check-in de ese día
        // abre el entreno 90 ms después; si quedaba en la cola, salía al abrir «Registrar medidas» y el peso no se guardaba
        if (dow === 1) { const tend = (st.meta === 'grasa' ? -0.3 : st.meta === 'musculo' ? 0.12 : 0) * (dia > 300 ? 0.3 : 1) + (p.comida === 'mucho' ? 0.2 : p.comida === 'poco' ? -0.2 : 0) + (st.embarazo ? 0.35 : 0);
          peso = p.rapidoDesde && dia >= p.rapidoDesde && dia < p.rapidoHasta ? peso * 0.985 : Math.max(38, Math.min(220, peso + tend + (r() - 0.5) * 0.6));
          const enLb = a.ev(`S.settings.unit==='lb'`), enIn = a.ev(`S.settings.uLong==='in'`); // escribe en la unidad que ve en pantalla (cintura en in o cm, la que muestra la app) (un toque al azar en Ajustes puede cambiarla)
          const v = p.datosRaros && r() < 0.2 ? ['0', '-5', '999', '72,5', ' 70 ', 'abc', ''][Math.floor(r() * 7)] : (enLb ? (peso * 2.20462).toFixed(1) : peso.toFixed(1));
          const dec = reg ? a.ev(`typeof decSep==='function'?decSep():'.'`) : '.', vv = reg && /^\d+\.\d+$/.test(v) ? v.replace('.', dec) : v;
          a.avanzar(500); limpiar(); a.w.__T = b0 + H; limpiar(); a.tocar('addMeasure'); a.ev(`(()=>{ const i=document.querySelector('#m_peso'); if (i) i.value='${vv}'; const c=document.querySelector('#m_cintura'); if (c && ${new Date(b0).getUTCDate() <= 7}) c.value='${((cintura = Math.max(58, cintura + (st.meta === 'grasa' ? -0.4 : 0.05))) / (enIn ? 2.54 : 1)).toFixed(1)}'; })()`); a.tocar('mSave'); const trasGuardar = a.ev(`LAYERS.map(l=>l.t).join(',')+' | '+((document.querySelector('#modals')||{}).textContent||'').replace(/\\s+/g,' ').slice(0,160)`); limpiar();
          const ult = a.ev(`(S.measures.filter(m=>m.peso).slice(-1)[0]||{}).peso`);
          if (process.env.DBGP) console.log('lunes', dia, v, ult, a.ev(`S.settings.unit+'/'+S.settings.uLong`), trasGuardar.slice(0,120), a.ev(`[...document.querySelectorAll('.toast')].map(t=>t.textContent).join('|')`));
          // 1.14: un valor imposible («0», «abc») se rechaza; sin pesos anteriores no queda ninguno guardado, y eso es lo correcto
        if (!(ult > 25 && ult < 400) && !(ult == null && !(+String(v).replace(',', '.') > 25 && +String(v).replace(',', '.') < 400))) f.datos.add(`peso guardado ${ult} al escribir «${v}»`);
          if (enLb && /^\d/.test(v) && Math.abs(ult - peso) > 1.5 && !p.datosRaros) f.datos.add(`en EE. UU. escribió ${v} lb y se guardó ${ult} kg (esperado ~${peso.toFixed(1)}) · día ${dia} · tras guardar: ${trasGuardar} · ${a.ev(`LAYERS.map(l=>l.t).join(',')+' | '+((document.querySelector('#modals')||{}).textContent||'').replace(/\\s+/g,' ').slice(0,140)+' | med '+S.measures.slice(-2).map(m=>new Date(m.date).toISOString().slice(0,10)+':'+m.peso).join(' ')`)}`);
          erroresDe('peso'); }
        // Mi PandarIA cada día: pestaña, puntos que nunca bajan, rapidez del cálculo
        // 1.9.7: después del final de la temporada, Mi PandarIA tiene que estar en pausa y pedir actualizar
        if (process.env.MPDIARIO && dia % 15 === 7 && a.ev(`typeof mpTerminada==='function'&&mpTerminada()&&mpAbierta()&&!S.settings.mpOff`)) {
          limpiar(); a.ev(`MP_MEMO=null; A.tab('mipandaria')`); a.avanzar(200); const vv = a.texto(); raro('mi pandaria terminada');
          if (!/TERMINADA|FINISHED|ENCERRADA/.test(vv) || !/Actualiza|Update|Atualize/.test(vv)) { f.datos.add(`Mi PandarIA no muestra la temporada terminada (día ${dia})`); if (process.env.DBGMP) console.log("MPFIN", dia, a.ev(`TAB+"|"+JSON.stringify(mpS())+"|"+(S.settings.mpOff||"")`), vv.slice(0,400)); }
          const ult = a.ev(`Object.keys(mpCalc().dias).pop()||''`); if (ult > a.ev('MP_FIN()')) f.datos.add(`Mi PandarIA sigue contando después del final (${ult})`);
          limpiar(); erroresDe('mi pandaria terminada');
        }
        if (process.env.MPDIARIO && a.ev(`typeof mpAbierta==='function'&&dayKey()>=MP_INI&&!mpTerminada()`)) {
          a.w.__T = b0 + 14.5 * H; limpiar(); a.ev(`MP_MEMO=null; A.tab('mipandaria')`); a.avanzar(300); raro('mi pandaria'); a.ev(`MODALS.length=0; renderModals();`);
          const t1 = Date.now(); const tot = a.ev(`(MP_MEMO=null, mpCalc().total)`); const ms = Date.now() - t1; (f.lento.mpcalc = f.lento.mpcalc || []).push([dia, ms]);
          
          const rg = a.ev(`mpRango(mpCalc().total).r`); if (f.mpRg != null && rg < f.mpRg) f.ciencia.add(`Mi PandarIA: el rango bajó (día ${dia})`); f.mpRg = Math.max(f.mpRg || 0, rg);
          const dd = JSON.parse(a.ev(`JSON.stringify((()=>{ const d=mpCalc().dias[dayKey()]; return d?{b:d.base,t:d.total,cont:!!mpCont(dayKey()),edad:+(S.profile.age||0),alt:!!(MP_CONT.find(x=>x.d===dayKey())||{}).alt,menor:!!(mpCont(dayKey())||{}).menor}:null; })())`));
          if (!dd) f.datos.add(`Mi PandarIA sin día de hoy (día ${dia})`);
          else { if (!(dd.b >= 0 && dd.b <= 150)) f.ciencia.add(`Mi PandarIA: ${dd.b} puntos base`); if (dd.edad && dd.edad < 18 && dd.alt && !dd.menor) f.identidad.add(`Mi PandarIA: un menor ve una tarjeta +18 (día ${dia})`);
            if (!dd.cont && a.ev(`dayKey()<='2027-01-31'`)) f.datos.add(`Mi PandarIA: sin contenido el ${a.ev('dayKey()')}`); }
          limpiar(); erroresDe('mi pandaria');
        }
        // Mi PandarIA: ver el contenido y hacer una actividad del día (si está abierta)
        if (r() < 0.35 && a.ev(`typeof mpAbierta==='function'&&dayKey()>=MP_INI&&mpAbierta()`)) {
          a.w.__T = b0 + 12 * H; limpiar(); a.ev(`A.mpCont()`); a.avanzar(200); raro('mp contenido'); limpiar();
          if (r() < 0.6) { const kx = a.ev(`(mpExtrasDe(dayKey())[0]||{}).k||''`); if (kx) { a.ev(`A.mpExtra('${kx}')`); for (let s = 0; s < 520; s += 4) a.avanzar(4000); for (let s = 0; s < 10; s++) a.avanzar(1000);
            a.ev(`(()=>{ const b=[...document.querySelectorAll('#modals button')].find(x=>/Guardar|Save|Salvar/.test(x.textContent)); b&&b.click(); })()`); a.avanzar(1500); limpiar(); erroresDe('mp actividad'); } }
          const pm = JSON.parse(a.ev(`JSON.stringify(Object.values(mpCalc().dias).map(d=>d.base))`)); if (pm.some(v => !(v >= 0 && v <= 150))) f.ciencia.add('Mi PandarIA: puntos fuera de 0-150');
        }
        // ciclo
        if (p.ciclo && !st.embarazo && dia % 28 === 3) { a.ev(`if(!S.ciclo) A.cicloOn(); A.cicloHoy();`); erroresDe('ciclo'); }
        // ayuno: empieza a las 20 h (si PandarIA pregunta antes, la persona decide empezar)
        if (st.ayuno && st.ayuno !== '5:2') { a.w.__T = b0 + 13 * H; a.ev(`if (!nut().fast.active) A.fastStart();`); a.avanzar(200);
          if (a.ev(`!nut().fast.active && /Ayunar ahora|Fast now|Jejuar agora/.test((document.querySelector('#modals')||{}).textContent||'')`)) { if (r() < 0.5) a.tocar('cbm'); } limpiar(); }
      }
      // cada 2 semanas: todas las pantallas, la guía, el estado y botones al azar; cada 90 días, mucho más
      a.w.__T = b0 + 15 * H;
      const G0 = p.nivelUso === 'simple' ? 45 : p.nivelUso === 'avanzado' ? 7 : 21;
      const G = process.env.RAPIDO && dia >= +process.env.RAPIDO ? Math.max(G0, 63) : (+process.env.GIRA || G0), gira = dia % G === G - 1, grande = dia % (p.nivelUso === 'avanzado' ? 60 : 120) === (p.nivelUso === 'avanzado' ? 59 : 119) || dia === DIAS - 1;
      const TOQ = grande ? (p.nivelUso === 'avanzado' ? 25 : 14) : (p.nivelUso === 'avanzado' ? 8 : p.nivelUso === 'simple' ? 2 : 3);
      if (gira || grande) {
        for (const t of ['rutinas', 'explorar', 'nutricion', 'ayuno', 'mipandaria', 'historial', 'ajustes']) {
          limpiar(); const t1 = Date.now(); a.ev(`A.tab('${t}')`); const ms = Date.now() - t1;
          (f.lento[t] = f.lento[t] || []).push([dia, ms]); a.avanzar(150); raro(t);
          if (t === 'nutricion' && a.ev(`habitos()`)) { const k = a.ev(`(()=>{ const t=(document.querySelector('#view')||{}).textContent||''; const m=t.match(/\\d[\\d.,]*\\s*kcal/i); return m?t.slice(Math.max(0,m.index-40),m.index+20).replace(/\\s+/g,' '):''; })()`); if (k) f.ciencia.add(`modo hábitos y aun así muestra calorías: «${k}»`);  (f.cuenta.habitos = f.cuenta.habitos || []).push(dia); }
          for (let k = 0; k < TOQ; k++) {
            const bs = [...a.w.document.querySelectorAll('#view [data-a], #layers .layer:last-child [data-a], #modals [data-a]')].filter(x => !BLOQ.test(x.dataset.a) && !/embarazo/.test(x.dataset.v || '')); // auditoría 3: un toque al azar desmarcaba el embarazo y la simulación seguía creyéndola embarazada
            if (!bs.length) break; const bt = bs[Math.floor(r() * bs.length)]; const n0 = a.errores.length;
            if (process.env.DBGT) console.log('TOQUE', Math.round(process.memoryUsage().heapUsed/1e6)+'MB', dia, t, bt.dataset.a, (bt.dataset.v || '').slice(0, 40), JSON.stringify(a.ev(`LAYERS.map(l=>l.t)`)));
            try { bt.click(); } catch (e) { f.errores.add(`${t} › ${bt.dataset.a}: ${String(e).slice(0, 160)}`); }
            a.avanzar(400); f.toques++; await new Promise(r => setImmediate(r)); // deja correr promesas y avisos pendientes, como un navegador entre toques
            a.errores.slice(n0).forEach(e => f.errores.add(`${t} › ${bt.dataset.a}(${(bt.dataset.v || '').slice(0, 20)}): ${e.slice(0, 220)}`)); a.errores.splice(n0);
            raro(`${t} › ${bt.dataset.a}`);
          }
          limpiar();
        }
        a.ev(`A.tab('rutinas'); A.guiaAbrir();`); a.avanzar(200); raro('guía');
        if (st.animo === 'bajo' && st.premium && a.ev(`animoBajosMuchos()`) && !/ánimo bajo|low mood|ânimo baixo/i.test(a.texto())) f.identidad.add(`día ${dia}: muchos días de ánimo bajo y la guía no ofrece apoyo`);
        limpiar();
        if (st.premium) { a.ev(`A.estadoVer&&A.estadoVer()`); a.avanzar(200); raro('estado del día'); limpiar(); }
        // ciencia en cada vuelta
        const N = JSON.parse(a.ev(`JSON.stringify(calcNutrition())`));
        if (N) { const gk = N.prot / (N.wr || N.w);
          // 1.13: con enfermedad del riñón marcada, 0,8 g/kg es lo que pide la guía KDIGO 2024 (no es un fallo)
          const rinon = (N.notes || []).some(n => /KDIGO/.test(n));
          if (!rinon && (N.prot < Math.round((N.wr || N.w) * 1.2) || gk > 2.4)) f.ciencia.add(`proteína ${N.prot} g (${gk.toFixed(2)} g/kg de referencia)`);   // 1.13.2: 1,2 g/kg redondeado al gramo
          if (N.goal === 'bajar' && N.kcal < N.bmr - 10) f.ciencia.add(`meta ${N.kcal} kcal bajo el basal ${N.bmr}`);
          // 10 dic: con poco gasto (p. ej. 85 años, 151 cm) el mantenimiento real puede quedar bajo 1.200 kcal; lo que no puede pasar es
          // un déficit por debajo del suelo (1.200 / 1.500 kcal o el basal, si el mantenimiento es mayor) ni un «ganar» sin superávit
          const tU = N.adapt && N.adapt.ok ? N.adapt.tdee : N.tdee, suelo = Math.min(tU, Math.max(N.bmr, p.sexo === 'h' ? 1500 : 1200));
          if (N.goal === 'bajar' && N.kcal < suelo - 10) f.ciencia.add(`meta de ${N.kcal} kcal con objetivo bajar (suelo ${Math.round(suelo)}, mantenimiento ${Math.round(tU)})`);
          if (N.goal === 'ganar' && !(N.kcal > tU)) f.ciencia.add(`meta de ${N.kcal} kcal con objetivo ganar (mantenimiento ${Math.round(tU)})`);
          if (N.carbs < 60) f.ciencia.add(`solo ${N.carbs} g de carbohidratos (${N.kcal} kcal, ${N.w} kg)`);
          if (p.edad + dia / 365 < 18 && N.goal !== 'mantener') f.ciencia.add('menor de edad con déficit o superávit');
          if (st.embarazo && N.goal === 'bajar') f.ciencia.add('embarazada con déficit'); }
        else f.ciencia.add(`día ${dia}: sin metas de nutrición`);
        const agua = a.ev(`waterGoal()`); if (!(agua >= 1200 && agua <= 5000)) f.ciencia.add(`agua ${agua} ml`);
        const est = st.premium ? a.ev(`(estadoDia()||{}).score??null`) : null; if (est != null && !(est >= 0 && est <= 100)) f.ciencia.add(`estado del día ${est}`);
        erroresDe('vuelta');
      }
      if (grande) {
        // todas las preguntas de la consulta con sus datos
        const C = JSON.parse(a.ev(`JSON.stringify((()=>{ const o={err:[],raros:[],vacias:[],culpa:[]}; CQ.forEach(q=>{ try{ const pp={}; if (q.p) { const ops=CQ_PARAMS[q.p].ops(); if (ops.length) pp[q.p]=ops[Math.floor(Math.random()*ops.length)][0]; }
          const R=q.f(pp); const t=JSON.stringify(R); if (!R||!R.corta) o.vacias.push(q.id); const m=t.match(${RAROS}); if (m) o.raros.push(q.id+': '+t.slice(Math.max(0,m.index-50),m.index+20)); if (${CULPA}.test(t)) o.culpa.push(q.id);
          LAYERS.length=0; openLayer('consultaQ',{id:q.id,p:pp}); const h=document.querySelector('#layers .layer:last-child'); if (h){ const m2=h.textContent.match(${RAROS}); if (m2) o.raros.push('pantalla '+q.id+': '+h.textContent.slice(Math.max(0,m2.index-50),m2.index+20)); } }catch(e){ o.err.push(q.id+': '+String(e.message||e).slice(0,140)); } }); LAYERS.length=0; renderLayers(); return o; })())`));
        C.err.forEach(e => f.errores.add('consulta ' + e)); C.raros.forEach(e => f.raros.add('consulta ' + e)); C.vacias.forEach(e => f.datos.add('consulta sin respuesta: ' + e)); C.culpa.forEach(e => f.identidad.add('consulta con culpa: ' + e));
        // copia de seguridad: exportar e importar sin perder nada
        a.ev(`window.__bkE=(()=>{ try{ const txt=datosCompletosJSON(); window.__bkN={n0:S.sessions.length,m0:S.measures.length,kb:Math.round(txt.length/1024)}; importText(txt); const b=[...document.querySelectorAll('#modals [data-a="cbm"]')].pop(); if (b) b.click(); return ''; }catch(e){ return String(e); } })()`);
        await confirmarNativo(a); // con Liquid Glass el «Importar» llega por el aviso nativo: hay que dejar que se resuelva antes de comprobar
        const bk = a.ev(`JSON.stringify(window.__bkE ? {ok:false,e:window.__bkE} : {ok:S.sessions.length===__bkN.n0&&S.measures.length===__bkN.m0,n0:__bkN.n0,n1:S.sessions.length,kb:__bkN.kb})`);
        const B = JSON.parse(bk); if (!B.ok) f.datos.add('copia de seguridad: ' + bk); limpiar(); a.avanzar(1000);
        erroresDe('día grande');
      }
      // cerrar y abrir la app cada 45 días, con todo lo guardado
      const actualiza = htmlVieja && dia >= p.updDia;   // 16 dic: el día que le toca, cierra la app, la actualiza a la de ahora y la abre
      if (dia % REAB === REAB - 1 || actualiza) {
        const antes = JSON.parse(a.ev(`JSON.stringify({ses:S.sessions.length, med:S.measures.length, rut:S.routines.length, dia:Object.values(nd().diario).filter(x=>x&&x.length).length})`)); const kAntes = JSON.parse(a.ev(`JSON.stringify(Object.entries(nd().diario).filter(([k,x])=>x&&x.length).map(([k,x])=>k+':'+x.length))`));
        const actAntes = !!a.ev(`!!S.active`);   // 16 dic: si ya había un entreno en marcha al cerrar, al abrir se retoma (no es «empezó solo»)
        a.ev(`save(true)`); const storage = {}; for (let k = 0; k < a.w.localStorage.length; k++) { const key = a.w.localStorage.key(k); storage[key] = a.w.localStorage.getItem(key); }
        // 2.0 · Batería 5: los archivos tienen que tener exactamente lo guardado; y de vez en cuando el sistema borra localStorage
        // (una de cada 4 reaperturas): la app tiene que recuperar todo de los archivos (lo comprueba «al reabrir cambió» de abajo)
        let lsBorrado = false;
        if (ARCH && !htmlVieja) { try {
          for (let k = 0; k < 3; k++) { await a.ev('ALM.cola'); await new Promise(res => setImmediate(res)); }
          // (23 dic: como al cerrar la app en el teléfono, primero se guarda lo pendiente —pagehide hace save(true)—; antes se pedía solo
          //  el guardado en archivos y un cambio recién hecho, con su save() aún esperando, salía en los archivos y no en localStorage)
          const cmp = await a.ev(`(async()=>{ if (typeof almLeer!=='function') return 'sin'; if (!ALM.migrado) return 'sin mudar: '+PF_almacen().diag.slice(-2).join(' / '); window.dispatchEvent(new Event('pagehide')); await ALM.cola; const r=await almLeer(); if (!r) return 'no se pueden leer: '+PF_almacen().diag.slice(-2).join(' / '); const A=JSON.parse(localStorage.getItem(KEY)), B=r.D; if (A&&A.settings) delete A.settings.tVisto; if (B&&B.settings) delete B.settings.tVisto; return almIgual(A,B)?'':'distintos de lo guardado en localStorage'; })()`);
          // (en «cuenta» van listas: el informe guarda cuántas hay)
          if (cmp === '') (f.cuenta.archivosBien = f.cuenta.archivosBien || []).push(dia); else if (/^sin mudar/.test(cmp)) { (f.cuenta.archivosSinMudar = f.cuenta.archivosSinMudar || []).push(dia); if (dia > 30) f.datos.add(`archivos (día ${dia}): ${cmp}`.slice(0, 260)); } else if (cmp !== 'sin') f.datos.add(`archivos (día ${dia}): ${cmp}`.slice(0, 260));
          if (cmp === '' && !actualiza && rArch() < 0.25) { delete storage['pandaria-fit-v1']; lsBorrado = true; (f.cuenta.lsBorrado = f.cuenta.lsBorrado || []).push(dia); }
        } catch (e) { f.errores.add(`archivos (día ${dia}): ${String(e && (e.stack || e)).slice(0, 260)}`); }
          // 23 dic: mientras se comparaban los archivos pudo entrar algo (en Q057, un entreno de Health Connect) que ya quedó guardado
          // en localStorage y en los archivos; lo que hay al cerrar es esto, así que la foto de antes de cerrar se toma ahora
          Object.assign(antes, JSON.parse(a.ev(`JSON.stringify({ses:S.sessions.length, med:S.measures.length, rut:S.routines.length, dia:Object.values(nd().diario).filter(x=>x&&x.length).length})`)));
          kAntes.splice(0, kAntes.length, ...JSON.parse(a.ev(`JSON.stringify(Object.entries(nd().diario).filter(([k,x])=>x&&x.length).map(([k,x])=>k+':'+x.length))`)));
          for (const key of Object.keys(storage)) delete storage[key];
          for (let k = 0; k < a.w.localStorage.length; k++) { const key = a.w.localStorage.key(k); storage[key] = a.w.localStorage.getItem(key); }
          if (lsBorrado) delete storage['pandaria-fit-v1']; }
        const tt = a.w.__T; if (process.env.DBGK) console.log('LS tiene', process.env.DBGK, JSON.parse(storage['pandaria-fit-v1']||'{}').nutri?.diario?.[process.env.DBGK]?.length, 'mem', a.ev(`(nd().diario['${process.env.DBGK}']||[]).length`), 'pend', a.pendientes()); sumaGlass(); sumaHc(); await a.cerrar();
        // 12 dic: la app se abre a veces desde un enlace (widget, actividad en vivo, atajo) y el sistema la RECARGA por dentro más tarde
        // con el mismo enlace de arranque. Al recargar no puede empezar ningún entreno ni salir «¿Cómo llegas hoy?».
        const lu = !actualiza && r() < 0.6 ? elegir(['pandariafit://entreno/vivo', 'pandariafit://entreno', 'pandariafit://agua', 'pandariafit://rutinas']) : null;
        if (actualiza) { htmlVieja = null; f.cuenta.actualizo = `${p.vIni} → 1.15 (día ${dia})`; }
        a = await abrir(storage, tt + 6 * H, actualiza ? null : lu); f.reaperturas++;
        // en la app instalada, native.js recupera de los archivos y recarga la app (jsdom no recarga: se abre otra vez con lo que escribió)
        if (lsBorrado && a.w.Capacitor && a.w.Capacitor.isNativePlatform && a.w.Capacitor.isNativePlatform()) {
          // 23 dic: la recarga entera, como en el teléfono: se espera a que native.js pida recargar, el WebView avisa «pagehide» (la
          // app guarda) y se abre otra vez con lo que QUEDÓ en localStorage (antes se tomaba lo primero que se escribió, y así no se
          // veía que la app vacía guardaba encima de lo recuperado: lo arregla PF_RECARGANDO, con su prueba b5-recarga-24)
          for (let k = 0; k < 60 && !a.w.sessionStorage.getItem('pf-restored'); k++) { for (let j = 0; j < 4; j++) await new Promise(res => setImmediate(res)); a.avanzar(50); }
          const pidio = a.w.sessionStorage.getItem('pf-restored') === '1';
          if (pidio) { a.w.dispatchEvent(new a.w.Event('pagehide')); a.avanzar(300); for (let j = 0; j < 20; j++) await new Promise(res => setImmediate(res)); }
          const rec = pidio && a.w.localStorage.getItem('pandaria-fit-v1');
          a.errores.splice(0, a.errores.length, ...a.errores.filter(e => !/Not implemented: navigation/.test(e)));
          if (!rec) f.datos.add(`localStorage borrado (día ${dia}): native.js no recuperó de los archivos`);
          else { const st3 = Object.assign({}, storage, { 'pandaria-fit-v1': rec }); const t3 = a.w.__T; sumaGlass(); sumaHc(); await a.cerrar(); a = await abrir(st3, t3 + 1000, actualiza ? null : lu); } }
        const RAR = /Cómo llegas hoy|How are you (feeling )?today|Como você chega hoje/i, vista = () => JSON.parse(a.ev(`JSON.stringify({act:!!S.active, md:(document.getElementById('modals')||{}).textContent||''})`));
        a.avanzar(4000); const V1 = vista();
        if (!lu || lu === 'pandariafit://entreno/vivo' || !/entreno/.test(lu)) { if (V1.act && !actAntes) f.errores.add(`al abrir la app ${lu ? 'con ' + lu : 'sin enlace'} empezó un entreno solo (día ${dia})`); if (RAR.test(V1.md)) f.errores.add(`al abrir la app ${lu ? 'con ' + lu : 'sin enlace'} salió «¿Cómo llegas hoy?» (día ${dia})`); }
        if (lu) { (f.cuenta.arranques = f.cuenta.arranques || []).push(dia);
          a.ev(`if (S.active) S.active=null; while(MODALS.length) closeModal(); cerrarHasta(0); save(true);`);
          const st2 = {}; for (let k = 0; k < a.w.localStorage.length; k++) { const key = a.w.localStorage.key(k); st2[key] = a.w.localStorage.getItem(key); }
          const t2 = a.w.__T; sumaGlass(); sumaHc(); await a.cerrar(); a = await abrir(st2, t2 + 20 * 60000, lu);
          a.avanzar(4000); const V2 = vista();
          if (V2.act) f.errores.add(`la app se recargó sola con el enlace de arranque ${lu} y empezó otro entreno (día ${dia})`);
          if (RAR.test(V2.md)) f.errores.add(`la app se recargó sola con el enlace de arranque ${lu} y salió «¿Cómo llegas hoy?» (día ${dia})`); }
        a.ev(`window.isPremium=()=>${st.premium}; if (S.active) S.active=null; MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); render();`);
        const desp = JSON.parse(a.ev(`JSON.stringify({ses:S.sessions.length, med:S.measures.length, rut:S.routines.length, dia:Object.values(nd().diario).filter(x=>x&&x.length).length})`));
        if (JSON.stringify(antes) !== JSON.stringify(desp)) { const kD = JSON.parse(a.ev(`JSON.stringify(Object.entries(nd().diario).filter(([k,x])=>x&&x.length).map(([k,x])=>k+':'+x.length))`)); f.datos.add(`al reabrir cambió: ${JSON.stringify(antes)} → ${JSON.stringify(desp)} · perdidos ${kAntes.filter(k=>!kD.includes(k)).join(',')} · nuevos ${kD.filter(k=>!kAntes.includes(k)).join(',')} · hoy ${a.ev('dayKey()')}`); }
        erroresDe('reabrir');
      }
    } catch (e) { f.errores.add(`día ${dia}: ${String(e && (e.stack || e)).slice(0, 300)}`); }
    erroresDe(`día ${dia}`);
    if (dia % 4 === 3) a.purgar();
    if (process.env.DBGSNAP && process.env.DBGSNAP.split(',').includes(String(dia))) { a.purgar(); globalThis.gc && globalThis.gc(); (await import('node:v8')).writeHeapSnapshot('/tmp/snap-'+dia+'.heapsnapshot'); console.log('SNAP', dia); if (dia === Math.max(...process.env.DBGSNAP.split(',').map(Number))) process.exit(0); }
    if (process.env.DBGMEM && dia % 5 === 0) { try{ console.log('MEM', dia, Math.round(process.memoryUsage().heapUsed/1048576), 'MB', a.ev(`JSON.stringify({s:S.sessions.length,ly:LAYERS.length,md:MODALS.length,dom:document.getElementsByTagName('*').length,ls:JSON.stringify(S).length})`)); }catch(e){ console.log('MEM', dia, 'x', String(e).slice(0,80)); } }
  }
  if (process.env.DBGHC) console.log('HCFIN', a.ev(`JSON.stringify({ext:S.sessions.filter(x=>x.ext).length, ses:S.sessions.length})`));
  const fin = JSON.parse(a.ev(`JSON.stringify({ses:S.sessions.length, med:S.measures.length, kb:Math.round(usoDatos().c/1024), pct:usoDatos().pct, racha:streakWeeks(), ayunos:(nut().fast.history||[]).length})`));
  if (fin.pct > 60) f.datos.add(`datos al ${fin.pct} % del límite tras 2 años`);
  { const R = JSON.parse(a.ev(`JSON.stringify({ids:S.sessions.map(s=>s.id), rut:S.routines.map(r=>r.id)})`)); const faltan = misIds.map(x => x.split('|')).filter(([id]) => !R.ids.includes(id) && !borrados.has(id));
    const sinRutina = faltan.filter(([, rid]) => !R.rut.includes(rid)).length, sueltos = faltan.length - sinRutina;
    if (faltan.length) f.datos.add(`faltan ${faltan.length} de ${misIds.length} entrenos: ${sinRutina} por rutina eliminada (con aviso) y ${sueltos} sueltos`); }
  const nGui = (f.lento.guiada || []).length;
  // COMBOS · entrenos de otras apps: qué entró en Mi historial, sin lo de PandarIA, sin duplicados ni cortos; lo escrito a mano, marcado
  let salud = null;
  if (!p.saludApp && p.reloj) sumaHc();   // 16 dic: el resumen del reloj se cuenta también sin Salud conectado (antes solo con Salud: falso aviso)
  if (p.saludApp) { sumaHc();
    if (process.env.DBGHC) console.log('HCE', a.ev(`JSON.stringify({ext:S.sessions.filter(x=>x.ext).length, ses:S.sessions.length})`));
    const E = JSON.parse(a.ev(`JSON.stringify(S.sessions.filter(s=>s.ext).map(s=>({st:s.start,en:s.end,f:s.ext.fuente||'',m:!!s.ext.manual,id:s.ext.id||s.ext.pid||''})))`));
    const hs = JSON.parse(a.ev(`JSON.stringify(S.settings.hc||{})`));
    const panda = E.filter(x => /pandaria/i.test(x.f)), cortos = E.filter(x => x.en - x.st < 4 * 60000);
    const dup = E.filter((x, k) => E.some((y, j) => j < k && Math.abs(y.st - x.st) < 5 * 60000));
    const esperados = WKS.filter(x => !/pandaria/i.test(x.sourceId) && Date.parse(x.endDate) - Date.parse(x.startDate) >= 5 * 60000 && Date.parse(x.endDate) < T0 + DIAS * D).length;
    const fuentesRaras = E.filter(x => /^com\.|^samsung SM/.test(x.f) && p.plat === 'android' && !/^samsung SM/.test(x.f));
    salud = { importados: E.length, posibles: esperados, manuales: E.filter(x => x.m).length, guardadosComoEntreno: hcGuardados.wk, calorias: hcGuardados.cal, wkPerm: !!hs.wkPerm, wkDesde: hs.wkDesde || 0 };
    if (panda.length) f.datos.add(`Salud/Health Connect: ${panda.length} entrenos de la propia PandarIA entraron en Mi historial`);
    if (cortos.length) f.datos.add(`Salud/Health Connect: ${cortos.length} entrenos de menos de 5 min entraron en Mi historial`);
    if (dup.length) f.datos.add(`Salud/Health Connect: ${dup.length} entrenos duplicados (misma hora desde dos apps)`);
    if (fuentesRaras.length) f.datos.add(`Health Connect: ${fuentesRaras.length} entrenos con el paquete en vez del nombre de la app (${fuentesRaras[0].f})`);
    // 1.13.2: si la persona desconectó Salud/Health Connect (toca «Desconectar» a propósito), lo de después no tiene por qué entrar
    if (hs.on && hs.wkPerm && hs.wk && esperados > 20 && E.length < esperados * 0.3) f.datos.add(`Salud/Health Connect: solo entraron ${E.length} de ~${esperados} entrenos de otras apps`);
    // 1.13.2: se mira si era Premium al guardarse (hay personas que se pasan a Premium o lo dejan a mitad de la simulación)
    if (hcGuardados.wkGratis) f.reglas.add(`sin Premium se guardaron ${hcGuardados.wkGratis} entrenos en Health Connect`);
  }
  const reloj = p.reloj ? { contextos: hcGuardados.reloj, ordenes: f.cuenta.relojOrdenes || 0 } : null;
  if (p.reloj && !hcGuardados.reloj) f.datos.add('Apple Watch emparejado: el iPhone nunca le mandó el resumen del día');
  // 1.11: ¿PandarIA hace progresar? por ejercicio con 10+ sesiones: carga (o tiempo) media de las 5 primeras frente a las 5 últimas
  const ia = JSON.parse(a.ev(`JSON.stringify((()=>{ const m={}; S.sessions.forEach(s=>(s.items||[]).forEach(it=>{ const ex=getEx(it.exId); if (!ex) return; const d=(it.sets||[]).filter(x=>x.done&&x.t!=='c');
      const v=ex.mode==='p'?Math.max(0,...d.map(x=>+x.kg||0)):ex.mode==='t'?Math.max(0,...d.map(x=>+x.time||0)):Math.max(0,...d.map(x=>+x.reps||0)); if (v>0&&v<1000) (m[it.exId]=m[it.exId]||[]).push(v); }));
    const o={ejercicios:0,suben:0,igual:0,bajan:0}; Object.values(m).filter(v=>v.length>=10).forEach(v=>{ const a=v.slice(0,5).reduce((x,y)=>x+y,0)/5, b=v.slice(-5).reduce((x,y)=>x+y,0)/5; o.ejercicios++; if (b>a*1.03) o.suben++; else if (b<a*0.97) o.bajan++; else o.igual++; }); return o; })())`));
  const lento = Object.fromEntries(Object.entries(f.lento).map(([k, v]) => [k, { primero: v[0] ? v[0][1] : 0, ultimo: v.length ? v[v.length - 1][1] : 0, max: Math.max(0, ...v.map(x => x[1])) }]));
  const res = { guiadas: nGui, ia, prem: !!p.premium, p: desc(p), combo: p.uso ? { uso: p.uso, salud: p.salud, plat: p.plat, reloj: !!p.reloj, glass: !!p.glass, saludApp: !!p.saludApp } : undefined, saludApp: salud, relojRes: reloj, errores: [...f.errores], raros: [...f.raros], ciencia: [...f.ciencia], identidad: [...f.identidad], datos: [...f.datos], numeros: [...f.numeros], reglas: [...f.reglas], oraculo: f.oraculo, cuenta: Object.fromEntries(Object.entries(f.cuenta).map(([k, v]) => [k, v.length])), b4: f.b4 ? Object.assign({}, f.b4, { msDespensa: f.b4.msDespensa.length ? Math.max(...f.b4.msDespensa) : null }) : undefined, lento, fin, reaperturas: f.reaperturas, toques: f.toques, intentos, s: Math.round((Date.now() - t0) / 1000) };
  sumaGlass(); if (a.w.__GLASS) res.glass = gl;
  fs.appendFileSync(OUT, JSON.stringify(res) + '\n');
  console.log(`${res.p}: ${res.errores.length} err · ${res.raros.length} raros · ${res.ciencia.length} ciencia · ${res.identidad.length} ident · ${res.datos.length} datos · ${res.numeros.length} números · ${res.reglas.length} reglas (${f.oraculo} comprobaciones) · ${fin.ses} entrenos · ${fin.kb} KB · ${res.s} s${res.glass ? ` · vidrio: ${gl.visibles} barras, ${gl.avisos} avisos, ${gl.menus} menús` : ''}`);
  // 22 dic (auditoría de los 3000): el detalle de cada hallazgo también en el registro del trabajo, para revisarlo sin bajar los artefactos
  for (const k of ['errores', 'raros', 'ciencia', 'identidad', 'datos', 'numeros', 'reglas']) for (const x of res[k].slice(0, 6)) console.log(`   · ${k} · ${String(x).replace(/\s+/g, ' ').slice(0, 300)}`);
  await a.cerrar();
}
process.exit(0);
