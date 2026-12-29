// 29 dic (Eddy): la app apunta de qué versión viene cada persona, para enseñar solo lo nuevo
import { abrirApp } from './sim/app.mjs'; let n = 0, mal = 0; const ok = (t, c, d = '') => { n++; if (!c) { mal++; console.log('MAL ' + t + ' · ' + String(d).slice(0, 300)); } };
const T0 = Date.parse('2027-01-05T12:00:00-03:00'), a = await abrirApp({ t0: T0 }), ev = c => a.ev(c), J = c => JSON.parse(ev(`JSON.stringify(${c})`) ?? 'null'), pon = (js, b) => ev(`closeAllLayers(); while(MODALS.length) closeModal(); window.PF_BUILD=${b}; S=DEF(); S.settings.checkin=false; ${js}; render()`);
const viejo = "S.settings.onboarded=true; S.firstSession=Date.now()-90*DAY; S.sessions=[{id:'a',routineName:'x',start:Date.now()-90*DAY,end:Date.now()-90*DAY+3e6,items:[]}]";
pon('', 356); ok('antes de la bienvenida no apunta nada', ev('verLista().length') === 0);
pon('S.settings.onboarded=true', 356); ok('nueva: solo la de ahora', ev('verLista().length') === 1 && ev('verAnterior()') === null && J('S.vers[0]').b === 356, JSON.stringify(J('S.vers')));
pon(viejo, 356); ok('viene de la 1.15 sin apuntar', J('verAnterior()').v === '1.15' && J('verAnterior()').e === 1, JSON.stringify(J('S.vers')));
pon(viejo + '; S.settings.t1Visto=1', 357); ok('ya usaba la 2.0 de prueba', J('verAnterior()').v === '2.0', JSON.stringify(J('S.vers')));
const m = J('S.vers').length; ev('render(); render()'); ok('no repite', J('S.vers').length === m); ev('window.PF_BUILD=358; render()'); ok('al actualizar apunta la anterior de verdad', J('verAnterior()').b === 357 && J('S.vers').at(-1).b === 358);
ev('S=JSON.parse(JSON.stringify(S)); render()'); ok('la copia lo conserva', J('verAnterior()').b === 357); ev('for (let i=400;i<440;i++){ window.PF_BUILD=i; render(); }'); ok('tope de 20', J('S.vers').length === 20 && J('verAnterior()').b === 438);
for (const x of ['null', '7', '"x"', '{}', '[null,3,{"v":9},{"v":"<b>"}]']) { pon(viejo + `; S.vers=JSON.parse('${x}')`, 360); ok('dañado ' + x, J('S.vers').at(-1).b === 360 && J('verAnterior()').v === '1.15', JSON.stringify(J('S.vers'))); }
pon(viejo, 'undefined'); ok('sin número de compilación', J('S.vers').at(-1).b === null && J('S.vers').length === 2);
console.log(mal ? `✗ ${mal} de ${n}` : `✓ Todo correcto · versión anterior · ${n} comprobaciones`); process.exit(mal ? 1 : 0);
