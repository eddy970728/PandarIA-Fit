// 2.0 (25 dic): si los datos de recetas o consejos no se pueden abrir, la app lo dice y espera: no los pide sin parar (gastaba batería y
// dejaba la app lenta). «Reintentar» los pide al momento y, si ya se pueden abrir, salen. Uso: node tests/datos-fallan-25.mjs
process.env.PF_SIN_DATOS = '1';
const { abrirApp } = await import('./sim/app.mjs'); let n = 0, mal = 0; const ok = (t, c, d = '') => { n++; if (!c) { mal++; console.log('MAL ' + t + ' · ' + String(d).slice(0, 250)); } };
const a = await abrirApp({ t0: Date.UTC(2026, 11, 25, 18) }), w = a.w, ev = c => a.ev(c); let ped = {}, bien = false; const real = w.fetch;
w.fetch = u => { const k = String(u).split('/').pop(); ped[k] = (ped[k] || 0) + 1; if (bien) { delete process.env.PF_SIN_DATOS; const r = real(u); process.env.PF_SIN_DATOS = '1'; return r; } return Promise.reject(new TypeError('Failed to fetch')); };
const pasa = async (s, paso = 50) => { for (let i = 0; i < s * 1000 / paso; i++) { a.avanzar(paso); for (let j = 0; j < 4; j++) await new Promise(r => setImmediate(r)); } };
ev("S.settings.onboarded=true; S.settings.lang='es'; window.isPremium=()=>true; save(true); window.__n=0; { const r=render; render=function(){ window.__n++; return r.apply(this,arguments); }; }");
for (const sub of ['recetas', 'despensa']) { ped = {}; ev(`RD_ERR=0; closeAllLayers(); TAB='nutricion'; NSEG='comida'; NSUB='hoy'; __n=0; A.nsub('${sub}')`); await pasa(20);
  ok(`${sub}: en 20 s se piden una sola vez`, ped['recetas.json'] === 1, JSON.stringify(ped)); ok(`${sub}: no se repinta sin parar`, ev('__n') < 8, ev('__n')); ok(`${sub}: lo dice`, /No se pudieron abrir/.test(ev("document.getElementById('view').textContent")), ev("document.getElementById('view').textContent")); }
ped = {}; ev("openLayer('consejos',{})"); await pasa(20); ok('consejos: no se piden sin parar', (ped['consejos.json'] || 0) <= 2, JSON.stringify(ped));
ped = {}; ev("openLayer('climaCiudad',{})"); await pasa(20); ok('ciudades: no se piden sin parar', (ped['ciudades.json'] || 0) <= 2, JSON.stringify(ped));
ev('closeAllLayers()'); await pasa(1); ped = {}; ev("A.nsub('recetas')"); await pasa(1); bien = true; ped = {}; ev("A.rdReintentar()"); await pasa(3); for (let i = 0; i < 200 && !ev('!!RD'); i++) { await new Promise(r => setTimeout(r, 20)); await pasa(.2); }
ok('«Reintentar» los pide al momento y salen', ped['recetas.json'] === 1 && ev('!!RD') && !/No se pudieron abrir/.test(ev("document.getElementById('view').textContent")), JSON.stringify(ped));
ok('sin errores', !a.errores.length, a.errores.join(' | '));
console.log(mal ? `✗ ${mal} de ${n}` : `✓ Todo correcto · datos que no se abren · ${n} comprobaciones`); process.exit(mal ? 1 : 0);
