/* ============ PandarIA Fit · Premium (P1 + P2) ============
   Código de teléfono, verificación de licencias firmadas por PandarIA Unlocker
   (ECDSA P-256) y candados de las funciones Premium. Funciona sin internet. */
(function(){
  const PUB = 'BJpnO5SDxv3Z8ECzomAf5EsWoD0a2WNwi4bqS15vicZmftuV/hBwsjrpJ27o2Tc2wjxscWV5cYfqFQ+W6NXdncU=';
  const MAIL = 'lunadoggybrustudios@gmail.com';
  const AB = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // sin 0, 1, I ni O
  const EPOCH = Date.UTC(2026, 0, 1), DAYMS = 86400000;
  const C = window.Capacitor, native = !!(C && C.isNativePlatform && C.isNativePlatform());
  const P = n => native ? ((C.Plugins && C.Plugins[n]) || (C.registerPlugin ? C.registerPlugin(n) : null)) : null;
  const FS = P('Filesystem'), Device = P('Device'), Share = P('Share'), NP = P('NativePurchases');
  /* ---------- Suscripción de Google Play (1.0) ----------
     Producto «premium» con planes base «mensual», «trimestral» y (2.0) «anual», con prueba gratis configurada en Play Console.
     Sin servidor: se mira en el teléfono si la suscripción está activa y se recuerda por si no hay internet. */
  const SUB_ID = 'premium', PLANS = ['mensual', 'trimestral', 'anual'], LSS = 'pf-suscripcion';
  // 1.4 · iPhone/iPad: el App Store usa un producto por plan (mismo grupo de suscripción). El código está listo, pero
  // mientras la app no esté publicada en el App Store no hay productos que cargar y se muestra un aviso.
  const IOS = native && C.getPlatform && C.getPlatform() === 'ios';
  const IOS_IDS = {mensual: 'com.pandaria.fit.premium.mensual', trimestral: 'com.pandaria.fit.premium.trimestral',
    // 2.0 · plan anual (Eddy, 23 dic): 19,99 USD/año en iPhone y Android, y familiar anual 34,99 USD/año solo en iPhone
    anual: 'com.pandaria.fit.premium.anual', famAnual: 'com.pandaria.fit.premium.familiar.anual',
    // 2.0 · Batería 5 (entrega 4): plan familiar solo en iPhone (Eddy, 22 dic): 4,99 USD/mes y 11,99 USD/trimestre, hasta 6 personas con
    // Compartir en familia de Apple. Apple lo gestiona todo; la app lo reconoce como Premium (también a quien lo recibe de su familia).
    // Los botones solo salen cuando estos productos existen en App Store Connect.
    famMensual: 'com.pandaria.fit.premium.familiar.mensual', famTrimestral: 'com.pandaria.fit.premium.familiar.trimestral'};
  const FAM = ['famMensual', 'famTrimestral', 'famAnual'];
  // 2.0 · promo «Primer mes a 0,99» (Eddy, 23 dic, opción A): solo para quien nunca se suscribió, una vez por cuenta y sin sumarse
  // a los días gratis (es una cosa o la otra). Android: la oferta «primer-mes-099» del plan mensual, que Google Play solo devuelve a
  // quien puede usarla. iPhone: un código de oferta personalizado de Apple (solo para nuevos suscriptores) que se abre ya escrito en
  // la pantalla de canje de Apple. El código lo pone la compilación de iPhone desde el secreto IOS_PROMO_PRIMER_MES de GitHub:
  // nunca está en el repositorio. Sin código (web, pruebas o una compilación sin el secreto), en iPhone no sale la promo.
  const PROMO_IOS = '';
  const PROMO_ID = 'primer-mes-099', PROMO_URL = 'https://apps.apple.com/redeem?ctx=offercodes&id=6840140159&code=', LSPV = 'pf-promo099-visto';
  let PROMO = null;
  // 1.13.2: periodo de gracia de facturación (activado en App Store Connect). Si Apple no puede cobrar la renovación,
  // la suscripción sigue en «inGracePeriod» unos días con la fecha de fin ya pasada, y Premium debe seguir abierto.
  // En Android no hace falta: durante la gracia Google Play mantiene la compra como pagada.
  const iosActiva = x => Object.values(IOS_IDS).includes(x.productIdentifier) && (x.isActive === true || x.subscriptionState === 'inGracePeriod' || (!!x.expirationDate && Date.parse(x.expirationDate) > Date.now()));
  let SUB = null; try{ SUB = JSON.parse(localStorage.getItem(LSS) || 'null'); }catch(e){}
  let PRODS = null, BUSY = false;
  // 1.9.1: el plugin de compras de Android cierra la conexión con Google Play al empezar cada llamada, así que dos llamadas
  // a la vez (precios y estado de la suscripción) se cortaban entre sí y a veces no salían los precios. Ahora van en fila.
  let NPQ = Promise.resolve();
  const npCall = fn => { const r = NPQ.then(() => fn()); NPQ = r.catch(() => {}); return r; };
  const saveSub = () => { try{ localStorage.setItem(LSS, JSON.stringify(SUB)); }catch(e){} };
  // 1.13 · prueba de 3 días: Apple y Google solo la dan a quien nunca tuvo una suscripción ni una prueba de la app
  const huboSub = () => { try{ return localStorage.getItem('pf-hubo-sub') === '1'; }catch(e){ return false; } };
  const huboSubMarcar = () => { try{ localStorage.setItem('pf-hubo-sub', '1'); }catch(e){} };
  if (SUB && SUB.active) huboSubMarcar();
  window.pfPuedePrueba = () => { if (huboSub()) return false; const P = PRODS && Object.values(PRODS); return P && P.length ? P.some(x => x.trial) : true; };
  // 1.1: la suscripción comprobada vale 7 días sin conexión. Después hay que volver a comprobarla con Google Play.
  // Si la fecha del teléfono va hacia atrás respecto a la última comprobación, también se pide comprobar.
  const SUB_DAYS = 7;
  const subOk = () => { if (!SUB || !SUB.active || typeof SUB.at !== 'number') return false; const d = Date.now() - SUB.at; return d < SUB_DAYS * 86400000 && d > -3600000; };
  const subStale = () => !!(SUB && SUB.active) && !subOk();
  async function subRefresh(){
    if (!NP) return;
    try{
      const r = await npCall(() => NP.getPurchases({productType:'subs'}));
      const p = (r.purchases || []).find(x => IOS ? iosActiva(x) : (x.productIdentifier === SUB_ID && String(x.purchaseState) === '1'));
      // 1.13: ¿ya tuvo una suscripción o una prueba alguna vez? (en iPhone llegan también las caducadas) → sin los días gratis
      if (p || (r.purchases || []).some(x => IOS ? Object.values(IOS_IDS).includes(x.productIdentifier) : x.productIdentifier === SUB_ID)) huboSubMarcar();
      const was = subOk();
      SUB = {active: !!p, at: Date.now()}; saveSub();
      if (was !== subOk() && typeof render === 'function'){ render.keep = true; render(); if (LAYERS.length) refreshTop(); if (typeof scheduleNotifs === 'function') scheduleNotifs(); }
    }catch(e){}
  }
  // 1.9.1: en Android, Google Play solo devuelve las ofertas (la prueba de 3 días) a quien puede usarlas, y el plugin no marca
  // la prueba en esas ofertas. Si un plan trae una oferta además del plan base, esa oferta es la prueba: se muestra y se compra.
  // 2.0 · prueba de 7 días (Eddy, 22 dic; tiendas cambiadas el 23 dic). En Android la oferta de los planes viejos se sigue
  // llamando «prueba-3-dias» (Google no deja cambiar el ID de una oferta) pero dura 7 días; la del anual es «prueba-7-dias».
  // Solo estas ofertas cuentan como prueba: cualquier otra oferta que se cree en Play Console (p. ej. 0,99 el primer mes
  // o la de regreso) no se usa sola por aparecer en la lista; se elige por su nombre cuando la app lo decida.
  const PRUEBAS = {'prueba-3-dias': 7, 'prueba-7-dias': 7}, UNI = {day: 1, week: 7, month: 30, year: 365};
  // días de una oferta de Apple (periodo × número de periodos); 0 si no se puede saber
  const diasDe = d => { try{ const sp = d && d.subscriptionPeriod; if (!sp) return 0; const u = UNI[sp.unitString] || [1, 7, 30, 365][sp.unit] || 0; return (sp.numberOfUnits || 0) * u * Math.max(1, d.numberOfPeriods || 1); }catch(e){ return 0; } };
  function planDe(pl, os){
    const base = os.find(x => !x.offerId) || os[0], oferta = IOS ? null : os.find(x => x.offerId && PRUEBAS[x.offerId]);
    // iPhone: la oferta de introducción gratis, si Apple dice que esta cuenta puede usarla (1 = ya no puede)
    const ip = IOS && base.introductoryPrice && !(base.introductoryPrice.price > 0) && base.introEligibility !== 1 ? base.introductoryPrice : null;
    const dias = oferta ? PRUEBAS[oferta.offerId] : ip ? (diasDe(ip) || 7) : 0;
    return {plan: pl, price: base.price, priceString: base.priceString, offerToken: (oferta || base).offerToken, trial: dias > 0, dias};
  }
  // la promo de 0,99 si esta cuenta puede usarla (si no, null): en iPhone, Apple dice si aún puede usar la oferta de bienvenida
  // (2 = sí: nunca se suscribió); en Android, Google Play solo manda la oferta a quien puede usarla
  function promoDe(L){
    try{
      if (huboSub() || !L || !L.length) return null;
      if (IOS){ const code = String(PROMO_IOS || window.__PF_PROMO_IOS || '');
        const bm = L.find(x => x.identifier === IOS_IDS.mensual);
        return code && /^[A-Z0-9]{4,64}$/.test(code) && bm && bm.introEligibility === 2 ? {ios: true, code} : null; }
      const o = L.find(x => x.identifier === 'mensual' && x.offerId === PROMO_ID);
      // (el precio del primer mes llega con el parche del plugin de compras; sin él se dice «un precio especial»)
      return o && o.offerToken ? {offerToken: o.offerToken, priceString: (o.introductoryPrice && o.introductoryPrice.priceString) || ''} : null;
    }catch(e){ return null; }
  }
  window.pfPromo = () => PROMO;   // para las pruebas
  let prodT = 0;
  async function loadProducts(intento){
    if (!NP) return; prodT = Date.now();
    try{
      const r = await npCall(() => NP.getProducts({productIdentifiers: IOS ? Object.values(IOS_IDS) : [SUB_ID], productType:'subs'}));
      const L = r.products || [], out = {};
      PLANS.forEach(pl => { const os = L.filter(x => x.identifier === (IOS ? IOS_IDS[pl] : pl)); if (os.length) out[pl] = planDe(pl, os); });
      if (IOS) FAM.forEach(pl => { const os = L.filter(x => x.identifier === IOS_IDS[pl]); if (os.length) out[pl] = planDe(pl, os); });
      PRODS = out; PROMO = promoDe(L);
    }catch(e){ PRODS = {}; PROMO = null; }
    // si falló (sin conexión un momento), se reintenta una vez
    if (!Object.keys(PRODS).length && !intento && !IOS){ setTimeout(() => loadProducts(1), 1500); }
    const t = LAYERS[LAYERS.length - 1]; if (t && (t.t === 'premium' || t.t === 'hazte' || t.t === 'onboard')) refreshTop();
  }
  window.pfPlanDe = planDe;
  // 1.9.3: la bienvenida enseña los planes con su precio real de Google Play
  window.pfPlanes = () => PRODS && Object.keys(PRODS).length ? PRODS : null;
  window.pfCargarPlanes = () => loadProducts(); // para las pruebas
  window.pfSubActive = () => subOk();
  const subtle = window.crypto && crypto.subtle;
  const enc = s => new TextEncoder().encode(s);
  const b64bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  /* ---------- Base32 propio ---------- */
  function toB32(bytes, nChars){
    let bits = 0, val = 0, out = '';
    for (const b of bytes){ val = (val << 8) | b; bits += 8; while (bits >= 5){ out += AB[(val >>> (bits - 5)) & 31]; bits -= 5; } val &= (1 << bits) - 1; }
    if (bits > 0) out += AB[(val << (5 - bits)) & 31];
    return nChars ? out.slice(0, nChars) : out;
  }
  function fromB32(str, nBytes){
    let bits = 0, val = 0; const out = [];
    for (const ch of str){ const v = AB.indexOf(ch); if (v < 0) return null; val = (val << 5) | v; bits += 5; if (bits >= 8){ out.push((val >>> (bits - 8)) & 255); bits -= 8; val &= (1 << bits) - 1; } }
    return Uint8Array.from(out.slice(0, nBytes));
  }
  const sha = async s => new Uint8Array(await subtle.digest('SHA-256', enc(s)));
  const clean = s => String(s || '').toUpperCase().replace(/^\s*PFU?-?/, '').replace(/[^A-Z0-9]/g, '');
  async function checkChars(body){ return toB32(await sha('pandaria-chk|' + body), 2); }

  /* ---------- Identidad de esta instalación ---------- */
  let DEV = null, DEVMODEL = '', PREM = null; // PREM: {exp:'P'|'YYYY-MM-DD', code, at}
  const LSI = 'pf-install', LSL = 'pf-license';
  async function readFile(path){ try{ return (await FS.readFile({path, directory:'DATA', encoding:'utf8'})).data; }catch(e){ return null; } }
  async function writeFile(path, data){ try{ await FS.writeFile({path, directory:'DATA', encoding:'utf8', data}); }catch(e){} }
  async function installId(){
    let id = FS ? await readFile('pf-install.txt') : null;
    if (!id){ try{ id = localStorage.getItem(LSI); }catch(e){} }
    if (!id){ const r = crypto.getRandomValues(new Uint8Array(16)); id = Array.from(r, b => b.toString(16).padStart(2,'0')).join(''); }
    try{ localStorage.setItem(LSI, id); }catch(e){}
    if (FS) await writeFile('pf-install.txt', id);
    return id;
  }
  async function deviceCode(){
    let hw = 'web';
    if (Device){ try{ hw = (await Device.getId()).identifier || 'android'; }catch(e){}
      try{ const i = await Device.getInfo(); DEVMODEL = [i.manufacturer, i.model].filter(Boolean).join(' '); }catch(e){} }
    const body = toB32(await sha(`pandaria-fit|${hw}|${await installId()}`), 12);
    return body + await checkChars(body);
  }
  const fmtDev = c => c ? `PF-${c.slice(0,4)}-${c.slice(4,8)}-${c.slice(8,12)}-${c.slice(12,14)}` : '…';
  // Código de cuenta (0.9): sale del identificador interno de la cuenta de Google, nunca del correo
  let ACC = null;
  async function accountCode(){ const c = typeof S !== 'undefined' && S && S.settings && S.settings.cloud; if (!c || !c.sub) return null;
    const body = toB32(await sha(`pandaria-fit|acct|${c.sub}`), 12); return body + await checkChars(body); }
  const fmtAcc = c => c ? `PA-${c.slice(0,4)}-${c.slice(4,8)}-${c.slice(8,12)}-${c.slice(12,14)}` : '…';

  /* ---------- Licencia ---------- */
  let pubKey = null;
  async function key(){ if (!pubKey) pubKey = await subtle.importKey('raw', b64bytes(PUB), {name:'ECDSA', namedCurve:'P-256'}, false, ['verify']); return pubKey; }
  // v1: código para un teléfono. v2: código para una cuenta de Google (vale en cualquier teléfono con esa cuenta).
  async function verify(code, dev, acc){
    const c = clean(code); if (c.length < 100) return null;
    const bytes = fromB32(c, 66); if (!bytes || bytes.length < 66) return null;
    const days = (bytes[0] << 8) | bytes[1], sig = bytes.slice(2, 66);
    const exp = days === 0 ? 'P' : new Date(EPOCH + days * DAYMS).toISOString().slice(0, 10);
    try{
      if (dev && await subtle.verify({name:'ECDSA', hash:'SHA-256'}, await key(), sig, enc(`PANDARIA-FIT|v1|${dev}|${exp}`))) return {exp, code: c, kind: 'dev'};
      if (acc && await subtle.verify({name:'ECDSA', hash:'SHA-256'}, await key(), sig, enc(`PANDARIA-FIT|v2|${acc}|${exp}`))) return {exp, code: c, kind: 'acct', acc};
      // v3 (1.11.1): código para la revisión de Google Play. Vale en cualquier teléfono Android, pero siempre con fecha de fin (nunca permanente)
      if (exp !== 'P' && await subtle.verify({name:'ECDSA', hash:'SHA-256'}, await key(), sig, enc(`PANDARIA-FIT|v3|review|${exp}`))) return {exp, code: c, kind: 'review'};
      return null;
    }catch(e){ return null; }
  }
  // 1.1: los códigos de regalo se miden con la fecha más alta que la app haya visto, así que atrasar el reloj no alarga un código vencido.
  const LSD = 'pf-maxdia'; let MAXD = null;
  function hoyGuard(){
    const t = new Date().toISOString().slice(0, 10);
    if (MAXD === null){ try{ MAXD = localStorage.getItem(LSD) || ''; }catch(e){ MAXD = ''; } }
    if (t > MAXD){ MAXD = t; try{ localStorage.setItem(LSD, t); }catch(e){} }
    return MAXD;
  }
  const expired = l => l && l.exp !== 'P' && hoyGuard() > l.exp;
  // 1.10 · iPhone/iPad: Premium solo con compras de Apple (norma 3.1.1 de la App Store). Los códigos de regalo propios valen solo en Android;
  // en iPhone, para regalar Premium se usan los códigos de oferta de Apple (App Store Connect › Suscripciones › Códigos de oferta).
  const licOk = () => !IOS && !!(PREM && !expired(PREM) && (PREM.kind !== 'acct' || PREM.acc === ACC));
  window.isPremium = () => licOk() || subOk();
  window.premiumInfo = () => PREM;
  async function loadLicense(){
    let raw = FS ? await readFile('pf-license.json') : null;
    if (!raw){ try{ raw = localStorage.getItem(LSL); }catch(e){} }
    if (!raw) return;
    try{
      const l = JSON.parse(raw);
      // una licencia de cuenta se guarda aunque ahora no haya sesión: vuelve a valer al entrar con esa cuenta
      if (l.kind === 'acct' && l.acc && l.acc !== ACC){ const v0 = await verify(l.code, null, l.acc); if (v0) PREM = Object.assign({at: l.at || Date.now()}, v0); return; }
      const v = await verify(l.code, DEV, ACC);
      if (v){ PREM = Object.assign({at: l.at || Date.now()}, v); try{ localStorage.setItem(LSL, JSON.stringify(PREM)); }catch(e){} if (FS) writeFile('pf-license.json', JSON.stringify(PREM)); }
    }catch(e){}
  }
  async function saveLicense(){ const raw = JSON.stringify(PREM); try{ localStorage.setItem(LSL, raw); }catch(e){} if (FS) await writeFile('pf-license.json', raw); }
  // Llamadas desde la copia en Drive (index.html)
  window.pfAccountChanged = async () => { try{ ACC = await accountCode(); }catch(e){ ACC = null; } render.keep = true; render(); if (LAYERS.length) refreshTop(); if (typeof scheduleNotifs === 'function') scheduleNotifs(); };
  window.pfAccountLicense = () => (PREM && PREM.kind === 'acct') ? {code: PREM.code, acc: PREM.acc, at: PREM.at} : null;
  window.pfRestoreAccountLicense = async l => {
    try{ if (IOS || !l || !l.code) return; if (!ACC) ACC = await accountCode(); if (PREM && PREM.kind === 'dev' && !expired(PREM)) return;
      const v = await verify(l.code, null, ACC); if (!v || expired(v)) return;
      PREM = Object.assign({at: l.at || Date.now()}, v); await saveLicense(); render.keep = true; render(); toast('Premium recuperado con tu cuenta');
    }catch(e){} };
  async function activate(code){
    const v = await verify(code, DEV, ACC);
    if (!v) return false;
    if (expired(v)) return 'expired';
    PREM = Object.assign({at: Date.now()}, v);
    const raw = JSON.stringify(PREM);
    try{ localStorage.setItem(LSL, raw); }catch(e){}
    if (FS) await writeFile('pf-license.json', raw);
    return true;
  }
  const fmtExp = e => e === 'P' ? 'permanente' : `hasta el ${fmtDate(new Date(e + 'T12:00:00').getTime())}`;

  /* ---------- Pantalla Premium ---------- */
  const BENEFITS = [
    ['spark','PandarIA completo','Sube pesos y repeticiones por ti, detecta estancamientos, renueva tus rutinas y planifica bloques y descargas.'],
    ['target','Rutinas a tu medida','Rutina por grupo muscular y plan semanal completo «Confía en PandarIA».'],
    ['compass','Todo Explorar','Rutinas de nivel Medio y Difícil, y Fuerza pura, Kettlebell, Running y Boxeo.'],
    ['chart','Progreso a fondo','Gráficas, series por músculo, informes semanales, desequilibrios y metas con fecha.'],
    ['timer','Intervalos sin límite','HIIT, EMOM y AMRAP personalizados.'],
    ['camera','Fotos de progreso','Guarda fotos y compáralas lado a lado.'],
    ['leaf','Calorías y macros','Tu objetivo diario de calorías y macros, y tu diario de comidas comparado con él, día a día y semana a semana.'],
    ['spark','Calidad de la dieta y menús','Fibra, sodio y proteína por comida en tu diario, y ejemplos de menú con tus calorías, tu alimentación y tus alergias.'],
    ['list','Alimentos y recetas sin límite','En la versión gratis, hasta 10. Registrar comidas es gratis.'],
    ['dumbbell','Rutinas ilimitadas','En la versión gratis, hasta 3 (contando las archivadas).'],
    ['edit','Ejercicios propios ilimitados','En la versión gratis, hasta 5.'],
    ['flame','Músculos en las animaciones','Mira en rojo qué músculos trabajan en cada ejercicio, y descansos ajustados por PandarIA en cada serie.']
  ];
  const REASONS = {
    pandaria:'Las rutinas diseñadas por PandarIA son parte de Premium.', explore:'Esta rutina es parte de Premium.', intervals:'Este modo de intervalos es parte de Premium.',
    history:'Esta sección del historial es parte de Premium.', photos:'Las fotos de progreso son parte de Premium.', nutrition:'Las calorías y macros son parte de Premium.', diario:'Comparar tu diario con tu objetivo de calorías y macros, y ver tu semana, es parte de Premium.', alimProp:'En la versión gratis puedes crear hasta 10 alimentos y recetas propios.', calidad:'La calidad del día (fibra, sodio y proteína por comida) es parte de Premium.', menu:'Los ejemplos de menú hechos con tus calorías y tus preferencias son parte de Premium.',
    scan:'Escanear códigos de barras es parte de Premium.',
    recetas:'Las 2.185 recetas completas (raciones a tu medida, variantes, filtros, favoritas y sustitutos) son parte de Premium. Gratis tienes 1 receta completa al día.',
    despensa:'Mi despensa completa (todas las recetas con lo que tienes, sugerencias y lo que falta) es parte de Premium. Gratis tienes 1 receta al día.',
    reloj:'Las opciones avanzadas del Apple Watch (zonas de pulso, comidas, secciones y complicaciones) son parte de Premium.',
    consulta:'Las preguntas sobre ti, respondidas con tus datos, son parte de Premium. Las preguntas generales se responden completas también en la versión gratis.',
    customEx:'En la versión gratis puedes crear hasta 5 ejercicios propios.', routines:'En la versión gratis puedes tener hasta 3 rutinas, contando las archivadas. Para crear otra, elimina alguna (en Mis rutinas o en Ajustes › Entrenamiento › Archivadas) o hazte Premium.', anim:'Ver los músculos que trabajan en cada animación es parte de Premium.', notif:'Este aviso es parte de Premium.'
  };
  // Opciones de compra (en Premium y en «Hazte Premium»)
  function compraBloque(){ let b = '';
      // 1.11: si los precios no llegaron (p. ej. la tienda tardó al abrir la app), se vuelven a pedir al entrar en Premium
      if (NP && PRODS && !Object.keys(PRODS).length && Date.now() - prodT > 8000) setTimeout(() => loadProducts(1), 0);
      b += `<div class="sec">${tx('Suscripción','Subscription')}</div><div class="card">`;
      if (!NP) b += `<p class="sm mut" style="margin:0;line-height:1.5">${tx('La suscripción se compra en la app instalada desde Google Play.','The subscription is bought in the app installed from Google Play.',{pt:'A assinatura é comprada no app instalado pelo Google Play.'})}</p>`;
      else if (!PRODS) b += `<p class="sm mut" style="margin:0">${tx('Cargando precios…','Loading prices…')}</p>`;
      else if (!Object.keys(PRODS).length && IOS) b += `<p class="sm mut" style="margin:0;line-height:1.5">${tx('La suscripción no está disponible ahora. Revisa tu conexión y vuelve a intentarlo.','The subscription is not available right now. Check your connection and try again.')}</p>`;
      else if (!Object.keys(PRODS).length) b += `<p class="sm mut" style="margin:0;line-height:1.5">${tx('La suscripción no está disponible ahora. Revisa tu conexión y vuelve a intentarlo.','The subscription is not available right now. Check your connection and try again.')}</p>`;
      else {
        // 2.0: plan anual (el que más ahorra va primero y destacado) y la prueba con sus días reales (7)
        const m = PRODS.mensual, q = PRODS.trimestral, a = PRODS.anual;
        const ahorroDe = (x, n) => m && x && m.price > 0 ? Math.round((1 - x.price / (m.price * n)) * 100) : 0;
        const ahorra = n => n > 0 ? ` · ${tx('ahorras','save',{pt:'economize'})} ${n} %` : '';
        const gratis = x => x && x.trial ? tx(`${x.dias} días gratis, luego `, `${x.dias} free days, then `, {pt: `${x.dias} dias grátis, depois `}) : '';
        const BS = 'height:auto;min-height:48px;padding:10px 14px;line-height:1.3;text-align:center', DIS = BUSY ? ' disabled' : '';
        let primero = true; const boton = (v, x, txt) => { const h = `<button class="btn${primero ? ' pri' : ''} wide" style="${primero ? '' : 'margin-top:8px;'}${BS}" data-a="pfBuy" data-v="${v}"${DIS}>${txt}</button>`; primero = false; return h; };
        // 2.0 · promo «Primer mes a 0,99», arriba y destacada, solo si esta cuenta puede usarla
        if (PROMO && m && !isPremium()){
          const pr = PROMO.ios ? tx('0,99 USD (o su equivalente en tu moneda)', '0.99 USD (or the equivalent in your currency)', {pt: '0,99 USD (ou o equivalente na sua moeda)'})
            : PROMO.priceString ? esc(PROMO.priceString) : tx('un precio especial', 'a special price', {pt: 'um preço especial'});
          b += `<div class="xs b" style="letter-spacing:1px;margin:0 0 6px;text-align:center;color:var(--okt)">${tx('OFERTA ESPECIAL · UNA SOLA VEZ', 'SPECIAL OFFER · ONE TIME ONLY', {pt: 'OFERTA ESPECIAL · SÓ UMA VEZ'})}</div>`
            + `<button class="btn pri wide" style="${BS}" data-a="pfPromo"${DIS}>${tx('Tu primer mes por', 'Your first month for', {pt: 'Seu primeiro mês por'})} ${pr}, ${tx('luego', 'then', {pt: 'depois'})} ${esc(m.priceString)} ${tx('al mes', 'a month', {pt: 'por mês'})}</button>`
            + `<div class="xs mut" style="text-align:center;margin:6px 0 12px;line-height:1.45">${tx('Es esto o los días gratis: si eliges uno, el otro ya no está disponible.', 'It is this or the free days: once you choose one, the other is no longer available.', {pt: 'É isto ou os dias grátis: ao escolher um, o outro deixa de estar disponível.'})}</div>`;
          primero = false; }
        if (a) b += boton('anual', a, `${tx('Anual','Yearly',{pt:'Anual'})} · ${gratis(a)}${esc(a.priceString)} ${tx('al año','a year',{pt:'por ano'})}${ahorra(ahorroDe(a, 12))}`);
        if (q) b += boton('trimestral', q, `${tx('Trimestral','Quarterly',{pt:'Trimestral'})} · ${gratis(q)}${esc(q.priceString)} ${tx('cada 3 meses','every 3 months',{pt:'a cada 3 meses'})}${ahorra(ahorroDe(q, 3))}`);
        if (m) b += boton('mensual', m, `${tx('Mensual','Monthly',{pt:'Mensal'})} · ${gratis(m)}${esc(m.priceString)} ${tx('al mes','a month',{pt:'por mês'})}`);
        // Google Play y Apple solo dan la prueba a quien nunca tuvo una suscripción de esta app (así está en las dos tiendas).
        const fm = PRODS.famMensual, fq = PRODS.famTrimestral, fa = PRODS.famAnual;
        if (IOS && (fm || fq || fa)){ primero = false; b += `<div class="xs mut b" style="letter-spacing:1px;margin:14px 0 6px;text-align:center">${tx('PLAN FAMILIAR · HASTA 6 PERSONAS','FAMILY PLAN · UP TO 6 PEOPLE',{pt:'PLANO FAMÍLIA · ATÉ 6 PESSOAS'})}</div>`;
          let pf = true; const bf = (v, txt) => { const h = `<button class="btn wide" style="${pf ? '' : 'margin-top:8px;'}${BS}" data-a="pfBuy" data-v="${v}"${DIS}>${txt}</button>`; pf = false; return h; };
          if (fa) b += bf('famAnual', `${tx('Familiar anual','Family yearly',{pt:'Família anual'})} · ${gratis(fa)}${esc(fa.priceString)} ${tx('al año','a year',{pt:'por ano'})}`);
          if (fq) b += bf('famTrimestral', `${tx('Familiar trimestral','Family quarterly',{pt:'Família trimestral'})} · ${gratis(fq)}${esc(fq.priceString)} ${tx('cada 3 meses','every 3 months',{pt:'a cada 3 meses'})}`);
          if (fm) b += bf('famMensual', `${tx('Familiar mensual','Family monthly',{pt:'Família mensal'})} · ${gratis(fm)}${esc(fm.priceString)} ${tx('al mes','a month',{pt:'por mês'})}`);
          b += `<div class="xs mut" style="text-align:center;margin-top:8px;line-height:1.45">${tx('Con Compartir en familia de Apple: tu familia tiene Premium en sus propios iPhone, cada uno con sus datos.','With Apple Family Sharing: your family gets Premium on their own iPhones, each with their own data.',{pt:'Com o Compartilhamento Familiar da Apple: sua família tem Premium nos próprios iPhones, cada um com seus dados.'})}</div>`; }
        const dT = Math.max(0, ...[a, q, m, fa, fq, fm].filter(x => x && x.trial).map(x => x.dias || 0));
        if (dT) b += `<div class="sm" style="text-align:center;margin-top:10px;color:var(--okt);line-height:1.45"><b>${tx(`${dT} días gratis si es tu primera suscripción.`, `${dT} free days if this is your first subscription.`, {pt: `${dT} dias grátis se for sua primeira assinatura.`})}</b> ${tx('Si cancelas antes de que terminen, no se te cobra.','Cancel before they end and you are not charged.',{pt:'Se cancelar antes que terminem, não é cobrado.'})}</div>`;
        b += `<div class="xs mut" style="text-align:center;margin-top:10px;line-height:1.45">${tx('Se renueva sola hasta que la canceles en Google Play. Puedes cancelar cuando quieras y sigues con Premium hasta el final del período pagado.','It renews automatically until you cancel it in Google Play. You can cancel any time and keep Premium until the end of the paid period.',{pt:'Renova sozinha até você cancelar no Google Play. Você pode cancelar quando quiser e continua com Premium até o fim do período pago.'})}</div>${window.pfLegal ? pfLegal() : ''}`;
      }
      if (NP) b += `<button class="btn ghost wide sm" style="margin-top:8px" data-a="pfRestore">${tx('Restaurar compras','Restore purchases')}</button>`;
      b += `</div><button class="link sm" style="display:block;margin:14px auto 0" data-a="pfRegalo">${tx('¿No puedes pagarlo?','Can\'t afford it?')}</button>`;
      return b; }
  SCREENS.premium = p => {
    const on = isPremium();
    let b = `<div style="text-align:center;padding:8px 0 4px"><div style="width:76px;height:76px;border-radius:22px;background:linear-gradient(135deg,var(--ac),#ff4f3a);display:grid;place-items:center;margin:0 auto;color:#1a0702">${I('trophy',40)}</div>
      <div style="font-size:26px;font-weight:900;margin-top:14px">PandarIA Fit <span style="color:var(--act)">Premium</span></div>
      <p class="mut sm" style="margin:6px 12px 0;line-height:1.5">${on ? (licOk() ? `Premium activo · ${fmtExp(PREM.exp)}. ¡Gracias por apoyar el proyecto!` : tx('Premium activo con tu suscripción de Google Play. ¡Gracias por apoyar el proyecto!','Premium active with your Google Play subscription. Thanks for supporting the project!',{pt:'Premium ativo com sua assinatura do Google Play. Obrigado por apoiar o projeto!'})) : 'Sin anuncios, nunca. Entrenar, la biblioteca de ejercicios, el agua y el ayuno son gratis para siempre.'}</p></div>`;
    if (!on && subStale()) b += `<div class="banner" style="margin-top:14px"><span class="ic">${I('info',20)}</span><div class="grow sm">${tx('Tu suscripción no se ha podido comprobar en los últimos 7 días. Conéctate a internet y pulsa «Restaurar compras».','Your subscription could not be checked in the last 7 days. Connect to the internet and tap «Restore purchases».')}</div></div>`;
    if (p.reason && !on && REASONS[p.reason]) b += `<div class="banner" style="margin-top:14px"><span class="ic">${I('info',20)}</span><div class="grow sm">${esc(REASONS[p.reason] || '')}</div></div>`;
    // 2.0 · Batería 5 (entrega 4): una línea personal con lo que PandarIA ya aprendió de ti y las ventajas nuevas
    try{ const n = typeof cuadLista === 'function' ? cuadLista().length : 0; if (!on && n) b += `<div class="banner blue" style="margin-top:14px"><span class="ic">${I('book',20)}</span><div class="grow sm"><b>${tx(`PandarIA ya aprendió ${n === 1 ? '1 cosa' : n + ' cosas'} de ti.`, `PandarIA has already learned ${n === 1 ? '1 thing' : n + ' things'} about you.`, {pt: `O PandarIA já aprendeu ${n === 1 ? '1 coisa' : n + ' coisas'} sobre você.`})}</b> ${tx('Con Premium las usa en tus pesos y consejos, al instante.', 'With Premium it uses them in your weights and tips, right away.', {pt: 'Com o Premium ele usa isso nos seus pesos e conselhos, na hora.'})}</div></div>`; }catch(e){}
    const B5 = [['book', tx('PandarIA que aprende de ti', 'PandarIA that learns from you', {pt: 'PandarIA que aprende com você'}), tx('Aprende tus saltos de peso, tu cansancio entre series y cómo rindes, y lo usa en tus pesos y consejos.', 'It learns your weight jumps, your fatigue between sets and how you perform, and uses it in your weights and tips.', {pt: 'Aprende seus saltos de peso, seu cansaço entre séries e como você rende, e usa isso nos seus pesos e conselhos.'})],
      ['dumbbell', tx('«Tu fuerza» completa', 'Your full strength', {pt: '«Sua força» completa'}), tx('Tu fuerza estimada mes a mes, tus récords previstos y tus proporciones entre ejercicios.', 'Your estimated strength month by month, your predicted records and your ratios between exercises.', {pt: 'Sua força estimada mês a mês, seus recordes previstos e suas proporções entre exercícios.'})],
      ['upload', tx('Historial en la nube', 'Cloud history', {pt: 'Histórico na nuvem'}), tx('Si guardas tu copia en Google Drive, los años que terminaron hace más de 12 meses se guardan además aparte, y puedes recuperar cada uno por separado.', 'If you back up to Google Drive, the years that ended more than 12 months ago are also saved separately, and you can recover each one on its own.', {pt: 'Se você salva sua cópia no Google Drive, os anos que terminaram há mais de 12 meses também são salvos à parte, e você pode recuperar cada um separadamente.'})]];
    b += `<div class="sec">Qué incluye</div><div class="card" style="padding:4px 14px">${[...B5, ...BENEFITS].map(([ic, t, d], i) => `<div class="row" style="align-items:flex-start;gap:12px;padding:10px 0;${i ? 'border-top:1px solid var(--line)' : ''}"><span style="color:var(--act)">${I(ic,20)}</span><div class="grow"><div class="b">${t}</div><div class="xs mut" style="line-height:1.4;margin-top:2px">${d}</div></div>${on ? `<span style="color:var(--okt)">${I('check',18)}</span>` : ''}</div>`).join('')}</div>`;
    if (!on){
      b += compraBloque();
    } else if (!licOk() && subOk()){
      b += `<div class="sec">${tx('Tu suscripción','Your subscription')}</div><div class="card"><div class="kv"><span class="mut">${tx('Estado','Status')}</span><b style="color:var(--okt)">${tx('Activa en Google Play','Active in Google Play',{pt:'Ativa no Google Play'})}</b></div><button class="btn wide" style="margin-top:10px" data-a="pfManage">${tx('Administrar suscripción','Manage subscription')}</button></div>`;
    } else if (PREM) {
      b += `<div class="sec">Tu licencia</div><div class="card" style="padding:4px 14px"><div class="kv"><span class="mut">Estado</span><b style="color:var(--okt)">Activa</b></div><div class="kv"><span class="mut">Duración</span><b>${cap1(fmtExp(PREM.exp))}</b></div><div class="kv"><span class="mut">Activada</span><b>${fmtDate(PREM.at)}</b></div>${PREM.kind === 'acct' ? `<div class="kv"><span class="mut">Cuenta</span><b style="font-size:13px">${esc((S.settings.cloud && S.settings.cloud.email) || fmtAcc(PREM.acc))}</b></div>` : `<div class="kv"><span class="mut">Teléfono</span><b style="font-family:ui-monospace,Menlo,monospace;font-size:13px">${fmtDev(DEV)}</b></div>`}</div>`;
    }
    return lhdr('Premium') + `<div class="lbody">${b}<p class="xs mut" style="text-align:center;margin:18px 8px 0;line-height:1.5">Tus datos siempre son tuyos: exportar, copias de seguridad, accesibilidad y seguridad nunca se bloquean.</p></div>`;
  };
  /* ---------- 1.9.4 · Hazte Premium (solo en cuentas gratuitas) ---------- */
  const COMPARA = [
    ['Rutinas y entrenos','Workouts and routines','Hasta 3 rutinas, 5 ejercicios propios y las rutinas fáciles de Explorar','Up to 3 routines, 5 custom exercises and the easy Explore routines','Rutinas ilimitadas, todo Explorar y rutinas que PandarIA diseña para ti y tu semana','Unlimited routines, all of Explore and routines PandarIA designs for you and your week'],
    ['Progresión','Progression','Tú decides cuánto subir','You decide how much to add','PandarIA sube pesos y repeticiones por ti, detecta estancamientos y planifica descargas','PandarIA raises weights and reps for you, spots plateaus and plans deloads'],
    ['Descansos','Rests','Temporizador fijo','Fixed timer','Descanso ajustado en cada serie según tu esfuerzo','Rest adjusted every set to your effort'],
    ['Pregunta a PandarIA','Ask PandarIA','Preguntas generales con la regla y su fuente','General questions with the rule and its source','Pregunta sobre ti: valora tus rutinas, te dice qué toca hoy y responde con tus datos','Ask about yourself: it rates your routines, tells you what is up today and answers with your data'],
    ['Progreso','Progress','Historial y récords','History and records','Gráficas, series por músculo, desequilibrios, informes semanales y metas con fecha','Charts, sets per muscle, imbalances, weekly reports and dated goals'],
    ['Nutrición','Nutrition','Registrar comidas y agua, hasta 10 alimentos y recetas propios','Log meals and water, up to 10 custom foods and recipes','Tus calorías y macros, tu diario comparado con ellos, calidad de la dieta, menús de ejemplo y escáner','Your calories and macros, your diary compared with them, diet quality, sample menus and scanner'],
    ['Consulta a PandarIA','Ask PandarIA','Respuesta corta','Short answer','Tu caso explicado, ejemplos y qué hacer paso a paso','Your case explained, examples and step-by-step what to do'],
    ['Intervalos y extras','Intervals and extras','Intervalos básicos','Basic intervals','HIIT, EMOM y AMRAP a medida, fotos de progreso y músculos en las animaciones','Custom HIIT, EMOM and AMRAP, progress photos and muscles in the animations'],
    ['Tus datos','Your data','Siempre tuyos: copias, exportar y accesibilidad','Always yours: backups, export and accessibility','Igual: nunca se bloquean','The same: never locked','x']
  ];
  SCREENS.hazte = () => {
    let b = `<div style="text-align:center;padding:6px 0 2px"><div style="width:76px;height:76px;border-radius:22px;background:linear-gradient(135deg,var(--ac),#ff4f3a);display:grid;place-items:center;margin:0 auto;color:#1a0702">${I('trophy',40)}</div>
      <div style="font-size:26px;font-weight:900;margin-top:14px;line-height:1.15">${tx('Hazte <span style="color:var(--act)">Premium</span>','Go <span style="color:var(--act)">Premium</span>')}</div></div>
      <p style="line-height:1.55;margin:14px 2px 0">${tx('PandarIA Fit es gratis y lo será siempre. Puedes entrenar, registrar tus comidas y guardar tus datos sin pagar nada.','PandarIA Fit is free and always will be. You can train, log your meals and keep your data without paying anything.')}</p>
      <p style="line-height:1.55;margin:10px 2px 0">${tx('Pero si decides hacerte Premium, tendrás una <b>IA coach</b> que guía tu salud y tus metas: una mezcla de entrenador de gimnasio, orientador nutricional y ese gymbro que tanto te insiste y te grita que hagas una serie más.','But if you go Premium, you get an <b>AI coach</b> that guides your health and goals: a mix of gym trainer, nutrition guide and that gym buddy who keeps pushing you and yells at you to do one more set.')}</p>
      <div class="sec">${tx('Gratis frente a Premium','Free vs Premium')}</div>`;
    b += COMPARA.map(([t, ten, g, gen, p, pen, igual]) => `<div class="card" style="padding:12px 14px;margin-bottom:8px"><div class="b" style="margin-bottom:8px">${tx(t, ten)}</div>
      <div class="row" style="gap:10px;align-items:stretch"><div class="grow" style="flex:1 1 0;min-width:0"><div class="xs mut b" style="letter-spacing:1px;margin-bottom:3px">${tx('GRATIS','FREE')}</div><div class="sm mut" style="line-height:1.4">${tx(g, gen)}</div></div>
      <div style="width:1px;background:var(--line)"></div><div class="grow" style="flex:1 1 0;min-width:0"><div class="xs b" style="letter-spacing:1px;margin-bottom:3px;color:var(--act)">PREMIUM</div><div class="sm" style="line-height:1.4">${igual ? tx(p, pen) : `<b>${tx(p, pen)}</b>`}</div></div></div></div>`).join('');
    b += `<div class="sec">${tx('Elige tu plan','Pick your plan')}</div>` + compraBloque().replace(/^<div class="sec">[^<]*<\/div>/, '');
    return lhdr(tx('Hazte Premium','Go Premium')) + `<div class="lbody">${b}</div>`;
  };
  A.openHazte = () => { openLayer('hazte', {}); loadProducts(); subRefresh(); };
  SCREENS.premiumRegalo = () => {
    if (IOS){
      let b = `<p class="sm" style="line-height:1.5;margin-top:0">${tx('Escríbele al desarrollador y cuéntale por qué no puedes pagarlo. Si podemos ayudarte, te enviaremos por correo un código de Apple con Premium gratis por un tiempo.','Write to the developer and tell them why you can\'t afford it. If we can help, we\'ll email you an Apple code with free Premium for a while.',{pt:'Escreva ao desenvolvedor e conte por que você não pode pagar. Se pudermos ajudar, enviaremos por e-mail um código da Apple com Premium grátis por um tempo.'})}</p>`;
      b += `<div class="card"><button class="btn pri wide" data-a="pfMail">${I('note',18)} ${tx('Escribir al desarrollador','Write to the developer')}</button></div>`;
      b += `<div class="sec">${tx('¿Ya tienes un código?','Already have a code?',{pt:'Já tem um código?'})}</div><div class="card"><p class="sm mut" style="margin:0 0 10px;line-height:1.5">${tx('Los códigos se canjean con Apple: Premium se activa en tu Apple ID sin ningún cobro durante el tiempo del código.','Codes are redeemed with Apple: Premium is activated on your Apple ID at no charge for the length of the code.',{pt:'Os códigos são resgatados com a Apple: o Premium é ativado no seu Apple ID sem cobrança durante o tempo do código.'})}</p>
      <button class="btn ok wide" data-a="pfRedeem">${I('check',18)} ${tx('Canjear código de Apple','Redeem Apple code',{pt:'Resgatar código da Apple'})}</button></div>`;
      return lhdr(tx('Pedir Premium','Ask for Premium')) + `<div class="lbody">${b}</div>`;
    }
    let b = `<p class="sm" style="line-height:1.5;margin-top:0">${tx('Envíale un mensaje al desarrollador con tu código y el motivo por el que no puedes pagarlo. Analizaremos tu petición y te diremos si podemos regalarte un tiempo de Premium.','Send the developer a message with your code and the reason you can\'t pay. We will review your request and let you know if we can give you some Premium time.')}</p>`;
    b += `<div class="card"><div class="xs mut b" style="letter-spacing:1px;margin-bottom:6px">${ACC ? tx('TU CÓDIGO DE CUENTA','YOUR ACCOUNT CODE') : tx('TU CÓDIGO DE TELÉFONO','YOUR PHONE CODE')}</div>
      <div class="codebox" style="font-size:19px">${ACC ? fmtAcc(ACC) : fmtDev(DEV)}</div>
      <div class="row" style="gap:8px;margin-top:10px"><button class="btn grow sm" data-a="pfCopyDev">${I('copy',16)} ${tx('Copiar','Copy')}</button><button class="btn grow sm" data-a="pfShareDev">${I('upload',16)} ${tx('Compartir','Share')}</button></div>
      <button class="btn pri wide" style="margin-top:8px" data-a="pfMail">${I('note',18)} ${tx('Escribir al desarrollador','Write to the developer')}</button>
      ${ACC ? '' : `<p class="xs mut" style="margin:10px 0 0;line-height:1.45">${tx('Sin cuenta, el regalo solo funciona en este teléfono. Con tu cuenta de Google (Ajustes › tu nombre › Mi cuenta), funciona en cualquier teléfono.','Without an account, the gift only works on this phone. With your Google account (Settings › your name › My account), it works on any phone.')}</p>`}</div>`;
    b += `<div class="sec">${tx('Código de regalo','Gift code')}</div><div class="card"><textarea id="pfcode" class="inp" rows="3" placeholder="${tx('Pega aquí el código que te enviaron','Paste the code you received here')}" style="font-family:ui-monospace,Menlo,monospace;font-size:13px"></textarea>
      <button class="btn ok wide" style="margin-top:10px" data-a="pfActivate">${I('check',18)} ${tx('Activar Premium','Activate Premium')}</button></div>`;
    return lhdr(tx('Pedir Premium','Ask for Premium')) + `<div class="lbody">${b}</div>`;
  };
  A.pfRegalo = () => openLayer('premiumRegalo', {});
  // 1.10 · iPhone: ventana oficial de Apple para canjear códigos de oferta; al volver se comprueba la suscripción
  A.pfRedeem = async () => {
    if (!IOS || !NP || !NP.presentOfferCodeRedeemSheet){ toast(tx('Canjea el código en la App Store: tu foto › Canjear tarjeta o código.','Redeem the code in the App Store: your photo › Redeem Gift Card or Code.',{pt:'Resgate o código na App Store: sua foto › Resgatar cartão ou código.'})); return; }
    try{ await NP.presentOfferCodeRedeemSheet(); }catch(e){ toast(tx('No se pudo abrir la ventana de Apple. Prueba desde la App Store.','Couldn\'t open Apple\'s window. Try from the App Store.',{pt:'Não foi possível abrir a janela da Apple. Tente pela App Store.'})); return; }
    setTimeout(() => subRefresh(), 4000); setTimeout(() => subRefresh(), 15000);
  };
  A.pfBuy = async plan => {
    const o = PRODS && PRODS[plan]; if (!NP || !o || BUSY) return;
    BUSY = true; refreshTop();
    try{
      if (IOS) await npCall(() => NP.purchaseProduct({productIdentifier: IOS_IDS[plan], productType: 'subs'}));
      else await npCall(() => NP.purchaseProduct({productIdentifier: SUB_ID, planIdentifier: plan, offerToken: o.offerToken, productType: 'subs'}));
      await subRefresh();
      if (subOk()){ if (typeof sfx === 'function') sfx('finish'); if (typeof confetti === 'function') confetti({n:150}); toast(tx('🎉 ¡Premium activado! Gracias por apoyar el proyecto','🎉 Premium activated! Thanks for supporting the project')); }
    }catch(e){ const m = String(e && (e.message || e)); if (!/cancel/i.test(m)) toast(tx('No se pudo completar la compra.','The purchase could not be completed.')); }
    BUSY = false; render.keep = true; render(); if (LAYERS.length) refreshTop();
  };
  // 2.0 · promo «Primer mes a 0,99»: Android compra el mensual con esa oferta; iPhone abre la pantalla de canje de Apple con el
  // código ya escrito (la persona solo confirma) y, al volver a la app, se comprueba la suscripción
  A.pfPromo = async () => {
    const pr = PROMO; if (!pr || BUSY || !NP) return;
    try{ localStorage.setItem(LSPV, '1'); }catch(e){}
    if (pr.ios){
      const vuelta = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', vuelta); setTimeout(() => subRefresh(), 800); setTimeout(() => subRefresh(), 6000); };
      document.addEventListener('visibilitychange', vuelta);
      try{ const u = PROMO_URL + encodeURIComponent(pr.code); if (typeof window.__pfAbrir === 'function') window.__pfAbrir(u); else location.href = u; }catch(e){}   // (__pfAbrir: solo en las pruebas)
      return; }
    BUSY = true; refreshTop();
    try{
      await npCall(() => NP.purchaseProduct({productIdentifier: SUB_ID, planIdentifier: 'mensual', offerToken: pr.offerToken, productType: 'subs'}));
      await subRefresh();
      if (subOk()){ if (typeof sfx === 'function') sfx('finish'); if (typeof confetti === 'function') confetti({n:150}); toast(tx('🎉 ¡Premium activado! Gracias por apoyar el proyecto','🎉 Premium activated! Thanks for supporting the project')); }
    }catch(e){ const msg = String(e && (e.message || e)); if (!/cancel/i.test(msg)) toast(tx('No se pudo completar la compra.','The purchase could not be completed.')); }
    BUSY = false; render.keep = true; render(); if (LAYERS.length) refreshTop();
  };
  // Una sola vez: al salir de Premium sin suscribirse, si la promo está disponible, se ofrece en una ventana (después de cerrar,
  // con trasAtras, para que no se cruce con el gesto de volver). Nunca más después, se acepte o no.
  { const promoVista = () => { try{ return localStorage.getItem(LSPV) === '1'; }catch(e){ return true; } };
    const cl = typeof closeLayer === 'function' ? closeLayer : null;
    if (cl) closeLayer = function(){
      const t = LAYERS.length ? LAYERS[LAYERS.length - 1] : null; const r = cl.apply(this, arguments);
      try{ if (t && t.t === 'premium' && PROMO && !BUSY && !isPremium() && !promoVista()){ try{ localStorage.setItem(LSPV, '1'); }catch(e){}
        trasAtras(() => { if (!PROMO || isPremium() || MODALS.length || typeof confirmBox !== 'function') return; const m = PRODS && PRODS.mensual; if (!m) return;
          const pr = PROMO.ios ? tx('0,99 USD (o su equivalente en tu moneda)', '0.99 USD (or the equivalent in your currency)', {pt: '0,99 USD (ou o equivalente na sua moeda)'})
            : PROMO.priceString || tx('un precio especial', 'a special price', {pt: 'um preço especial'});
          confirmBox({title: tx('Antes de irte: una oferta especial', 'Before you go: a special offer', {pt: 'Antes de sair: uma oferta especial'}),
            text: esc(tx(`Tu primer mes de Premium por ${pr}, luego ${m.priceString} al mes. Solo una vez, y puedes cancelar cuando quieras.`, `Your first month of Premium for ${pr}, then ${m.priceString} a month. One time only, and you can cancel anytime.`, {pt: `Seu primeiro mês de Premium por ${pr}, depois ${m.priceString} por mês. Só uma vez, e você pode cancelar quando quiser.`})),
            okText: tx('Lo quiero', 'I want it', {pt: 'Eu quero'}), ok: () => A.pfPromo(), noText: tx('Ahora no', 'Not now', {pt: 'Agora não'}), no: () => {}}); }); } }catch(e){}
      return r; }; }
  A.pfRestore = async () => {
    if (!NP) return; toast(tx('Buscando tus compras…','Looking for your purchases…'));
    try{ await npCall(() => NP.restorePurchases()); }catch(e){}
    await subRefresh(); toast(subOk() ? tx('Premium restaurado','Premium restored',{pt:'Premium restaurado'}) : tx('No encontramos una suscripción activa en esta cuenta de Google Play','We found no active subscription on this Google Play account',{pt:'Não encontramos uma assinatura ativa nesta conta do Google Play'}));
  };
  A.pfManage = () => { if (NP) NP.manageSubscriptions().catch(() => {}); };
  const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
  const pay = reason => { openLayer('premium', {reason}); loadProducts(); subRefresh(); };
  window.pfPay = pay;
  A.pfPay = () => pay('notif');
  A.openPremium = () => { openLayer('premium', {}); loadProducts(); subRefresh(); };
  const copyText = t => { try{ navigator.clipboard.writeText(t).then(() => toast('Copiado'), () => fallbackCopy(t)); }catch(e){ fallbackCopy(t); } };
  A.pfCopyDev = () => copyText(ACC ? fmtAcc(ACC) : fmtDev(DEV));
  const mailBody = () => IOS ? `Hola, quiero pedir PandarIA Fit Premium en iPhone.\n\nMotivo por el que no puedo pagarlo: \nTeléfono: ${DEVMODEL || 'iPhone'}\n\nSi me lo regalan, envíenme el código de Apple a este correo. ¡Gracias!` : ACC ? `Hola, quiero pedir PandarIA Fit Premium.\n\nMi código de cuenta: ${fmtAcc(ACC)}\nMotivo por el que no puedo pagarlo: \nTeléfono: ${DEVMODEL || 'no indicado'}\n\n¡Gracias!` : `Hola, quiero pedir PandarIA Fit Premium.\n\nMi código de teléfono: ${fmtDev(DEV)}\nMotivo por el que no puedo pagarlo: \nTeléfono: ${DEVMODEL || 'no indicado'}\n\n¡Gracias!`;
  A.pfShareDev = () => {
    const text = mailBody();
    if (Share) Share.share({title:tx('Desbloqueo PandarIA Fit', 'PandarIA Fit unlock', {pt: 'Desbloqueio PandarIA Fit'}), text, dialogTitle:tx('Enviar código', 'Send code', {pt: 'Enviar código'})}).catch(() => {});
    else if (navigator.share) navigator.share({title:'Desbloqueo PandarIA Fit', text}).catch(() => {});
    else copyText(text);
  };
  A.pfMail = () => { location.href = `mailto:${MAIL}?subject=${encodeURIComponent(IOS ? 'Premium PandarIA Fit (iPhone)' : 'Desbloqueo PandarIA Fit')}&body=${encodeURIComponent(mailBody())}`; };
  A.pfActivate = async () => {
    if (IOS) return;
    const el = $('#pfcode'), v = el && el.value.trim();
    if (!v){ toast('Pega primero el código de desbloqueo'); return; }
    const r = await activate(v);
    if (r === true){
      if (typeof sfx === 'function') sfx('finish'); if (typeof confetti === 'function') confetti({n:150});
      refreshTop(); render.keep = true; render(); toast(`🎉 ¡Premium activado! (${fmtExp(PREM.exp)})`);
      if (typeof scheduleNotifs === 'function') scheduleNotifs();
      if (PREM.kind === 'acct' && typeof cloudBackup === 'function') setTimeout(() => cloudBackup({}), 800);
    } else toast(r === 'expired' ? 'Ese código ya caducó. Pide uno nuevo.' : ACC ? 'Código no válido para este teléfono ni para tu cuenta. Revisa que esté completo.' : 'Código no válido para este teléfono. Revisa que esté completo.');
  };

  /* ---------- Candados (P2) ---------- */
  const st = document.createElement('style');
  st.textContent = `.pf-lockwrap{position:relative}.pf-blur{filter:blur(5px);opacity:.55;pointer-events:none;user-select:none;max-height:560px;overflow:hidden}
  .pf-lockcard{position:absolute;left:50%;top:70px;transform:translateX(-50%);width:min(88%,360px);background:var(--bg2);border:1px solid var(--line);border-radius:18px;padding:18px;text-align:center;box-shadow:0 12px 34px rgba(0,0,0,.35);z-index:2}
  .xlock{position:absolute;top:10px;right:10px;font-size:12px;font-weight:800;background:rgba(0,0,0,.35);color:#fff;border-radius:9px;padding:3px 8px;z-index:1}`;
  document.head.appendChild(st);
  const lockCard = (title, reason) => `<div class="pf-lockcard"><div style="font-size:30px">🔒</div><div class="b" style="margin-top:6px">${title}</div><div class="xs mut" style="margin:6px 0 12px;line-height:1.4">Disponible con PandarIA Fit Premium.</div><button class="btn pri wide" data-a="pfGo" data-v="${reason}">Ver Premium</button></div>`;
  A.pfGo = r => pay(r);
  const locked = () => !isPremium();

  // Rutinas de PandarIA y por grupo muscular
  const _openLayer = openLayer;
  openLayer = function(t, p){
    if (locked() && (t === 'wizGrupo' || t === 'wizPandaria')) return _openLayer('premium', {reason:'pandaria'});
    return _openLayer.apply(this, arguments);
  };
  const _sheet = sheet;
  sheet = function(title, items){
    if (locked() && title === 'Nueva rutina') items = items.map(it => /grupo muscular|Confía en PandarIA/.test(it.label || '') ? Object.assign({}, it, {label: it.label + ' 🔒'}) : it);
    return _sheet.call(this, title, items);
  };
  // PandarIA completo: sin Premium, solo "lo de la última vez" (ni pesos estimados ni ajustes: todo lo de PandarIA es Premium)
  const _ek = estimateKg; estimateKg = function(){ return locked() ? null : _ek.apply(this, arguments); };
  // Ajustes de PandarIA (descansos, check-in, bloques e informe semanal): Premium
  const _ts = A.toggleSet; A.toggleSet = k => { if (locked() && typeof PREM_SET !== 'undefined' && PREM_SET.includes(k)) return pay('pandaria'); return _ts(k); };
  const _suggest = suggestSet;
  suggestSet = function(r, it, idx){ if (locked() && r && r.pandaria) r = Object.assign({}, r, {pandaria:false}); return _suggest.call(this, r, it, idx); };
  const _after = afterSession;
  afterSession = function(session){
    const r = locked() && S.routines.find(x => x.id === session.routineId);
    if (r && r.pandaria){ r.pandaria = false; try{ return _after.call(this, session); } finally { r.pandaria = true; } }
    return _after.call(this, session);
  };
  const _pp = periodPhase; periodPhase = function(r){ return locked() ? null : _pp.call(this, r); };
  const _pi = phaseInfo; phaseInfo = function(){ return locked() ? null : _pi.call(this); };
  const _start = A.startWorkout;
  A.startWorkout = rid => { if (!locked()) return _start(rid); const c = S.settings.checkin; S.settings.checkin = false; try{ return _start(rid); } finally { S.settings.checkin = c; } };
  const _rb = reportBanner; reportBanner = function(){ return locked() ? '' : _rb.call(this); };
  // 2.0 (Batería 4): ya no hay aviso de desequilibrio (balanceBanner): el equilibrio queda como dato en el informe semanal

  // Explorar: niveles Medio y Difícil, y secciones especiales
  const PREM_SECTIONS = ['fuerza','kettlebell','running','boxeo'];
  const tplLocked = (sid, i) => { if (!locked()) return false; const sec = EXPLORE.find(s => s.id === sid); const r = sec && sec.r[i]; return PREM_SECTIONS.includes(sid) || (r && r.l >= 2); };
  const _vx = viewExplorar;
  viewExplorar = function(){
    let h = _vx.apply(this, arguments);
    if (locked()) h = h.replace(/data-a="openTpl" data-v="([a-z]+)\|(\d+)">/g, (m, sid, i) => tplLocked(sid, +i) ? `${m}<span class="xlock">🔒 Premium</span>` : m);
    return h;
  };
  const _ot = A.openTpl;
  A.openTpl = v => { const [sid, i] = v.split('|'); if (tplLocked(sid, +i)) return pay('explore'); return _ot(v); };

  // Modo intervalos: HIIT, EMOM y AMRAP
  const _si = SCREENS.intervals;
  SCREENS.intervals = p => { let h = _si(p); if (locked()) ['HIIT','EMOM','AMRAP'].forEach(n => { h = h.replace(`data-v="${n.toLowerCase()}">${n}<`, `data-v="${n.toLowerCase()}">${n} 🔒<`); }); return h; };
  const _if = A.intFmt; A.intFmt = v => { if (locked() && v !== 'tabata') return pay('intervals'); _if(v); };
  const _is = A.intStart; A.intStart = () => { const t = LAYERS[LAYERS.length-1]; if (locked() && t && t.p.cfg && t.p.cfg.fmt !== 'tabata'){ t.p.cfg.fmt = 'tabata'; refreshTop(); return pay('intervals'); } _is(); };

  // Historial: Informes, Metas y Progreso con vista previa borrosa
  const HLOCK = {informes:'Informes semanales', metas:'Metas con fecha', progreso:'Gráficas de progreso'};
  const _vh = viewHistorial;
  viewHistorial = function(){
    let h = _vh.apply(this, arguments);
    if (!locked()) return h;
    Object.keys(HLOCK).forEach(k => { h = h.replace(new RegExp(`(data-v="${k}">)([^<]+)<`), `$1$2 🔒<`); });
    if (!HLOCK[HSEG]) return h;
    const b = h.indexOf('<!--hist-tabs-->'); if (b < 0) return h;
    return h.slice(0, b) + `<div class="pf-lockwrap"><div class="pf-blur">${h.slice(b)}</div>${lockCard(HLOCK[HSEG], 'history')}</div>`;
  };

  // Cuerpo: fotos de progreso
  const _mp = A.mPhoto; A.mPhoto = () => locked() ? pay('photos') : _mp();
  const _pc = A.photoCmp; A.photoCmp = () => locked() ? pay('photos') : _pc();

  // Nutrición: calorías y macros
  const _vn = viewNutricion;
  viewNutricion = function(){
    let h = _vn.apply(this, arguments);
    if (!locked()) return h;
    // 1.3: Comida y Agua son subpestañas; el bloque de calorías termina en la marca <!--fin-objetivo-->
    // 1.8.1: el objetivo es un bloque desplegable que empieza en <!--ini-objetivo-->
    const a0 = h.indexOf('<!--ini-objetivo-->'), a = a0 >= 0 ? a0 : h.indexOf('<div class="sec">Tu objetivo diario</div>'), b = h.indexOf('<!--fin-objetivo-->');
    if (a < 0 || b < 0) return h;
    // 1.8: una tarjeta de una línea con candado en vez del bloque borroso
    return h.slice(0, a) + `<button class="card row tap pf-lockline" style="width:100%;gap:10px;padding:12px 14px;text-align:left" data-a="pfGo" data-v="nutrition"><span style="font-size:18px">🔒</span><div class="grow"><div class="b sm">Calorías y macros</div><div class="xs mut">Tu objetivo diario y tu diario comparado con él · Premium</div></div><span class="mut">›</span></button>` + h.slice(b);
  };

  // Rutinas: hasta 3 en la versión gratis, contando las archivadas (para crear más hay que eliminar alguna)
  const FREE_ROUTINES = 3;
  const roomFor = (n=1) => !locked() || S.routines.length + n <= FREE_ROUTINES;
  const guard = (fn, n) => function(){ const k = typeof n === 'function' ? n() : (n || 1); if (!roomFor(k)) return pay('routines'); return fn.apply(this, arguments); };
  // 1.8.1: el + también lleva a Explorar y a intervalos, que no crean rutinas: el límite se comprueba al elegir una opción que crea una
  window.pfRoomFor = roomFor;
  A.tplAdd = guard(A.tplAdd);
  A.importCode = guard(A.importCode);
  if (A.wgGo) A.wgGo = guard(A.wgGo);
  if (A.wpAdd) A.wpAdd = guard(A.wpAdd, () => { const t = LAYERS[LAYERS.length-1]; return (t && t.p && t.p.program && t.p.program.length) || 1; });
  const _se = A.saveEditor;
  A.saveEditor = function(){ const t = LAYERS[LAYERS.length-1]; if (t && t.p && t.p.isNew && !roomFor(1)) return pay('routines'); return _se.apply(this, arguments); };
  const _sh2 = sheet;
  sheet = function(title, items){ if (Array.isArray(items)) items = items.map(it => it && it.label === 'Duplicar' ? Object.assign({}, it, {fn: guard(it.fn)}) : it); return _sh2.call(this, title, items); };
  const _vr = viewRutinas;
  viewRutinas = function(){
    let h = _vr.apply(this, arguments);
    if (!locked()) return h;
    const n = S.routines.length, arch = S.routines.filter(r => r.archived).length;
    const note = `<div class="xs mut" style="text-align:center;margin:-4px 0 12px">${n > FREE_ROUTINES ? `Versión gratis: tienes ${n} rutinas${arch ? ` (${arch} archivada${arch > 1 ? 's' : ''})` : ''} y el límite es ${FREE_ROUTINES}. Puedes seguir usándolas todas; para crear otra, elimina ${n - FREE_ROUTINES + 1} o <a data-a="pfGo" data-v="routines" style="color:var(--act);font-weight:800">hazte Premium</a>` : `Versión gratis: ${n} de ${FREE_ROUTINES} rutinas${arch ? ` (${arch} archivada${arch > 1 ? 's' : ''})` : ''}`}${n === FREE_ROUTINES ? ' · elimina una para crear otra o <a data-a="pfGo" data-v="routines" style="color:var(--act);font-weight:800">hazte Premium</a>' : ''}</div>`;
    return h.replace(/(<button class="newbtn" data-a="newRoutine">[\s\S]*?<\/button>)/, `$1${note}`);
  };

  // Ejercicios propios: hasta 5 gratis
  const _ce = A.ceSave; A.ceSave = () => { if (locked() && S.customEx.length >= 5) return pay('customEx'); _ce(); };

  /* ---------- Arranque ---------- */
  (async () => {
    if (!subtle) return;
    try{ DEV = await deviceCode(); }catch(e){}
    const esperaS = () => new Promise(r => { const t = () => (typeof S !== 'undefined' && S && S.settings) ? r() : setTimeout(t, 40); t(); });
    await esperaS(); try{ ACC = await accountCode(); }catch(e){}
    await loadLicense();
    subRefresh();
    // 1.1: al volver a la app se comprueba de nuevo la suscripción si pasaron más de 6 horas
    document.addEventListener('visibilitychange', () => { if (!document.hidden && SUB && Date.now() - (SUB.at || 0) > 6 * 3600000) subRefresh(); });
    const go = () => { if (typeof S === 'undefined' || !S) return setTimeout(go, 60); render.keep = true; render(); if (LAYERS.length) refreshTop(); if (typeof scheduleNotifs === 'function') scheduleNotifs(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  })();
})();
