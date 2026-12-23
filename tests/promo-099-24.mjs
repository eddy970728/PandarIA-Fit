// 2.0 (23 dic, Eddy: opción A) · promo «Primer mes a 0,99» que la app enseña sola, solo a quien nunca se suscribió:
// - Android: la oferta «primer-mes-099» del mensual (Google Play solo la manda a quien puede usarla); se compra esa oferta exacta
//   y se enseña su precio del primer mes (parche del plugin de compras). Sin la oferta (p. ej. ya se suscribió) no sale nada.
// - iPhone: código de oferta personalizado de Apple (lo pone la compilación desde un secreto; aquí uno de prueba) y solo si Apple
//   dice que la cuenta aún puede usar la oferta de bienvenida; al tocar se abre la pantalla de canje con el código ya escrito.
// - Al salir de Premium sin suscribirse, una sola vez, una ventana con la promo (después de cerrar, sin cruzarse con el gesto).
// - Los días gratis siguen igual y los textos van en español, inglés y portugués.
// Uso: node tests/promo-099-24.mjs (corre Android y iPhone)
import { spawnSync } from 'node:child_process';
if (!process.env.HIJO) {
  let mal = 0;
  for (const [nombre, env] of [['Android', { PLAT: 'android', NATIVO: '1' }], ['iPhone', { PLAT: 'ios', NATIVO: '1' }]]) {
    const r = spawnSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, ...env, HIJO: '1' }, encoding: 'utf8', timeout: 600000, maxBuffer: 64 * 1024 * 1024 });
    console.log(`— ${nombre}\n` + (r.stdout || '').trim() + (r.status ? '\n' + (r.stderr || '').slice(-800) : ''));
    if (r.status !== 0 || !/✓ Todo correcto/.test(r.stdout || '')) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataformas con fallos` : '\n✓ Todo correcto · promo «Primer mes a 0,99» (Android e iPhone)');
  process.exit(mal ? 1 : 0);
}
const { abrirApp, IOS } = await import('./sim/app.mjs');
const T0 = Date.UTC(2026, 11, 23, 15, 0, 0);
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + String(x || '').slice(0, 300)}`); if (!c) mal++; };
const tick = async (n = 12) => { for (let i = 0; i < n; i++) await new Promise(r => setImmediate(r)); };
const ID = { mensual: 'com.pandaria.fit.premium.mensual', trimestral: 'com.pandaria.fit.premium.trimestral', anual: 'com.pandaria.fit.premium.anual' };
const semana = { price: 0, priceString: 'Gratis', numberOfPeriods: 1, subscriptionPeriod: { numberOfUnits: 1, unit: 1, unitString: 'week' } };
// productos como los da el plugin: en Android, una entrada por plan base y otra por oferta; en iPhone, una por producto
function productos({ promo = true, eleg = 2 } = {}) {
  if (IOS) return [
    { identifier: ID.mensual, price: 2.99, priceString: 'US$ 2,99', introductoryPrice: semana, introEligibility: eleg },
    { identifier: ID.trimestral, price: 6.99, priceString: 'US$ 6,99', introductoryPrice: semana, introEligibility: eleg },
    { identifier: ID.anual, price: 19.99, priceString: 'US$ 19,99', introductoryPrice: semana, introEligibility: eleg }];
  const L = [
    { identifier: 'mensual', price: 2.99, priceString: 'US$ 2,99', offerToken: 'tokM' },
    { identifier: 'mensual', offerId: 'prueba-3-dias', price: 2.99, priceString: 'US$ 2,99', offerToken: 'tokP' },
    { identifier: 'mensual', offerId: 'quedate-1mes-099', price: 2.99, priceString: 'US$ 2,99', offerToken: 'tokQ', introductoryPrice: { price: 0.99, priceString: 'US$ 0,99' } },
    { identifier: 'trimestral', price: 6.99, priceString: 'US$ 6,99', offerToken: 'tokT' },
    { identifier: 'anual', price: 19.99, priceString: 'US$ 19,99', offerToken: 'tokA' },
    { identifier: 'anual', offerId: 'prueba-7-dias', price: 19.99, priceString: 'US$ 19,99', offerToken: 'tokA7' }];
  if (promo) L.push({ identifier: 'mensual', offerId: 'primer-mes-099', price: 2.99, priceString: 'US$ 2,99', offerToken: 'tok099', introductoryPrice: { price: 0.99, priceString: 'US$ 0,99' } });
  return L;
}
async function abrir({ lang = 'es', promo = true, eleg = 2, codigo = 'PRUEBA123', hubo = false } = {}) {
  const NP = { compras: [], getProducts: async () => ({ products: productos({ promo, eleg }) }), getPurchases: async () => ({ purchases: [] }),
    purchaseProduct: async o => { NP.compras.push(o); throw new Error('user cancelled'); }, restorePurchases: async () => ({}), manageSubscriptions: async () => ({}) };
  const storage = hubo ? { 'pf-hubo-sub': '1' } : {};
  const a = await abrirApp({ t0: T0, storage, antes: w => { const old = w.Capacitor.Plugins; w.Capacitor.Plugins = new Proxy({}, { get: (t, k) => k === 'NativePurchases' ? NP : old[k] });
    if (codigo) w.__PF_PROMO_IOS = codigo; w.__abiertos = []; w.__pfAbrir = u => w.__abiertos.push(u); } });
  a.ev(`S.settings.onboarded=true; S.settings.lang='${lang}'; try{ applyLang(); }catch(e){} render();`);
  await tick(); a.avanzar(500); await tick();
  a.ev('A.openPremium()'); await tick(30); a.avanzar(300); await tick(30);
  return { a, NP };
}
const capa = a => a.ev(`(document.querySelector('#layers .layer:last-child')||{}).textContent||''`);
const modal = a => a.ev(`(document.getElementById('modals')||{}).textContent||''`);
const cerrarPremium = async a => { a.ev('closeLayer()'); a.avanzar(500); await tick(20); };

// 1 · quien nunca se suscribió ve la promo, con su precio, junto a los días gratis
{
  const { a, NP } = await abrir();
  const t = capa(a), pr = a.ev('JSON.stringify(window.pfPromo())');
  ok('sale la promo arriba («Oferta especial · una sola vez»)', /OFERTA ESPECIAL · UNA SOLA VEZ/.test(t) && /Tu primer mes por/.test(t), t.slice(0, 300));
  ok(IOS ? 'iPhone: dice 0,99 USD o su equivalente, y luego el precio del mensual' : 'Android: dice el precio exacto del primer mes y luego el del mensual',
    IOS ? /0,99 USD \(o su equivalente en tu moneda\), luego US\$ 2,99 al mes/.test(t) : /Tu primer mes por US\$ 0,99, luego US\$ 2,99 al mes/.test(t), t.match(/Tu primer mes[^.]*/));
  ok('avisa de que es esto o los días gratis', /Es esto o los días gratis/.test(t));
  ok('los días gratis siguen saliendo', /7 días gratis/.test(t));
  ok(IOS ? 'iPhone: la promo es el código de prueba' : 'Android: la promo es la oferta primer-mes-099 (no la de quedarse)', IOS ? JSON.parse(pr).code === 'PRUEBA123' : JSON.parse(pr).offerToken === 'tok099', pr);
  a.tocar('pfPromo'); await tick(30); a.avanzar(500); await tick(30);
  if (IOS) ok('iPhone: al tocar se abre la pantalla de canje de Apple con el código ya escrito', a.w.__abiertos[0] === 'https://apps.apple.com/redeem?ctx=offercodes&id=6840140159&code=PRUEBA123', JSON.stringify(a.w.__abiertos));
  else ok('Android: al tocar se compra el mensual con esa oferta exacta', NP.compras.length === 1 && NP.compras[0].planIdentifier === 'mensual' && NP.compras[0].offerToken === 'tok099', JSON.stringify(NP.compras));
  ok('sin errores', !a.errores.length, a.errores.join(' | '));
  await a.cerrar();
}
// 2 · al salir de Premium sin suscribirse: la ventana una sola vez
{
  const { a } = await abrir();
  await cerrarPremium(a);
  const m1 = modal(a);
  ok('al salir de Premium sale una vez «Antes de irte: una oferta especial»', /Antes de irte: una oferta especial/.test(m1) && /Lo quiero/.test(m1) && /Ahora no/.test(m1), m1.slice(0, 200));
  a.ev('while(MODALS.length) closeModal();'); a.avanzar(300); await tick();
  a.ev('A.openPremium()'); await tick(30); a.avanzar(300); await tick(30); await cerrarPremium(a);
  ok('la segunda vez ya no sale', !/Antes de irte/.test(modal(a)), modal(a).slice(0, 120));
  ok('sin errores', !a.errores.length, a.errores.join(' | '));
  await a.cerrar();
}
// 3 · quien no puede usarla no ve nada (ni en Premium ni al salir)
for (const [n, o] of [
  [IOS ? 'iPhone: Apple dice que ya no puede usar la oferta de bienvenida' : 'Android: Google Play no manda la oferta (ya se suscribió)', IOS ? { eleg: 1 } : { promo: false }],
  ['ya tuvo una suscripción en este teléfono', { hubo: true }],
  ...(IOS ? [['iPhone: compilación sin código (sin el secreto)', { codigo: '' }], ['iPhone: Apple no sabe si puede usarla', { eleg: 0 }]] : [])]) {
  const { a } = await abrir(o);
  const t = capa(a);
  ok(`${n}: sin promo`, !/OFERTA ESPECIAL|Tu primer mes por/.test(t) && a.ev('window.pfPromo()') === null, t.slice(0, 200));
  await cerrarPremium(a);
  ok(`${n}: y al salir no sale ninguna ventana`, !/Antes de irte/.test(modal(a)));
  await a.cerrar();
}
// 4 · inglés y portugués
for (const [lang, re] of [['en', /SPECIAL OFFER · ONE TIME ONLY[\s\S]*Your first month for[\s\S]*It is this or the free days/], ['pt', /OFERTA ESPECIAL · SÓ UMA VEZ[\s\S]*Seu primeiro mês por[\s\S]*É isto ou os dias grátis/]]) {
  const { a } = await abrir({ lang });
  ok(`${lang}: la promo traducida`, re.test(capa(a)), capa(a).slice(0, 200));
  await cerrarPremium(a);
  ok(`${lang}: la ventana al salir traducida`, lang === 'en' ? /Before you go: a special offer[\s\S]*I want it/.test(modal(a)) : /Antes de sair: uma oferta especial[\s\S]*Eu quero/.test(modal(a)), modal(a).slice(0, 160));
  await a.cerrar();
}
console.log(res.join('\n'));
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(mal ? 1 : 0);
