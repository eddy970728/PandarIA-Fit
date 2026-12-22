// 2.0 · Ronda 25 (22 dic 2026): copias dañadas o editadas a mano con Mi despensa y Recetario; la app no debe romperse
// al importarlas ni al abrir las pestañas Hoy, Recetas y Despensa. Uso: node tests/despensa-datos-23.mjs
import { abrirApp } from './sim/app.mjs';
const espera = ms => new Promise(r => setTimeout(r, ms));
const MAL = []; const ok = (c, m) => { if (!c) MAL.push(m); };
const app = await abrirApp({ t0: Date.parse('2026-12-21T15:00:00-03:00') });
const { ev, avanzar, errores } = app;
app.ev(`closeAllLayers(); S.settings.onboarded=true; S.settings.checkin=false; S.profile=Object.assign(S.profile||{},{sex:'m',age:32,height:176,weight:78}); save(true); rdCargar();`);
for (let i = 0; i < 60 && !ev('!!RD'); i++) { await espera(20); avanzar(100); }
const casos = {
  'despensa texto': { despensa: 'hola' }, 'despensa lista': { despensa: [] }, 'despensa nula': { despensa: null },
  'tengo lista': { despensa: { tengo: ['a', 'b'] } }, 'tengo con nulos': { despensa: { tengo: { '16015': null, '01123': 5, '11282': 'x', '99999': { t: 1 } } } },
  'tengo con fechas raras': { despensa: { tengo: { '01123': { t: 'ayer', vence: 'mañana' }, '16015': { t: -1, vence: 1e20 } } } },
  'falta con nulos': { despensa: { falta: [null, 5, {}, 'x', ['y']] } }, 'quitBas mal': { despensa: { quitBas: 'x' } }, 'quitBas nulos': { despensa: { quitBas: [null, 5, {}] } },
  'rec mal': { despensa: { rec: [null, 1, 'x'] } }, 'gratis texto': { despensa: { gratis: 'x' } }, 'gratis receta inexistente': { despensa: { gratis: { dia: '2026-12-21', receta: 'noexiste' } } },
  'recetario texto': { recetario: 'hola' }, 'recetario lista': { recetario: [] }, 'fav mal': { recetario: { fav: 'x' } }, 'fav nulos': { recetario: { fav: [null, 5, {}, 'noexiste'] } },
  'pais raro': { recetario: { pais: 'ZZ', idioma: 'xx', var: 'QQ' } }, 'gratis rec mal': { recetario: { gratis: { dia: 5, receta: {} } } },
  'idioma objeto': { recetario: { idioma: {}, pais: [] } },
};
for (const [nombre, extra] of Object.entries(casos)) {
  for (const prem of [false, true]) {
    errores.splice(0);
    const txt = JSON.stringify(Object.assign(JSON.parse(ev('datosCompletosJSON()')), { despensa: undefined, recetario: { pais: 'ES', idioma: 'es' } }, extra));
    ev(`S=DEF(); S.settings.onboarded=true; S.settings.checkin=false; window.isPremium=()=>${prem}; save(true);`);
    ev(`closeAllLayers(); importText(${JSON.stringify(txt)})`); avanzar(300);
    if (ev(`!!document.querySelector('[data-a=cbm]')`)) app.tocar('cbm'); avanzar(600);
    for (const sub of ['hoy', 'recetas', 'despensa']) {
      try { ev(`closeAllLayers(); A.tab('nutricion'); NSEG='comida'; A.nsub(${JSON.stringify(sub)}); render();`); avanzar(500); app.tocar && 0; } catch (e) { MAL.push(`${nombre} (${prem ? 'premium' : 'gratis'}) · ${sub}: ${String(e.message || e).slice(0, 160)}`); }
      const t = ev('$("#view").textContent') || '';
      ok(!/undefined|NaN|\[object|null/.test(t), `${nombre} (${prem ? 'premium' : 'gratis'}) · ${sub}: texto raro «${(/undefined|NaN|\[object|null/.exec(t) || [''])[0]}»`);
    }
    // acciones habituales sobre una despensa dañada
    try { ev(`A.tab('nutricion'); NSEG='comida'; A.nsub('despensa'); render(); dsS(); dsTengoSet(); rdPerfil(); rdS(); true`); avanzar(200); } catch (e) { MAL.push(`${nombre}: acciones: ${String(e.message || e).slice(0, 160)}`); }
    if (errores.length) MAL.push(`${nombre} (${prem ? 'premium' : 'gratis'}): errores JS: ${errores.slice(0, 2).map(String).join(' | ').slice(0, 220)}`);
  }
}
console.log(MAL.length ? '✗ ' + MAL.length + ' fallos:\n' + MAL.join('\n') : '✓ Todo correcto · despensa y recetario con copias dañadas');
process.exit(MAL.length ? 1 : 0);
