// 1.12 · Sueño de Health Connect y Salud: en iPhone llega un tramo por fase (núcleo, profundo, REM, despierto, en cama).
// Antes se descartaban los tramos de 30 min o menos y se sumaban «despierto» y «en cama»: un Apple Watch con 5 h 20 de sueño salía con unas 4 h.
import fs from 'node:fs';
const nat = fs.readFileSync(new URL('../www/native.js', import.meta.url), 'utf8');
const src = nat.match(/  function episodiosSueno\(samples\)\{[\s\S]*?window\.PF_suenoFn = [^\n]*\n/);
const res = []; let mal = 0; const ok = (n, c, d) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + (d || '')}`); if (!c) mal++; };
ok('native.js tiene episodiosSueno, nochesSueno y suenoReciente y las usa', !!src && /suenoReciente\(r\.samples, now\)/.test(nat) && /limit: 2000/.test(nat));
const {nochesSueno, suenoReciente} = new Function(src[0].replace('window.PF_suenoFn =', 'return'))();
const H = (d, h, m = 0) => new Date(2026, 11, d, h, m).getTime(), iso = t => new Date(t).toISOString();
const seg = (a, b, st, src = 'Apple Watch') => ({startDate: iso(a), endDate: iso(b), value: (b - a) / 60000, sleepState: st, sourceName: src});

// Apple Watch: noche 23:40 → 05:30, fases de 8–25 min, 3 despertares de 5 min; iPhone escribe «en cama» 23:20 → 05:45
function nocheWatch(d){
  const S = []; let t = H(d - 1, 23, 40), i = 0; const fases = ['light', 'deep', 'light', 'rem'], dur = [22, 48, 25, 12, 35, 20, 15];
  while (t < H(d, 5, 30)){
    const len = Math.min(dur[i % dur.length], (H(d, 5, 30) - t) / 60000), st = i % 9 === 8 ? 'awake' : fases[i % 4];
    const L = st === 'awake' ? 5 : len; S.push(seg(t, t + L * 60000, st)); t += L * 60000; i++;
  }
  S.push(seg(H(d - 1, 23, 20), H(d, 5, 45), 'inBed', 'iPhone'));
  return S;
}
const S1 = nocheWatch(3), dormido = S1.filter(x => x.sleepState !== 'awake' && x.sleepState !== 'inBed').reduce((a, x) => a + x.value, 0);
const N1 = nochesSueno(S1);
ok(`Apple Watch: suma todas las fases dormidas (${Math.round(dormido)} min), sin «despierto» ni «en cama»`, N1.length === 1 && Math.abs(N1[0].min - dormido) < 0.5, JSON.stringify(N1));
ok('Apple Watch: más de 5 h, como en la app Salud (antes salían unas 4 h)', N1[0].min > 300 && N1[0].min < 360, N1[0].min);
// lo que hacía la versión anterior, para dejar constancia del fallo
const viejo = S1.filter(x => x.sleepState !== 'inBed' && x.value > 30 && x.value < 960).reduce((a, x) => a + x.value, 0);
ok(`La versión anterior contaba solo ${Math.round(viejo)} min de ${Math.round(dormido)}: descartaba las fases de 30 min o menos`, viejo < dormido - 60, viejo);

// Dos fuentes a la vez (reloj y otra app, p. ej. Xiaomi en Salud) en el mismo rato: no se cuenta dos veces
const S2 = [...nocheWatch(3), seg(H(2, 23, 45), H(3, 5, 25), 'asleep', 'Mi Fitness')];
const N2 = nochesSueno(S2);
ok('Reloj + otra app en el mismo rato: se unen los tramos y no se duplica', N2.length === 1 && N2[0].min <= 350 && N2[0].min >= N1[0].min, N2[0] && N2[0].min);

// Siesta de 1 h por la tarde: no reemplaza a la noche y se cuenta aparte
const S3 = [...nocheWatch(3), seg(H(3, 14, 0), H(3, 15, 0), 'asleep')];
const R3 = suenoReciente(S3, H(3, 16, 0));
ok('Siesta de hoy por la tarde: «anoche» sigue siendo la noche y la siesta (60 min) se suma aparte', R3.rec && R3.rec.min > 300 && R3.siesta === 60, JSON.stringify([R3.rec && R3.rec.min, R3.siesta]));
// El caso de Eddy: siesta de 2 h ayer por la tarde y noche de 23:46 a 5:50; a las 8:19 la app tomaba la siesta como «anoche»
const S5 = [...nocheWatch(3), seg(H(2, 14, 30), H(2, 16, 30), 'asleep')];
const R5 = suenoReciente(S5, H(3, 8, 19));
ok('Siesta de 2 h ayer + noche: «anoche» es la noche y la siesta suma 120 min', R5.rec && R5.rec.min > 300 && R5.siesta === 120, JSON.stringify([R5.rec && R5.rec.min, R5.siesta]));
// Despertar de 40 min a mitad de la noche: sigue siendo una sola noche
const S6 = [seg(H(2, 23, 0), H(3, 2, 0), 'light'), seg(H(3, 2, 40), H(3, 6, 0), 'light')];
const R6 = suenoReciente(S6, H(3, 8, 0));
ok('Despertar de 40 min en la noche: una sola noche de 6 h 20 y sin siesta', R6.rec && Math.round(R6.rec.min) === 380 && R6.siesta === 0, JSON.stringify([R6.rec && R6.rec.min, R6.siesta]));
// Solo siesta (sin noche registrada): no se toma como «anoche» si dura poco
const R7 = suenoReciente([seg(H(3, 13, 0), H(3, 13, 25), 'asleep')], H(3, 15, 0));
ok('Solo una siesta de 25 min: no es «anoche», cuenta como siesta', !R7.rec && R7.siesta === 25, JSON.stringify(R7));

// Android (Health Connect): una sesión por noche sin fases → su duración
const and1 = [{startDate: iso(H(2, 23, 0)), endDate: iso(H(3, 6, 30)), value: 450}];
ok('Android sin fases: la duración de la sesión', Math.round(nochesSueno(and1)[0].min) === 450);
// Android con fases (Samsung, Xiaomi): se suman las dormidas
const and2 = [{startDate: iso(H(2, 23, 0)), endDate: iso(H(3, 6, 0)), value: 420, stages: [
  {startDate: iso(H(2, 23, 0)), endDate: iso(H(2, 23, 20)), stage: 'awake'},
  {startDate: iso(H(2, 23, 20)), endDate: iso(H(3, 2, 0)), stage: 'light'},
  {startDate: iso(H(3, 2, 0)), endDate: iso(H(3, 3, 0)), stage: 'deep'},
  {startDate: iso(H(3, 3, 0)), endDate: iso(H(3, 3, 10)), stage: 'awake'},
  {startDate: iso(H(3, 3, 10)), endDate: iso(H(3, 6, 0)), stage: 'rem'}]}];
ok('Android con fases: suma las dormidas y resta los despertares (390 min)', Math.round(nochesSueno(and2)[0].min) === 390, nochesSueno(and2)[0] && nochesSueno(and2)[0].min);

// 14 noches seguidas: cada una por separado, la más reciente primero
const S4 = []; for (let d = 1; d <= 14; d++) S4.push(...nocheWatch(d + 10));
const N4 = nochesSueno(S4);
ok(`14 noches del Apple Watch (${S4.length} tramos): 14 noches separadas, la más reciente primero`, N4.length === 14 && N4[0].fin > N4[1].fin && N4.every(n => n.min > 300 && n.min < 360), N4.length);
ok('Datos raros o vacíos no rompen nada', nochesSueno([]).length === 0 && nochesSueno(null).length === 0 && nochesSueno([{startDate: 'x', endDate: 'y', sleepState: 'rem'}]).length === 0);

console.log(res.join('\n'));
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
