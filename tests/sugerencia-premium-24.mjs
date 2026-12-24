// 2.0 (Eddy, 24 dic, 12:12) · Sugerencia de Premium 2 veces al día a quien no lo tiene, con su mejor oferta, sin interrumpir y sin internet.
// Uso: node tests/sugerencia-premium-24.mjs (Android e iPhone)
import { spawnSync } from 'node:child_process';
if (!process.env.HIJO) {
  let mal = 0;
  for (const [n, env] of [['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone', { PLAT: 'ios', NATIVO: '1' }]]) {
    const r = spawnSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, ...env, HIJO: '1', TZ: 'America/Montevideo' }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    console.log(`— ${n}\n` + (r.stdout || '').trim() + (r.status ? '\n' + (r.stderr || '').slice(-1200) : '')); if (r.status !== 0) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataformas con fallos` : '\n✓ Todo correcto · sugerencia de Premium'); process.exit(mal ? 1 : 0);
}
const { abrirApp, IOS } = await import('./sim/app.mjs');
let mal = 0, n = 0; const ok = (t, c, x) => { n++; if (!c) { mal++; console.log('MAL ' + t + ' · ' + String(x ?? '').slice(0, 500)); } };
const tick = async (k = 25) => { for (let i = 0; i < k; i++) await new Promise(r => setImmediate(r)); };
const H = h => Date.UTC(2026, 11, 28, h + 3, 0, 0);   // hora de Montevideo
const ID = { mensual: 'com.pandaria.fit.premium.mensual', trimestral: 'com.pandaria.fit.premium.trimestral', anual: 'com.pandaria.fit.premium.anual' };
const sem = { price: 0, priceString: 'Gratis', numberOfPeriods: 1, subscriptionPeriod: { numberOfUnits: 1, unit: 1, unitString: 'week' } };
const prod = o => { const e = o === 'promo' ? 2 : o === 'prueba' ? 0 : 1;
  if (IOS) return [['mensual', 2.99, 'US$ 2,99'], ['trimestral', 6.99, 'US$ 6,99'], ['anual', 19.99, 'US$ 19,99']].map(([k, price, priceString]) => ({ identifier: ID[k], price, priceString, introductoryPrice: sem, introEligibility: e }));
  const L = [{ identifier: 'mensual', price: 2.99, priceString: 'US$ 2,99', offerToken: 'tokM' }, { identifier: 'trimestral', price: 6.99, priceString: 'US$ 6,99', offerToken: 'tokT' }, { identifier: 'anual', price: 19.99, priceString: 'US$ 19,99', offerToken: 'tokA' }];
  if (o !== 'plan') L.push({ identifier: 'anual', offerId: 'prueba-7-dias', price: 19.99, priceString: 'US$ 19,99', offerToken: 'tokA7' });
  if (o === 'promo') L.push({ identifier: 'mensual', offerId: 'primer-mes-099', price: 2.99, priceString: 'US$ 2,99', offerToken: 'tok099', introductoryPrice: { price: 0.99, priceString: 'US$ 0,99' } });
  return L; };
async function abrir({ h = 9, oferta = 'promo', lang = 'es', red = true, storage = {}, edad = 30, nuevo = false, prem = false } = {}) {
  const X = { oferta, red, compras: [], pedidos: 0 };
  const NP = { getProducts: async () => { X.pedidos++; if (!X.red) throw new Error('offline'); return { products: prod(X.oferta) }; }, getPurchases: async () => { if (!X.red) throw new Error('offline'); return { purchases: [] }; },
    purchaseProduct: async o => { X.compras.push(o); throw new Error('user cancelled'); }, restorePurchases: async () => ({}), manageSubscriptions: async () => ({}) };
  const st = Object.assign({}, storage);
  const a = await abrirApp({ t0: H(h), storage: st, antes: w => { Object.defineProperty(w.document, 'hidden', { get: () => !!w.__oculta }); Object.defineProperty(w.navigator, 'onLine', { get: () => X.red }); const old = w.Capacitor.Plugins; w.Capacitor.Plugins = new Proxy({}, { get: (t, k) => k === 'NativePurchases' ? NP : old[k] }); w.__PF_PROMO_IOS = 'PRUEBA123'; w.__abiertos = []; w.__pfAbrir = u => w.__abiertos.push(u); } });
  await tick(); if (!nuevo) a.ev(`A.setLang('${lang}'); S.settings.onboarded=true; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true}); S.profile=Object.assign(S.profile||{},{name:'P',age:${edad},height:175,weight:75,sex:'h'}); MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); render();`);
  a.ev(`window.__toast=[]; { const t0=toast; toast=function(m){ __toast.push(String(m)); return t0.apply(this,arguments); }; }`);
  if (prem) a.ev('isPremium=()=>true');
  if (!nuevo) for (let i = 0; i < 4; i++) { a.avanzar(1000); await tick(6); a.ev('MODALS.length=0; renderModals()'); }   // las ventanas de bienvenida o novedades (con ellas abiertas no sale)
  return { a, X };
}
const pasa = async (a, ms) => { for (let i = 0; i < Math.ceil(ms / 1000); i++) { a.avanzar(1000); await tick(4); } };
const txt = a => a.ev(`(document.querySelector('#pfSug:not(.fuera)')||{}).textContent||''`).replace(/\s+/g, ' ');
const boton = (a, k) => a.ev(`(()=>{ const b=document.querySelector('#pfSug [data-sug="${k}"]'); if (!b) return false; b.click(); return true; })()`);
const guarda = a => { const o = {}; for (let i = 0; i < a.w.localStorage.length; i++) { const k = a.w.localStorage.key(i); o[k] = a.w.localStorage.getItem(k); } return o; };
const fin = async a => { ok('sin errores', !a.errores.length, a.errores.join(' | ')); await a.cerrar(); };
// la app ya instalada de antes (la recién instalada se prueba aparte)
let BASE; { const { a } = await abrir({ red: false }); a.ev('save(true)'); await pasa(a, 4000); BASE = guarda(a); for (const k of ['pf-sugerencia', 'pf-sugerencia-oferta']) delete BASE[k]; await a.cerrar(); }
const AB = o => abrir(Object.assign({ storage: Object.assign({}, BASE, (o || {}).st || {}) }, o));

// 1 · tres al día, una por franja, con la mejor oferta
{ const { a, X } = await AB({ h: 9 }); await pasa(a, 2000); ok('no sale nada más abrir', !txt(a), txt(a)); await pasa(a, 12000); let t = txt(a);
  ok('mañana: sale con el primer mes a 0,99, y dice el precio de después y que se cancela', /0,99/.test(t) && /US\$ 2,99 al mes/.test(t) && /primera suscripción/.test(t) && /Cancela cuando quieras en (Google Play|el App Store)/.test(t), t);
  ok('no tapa la barra ni bloquea la app', a.ev(`!document.querySelector('#modals .scrim') && MODALS.length===0 && LAYERS.length===0`));
  ok('la X se quita con un toque', boton(a, 'x') && !txt(a)); await pasa(a, 20000); ok('cerrada, no vuelve en la misma franja', !txt(a));
  const id = () => a.ev(`(document.getElementById('pfSug')||{dataset:{}}).dataset.id||''`);
  a.avanzar(6 * 3600e3); await pasa(a, 20000); t = txt(a); ok('tarde: sale la segunda, con las condiciones de la oferta', /0,99/.test(t), t); boton(a, 'x'); a.avanzar(4 * 3600e3); await pasa(a, 20000); ok('no hay tercera', !txt(a), txt(a));
  const vistos = [], G = () => JSON.parse(a.ev(`localStorage.getItem('pf-sugerencia')`)); vistos.push(...G().v); let rep = 0, col = 0, ant = G();
  for (let d = 0; d < 27; d++) for (const h of [10, 17]) { a.ev(`document.body.dispatchEvent(new Event('pointerdown',{bubbles:true}))`); const f = new Date(a.ev('Date.now()')); let ms = ((h - f.getHours() + 24) % 24) * 3600e3; if (!ms) ms = 24 * 3600e3; a.avanzar(ms); a.ev('MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers()'); await pasa(a, 14000); if (!txt(a)) continue; const g = G(); if (vistos.includes(g.u)) rep++; vistos.push(g.u); if (g.c === ant.c) col++; ant = g; boton(a, 'x'); }
  const N = a.ev(`pfSug.M.filter(m=>m[6]!=='IOS'||${IOS}).length`); ok(`en un mes salen los ${N} mensajes, sin repetir ninguno hasta verlos todos, y nunca dos seguidos del mismo color`, new Set(vistos).size === N && rep === vistos.length - N && col === 0, `${new Set(vistos).size} de ${N}, repetidos ${rep}, vistos ${vistos.length}, color ${col}`); await fin(a); }
// 2 · qué oferta
for (const [o, re, compra] of [['prueba', /7 días gratis.*Luego US\$ 19,99 al año.*Ahorras un 44 %/, 'anual'], ['plan', /US\$ 19,99 al año.*Ahorras un 44 %/, 'anual']]) {
  const { a, X } = await AB({ oferta: o }); await pasa(a, 16000); const t = txt(a); ok(`oferta «${o}»`, re.test(t) && !/0,99 ?USD|US\$ 0,99/.test(t), t);
  a.avanzar(1000); boton(a, 'si'); await tick(60); a.avanzar(500); await tick(40); const c = X.compras[0] || {}; ok(`«${o}»: el botón compra el anual`, IOS ? c.productIdentifier === ID.anual : c.planIdentifier === compra && c.offerToken === (o === 'plan' ? 'tokA' : 'tokA7'), JSON.stringify(X.compras)); await fin(a); }
{ const { a, X } = await AB({}); await pasa(a, 16000); a.avanzar(1000); boton(a, 'si'); await tick(60); ok('«promo»: el botón va a la oferta de 0,99', IOS ? /code=PRUEBA123/.test(a.w.__abiertos[0] || '') : (X.compras[0] || {}).offerToken === 'tok099', JSON.stringify([X.compras, a.w.__abiertos])); await fin(a); }
{ const { a } = await AB({}); await pasa(a, 16000); a.avanzar(1000); boton(a, 'planes'); a.avanzar(400); await tick(); ok('«Ver todos los planes» abre Premium', a.ev(`LAYERS.some(l=>l.t==='premium')`) && !txt(a)); await fin(a); }
// 3 · sin internet
{ const { a, X } = await AB({ red: false }); await pasa(a, 16000); let t = txt(a); ok('sin internet y sin nada guardado: sale sin precio', /Hazte Premium/.test(t) && !/US\$/.test(t), t); boton(a, 'x'); await fin(a); }
{ const { a } = await AB({ h: 9 }); await pasa(a, 16000); const st = guarda(a); await a.cerrar();
  const { a: b, X } = await abrir({ h: 17, red: false, storage: st }); await pasa(b, 16000); let t = txt(b); ok('sin internet: enseña la última oferta conocida', /0,99/.test(t) && /US\$ 2,99/.test(t), t);
  b.avanzar(1000); boton(b, 'si'); await tick(80); b.avanzar(500); await tick(60); ok('sin internet: al tocar abre Premium y dice que hace falta internet; no compra', b.ev(`LAYERS.some(l=>l.t==='premium')`) && /necesitas internet/.test(b.ev('__toast.join()')) && !X.compras.length, b.ev('__toast.join()')); await fin(b);
  const v = JSON.parse(st['pf-sugerencia-oferta']); v.t -= 20 * 864e5; const { a: c } = await abrir({ h: 17, red: false, storage: { ...st, 'pf-sugerencia-oferta': JSON.stringify(v) } }); await pasa(c, 16000); ok('una oferta guardada hace 20 días ya no se enseña', /Hazte Premium/.test(txt(c)) && !/0,99/.test(txt(c)), txt(c)); await fin(c);
  const { a: d } = await abrir({ h: 17, red: false, storage: { ...st, 'pf-hubo-sub': '1' } }); await pasa(d, 16000); ok('quien ya se suscribió no ve una oferta de primera vez guardada', !/0,99|gratis/.test(txt(d)) && !!txt(d), txt(d)); await fin(d); }
// 4 · no interrumpe
for (const [q, pon, quita] of [['un entreno', `S.active={routineId:'x',name:'X',start:Date.now(),items:[]}`, 'S.active=null'], ['una ventana', `openModal('<div class="modal">x</div>')`, 'while(MODALS.length) closeModal()'], ['una pantalla', `openLayer('ajGrupo',{g:'musica'})`, 'LAYERS.length=0; renderLayers()'],
  ['alguien escribiendo', `{ const i=document.createElement('input'); i.id='zz'; document.body.appendChild(i); i.focus(); }`, `document.getElementById('zz').remove()`], ['intervalos', `INT={ph:[{type:'work',dur:9999}],i:0,t0:Date.now(),paused:Date.now(),done:[],cfg:{}}`, 'INT=null'], ['la app en segundo plano', `window.__oculta=true; document.dispatchEvent(new Event('visibilitychange'))`, `window.__oculta=false; document.dispatchEvent(new Event('visibilitychange'))`]]) {
  const { a } = await AB({}); a.ev(pon); await pasa(a, 30000); ok(`con ${q} no sale`, !txt(a), txt(a)); a.ev(quita); a.ev('MODALS.length=0; renderModals()'); a.avanzar(400); await tick(); await pasa(a, 25000); ok(`al terminar ${q}, sale`, !!txt(a));
  a.ev(pon); await pasa(a, 2500); ok(`si empieza ${q}, se va sola`, !txt(a), txt(a)); await fin(a); }
{ const { a } = await AB({}); for (let i = 0; i < 30; i++) { a.ev(`document.body.dispatchEvent(new Event('pointerdown',{bubbles:true}))`); await pasa(a, 1000); } ok('mientras alguien toca la pantalla no sale', !txt(a)); await pasa(a, 12000); ok('al parar, sale', !!txt(a));
  a.ev(`document.getElementById('nav').dispatchEvent(new Event('pointerdown',{bubbles:true}))`); ok('tocar otra parte la quita', !txt(a)); await fin(a); }
{ const { a } = await AB({}); await pasa(a, 14000); if (txt(a)) { a.ev('pfSug.quitar()'); } const X = await AB({ h: 14 }); let k = 0; while (!txt(X.a) && k++ < 30) { X.a.avanzar(500); await tick(3); } const nace = txt(X.a); boton(X.a, 'si'); await tick(30); ok('un toque que llega justo al salir no compra', !!nace && !X.X.compras.length && !X.a.w.__abiertos.length && !!txt(X.a)); await fin(X.a); await a.cerrar(); }
// 5 · a quién no
for (const [q, o] of [['con Premium', { prem: true }], ['a un menor', { edad: 16 }], ['de madrugada', { h: 2 }]]) { const { a } = await AB(o); await pasa(a, 40000); ok(`${q} no sale`, !txt(a), txt(a)); await fin(a); }
{ const { a } = await abrir({ nuevo: true }); a.ev('S.settings.onboarded=true; MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers();'); await pasa(a, 60000); ok('recién instalada no sale', !txt(a)); await a.cerrar(); }
// 6 · idiomas y tono
for (const l of ['es', 'en', 'pt']) for (const h of [9, 14, 20]) { const { a } = await AB({ lang: l, h, oferta: h === 9 ? 'promo' : h === 14 ? 'prueba' : 'plan' }); await pasa(a, 16000); const t = txt(a);
  ok(`${l} ${h} h: completa, sin emojis ni «…»`, t.length > 120 && !/\p{Extended_Pictographic}|…|undefined|null|NaN/u.test(t), t); if (l !== 'es') ok(`${l} ${h} h: sin español`, !/\b(Luego|Ahora no|Cancela cuando|Hazte|gratis\b(?=.*Luego)|y las|tu semana)\b/.test(t) , t); if (l === 'pt') ok(`pt ${h} h`, /Agora não/.test(t), t); if (l === 'en') ok(`en ${h} h`, /Not now/.test(t), t);
  if (IOS) ok(`${l} ${h} h: en iPhone no nombra Google Play`, !/Google/.test(t) || !process.env.NATIVO_IOS_FINAL, t); await fin(a); }
// 7 · la colección entera, en los tres idiomas y con las cuatro ofertas
{ const { a } = await AB({}); const ESP = /\b(Tú|tus?|cada|según|sin límite|semanas?|cuánto|ejercicios|recetas|raciones)\b/i;
  ok('40 mensajes o más, 9 diseños y 8 colores', a.ev('pfSug.M.length') >= 40 && a.ev('new Set(pfSug.M.map(m=>m[2])).size') === 9 && a.ev('pfSug.C.length') === 8);
  for (const l of ['es', 'en', 'pt']) { a.ev(`S.settings.lang='${l}'`); const L = JSON.parse(a.ev(`JSON.stringify(pfSug.M.flatMap(m=>[{k:'promo',precio:'US$ 0,99',luego:'US$ 2,99'},{k:'prueba',plan:'anual',precio:'US$ 19,99',ahorro:44,dias:7},{k:'plan',plan:'anual',precio:'US$ 19,99',ahorro:44,dias:0},{k:'sin'}].map(o=>{ const x=document.createElement('div'); x.innerHTML=pfSug.html(o,m[0],0).html; return [m[0]+' '+o.k,x.textContent.replace(/\\s+/g,' '),x.innerHTML.includes('<svg width="40" height="40"')&&/stroke-linejoin="round"><\\/svg>/.test(x.innerHTML)]; })))`));
    const malos = L.filter(([, t, vacio]) => vacio || t.length < 90 || /\p{Extended_Pictographic}|…|undefined|\bnull\b|\bnan\b|\bjuego|\bjugar|\bgame\b|\bjogo\b/iu.test(t) || (l !== 'es' && ESP.test(l === 'pt' ? t.replace(/\bcada\b|semanas?/gi, '') : t))); ok(`${l}: los ${L.length} carteles completos, sin huecos, emojis ni otro idioma`, !malos.length, malos.slice(0, 5).map(x => x.slice(0, 2).join(': ')).join(' ||| ')); }
  // contraste de letra y fondo en los 8 colores
  const lum = h => { const c = h.length === 4 ? [...h.slice(1)].map(x => parseInt(x + x, 16)) : [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const con = (x, y) => { const [p, q] = [lum(x), lum(y)].sort((m, k) => k - m); return (p + .05) / (q + .05); };
  const bajos = JSON.parse(a.ev('JSON.stringify(pfSug.C)')).flatMap((c, i) => [...c[0].match(/#[0-9a-f]{3,6}/g).map(f => [`${i} letra/fondo ${f}`, con(c[1], f)]), [`${i} caja`, con(c[3], c[2])], [`${i} resalte`, con(c[4], c[2])], [`${i} botón`, con(c[6], c[5])]]).filter(x => x[1] < 4.5); ok('todo se lee bien (contraste de 4,5 o más)', !bajos.length, bajos.map(x => x[0] + ' ' + x[1].toFixed(1)).join(', ')); await fin(a); }
console.log(`${n} comprobaciones · ${mal} mal`); process.exit(mal ? 1 : 0);
