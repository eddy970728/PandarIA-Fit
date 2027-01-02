/* ============ PandarIA Fit · Integración nativa Android (fases 1 a 7) ============
   Se carga después de index.html. En el navegador no hace nada:
   solo actúa dentro de la app instalada (Capacitor). */
(function(){
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const P = name => (C.Plugins && C.Plugins[name]) || (C.registerPlugin ? C.registerPlugin(name) : null);
  const App = P('App'), Haptics = P('Haptics'), SystemBars = P('SystemBars'), Splash = P('SplashScreen'),
        FS = P('Filesystem'), Share = P('Share'), TTS = P('TextToSpeech'), Awake = P('KeepAwake');
  const safe = (fn) => { try { const r = fn(); if (r && r.catch) r.catch(()=>{}); return r; } catch(e){} };
  // 28 dic (Eddy, A16) · con los 3 botones de Android la barra de abajo mide más de 36 px y es transparente: las pantallas terminan justo encima. Con gestos (24 px) y en iPhone no cambia nada
  if (C.getPlatform && C.getPlatform() === 'android'){ const mideB = () => safe(() => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;visibility:hidden;height:var(--safe-b)'; document.body.appendChild(d); const h = d.offsetHeight; d.remove(); document.documentElement.classList.toggle('tresb', h >= 36); });
    [0, 600, 2000, 5000].forEach(t => setTimeout(mideB, t)); addEventListener('resize', () => setTimeout(mideB, 200)); document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(mideB, 300); }); }
  const BACKUP = 'pandaria-backup.json', BACKUP_PREV = 'pandaria-backup-anterior.json';
  // 1.15.1 escribe esta copia (con fotos) antes de pasar a la 2.0; la 2.0 la usa como último recurso si encuentra los datos vacíos
  const ANTES20 = 'pandaria-antes-2.0.json';
  // 2.0 · Batería 5: almacén de archivos de la app instalada (los usa el guardado nuevo de index.html: «datos/…» y «fotos/…»).
  // iPhone: carpeta Library de la app (no la ve el usuario; desde la 2.0 no entra en la copia de iCloud: ver 13b); Android: datos internos.
  // Cada función contesta siempre: leer da null si el archivo no existe o no se puede leer; escribir y borrar lanzan si fallan.
  if (FS){ const DIR = (C.getPlatform && C.getPlatform() === 'ios') ? 'LIBRARY' : 'DATA';
    window.PFArchivos = { ok: true, tipo: DIR === 'LIBRARY' ? 'ios' : 'android',
      leer: async n => { try{ const r = await FS.readFile({path: n, directory: DIR, encoding: 'utf8'}); return typeof r.data === 'string' ? r.data : null; }catch(e){ return null; } },
      escribir: async (n, t) => { await FS.writeFile({path: n, directory: DIR, encoding: 'utf8', data: String(t), recursive: true}); },
      borrar: async n => { try{ await FS.deleteFile({path: n, directory: DIR}); }catch(e){ const no = /exist|found/i.test(String(e && (e.message || e))); if (!no) throw e; } }
    }; }
  // 2.0 · Música que se descarga (gym y HIIT) desde el repositorio Pandaria-Music. Va en una carpeta que no entra en la copia de iCloud ni en la de Android.
  // Se baja a la carpeta temporal, se comprueba el tamaño exacto y solo entonces pasa a su sitio: nunca queda una canción a medias.
  if (FS){ const NET = P('Network'), HTTP = P('CapacitorHttp'), MD = 'LIBRARY_NO_CLOUD', DIRM = 'musica', EXT = '.m4a'; let base = null;
    const carpeta = () => FS.mkdir({path: DIRM, directory: MD, recursive: true}).catch(() => {});   // si ya existe, da error y se sigue
    const quita = (path, directory) => FS.deleteFile({path, directory}).catch(() => {});
    const tipo = s => !s || s.connected === false || s.connectionType === 'none' ? 'no' : s.connectionType === 'wifi' || s.connectionType === 'ethernet' ? 'wifi' : 'datos';
    window.PFMusica = {
      red: async () => { try{ return tipo(await NET.getStatus()); }catch(e){ return navigator.onLine === false ? 'no' : 'datos'; } },   // si no se sabe, se trata como datos móviles
      alCambiarRed: f => { try{ const r = NET.addListener('networkStatusChange', s => f(tipo(s))); if (r && r.catch) r.catch(() => {}); }catch(e){} },
      lista: async () => { await carpeta(); const u = await FS.getUri({path: DIRM, directory: MD}); base = C.convertFileSrc(u.uri).replace(/\/$/, '');
        const r = await FS.readdir({path: DIRM, directory: MD}); return (r.files || []).map(f => ({n: String(f.name || ''), b: +f.size || 0})).filter(f => f.n.endsWith(EXT)).map(f => ({id: f.n.slice(0, -EXT.length), b: f.b})); },
      src: id => base ? base + '/' + id + EXT : null,
      bajar: async (id, url, bytes) => { const tmp = 'musica-' + id + EXT, fin = DIRM + '/' + id + EXT;
        try{ await FS.downloadFile({url, path: tmp, directory: 'CACHE', connectTimeout: 20000, readTimeout: 30000});
          const s = await FS.stat({path: tmp, directory: 'CACHE'}); if (+s.size !== bytes) throw new Error('tamano ' + s.size);
          await carpeta(); await quita(fin, MD); await FS.rename({from: tmp, to: fin, directory: 'CACHE', toDirectory: MD});
          const d = await FS.stat({path: fin, directory: MD}); if (+d.size !== bytes) throw new Error('tamano ' + d.size); }
        catch(e){ await quita(tmp, 'CACHE'); throw e; } },
      borrar: async id => { const path = DIRM + '/' + id + EXT; try{ await FS.deleteFile({path, directory: MD}); }catch(e){ try{ await FS.stat({path, directory: MD}); }catch(no){ return; } throw e; } },
      texto: async url => { const r = await HTTP.get({url, responseType: 'text', connectTimeout: 10000, readTimeout: 10000}); if (r.status < 200 || r.status > 299) throw new Error('http ' + r.status); return typeof r.data === 'string' ? r.data : JSON.stringify(r.data); }
    }; }
  // 2.0 · Batería 5 (entrega 2): espacio libre del teléfono (bytes), para el aviso de poco espacio
  { const D = P('Device'); if (D && D.getInfo) window.PF_espacio = async () => { const i = await D.getInfo(); const libre = +(i.realDiskFree || i.diskFree || 0), total = +(i.realDiskTotal || i.diskTotal || 0); return libre > 0 ? {libre, total} : null; }; }
  // 1.4: la misma app corre en iPhone/iPad (Capacitor iOS). Lo exclusivo de Android (servicio del entreno, widgets,
  // canales de notificación, botón atrás) se salta; Health Connect pasa a ser Apple Salud (el mismo plugin usa HealthKit).
  const IOS = !!(C.getPlatform && C.getPlatform() === 'ios');
  window.PF_IOS = IOS;
  document.documentElement.classList.add(IOS ? 'native-ios' : 'native-android');

  /* ---------- 14. Cuenta de Google para la copia en Drive (0.9) ---------- */
  // Inicio de sesión con el sistema de Android (Credential Manager) y permiso drive.appdata:
  // solo la carpeta oculta de la app en el Drive del usuario. El ID de cliente web no es secreto.
  // En iPhone, Google pide además un ID de cliente de iOS (no secreto). Mientras esté vacío, la copia en Drive no aparece en iPhone.
  const GOOGLE_IOS_ID = '879792644217-n2v4k0653rp1v1ihfh9ukpdcg8gplrul.apps.googleusercontent.com';
  const SL = IOS && !GOOGLE_IOS_ID ? null : P('SocialLogin');
  const GOOGLE_WEB_ID = '879792644217-pd24e4p8954m522jvjf1mhj0skg74t2u.apps.googleusercontent.com';
  const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
  let slInit = null, tok = null, tokAt = 0;
  const slReady = () => slInit || (slInit = SL.initialize({google: IOS ? {webClientId: GOOGLE_WEB_ID, iOSClientId: GOOGLE_IOS_ID, iOSServerClientId: GOOGLE_WEB_ID, mode: 'online'} : {webClientId: GOOGLE_WEB_ID, mode: 'online'}}).catch(e => { slInit = null; throw e; }));
  const claims = jwt => { try{ const b = jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); return JSON.parse(decodeURIComponent(escape(atob(b + '==='.slice((b.length + 3) % 4))))); }catch(e){ return {}; } };
  safe(() => { const D = P('Device'); return D && D.getInfo().then(i => { window.PF_MODELO = [i.manufacturer, i.model].filter(Boolean).join(' '); }); });
  if (SL) window.PFCloud = {
    ok: true,
    async signIn(){
      await slReady();
      const res = await SL.login({provider: 'google', options: {scopes: [DRIVE_SCOPE]}});
      const r = (res && res.result) || {}, pr = r.profile || {}, c = r.idToken ? claims(r.idToken) : {};
      const at = r.accessToken && r.accessToken.token;
      if (!at) throw new Error('drive-scope');
      tok = at; tokAt = Date.now();
      const sub = c.sub || pr.id; if (!sub) throw new Error('auth');
      return {sub: String(sub), email: c.email || pr.email || '', name: c.name || pr.name || '', given: c.given_name || pr.givenName || ''};
    },
    async token(force){
      if (!force && tok && Date.now() - tokAt < 45 * 60000) return tok;
      if (!IOS) return tokAndroid(force);
      try{
        await slReady();
        if (force || !tok) { try{ await SL.refresh({provider: 'google', options: {scopes: [DRIVE_SCOPE]}}); }catch(e){} }
        const a = await SL.getAuthorizationCode({provider: 'google'});
        if (a && a.accessToken){ tok = a.accessToken; tokAt = Date.now(); return tok; }
        await SL.refresh({provider: 'google', options: {scopes: [DRIVE_SCOPE]}});
        const b = await SL.getAuthorizationCode({provider: 'google'});
        if (b && b.accessToken){ tok = b.accessToken; tokAt = Date.now(); return tok; }
      }catch(e){}
      tok = null; return null;
    },
    async signOut(){ tok = null; try{ await slReady(); await SL.logout({provider: 'google'}); }catch(e){} }
  };
  // 1.10.1 · Android pedía volver a entrar en Google cada cierto tiempo: el plugin, al pedirle el token con el ID de Google
  // ya caducado (dura 1 hora), cierra la sesión. Ahora primero se renueva en silencio (refresh no hace nada si todo sigue vigente)
  // y solo después se pide el token. Si la renovación falla por la red, la sesión se conserva y se reintenta más tarde.
  // 2 ene (Eddy): un par de veces al día salía la ventana de elegir cuenta. Con la app instalada el permiso se renueva por detrás y nunca abre nada;
  // si Google pide volver a entrar, lo dice el botón «Volver a iniciar sesión» de la copia en la nube
  async function tokAndroid(force){
    const PN = P('PandaNative');
    if (PN && PN.tokenDrive){
      let r = null; const c = (S.settings && S.settings.cloud) || {};
      try{ r = await PN.tokenDrive({email: c.email || '', viejo: force && tok ? tok : ''}); }
      catch(e){ if (!/not implemented|unimplemented/i.test(String((e && (e.code || '')) + ' ' + ((e && e.message) || e)))) throw new Error('network'); }
      if (r && (r.token || r.ui)){ if (r.token){ tok = r.token; tokAt = Date.now(); return tok; } tok = null; return null; }
    }
    await slReady();
    let fuera = false, ok = false;
    for (let i = 0; i < 2 && !ok && !fuera; i++){
      try{ await SL.refresh({provider: 'google', options: {scopes: [DRIVE_SCOPE]}}); ok = true; }
      catch(e){ const m = String((e && e.message) || e); if (/not logged in|no credential/i.test(m)) fuera = true; else await new Promise(r => setTimeout(r, 1500)); }
    }
    if (fuera){ tok = null; return null; }            // de verdad no hay sesión: hay que volver a entrar
    if (!ok) throw new Error('network');             // fallo pasajero: no se toca la sesión
    const a = await SL.getAuthorizationCode({provider: 'google'}).catch(() => null);
    if (a && a.accessToken){ tok = a.accessToken; tokAt = Date.now(); return tok; }
    tok = null; return null;
  }

  /* ---------- 1. Datos a prueba de borrados ---------- */
  // Si el WebView perdió sus datos pero existe la copia nativa, la recupera y recarga.
  // 23 dic (auditoría de combos): al recargar, el WebView avisa «pagehide» y la app, abierta vacía con la bienvenida, guardaba su
  // estado vacío encima de lo recuperado (tras la recarga abría vacía y ya no recuperaba nada). Con PF_RECARGANDO la app no
  // guarda nada (ni localStorage ni archivos) hasta que la recarga termina; se marca ANTES de escribir lo recuperado.
  function recuperado(txt, nk, nv){
    window.PF_RECARGANDO = true;
    try{ localStorage.setItem(KEY, txt); }catch(e){ window.PF_RECARGANDO = false; throw e; }   // si no cabe, se prueba la copia siguiente y la app guarda como siempre
    if (nk) try{ localStorage.setItem(nk, nv); }catch(e){}
    else try{ sessionStorage.setItem('pf-restored', '1'); }catch(e){}   // (lo último que faltaba se pone sin avisar: no se perdió nada)
    location.reload(); return true;
  }
  async function restoreIfNeeded(){
    // 1.13 (auditoría): también si los datos están dañados (no se pueden leer), no solo si faltan; el texto dañado queda en «-rescate»
    let danado = false; const cur = localStorage.getItem(KEY);
    if (cur){ try{ JSON.parse(cur);
        // 2.0 (25 dic): el sistema cerró la app justo al salir y localStorage perdió su última escritura, pero los archivos sí la tienen
        if (typeof window.PF_almMasNuevo === 'function'){ const r = await Promise.race([window.PF_almMasNuevo(), new Promise(z => setTimeout(() => z(null), 2000))]);
          let ya = null; try{ ya = sessionStorage.getItem('pf-nuevo'); }catch(e){}   // (una sola vez por versión del guardado: nunca se queda recargando)
          if (r && r.raw && ya !== r.v){ JSON.parse(r.raw); sessionStorage.setItem('pf-nuevo', r.v); return recuperado(r.raw, r.n, r.v); } }
        return false; }catch(e){ if (window.PF_RECARGANDO) window.PF_RECARGANDO = false; try{ JSON.parse(cur); return false; }catch(_){} danado = true; try{ if (!localStorage.getItem(KEY + '-rescate')){ localStorage.setItem(KEY + '-rescate', cur); localStorage.setItem(KEY + '-rescate-fecha', String(Date.now())); } }catch(_){} } }
    if (danado) window.PF_DANADO = true;
    // 2.0 · Batería 5: primero los archivos del guardado nuevo (comprobados con sus sumas); si no hay o no cuadran, la copia interna
    try{ if (typeof window.PF_almLeer === 'function'){ const r = await window.PF_almLeer();
        if (r && r.D && Array.isArray(r.D.routines) && Array.isArray(r.D.sessions)){
          return recuperado(JSON.stringify(r.D)); } } }catch(e){}
    for (const path of [BACKUP, BACKUP_PREV, 'anterior', 'nube', ANTES20]){
      if (path === 'nube'){ try{ if (IOS && typeof window.PF_nube === 'object' && await window.PF_nube.recuperar(recuperado)) return true; }catch(e){ if (window.PF_RECARGANDO) window.PF_RECARGANDO = false; } continue; }
      // (2.0 · Batería 5, entrega 2: la copia del día anterior de los archivos va después de la copia interna, que es más nueva)
      if (path === 'anterior'){ try{ const r = typeof window.PF_almLeerAnterior === 'function' ? await window.PF_almLeerAnterior() : null;
          if (r && r.D && Array.isArray(r.D.routines) && Array.isArray(r.D.sessions)) return recuperado(JSON.stringify(r.D)); }catch(e){} continue; }
      try{
        const r = await FS.readFile({path, directory:'DATA', encoding:'utf8'});
        const d = JSON.parse(r.data);
        if (d && Array.isArray(d.routines) && Array.isArray(d.sessions)) return recuperado(r.data);
      }catch(e){}
    }
    return false;
  }
  let bkT = null, lastPrevDay = null;
  async function writeBackup(){
    clearTimeout(bkT);
    if (!localStorage.getItem(KEY)) return;
    if (window.PF_DANADO && !(S && S.sessions && S.sessions.length)) return;   // 1.13: no pisar la copia interna buena con datos vacíos
    // 1.1: las fotos están en IndexedDB; la copia interna se escribe con las fotos completas, cuando ya se cargaron
    if (typeof window.fotosListo === 'function') await window.fotosListo();
    const data = typeof window.datosCompletosJSON === 'function' ? window.datosCompletosJSON() : localStorage.getItem(KEY);
    try{
      const today = new Date().toDateString();
      if (lastPrevDay !== today){
        lastPrevDay = today;
        try{ const old = await FS.readFile({path:BACKUP, directory:'DATA', encoding:'utf8'});
          await FS.writeFile({path:BACKUP_PREV, directory:'DATA', encoding:'utf8', data:old.data}); }catch(e){}
      }
      await FS.writeFile({path:BACKUP, directory:'DATA', encoding:'utf8', data});
    }catch(e){}
    if (window.PF_nube) window.PF_nube.pedir();
  }
  // 1.13 (auditoría): «Borrar todos los datos» también borra las copias internas y las de antes de cada actualización
  window.PF_borrarCopias = async () => {
    lastPrevDay = new Date().toDateString();   // que la próxima copia no rote la vieja a «anterior»
    for (const path of [BACKUP, BACKUP_PREV, ANTES20]) { try{ await FS.deleteFile({path, directory:'DATA'}); }catch(e){} }
    if (window.PF_nube) try{ await window.PF_nube.borrar(); }catch(e){}
    try{ const r = await FS.readdir({path:'', directory:'DATA'}); for (const f of (r.files || [])){ const n = typeof f === 'string' ? f : f.name; if (/^pandaria-antes-v\d+\.json$/.test(n || '')) try{ await FS.deleteFile({path:n, directory:'DATA'}); }catch(e){} } }catch(e){}
  };
  const scheduleBackup = () => { clearTimeout(bkT); bkT = setTimeout(writeBackup, 3000); };
  const _save = save;
  save = function(now){ _save(now); if (now) setTimeout(writeBackup, 50); else scheduleBackup(); if (scheduleNotifs) scheduleNotifs(); if (window.pushWidgets) window.pushWidgets(); };

  /* ---------- 2. Vibración nativa ---------- */
  vibrate = function(p){
    if (!S.settings.vibrate || !Haptics) return;
    const arr = Array.isArray(p) ? p : [p || 200];
    let t = 0;
    arr.forEach((d, i) => {
      if (i % 2 === 0){
        const dur = Math.max(1, +d || 0);
        setTimeout(() => safe(() => dur <= 40 ? Haptics.impact({style: dur <= 15 ? 'LIGHT' : 'MEDIUM'}) : Haptics.vibrate({duration: dur})), t);
      }
      t += +d || 0;
    });
  };

  /* ---------- 3. Voz nativa ---------- */
  // Elige la voz instalada en el teléfono: es-US, es-MX, es-ES… (antes pedía solo es-ES y fallaba en silencio)
  let ttsLang = null, ttsWarned = false;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function pickLang(){
    const want = ({en:['en-US','en-GB','en'], pt:['pt-BR','pt']})[LANG()] || ['es-US','es-MX','es-419','es-ES','es'];
    let langs = [];
    for (let i = 0; i < 3 && !langs.length; i++){
      try{ langs = (await TTS.getSupportedLanguages()).languages || []; }catch(e){}
      if (!langs.length) await wait(700);
    }
    const low = langs.map(x => String(x).toLowerCase().replace('_','-'));
    for (const w of want){ const k = low.indexOf(w.toLowerCase()); if (k >= 0) return langs[k]; }
    const k = low.findIndex(x => x.startsWith(want[0].slice(0,2))); if (k >= 0) return langs[k];
    for (const w of want){ try{ if ((await TTS.isLanguageSupported({lang:w})).supported) return w; }catch(e){} }
    return null;
  }
  function ttsHelp(){
    if (ttsWarned) return; ttsWarned = true;
    confirmBox(Object.assign(LANG() === 'pt' ? {title:'Falta a voz em português', text:'Seu celular não tem uma voz em português instalada para ler os avisos. Instale uma nas configurações de <b>Conversão de texto em voz</b> (mecanismo do Google ou da Samsung) e ative de novo os avisos por voz.'} : EN_LANG() ? {title:'English voice missing', text:'Your phone does not have an English voice installed to read the cues. Install one in the <b>Text-to-speech</b> settings (Google or Samsung engine) and turn voice cues back on.'} : {title:'Falta la voz en español', text:'Tu teléfono no tiene instalada una voz en español para leer los avisos. Instálala en los ajustes de <b>Texto a voz</b> (motor de Google o de Samsung) y vuelve a activar los avisos por voz.'}, {
      okText:'Instalar voz', ok:() => safe(() => TTS.openInstall()), noText:'Ahora no'}));
  }
  function vozIOS(){ if (vozIOS.no || !(window.Capacitor && Capacitor.getPlatform && Capacitor.getPlatform() === 'ios')) return null;
    try{ return vozIOS.p || (vozIOS.p = (Capacitor.Plugins && Capacitor.Plugins.PandaAudio) || Capacitor.registerPlugin('PandaAudio')); }catch(e){ vozIOS.no = true; return null; } }
  speak = function(text){
    if (!S.settings.voice || !TTS || !text) return; text = typeof spkTr === 'function' ? spkTr(text) : text;
    (async () => { try{ await hablar(); } finally { if (typeof musDuck === 'function') musDuck(false); } })();
    async function hablar(){
      const k = LANG();
      if (!ttsLang || ttsLang.k !== k) ttsLang = {k, l: await pickLang()};
      if (!ttsLang.l){ ttsLang = null; return ttsHelp(); }
      for (let i = 0; i < 3; i++){
        try{ if (typeof musDuck === 'function') musDuck(true);
          // 1.14 · iPhone: la voz propia (PandaAudio) devuelve el volumen a la música o el pódcast al terminar de hablar
          if (vozIOS()){ try{ await vozIOS().hablar({texto: String(text), idioma: ttsLang.l}); return; }catch(e){ if (!/implement/i.test(String(e && (e.message || e)))) throw e; vozIOS.no = true; } }
          await TTS.speak({text:String(text), lang:ttsLang.l, rate:1.0, pitch:1.0, volume:1.0}); return; }
        catch(e){
          const m = String(e && (e.message || e));
          if (/language/i.test(m)){ ttsLang = null; return ttsHelp(); }
          if (/interrupt|stop/i.test(m)) return;
          await wait(700);
        }
      }
      // 1.6: si la voz nativa falla tres veces (en iPhone pasa tras una interrupción del audio), se usa la voz del navegador
      try{ if (window.speechSynthesis){ const u = new SpeechSynthesisUtterance(String(text)); u.lang = ttsLang.l || (LANG() === 'es' ? 'es-ES' : LOC()); speechSynthesis.cancel(); speechSynthesis.speak(u); } }catch(e){}
    }
  };

  /* ---------- 4. Pantalla siempre encendida ---------- */
  let awakeOn = false;
  keepAwake = async function(){
    if (S.settings.awake === false || !Awake || awakeOn) return;
    awakeOn = true; safe(() => Awake.keepAwake());
  };
  releaseAwake = function(){ if (!Awake) return; awakeOn = false; safe(() => Awake.allowSleep()); };

  /* ---------- 5. Barra de estado y tema ---------- */
  function syncBars(){
    // 1.1: barras transparentes (borde a borde); solo cambia el color de los iconos (el color de fondo de las barras quedó obsoleto en Android 15).
    const light = document.documentElement.dataset.theme === 'light';
    safe(() => SystemBars.setStyle({style: light ? 'LIGHT' : 'DARK'}));
    if (!window.PF_IOS) safe(() => { const N = P('PandaNative'), c = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(); if (N && N.fondo && /^#[0-9a-f]{6}$/i.test(c)) return N.fondo({color: c}); });
  }
  const _applyTheme = applyTheme;
  applyTheme = function(){ _applyTheme(); syncBars(); };

  /* ---------- 6. Botón atrás de Android ---------- */
  let lastBack = 0;
  function onBack(){
    const ov = document.getElementById('restov');
    if (ov && !ov.classList.contains('hide')){ closeRestOv(); return; }
    if (document.getElementById('pfSug') && window.pfSug && pfSug.visible()){ pfSug.quitar(); return; }   // 2.0: la sugerencia de Premium se quita con «atrás»
    if ((typeof popCerrar==='function' && popCerrar()) || (typeof masPopCerrar==='function' && masPopCerrar())) return;   // 26 dic: «atrás» cierra primero el menú pequeño
    if (MODALS.length){ goBack(); return; }
    if (LAYERS.length){
      const top = LAYERS[LAYERS.length-1];
      if (top.t === 'intRun' && typeof INT !== 'undefined' && INT){ A.intStop(); return; }
      if (top.t === 'onboard') return;
      goBack(); return;
    }
    // 2.0 (Batería 4): desde Recetas o Despensa, «atrás» vuelve primero a Hoy
    if (TAB === 'nutricion' && typeof NSUB !== 'undefined' && NSUB !== 'hoy'){ A.nsub('hoy'); return; }
    if (TAB !== 'rutinas'){ A.tab('rutinas'); return; }
    const busy = !!S.active || !!S.salida || (typeof INT !== 'undefined' && INT);
    if (Date.now() - lastBack < 2000){
      save(true); writeBackup();
      if (busy) safe(() => App.minimizeApp()); else safe(() => App.exitApp());
      return;
    }
    lastBack = Date.now();
    toast(busy ? tx('Pulsa atrás otra vez para minimizar. Tu entreno sigue en curso.', 'Press back again to minimize. Your workout keeps going.', {pt: 'Toque em voltar de novo para minimizar. Seu treino continua.'}) : tx('Pulsa atrás otra vez para salir', 'Press back again to exit', {pt: 'Toque em voltar de novo para sair'}));
  }

  /* ---------- 7. Archivos reales: exportar, compartir y guardar ---------- */
  const stamp = () => new Date().toISOString().slice(0,10);
  const toB64 = txt => { const b = new TextEncoder().encode(txt); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  async function shareFile(name, data, isBase64, title){
    const opts = {path: name, directory: 'CACHE', data};
    if (!isBase64) opts.encoding = 'utf8';
    const r = await FS.writeFile(opts);
    try { await Share.share({title, dialogTitle: title, files: [r.uri]}); }
    catch(e){ if (!/cancel/i.test(String(e && (e.message || e)))) throw e; }
  }
  async function saveToDocuments(name, data, isBase64){
    const opts = {path: 'PandarIA Fit/' + name, directory: 'DOCUMENTS', data, recursive: true};
    if (!isBase64) opts.encoding = 'utf8';
    await FS.writeFile(opts);
    toast(IOS ? tx('Guardado en Archivos › En mi iPhone › PandarIA Fit', 'Saved in Files › On My iPhone › PandarIA Fit', {pt: 'Salvo em Arquivos › No meu iPhone › PandarIA Fit'}) : tx('Guardado en Documentos › PandarIA Fit', 'Saved in Documents › PandarIA Fit', {pt: 'Salvo em Documentos › PandarIA Fit'}));
  }
  const fail = () => toast(tx('No se pudo completar. Prueba con Compartir.', 'Could not finish. Try Share instead.', {pt: 'Não foi possível concluir. Tente Compartilhar.'}));
  const backupText = () => typeof window.datosCompletosJSON === 'function' ? window.datosCompletosJSON() : JSON.stringify(S);

  A.exportFile = () => shareFile(`pandaria-fit-copia-${stamp()}.json`, backupText(), false, tx('Copia de seguridad de PandarIA Fit', 'PandarIA Fit backup', {pt: 'Backup do PandarIA Fit'})).catch(fail);
  A.exportData = () => sheet(tx('Exportar copia de seguridad', 'Export backup', {pt: 'Exportar backup'}), [
    {icon:'upload', label:tx('Compartir copia', 'Share backup', {pt: 'Compartilhar backup'}), desc:tx('Envíala a Google Drive, WhatsApp, correo u otra app.', 'Send it to Google Drive, WhatsApp, email or another app.', {pt: 'Envie para o Google Drive, WhatsApp, e-mail ou outro app.'}), fn:() => A.exportFile()},
    {icon:'download', label:tx('Guardar en el teléfono', 'Save to phone', {pt: 'Salvar no celular'}), desc:IOS ? tx('Se guarda en Archivos › En mi iPhone › PandarIA Fit.', 'Saved in Files › On My iPhone › PandarIA Fit.', {pt: 'Fica salvo em Arquivos › No meu iPhone › PandarIA Fit.'}) : tx('Se guarda en Documentos › PandarIA Fit.', 'Saved in Documents › PandarIA Fit.', {pt: 'Fica salvo em Documentos › PandarIA Fit.'}), fn:() => saveToDocuments(`pandaria-fit-copia-${stamp()}.json`, backupText(), false).catch(fail)},
    {icon:'copy', label:tx('Copiar al portapapeles', 'Copy to clipboard', {pt: 'Copiar para a área de transferência'}), desc:tx('Para pegarla en una nota o un mensaje.', 'To paste it into a note or a message.', {pt: 'Para colar em uma nota ou mensagem.'}), fn:() => A.exportCopy()}
  ]);
  A.exportCSV = () => {
    const name = `pandaria-fit-entrenos-${stamp()}.csv`, csv = '﻿' + buildCSV();
    sheet(tx('Exportar a Excel (CSV)', 'Export to Excel (CSV)', {pt: 'Exportar para Excel (CSV)'}), [
      {icon:'upload', label:tx('Compartir archivo .csv', 'Share .csv file', {pt: 'Compartilhar arquivo .csv'}), desc:tx('Ábrelo con Excel, Google Sheets o envíalo.', 'Open it with Excel or Google Sheets, or send it.', {pt: 'Abra com o Excel ou o Google Sheets, ou envie.'}), fn:() => shareFile(name, csv, false, tx('Entrenos de PandarIA Fit', 'PandarIA Fit workouts', {pt: 'Treinos do PandarIA Fit'})).catch(fail)},
      {icon:'download', label:tx('Guardar en el teléfono', 'Save to phone', {pt: 'Salvar no celular'}), desc:IOS ? tx('Se guarda en Archivos › En mi iPhone › PandarIA Fit.', 'Saved in Files › On My iPhone › PandarIA Fit.', {pt: 'Fica salvo em Arquivos › No meu iPhone › PandarIA Fit.'}) : tx('Se guarda en Documentos › PandarIA Fit.', 'Saved in Documents › PandarIA Fit.', {pt: 'Fica salvo em Documentos › PandarIA Fit.'}), fn:() => saveToDocuments(name, csv, false).catch(fail)},
      {icon:'copy', label:tx('Copiar al portapapeles', 'Copy to clipboard', {pt: 'Copiar para a área de transferência'}), desc:tx('Pégalo directamente en una hoja de cálculo.', 'Paste it straight into a spreadsheet.', {pt: 'Cole direto em uma planilha.'}), fn:() => { const t = buildCSV(); try{ navigator.clipboard.writeText(t).then(() => toast('CSV copiado'), () => fallbackCopy(t)); }catch(e){ fallbackCopy(t); } }}
    ]);
  };
  // 1.13 · compartir una imagen con el menú del sistema, encima de la tarjeta (la tarjeta no se cierra). En iPhone el menú ya
  // trae «Guardar imagen», que la guarda en Fotos; por eso ya no hay un botón «Guardar» que la dejaba en Archivos.
  window.PF_compartirImagen = (c, titulo, nombre) => shareFile(nombre || 'pandaria-fit.png', c.toDataURL('image/png').split(',')[1], true, titulo).catch(fail);
  // 1.13 · «Guardar»: la tarjeta va a Fotos (iPhone, permiso de solo añadir) o a la galería de Android (álbum «PandarIA Fit», sin permisos)
  const MED = P('Media');
  if (MED) window.PF_guardarImagen = async c => {
    const url = c.toDataURL('image/png');
    try {
      if (IOS) await MED.savePhoto({path: url});
      else {
        const busca = async () => ((await MED.getAlbums()).albums || []).find(a => a.name === 'PandarIA Fit');
        let al = await busca(); if (!al){ await MED.createAlbum({name: 'PandarIA Fit'}); al = await busca(); }
        await MED.savePhoto({path: url, albumIdentifier: al && al.identifier, fileName: 'pandaria-fit-' + Date.now()});
      }
      toast(IOS ? tx('Guardada en Fotos', 'Saved to Photos', {pt: 'Salva em Fotos'}) : tx('Guardada en la galería', 'Saved to your gallery', {pt: 'Salva na galeria'}));
    } catch(e){
      const m = String(e && (e.message || e));
      if (/denied|permission|autoriz|restricted/i.test(m)) toast(tx('Sin permiso para guardar en Fotos: actívalo en Ajustes del teléfono › PandarIA Fit › Fotos', 'No permission to save to Photos: turn it on in your phone Settings › PandarIA Fit › Photos', {pt: 'Sem permissão para salvar em Fotos: ative em Ajustes do celular › PandarIA Fit › Fotos'}));
      else toast(tx('No se pudo guardar la imagen', 'The image could not be saved', {pt: 'Não foi possível salvar a imagem'}));
    }
  };
  A.shareSession = (sid, fmt) => window.PF_shareSessionWeb(sid, fmt);

  /* ---------- 9. Notificaciones 2.0 ---------- */
  const LN = P('LocalNotifications');
  const NDEF = {
    on:true, asked:false, quiet:true, quietFrom:'22:00', quietTo:'08:00',
    train:true, trainLead:0, rest:true,
    water:true, waterEvery:120, waterFrom:'09:00', waterTo:'21:00', waterDays:[0,1,2,3,4,5,6], waterAfterGoal:true, waterSmart:true,
    fastHalf:true, fastGoal:true, fastPhases:{4:true, 8:true, 12:true, 16:true, 18:true, 24:true},
    fastWin:true, fastWinLead:60, fastDaily:false, fastDailyTime:'20:00',
    streak:true, streakDay:0, streakTime:'11:00',
    report:true, reportDay:1, reportTime:'09:00',
    pandaria:true, pandariaTime:'10:00', backup:true
  };
  const NS = () => {
    const n = S.settings.notif = Object.assign({}, NDEF, S.settings.notif || {});
    n.fastPhases = Object.assign({}, NDEF.fastPhases, n.fastPhases || {});
    // 2.0 (ronda 41): una frecuencia de agua en 0, negativa o vacía (copia editada a mano o dañada) dejaba la programación de avisos en un bucle sin fin y la app colgada
    { const we = typeof n.waterEvery === 'string' ? +n.waterEvery.replace(',', '.') : n.waterEvery; n.waterEvery = typeof we === 'number' && Number.isFinite(we) && we >= 10 && we <= 1440 ? we : NDEF.waterEvery; }
    // y lo mismo con los días, las horas y los números sueltos: con un valor roto se usa el de fábrica en vez de abortar toda la programación (que ya había cancelado los avisos anteriores)
    { const dias = n.waterDays; n.waterDays = Array.isArray(dias) ? [...new Set(dias.map(Number).filter(d => Number.isInteger(d) && d >= 0 && d <= 6))] : NDEF.waterDays;
      ['quietFrom', 'quietTo', 'waterFrom', 'waterTo', 'fastDailyTime', 'streakTime', 'reportTime', 'pandariaTime'].forEach(k => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(n[k])); if (!m || +m[1] > 23 || +m[2] > 59) n[k] = NDEF[k]; });
      ['streakDay', 'reportDay'].forEach(k => { const v = +n[k]; n[k] = n[k] != null && n[k] !== '' && Number.isInteger(v) && v >= 0 && v <= 6 ? v : NDEF[k]; });
      ['trainLead', 'fastWinLead'].forEach(k => { const v = +n[k]; n[k] = n[k] != null && n[k] !== '' && Number.isFinite(v) && v >= 0 && v <= 1440 ? v : NDEF[k]; }); }
    if (n.fast === false){ n.fastHalf = n.fastGoal = n.fastWin = false; delete n.fast; } // ajuste de la versión anterior
    return n;
  };
  const ID = {train:1000, rest:2000, timer:2001, fastGoal:3000, fastHalf:3001, fastWin:3002, fastStart:3003, fastPhase:3010, fastDaily:3030, water:4000, report:5000, streak:6000, pandaria:7000, backup:8000};
  const CHN = {entreno:'pf_entreno', recordatorios:'pf_recordatorios', ayuno:'pf_ayuno', agua:'pf_agua', pandaria:'pf_pandaria'};
  const premium = () => typeof isPremium === 'function' ? isPremium() : true;
  let notifOk = false, exactOk = false, nT = null;

  // Fases del ayuno (aproximadas; varían según la persona)
  // 1.5: las fases están en index.html (FAST_FASES) para que el anillo y los avisos digan lo mismo
  const FAST_PHASES0 = FAST_FASES.map(x => ({h:x.h, n:x.n[0], t:x.t[0], en:[x.n[1], x.t[1]]}));
  // los textos de las fases salen en el idioma elegido (también en los avisos, que no pasan por la pantalla)
  const FAST_PHASES = new Proxy(FAST_PHASES0, {get:(a, k) => { const v = a[k]; return v && typeof v === 'object' && v.en && EN_LANG() ? Object.assign({}, v, {n: v.en[0], t: v.en[1]}) : v && typeof v === 'object' && v.n && LANG() !== 'es' ? Object.assign({}, v, {n: trS(v.n), t: trS(v.t)}) : v; }});

  async function refreshPerm(){
    if (!LN) return;
    try{ notifOk = (await LN.checkPermissions()).display === 'granted'; }catch(e){}
    // el permiso de alarmas exactas solo existe en Android: en el iPhone la llamada respondía «not implemented» (auditoría 10 dic)
    if (IOS) exactOk = true; else try{ exactOk = (await LN.checkExactNotificationSetting()).exact_alarm === 'granted'; }catch(e){ exactOk = true; }
  }
  const hm = s => { const [h, m] = String(s || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
  const atTime = (base, s) => { const d = new Date(base); const v = hm(s); d.setHours(Math.floor(v / 60), v % 60, 0, 0); return d; };
  function inQuiet(t){
    const n = NS(); if (!n.quiet) return false;
    const d = new Date(t), v = d.getHours() * 60 + d.getMinutes(), a = hm(n.quietFrom), b = hm(n.quietTo);
    return a <= b ? (v >= a && v < b) : (v >= a || v < b);
  }
  function afterQuiet(t){ // primer momento después de las horas de silencio
    const n = NS(); let d = atTime(t, n.quietTo); if (d.getTime() <= t) d.setDate(d.getDate() + 1); return d;
  }
  const userName = () => { const nm = (S.profile && S.profile.name || '').trim().split(/\s+/)[0]; return nm ? nm + ', ' : ''; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const trN = s => (!s || LANG() === 'es' || typeof trS !== 'function') ? s : trS(s);
  function mk(id, title, body, when, channel, extra, actionTypeId){
    const n = {id, title, body, largeBody: body, channelId: CHN[channel] || CHN.recordatorios, schedule: {at: when, allowWhileIdle: true}, extra: extra || {},
      smallIcon: 'ic_stat_pandaria', iconColor: '#ff7a1a', isExactNotification: exactOk};
    if (actionTypeId) n.actionTypeId = actionTypeId;
    return n;
  }
  const fmtEvery = m => m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m/60)} h ${m%60} min` : `${m/60} h`;
  // 1.9.2: el agua en litros u onzas según las unidades de la app
  const aguaOz = () => typeof uA === 'function' && uA() === 'oz';
  const litros = ml => aguaOz() ? Math.round(ml/29.5735).toLocaleString(window.NLOC ? NLOC() : 'es') : (ml/1000).toLocaleString(window.NLOC ? NLOC() : 'es', {maximumFractionDigits: 2});
  const uW = () => aguaOz() ? ' oz' : ' L';
  const WATER_MSG_ES = ['Hora de hidratarte', 'Tu cuerpo te pide un vaso de agua', 'Un sorbo más cerca de tu meta', 'Pausa de agua: tus músculos lo agradecen', 'Un vaso ahora te acerca a tu meta de hoy', 'Hidratarte mejora tu energía y tu rendimiento'];
  const WATER_MSG_PT = ['Hora de se hidratar', 'Seu corpo está pedindo um copo de água', 'Um gole mais perto da sua meta', 'Pausa para a água: seus músculos agradecem', 'Um copo agora deixa você mais perto da meta de hoje', 'Se hidratar melhora sua energia e seu desempenho'];
  const WATER_MSG_EN = ['Time to hydrate', 'Your body is asking for a glass of water', 'One sip closer to your goal', 'Water break: your muscles will thank you', 'A glass now brings you closer to today\'s goal', 'Staying hydrated boosts your energy and performance'];

  // 1.13 · Canales de Android y botones de las notificaciones en el idioma de la app; se repite al cambiar de idioma
  async function notifTextos(){
    if (!LN) return;
    try{
      if (!IOS){ if (!notifTextos.hecho) for (const old of ['entreno','recordatorios','ayuno','agua','pandaria']) { try{ await LN.deleteChannel({id: old}); }catch(e){} }
      await LN.createChannel({id:CHN.entreno, name:tx('Entreno en curso','Workout in progress'), description:tx('Fin del descanso y de las series','End of rests and timed sets'), importance:5, vibration:true, visibility:1});
      await LN.createChannel({id:CHN.recordatorios, name:tx('Recordatorios de entreno','Workout reminders'), description:tx('Cuándo toca entrenar y racha','When to train and your streak'), importance:4, vibration:true, visibility:1});
      await LN.createChannel({id:CHN.ayuno, name:tx('Ayuno','Fasting'), description:tx('Fases, meta y ventana de comida','Phases, goal and eating window'), importance:4, vibration:true, visibility:1});
      await LN.createChannel({id:CHN.agua, name:tx('Agua','Water'), description:tx('Recordatorios para beber agua','Reminders to drink water'), importance:4, vibration:true, visibility:1});
      await LN.createChannel({id:CHN.pandaria, name:tx('PandarIA, informes y copias','PandarIA, reports and backups'), description:tx('Sugerencias, informe semanal y copias de seguridad','Suggestions, weekly report and backups'), importance:3, visibility:1});
      }
      await LN.registerActionTypes({types:[
        {id:'EMPEZAR', actions:[{id:'start', title:tx('Empezar','Start')}]},
        {id:'AGUA', actions:[{id:'w250', title:'+' + (aguaOz() ? '8 oz' : '250 ml')}, {id:'w500', title:'+' + (aguaOz() ? '17 oz' : '500 ml')}]},
        {id:'AYUNO', actions:[{id:'faststart', title:tx('Empezar ayuno','Start fast')}]},
        {id:'AYUNO_FIN', actions:[{id:'fastend', title:tx('Terminar ayuno','End fast')}]}
      ]});
      notifTextos.hecho = true;
    }catch(e){}
  }
  async function setupNotif(){
    if (!LN) return;
    try{
      await notifTextos();
      LN.addListener('localNotificationActionPerformed', onNotifAction);
    }catch(e){}
    await refreshPerm();
    if (!notifOk && !NS().asked && S.settings.onboarded) setTimeout(askNotifModal, 1500);
    rescheduleAll();
  }
  window.pfNotif = { ok: () => !!notifOk, ask: async () => { NS().asked = true; save(); await enableNotifs(); return notifOk; },
    // 1.9.3: para la pantalla de permisos
    exactOk: () => IOS || !!exactOk,
    askExact: IOS ? null : async () => { try{ await LN.changeExactNotificationSetting(); }catch(e){} await refreshPerm(); rescheduleAll(); } };
  function askNotifModal(){
    NS().asked = true; save();
    openModal(`<div class="modal"><h3>${tx('Activa las notificaciones','Turn on notifications',{pt:'Ative as notificações'})}</h3><p class="mut" style="line-height:1.5;margin:0 0 18px">${tx('PandarIA te avisará cuando termine el descanso, cuándo toca entrenar, cuándo beber agua y las fases de tu ayuno. Eliges cada aviso en Ajustes › Notificaciones.','PandarIA will let you know when your rest ends, when it is time to train, when to drink water and the phases of your fast. You choose each alert in Settings › Notifications.',{pt:'O PandarIA vai avisar quando o descanso terminar, quando for hora de treinar, de beber água e as fases do seu jejum. Você escolhe cada aviso em Ajustes › Notificações.'})}</p>
      <div class="col" style="gap:8px"><button class="btn pri wide" data-a="cbm" data-v="${cb(enableNotifs)}">Activar</button><button class="btn wide" data-a="closeModal">Ahora no</button></div></div>`, {center:true});
  }
  async function enableNotifs(){
    try{ notifOk = (await LN.requestPermissions()).display === 'granted'; }catch(e){}
    if (!notifOk){ toast(IOS ? tx('Sin permiso no podemos avisarte. Actívalo en Ajustes del iPhone › PandarIA Fit › Notificaciones.','Without permission we cannot notify you. Turn it on in iPhone Settings › PandarIA Fit › Notifications.',{pt:'Sem permissão não conseguimos avisar você. Ative em Ajustes do iPhone › PandarIA Fit › Notificações.'}) : tx('Sin permiso no podemos avisarte. Actívalo en Ajustes de Android › Aplicaciones › PandarIA Fit.','Without permission we cannot notify you. Turn it on in Android Settings › Apps › PandarIA Fit.',{pt:'Sem permissão não conseguimos avisar você. Ative em Configurações do Android › Aplicativos › PandarIA Fit.'})); return; }
    await refreshPerm(); rescheduleAll(); refreshNotifUI();
    if (!exactOk && !IOS) askExact();
  }
  function askExact(){
    confirmBox({title:tx('Avisos a la hora exacta','Alerts on time',{pt:'Avisos na hora exata'}), text:tx('Para que los avisos lleguen justo a tiempo, Android necesita el permiso <b>Alarmas y recordatorios</b>. Se abrirá la pantalla para activarlo; luego vuelve con el botón atrás.','For alerts to arrive right on time, Android needs the <b>Alarms & reminders</b> permission. The screen to turn it on will open; then come back with the back button.',{pt:'Para os avisos chegarem na hora certa, o Android precisa da permissão <b>Alarmes e lembretes</b>. A tela para ativá-la vai abrir; depois volte com o botão voltar.'}),
      okText:'Abrir ajuste', ok: async () => { try{ await LN.changeExactNotificationSetting(); }catch(e){} await refreshPerm(); rescheduleAll(); refreshNotifUI(); }, noText:'Ahora no'});
  }
  function refreshNotifUI(){ if (LAYERS.length && /^nf/.test(LAYERS[LAYERS.length-1].t)) refreshTop(); else { render.keep = true; render(); } }

  var scheduleNotifs = () => { clearTimeout(nT); nT = setTimeout(rescheduleAll, 1200); };
  window.scheduleNotifs = scheduleNotifs;

  function buildList(){
    const n = NS(), list = [], now = Date.now(), DAYMS = 86400000;
    const push = (o, quietRule) => { // quietRule: 'skip' | 'move' | 'none'
      let t = o.schedule.at.getTime();
      if (quietRule !== 'none' && inQuiet(t)){ if (quietRule === 'skip') return; t = afterQuiet(t).getTime(); o.schedule.at = new Date(t); }
      if (t > now + 30000) list.push(o);
    };
    // Recordatorio de entreno (14 días)
    const rem = S.settings.reminders;
    // 1.3: con «A tu hora habitual» (Premium) el aviso llega antes de la hora a la que sueles empezar, los días de tu plan semanal
    const auto = rem.auto && premium() && typeof horaHabitual === 'function' ? horaHabitual() : null;
    const remTime = auto ? auto.aviso : rem.time, remDays = auto && S.plan && S.plan.days.length ? S.plan.days : rem.days;
    if (n.train && remDays.length){
      const nx = typeof nextInPlan === 'function' ? nextInPlan() : null, r = nx && nx.r;
      let k = 0;
      for (let d = 0; d < 14; d++){
        const t = atTime(now + d * DAYMS, remTime); t.setMinutes(t.getMinutes() - (+n.trainLead || 0));
        if (!remDays.includes(atTime(now + d * DAYMS, remTime).getDay())) continue;
        if (d === 0 && trainedToday().length) continue;
        const title = LANG() === 'pt' ? (r ? `${userName() ? cap(userName()) + 'hoje é dia de ' : 'Hoje é dia de '}${trS(r.name)}!` : `${userName() ? cap(userName()) + 'hoje é dia de treino!' : 'Hoje é dia de treino!'}`) : EN_LANG() ? (r ? `${userName()}${userName() ? 'time' : 'Time'} for ${trS(r.name)}!` : `${userName()}${userName() ? 'time' : 'Time'} to train!`) : r ? `${userName() ? userName() + '¡hoy toca ' : '¡Hoy toca '}${r.name}!` : `${userName() ? userName() + '¡hoy toca entrenar!' : '¡Hoy toca entrenar!'}`;
        push(mk(ID.train + k++, title, r ? tx(`${routineMinutes(r)} min. Tu rutina te espera: toca Empezar y a darle.`, `${routineMinutes(r)} min. Your routine is waiting: tap Start and go for it.`,{pt:`${routineMinutes(r)} min. Sua rotina espera você: toque em Começar e bora.`}) : tx('Elige una rutina y dale. Unos minutos ya cuentan.', 'Pick a routine and go. A few minutes still count.'), t, 'recordatorios', {go:'train', rid: r && r.id}, r ? 'EMPEZAR' : null), 'none');
      }
    }
    // Agua: repartida en tu horario; tras la meta, menos frecuente; no avisa si bebiste hace poco
    if (n.water){
      const goal = waterGoal(), last = (S.nutri && S.nutri.waterLast) || 0;
      let k = 0;
      // 1.13 (auditoría): el horario puede cruzar la medianoche (p. ej. 14:00 a 01:00, turno de noche), como las horas de silencio;
      // entonces la ventana de ayer sigue abierta pasada la medianoche (d = −1)
      const cruza = String(n.waterTo) <= String(n.waterFrom);
      for (let d = cruza ? -1 : 0; d < 2 && k < 40; d++){
        const base = now + d * DAYMS, day = new Date(base);
        if (!n.waterDays.includes(day.getDay())) continue;
        const drank = d <= 0 ? (typeof waterToday === 'function' ? waterToday(dayKey(base)) : (nut().water[dayKey(base)] || 0)) : 0, done = drank >= goal;
        if (done && !n.waterAfterGoal) continue;
        const st = atTime(base, n.waterFrom).getTime(), en = atTime(base, n.waterTo).getTime() + (cruza ? DAYMS : 0);
        const step = Math.max(10, (done ? n.waterEvery * 2 : n.waterEvery)) * 60000;
        for (let t = st, i = 0; t <= en && k < 40; t += step, i++){
          if (t <= now + 60000) continue;
          if (n.waterSmart && d <= 0 && last && t - last < 60 * 60000) continue;
          let title, body;
          if (done){ title = tx('Meta de agua cumplida','Water goal reached',{pt:'Meta de água cumprida'}); body = tx(`Ya cumpliste tu meta de hoy (${litros(drank)}${uW()}). Un vaso más si tienes sed.`, `You already reached today's goal (${litros(drank)}${uW()}). Have another glass if you're thirsty.`,{pt:`Você já cumpriu sua meta de hoje (${litros(drank)}${uW()}). Mais um copo se tiver sede.`}); }
          else if (i === 0 && !(d <= 0 && drank > 0)){ title = LANG() === 'pt' ? `${userName() ? 'Bom dia, ' + userName().replace(/, $/, '') : 'Bom dia'}` : EN_LANG() ? `${userName() ? 'Good morning, ' + userName().replace(/, $/, '') : 'Good morning'}` : `${userName() ? cap(userName()) + 'buenos días' : 'Buenos días'}`; body = tx('Empieza el día con un vaso de agua.', 'Start the day with a glass of water.'); }
          else {
            { const WM = ({en:WATER_MSG_EN, pt:WATER_MSG_PT})[LANG()] || WATER_MSG_ES; title = WM[(i + d) % WM.length]; }
            const expected = goal * Math.min(1, (t - st) / Math.max(1, en - st));
            body = d <= 0 ? (drank < expected - 250 ? tx(`Vas un poco atrasado: llevas ${litros(drank)} de ${litros(goal)}${uW()}.`, `You're a little behind: ${litros(drank)} of ${litros(goal)}${uW()} so far.`,{pt:`Você está um pouco atrasado: está com ${litros(drank)} de ${litros(goal)}${uW()}.`}) : tx(`Vas bien: llevas ${litros(drank)} de ${litros(goal)}${uW()}.`, `You're on track: ${litros(drank)} of ${litros(goal)}${uW()} so far.`,{pt:`Vai bem: está com ${litros(drank)} de ${litros(goal)}${uW()}.`})) : tx(`Tu meta de hoy: ${litros(goal)}${uW()}.`, `Today's goal: ${litros(goal)}${uW()}.`,{pt:`Sua meta de hoje: ${litros(goal)}${uW()}.`});
          }
          push(mk(ID.water + k++, title, body, new Date(t), 'agua', {go:'water'}, 'AGUA'), 'skip');
        }
      }
    }
    // Ayuno: fases, mitad, meta, ventana de comida y recordatorio diario
    const f = S.nutri && S.nutri.fast;
    if (f && f.screened && !f.blocked){
      if (f.active){
        const g = f.active.goalH, s0 = f.active.start;
        FAST_PHASES.forEach((p, i) => {
          if (!p.h || !n.fastPhases[p.h] || (g && p.h === g)) return;
          const reached = g && p.h > g;
          push(mk(ID.fastPhase + i, `${p.h} h · ${p.n}`, (reached ? tx('Ya cumpliste tu meta. Alargarlo no suma beneficios: come cuando quieras.', 'You reached your goal. Going longer adds no benefit: eat whenever you like.', {pt:'Você já cumpriu sua meta. Prolongar não traz mais benefícios: coma quando quiser.'}) : p.t), new Date(s0 + p.h * 3600000), 'ayuno', {go:'fast'}, reached || p.h >= 24 ? 'AYUNO_FIN' : null), 'skip');
        });
        if (g && n.fastHalf && g / 2 !== 4 && g / 2 !== 8 && g / 2 !== 12) push(mk(ID.fastHalf, tx('Vas por la mitad del ayuno','Halfway through your fast',{pt:'Você está na metade do jejum'}), tx(`Llevas ${g/2} h. Agua, café o té sin azúcar te ayudan.`, `${g/2} h done. Water, coffee or unsweetened tea help.`,{pt:`Você está há ${g/2} h. Água, café ou chá sem açúcar ajudam.`}), new Date(s0 + g * 1800000), 'ayuno', {go:'fast'}), 'skip');
        if (g && n.fastGoal) push(mk(ID.fastGoal, tx(`${g} h de ayuno cumplidas`, `${g} h fast complete`,{pt:`${g} h de jejum cumpridas`}), tx('Rompe el ayuno con proteína y verduras.', 'Break your fast with protein and vegetables.',{pt:'Quebre o jejum com proteína e verduras.'}), new Date(s0 + g * 3600000), 'ayuno', {go:'fast'}, 'AYUNO_FIN'), 'move');
      } else {
        const plan = FAST_PLANS[f.plan], last = f.history[f.history.length - 1];
        if (plan && plan.h && last && n.fastWin && !(typeof ayunoVetado === 'function' && ayunoVetado())){
          const close = last.end + (24 - plan.h) * 3600000, lead = (+n.fastWinLead || 60) * 60000;
          push(mk(ID.fastWin, tx(`Tu ventana de comida cierra en ${fmtEvery(lead / 60000)}`, `Your eating window closes in ${fmtEvery(lead / 60000)}`,{pt:`Sua janela de alimentação fecha em ${trS(fmtEvery(lead / 60000))}`}), tx('Buen momento para tu última comida, con proteína.', 'Good time for your last meal, with protein.'), new Date(close - lead), 'ayuno', {go:'fast'}), 'move');
          push(mk(ID.fastStart, tx('Hora de empezar tu ayuno', 'Time to start your fast', {pt: 'Hora de começar seu jejum'}), tx(`Plan ${plan.n}. Toca para empezarlo.`, `${plan.n} plan. Tap to start it.`,{pt:`Plano ${plan.n}. Toque para começar.`}), new Date(close), 'ayuno', {go:'fast'}, 'AYUNO'), 'move');
        }
        if (n.fastDaily && f.plan !== '5:2' && !(typeof ayunoVetado === 'function' && ayunoVetado())) for (let d = 0; d < 2; d++)   // 2.0 (ronda 23): ni con el ayuno no recomendado ni con 5:2
          push(mk(ID.fastDaily + d, tx('Hora de empezar tu ayuno', 'Time to start your fast', {pt: 'Hora de começar seu jejum'}), tx(`Plan ${(plan && plan.n) || 'libre'}. Toca Empezar ayuno.`, `${(plan && plan.n) || 'Free'} plan. Tap Start fast.`,{pt:`Plano ${(plan && plan.n) || 'livre'}. Toque em Começar jejum.`}), atTime(now + d * DAYMS, n.fastDailyTime), 'ayuno', {go:'fast'}, 'AYUNO'), 'none');
      }
    }
    // Racha en riesgo
    if (n.streak){
      const t = atTime(now, n.streakTime); t.setDate(t.getDate() + ((+n.streakDay - t.getDay() + 7) % 7));
      const wk = weekKey(now), days = new Set(S.sessions.filter(s => weekKey(s.start||s.end) === wk).map(s => new Date(s.start||s.end).toDateString())).size;
      const target = S.plan && S.plan.days.length ? S.plan.days.length : 1, st = streakWeeks(), falt = target - days;
      if (falt > 0 && weekKey(t.getTime()) === wk)
        push(mk(ID.streak, days === 0 && st > 0 ? tx('Esta semana aún no has entrenado', 'You have not trained yet this week',{pt:'Você ainda não treinou nesta semana'}) : tx('Se acaba la semana', 'The week is ending'),
          days === 0 ? tx('Entrena hoy para cumplir tu semana. Unos minutos ya cuentan.', 'Train today to keep your week on track. A few minutes still count.',{pt:'Treine hoje para cumprir sua semana. Alguns minutos já contam.'}) : tx(`Te ${falt === 1 ? 'falta 1 entreno' : 'faltan ' + falt + ' entrenos'} para tu objetivo semanal.`, `${plural(falt,'workout','workouts')} to go for your weekly goal.`,{pt:`${falt === 1 ? 'Falta 1 treino' : 'Faltam ' + falt + ' treinos'} para seu objetivo semanal.`}), t, 'recordatorios', {go:'train'}), 'move');
    }
    // Informe semanal (Premium)
    if (n.report && premium() && S.settings.report !== false){
      const t = atTime(now, n.reportTime); let add = (+n.reportDay - t.getDay() + 7) % 7; if (add === 0 && t.getTime() <= now) add = 7; t.setDate(t.getDate() + add);
      const r = weekReport(weekKey(now));
      const body = LANG() === 'pt' ? (r.n ? `Semana: ${plural(r.n,'treino','treinos')}${r.pvol ? `, ${r.vol >= r.pvol ? '+' : ''}${Math.round((r.vol - r.pvol) / r.pvol * 100)} % de volume` : ''}${r.prs ? `, ${plural(r.prs,'recorde','recordes')}` : ''}. Toque para ver.` : 'Semana nova, recomeço. Toque para ver seu relatório.') : EN_LANG() ? (r.n ? `Week: ${plural(r.n,'workout','workouts')}${r.pvol ? `, ${r.vol >= r.pvol ? '+' : ''}${Math.round((r.vol - r.pvol) / r.pvol * 100)}% volume` : ''}${r.prs ? `, ${plural(r.prs,'record','records')}` : ''}. Tap to see it.` : 'New week, fresh start. Tap to see your report.')
        : r.n ? `Semana: ${plural(r.n,'entreno','entrenos')}${r.pvol ? `, ${r.vol >= r.pvol ? '+' : ''}${Math.round((r.vol - r.pvol) / r.pvol * 100)} % de volumen` : ''}${r.prs ? `, ${plural(r.prs,'récord','récords')}` : ''}. Toca para verlo.` : 'Nueva semana, nuevo comienzo. Toca para ver tu informe.';
      push(mk(ID.report, tx('Tu informe semanal está listo','Your weekly report is ready',{pt:'Seu relatório semanal está pronto'}), body, t, 'pandaria', {go:'report'}), 'move');
    }
    // Sugerencias de PandarIA (Premium)
    if (n.pandaria && premium()){
      const rs = S.routines.filter(r => !r.archived && (r.sugg || []).length);
      if (rs.length){
        const t = atTime(now, n.pandariaTime); if (t.getTime() < now + 2 * 3600000) t.setDate(t.getDate() + 1);
        const tot = rs.reduce((a, r) => a + r.sugg.length, 0);
        push(mk(ID.pandaria, tx(`PandarIA tiene ${plural(tot,'sugerencia','sugerencias')} para ti`, `PandarIA has ${plural(tot,'suggestion','suggestions')} for you`,{pt:`O PandarIA tem ${plural(tot,'sugestão','sugestões')} para você`}), `${rs[0].name}: ${trN(rs[0].sugg[0].title)}`, t, 'pandaria', {go:'routine', rid: rs[0].id}), 'move');
      }
    }
    // Copia de seguridad mensual: día 1 a las 10:00
    if (n.backup){
      const t = new Date(); t.setMonth(t.getMonth() + 1, 1); t.setHours(10, 0, 0, 0);
      push(mk(ID.backup, tx('Guarda tu copia de seguridad','Save your backup',{pt:'Salve seu backup'}), tx('Un toque y tus rutinas y tu historial quedan a salvo en Drive.', 'One tap and your routines and history are safe in Drive.'), t, 'pandaria', {go:'backup'}), 'move');
    }
    return list;
  }

  async function rescheduleAll(){
    if (!LN) return;
    const n = NS();
    let pend = [];
    try{ pend = (await LN.getPending()).notifications || []; }catch(e){}
    const del = pend.filter(x => x.id !== ID.rest && x.id !== ID.timer && x.id !== 9999).map(x => ({id: x.id}));
    try{ if (del.length) await LN.cancel({notifications: del}); }catch(e){}
    if (!notifOk || !n.on) return;
    let list = buildList();
    // iOS solo guarda 64 avisos pendientes: se quedan los más próximos (deja sitio para el fin del descanso)
    if (IOS && list.length > 60) list = list.sort((a, b) => +a.schedule.at - +b.schedule.at).slice(0, 60);
    try{ if (list.length) await LN.schedule({notifications: list}); }catch(e){}
  }

  // Fin del descanso / serie por tiempo con la app en segundo plano (nunca en silencio)
  // 1.15 (Eddy): con el iPhone en el bolsillo (app en segundo plano), si saltabas o cambiabas el descanso desde el reloj o
  // desde la notificación, el aviso «Descanso terminado» ya programado no se cancelaba: sonaba y vibraba en el reloj a la
  // hora vieja, sin nada en pantalla. Ahora, en segundo plano, cada cambio del descanso vuelve a programar ese aviso.
  let enPausa = false;
  function reprogDescanso(){
    if (!enPausa || !LN || PN) return;
    safe(async () => { try{ await LN.cancel({notifications: [{id: ID.rest}, {id: ID.timer}]}); }catch(e){} if (enPausa) onPauseNotif(); });
  }
  window.pfReprogDescanso = reprogDescanso;
  for (const k of ['wkRestAdj', 'wkCheck']) { const f = A[k]; if (typeof f === 'function') A[k] = function(){ const r = f.apply(this, arguments); reprogDescanso(); return r; }; }
  function onPauseNotif(){
    enPausa = true;
    if (PN) return; // el servicio nativo ya avisa del descanso
    const n = NS();
    if (!LN || !notifOk || !n.on || !n.rest || !S.active) return;
    const a = S.active, list = [], now = Date.now();
    if (a.rest && a.rest.end > now + 1500){
      const np = wkSiguiente(); let body = tx('A por la siguiente serie', 'On to the next set');
      if (np){ const ex = getEx(np.it.exId), wn = np.it.sets.slice(0, np.i + 1).filter(x => x.t !== 'c').length;
        body = np.it.sets[np.i].t === 'c' ? tx(`Calentamiento de ${ex.n}`, `${trN(ex.n)} warm-up`,{pt:`Aquecimento de ${trS(ex.n)}`}) : tx(`¡A por la serie ${wn} de ${ex.n}!`, `On to set ${wn} of ${trN(ex.n)}!`,{pt:`Bora para a série ${wn} de ${trS(ex.n)}!`}); }
      list.push(mk(ID.rest, tx('Descanso terminado', 'Rest over', {pt: 'Descanso terminado'}), body, new Date(a.rest.end), 'entreno', {go:'workout'}));
    }
    if (a.timer && a.timer.end > now + 1500){
      const it = wkItem(a.timer.uid);
      list.push(mk(ID.timer, tx('Tiempo cumplido','Time is up',{pt:'Tempo cumprido'}), it ? tx(`${getEx(it.exId).n}: serie completada`, `${trN(getEx(it.exId).n)}: set complete`,{pt:`${trS(getEx(it.exId).n)}: série concluída`}) : tx('Serie completada', 'Set complete'), new Date(a.timer.end), 'entreno', {go:'workout'}));
    }
    if (list.length) safe(() => LN.schedule({notifications: list}));
  }
  function onResumeNotif(){
    enPausa = false;
    if (!LN) return;
    safe(() => LN.cancel({notifications: [{id: ID.rest}, {id: ID.timer}]}));
    refreshPerm().then(rescheduleAll);
  }

  function onNotifAction(ev){
    const x = (ev && ev.notification && ev.notification.extra) || {}, act = ev && ev.actionId;
    setTimeout(() => { try{
      if (act === 'w250' || act === 'w500'){ A.water(act === 'w250' ? 250 : 500); toast('Agua añadida'); return; }
      if (act === 'faststart'){ const f = nut().fast; A.tab('ayuno'); // 13 dic: igual que el enlace del widget (sin cuestionario hecho o con el ayuno desaconsejado, no empieza)
        if (!f.screened) A.fastScreen(); else if (f.blocked) toast('El ayuno no es recomendable para ti sin supervisión'); else if (!f.active) A.fastStart(); return; }
      if (act === 'fastend'){ A.tab('ayuno'); if (nut().fast.active) setTimeout(() => A.fastEnd(), 350); return; } // 1.5: abre la app y pregunta
      if (act === 'start' && x.rid && findR(x.rid)){ A.startWorkout(x.rid); return; }
      switch (x.go){
        case 'workout': if (S.active && !LAYERS.some(l => l.t === 'workout')) openLayer('workout'); break;
        case 'train': A.tab('rutinas'); break;
        case 'water': A.irAgua(); break;
        case 'fast': A.tab('ayuno'); break;
        case 'report': HSEG = 'informes'; A.tab('historial'); break;
        case 'routine': if (x.rid && findR(x.rid)) A.openRoutine(x.rid); break;
        case 'backup': A.tab('ajustes'); A.exportData(); break;
        case 'mp': A.tab('mipandaria'); break;
      }
    }catch(e){} }, 400);
  }

  // Agua: recuerda cuándo bebiste por última vez (agua inteligente)
  const _water = A.water;
  A.water = (v, nom) => { if (+v > 0){ nut().waterLast = Date.now(); } _water(v, nom); };

  /* ----- Pantallas: Notificaciones y Próximos avisos ----- */
  const DS = ['D','L','M','X','J','V','S'], DL = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  // 1.13 · iniciales de los días en el idioma de la app (antes L M X J V S D también en inglés y portugués)
  const DSL = () => { try{ return IDIOMAS[LANG()].ds || DS; }catch(e){ return DS; } };
  const nTg = (k, label, desc, lock) => {
    const n = NS(), on = !!n[k];
    return `<button class="srow" data-a="${lock ? 'pfPay' : 'nfTog'}" data-v="${k}"><span class="grow"><div class="b">${label}${lock ? ' 🔒' : ''}</div>${desc ? `<div class="xs mut">${desc}</div>` : ''}</span><span class="toggle ${on && !lock ? 'on' : ''}"></span></button>`;
  };
  const nTime = (k, label) => `<div class="row" style="padding:10px 4px;gap:10px"><span class="grow sm">${label}</span><input type="time" class="inp" style="width:148px;height:42px" value="${NS()[k]}" data-ch="nfTime" data-k="${k}"></div>`;
  const nChips = (k, opts, fmt) => `<div class="chips" style="padding:6px 4px 10px">${opts.map(o => `<button class="chip ${String(NS()[k]) === String(o) ? 'on' : ''}" data-a="nfSet" data-v="${k}|${o}">${fmt ? fmt(o) : o}</button>`).join('')}</div>`;
  const nDays = (k, multi) => `<div class="chips" style="padding:6px 0 10px;gap:6px">${[1,2,3,4,5,6,0].map(d => { const v = NS()[k], on = multi ? v.includes(d) : +v === d;
    return `<button class="chip ${on ? 'on' : ''}" style="width:36px;justify-content:center;padding:0" data-a="${multi ? 'nfDay' : 'nfSet'}" data-v="${k}|${d}">${DSL()[d]}</button>`; }).join('')}</div>`;
  const card = (ic, title, kind, inner) => `<div class="sec row" style="gap:8px;align-items:center">${I(ic,16)}<span class="grow">${title}</span>${kind ? `<button class="link xs" data-a="nfTest" data-v="${kind}">${tx('PROBAR','TEST',{pt:'TESTAR'})}</button>` : ''}</div><div class="card" style="padding:4px 12px">${inner}</div>`;

  SCREENS.nfMenu = () => {
    const n = NS(), prem = premium(), rem = S.settings.reminders;
    let b = '';
    if (!notifOk) b += `<div class="banner"><span class="ic">${I('bell',20)}</span><div class="grow sm">${tx(`Las notificaciones están desactivadas en ${IOS ? 'el iPhone' : 'Android'}.`,`Notifications are turned off on ${IOS ? 'the iPhone' : 'Android'}.`,{pt:`As notificações estão desativadas no ${IOS ? 'iPhone' : 'Android'}.`})}<br><button class="link sm" style="margin-top:8px" data-a="nfEnable">${tx('Activarlas','Turn them on',{pt:'Ativar'})}</button></div></div>`;
    else if (!exactOk && !IOS) b += `<div class="banner blue"><span class="ic">${I('timer',20)}</span><div class="grow sm">${tx('Permite <b>Alarmas y recordatorios</b> para que los avisos lleguen a su hora exacta.','Allow <b>Alarms & reminders</b> so alerts arrive right on time.',{pt:'Permita <b>Alarmes e lembretes</b> para os avisos chegarem na hora exata.'})}<br><button class="link sm" style="margin-top:8px" data-a="nfExact">${tx('Permitir','Allow')}</button></div></div>`;
    b += `<div class="card" style="padding:0 12px">${nTg('on',tx('Notificaciones','Notifications',{pt:'Notificações'}),tx('Interruptor general de todos los avisos','Master switch for all alerts',{pt:'Chave geral de todos os avisos'}))}</div>`;
    if (n.on){
      b += `<div class="row" style="gap:8px;margin-bottom:6px"><button class="btn grow sm" data-a="nfNext">${I('list',16)} ${tx('Próximos avisos','Upcoming alerts',{pt:'Próximos avisos'})}</button><button class="btn grow sm" data-a="nfBattery"${IOS ? ' hidden' : ''}>${I('info',16)} ${tx('Que lleguen siempre','Make sure they arrive',{pt:'Para chegarem sempre'})}</button></div>`;
      b += card('moon',tx('Horas de silencio','Quiet hours',{pt:'Horário de silêncio'}), null, nTg('quiet',tx('Silenciar por la noche','Silence at night',{pt:'Silenciar à noite'}),tx('Agua y fases del ayuno no suenan; el resto se mueve al final. El fin del descanso siempre avisa.','Water and fasting phases stay silent; the rest moves to the end. The end of a rest always alerts you.',{pt:'Água e fases do jejum não tocam; o resto vai para o final. O fim do descanso sempre avisa.'})) + (n.quiet ? nTime('quietFrom',tx('Desde','From',{pt:'Das'})) + nTime('quietTo',tx('Hasta','To',{pt:'Até'})) : ''));
      b += card('dumbbell',tx('Entreno','Workout',{pt:'Treino'}),'train', nTg('train',tx('Recordatorio de entreno','Workout reminder',{pt:'Lembrete de treino'}), rem.days.length ? `${rem.days.length === 7 ? tx('Todos los días','Every day',{pt:'Todos os dias'}) : rem.days.map(d => DSL()[d]).join(' ')}${tx(' a las ',' at ',{pt:' às '})}${rem.time}` : tx('Elige los días abajo','Pick the days below',{pt:'Escolha os dias abaixo'})) +
        (n.train ? `<button class="srow" data-a="nfRemAuto"><span class="grow"><div class="b">${tx('A tu hora habitual','At your usual time')}${prem ? '' : ' 🔒'}</div><div class="xs mut">${(h => rem.auto && prem ? (h ? tx(`Sueles empezar a las ${h.hora}: aviso a las ${h.aviso}${S.plan ? ', los días de tu plan' : ''}`, `You usually start at ${h.hora}: reminder at ${h.aviso}${S.plan ? ', on your plan days' : ''}`,{pt:`Você costuma começar às ${h.hora}: aviso às ${h.aviso}${S.plan ? ', nos dias do seu plano' : ''}`}) : tx('Con 5 entrenos aprende tu hora habitual','After 5 workouts it learns your usual time')) : tx('PandarIA aprende a qué hora sueles entrenar','PandarIA learns when you usually train'))(typeof horaHabitual === 'function' ? horaHabitual() : null)}</div></span><span class="toggle ${rem.auto && prem ? 'on' : ''}"></span></button>` : '') +
        (n.train ? `<div class="xs mut" style="padding:8px 4px 0">${tx('Días de entreno','Workout days',{pt:'Dias de treino'})}</div><div class="chips" style="padding:6px 0 10px;gap:6px">${[1,2,3,4,5,6,0].map(d => `<button class="chip ${rem.days.includes(d) ? 'on' : ''}" style="width:36px;justify-content:center;padding:0" data-a="nfRemDay" data-v="${d}">${DSL()[d]}</button>`).join('')}</div>${rem.days.length ? '' : `<div class="xs" style="padding:0 4px 10px;color:var(--act)">${tx('Elige al menos un día para que te avise.', 'Pick at least one day to get this reminder.', {pt:'Escolha pelo menos um dia para receber o aviso.'})}</div>`}
          <div class="row" style="padding:4px 4px 10px;gap:10px"><span class="grow sm">${tx('Hora','Time',{pt:'Horário'})}</span><input type="time" class="inp" style="width:148px;height:42px" value="${rem.time}" data-ch="nfRemTime"></div>
          <div class="xs mut" style="padding:0 4px">${tx('Avisar','Alert',{pt:'Avisar'})}</div>${nChips('trainLead',[0,15,30], v => +v ? tx(`${v} min antes`,`${v} min before`,{pt:`${v} min antes`}) : tx('En punto','On time',{pt:'Na hora'}))}` : '') +
        nTg('rest',tx('Fin del descanso','End of rest',{pt:'Fim do descanso'}),tx('Si sales de la app durante un descanso o una serie por tiempo','If you leave the app during a rest or a timed set',{pt:'Se você sair do app durante um descanso ou uma série por tempo'})) +
        nTg('streak',tx('Semana sin entrenar','Week without training',{pt:'Semana sem treinar'}),tx('Si te falta entrenar al acabar la semana','If you still need to train as the week ends',{pt:'Se faltar treinar no fim da semana'})) + (n.streak ? `<div class="xs mut" style="padding:8px 4px 0">${tx('Día del aviso','Alert day',{pt:'Dia do aviso'})}</div>${nDays('streakDay')}${nTime('streakTime',tx('Hora','Time',{pt:'Horário'}))}` : ''));
      b += card('drop',tx('Agua','Water',{pt:'Água'}),'water', nTg('water',tx('Recordatorios de agua','Water reminders',{pt:'Lembretes de água'}),tx('Repartidos en tu horario','Spread across your schedule',{pt:'Distribuídos no seu horário'})) + (n.water ? `<div class="xs mut" style="padding:8px 4px 0">${tx('Frecuencia','Frequency',{pt:'Frequência'})}</div>${nChips('waterEvery',[30,45,60,90,120,180], v => tx('Cada ','Every ',{pt:'A cada '}) + fmtEvery(+v))}
          ${nTime('waterFrom',tx('Desde','From',{pt:'Das'}))}${nTime('waterTo',tx('Hasta','To',{pt:'Até'}))}<div class="xs mut" style="padding:8px 4px 0">${tx('Días','Days',{pt:'Dias'})}</div>${nDays('waterDays', true)}
          ${nTg('waterSmart',tx('Agua inteligente','Smart water',{pt:'Água inteligente'}),tx('No avisa si bebiste en la última hora y te dice si vas atrasado','No alert if you drank in the last hour, and it tells you if you are behind',{pt:'Não avisa se você bebeu na última hora e diz se está atrasado'}))}${nTg('waterAfterGoal',tx('Seguir tras la meta','Keep going after the goal',{pt:'Continuar depois da meta'}),tx('Avisos más espaciados por si quieres beber de más','More spaced-out alerts in case you want to drink extra',{pt:'Avisos mais espaçados caso queira beber a mais'}))}` : ''));
      const fp = n.fastPhases;
      b += card('leaf',tx('Ayuno','Fasting',{pt:'Jejum'}),'fast', nTg('fastGoal',tx('Meta cumplida','Goal reached',{pt:'Meta cumprida'}),tx('Al llegar a las horas de tu plan','When you reach your plan’s hours',{pt:'Ao chegar às horas do seu plano'})) + nTg('fastHalf',tx('Mitad del ayuno','Halfway through the fast',{pt:'Metade do jejum'})) +
        `<div class="xs mut" style="padding:10px 4px 0">${tx('Fases (siguen después de tu meta)','Phases (they continue after your goal)',{pt:'Fases (continuam depois da sua meta)'})}</div><div class="chips" style="padding:6px 4px 10px">${FAST_PHASES.filter(p => p.h).map(p => `<button class="chip ${fp[p.h] ? 'on' : ''}" data-a="nfPhase" data-v="${p.h}">${p.h} h · ${trS(p.n)}</button>`).join('')}</div>` +
        nTg('fastWin',tx('Ventana de comida','Eating window',{pt:'Janela de alimentação'}),tx('Antes de que cierre y cuando toca volver a ayunar','Before it closes and when it’s time to fast again',{pt:'Antes de fechar e quando for hora de voltar a jejuar'})) + (n.fastWin ? `<div class="xs mut" style="padding:8px 4px 0">${tx('Avisar antes del cierre','Alert before it closes',{pt:'Avisar antes de fechar'})}</div>${nChips('fastWinLead',[30,60], v => tx(`${fmtEvery(+v)} antes`,`${fmtEvery(+v)} before`,{pt:`${fmtEvery(+v)} antes`}))}` : '') +
        nTg('fastDaily',tx('Recordatorio diario para empezar','Daily reminder to start',{pt:'Lembrete diário para começar'}),tx('A una hora fija, si no estás ayunando','At a set time, if you are not fasting',{pt:'Em um horário fixo, se você não estiver jejuando'})) + (n.fastDaily ? nTime('fastDailyTime',tx('Hora','Time',{pt:'Horário'})) : ''));
      b += card('spark',tx('PandarIA e informes','PandarIA and reports',{pt:'PandarIA e relatórios'}), null, nTg('report',tx('Informe semanal','Weekly report',{pt:'Relatório semanal'}),tx('Resumen de tu semana','Summary of your week',{pt:'Resumo da sua semana'}), !prem) + (n.report && prem ? `<div class="xs mut" style="padding:8px 4px 0">${tx('Día','Day',{pt:'Dia'})}</div>${nDays('reportDay')}${nTime('reportTime',tx('Hora','Time',{pt:'Horário'}))}` : '') +
        nTg('pandaria',tx('Sugerencias de PandarIA','PandarIA suggestions',{pt:'Sugestões do PandarIA'}),tx('Cuando hay mejoras para tus rutinas','When there are improvements for your routines',{pt:'Quando há melhorias para suas rotinas'}), !prem) + (n.pandaria && prem ? nTime('pandariaTime',tx('Hora','Time',{pt:'Horário'})) : '') +
        nTg('backup',tx('Recordatorio de copia de seguridad','Backup reminder',{pt:'Lembrete de backup'}),tx('El día 1 de cada mes','On the 1st of every month',{pt:'No dia 1 de cada mês'})));
    }
    return lhdr(tx('Notificaciones','Notifications',{pt:'Notificações'})) + `<div class="lbody">${b}</div>`;
  };
  SCREENS.nfNext = p => {
    const L = (p.list || []).slice().sort((a, b) => a.at - b.at);
    const rows = L.map(x => { const d = new Date(x.at);
      return `<div class="kv" style="align-items:flex-start;gap:12px"><span class="mut" style="white-space:nowrap">${d.toDateString() === new Date().toDateString() ? tx('Hoy','Today',{pt:'Hoje'}) : (LANG() === 'es' ? DL[d.getDay()].slice(0,3) : d.toLocaleDateString(LOC(), {weekday:'short'}).replace('.', '')) + ' ' + d.getDate() + (d.getMonth() !== new Date().getMonth() ? ' ' + d.toLocaleDateString(LOC(), {month:'short'}).replace('.', '') : '')} · ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}</span><span style="text-align:right"><b>${esc(x.title)}</b><br><span class="xs mut">${esc(x.body || '')}</span></span></div>`; }).join('');
    return lhdr(tx('Próximos avisos','Upcoming alerts',{pt:'Próximos avisos'})) + `<div class="lbody"><p class="sm mut" style="margin-top:0">${L.length ? tx(`${plural(L.length,'aviso programado','avisos programados')}. Se reprograman solos cuando cambias algo.`,`${plural(L.length,'scheduled alert','scheduled alerts')}. They reschedule themselves when you change something.`,{pt:`${plural(L.length,'aviso agendado','avisos agendados')}. Eles se reagendam sozinhos quando você muda algo.`}) : tx('No hay avisos programados.','No alerts scheduled.',{pt:'Não há avisos agendados.'})}${exactOk ? '' : ' <b>'+tx('Sin el permiso de alarmas exactas, Android puede retrasarlos.','Without the exact alarms permission, Android may delay them.',{pt:'Sem a permissão de alarmes exatos, o Android pode atrasá-los.'})+'</b>'}</p>${L.length ? `<div class="card" style="padding:4px 14px">${rows}</div>` : ''}</div>`;
  };
  const reN = () => { save(); scheduleNotifs(); refreshTop(); };
  A.nfMenu = () => { refreshPerm().then(() => openLayer('nfMenu')); };
  A.nfTog = k => { const n = NS(); n[k] = !n[k]; if (k === 'on' && n.on && !notifOk) enableNotifs(); reN(); };
  A.nfSet = v => { const [k, val] = v.split('|'); NS()[k] = isNaN(+val) ? val : +val; reN(); };
  A.nfDay = v => { const [k, d] = v.split('|'); const a = NS()[k], i = a.indexOf(+d); if (i >= 0){ if (a.length > 1) a.splice(i, 1); } else a.push(+d); reN(); };
  A.nfPhase = h => { const fp = NS().fastPhases; fp[h] = !fp[h]; reN(); };
  A.nfRemAuto = () => { if (!premium()) return typeof pfPay === 'function' ? pfPay('notif') : null; const r = S.settings.reminders; r.auto = !r.auto; reN(); };
  A.nfRemDay = d => { const a = S.settings.reminders.days, i = a.indexOf(+d); if (i >= 0) a.splice(i, 1); else a.push(+d); reN(); };
  CH.nfRemTime = el => { if (el.value){ S.settings.reminders.time = el.value; reN(); } };
  CH.nfTime = el => { if (el.value){ NS()[el.dataset.k] = el.value; reN(); } };
  A.nfEnable = () => enableNotifs();
  A.nfExact = () => askExact();
  A.nfNext = async () => {
    await rescheduleAll();
    let pend = []; try{ pend = (await LN.getPending()).notifications || []; }catch(e){}
    openLayer('nfNext', {list: pend.map(x => ({at: new Date(x.schedule && x.schedule.at || 0).getTime(), title: x.title, body: x.body}))});
  };
  const TESTS_ES = {
    train: ['Hoy toca entrenar', 'Así se verá tu recordatorio de entreno.', 'recordatorios', 'EMPEZAR'],
    water: ['Hora de hidratarte', 'Así se verá el aviso de agua. Prueba el botón +250 ml.', 'agua', 'AGUA'],
    fast:  ['12 h · Estado de ayuno', 'Así se verán las fases de tu ayuno.', 'ayuno', null],
    all:   ['PandarIA Fit', 'Las notificaciones funcionan. Bloquea el teléfono y espera…', 'entreno', null]
  };
  const TESTS_PT = {
    train: ['Hoje é dia de treino', 'É assim que vai aparecer seu lembrete de treino.', 'recordatorios', 'EMPEZAR'],
    water: ['Hora de se hidratar', 'É assim que vai aparecer o aviso de água. Teste o botão +250 ml.', 'agua', 'AGUA'],
    fast:  ['12 h · Estado de jejum', 'É assim que vão aparecer as fases do seu jejum.', 'ayuno', null],
    all:   ['PandarIA Fit', 'As notificações estão funcionando. Bloqueie o celular e espere…', 'entreno', null]
  };
  const TESTS_EN = {
    train: ['Time to train', 'This is how your workout reminder will look.', 'recordatorios', 'EMPEZAR'],
    water: ['Time to hydrate', 'This is how the water reminder will look. Try the +250 ml button.', 'agua', 'AGUA'],
    fast:  ['12 h · Fasted state', 'This is how your fasting phases will look.', 'ayuno', null],
    all:   ['PandarIA Fit', 'Notifications are working. Lock your phone and wait…', 'entreno', null]
  };
  // 1.9.7: aviso inmediato (p. ej., «Ya puedes entrar en Mi PandarIA»); solo si el usuario ya dio permiso de avisos
  window.pfAvisoAhora = (title, body, go) => { if (!notifOk) return false; safe(() => LN.schedule({notifications: [mk(9100, title, body, new Date(Date.now() + 3000), 'recordatorios', {go: go || 'mp'})]})); return true; };
  A.nfTest = async kind => {
    if (!notifOk){ enableNotifs(); return; }
    const TESTS = ({en:TESTS_EN, pt:TESTS_PT})[LANG()] || TESTS_ES, t = TESTS[kind] || TESTS.all;
    try{ await LN.schedule({notifications: [mk(9999, t[0], t[1], new Date(Date.now() + 5000), t[2], {go: kind === 'water' ? 'water' : kind === 'fast' ? 'fast' : 'train'}, t[3])]}); toast('Llegará en 5 segundos. Puedes bloquear el teléfono.'); }catch(e){ toast('No se pudo programar'); }
  };
  A.nfBattery = () => openModal(`<div class="sheet"><div class="grab"></div><h3>${tx('Que los avisos lleguen siempre','Make sure alerts always arrive',{pt:'Para os avisos chegarem sempre'})}</h3>
    <p class="sm mut" style="margin:-6px 4px 14px;line-height:1.45">${!/SM-|samsung/i.test(navigator.userAgent)?tx('Algunos teléfonos duermen las apps para ahorrar batería y retrasan los avisos. Haz esto una sola vez:','Some phones put apps to sleep to save battery and delay alerts. Do this just once:',{pt:'Alguns celulares colocam os apps para dormir para economizar bateria e atrasam os avisos. Faça isto uma vez só:'}):tx('Samsung duerme las apps para ahorrar batería y puede retrasar los avisos. Haz esto una sola vez:','Samsung puts apps to sleep to save battery and may delay alerts. Do this just once:',{pt:'A Samsung coloca os apps para dormir para economizar bateria e pode atrasar os avisos. Faça isto uma vez só:'})}</p>
    <div class="card">${(LANG() === 'pt' ? [
      '<b>Ajustes › Aplicativos › PandarIA Fit › Bateria</b> e escolha <b>Sem restrições</b>.',
      '<b>Ajustes › Bateria › Limites de uso em segundo plano › Apps que nunca entram em suspensão</b> e adicione o PandarIA Fit.',
      'Em <b>Ajustes › Aplicativos › PandarIA Fit › Notificações</b>, confira se todas as categorias estão ativadas e com som.',
      'Na mesma tela do app, em <b>Alarmes e lembretes</b>, deixe a permissão ativada.'
    ] : EN_LANG() ? [
      '<b>Settings › Apps › PandarIA Fit › Battery</b> and choose <b>Unrestricted</b>.',
      '<b>Settings › Battery › Background usage limits › Never sleeping apps</b> and add PandarIA Fit.',
      'In <b>Settings › Apps › PandarIA Fit › Notifications</b>, check that every category is on and has sound.',
      'On the same app screen, under <b>Alarms & reminders</b>, keep the permission on.'
    ] : [
      '<b>Ajustes › Aplicaciones › PandarIA Fit › Batería</b> y elige <b>Sin restricciones</b>.',
      '<b>Ajustes › Batería › Límites de uso en segundo plano › Aplicaciones que nunca se suspenden</b> y añade PandarIA Fit.',
      'En <b>Ajustes › Aplicaciones › PandarIA Fit › Notificaciones</b>, comprueba que todas las categorías estén activadas y con sonido.',
      'En la misma pantalla de la app, en <b>Alarmas y recordatorios</b>, deja el permiso activado.'
    ]).filter((t, i) => i !== 1 || /SM-|samsung/i.test(navigator.userAgent)).map((t, i) => `<div class="row" style="align-items:flex-start;padding:6px 0"><span class="tag ac" style="min-width:24px;justify-content:center">${i+1}</span><span class="sm" style="line-height:1.45">${t}</span></div>`).join('')}</div>
    <p class="xs mut" style="line-height:1.4">${tx('Los nombres pueden variar un poco según tu teléfono.','Names may vary slightly depending on your phone.',{pt:'Os nomes podem variar um pouco conforme seu celular.'})}</p>
    <button class="btn pri big" data-a="closeModal">Entendido</button></div>`);

  // Entrada en Ajustes
  const _va = viewAjustes;
  viewAjustes = function(){
    const n = NS();
    const row = `<div class="sec">Notificaciones</div><div class="card" style="padding:0 12px"><button class="srow" data-a="nfMenu"><span class="si">${I('bell',20)}</span><span class="grow"><div class="b">Notificaciones</div><div class="xs mut">${!notifOk ? 'Desactivadas en Android' : n.on ? 'Entreno, agua, ayuno y más' : 'Todas apagadas'}</div></span>${I('right',18)}</button></div>`;
    return _va.apply(this, arguments).replace('<div class="sec">Recordatorios</div>', row + '<div class="sec">Recordatorios</div>');
  };

  /* ---------- 10. Entreno con la pantalla apagada (Fase 3) ---------- */
  const PN = IOS ? null : P('PandaNative');
  // 2.0 · icono de la app por categoría e idioma (se aplica al salir de la app)
  if (PN) window.PF_icono = n => PN.icono({ nombre: n });
  // 1.14 · iPhone: widgets, Controles y actividades en vivo (plugin propio PandaWidgets, scripts/widgets-iphone.rb).
  // En iPhone el tiempo, los pitidos y la voz los sigue llevando la app: la actividad en vivo solo muestra el entreno.
  const PW = IOS ? P('PandaWidgets') : null;
  const PWG = PN || PW;
  let svcOn = false, svcSig = '', intSkips = 0;
  const intRunning = () => typeof INT !== 'undefined' && !!INT;
  // Mientras el servicio nativo lleva el tiempo, los pitidos, la voz y la vibración los pone él (sin duplicados)
  const nativeTiming = () => svcOn && (!!S.active || intRunning());
  // 17 dic · auditoría bloque 3: el cardio («Cardio ahora») va por el modo intervalos con fmt 'cardio', que no está en INT_FMT;
  // la notificación de Android y la actividad en vivo del iPhone fallaban al leer su nombre
  const intFmtN = c => c && c.fmt === 'cardio' ? tx('Cardio', 'Cardio') + (typeof cardioActN === 'function' && c.act ? ' · ' + cardioActN(c.act) : '') : trS(((INT_FMT[c && c.fmt] || {}).n) || 'HIIT');
  function intPhaseInfo(p, c){
    const ex = p.ex ? getEx(p.ex).n : '';
    const en = LANG() !== 'es', exN = en ? trN(ex) : ex, lb = p.label ? (en ? trN(p.label) : p.label) : tx('Descanso', 'Rest');
    const label = p.type === 'work' ? (p.amrap ? 'AMRAP' : p.emom ? 'EMOM' : tx('TRABAJO', 'WORK')) + (ex ? ' · ' + exN : '') : p.type === 'rest' ? lb : tx('Prepárate', 'Get ready');
    const sub = p.round ? (p.emom ? tx(`Minuto ${p.round} de ${p.rounds}`, `Minute ${p.round} of ${p.rounds}`,{pt:`Minuto ${p.round} de ${p.rounds}`}) : tx(`Ronda ${p.round} de ${p.rounds}`, `Round ${p.round} of ${p.rounds}`,{pt:`Rodada ${p.round} de ${p.rounds}`})) + (p.sets > 1 ? tx(` · Tanda ${p.set} de ${p.sets}`, ` · Block ${p.set} of ${p.sets}`,{pt:` · Bloco ${p.set} de ${p.sets}`}) : '') : intFmtN(c);
    const say = p.type === 'work' ? (p.amrap ? tx('¡Adelante! Máximo de rondas', 'Go! As many rounds as you can') : (p.emom ? tx(`Minuto ${p.round}. `, `Minute ${p.round}. `,{pt:`Minuto ${p.round}. `}) : tx('Trabajo. ', 'Work. ')) + exN) : p.type === 'rest' ? lb : tx('Prepárate', 'Get ready');
    return {label, sub, dur: p.dur, say};
  }
  function svcState(){
    const base = {sound: S.settings.sound !== false, vibrate: S.settings.vibrate !== false, voice: !!S.settings.voice,
      // 1.13 · textos fijos de la notificación del entreno y idioma de la voz (antes el servicio los tenía en español)
      lang: LANG(), L: {ongoing: tx('Entreno en curso', 'Workout in progress', {pt: 'Treino em andamento'}), paused: tx('En pausa', 'Paused', {pt: 'Em pausa'}),
        resume: tx('Seguir', 'Resume', {pt: 'Continuar'}), pause: tx('Pausa', 'Pause', {pt: 'Pausar'}), skip: tx('Saltar', 'Skip', {pt: 'Pular'}),
        intervals: tx('Intervalos', 'Intervals', {pt: 'Intervalos'}), rest: tx('Descanso', 'Rest', {pt: 'Descanso'}), next: tx('Siguiente', 'Next', {pt: 'Próximo'}),
        back: tx('Toca para volver al entreno', 'Tap to go back to your workout', {pt: 'Toque para voltar ao treino'}), done: tx('✓ Hecha', '✓ Done', {pt: '✓ Feita'}),
        restOver: tx('Descanso terminado', 'Rest over', {pt: 'Descanso terminado'}),
        ivDone: tx('Intervalos completados', 'Intervals complete', {pt: 'Intervalos concluídos'}),
        ivDoneText: tx('Abre la app para guardarlos en tu historial', 'Open the app to save them to your history', {pt: 'Abra o app para salvá-los no seu histórico'}),
        ivSay: tx('¡Terminaste! Gran trabajo', 'You’re done! Great work', {pt: 'Terminou! Ótimo trabalho'})}};
    if (intRunning()){
      const c = INT.cfg;
      return Object.assign(base, {mode:'intervals', title: intFmtN(c), intervals: {id: INT.start, phases: INT.ph.map(p => intPhaseInfo(p, c)), idx: INT.i, startAt: INT.t0, paused: !!INT.paused, left: intLeft()}});
    }
    if (!S.active) return {mode:'none'};
    const a = S.active;
    Object.assign(base, {mode:'workout', title: trS(a.name), startedAt: a.start});
    // 1.3: la notificación muestra la serie siguiente y un botón para marcarla hecha (solo series con peso o repeticiones)
    if (!a.rest && !a.timer){ const np = wkSiguiente(); if (np){ const ex = getEx(np.it.exId), s1 = np.it.sets[np.i];
      if (ex.mode !== 't'){ base.next = {label: tx('Siguiente','Next',{pt:'Próximo'}), btn: tx('✓ Hecha','✓ Done',{pt:'✓ Feita'}), text: serieTxt(np.it, np.i)};
        // 1.14 · iPhone: lo que pasará al tocar «✓ Hecha» en la actividad en vivo, para que cambie al momento aunque la app esté dormida
        if (PW){ const tr = pendienteTras(np), idx = a.items.indexOf(np.it), sup = np.it.superset && a.items[idx + 1] && a.items[idx + 1].superset === np.it.superset;
          base.vivo = {seg: sup ? 0 : restFor(np.it, np.i), titulo: tr ? tx('Descanso · ', 'Rest · ', {pt: 'Descanso · '}) + cap(serieNom(tr.it, tr.i)) : tx('Descanso', 'Rest', {pt: 'Descanso'}), sig: tr ? serieTxt(tr.it, tr.i) : '', boton: !!tr && getEx(tr.it.exId).mode !== 't'}; } } } }
    if (a.timer){
      const it = wkItem(a.timer.uid), n = it ? trN(getEx(it.exId).n) : tx('Serie', 'Set');
      base.rest = {kind:'set', end: a.timer.end, total: a.timer.total, title: tx(`Serie por tiempo · ${n}`, `Timed set · ${n}`,{pt:`Série por tempo · ${trS(n)}`}), text: trS(a.name), doneTitle: tx('Tiempo cumplido','Time is up',{pt:'Tempo cumprido'}), doneText: n, say: tx('Tiempo', 'Time')};
    } else if (a.rest){
      const en = LANG() !== 'es'; const np = wkSiguiente(); let next = tx('la siguiente serie', 'the next set'), say = tx('Descanso terminado', 'Rest over');
      if (np){ const ex = getEx(np.it.exId), wn = np.it.sets.slice(0, np.i + 1).filter(x => x.t !== 'c').length, xn = en ? trN(ex.n) : ex.n;
        next = np.it.sets[np.i].t === 'c' ? tx(`calentamiento de ${xn}`, `${xn} warm-up`,{pt:`aquecimento de ${trS(xn)}`}) : tx(`serie ${wn} de ${xn}`, `set ${wn} of ${xn}`,{pt:`série ${wn} de ${trS(xn)}`}); say = tx(`Descanso terminado. Siguiente: ${xn}`, `Rest over. Next: ${xn}`,{pt:`Descanso terminado. Próximo: ${trS(xn)}`}); }
      if (PW && np) base.vivo = {sig: serieTxt(np.it, np.i), label: tx('Siguiente','Next',{pt:'Próximo'}), boton: getEx(np.it.exId).mode !== 't'};
      base.rest = {kind:'rest', end: a.rest.end, total: a.rest.total, title: tx(`Descanso · ${cap(next)}`, `Rest · ${cap(next)}`,{pt:`Descanso · ${trS(cap(next))}`}), text: trS(a.name), doneTitle: tx('Descanso terminado', 'Rest over', {pt: 'Descanso terminado'}), doneText: tx(`¡A por la ${next}!`, `On to ${next}!`,{pt:`Bora: ${trS(next)}!`}), say};
    }
    return base;
  }
  // 1.14 · texto de una serie («Press banca · 60 kg × 8») y su nombre («serie 2 de Press banca»), y la serie pendiente que va después de otra
  function serieTxt(it, i){ const ex = getEx(it.exId), s1 = it.sets[i] || {}, kg = s1.kg ?? s1.sk, reps = s1.reps ?? s1.sr;
    if (ex.mode === 't'){ const sec = s1.time ?? s1.st ?? s1.tt; return `${trN(ex.n)}${sec ? ' · ' + fmtTime(sec) : ''}`; }
    return `${trN(ex.n)} · ${kg ? fmtNum(toUnit(kg, it.exId)) + ' ' + exUnit(it.exId) + ' × ' : ''}${reps || '?'}`; }
  function serieNom(it, i){ const xn = LANG() !== 'es' ? trN(getEx(it.exId).n) : getEx(it.exId).n, wn = it.sets.slice(0, i + 1).filter(x => x.t !== 'c').length;
    return it.sets[i].t === 'c' ? tx(`calentamiento de ${xn}`, `${xn} warm-up`, {pt: `aquecimento de ${trS(xn)}`}) : tx(`serie ${wn} de ${xn}`, `set ${wn} of ${xn}`, {pt: `série ${wn} de ${trS(xn)}`}); }
  // 14 dic (Eddy): en el mismo orden que «Siguiente» de la app (superseries alternadas); si no queda nada abajo, lo que se saltó
  function pendienteTras(np){ const L = wkOrden(), k = L.findIndex(x => x.it === np.it && x.i === np.i);
    for (let j = k + 1; j < L.length; j++) if (!L[j].it.sets[L[j].i].done) return L[j];
    return L.find((x, j) => j !== k && !x.it.sets[x.i].done) || null; }
  let laSig = '';
  function liveSync(force){
    if (!PW) return;
    const st = svcState();
    const sig = st.mode === 'workout' ? `w|${st.startedAt}|${st.title}|${st.rest ? st.rest.end : 0}|${st.next ? st.next.text : ''}|${st.L.ongoing}` : st.mode === 'intervals' ? `i|${st.intervals.id}|${st.intervals.idx}|${st.intervals.paused}` : 'none';
    if (!force && sig === laSig) return;
    // 1.14 · Apple Watch: si la actividad en vivo aparece en el reloj mientras se abre su app, a veces el reloj
    // enseña la actividad y no arranca su entreno (sin pulso ni calorías). La primera vez espera 6 s a que abra la app del reloj.
    const ab = window.__pfRelojAbre || 0, nueva = st.mode === 'workout' && !String(laSig).startsWith('w|' + st.startedAt + '|');
    if (nueva && ab && Date.now() - ab < 6000){ clearTimeout(liveSync._t); liveSync._t = setTimeout(() => liveSync(true), 6000 - (Date.now() - ab) + 50); return; }
    laSig = sig;
    try{ PW.workout(st).catch(() => {}); }catch(e){}
  }
  function svcSync(force){
    if (PW) return liveSync(force);
    if (!PN) return;
    const st = svcState();
    const sig = st.mode === 'intervals' ? `i|${st.intervals.id}|${st.intervals.paused}|${intSkips}|${st.voice}${st.sound}${st.vibrate}`
      : st.mode === 'workout' ? `w|${st.startedAt}|${st.title}|${st.rest ? st.rest.end : 0}|${st.voice}${st.sound}${st.vibrate}` : 'none';
    if (!force && sig === svcSig) return;
    svcSig = sig;
    if (st.mode !== 'none') svcOn = true;
    PN.workout(st).then(() => { svcOn = st.mode !== 'none'; }).catch(() => { svcOn = false; });
  }
  setInterval(() => { if (!document.hidden || PW) svcSync(); }, 600);   // 2.0 (Eddy, 21 dic): en iPhone la actividad en vivo sigue avanzando con la app minimizada (si iOS la deja despierta, p. ej. con música)
  const _beepN = beep; beep = function(){ if (nativeTiming()) return; return _beepN.apply(this, arguments); };
  const _sbN = shortBeep; shortBeep = function(){ if (nativeTiming()) return; return _sbN.apply(this, arguments); };
  const _spN = speak; speak = function(t){ if (nativeTiming()) return; return _spN(t); };
  const _viN = vibrate; vibrate = function(p){ const big = Array.isArray(p) ? p.reduce((a, b) => a + (+b || 0), 0) > 60 : (+p || 200) > 60; if (big && nativeTiming()) return; return _viN(p); };
  const _isk = A.intSkip; A.intSkip = () => { intSkips++; _isk(); };
  // Si el servicio avanzó fases con la app en segundo plano, se registran como hechas
  function intCatchUp(toIdx){
    if (!intRunning()) return;
    while (INT.i < Math.min(toIdx, INT.ph.length)){
      const p = INT.ph[INT.i];
      if (p && p.type === 'work') INT.done.push({ex: p.ex, time: p.dur});
      INT.i++;
    }
  }
  async function svcResync(){
    if (!PN || !intRunning()) return;
    try{
      const r = await PN.getState(), s = JSON.parse(r.state || '{}'), iv = s.intervals;
      if (!iv || iv.id !== INT.start) return;
      if (iv.idx > INT.i) intCatchUp(iv.idx);
      if (INT.i >= INT.ph.length){ intFinish(); return; }
      const dur = INT.ph[INT.i].dur;
      if (iv.paused){ INT.paused = Date.now(); INT.t0 = INT.paused - (dur - (iv.left || 0)) * 1000; }
      else { INT.paused = null; INT.t0 = iv.startAt; }
      INT.lastSec = null; refreshTop();
    }catch(e){}
  }
  function onNativeAction(ev){
    const a = ev && ev.action;
    setTimeout(() => { try{
      if (a === 'skip' && S.active && S.active.rest) A.wkRestAdj('skip');
      else if (a === 'plus30' && S.active && S.active.rest) A.wkRestAdj('30');
      else if (a === 'setdone' && S.active && !S.active.rest){ const np = wkSiguiente(); if (np) A.wkCheck(`${np.it.uid}|${np.i}`); }
      else if ((a === 'ipause' && intRunning() && !INT.paused) || (a === 'iresume' && intRunning() && INT.paused)) A.intPause();
      else if (a === 'iskip' && intRunning()) intNext(true);
      else if (a === 'idone' && intRunning()){ intCatchUp(INT.ph.length); intFinish(); }
      else if (a === 'widgetWater' || a === 'widgetAction') consumeWidget();
    }catch(e){}
    // 1.14 · iPhone: el botón de la actividad en vivo puede llegar con la app en segundo plano, donde el repaso de cada 0,6 s no corre
    if (PW) liveSync(true); }, 60);
  }

  /* ---------- 11. Widgets (Fase 4) ---------- */
  let wT = null;
  function widgetData(){
    const prem = typeof isPremium === 'function' ? isPremium() : true;
    const nx = typeof nextInPlan === 'function' ? nextInPlan() : null, r = nx && nx.r;
    const dow = new Date().getDay(), done = trainedToday().length > 0;
    const anyR = S.routines.find(x => !x.archived);
    // 1.14 · Hoy toca y Racha son widgets gratis (antes, Premium)
    const toca = (dw, hecho) => {
      if (hecho) return {label:tx('HOY','TODAY'), title:tx('Hecho por hoy','Done for today',{pt:'Feito por hoje'}), sub: r ? tx('Próxima: ','Next: ',{pt:'Próxima: '}) + trS(r.name) : tx('Descansa y recupera','Rest and recover'), rid:''};
      if (r && (!S.plan || S.plan.days.includes(dw))) return {label:tx('HOY TOCA','UP TODAY'), title: trS(r.name), sub: `~${routineMinutes(r)} min · ${plural(r.items.filter(i => !i.warm && !i.cool).length,tx('ejercicio','exercise'),tx('ejercicios','exercises'))}`, rid: r.id};
      if (r) return {label:tx('HOY','TODAY'), title:tx('Día de descanso','Rest day'), sub:tx('Próxima: ','Next: ',{pt:'Próxima: '}) + trS(r.name), rid:''};
      if (anyR) return {label:tx('TUS RUTINAS','YOUR ROUTINES'), title: trS(anyR.name), sub:tx('Toca para empezar','Tap to start'), rid: anyR.id};
      return {label:tx('HOY TOCA','UP TODAY'), title:tx('Crea tu primera rutina','Create your first routine'), sub:tx('Toca para abrir la app','Tap to open the app'), rid:''};
    };
    const today = toca(dow, done);
    // El widget sigue vivo aunque la app no se abra: van preparados los 7 días siguientes (sin ellos, al otro día seguía «¡Hecho por hoy!»)
    today.day = dayKey();
    today.luego = [1, 2, 3, 4, 5, 6, 7].map(i => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i); return Object.assign({day: dayKey(d.getTime())}, toca(d.getDay(), false)); });
    if (today.rid === undefined) today.rid = '';
    today.done = done;
    // 1.8: el estado del día también en el widget Mi día
    try { const E = prem && !done && typeof estadoDia === 'function' ? estadoDia() : null; today.estado = E && E.score != null ? `${E.score} · ${E.word}` : ''; } catch (e) { today.estado = ''; }
    const f = S.nutri && S.nutri.fast;
    const planO = f ? (FAST_PLANS[f.plan] || {}) : {}, planN = f ? trN(planO.n || '') : '';
    const canStart = !!(f && f.screened && !f.blocked && f.plan !== '5:2' && !(typeof ayunoVetado === 'function' && ayunoVetado()));
    let desde = 0; try{ if (f && f.horario && f.horario.on && planO.h && typeof fastHorarioIni === 'function'){ const s = fastHorarioIni(); if (Date.now() < s + planO.h * 3600000) desde = s; } }catch(e){}
    const phases = typeof fastFases === 'function' ? fastFases().map(x => ({h: x.h, n: x.n})) : [];
    const fast = f && f.active ? {active: true, start: f.active.start, goalH: f.active.goalH || 0, plan: planN, canStart, planH: planO.h || 0, phases}
      : {active: false, plan: planN, canStart, planH: planO.h || 0, desde, phases};
    // 1.5: el agua del widget es la misma que la de la app (con las bebidas del diario y el día de calor)
    const V = typeof vasos === 'function' ? vasos() : [{n:'', ml:250}, {n:'', ml:500}];
    const L0 = typeof wLog === 'function' ? wLog(dayKey()) : [];
    const water = {ml: typeof waterToday === 'function' ? waterToday() : ((S.nutri && S.nutri.water && S.nutri.water[dayKey()]) || 0), goal: waterGoal(), day: dayKey(),
      v1: V[0] || {n:'', ml:250}, v2: V[1] || V[0] || {n:'', ml:500}, lastMl: L0.length ? L0[L0.length - 1].ml : 0};
    const wk = weekKey(Date.now());
    const doneW = new Set(S.sessions.filter(s => weekKey(s.start||s.end) === wk).map(s => new Date(s.start||s.end).toDateString())).size;
    const streak = {weeks: streakWeeks(), done: doneW, target: S.plan && S.plan.days.length ? S.plan.days.length : 1};
    const cd = S.checkinDia && S.checkinDia.day === dayKey() ? S.checkinDia : null;
    const checkin = prem ? Object.assign({day: dayKey()}, cd ? {sleep: cd.sleep, energy: cd.energy, sore: cd.sore} : {}) : {locked: true};
    if (cd) ['sleep', 'energy', 'sore'].forEach(k => { if (cd[k] == null) delete checkin[k]; });
    let kcal = {locked: true};
    try{ if (prem && typeof calcNutrition === 'function' && typeof dayTotals === 'function'){ const N = calcNutrition(), T = dayTotals(dayKey());
      if (N && N.kcal) kcal = {day: dayKey(), k: Math.round(T.k), kGoal: Math.round(N.kcal), p: Math.round(T.p), pGoal: Math.round(N.prot), c: Math.round(T.c), cGoal: Math.round(N.carbs), g: Math.round(T.g), gGoal: Math.round(N.fat)}; } }catch(e){}
    // modo hábitos: el widget de calorías no da cifras (Mi día oculta la fila porque kGoal = 0)
    const hab = typeof habitos === 'function' && habitos();
    if (hab && !kcal.locked) kcal = {day: dayKey(), k: 0, kGoal: 0, p: 0, pGoal: 0, c: 0, cGoal: 0, g: 0, gGoal: 0, hab: true};
    const L = {dec: (1.5).toLocaleString(window.NLOC ? NLOC() : 'es').charAt(1) === '.' ? '.' : ',', lockSub: tx('Toca para ver PandarIA Fit Premium', 'Tap to see PandarIA Fit Premium'), tTitle: tx('Hoy toca', 'Up today'), tStart: tx('Empezar', 'Start'),
      fActive: tx('AYUNANDO', 'FASTING'), fIdle: tx('AYUNO', 'FAST'), fNone: tx('Sin ayuno en curso', 'No fast running'), fPlan: tx('Plan {x}', '{x} plan'), fGoal: tx('meta {x} h', 'goal {x} h'),
      fStart: tx('Empezar', 'Start'), fEnd: tx('Terminar', 'End'), fFrom: tx('Desde {x}', 'From {x}'),
      wDone: tx('Meta cumplida','Goal reached',{pt:'Meta cumprida'}), wLeft: tx('Faltan {x}' + uW(), '{x}' + uW() + ' to go', {pt: 'Faltam {x}' + uW()}), wDiv: aguaOz() ? '29.5735' : '1000', wU: aguaOz() ? 'oz' : 'L',
      sWeek: tx('semana', 'week'), sWeeks: tx('semanas', 'weeks'), sThis: tx('Esta semana {x} de {y}', 'This week {x} of {y}'), sLock: tx('Racha · Premium', 'Streak · Premium'),
      cTitle: tx('¿Cómo llegas hoy?', 'How are you today?'), cSub: tx('Un toque en cada fila', 'One tap per row'), cDone: tx('Listo: PandarIA lo tendrá en cuenta hoy', 'Done: PandarIA will use it today'),
      cl0: tx('Sueño', 'Sleep'), cl1: tx('Energía', 'Energy'), cl2: tx('Agujetas', 'Soreness'),
      c00: tx('Mal', 'Bad'), c01: tx('Regular', 'OK'), c02: tx('Bien', 'Good'), c10: tx('Baja', 'Low'), c11: tx('Normal', 'Normal'), c12: tx('Alta', 'High'),
      c20: tx('Muchas', 'A lot'), c21: tx('Algunas', 'Some'), c22: tx('Nada', 'None'),
      kLabel: tx('CALORÍAS DE HOY', "TODAY'S CALORIES"), kLeft: tx('{x} kcal restantes', '{x} kcal left'), kOver: tx('{x} kcal de más', '{x} kcal over'),
      kMac: tx('Quedan P {p} g · C {c} g · G {g} g', 'Left P {p} g · C {c} g · F {g} g')};
    if (hab && !kcal.locked) Object.assign(L, {kLabel: tx('DIARIO DE HOY', "TODAY'S DIARY", {pt: 'DIÁRIO DE HOJE'}), kLeft: tx('Modo hábitos', 'Habits mode', {pt: 'Modo hábitos'}),
      kMac: tx('Sin calorías ni cifras · toca para abrir tu diario', 'No calories or figures · tap to open your diary', {pt: 'Sem calorias nem números · toque para abrir seu diário'})});
    // 1.14 · Android: notificación fija del ayuno (se apaga con «Notificaciones» apagadas) y textos nuevos de los widgets
    try{ fast.notif = !!NS().on; }catch(e){}
    // 2.0 · Agua con mascota, anillo de Mi PandarIA y receta del día (Android)
    Object.assign(L, {wDe: tx('de {x}', 'of {x}', {pt: 'de {x}'}), mpDe: tx('de {x} hoy', 'of {x} today', {pt: 'de {x} hoje'}), mpRk: tx('RANGO {x} DE 7', 'RANK {x} OF 7', {pt: 'NÍVEL {x} DE 7'}),
      rTitle: tx('RECETA DEL DÍA', 'RECIPE OF THE DAY', {pt: 'RECEITA DO DIA'}), rSee: tx('Ver receta', 'See recipe', {pt: 'Ver receita'}), rNone: tx('Abre PandarIA para ver tu receta de hoy', 'Open PandarIA to see today’s recipe', {pt: 'Abra o PandarIA para ver sua receita de hoje'})});
    Object.assign(L, {mpHoy: tx('hoy', 'today', {pt: 'hoje'}), mpMedia: tx('sobre tu media', 'vs your average', {pt: 'sobre sua média'}), mpDoble: tx('más del doble de tu media', 'more than double your average', {pt: 'mais do dobro da sua média'}), mpRacha: tx('{x} días de racha', '{x}-day streak', {pt: '{x} dias de sequência'}),
      mpLiga: tx('MI PANDARIA · LIGA', 'MI PANDARIA · LEAGUE', {pt: 'MI PANDARIA · LIGA'}), mpCerrada: tx('Se abre con 3 entrenos o 7 días de uso', 'Opens after 3 workouts or 7 days of use', {pt: 'Abre com 3 treinos ou 7 dias de uso'}),
      mpFin: tx('Temporada terminada', 'Season over', {pt: 'Temporada encerrada'}), fCh: tx('Ayuno en curso (fija)', 'Fast in progress (pinned)', {pt: 'Jejum em andamento (fixa)'}),
      fEndsAt: tx('termina a las {x}', 'ends at {x}', {pt: 'termina às {x}'}), dTitle: tx('Mi día', 'My day', {pt: 'Meu dia'})});
    const extra = widgetExtra(prem, r, done);
    return Object.assign({today, fast, water, streak, checkin, kcal, L}, extra);
  }
  // 1.14 · Datos nuevos de los widgets (iPhone, reloj y Android): Mi PandarIA, historial de la semana, bebidas y la rutina de hoy por dentro
  function widgetExtra(prem, r, done){
    const o = {prem, lang: LANG(), ts: Date.now()};
    // días entrenados esta semana (lunes a domingo), para la racha
    o.semDias = (() => { const wk = weekKey(Date.now()), D = [false, false, false, false, false, false, false]; S.sessions.forEach(x => { const t = x.start || x.end; if (t && weekKey(t) === wk) D[(new Date(t).getDay() + 6) % 7] = true; }); return D; })();
    const sf = f => { try{ return f(); }catch(e){ return null; } };
    // la rutina de hoy: ejercicios (los 4 primeros) y cuándo se hizo por última vez
    if (r && !done) o.rutina = sf(() => {
      const it = r.items.filter(i => !i.warm && !i.cool), last = S.sessions.filter(x => x.routineId === r.id).sort((a, b) => (b.end || 0) - (a.end || 0))[0];
      return {ej: it.slice(0, 4).map(i => trN(getEx(i.exId).n)), mas: Math.max(0, it.length - 4), n: it.length, min: routineMinutes(r) || 0, ultima: last ? (last.end || last.start) : 0};
    });
    // bebidas (los recipientes de la app, hasta 4) y el extra del día de calor
    o.bebidas = sf(() => vasos().slice(0, 4).map(v => ({n: String(v.n || '').slice(0, 14), ml: +v.ml || 250}))) || [];
    o.calor = sf(() => +((nut().waterExtra || {})[dayKey()] || 0)) || 0;
    o.aguaUlt = sf(() => { const L = wLog(dayKey()); const x = L[L.length - 1]; return x ? {t: x.t, n: x.n || ''} : null; });
    // 2.0 · la mascota de Agua que se llena y la receta del día
    o.masc = sf(() => mascNativa());
    o.receta = sf(() => rdWidget());
    if (IOS) o.voz = sf(() => vozDatos());   // 2.0 · lo que contesta Siri
    // Mi PandarIA: rango y puntos (gratis); liga, retos y actividades (Premium)
    o.mp = sf(() => {
      if (typeof mpCalc !== 'function') return null;
      const vis = typeof mpVisible === 'function' ? mpVisible() : true, ab = typeof mpAbierta === 'function' ? mpAbierta() : true;
      if (!vis) return {vis: false};
      if (!ab){ const p = mpProgreso(); return {vis: true, abierta: false, ent: p.ent, dias: p.dias}; }
      if (typeof mpTerminada === 'function' && mpTerminada()) return {vis: true, abierta: true, terminada: true};
      const C = mpCalc(), R = mpRango(C.total), hoy = dayKey(), d = C.dias[hoy] || {total: 0, P: {}, acts: []}, Tp = mpTemp(hoy);
      const m = {vis: true, abierta: true, rango: R.txt, nombre: R.nombre, nivel: MP_ROM[R.nivel], color: R.color, pct: Math.max(0, Math.min(100, R.pct)), falta: R.falta, sig: R.sigTxt,
        total: C.total, r: R.r + 1, base: d.base || 0, puntos: d.total || 0, max: MP_PTS.max, racha: C.racha || 0, mejor: C.mejor || 0, temp: Tp ? mpL(Tp.n) : '', tempDias: Tp ? Math.max(0, mpEntre(hoy, Tp.b)) : 0};
      { const p = typeof pasosFuera === 'function' ? pasosFuera() : null; if (p) m.pasos = p; }   // 2.0 · ronda 2
      if (prem){
        const w = (C.semanas || [])[C.semanas.length - 1];
        if (w && w.media) m.liga = {pct: Math.round((w.pts / w.media - 1) * 100), pts: w.pts, media: w.media};
        else if (w) m.liga = {pct: null, pts: w.pts, media: null};
        const planN = (S.plan && S.plan.days && S.plan.days.length) || 0, lun = dayKey(weekKey(Date.now()));
        let ent = 0; for (let i = 0; i < 7; i++){ const x = C.dias[mpSum(lun, i)]; if (x && x.norm) ent++; }
        m.semana = {ent, meta: planN};
        m.retos = (C.retos || []).slice(0, 2).map(x => ({t: mpL(x.t), v: x.v, meta: x.meta, ok: !!x.ok}));
        let ex = []; try{ ex = mpExtrasDe(hoy); }catch(e){}
        const P = d.P || {};
        m.acts = [{n: tx('Check-in del día', 'Daily check-in', {pt: 'Check-in do dia'}), ok: (P.checkin || 0) > 0, k: 'checkin'}]
          .concat(ex.slice(0, 1).map(x => ({n: mpL(x.n), min: x.min, ok: (d.acts || []).includes(x.k), k: x.k, pts: MP_PTS.extra})))
          .concat(typeof mpCont === 'function' && mpCont(hoy) ? [{n: (m2 => (MP_TIPO[m2.ty] ? mpL(MP_TIPO[m2.ty]) + ': ' : '') + mpL(m2.t))(mpCont(hoy)), ok: !!mpS().vis[hoy], k: 'contenido'}] : []);
      }
      return m;
    });
    // historial de la semana (Premium): entrenos, minutos, volumen, récords y las 4 últimas semanas
    if (prem) o.hist = sf(() => {
      const wk = weekKey(Date.now()), W = 7 * 86400000, ses = S.sessions.filter(x => !(x.ext && x.ext.manual) || true);
      const sem = k => ses.filter(x => weekKey(x.start || x.end) === k);
      const resumen = L => ({n: L.length, min: Math.round(L.reduce((a, x) => a + Math.max(0, (x.end || 0) - (x.start || 0)), 0) / 60000), vol: Math.round(L.reduce((a, x) => a + (+x.vol || 0), 0)), prs: L.reduce((a, x) => a + ((x.prs || []).length), 0)});
      const esta = sem(wk), ant = sem(wk - W), A = resumen(esta), B = resumen(ant);
      const dias = [0, 0, 0, 0, 0, 0, 0]; esta.forEach(x => { const d = (new Date(x.start || x.end).getDay() + 6) % 7; dias[d] += Math.round(Math.max(0, (x.end || 0) - (x.start || 0)) / 60000); });
      const s4 = [3, 2, 1, 0].map(i => ({k: wk - i * W, vol: resumen(sem(wk - i * W)).vol}));
      const ult = ses.slice().sort((a, b) => (b.end || b.start) - (a.end || a.start)).slice(0, 3).map(x => ({t: x.end || x.start, n: trS(x.routineName || ''), min: Math.round(Math.max(0, (x.end || 0) - (x.start || 0)) / 60000), pr: (x.prs || []).length ? trN(getEx(x.prs[0].exId || x.prs[0].ex || '').n || '') : ''}));
      return Object.assign(A, {pct: B.min > 0 ? Math.round((A.min / B.min - 1) * 100) : null, dias, s4, ult, unidad: S.settings.unit || 'kg'});
    });
    return o;
  }
  function pushWidgets(now){
    if (!PWG) return;
    clearTimeout(wT);
    const go = () => { try{ const d = widgetData();
      PWG.setWidgetData({json: JSON.stringify(d)}).then(r => recetaParaWidget(r, d)).catch(() => {}); }catch(e){} };
    if (now) go(); else wT = setTimeout(go, 1500);
  }
  // 2.0 · solo si el widget «Receta del día» está puesto y faltan días: se cargan las recetas con calma y se manda otra vez (nunca con un entreno en marcha)
  let recPed = 0;
  function recetaParaWidget(r, d){
    const falta = r && ((r.receta && d.receta && d.receta.falta) || (r.voz && d.voz && d.voz.faltaRec));
    if (!falta || recPed || S.active || (typeof INT !== 'undefined' && INT) || typeof rdCargar !== 'function') return;
    recPed = 1; setTimeout(() => { rdCargar().then(x => { if (x) pushWidgets(true); setTimeout(() => { recPed = 0; }, 60000); }).catch(() => { recPed = 0; }); }, 3000);
  }
  window.pfRecetaParaWidget = recetaParaWidget;
  window.pushWidgets = pushWidgets;
  let wBusy = false;
  async function consumeWidget(){
    if (!PWG || wBusy) return;
    wBusy = true;
    try{
      const r = await PWG.consumeWidgetActions();
      widgetApply(r.actions || []);
    }catch(e){}
    wBusy = false;
    if (window.pushWidgets) pushWidgets(true);
  }
  // aplica los toques guardados por los widgets (también lo usan las pruebas)
  function widgetApply(acts){
      const msgs = [];
      let ml = 0;
      acts.forEach(a => { try{
        // 13 dic (auditoría de widgets): el widget de Android anota «fstart»/«fend»; el de iPhone, «fastStart»/«fastEnd»
        if (a && (a.type === 'fstart' || a.type === 'fend')) a = Object.assign({}, a, {type: a.type === 'fstart' ? 'fastStart' : 'fastEnd'});
        if (a.type === 'water'){ const at = a.at || Date.now(), k = dayKey(at), n = nut(), add = +a.ml || 250;
          n.waterLog = n.waterLog || {}; (n.waterLog[k] = n.waterLog[k] || []).push(Object.assign({t: at, ml: add}, a.n ? {n: String(a.n).slice(0, 18)} : {}));
          n.waterLog[k].sort((x, y) => x.t - y.t); n.water[k] = (n.water[k] || 0) + add; n.waterLast = Math.max(n.waterLast || 0, at); ml += add; }
        else if (a.type === 'wundo'){ const k = dayKey(a.at || Date.now()), n = nut(), L = (n.waterLog || {})[k] || []; const x = L.pop(); if (x){ n.water[k] = Math.max(0, (n.water[k] || 0) - x.ml); ml -= x.ml; } }
        else if (a.type === 'fastStart'){ const f = nut().fast; if (!f.active && f.screened && !f.blocked && !(typeof ayunoVetado === 'function' && ayunoVetado())){ delete f.deshacer; f.active = {start: (typeof ayunoInicioLibre === 'function' ? ayunoInicioLibre : x => x)(Math.min(Date.now(), a.at || Date.now())),   // 14 dic: nunca antes de que terminara el anterior
           goalH: (FAST_PLANS[f.plan] || {}).h || null}; msgs.push(tx('Ayuno empezado desde el widget', 'Fast started from the widget')); } }
        else if (a.type === 'fastEnd'){ const f = nut().fast, x = f.active; if (x){ const end = Math.max(x.start + 60000, a.at || Date.now()), el = (end - x.start) / 3600000;
          if (typeof window.fastHistAdd === 'function') window.fastHistAdd({start: x.start, end, goalH: x.goalH, ok: !x.goalH || el >= x.goalH}); else if (el >= 1){ f.history.push({start: x.start, end, goalH: x.goalH, ok: !x.goalH || el >= x.goalH}); f.history = f.history.slice(-1100); } f.active = null; /* 1.15: antes recortaba el historial a 400 y guardaba ayunos de 1 minuto */ msgs.push(tx('Ayuno terminado desde el widget', 'Fast ended from the widget')); } }
        // 25 dic (Eddy): «empieza mi ayuno» por Siri cuando PandarIA tiene que avisar antes: la pregunta sale en la app en cuanto se abre (como con el reloj)
        else if (a.type === 'fastAsk'){ const f = nut().fast; if (!f.active && f.screened) S.watchAyuno = {t: Math.min(Date.now(), a.at || Date.now())}; }
        else if (a.type === 'bebida'){ vozBebida(String(a.b || ''), a.at); }   // 25 dic · «añade un café», por voz
        else if (a.type === 'comida'){ vozComida(String(a.m || ''), a.it, a.at); }   // 2.0 · «añade mi desayuno», por voz
        else if (a.type === 'chk'){ const day = a.day || dayKey(); if (!S.checkinDia || S.checkinDia.day !== day) S.checkinDia = {day, sleep: null, energy: null, sore: null};
          if (['sleep', 'energy', 'sore'].includes(a.k)) S.checkinDia[a.k] = +a.v; }
      }catch(e){} });
      if (ml > 0) msgs.unshift(tx(`+${ml} ml desde el widget`, `+${ml} ml from the widget`,{pt:`+${ml} ml pelo widget`}));
      if (acts.length){ save(); render.keep = true; render(); if (msgs.length) toast(msgs.join(' · ')); if (S.watchAyuno && window.PF_ayunoPendiente) window.PF_ayunoPendiente(); }
  }
  window.pfWidgetData = widgetData; window.pfWidgetApply = widgetApply;

  /* ---------- 12. Enlaces, accesos directos y tema (Fase 7) ---------- */
  const PAGES = 'https://eddy970728.github.io/PandarIA-Fit/';
  function importRoutineCode(code){
    try{ const d = decodeRoutine(code); const r = newRoutine({name:tx('Rutina compartida', 'Shared routine', {pt: 'Rotina compartilhada'}), items: d.items, pandaria: true, goal: d.goal, source:'enlace'}); openEditor(r, true); toast('Rutina importada: revísala y guarda'); }
    catch(e){ toast(e === 'cambiado' ? tx('El código está incompleto o cambiado. Pide que te lo vuelvan a enviar.','The code is incomplete or changed. Ask for it to be sent again.',{pt:'O código está incompleto ou alterado. Peça para enviarem de novo.'}) : 'El enlace de la rutina no es válido'); }
  }
  // 1.14 (error grave visto por Eddy, 12 dic): el enlace con el que se ABRIÓ la app (getLaunchUrl) se vuelve a entregar cada vez
  // que el sistema recarga la app por dentro (iOS lo hace a menudo tras estar en segundo plano; Android al recrearla). Con el
  // enlace del entreno («tocar la actividad en vivo» o un widget), al recargar empezaba otra vez la rutina siguiente con el
  // «¿Cómo llegas hoy?». Ahora un enlace de arranque se usa una sola vez (se recuerda 12 horas).
  function launchYaUsado(url){
    try{ const k = 'pfLaunchUrl', o = JSON.parse(localStorage.getItem(k) || 'null'), now = Date.now();
      if (o && o.u === url && now - o.at < 12 * 3600000) return true;
      localStorage.setItem(k, JSON.stringify({u: url, at: now})); }catch(e){}
    return false;
  }
  window.pfOpenUrl = (u, a) => openUrl(u, a);   // pruebas
  function openUrl(url, deArranque){
    if (!url || !/^pandariafit:/i.test(url)) return;
    if (deArranque && launchYaUsado(url)) return;
    let u; try{ u = new URL(url.replace(/^pandariafit:\/*/i, 'https://x/')); }catch(e){ return; }
    let path = u.pathname.replace(/^\/+|\/+$/g, '').toLowerCase(); const q = u.searchParams;
    // 1.14 · la actividad en vivo abre «entreno/vivo»: solo vuelve al entreno en curso, nunca empieza uno nuevo
    const soloVolver = path === 'entreno/vivo'; if (soloVolver) path = 'entreno';
    setTimeout(() => { try{
      while (MODALS.length) closeModal();
      // 1.14: con un entreno en marcha (tocar la actividad en vivo, la notificación, un widget o Siri), se vuelve a ese entreno tal como está
      if (path === 'entreno' && S.active){ A.resumeWorkout(); }
      else if (path === 'entreno' && soloVolver){ A.tab('rutinas'); }
      else if (path === 'entreno'){
        const rid = q.get('rid'), nx = typeof nextInPlan === 'function' ? nextInPlan() : null;
        const r = (rid && findR(rid)) || (nx && nx.r) || S.routines.find(x => !x.archived);
        A.tab('rutinas'); if (r) A.startWorkout(r.id); else toast('Crea una rutina para empezar');
      } else if (path.startsWith('agua')){
        A.irAgua(); if (path === 'agua/250'){ A.water(250); toast('+' + aguaTxt(250)); }
        else if (path === 'agua/vaso'){ const v = (typeof vasos === 'function' && vasos()[0]) || {ml: 250}; A.water(+v.ml || 250); toast('+' + aguaTxt(+v.ml || 250)); }   // 1.14: atajo de voz y acceso directo, con tu vaso de siempre
      } else if (path.startsWith('ayuno')){
        A.tab('ayuno'); const f = nut().fast;
        if (path === 'ayuno/empezar'){ if (!f.screened) A.fastScreen(); else if (f.blocked) toast('El ayuno no es recomendable para ti sin supervisión'); else if (!f.active) A.fastStart(); }
        else if (path === 'ayuno/terminar' && f.active) A.fastEnd();
      } else if (path === 'rutinas') A.tab('rutinas');
      else if (path === 'mipandaria' && typeof A.tab === 'function') A.tab('mipandaria');   // 1.14: widgets de Mi PandarIA y Racha
      else if (path === 'receta'){   // 2.0 · widget «Receta del día»: la de hoy, completa también en gratis
        rdIrA('recetas'); rdCargar().then(x => { if (!x || !(rdS().pais || rdS().otro)) return; const id = rdGratisHoy(); if (id) setTimeout(() => { if (TAB === 'nutricion' && !LAYERS.length && !MODALS.length) A.rdAbrir(id); }, 350); }); }
      else if (path === 'comida'){ NSEG = 'comida'; A.tab('nutricion'); if (typeof A.dAdd === 'function') A.dAdd(); }
      else if (path === 'historial') A.tab('historial');
      else if (path === 'premium'){ const c = q.get('c'); // 1.9.5.2: el cuadro del código está en «¿No puedes pagarlo?»; antes el enlace abría Premium y no encontraba dónde pegarlo
        if (c && typeof A.pfRegalo === 'function') A.pfRegalo(); else A.openPremium(); if (c) setTimeout(() => { const el = $('#pfcode'); if (el){ el.value = c; A.pfActivate(); } else toast(tx('Abre Ajustes › PandarIA Premium › ¿No puedes pagarlo? y pega el código','Open Settings › PandarIA Premium › Can\'t afford it? and paste the code',{pt:'Abra Ajustes › PandarIA Premium › Não pode pagar? e cole o código'})); }, 400); }
      else if (path === 'rutina'){ const c = q.get('c'); if (c) importRoutineCode(c); }
    }catch(e){} }, 450);
  }
  // Compartir rutina con enlace
  A.shareRoutine = id => {
    const r = findR(id); if (!r) return;
    const {code, skipped} = encodeRoutine(r), link = `${PAGES}r.html#${code}`;
    const text = tx(`Prueba mi rutina «${r.name}» en PandarIA Fit\n${link}\n\nSi no se abre, copia este código en Nueva rutina › Importar con código: ${code}`,`Try my routine "${trS(r.name)}" on PandarIA Fit\n${link}\n\nIf it does not open, paste this code in New routine › Import with code: ${code}`,{pt:`Teste minha rotina «${trS(r.name)}» no PandarIA Fit\n${link}\n\nSe não abrir, cole este código em Nova rotina › Importar com código: ${code}`});
    openModal(`<div class="modal"><h3>${tx('Compartir rutina','Share routine',{pt:'Compartilhar rotina'})}</h3><p class="sm mut" style="line-height:1.45">${tx('Comparte el enlace: abre la app e importa la rutina. También vale el código, en <b>Nueva rutina › Importar con código</b>.','Share the link: it opens the app and imports the routine. The code also works, in <b>New routine › Import with code</b>.',{pt:'Compartilhe o link: ele abre o app e importa a rotina. O código também funciona, em <b>Nova rotina › Importar com código</b>.'})}</p>
      <div class="codebox" style="font-size:17px">${code}</div>${skipped ? `<p class="xs" style="color:var(--goldt)">${plural(skipped,'ejercicio propio no se incluye','ejercicios propios no se incluyen')}.</p>` : ''}
      <div class="row" style="gap:8px;margin-top:14px"><button class="btn grow" data-a="cbm" data-v="${cb(() => { try{ navigator.clipboard.writeText(text).then(() => toast('Copiado'), () => fallbackCopy(text)); }catch(e){ fallbackCopy(text); } })}">${I('copy',18)} Copiar</button>
      <button class="btn pri grow" data-a="cbm" data-v="${cb(() => { const Sh = P('Share'); if (Sh) Sh.share({title:tx('Rutina de PandarIA Fit', 'PandarIA Fit routine', {pt: 'Rotina do PandarIA Fit'}), text, dialogTitle:tx('Compartir rutina', 'Share routine', {pt: 'Compartilhar rotina'})}).catch(() => {}); })}">${I('upload',18)} Compartir</button></div></div>`, {center:true});
  };
  // 1.2: el tema según el sistema (Automático) y los dos oscuros los resuelve index.html (temaActual)
  let APPV = '';

  /* ---------- 13. Health Connect (Fase 6) ---------- */
  const HC = P('Health');
  // Sueño (minutos dormidos) de las muestras de Health Connect o de Salud, en «episodios»: tramos dormidos con pausas de 1 h o menos.
  // iPhone: un tramo por fase; cuentan asleep/light(núcleo)/deep/rem, no «despierto» ni «en cama».
  // Android: una sesión por noche; si trae fases, se suman las dormidas; si no, la duración de la sesión.
  // Los tramos de varias fuentes (reloj, iPhone, otra app) se unen para no contar dos veces el mismo rato.
  function episodiosSueno(samples){
    const DORM = {asleep:1, light:1, deep:1, rem:1}, T = [];
    (samples || []).forEach(x => {
      const ini = Date.parse(x.startDate), fin = Date.parse(x.endDate || x.startDate);
      if (!(fin > ini)) return;
      if (x.sleepState){ if (DORM[x.sleepState]) T.push([ini, fin]); return; }
      const st = (x.stages || []).filter(e => DORM[e.stage]);
      if (st.length) st.forEach(e => { const a = Date.parse(e.startDate), b = Date.parse(e.endDate); if (b > a) T.push([a, b]); });
      else if (!(x.stages || []).length && +x.value >= 10 && +x.value < 960) T.push([fin - x.value * 60000, fin]); // sesión entera: su duración en minutos
    });
    T.sort((a, b) => a[0] - b[0]);
    const U = [];
    T.forEach(t => { const u = U[U.length - 1]; if (u && t[0] <= u[1]) u[1] = Math.max(u[1], t[1]); else U.push([t[0], t[1]]); });
    const E = [];
    U.forEach(([a, b]) => { const e = E[E.length - 1]; if (e && a - e.fin <= 3600000){ e.min += (b - a) / 60000; e.fin = b; } else E.push({ini: a, fin: b, min: (b - a) / 60000}); });
    return E.filter(e => e.min >= 10 && e.min < 960).sort((a, b) => b.fin - a.fin);
  }
  // El sueño principal de cada día (el episodio más largo), del más reciente al más antiguo
  function nochesSueno(samples){
    const dias = {};
    episodiosSueno(samples).forEach(e => { const d = new Date(e.fin - 12 * 3600000).toDateString(); if (!dias[d] || e.min > dias[d].min) dias[d] = e; });
    return Object.values(dias).filter(n => n.min > 30).sort((a, b) => b.fin - a.fin);
  }
  // Anoche (el episodio más largo de las últimas 20 h) y las siestas de las últimas 24 h (de 10 min a 4 h)
  function suenoReciente(samples, now){
    const E = episodiosSueno(samples), rec = E.filter(e => now - e.fin < 20 * 3600000 && e.min > 30).sort((a, b) => b.min - a.min)[0];
    const sies = E.filter(e => e !== rec && now - e.fin < 24 * 3600000 && e.min <= 240 && (!rec || e.min < rec.min));
    return {rec, siesta: Math.round(sies.reduce((a, e) => a + e.min, 0))};
  }
  window.PF_suenoFn = {episodiosSueno, nochesSueno, suenoReciente};
  // 1.13 · arreglo: los valores por defecto se rellenan en el MISMO objeto. Antes cada llamada creaba uno nuevo y lo que se
  // escribía en una copia guardada (por ejemplo «Añadirlos» en el aviso de entrenos de Salud) se perdía si la pantalla se redibujaba.
  const HC_DEF = {on:false, steps:true, weight:true, hr:true, sleep:true, hrv:true, writeWeight:true, writeWorkouts:true, writeFood:false, writeWater:false, useInPandaria:true, lastWeightTs:0, wk:true, wkPerm:false, wkDesde:0};
  const HCS = () => { const h = (S.settings.hc && typeof S.settings.hc === 'object') ? S.settings.hc : (S.settings.hc = {}); for (const k in HC_DEF) if (!(k in h)) h[k] = HC_DEF[k]; return h; };
  const HC_READ = ['steps','weight','heartRate','restingHeartRate','sleep','heartRateVariability','calories','basalCalories'], HC_WRITE = ['weight','calories','dietaryEnergyConsumed','dietaryWater'];
  // 1.12: en iPhone también se leen los entrenos de Salud (Apple Watch, Strava, Mi Fitness…).
  // 1.13.1: también en Android, de Health Connect (Samsung Health, Strava, Google Fit…). En Android, «workouts» pide además el permiso
  // de guardar sesiones de ejercicio (scripts/parche-health.mjs), para guardar los entrenos de PandarIA como entreno.
  const HC_READ_WK = [...HC_READ, 'workouts'];
  // Dónde viven los datos de salud en cada teléfono, para los textos
  const ORIGEN = () => IOS ? tx('Salud','Health',{pt:'Saúde'}) : 'Health Connect';
  // 1.13.1 · En Android, Health Connect da el paquete de la app que grabó el entreno (o el modelo del reloj): nombre legible
  const APPS_HC = {'com.sec.android.app.shealth':'Samsung Health', 'com.google.android.apps.fitness':'Google Fit', 'com.strava':'Strava',
    'com.garmin.android.apps.connectmobile':'Garmin Connect', 'com.fitbit.FitbitMobile':'Fitbit', 'com.huawei.health':'Huawei Health',
    'com.mi.health':'Mi Fitness', 'com.xiaomi.wearable':'Mi Fitness', 'com.xiaomi.hm.health':'Zepp Life', 'com.huami.watch.hmwatchmanager':'Zepp',
    'com.withings.wiscale2':'Withings', 'fi.polar.polarflow':'Polar Flow', 'com.stt.android.suunto':'Suunto', 'com.suunto.connectivity':'Suunto',
    'com.oneplus.health.international':'OHealth', 'com.heytap.health.international':'OHealth', 'com.coros.coros':'COROS', 'com.adidas.app':'adidas Running',
    'com.nike.plusgps':'Nike Run Club', 'com.runtastic.android':'adidas Running', 'com.google.android.apps.fitness.wear':'Google Fit', 'com.fitbit.FitbitWear':'Fitbit'};
  const nombreOrigen = w => IOS ? (w.sourceName || ORIGEN()) : (APPS_HC[w.sourceId] || (w.sourceName && w.sourceName !== w.sourceId ? w.sourceName : '') || 'Health Connect');
  const HD = {available: null, reason: '', steps: null, steps7: null, weight: null, weightAt: 0, hr: null, hrKind: '', sleep: null, hrv: null, lastSync: 0};
  window.PF_pulsoReposo = () => (HD.hrKind === 'en reposo' && +HD.hr > 25 ? Math.round(HD.hr) : null);   // 1.13: zonas de pulso del reloj (Karvonen)
  const isPrem = () => typeof isPremium === 'function' ? isPremium() : true;
  window.PF_pasosFuente = () => HC ? {hay: true, on: !!(HCS().on && HCS().steps), nom: ORIGEN()} : null;   // 2.0 · ronda 2: pasos en Mi PandarIA
  async function hcAvail(){ try{ const r = await HC.isAvailable(); HD.available = !!r.available; HD.reason = r.reason || ''; }catch(e){ HD.available = false; } return HD.available; }
  // 1.11.1 · Aviso destacado (política de Health Connect de Google Play): antes del diálogo del sistema, cada dato que la app lee
  // o guarda, dónde se ve y para qué sirve. El permiso solo se pide si la persona pulsa Continuar.
  function hcAviso(seguir){
    if (IOS){ seguir(); return; }
    const li = (t, d) => `<li style="margin:0 0 8px"><b>${t}</b> · ${d}</li>`, sec = t => `<div class="xs b mut" style="letter-spacing:1px;margin:14px 0 6px">${t}</div>`;
    const lee = [
      [tx('Pasos','Steps',{pt:'Passos'}),
        tx('tus pasos de hoy y de los últimos 28 días (en Mi PandarIA, con tu objetivo diario; en Ajustes › Salud › Health Connect y en Mi historial), los pasos de cada entreno en su resumen y, con Premium, el ajuste de tus calorías diarias según lo que te mueves.',
          'your steps today and over the last 28 days (in Mi PandarIA, with your daily goal; in Settings › Health › Health Connect and in My history), the steps of each workout in its summary and, with Premium, your daily calories adjusted to how much you move.',
          {pt:'seus passos de hoje e dos últimos 28 dias (no Mi PandarIA, com sua meta diária; em Ajustes › Saúde › Health Connect e no Meu histórico), os passos de cada treino no resumo e, com o Premium, o ajuste das suas calorias diárias conforme você se movimenta.'})],
      [tx('Peso','Weight',{pt:'Peso'}),
        tx('se añade solo a Mi historial › Cuerpo, para seguir tu peso sin escribirlo y, con Premium, recalcular tus calorías y macros.',
          'added automatically to My history › Body, so you can track your weight without typing it and, with Premium, recalculate your calories and macros.',
          {pt:'é adicionado sozinho ao Meu histórico › Corpo, para acompanhar seu peso sem digitá-lo e, com o Premium, recalcular suas calorias e macros.'})],
      [tx('Frecuencia cardíaca','Heart rate',{pt:'Frequência cardíaca'}),
        tx('el pulso de tu reloj durante cada entreno: pulso medio y máximo, porcentaje de tu pulso máximo, zona de esfuerzo y calorías de tus sesiones de cardio, en el resumen del entreno.',
          'your watch heart rate during each workout: average and max heart rate, percentage of your max heart rate, effort zone and calories of your cardio sessions, in the workout summary.',
          {pt:'o pulso do seu relógio durante cada treino: pulso médio e máximo, porcentagem do seu pulso máximo, zona de esforço e calorias das suas sessões de cardio, no resumo do treino.'})],
      [tx('Frecuencia cardíaca en reposo','Resting heart rate',{pt:'Frequência cardíaca em repouso'}),
        tx('se muestra en Ajustes › Salud › Health Connect y, con Premium, tu Estado del día la compara con tu media de las últimas 4 semanas para ajustar la sesión cuando llegas cansado.',
          'shown in Settings › Health › Health Connect and, with Premium, your State of the day compares it with your average of the last 4 weeks to adjust the session when you are tired.',
          {pt:'aparece em Ajustes › Saúde › Health Connect e, com o Premium, seu Estado do dia a compara com sua média das últimas 4 semanas para ajustar a sessão quando você chega cansado.'})],
      [tx('Sueño','Sleep',{pt:'Sono'}),
        tx('las horas que dormiste anoche; con Premium, las noches cortas cuentan en tu Estado del día y en la intensidad que te sugiere.',
          'the hours you slept last night; with Premium, short nights count in your State of the day and in the intensity it suggests.',
          {pt:'as horas que você dormiu ontem à noite; com o Premium, as noites curtas contam no seu Estado do dia e na intensidade que ele sugere.'})],
      [IOS ? tx('Variabilidad de la frecuencia cardíaca (SDNN, del Apple Watch)','Heart rate variability (SDNN, from Apple Watch)',{pt:'Variabilidade da frequência cardíaca (SDNN, do Apple Watch)'}) : tx('Variabilidad de la frecuencia cardíaca (RMSSD)','Heart rate variability (RMSSD)',{pt:'Variabilidade da frequência cardíaca (RMSSD)'}),
        tx('se muestra en milisegundos y, con Premium, tu Estado del día compara tu media de 7 días con tu línea base para tener en cuenta tu recuperación.',
          'shown in milliseconds and, with Premium, your State of the day compares your 7-day average with your baseline to take your recovery into account.',
          {pt:'aparece em milissegundos e, com o Premium, seu Estado do dia compara sua média de 7 dias com sua linha de base para levar em conta sua recuperação.'})],
      // 1.13.1 · entrenos de otras apps
      [tx('Entrenos (sesiones de ejercicio)','Workouts (exercise sessions)',{pt:'Treinos (sessões de exercício)'}),
        tx('el tipo, la hora y la duración de los entrenos que graban Samsung Health, Strava u otras apps. Entran en Mi historial y cuentan para tu racha, tus minutos de la semana, tu recuperación y Mi PandarIA. La primera vez te preguntamos si añadir los de los últimos 30 días. Los entrenos de PandarIA no se leen, para no duplicarlos.',
          'the type, time and duration of the workouts recorded by Samsung Health, Strava or other apps. They go into My history and count for your streak, your weekly minutes, your recovery and Mi PandarIA. The first time, we ask whether to add those from the last 30 days. PandarIA workouts are not read, so they are not duplicated.',
          {pt:'o tipo, a hora e a duração dos treinos que o Samsung Health, o Strava ou outros apps gravam. Eles entram no Meu histórico e contam para sua sequência, seus minutos da semana, sua recuperação e o Mi PandarIA. Na primeira vez, perguntamos se adicionamos os dos últimos 30 dias. Os treinos do PandarIA não são lidos, para não duplicá-los.'})]
    ];
    openModal(`<div class="modal"><h3>${tx('Datos de salud que usará PandarIA Fit','Health data PandarIA Fit will use',{pt:'Dados de saúde que o PandarIA Fit vai usar'})}</h3>
      <div class="sm" style="line-height:1.5;max-height:58vh;overflow:auto;margin:0 0 16px">
      <p style="margin:0">${tx('PandarIA Fit lee y guarda estos datos en Health Connect solo con tu permiso. En la siguiente pantalla eliges cuáles compartir y puedes quitarlos cuando quieras.','PandarIA Fit reads and saves these data in Health Connect only with your permission. On the next screen you choose which ones to share, and you can remove them at any time.',{pt:'O PandarIA Fit lê e salva estes dados no Health Connect só com a sua permissão. Na próxima tela você escolhe quais compartilhar e pode removê-los quando quiser.'})}</p>
      ${sec(tx('LEE','READS',{pt:'LÊ'}))}<ul style="margin:0;padding-left:18px">${lee.map(([t, d]) => li(t, d)).join('')}</ul>
      ${sec(tx('GUARDA','SAVES',{pt:'SALVA'}))}<p style="margin:0">${tx('Con Premium: cada entreno como sesión de ejercicio (tipo, hora, duración y nombre de la rutina) con sus calorías activas estimadas, tu peso cuando lo registras, las calorías de las comidas de tu diario y el agua que añades, para que tu reloj y tus otras apps de salud los vean. Puedes apagar cada uno.','With Premium: each workout as an exercise session (type, time, duration and routine name) with its estimated active calories, your weight when you log it, the calories of the meals in your diary and the water you add, so your watch and your other health apps can see them. You can turn each one off.',{pt:'Com o Premium: cada treino como sessão de exercício (tipo, hora, duração e nome da rotina) com suas calorias ativas estimadas, seu peso quando você o registra, as calorias das refeições do seu diário e a água que você adiciona, para que seu relógio e seus outros apps de saúde os vejam. Você pode desligar cada um.'})}</p>
      <p class="mut" style="margin:14px 0 0">${tx('Tus datos de salud se quedan en tu teléfono (y en tu copia de Google Drive, si la activas). PandarIA Fit no los envía a sus servidores, no los comparte con nadie y no los usa para publicidad. PandarIA no diagnostica.','Your health data stay on your phone (and in your Google Drive backup, if you turn it on). PandarIA Fit does not send them to its servers, does not share them with anyone and does not use them for advertising. PandarIA does not diagnose.',{pt:'Seus dados de saúde ficam no seu telefone (e na sua cópia do Google Drive, se você ativá-la). O PandarIA Fit não os envia para servidores, não os compartilha com ninguém e não os usa para publicidade. O PandarIA não faz diagnósticos.'})}
      <button class="link sm" data-a="hcPrivacyAviso">${tx('Política de privacidad','Privacy policy',{pt:'Política de privacidade'})}</button></p></div>
      <div class="col" style="gap:8px"><button class="btn pri wide" data-a="cbm" data-v="${cb(seguir)}">${tx('Continuar','Continue',{pt:'Continuar'})}</button><button class="btn wide" data-a="closeModal">${tx('Ahora no','Not now',{pt:'Agora não'})}</button></div></div>`, {center:true});
  }
  async function hcConnect(){
    if (!HC){ toast(tx('Health Connect no está disponible', 'Health Connect is not available', {pt: 'O Health Connect não está disponível'})); return; }
    if (!(await hcAvail())){ confirmBox({title:tx('Falta Health Connect', 'Health Connect missing', {pt: 'Falta o Health Connect'}), text:tx('Instala <b>Health Connect</b> de Google desde Play Store (en Android 14 o superior ya viene incluido) y vuelve a intentarlo.', 'Install Google’s <b>Health Connect</b> from the Play Store (it comes built in on Android 14 or later) and try again.', {pt: 'Instale o <b>Health Connect</b> do Google pela Play Store (no Android 14 ou superior ele já vem incluído) e tente de novo.'}), okText:tx('Entendido', 'Got it', {pt: 'Entendi'}), ok:() => {}}); return; }
    hcAviso(hcPedir);
  }
  // 1.13.1 · ¿dio permiso de entrenos? iPhone no lo dice (Salud nunca revela los permisos de lectura): se da por hecho.
  // Health Connect sí lo dice (readAuthorized); si no lo dio, no se le pregunta por sus entrenos.
  const wkConcedido = st => IOS || !!(st && Array.isArray(st.readAuthorized) && st.readAuthorized.includes('workouts'));
  async function hcPedir(){
    try{
      const st = await HC.requestAuthorization({read: HC_READ_WK, write: HC_WRITE});
      const s0 = HCS(); s0.on = true; s0.perm13 = true; s0.perm20 = true; s0.wkPerm = wkConcedido(st); if (S.saludVuelve) delete S.saludVuelve.pide; else s0.writeFood = s0.writeWater = true; save();   // (tras restaurar el iPhone se respeta lo que la persona tenía)
       await hcSync(true); refreshHc(); toast('Health Connect conectado'); if (s0.wkPerm) wkPrimera();
    }catch(e){
      // 1.6: en iPhone se dice el motivo real. Instalada con AltStore y un Apple ID gratuito, Apple no da el permiso de Salud a la app
      const m = String(e && (e.message || e) || '');
      if (IOS) confirmBox({title:'No se pudo conectar con Salud', text:(/entitlement|not authori[sz]ed to use|missing/i.test(m)
          ? tx('Esta instalación no tiene permiso de Apple para usar Salud. Pasa con las apps instaladas con <b>AltStore y un Apple ID gratuito</b>: Apple no permite Salud con esa firma. Funcionará en la versión del App Store.','This install does not have Apple permission to use Health. It happens with apps installed with <b>AltStore and a free Apple ID</b>: Apple does not allow Health with that signature. It will work in the App Store version.',{pt:'Esta instalação não tem permissão da Apple para usar o Saúde. Isso acontece com apps instalados com <b>AltStore e um Apple ID gratuito</b>: a Apple não permite o Saúde com essa assinatura. Vai funcionar na versão da App Store.'})
          : tx('Revisa en la app <b>Salud</b> › tu foto › <b>Apps</b> › <b>PandarIA Fit</b> que los permisos estén activados.','Check in the <b>Health</b> app › your photo › <b>Apps</b> › <b>PandarIA Fit</b> that the permissions are on.',{pt:'Confira no app <b>Saúde</b> › sua foto › <b>Apps</b> › <b>PandarIA Fit</b> se as permissões estão ativadas.'})) + '<br><br><span class="xs mut">' + tx('Detalle','Detail',{pt:'Detalhe'}) + ': ' + esc(m.slice(0, 160)) + '</span>', okText:tx('Entendido','Got it',{pt:'Entendi'}), ok:() => {}});
      else toast('No se pudo conectar. Revisa los permisos en Health Connect.');
    }
  }
  const iso = d => new Date(d).toISOString();
  // 2.0 · ronda 2: a qué horas camina más (media por hora de los últimos 14 días terminados), una vez al día
  let horasK = '';
  async function pasosPorHora(d0){
    const k = dayKey(); if (horasK === k) return [];
    try{
      const r = await HC.queryAggregated({dataType:'steps', startDate: iso(new Date(d0 - 13.5 * 86400000).setHours(0, 0, 0, 0)), endDate: iso(d0), bucket:'hour', aggregation:'sum'}), H = Array(24).fill(0), D = new Set();
      (r.samples || []).forEach(x => { const t = Date.parse(x.startDate); if (!(+x.value > 0) || !(t < d0)) return; H[new Date(t).getHours()] += +x.value; D.add(dayKey(t)); });
      horasK = k; return D.size ? [H.map(v => Math.round(v / D.size)), D.size] : [];
    }catch(e){ return []; }
  }
  async function hcSync(force){
    const s = HCS(); if (!HC || !s.on) return;
    if (!force && Date.now() - HD.lastSync < 10 * 60000) return;
    HD.lastSync = Date.now();
    const now = Date.now(), d0 = new Date(); d0.setHours(0, 0, 0, 0); const start7 = d0.getTime() - 6 * 86400000;
    // 1.13: primero los entrenos y los datos del reloj, sin esperar a pasos, peso, sueño… (si una lectura tarda, no los frena)
    relojPend();
    hcWorkouts(now);
    if (S.saludVuelve) saludVolver(force);
    if (s.steps) try{
      // 2.0 · ronda 2: la primera vez se piden 28 días (para el objetivo de pasos); después, los 7 de siempre
      const guardados = typeof pasosDias === 'function' ? pasosDias(28).length : 28, desdeP = guardados < 14 ? d0.getTime() - 27 * 86400000 : start7;
      const r = await HC.queryAggregated({dataType:'steps', startDate: iso(new Date(desdeP).setHours(0, 0, 0, 0)), endDate: iso(now), bucket:'day', aggregation:'sum'});
      const todo = (r.samples || []).slice().sort((a, b) => Date.parse(a.startDate) - Date.parse(b.startDate)), arr = todo.filter(x => Date.parse(x.startDate) >= start7 - 3600000);
      if (typeof pasosPon === 'function') pasosPon(todo.map(x => ({k: dayKey(Date.parse(x.startDate) + 2 * 3600000), n: x.value})), ...(await pasosPorHora(d0.getTime())));
      const today = arr.find(x => Date.parse(x.startDate) >= d0.getTime() - 3600000 && Date.parse(x.startDate) <= d0.getTime() + 3600000);
      HD.steps = Math.round(today ? today.value : 0);
      HD.steps7 = arr.length ? Math.round(arr.reduce((a, b) => a + (b.value || 0), 0) / 7) : 0;
    }catch(e){}
    // 2.0 (batería 3) · gasto real de hoy: energía activa (reloj, pasos, entrenos) y en reposo, como en Salud y Fitness
    if (s.perm20) try{
      const q = async t => { try{ const r = await HC.queryAggregated({dataType: t, startDate: iso(d0.getTime()), endDate: iso(now), bucket: 'day', aggregation: 'sum'}); return (r.samples || []).reduce((a, x) => a + (+x.value || 0), 0); }catch(e){ return 0; } };
      const [act, basal] = await Promise.all([q('calories'), q('basalCalories')]);
      window.PF_GASTO = {act: Math.round(act), basal: Math.round(basal), at: Date.now(), dia: dayKey()};
    }catch(e){}
    if (s.weight) try{
      // 1.13 (auditoría): Health Connect da primero lo más VIEJO y corta en el límite → se pide en tramos de ≤30 días, del más nuevo al más viejo, con límite alto
      const r = {samples: await leerTramos('weight', now - 90 * 86400000, now, 1)};
      const last = (r.samples || []).filter(x => x.value > 20).sort((a, b) => Date.parse(b.startDate) - Date.parse(a.startDate))[0];
      if (last){
        HD.weight = Math.round(last.value * 10) / 10; HD.weightAt = Date.parse(last.startDate);
        const mine = S.measures.filter(m => m.peso).sort((a, b) => b.date - a.date)[0];
        if (HD.weightAt > (s.lastWeightTs || 0) && (!mine || HD.weightAt > mine.date + 60000) && (!mine || Math.abs(mine.peso - HD.weight) >= 0.05 || HD.weightAt - mine.date > 86400000)){
          S.measures.push({id: uid(), date: HD.weightAt, peso: HD.weight, src: 'hc'}); s.lastWeightTs = HD.weightAt; save();
        }
      }
    }catch(e){}
    if (s.hr) try{
      let r = {samples: await leerTramos('restingHeartRate', now - 28 * 86400000, now)};
      const L = (r.samples || []).filter(y => +y.value > 25 && +y.value < 150).sort((a, b) => Date.parse(b.startDate) - Date.parse(a.startDate));
      let x = L[0];
      if (x){ HD.hr = Math.round(x.value); HD.hrKind = 'en reposo';
        // 1.0.1: PandarIA compara el pulso en reposo de hoy con tu media (señal de cansancio, Premium)
        const prev = L.slice(1), at = Date.parse(x.startDate);
        window.PF_RHR = prev.length && now - at < 36 * 3600000 ? {last: Math.round(+x.value), avg: Math.round(prev.reduce((a, y) => a + (+y.value), 0) / prev.length), n: prev.length, at} : null; }
      else { r = {samples: await leerTramos('heartRate', now - 86400000, now, 1, 3600000)}; x = (r.samples || []).sort((a, b) => Date.parse(b.startDate) - Date.parse(a.startDate))[0]; if (x){ HD.hr = Math.round(x.value); HD.hrKind = 'última medida'; } }
    }catch(e){}
    // 1.3: sueño (minutos por noche) y variabilidad del pulso (RMSSD, ms) para la recuperación de PandarIA (Premium)
    if (s.sleep) try{
      // 1.12: en iPhone llega un tramo por fase (núcleo, profundo, REM, despierto, en cama): se suman solo las fases dormidas y se unen los solapes entre fuentes
      const r = await HC.readSamples({dataType:'sleep', startDate: iso(now - 15 * 86400000), endDate: iso(now), limit: 2000});
      const {rec, siesta} = suenoReciente(r.samples, now), L = nochesSueno(r.samples);
      HD.sleep = rec ? Math.round(rec.min) : null; HD.siesta = siesta || 0;
      const prev = L.filter(n => n !== rec && n.fin !== (rec && rec.fin) && n.min >= 120).slice(0, 14);
      window.PF_SUENO = HD.sleep != null || HD.siesta ? {last: HD.sleep || 0, siesta: HD.siesta, avg: prev.length ? Math.round(prev.reduce((a, y) => a + y.min, 0) / prev.length) : null, n: prev.length, at: rec ? rec.fin : now} : null;
    }catch(e){}
    if (s.hrv) try{
      // 1.9.5.2: 60 días, para comparar la media de 7 días con la línea base
      const r = {samples: await leerTramos('heartRateVariability', now - 60 * 86400000, now)};
      const L = (r.samples || []).filter(y => +y.value > 5 && +y.value < 300).sort((a, b) => Date.parse(b.startDate) - Date.parse(a.startDate));
      const x = L[0];
      if (x){ HD.hrv = Math.round(+x.value); const prev = L.slice(1), at = Date.parse(x.startDate);
        const L7 = L.filter(y => now - Date.parse(y.startDate) < 7 * 86400000), LB = L.filter(y => now - Date.parse(y.startDate) >= 7 * 86400000), med = A => A.length ? Math.round(A.reduce((a, y) => a + (+y.value), 0) / A.length) : null;
        // 2.0 (batería 3): estadísticas en logaritmo para el método de ±0,5 DE frente a la línea base
        const ln = A => A.map(y => Math.log(+y.value)), mean = A => A.reduce((a, b) => a + b, 0) / A.length;
        const lB = ln(LB), lb = lB.length ? mean(lB) : null, lsd = lB.length > 1 ? Math.sqrt(lB.reduce((a, b) => a + (b - lb) ** 2, 0) / (lB.length - 1)) : 0;
        window.PF_HRV = prev.length && now - at < 36 * 3600000 ? {last: Math.round(+x.value), avg: Math.round(prev.reduce((a, y) => a + (+y.value), 0) / prev.length), n: prev.length, at, m7: med(L7), n7: L7.length, base: med(LB), nb: LB.length, lm7: L7.length ? mean(ln(L7)) : null, lb, lsd} : null; }
      else { HD.hrv = null; window.PF_HRV = null; }
    }catch(e){}
  }
  // 1.13 (auditoría): lectura en tramos de como mucho 30 días (Health Connect no deja leer más de 30 días antes del permiso
  // si no hay permiso de historial), del más reciente al más viejo y con límite alto (en Android llegan primero los más viejos).
  // «basta»: parar en cuanto un tramo trae al menos esa cantidad (p. ej. el último peso). «paso»: largo de cada tramo.
  async function leerTramos(dataType, desde, hasta, basta, paso){
    const P = paso || 30 * 86400000, out = [];
    for (let b = hasta; b > desde; b -= P){
      const a = Math.max(desde, b - P);
      try{ const r = await HC.readSamples({dataType, startDate: iso(a), endDate: iso(b), limit: 1000}); out.push(...(r.samples || [])); }catch(e){}
      if (basta && out.length >= basta) break;
    }
    return out;
  }
  // 1.9 · Datos del reloj: pulso y pasos del rato que duró cada entreno (Health Connect / Salud ya los tiene con los permisos de siempre).
  // El reloj sincroniza con retraso, así que se reintenta: a los 30 s, a los 3 min y cada vez que la app sincroniza, hasta 4 veces en 24 h.
  async function relojLeer(sess){
    const t0 = sess.start, t1 = sess.end + 60000; let hrs = [], pasos = 0;
    try{ const r = await HC.readSamples({dataType:'heartRate', startDate: iso(t0), endDate: iso(t1), limit: 5000});
      hrs = (r.samples || []).filter(x => { const t = Date.parse(x.startDate); return t >= t0 - 30000 && t <= t1; }).map(x => +x.value); }catch(e){}
    // 1.13 (auditoría): teléfono y reloj (o pulsera) cuentan los mismos pasos → se suma por fuente y se usa la que más contó, no la suma de todas
    try{ const r = await HC.readSamples({dataType:'steps', startDate: iso(t0), endDate: iso(t1), limit: 2000}), por = {};
      (r.samples || []).forEach(x => { const a = Date.parse(x.startDate), b = Date.parse(x.endDate || x.startDate), v = +x.value || 0, f = x.sourceId || x.sourceName || x.source || '?';
        if (b <= a){ if (a >= t0 && a <= t1) por[f] = (por[f] || 0) + v; return; }
        const ov = Math.max(0, Math.min(b, t1) - Math.max(a, t0)); por[f] = (por[f] || 0) + v * ov / (b - a); });
      pasos = Math.max(0, ...Object.values(por)); }catch(e){}
    return {hrs, pasos};
  }
  let relojOcupado = false;
  async function relojPend(){
    const s = HCS(); window.PF_HC_ON = !!(HC && s.on && s.hr !== false);
    if (!window.PF_HC_ON || relojOcupado || typeof relojGuardar !== 'function') return;
    // 1.13: «reloj» es solo el objeto con los datos; la marca de «hecho con el Apple Watch» es relojAW. Los entrenos que
    // quedaron sin datos por la marca antigua (relojBack) se leen aunque tengan más de 24 h (Salud los guarda).
    const now = Date.now(), L = S.sessions.filter(x => !(x.reloj && typeof x.reloj === 'object') && x.end && x.start && now - x.end > 20000
      && (now - x.end < 24 * 3600000 || (x.relojBack && now - x.end < 60 * 86400000)) && (x.relojN || 0) < 4).slice(-6);
    if (!L.length) return; relojOcupado = true; let cambio = false;
    try{ for (const x of L){ const d = await relojLeer(x); relojGuardar(x.id, d.hrs, d.pasos); cambio = true; } }catch(e){}
    relojOcupado = false;
    if (cambio){ save(); const top = LAYERS.length && LAYERS[LAYERS.length - 1]; if (top && (top.t === 'summary' || top.t === 'session')) refreshTop(); }
  }
  const relojTras = () => { setTimeout(relojPend, 30000); setTimeout(relojPend, 180000); };
  try{ window.PF_HC_ON = !!(HC && HCS().on); }catch(e){}
  // ===== 1.12 · Entrenos de Salud (iPhone) y, desde la 1.13.1, de Health Connect (Android) =====
  // Los entrenos del Apple Watch u otras apps (Strava, Mi Fitness…) entran en Mi historial como cardio: cuentan para la racha,
  // los minutos de la semana, la recuperación y Mi PandarIA (salvo los escritos a mano en Salud). No cuentan para récords ni pesos.
  // Reglas para no añadir nada mal: nada de PandarIA, mínimo 5 min (10 si es «otro»), solo terminados, sin repetir (identificador
  // de Salud), si dos fuentes graban lo mismo se queda el más largo, y si coincide con un entreno de PandarIA no se duplica.
  const WK_ACT = {running:'correr', walking:'caminar', hiking:'caminar', cycling:'bici', handCycling:'bici', swimming:'nadar', swimmingPool:'nadar', swimmingOpenWater:'nadar', jumpRope:'comba', boxing:'boxeo', kickboxing:'boxeo', runningTreadmill:'correr_cinta', bikingStationary:'bici_estatica', elliptical:'eliptica', rowing:'remo_ergometro', rowingMachine:'remo_ergometro', stairClimbing:'escaladora', stairs:'escaladora', stairClimbingMachine:'escaladora', stepTraining:'stepper'};
  const WK_NOM = {traditionalStrengthTraining:['Fuerza','Strength','Força'], strengthTraining:['Fuerza','Strength','Força'], functionalStrengthTraining:['Fuerza funcional','Functional strength','Força funcional'], weightlifting:['Pesas','Weightlifting','Musculação'], coreTraining:['Core','Core','Core'], highIntensityIntervalTraining:['HIIT','HIIT','HIIT'], crossTraining:['Entreno cruzado','Cross training','Treino cruzado'], mixedCardio:['Cardio mixto','Mixed cardio','Cardio misto'], yoga:['Yoga','Yoga','Ioga'], pilates:['Pilates','Pilates','Pilates'], flexibility:['Flexibilidad','Flexibility','Flexibilidade'], dance:['Baile','Dance','Dança'], cardioDance:['Baile','Dance','Dança'], socialDance:['Baile','Dance','Dança'], soccer:['Fútbol','Soccer','Futebol'], basketball:['Básquet','Basketball','Basquete'], tennis:['Tenis','Tennis','Tênis'], volleyball:['Vóley','Volleyball','Vôlei'], martialArts:['Artes marciales','Martial arts','Artes marciais'], climbing:['Escalada','Climbing','Escalada'], other:['Entreno','Workout','Treino']};
  const WK_FUERA = {transition:1, preparationAndRecovery:1, cooldown:1, mindAndBody:1, meditation:1, guidedBreathing:1};
  const wkNombre = t => { if (WK_ACT[t] && typeof cardioActN === 'function') return cardioActN(WK_ACT[t]); const n = WK_NOM[t] || WK_NOM.other; return tx(n[0], n[1], {pt:n[2]}); };
  const wkSolapa = (a, b) => Math.max(0, Math.min(a.fin, b.fin) - Math.max(a.ini, b.ini)) / Math.max(1, Math.min(a.fin - a.ini, b.fin - b.ini));
  function wkFiltrar(L, now){
    const out = [];
    (L || []).forEach(w => { const ini = Date.parse(w.startDate), fin = Date.parse(w.endDate), dur = (fin - ini) / 1000;
      if (!(fin > ini) || fin > now + 60000) return;
      if (/pandaria/i.test(w.sourceId || '') || /pandaria/i.test(w.sourceName || '')) return;
      if (WK_FUERA[w.workoutType]) return;
      if (dur < (WK_ACT[w.workoutType] || (WK_NOM[w.workoutType] && w.workoutType !== 'other') ? 300 : 600)) return;
      out.push({w: Object.assign({}, w, {sourceName: nombreOrigen(w)}), ini, fin, dur}); });
    out.sort((a, b) => b.dur - a.dur);
    const keep = []; out.forEach(c => { if (!keep.some(k => wkSolapa(k, c) > 0.5)) keep.push(c); });
    return keep.sort((a, b) => a.ini - b.ini);
  }
  function wkSesion(c, hrAvg){
    const w = c.w, act = WK_ACT[w.workoutType] || 'otro', age = +(S.profile || {}).age || 30;
    const pct = hrAvg ? hrAvg / (220 - age) : null, int = pct == null ? 'moderada' : pct < 0.64 ? 'suave' : pct < 0.77 ? 'moderada' : 'fuerte';
    const a = typeof cardioAct === 'function' ? cardioAct(act) : {}, work = Math.round(c.dur), md = w.metadata || {};
    // Escrito a mano: en iPhone lo marca Salud; en Android, Health Connect (método de registro 3 = entrada manual)
    const manual = /^(1|true|yes)$/i.test(String(md.HKWasUserEntered || md.HKMetadataKeyWasUserEntered || '')) || String(md.recordingMethod) === '3';
    const exOk = act !== 'otro' && a.ex && typeof getEx === 'function' && getEx(a.ex);
    return {id: 'hk-' + (w.platformId || c.ini), routineId: '__cardio', routineName: wkNombre(w.workoutType) + ' · ' + (w.sourceName || ORIGEN()), start: c.ini, end: c.fin,
      intensity: typeof CARDIO_INT !== 'undefined' && CARDIO_INT[int] ? CARDIO_INT[int].v : 6, items: exOk ? [{exId: a.ex, note: '', sets: [{t: 'n', time: work, reps: null, kg: null, done: true}]}] : [], prs: [], vol: 0,
      cardio: {act, int, work}, ext: {src: 'salud', fuente: w.sourceName || '', tipo: w.workoutType, kcal: w.totalEnergyBurned != null ? Math.round(w.totalEnergyBurned) : null,
        dist: w.totalDistance != null ? Math.round(w.totalDistance) : null, pid: w.platformId || '', manual, hr: hrAvg ? Math.round(hrAvg) : null}};
  }
  // Añade los candidatos a S.sessions (en orden de fecha). Devuelve cuántos entraron.
  async function wkImportar(cands){
    const vistos = new Set(S.hkVistos || []); let n = 0;
    for (const c of cands){
      const pid = c.w.platformId || String(c.ini); if (vistos.has(pid)) continue; vistos.add(pid);
      const ya = S.sessions.find(x => x.start && x.end && wkSolapa({ini: x.start, fin: x.end}, c) > 0.5);
      if (ya){ if (!ya.ext && !ya.hk) ya.hk = {fuente: c.w.sourceName || '', kcal: c.w.totalEnergyBurned != null ? Math.round(c.w.totalEnergyBurned) : null}; continue; }
      let hr = null;
      try{ const r = await HC.readSamples({dataType: 'heartRate', startDate: iso(c.ini), endDate: iso(c.fin), limit: 3000}); const v = (r.samples || []).map(x => +x.value).filter(x => x > 30 && x < 230); if (v.length >= 3) hr = v.reduce((a, b) => a + b, 0) / v.length; }catch(e){}
      const ses = wkSesion(c, hr); let i = S.sessions.length; while (i > 0 && (S.sessions[i - 1].end || 0) > ses.end) i--;
      S.sessions.splice(i, 0, ses); n++;
    }
    S.hkVistos = [...vistos].slice(-1500);
    return n;
  }
  let wkOcupado = false, wkPreguntando = false;
  // Si Salud no contesta, no se queda bloqueado para siempre
  const conLimite = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('tiempo')), ms))]);
  async function hcWorkouts(now){
    const s = HCS(); if (!HC || !s.on || !s.wk || !s.wkPerm || wkOcupado) return;
    let dias = 14;
    // 1.13 · arreglo: a quien se le perdió la fecha «desde» (fallo de HCS) no le entraba ningún entreno nuevo.
    // Si ya respondió el aviso (hay entrenos vistos), se recupera lo de los últimos 30 días que no estaba; si no, se le pregunta.
    if (!s.wkDesde){
      if ((S.hkVistos || []).length){ s.wkDesde = now - 30 * 86400000; dias = 30; save(); }
      else { wkPrimera(); return; }
    }
    wkOcupado = true;
    try{
      // 1.13.2 (auditoría de 500, 10 dic): se busca desde la última vez que se miró (con 2 días de margen), no solo los últimos
      // 14 días: quien no abría la app unos meses perdía para siempre los entrenos de antes de esos 14 días
      const desde = Math.max(s.wkDesde, Math.min(now - dias * 86400000, (s.wkUlt || now) - 2 * 86400000));
      const r = await conLimite(HC.queryWorkouts({startDate: iso(desde), endDate: iso(now), limit: 300, ascending: true}), 25000);
      const n = await wkImportar(wkFiltrar(r.workouts, now).filter(c => c.ini >= s.wkDesde));
      // con 300 resultados puede quedar más: la próxima vez sigue desde el último que llegó
      const L = r.workouts || [], ult = L.length >= 300 ? Date.parse(L[L.length - 1].endDate || L[L.length - 1].startDate) : now;
      s.wkUlt = isFinite(ult) && ult > 0 ? ult : now;
      if (n){ save(); const o = ORIGEN(); toast(n === 1 ? tx(`Se añadió 1 entreno de ${o} a Mi historial`,`1 workout from ${o} was added to My history`,{pt:`1 treino do ${o} foi adicionado ao Meu histórico`}) : tx(`Se añadieron ${n} entrenos de ${o} a Mi historial`,`${n} workouts from ${o} were added to My history`,{pt:`${n} treinos do ${o} foram adicionados ao Meu histórico`})); render.keep = true; render(); }
      else save();
    }catch(e){}
    wkOcupado = false;
  }
  // La primera vez: ofrece los últimos 30 días para que no entre todo el historial sin preguntar
  async function wkPrimera(){
    const s0 = HCS(), now = Date.now(); if (!HC || !s0.on || !s0.wkPerm || s0.wkDesde || wkPreguntando) return;
    wkPreguntando = true;   // una sola pregunta a la vez (si no, cada sincronización abría otra)
    let C = [];
    try{ const r = await conLimite(HC.queryWorkouts({startDate: iso(now - 30 * 86400000), endDate: iso(now), limit: 300, ascending: true}), 25000); C = wkFiltrar(r.workouts, now); }catch(e){ wkPreguntando = false; return; }
    const vistos = new Set(S.hkVistos || []); C = C.filter(c => !vistos.has(c.w.platformId || String(c.ini)));
    // Siempre sobre el objeto de ajustes actual (HCS()), nunca sobre una copia guardada antes de preguntar
    const s = () => HCS();
    if (!C.length){ s().wkDesde = now - 30 * 86400000; save(); wkPreguntando = false; return; }
    const fila = c => `<li style="margin:0 0 6px">${esc(wkNombre(c.w.workoutType))} · ${esc(c.w.sourceName || '')} · ${fmtDate(c.ini)} · ${Math.round(c.dur / 60)} min</li>`;
    const o = ORIGEN(), apps = IOS ? tx('Apple Watch u otras apps','Apple Watch or other apps',{pt:'Apple Watch ou outros apps'}) : tx('Samsung Health, Strava u otras apps','Samsung Health, Strava or other apps',{pt:'Samsung Health, Strava ou outros apps'});
    confirmBox({title: tx(`Tus entrenos de ${o}`,`Your workouts from ${o}`,{pt:`Seus treinos do ${o}`}),
      text: tx(`Encontramos ${C.length} ${C.length === 1 ? 'entreno' : 'entrenos'} de los últimos 30 días (${apps}). ¿Los añadimos a Mi historial?`,`We found ${C.length} ${C.length === 1 ? 'workout' : 'workouts'} from the last 30 days (${apps}). Add them to My history?`,{pt:`Encontramos ${C.length} ${C.length === 1 ? 'treino' : 'treinos'} dos últimos 30 dias (${apps}). Adicionamos ao Meu histórico?`}) + `<ul class="sm" style="margin:10px 0 0;padding-left:18px;max-height:200px;overflow:auto">${C.slice(-20).map(fila).join('')}</ul>`,
      okText: tx('Añadirlos','Add them',{pt:'Adicionar'}), ok: async () => { s().wkDesde = now - 30 * 86400000; save(); const n = await wkImportar(C); save(); wkPreguntando = false; toast(tx(`Se añadieron ${n} entrenos`,`${n} workouts added`,{pt:`${n} treinos adicionados`})); render.keep = true; render(); },
      noText: tx('Solo desde hoy','Only from today',{pt:'Só a partir de hoje'}), no: () => { s().wkDesde = now; S.hkVistos = [...new Set([...(S.hkVistos || []), ...C.map(c => c.w.platformId || String(c.ini))])].slice(-1500); save(); wkPreguntando = false; }});
  }
  // Para quien ya tenía Salud conectada: pide el permiso de entrenos
  // 1.13.1: en Android, antes del permiso, el aviso destacado (ya incluye los entrenos); si no da el permiso, no se activa
  A.hcWkActivar = () => hcAviso(async () => { const s = HCS(); const falta = () => toast(tx(`Falta el permiso de entrenos en ${ORIGEN()}`,`Missing workouts permission in ${ORIGEN()}`,{pt:`Falta a permissão de treinos no ${ORIGEN()}`}));
    try{ const st = await HC.requestAuthorization({read: HC_READ_WK, write: HC_WRITE}); if (!wkConcedido(st)){ falta(); refreshHc(); return; } s.wkPerm = true; s.wk = true; save(); refreshHc(); wkPrimera(); }catch(e){ falta(); } });
  window.PF_wk = {wkFiltrar, wkSesion, wkImportar, wkPrimera, hcWorkouts};
  /* ---------- 13b. 2.0 · Copia general del iPhone (iCloud) sin lo leído de Salud (norma 5.1.3 de Apple; aprobado por Eddy, 25 dic) ----------
     En el teléfono no cambia nada: la app guarda y lee todo donde siempre. Lo que cambia es qué entra en la copia que Apple hace del iPhone:
     - se escribe una copia aparte («nube/copia.a» y «.b», en Library) con todos los datos MENOS lo que se leyó de Salud;
     - solo cuando esa copia está escrita y comprobada, lo demás (que sí lleva datos de Salud) se marca para que iCloud no lo copie. Si no se
       pudo escribir ninguna, no se marca nada y la copia del iPhone sigue como siempre: nadie se queda sin copia.
     Al restaurar en otro iPhone, la app encuentra solo esa copia, abre con ella y vuelve a leer de Salud lo que faltaba (S.saludVuelve lleva la
     lista de lo que falta: identificadores y fechas, nunca valores). En Android no aplica: sigue la copia de Google como hasta ahora. */
  const NUBE = ['nube/copia.a', 'nube/copia.b'], NUBE_L = ['WebKit', 'datos', 'anterior', 'antes', 'cuaderno'];
  const obj = x => x && typeof x === 'object' && !Array.isArray(x);
  const SAL_EXT = ['id','routineId','routineName','start','end','intensity','items','prs','vol','cardio','ext'];
  // Quita de D (una copia suelta, nunca S) lo leído de Salud y apunta en D.saludVuelve qué hay que volver a leer
  function nubeSepara(D){
    const V = obj(D.saludVuelve) ? D.saludVuelve : {v: 1}; ['ses', 'med', 'dias'].forEach(k => { if (!obj(V[k])) V[k] = {}; });
    if (Array.isArray(D.sessions)) D.sessions = D.sessions.filter(x => {
      if (!obj(x)) return true;
      if (obj(x.ext) && x.ext.src === 'salud'){ const pid = x.ext.pid || String(x.start), e = {ini: x.start};
        for (const k of Object.keys(x)) if (!SAL_EXT.includes(k) && !['reloj', 'relojDatos', 'hk', 'relojN', 'relojBack', 'relojVuelve'].includes(k)) (e.x = e.x || {})[k] = x[k];
        V.ses[pid] = e; return false; }
      const f = (obj(x.reloj) ? 1 : 0) | (obj(x.relojDatos) ? 2 : 0); if (f) x.relojVuelve = (+x.relojVuelve || 0) | f;
      if (obj(x.reloj)) delete x.reloj; delete x.relojDatos; delete x.hk; return true; });
    if (Array.isArray(D.measures)) D.measures = D.measures.filter(m => {
      if (!obj(m) || m.src !== 'hc') return true;
      const e = {id: m.id}; if (m.tReg) e.tReg = m.tReg; V.med[m.date] = e;
      const otros = Object.keys(m).some(k => !['id', 'date', 'peso', 'src', 'tReg'].includes(k) && m[k] != null && m[k] !== ''); if (otros){ e.con = 1; delete m.peso; delete m.src; } return otros; });
    if (obj(D.diaLog)) for (const k of Object.keys(D.diaLog)){ const d = D.diaLog[k]; if (!obj(d)) continue; let f = V.dias[k] || '';
      [['su', 's'], ['rhr', 'r'], ['hrv', 'h']].forEach(([c, l]) => { if (d[c] != null){ if (!f.includes(l)) f += l; delete d[c]; } }); if (f) V.dias[k] = f; }
    const P = D.pasos; if (obj(P)){ const ds = Object.keys(obj(P.d) ? P.d : {}).sort();
      if (ds.length){ V.pasos = Math.max(+V.pasos || 0, ds.length); V.pasosDe = V.pasosDe && V.pasosDe < ds[0] ? V.pasosDe : ds[0]; }
      delete P.d; delete P.hr; delete P.hn; delete P.hoy;
      if (obj(P.s)) for (const k of Object.keys(P.s)){ const l = obj(D.diaLog) && D.diaLog[k]; if (!(l && l.ck && l.ck.sleep === 0)) delete P.s[k]; } }
    // lo que el cuaderno aprendió a partir del sueño y los pasos: se vuelve a aprender solo con los datos
    const C = D.cuaderno; if (obj(C) && obj(C.items)){ let q = false; for (const k of Object.keys(C.items)) if (/^(sueno|pasos)/.test((C.items[k] || {}).tipo || k)){ delete C.items[k]; q = true; } if (q && C.h) try{ cuadSellar(C); }catch(e){} }
    if (Object.keys(V.ses).length || Object.keys(V.med).length || Object.keys(V.dias).length || V.pasos || (D.sessions || []).some(x => x && x.relojVuelve)) D.saludVuelve = V; else delete D.saludVuelve;
    return D;
  }
  // Las otras claves pequeñas de la app (que ya tuvo suscripción, avisos vistos…), que iban en la misma carpeta. Nunca copias de los datos.
  function nubeClaves(){ const o = {}; try{ for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (!/^(pf-|pandaria-)/.test(k) || k.startsWith(KEY) || /^pandaria-fit-antes-/.test(k) || k === 'pandaria-fit-clima') continue;
      const v = localStorage.getItem(k); if (v && v.length < 20000) o[k] = v; } }catch(e){} return o; }
  const nubeLeer1 = t => { if (typeof t !== 'string') return null; const i = t.lastIndexOf('\n'); if (i < 0 || almSuma(t.slice(0, i)) !== t.slice(i + 1)) return null; try{ const o = JSON.parse(t.slice(0, i)); return o && o.d && Array.isArray(o.d.sessions) && Array.isArray(o.d.routines) ? o : null; }catch(e){ return null; } };
  const nubeFS = n => FS.readFile({path: n, directory: 'LIBRARY', encoding: 'utf8'}).then(r => typeof r.data === 'string' ? r.data : null).catch(() => null);
  async function nubeLeer(){ const L = []; for (const n of NUBE){ const o = nubeLeer1(await nubeFS(n)); if (o) L.push({o, n}); } return L.sort((a, b) => (+b.o.gen || 0) - (+a.o.gen || 0))[0] || null; }
  let nubeT = null, nubeCola = Promise.resolve(), nubeUlt = '', nubeEst = null, nubeAl = 0;
  async function nubeMarcar(fuera){ const W = P('PandaWidgets'); if (!W || !W.copiaNube) return;
    const L = NUBE_L.map(p => ({b: 'L', p})); [BACKUP, BACKUP_PREV, ANTES20].forEach(p => L.push({b: 'D', p}));
    try{ const r = await FS.readdir({path: '', directory: 'DATA'}); (r.files || []).forEach(f => { const n = typeof f === 'string' ? f : f.name; if (/^pandaria-antes-v[\w.-]+\.json$/.test(n || '') && n !== ANTES20) L.push({b: 'D', p: n}); }); }catch(e){}
    await W.copiaNube({fuera: !!fuera, rutas: L}); }
  function nubeHacer(){ if (!IOS || !FS) return Promise.resolve(false); clearTimeout(nubeT); nubeT = null;
    nubeCola = nubeCola.catch(() => {}).then(async () => {
      if (window.PF_RECARGANDO || window.PF_DANADO || !S || !S.settings || !S.settings.onboarded) return false;
      let bien = false;
      try{
        if (!nubeEst) nubeEst = (await nubeLeer()) || {n: NUBE[1], o: {gen: 0}, nada: true};
        if (typeof window.fotosListo === 'function') await window.fotosListo();
        const d = nubeSepara(JSON.parse(window.datosCompletosJSON())), cuerpo = JSON.stringify({ls: nubeClaves(), d});
        if (cuerpo !== nubeUlt){ const gen = (+nubeEst.o.gen || 0) + 1, j = '{"v":1,"gen":' + gen + ',"t":' + Date.now() + ',' + cuerpo.slice(1), txt = j + '\n' + almSuma(j), n = nubeEst.n === NUBE[0] ? NUBE[1] : NUBE[0];
          await FS.writeFile({path: n, directory: 'LIBRARY', encoding: 'utf8', data: txt, recursive: true});
          if (await nubeFS(n) !== txt) throw new Error('no se pudo comprobar');
          nubeEst = {n, o: {gen}}; nubeUlt = cuerpo; }
        bien = true; nubeAl = Date.now();
      }catch(e){ almDiag('copia para la nube: ' + (e && e.message)); }
      // sin ninguna copia buena no se aparta nada: la copia del iPhone sigue llevándolo todo, como antes
      try{ await nubeMarcar(bien || !!(nubeEst && !nubeEst.nada)); }catch(e){ almDiag('marcar para la nube: ' + (e && e.message)); }
      return bien; });
    return nubeCola; }
  if (IOS && FS) window.PF_nube = { separa: nubeSepara, leer: nubeLeer, hacer: nubeHacer,
    // nunca en mitad de un entreno (con años de datos y fotos se notaría un tirón): espera a que termine o a que la app pase a segundo plano
    pedir: () => { if (nubeT) return; nubeT = setTimeout(() => { nubeT = null; if (S && S.active) window.PF_nube.pedir(); else nubeHacer(); }, nubeAl ? 5 * 60000 : 15000); },
    borrar: async () => { clearTimeout(nubeT); nubeT = null; await nubeCola.catch(() => {}); for (const n of NUBE) try{ await FS.deleteFile({path: n, directory: 'LIBRARY'}); }catch(e){} nubeUlt = ''; nubeEst = null; try{ await nubeMarcar(false); }catch(e){} },
    recuperar: async poner => { const r = await nubeLeer(); if (!r) return false; const D = r.o.d; if (obj(D.saludVuelve)){ D.saludVuelve.r = Date.now(); D.saludVuelve.pide = 1;  }
      try{ const c = D.settings && D.settings.cloud; if (c && obj(c.hist)){ c.histV = 0; Object.keys(c.hist).forEach(y => { if (c.hist[y]){ c.hist[y].s = ''; delete c.hist[y].mio; } }); } }catch(e){}
      for (const k of Object.keys(r.o.ls || {})) try{ if (localStorage.getItem(k) == null) localStorage.setItem(k, r.o.ls[k]); }catch(e){}
      return poner(JSON.stringify(D)); } };
  // Vuelve a leer de Salud lo que no iba en la copia. Cada cosa sale de la lista cuando llega; lo que tarde (Salud puede tardar días en
  // bajar de iCloud) se vuelve a buscar cada 6 horas, hasta 60 días. Nunca quita ni cambia nada que la app ya tenga.
  let volverOcupado = false;
  async function saludVolver(ya){
    const V = S.saludVuelve, s = HCS(); if (!IOS || !HC || !s.on || !obj(V) || V.pide || volverOcupado) return;
    const now = Date.now(); if (!ya && now - (+V.ult || 0) < 6 * 3600000) return; volverOcupado = true; let cambio = false;
    const vale = () => S.saludVuelve === V;   // si mientras tanto se borraron o importaron datos, no se toca nada
    ['ses', 'med', 'dias'].forEach(k => { if (!obj(V[k])) V[k] = {}; });
    const kT = k => new Date(k + 'T12:00').getTime();
    try{
      // entrenos de otras apps
      if (Object.keys(V.ses).length && s.wk){
        const pend = V.ses; let a = Math.min(...Object.values(pend).map(x => +x.ini || now)) - 86400000;
        for (let i = 0; i < 40 && a < now; i++){
          const r = await conLimite(HC.queryWorkouts({startDate: iso(a), endDate: iso(now), limit: 300, ascending: true}), 25000), L = r.workouts || [];
          for (const w of L){ const ini = Date.parse(w.startDate), fin = Date.parse(w.endDate), pid = w.platformId || String(ini), e = pend[pid]; if (!e || !(fin > ini)) continue;
            const c = {w: Object.assign({}, w, {sourceName: nombreOrigen(w)}), ini, fin, dur: (fin - ini) / 1000};
            let hr = null; try{ const q = await HC.readSamples({dataType: 'heartRate', startDate: iso(ini), endDate: iso(fin), limit: 3000}), v = (q.samples || []).map(x => +x.value).filter(x => x > 30 && x < 230); if (v.length >= 3) hr = v.reduce((m, x) => m + x, 0) / v.length; }catch(_){}
            if (!vale()) return;
            const ses = Object.assign(wkSesion(c, hr), e.x || {}); delete pend[pid]; cambio = true;
            if (S.sessions.some(x => x && (x.id === ses.id || (x.start && x.end && wkSolapa({ini: x.start, fin: x.end}, c) > 0.5)))) continue;
            let n = S.sessions.length; while (n > 0 && ((S.sessions[n - 1] || {}).end || 0) > ses.end) n--; S.sessions.splice(n, 0, ses); }
          if (L.length < 300 || !Object.keys(pend).length) break;
          const u = Date.parse(L[L.length - 1].startDate); if (!(u > a)) break; a = u; } }
      // pesos
      if (Object.keys(V.med).length && s.weight){ const ks = Object.keys(V.med).map(Number).filter(x => x > 0).sort((x, y) => x - y);
        if (ks.length){ const L = await leerTramos('weight', ks[0] - 60000, Math.min(now, ks[ks.length - 1] + 60000)); if (!vale()) return;
          L.forEach(y => { const t = Date.parse(y.startDate), e = V.med[t]; if (!e || !(+y.value > 20)) return; const peso = Math.round(+y.value * 10) / 10; delete V.med[t]; cambio = true;
            const ya1 = S.measures.find(m => m && m.id === e.id); if (ya1){ if (e.con && ya1.peso == null){ ya1.peso = peso; ya1.src = 'hc'; } return; }
            const m = {id: e.id || uid(), date: t, peso, src: 'hc'}; if (e.tReg) m.tReg = e.tReg;
            let n = S.measures.length; while (n > 0 && ((S.measures[n - 1] || {}).date || 0) > t) n--; S.measures.splice(n, 0, m); }); } }
      // sueño, pulso en reposo y variabilidad de cada día
      { const ks = Object.keys(V.dias).filter(k => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort();
        if (ks.length){ const a = kT(ks[0]) - 36 * 3600000, b = Math.min(now, kT(ks[ks.length - 1]) + 12 * 3600000), por = {}; const hay = l => ks.some(k => V.dias[k].includes(l));
          const pon = (k, c, v) => { (por[k] = por[k] || {})[c] = v; };
          if (s.sleep && hay('s')) nochesSueno(await leerTramos('sleep', a, b, 0, 5 * 86400000)).forEach(n => { const k = dayKey(n.fin); if (!por[k] || por[k].su == null || n.min > por[k].su) pon(k, 'su', Math.round(n.min)); });
          const ult = async (tipo, c, lo, hi) => (await leerTramos(tipo, a, b)).filter(y => +y.value > lo && +y.value < hi).sort((x, y) => Date.parse(x.startDate) - Date.parse(y.startDate)).forEach(y => pon(dayKey(Date.parse(y.startDate)), c, Math.round(+y.value)));
          if (s.hr && hay('r')) await ult('restingHeartRate', 'rhr', 25, 150); if (s.hrv && hay('h')) await ult('heartRateVariability', 'hrv', 5, 300);
          if (!vale()) return; const Kh = kb('conexion.sueno').horas * 60;
          ks.forEach(k => { let f = V.dias[k]; [['su', 's'], ['rhr', 'r'], ['hrv', 'h']].forEach(([c, l]) => { if (!f.includes(l) || !por[k] || por[k][c] == null) return; S.diaLog = S.diaLog || {}; const d = S.diaLog[k] = S.diaLog[k] || {}; if (d[c] == null) d[c] = por[k][c]; f = f.replace(l, ''); cambio = true;
              if (c === 'su' && d.su < Kh && S.pasos){ pasosS().s[k] = 1; } }); if (f) V.dias[k] = f; else delete V.dias[k]; }); } }
      // pasos de cada día
      if (V.pasos && s.steps && V.pasosDe){ const r = await HC.queryAggregated({dataType: 'steps', startDate: iso(new Date(V.pasosDe + 'T00:00').getTime()), endDate: iso(now), bucket: 'day', aggregation: 'sum'}); if (!vale()) return;
        const L = (r.samples || []).map(x => ({k: dayKey(Date.parse(x.startDate) + 2 * 3600000), n: x.value})).filter(x => x.n > 0); if (L.length) pasosPon(L);
        if (L.filter(x => x.k >= V.pasosDe).length >= V.pasos * 0.9){ delete V.pasos; delete V.pasosDe; cambio = true; } }
      // pulso, pasos y calorías del reloj en los entrenos propios
      if (s.hr !== false){ const L = S.sessions.filter(x => x && x.relojVuelve && x.start && x.end).slice(-800).reverse();
        for (const x of L){ const f = +x.relojVuelve, d = await relojLeer(x); if (!vale()) return; if (!d.hrs.length && !d.pasos) continue; cambio = true;
          if ((f & 1) && !obj(x.reloj)) relojGuardar(x.id, d.hrs, d.pasos);
          if ((f & 2) && !obj(x.relojDatos)){ const o = {}; if (d.hrs.length) o.pulso = Math.round(d.hrs.reduce((m, y) => m + y, 0) / d.hrs.length);
            try{ const r = await HC.queryWorkouts({startDate: iso(x.start - 600000), endDate: iso(x.end + 600000), limit: 20, ascending: true}); const w = (r.workouts || []).find(y => /pandaria/i.test((y.sourceId || '') + (y.sourceName || '')) && +y.totalEnergyBurned > 0 && wkSolapa({ini: x.start, fin: x.end}, {ini: Date.parse(y.startDate), fin: Date.parse(y.endDate)}) > 0.5); if (w) o.kcal = Math.round(+w.totalEnergyBurned); }catch(_){}
            if (Object.keys(o).length) x.relojDatos = o; }
          delete x.relojVuelve; } }
    }catch(e){} finally{ volverOcupado = false; }
    if (!vale()) return;
    V.ult = now; volverCierra(V, now, cambio);
  }
  function volverCierra(V, now, cambio){
    const n = k => obj(V[k]) ? Object.keys(V[k]).length : 0, falta = n('ses') + n('med') + n('dias') + (V.pasos ? 1 : 0) + (S.sessions.some(x => x && x.relojVuelve) ? 1 : 0);
    if (!falta || (V.r && now - V.r > 60 * 86400000)){ delete S.saludVuelve; S.sessions.forEach(x => { if (x) delete x.relojVuelve; }); }
    save(); if (cambio){ PF_DV++; setTimeout(() => { try{ cuadTalVez(); }catch(e){} }, 1500); render.keep = true; render(); }
  }
  // Lo que falta, desde una copia completa de la persona (la de su Google Drive). index.html la llama ANTES de subir nada a Drive: así una
  // copia sin lo de Salud nunca pisa a una que sí lo lleva. Solo añade lo que está en la lista; lo que la app ya tiene no se toca.
  window.PF_saludDeCopia = E => {
    const V = S.saludVuelve; if (!obj(V) || !obj(E)) return 0; let n = 0; ['ses', 'med', 'dias'].forEach(k => { if (!obj(V[k])) V[k] = {}; });
    const cp = x => JSON.parse(JSON.stringify(x));
    (Array.isArray(E.sessions) ? E.sessions : []).forEach(x => { if (!obj(x)) return;
      if (obj(x.ext) && x.ext.src === 'salud'){ const pid = x.ext.pid || String(x.start); if (!V.ses[pid]) return; delete V.ses[pid]; n++;
        if (S.sessions.some(y => y && (y.id === x.id || (y.start && y.end && x.end > x.start && wkSolapa({ini: y.start, fin: y.end}, {ini: x.start, fin: x.end}) > 0.5)))) return;
        let i = S.sessions.length; while (i > 0 && ((S.sessions[i - 1] || {}).end || 0) > x.end) i--; S.sessions.splice(i, 0, cp(x)); return; }
      const y = (obj(x.reloj) || obj(x.relojDatos)) && x.id && S.sessions.find(z => z && z.id === x.id && z.relojVuelve); if (!y) return; let f = +y.relojVuelve;
      if (obj(x.reloj) && !obj(y.reloj)) y.reloj = cp(x.reloj); if (obj(x.relojDatos) && !obj(y.relojDatos)) y.relojDatos = cp(x.relojDatos); if (obj(x.hk) && !y.hk) y.hk = cp(x.hk);
      if (obj(y.reloj)) f &= ~1; if (obj(y.relojDatos)) f &= ~2; if (f) y.relojVuelve = f; else delete y.relojVuelve; n++; });
    (Array.isArray(E.measures) ? E.measures : []).forEach(m => { const e = obj(m) && m.src === 'hc' && V.med[m.date]; if (!e || !(+m.peso > 0)) return; delete V.med[m.date]; n++;
      const y = S.measures.find(z => z && z.id === m.id); if (y){ if (e.con && y.peso == null){ y.peso = m.peso; y.src = 'hc'; } return; }
      let i = S.measures.length; while (i > 0 && ((S.measures[i - 1] || {}).date || 0) > m.date) i--; S.measures.splice(i, 0, cp(m)); });
    if (obj(E.diaLog)) for (const k of Object.keys(V.dias)){ const d0 = E.diaLog[k]; if (!obj(d0)) continue; let f = V.dias[k]; [['su', 's'], ['rhr', 'r'], ['hrv', 'h']].forEach(([c, l]) => { if (!f.includes(l) || d0[c] == null) return; S.diaLog = S.diaLog || {}; const d = S.diaLog[k] = S.diaLog[k] || {}; if (d[c] == null) d[c] = d0[c]; f = f.replace(l, ''); n++; }); if (f) V.dias[k] = f; else delete V.dias[k]; }
    if (obj(E.pasos) && obj(E.pasos.d)){ const P = pasosS(); let c = 0; for (const k of Object.keys(E.pasos.d)) if (/^\d{4}-\d{2}-\d{2}$/.test(k) && +E.pasos.d[k] > (+P.d[k] || 0)){ P.d[k] = +E.pasos.d[k]; c++; }
      if (obj(E.pasos.s)) for (const k of Object.keys(E.pasos.s)) if (!P.s[k]) P.s[k] = E.pasos.s[k]; if (!Array.isArray(P.hr) && Array.isArray(E.pasos.hr)){ P.hr = cp(E.pasos.hr); P.hn = E.pasos.hn; }
      n += c; if (V.pasos && Object.keys(P.d).length >= V.pasos * 0.9){ delete V.pasos; delete V.pasosDe; } }
    volverCierra(V, Date.now(), n > 0); return n;
  };
  window.PF_saludVolver = saludVolver;
  // La primera vez que se abre tras restaurar el iPhone: se explica y se pide conectar Salud (el permiso no viaja en la copia)
  function saludVuelvePide(){
    const V = S && S.saludVuelve; if (!IOS || !obj(V) || !V.pide || !S.settings.onboarded) return;
    if (!V.drive){ V.drive = 1; let ya = false; const sigue = () => { if (!ya){ ya = true; saludVuelvePide(); } }; setTimeout(sigue, 20000);   // primero, su copia de Google Drive (si la usa): quizá ya lo trae todo
      try{ if (typeof cloudSaludTraer === 'function'){ cloudSaludTraer().then(sigue, sigue); return; } }catch(e){} }
    if (LAYERS.length || MODALS.length || S.active){ setTimeout(saludVuelvePide, 5000); return; }
    confirmBox({title: tx('Tus datos ya están aquí', 'Your data is here', {pt: 'Seus dados já estão aqui'}),
      text: tx('Solo falta lo que PandarIA leyó de Salud: pasos, sueño, pulso, pesos y entrenos de otras apps. Por las normas de Apple, eso no va en la copia de iCloud. Conecta Salud y lo volvemos a leer.', 'Only what PandarIA read from Health is missing: steps, sleep, heart rate, weights and workouts from other apps. Under Apple rules, that does not go in the iCloud backup. Connect Health and we will read it again.', {pt: 'Só falta o que o PandarIA leu do Saúde: passos, sono, frequência cardíaca, pesos e treinos de outros apps. Pelas regras da Apple, isso não vai na cópia do iCloud. Conecte o Saúde e vamos ler de novo.'}),
      okText: tx('Conectar Salud', 'Connect Health', {pt: 'Conectar o Saúde'}), ok: () => hcPedir(),
      noText: tx('Ahora no', 'Not now', {pt: 'Agora não'}), no: () => { const v = S.saludVuelve; if (v) delete v.pide; HCS().on = false; save(); }});
  }
  setTimeout(saludVuelvePide, 3000);
  function refreshHc(){ if (LAYERS.length && LAYERS[LAYERS.length - 1].t === 'hcMenu') refreshTop(); else { render.keep = true; render(); } }
  // Escribir entrenos en Salud / Health Connect (Premium).
  // 1.13: en iPhone se guarda como ENTRENO de Salud (tipo, duración y calorías estimadas), no solo como calorías sueltas.
  // 1.13.1: en Android, si dio el permiso de entrenos, también como SESIÓN DE EJERCICIO de Health Connect (tipo, hora, duración y nombre),
  // y las calorías activas estimadas aparte, como antes (Health Connect las guarda en otro registro). Sin ese permiso, solo las calorías.
  // Si lo midió el Apple Watch, el reloj ya lo guardó con su pulso y sus calorías reales: aquí no se escribe nada.
  const PFW = IOS ? P('PFWatch') : null;
  const TIPO_SALUD = {caminar:'caminar', cinta_inclinada:'caminar', correr:'correr', correr_cinta:'correr', cinta_curva:'correr', bici:'bici', bici_estatica:'bici', spinning:'bici',
    bici_reclinada:'bici', air_bike:'bici', nadar:'nadar', eliptica:'eliptica', arc_trainer:'eliptica', remo_ergometro:'remo', escaladora:'escaladora', stepper:'escaladora', versaclimber:'escaladora', boxeo:'boxeo'};
  // Tipos de Health Connect (nombres del complemento; scripts/parche-health.mjs los pasa a EXERCISE_TYPE_*)
  const TIPO_HC = {fuerza:'strengthTraining', correr:'running', caminar:'walking', bici:'cycling', nadar:'swimmingPool', eliptica:'elliptical', remo:'rowingMachine',
    escaladora:'stairClimbingMachine', boxeo:'boxing', yoga:'yoga', movilidad:'stretching', core:'coreTraining', hiit:'highIntensityIntervalTraining', cardio:'other'};
  const tipoSalud = x => x.routineId === '__cardio' ? (TIPO_SALUD[(x.cardio || {}).act] || 'cardio')
    : x.routineId === '__int' ? (({yoga:'yoga', movilidad:'movilidad', estira:'movilidad', core:'core'})[(x.mp || {}).k] || 'hiit') : 'fuerza';
  function guardarEnSalud(sess){
    const s = HCS();
    if (!HC || !s.on || !s.writeWorkouts || !isPrem() || !sess || !(sess.end > sess.start)) return;
    if (window.__pfRelojSesion || sess.relojAW || sess.reloj === true || sess.relojId || sess.ext) return;
    // 1.13 (auditoría): la misma regla de la app (gasto.sesion, Compendio 2024) restando el reposo; nada si dura más de 4 h
    let kcal = 0; try{ kcal = typeof gastoActivo === 'function' ? (gastoActivo(sess) || 0) : 0; }catch(e){}
    const nombre = sess.routineName ? (typeof trS === 'function' ? trS(sess.routineName) : sess.routineName) : 'PandarIA Fit';
    const muestra = () => kcal > 0 ? HC.saveSample({dataType:'calories', value: kcal, startDate: iso(sess.start), endDate: iso(sess.end), metadata: {source:'PandarIA Fit', workout: nombre}}).catch(() => {}) : null;
    if (!IOS && s.wkPerm && typeof HC.saveWorkout === 'function'){
      muestra();
      HC.saveWorkout({id: String(sess.id), startDate: iso(sess.start), endDate: iso(sess.end), workoutType: TIPO_HC[tipoSalud(sess)] || 'other', title: nombre}).catch(() => {});
    } else if (PFW && typeof PFW.guardarEntreno === 'function'){
      PFW.guardarEntreno({id: String(sess.id), inicio: sess.start, fin: sess.end, kcal, tipo: tipoSalud(sess), nombre, ...(+sess.intensity >= 1 && +sess.intensity <= 10 ? {esfuerzo: Math.round(+sess.intensity)} : {})})
        .then(r => { if (!(r && r.guardado)) muestra(); }).catch(muestra);
    } else muestra();
  }
  window.PF_guardarEnSalud = guardarEnSalud;   // para las pruebas
  const _fw = finishWorkout;
  finishWorkout = function(mode){
    const n0 = S.sessions.length;
    _fw.apply(this, arguments);
    if (S.sessions.length === n0) return;   // 1.13: preguntó la hora de fin (entreno olvidado) y aún no guardó
    relojTras();
    guardarEnSalud(S.sessions[S.sessions.length - 1]);
  };
  // 1.9: el cardio libre y los intervalos también se guardan en Health Connect / Salud
  if (typeof saveIntSession === 'function'){
    const _si = saveIntSession;
    saveIntSession = function(sess){
      _si.apply(this, arguments);
      relojTras();
      guardarEnSalud(sess);
    };
  }
  const _ms = A.mSave;
  A.mSave = () => {
    const n0 = S.measures.length; _ms();
    const s = HCS(), m = S.measures[S.measures.length - 1];
    if (HC && s.on && s.writeWeight && isPrem() && S.measures.length > n0 && m && m.peso && m.src !== 'hc')
      HC.saveSample({dataType:'weight', value: +m.peso, startDate: iso(m.date)}).catch(() => {});
  };
  // Comidas del diario (energía consumida) y agua (hidratación) en Health Connect (Premium). Solo lo de hoy.
  const _da = diarioAdded;
  diarioAdded = function(k, entries){
    _da.apply(this, arguments);
    const s = HCS(); if (!HC || !s.on || !s.writeFood || !isPrem() || k !== dayKey()) return;
    (entries || []).forEach(e => { const kc = Math.round(+e.k || 0); if (kc <= 0) return; const t0 = Math.min(Date.now(), e.t || Date.now()) - 60000;
      HC.saveSample({dataType:'dietaryEnergyConsumed', value: kc, startDate: iso(t0), endDate: iso(t0 + 60000), metadata: {source:'PandarIA Fit', food: String(e.n || '').slice(0, 60)}}).catch(() => {}); });
  };
  const _wHc = A.water;
  A.water = (v, nom) => { _wHc(v, nom); const s = HCS(); if (HC && s.on && s.writeWater && isPrem() && +v > 0){ const t0 = Date.now() - 60000;
    HC.saveSample({dataType:'dietaryWater', value: (+v) / 1000, startDate: iso(t0), endDate: iso(t0 + 60000), metadata: {source:'PandarIA Fit'}}).catch(() => {}); } };
  // PandarIA ajusta tus calorías con tus pasos (Premium)
  const _cn = calcNutrition;
  calcNutrition = function(){
    const c = _cn.apply(this, arguments), s = HCS();
    if (c && s.on && s.useInPandaria && isPrem() && HD.steps7){
      const f = HD.steps7 >= 12000 ? 1.08 : HD.steps7 >= 9000 ? 1.04 : HD.steps7 < 4000 ? 0.96 : 1;
      if (f !== 1){ c.tdee = Math.round(c.tdee * f); c.kcal = Math.round(c.kcal * f / 10) * 10; c.carbs = Math.max(0, Math.round((c.kcal - c.prot * 4 - c.fat * 9) / 4)); }
      { const m = HD.steps7.toLocaleString(window.NLOC ? NLOC() : 'es'); c.notes.push(tx(`Ajustado con tus pasos de Health Connect (media de ${m} al día).`, `Adjusted with your Health Connect steps (average of ${m} a day).`, {pt:`Ajustado com seus passos do Health Connect (média de ${m} por dia).`})); }
    }
    return c;
  };
  SCREENS.hcMenu = () => {
    const s = HCS(), prem = isPrem();
    const tg = (k, l, d, premOnly) => { const lock = premOnly && !prem; return `<button class="srow" data-a="${lock ? 'pfPay' : 'hcTog'}" data-v="${k}"><span class="grow"><div class="b">${l}${lock ? ' 🔒' : ''}</div>${d ? `<div class="xs mut">${d}</div>` : ''}</span><span class="toggle ${s[k] && !lock ? 'on' : ''}"></span></button>`; };
    let b = `<p class="sm mut" style="margin-top:0;line-height:1.5">${tx('Conecta PandarIA Fit con Health Connect para leer tus pasos, tu peso, tu pulso (también en reposo), tu sueño, la variabilidad de tu pulso y tus entrenos de Samsung Health u otras apps, y guardar allí tus entrenos, tu peso, tus comidas y tu agua.','Connect PandarIA Fit with Health Connect to read your steps, weight, heart rate (also at rest), sleep, heart rate variability and workouts from Samsung Health or other apps, and to save your workouts, weight, meals and water there.',{pt:'Conecte o PandarIA Fit ao Health Connect para ler seus passos, seu peso, seu pulso (também em repouso), seu sono, a variabilidade do seu pulso e seus treinos do Samsung Health ou de outros apps, e salvar lá seus treinos, seu peso, suas refeições e sua água.'})}</p>`;
    if (!s.on) b += `<div class="card" style="text-align:center"><div style="color:var(--act)">${I('heart',34)}</div><div class="b" style="margin:6px 0 4px">Health Connect no está conectado</div><div class="xs mut" style="margin-bottom:14px">Tú eliges qué datos compartir. Puedes desconectarlo cuando quieras.</div><button class="btn pri wide" data-a="hcConnect">Conectar Health Connect</button></div>`;
    else {
      const fmtN = n => n == null ? '—' : n.toLocaleString(window.NLOC ? NLOC() : 'es');
      b += `<div class="stats"><div class="stat"><div class="v">${fmtN(HD.steps)}</div><div class="l">Pasos hoy</div></div><div class="stat"><div class="v">${fmtN(HD.steps7)}</div><div class="l">Media 7 días</div></div></div>
        <div class="stats"><div class="stat"><div class="v">${HD.weight ? fmtNum(HD.weight) + ' kg' : '—'}</div><div class="l">Peso${HD.weightAt ? ' · ' + fmtDate(HD.weightAt) : ''}</div></div><div class="stat"><div class="v">${HD.hr ? HD.hr + ' ' + tx('lpm', 'bpm', {pt: 'bpm'}) : '—'}</div><div class="l">${tx('Pulso', 'Heart rate', {pt: 'Pulso'})}${HD.hrKind ? ' ' + (HD.hrKind === 'en reposo' ? tx('en reposo', 'at rest', {pt: 'em repouso'}) : HD.hrKind === 'última medida' ? tx('última medida', 'latest reading', {pt: 'última medida'}) : HD.hrKind) : ''}</div></div></div>
        <div class="stats"><div class="stat"><div class="v">${HD.sleep != null ? Math.floor(HD.sleep / 60) + ' h ' + String(HD.sleep % 60).padStart(2, '0') : '—'}</div><div class="l">${tx('Sueño anoche','Sleep last night')}</div>${HD.siesta ? `<div class="xs mut">+ ${tx('siesta','nap',{pt:'cochilo'})} ${Math.floor(HD.siesta / 60) ? Math.floor(HD.siesta / 60) + ' h ' + String(HD.siesta % 60).padStart(2, '0') : HD.siesta + ' min'}</div>` : ''}</div><div class="stat"><div class="v">${HD.hrv ? HD.hrv + ' ms' : '—'}</div><div class="l">${tx('Variabilidad del pulso','Heart rate variability')}</div></div></div>
        ${(HD.steps == null || HD.steps7 == null || !HD.weight || !HD.hr || HD.sleep == null || !HD.hrv) ? `<p class="xs mut" style="margin:-2px 4px 10px;line-height:1.45">${tx('«—» quiere decir que Health Connect aún no tiene ese dato. Llega de Samsung Health u otras apps y aparece aquí en cuanto Health Connect lo recibe. El pulso y los pasos de cada entreno se ven en su resumen, en Mi historial.','«—» means Health Connect does not have that data yet. It comes from Samsung Health or other apps and shows up here as soon as Health Connect receives it. The heart rate and steps of each workout are shown in its summary, in My history.',{pt:'«—» quer dizer que o Health Connect ainda não tem esse dado. Ele vem do Samsung Health ou de outros apps e aparece aqui assim que o Health Connect o recebe. O pulso e os passos de cada treino aparecem no resumo dele, no Meu histórico.'})}</p>` : ''}
        ${!s.wkPerm ? `<div class="banner blue"><span class="ic">${I('spark',20)}</span><div class="grow sm" style="line-height:1.45">${IOS ? tx('Nuevo: tus entrenos del Apple Watch u otras apps (Strava, Mi Fitness…) aparecen en Mi historial y cuentan para tu racha y tu recuperación.','New: your workouts from Apple Watch or other apps (Strava, Mi Fitness…) show up in My history and count for your streak and recovery.',{pt:'Novo: seus treinos do Apple Watch ou de outros apps (Strava, Mi Fitness…) aparecem no Meu histórico e contam para sua sequência e sua recuperação.'}) : tx('Nuevo: tus entrenos de Samsung Health, Strava u otras apps aparecen en Mi historial y cuentan para tu racha y tu recuperación. Y con Premium, los de PandarIA se guardan en Health Connect como entreno.','New: your workouts from Samsung Health, Strava or other apps show up in My history and count for your streak and recovery. And with Premium, PandarIA workouts are saved to Health Connect as workouts.',{pt:'Novo: seus treinos do Samsung Health, do Strava ou de outros apps aparecem no Meu histórico e contam para sua sequência e sua recuperação. E com o Premium, os do PandarIA são salvos no Health Connect como treinos.'})}<br><button class="link sm" style="margin-top:8px" data-a="hcWkActivar">${tx('Activar','Turn on',{pt:'Ativar'})}</button></div></div>` : ''}
        ${s.perm13 ? '' : `<div class="banner blue"><span class="ic">${I('spark',20)}</span><div class="grow sm" style="line-height:1.45">${tx('Nuevo: PandarIA puede tener en cuenta tu sueño y la variabilidad del pulso para tu recuperación.','New: PandarIA can take your sleep and heart rate variability into account for your recovery.')}<br><button class="link sm" style="margin-top:8px" data-a="hcPerm13">${tx('Dar permiso','Allow')}</button></div></div>`}
        <button class="btn wide" data-a="hcSyncNow">${I('refresh',18)} Actualizar ahora</button>
        <div class="sec">Leer de Health Connect</div><div class="card" style="padding:4px 12px">${tg('steps','Pasos',tx('Hoy y media de 7 días, pasos de cada entreno y, con Premium, tus calorías diarias','Today and 7-day average, steps of each workout and, with Premium, your daily calories',{pt:'Hoje e média de 7 dias, passos de cada treino e, com o Premium, suas calorias diárias'}))}${tg('weight','Peso','Se añade solo a Mi historial › Cuerpo')}${tg('hr','Pulso',tx('Pulso medio, máximo y zona en el resumen de cada entreno; en reposo, para tu Estado del día (Premium)','Average and max heart rate and zone in each workout summary; at rest, for your State of the day (Premium)',{pt:'Pulso médio, máximo e zona no resumo de cada treino; em repouso, para o seu Estado do dia (Premium)'}))}${tg('sleep',tx('Sueño','Sleep'),tx('Horas de la última noche; con Premium, cuentan en tu Estado del día','Hours last night; with Premium, they count in your State of the day',{pt:'Horas da última noite; com o Premium, contam no seu Estado do dia'}))}${tg('hrv',tx('Variabilidad del pulso','Heart rate variability'),(IOS ? tx('SDNN del Apple Watch en milisegundos; con Premium, se compara con tu propia línea base en el Estado del día','SDNN from Apple Watch in milliseconds; with Premium, compared with your own baseline in the State of the day',{pt:'SDNN do Apple Watch em milissegundos; com o Premium, comparada com sua própria linha de base no Estado do dia'}) : tx('RMSSD en milisegundos; con Premium, se compara con tu línea base en el Estado del día','RMSSD in milliseconds; with Premium, compared with your baseline in the State of the day',{pt:'RMSSD em milissegundos; com o Premium, comparada com sua linha de base no Estado do dia'})))}${s.wkPerm ? tg('wk',tx('Entrenos','Workouts',{pt:'Treinos'}),IOS ? tx('Los de tu Apple Watch u otras apps entran en Mi historial: cuentan para la racha, tus minutos de la semana y la recuperación','Those from your Apple Watch or other apps go into My history: they count for your streak, your weekly minutes and recovery',{pt:'Os do seu Apple Watch ou de outros apps entram no Meu histórico: contam para a sequência, seus minutos da semana e a recuperação'}) : tx('Los de Samsung Health, Strava u otras apps entran en Mi historial: cuentan para la racha, tus minutos de la semana y la recuperación','Those from Samsung Health, Strava or other apps go into My history: they count for your streak, your weekly minutes and recovery',{pt:'Os do Samsung Health, do Strava ou de outros apps entram no Meu histórico: contam para a sequência, seus minutos da semana e a recuperação'})) : ''}</div>
        <div class="sec">Guardar en Health Connect</div><div class="card" style="padding:4px 12px">${tg('writeWorkouts','Entrenos',IOS?'Como entreno de Salud, con calorías estimadas; si usas el Apple Watch, lo guarda el reloj':(s.wkPerm ? tx('Como entreno de Health Connect (tipo, hora y duración), con sus calorías activas estimadas','As a Health Connect workout (type, time and duration), with its estimated active calories',{pt:'Como treino do Health Connect (tipo, hora e duração), com suas calorias ativas estimadas'}) : 'Como calorías activas estimadas por duración e intensidad'), true)}${tg('writeWeight','Peso','Cuando registras tu peso en Cuerpo', true)}${tg('writeFood','Comidas','Las calorías de lo que añades hoy a tu diario', true)}${tg('writeWater','Agua','Cada vaso o botella que sumas', true)}</div>
        <div class="xs mut" style="margin:-4px 4px 8px;line-height:1.4">Si corriges o borras una comida, un vaso de agua, un peso o un entreno, cámbialo también en Health Connect: PandarIA solo añade, no puede corregir ni borrar lo que ya guardó allí.</div>
        <div class="sec">PandarIA</div><div class="card" style="padding:4px 12px">${tg('useInPandaria','Usar mis pasos en las recomendaciones','Ajusta tus calorías diarias según tu actividad', true)}<button class="srow" data-a="estadoVer"><span class="grow"><div class="b">${tx('Estado del día','State of the day')}${prem ? '' : ' 🔒'}</div><div class="xs mut">${tx('Tu pulso en reposo, tu sueño y tu variabilidad del pulso frente a tu propia media','Your resting heart rate, sleep and heart rate variability against your own average',{pt:'Seu pulso em repouso, seu sono e sua variabilidade do pulso frente à sua própria média'})}</div></span>${I('right',16)}</button></div>
        <div class="row" style="gap:8px;margin-top:14px"><button class="btn grow sm" data-a="hcSettings">Permisos en Health Connect</button><button class="btn grow sm danger" data-a="hcOff">Desconectar</button></div>`;
    }
    b += `<p class="xs mut" style="line-height:1.5;margin-top:16px">Tus datos de salud se quedan en tu teléfono: PandarIA Fit no los envía a ningún servidor. <button class="link xs" data-a="hcPrivacy">Política de privacidad</button></p>`;
    return lhdr('Health Connect') + `<div class="lbody">${b}</div>`;
  };
  A.hcMenu = () => { openLayer('hcMenu'); if (HCS().on) hcSync(true).then(refreshHc); };
  A.hcConnect = () => hcConnect();
  // 1.3: pide los permisos nuevos (sueño y variabilidad del pulso) a quien ya tenía Health Connect conectado
  // 2.0 (batería 3) · permiso nuevo para el gasto real (energía activa y en reposo)
  if (HC) window.PF_gastoListo = () => !!(HCS().on && HCS().perm20);
  // batería 4: el gasto de Salud se vuelve a leer al mirar Nutrición si el dato tiene más de 10 min (antes podía tener horas)
  if (HC) window.PF_gastoRefrescar = () => { const s = HCS(); if (!s.on || !s.perm20 || document.hidden) return; hcSync(false).then(() => { try{ if (TAB === 'nutricion'){ render.keep = true; render(); } }catch(e){} }); };
  if (HC) window.PF_gastoPedir = () => { const s = HCS(); if (!s.on) return A.hcMenu ? A.hcMenu() : null;
    hcAviso(async () => { try{ await HC.requestAuthorization({read: HC_READ_WK, write: HC_WRITE}); }catch(e){} const t = HCS(); t.perm20 = true; save(); await hcSync(true); refreshHc(); try{ render.keep = true; render(); }catch(e){} }); };
  A.hcPerm13 = () => hcAviso(async () => { try{ await HC.requestAuthorization({read: HC_READ, write: HC_WRITE}); }catch(e){} const s = HCS(); s.perm13 = true; save(); await hcSync(true); refreshHc(); });
  A.hcPrivacyAviso = () => { closeModal(); A.hcPrivacy(); };
  A.hcTog = async k => { const s = HCS(); s[k] = !s[k]; save(); refreshTop();
    if (k === 'wk' && s.wk) hcWorkouts(Date.now());
    if (s[k] && (k === 'writeFood' || k === 'writeWater')) try{ await HC.requestAuthorization({read: HC_READ, write: HC_WRITE}); }catch(e){ s[k] = false; save(); refreshTop(); toast('Falta el permiso en Health Connect'); } };
  A.hcSyncNow = async () => { toast(tx('Actualizando…', 'Updating…', {pt: 'Atualizando…'})); await hcSync(true); refreshHc(); };
  A.hcSettings = () => { try{ HC.openHealthConnectSettings(); }catch(e){} };
  A.hcOff = () => confirmBox({title:'¿Desconectar Health Connect?', text:'Dejaremos de leer y guardar datos. Para quitar también los permisos, hazlo en los ajustes de Health Connect.', okText:'Desconectar', danger:true, ok:() => { HCS().on = false; save(); refreshTop(); }});
  SCREENS.privacy = p => lhdr(tx('Privacidad', 'Privacy', {pt: 'Privacidade'})) + `<div class="lbody" style="line-height:1.55" translate="no">${p.html || tx('Cargando…', 'Loading…', {pt: 'Carregando…'})}</div>`;
  A.hcPrivacy = async () => { let html = ''; const l = LANG(), f = l === 'es' ? 'privacypolicy.html' : `privacypolicy-${l}.html`;   // 1.13: en el idioma de la app
    for (const u of [f, 'privacypolicy.html']){ if (html) break; try{ const r = await fetch(u); if (r.ok){ const t = await r.text(); html = (t.match(/<main[^>]*>([\s\S]*)<\/main>/) || [,''])[1]; } }catch(e){} }
    openLayer('privacy', {html: html || tx('No se pudo cargar la política de privacidad.', 'Could not load the privacy policy.', {pt: 'Não foi possível carregar a política de privacidade.'})}); };

  // Ajustes: tema del sistema, Health Connect y versión real
  const _vaN = viewAjustes;
  viewAjustes = function(){
    let h = _vaN.apply(this, arguments);
    const s = HCS();
    const row = `<div class="sec">${tx('Salud', 'Health', {pt: 'Saúde'})}</div><div class="card" style="padding:0 12px"><button class="srow" data-a="hcMenu"><span class="si">${I('flame',20)}</span><span class="grow"><div class="b">Health Connect</div><div class="xs mut">${s.on ? tx('Conectado', 'Connected', {pt: 'Conectado'}) + (HD.steps != null ? ' · ' + (n => tx(`${n} pasos hoy`, `${n} steps today`, {pt: `${n} passos hoje`}))(HD.steps.toLocaleString(window.NLOC ? NLOC() : 'es')) : '') : 'Pasos, peso y pulso de Samsung Health'}</div></span>${I('right',18)}</button></div>`;
    h = h.replace('<div class="sec">Notificaciones</div>', row + '<div class="sec">Notificaciones</div>');
    if (APPV) h = h.replace(/versión 2\.0[^<]*/, `versión ${APPV}`);
    h = h.replace(/<div class="sec">Recordatorios<\/div><div class="card">[\s\S]*?<\/div>\s*(?=<div class="sec">Tus datos<\/div>)/, '');
    return h;
  };
  // Historial › Resumen: tarjeta de Health Connect
  const _vhN = viewHistorial;
  viewHistorial = function(){
    let h = _vhN.apply(this, arguments);
    if (HSEG === 'resumen' && HCS().on && HD.steps != null){
      // 1.6: los pasos en una tarjeta baja
      const card = `<div class="card row" data-a="hcMenu" style="gap:10px;cursor:pointer;padding:10px 14px"><span style="color:var(--bad)">${I('flame',18)}</span><div class="grow sm"><b>${(n => tx(`${n} pasos hoy`, `${n} steps today`, {pt: `${n} passos hoje`}))(HD.steps.toLocaleString(window.NLOC ? NLOC() : 'es'))}</b> <span class="mut">· ${tx('media', 'average', {pt: 'média'})} ${(HD.steps7 || 0).toLocaleString(window.NLOC ? NLOC() : 'es')}${HD.hr ? ` · ${tx('pulso', 'heart rate', {pt: 'pulso'})} ${HD.hr} ${tx('lpm', 'bpm', {pt: 'bpm'})}` : ''}</span>${typeof pasosMeta === 'function' ? (m => `<div class="xs mut" style="margin-top:2px">${tx(`Tu meta: ${m[0].toLocaleString(LOC())} pasos al día (${m[1].toLocaleString(LOC())} si quieres más)`, `Your goal: ${m[0].toLocaleString(LOC())} steps a day (${m[1].toLocaleString(LOC())} if you want more)`,{pt:`Sua meta: ${m[0].toLocaleString(LOC())} passos por dia (${m[1].toLocaleString(LOC())} se quiser mais)`})}${(HD.steps7 || 0) > 0 && HD.steps7 < kb('pasos.meta').bajo ? ' · ' + tx('sube 500–1.000 pasos al día cada semana', 'add 500–1,000 steps a day each week', {pt:'suba 500–1.000 passos por dia a cada semana'}) : ''}</div>`)(pasosMeta()) : ''}</div>${I('right',16)}</div>`;
      h = h.replace('<div class="stats">', card + '<div class="stats">');
    }
    return h;
  };

  /* ---------- 1.14 · iPhone: comprobar la conexión con los widgets y las actividades en vivo (Ajustes) ---------- */
  if (IOS){
    const _vaW = viewAjustes;
    viewAjustes = function(){
      const h = _vaW.apply(this, arguments);
      const row = `<div class="sec">${tx('Widgets', 'Widgets', {pt: 'Widgets'})}</div><div class="card" style="padding:0 12px"><button class="srow" data-a="pwDiag"><span class="si">${I('chart',20)}</span><span class="grow"><div class="b">${tx('Widgets y actividades en vivo', 'Widgets and Live Activities', {pt: 'Widgets e Atividades ao Vivo'})}</div><div class="xs mut">${tx('Comprobar la conexión', 'Check the connection', {pt: 'Verificar a conexão'})}</div></span>${I('right',18)}</button></div>`;
      return h.includes('<div class="sec">Tus datos</div>') ? h.replace('<div class="sec">Tus datos</div>', row + '<div class="sec">Tus datos</div>') : h + row;
    };
    A.pwDiag = async () => {
      const fila = (ok, t, d) => `<div class="row" style="gap:10px;padding:8px 0;border-top:1px solid var(--line)"><span style="font-size:18px">${ok ? '✅' : '❌'}</span><div class="grow sm"><b>${t}</b>${d ? `<div class="xs mut">${d}</div>` : ''}</div></div>`;
      let r = null, err = '';
      try{ if (PW) r = await Promise.race([PW.estado(), new Promise((_, no) => setTimeout(() => no(new Error('sin respuesta')), 4000))]); else err = 'sin complemento'; }catch(e){ err = String(e && e.message || e); }
      if (r){ try{ pushWidgets(true); svcSync(true); }catch(e){} }
      let w = null; try{ const PFW = P('PFWatch'); if (PFW) w = await PFW.estado(); }catch(e){}
      const b = r ? fila(true, tx('La app habla con los widgets', 'The app talks to the widgets', {pt: 'O app fala com os widgets'}), 'iOS ' + (r.ios || '')) +
          fila(r.guardar === 0 && r.leer, tx('Guardar datos para los widgets', 'Save data for the widgets', {pt: 'Salvar dados para os widgets'}), r.guardar === 0 || r.guardar == null ? '' : tx('Código de iOS ', 'iOS code ', {pt: 'Código do iOS '}) + r.guardar) +
          fila(!!r.widgets, tx('Datos de hoy guardados', 'Today’s data saved', {pt: 'Dados de hoje salvos'}), r.datos ? r.datos + ' bytes' : '') +
          fila(!!r.vivoPermitido, tx('Actividades en vivo permitidas', 'Live Activities allowed', {pt: 'Atividades ao Vivo permitidas'}), (r.vivoEntreno || 0) + ' ' + tx('de entreno', 'workout', {pt: 'de treino'}) + ' · ' + (r.vivoAyuno || 0) + ' ' + tx('de ayuno', 'fasting', {pt: 'de jejum'}) + (r.vivoError ? ' · ' + r.vivoError : ''))
        : fila(false, tx('La app no habla con los widgets', 'The app can’t talk to the widgets', {pt: 'O app não fala com os widgets'}), err);
      let bc = ''; try{ const L = (window.pfCapLog && pfCapLog()) || [], ly = document.getElementById('layers');
        bc = `<div class="xs mut" style="margin-top:8px;line-height:1.4;word-break:break-word"><b>${tx('Pantallas', 'Screens', {pt: 'Telas'})}:</b> ${esc(LAYERS.map(l => l.t).join(' › ') || '—')} (${ly ? ly.children.length : 0}) · h${history.length}<br>` +
          L.slice(-8).map(x => `${new Date(x.at).toTimeString().slice(0, 8)} ${esc(x.t)} n${x.n}${x.h ? ' (2.º plano)' : ''} ${esc(x.de)}`).join('<br>') + '</div>'; }catch(e){}
      const bw = w && w.soportado ? fila(!!w.emparejado && !!w.instalada, 'Apple Watch', (w.emparejado ? tx('emparejado', 'paired', {pt: 'pareado'}) : tx('sin emparejar', 'not paired', {pt: 'não pareado'})) + ' · ' + (w.instalada ? tx('app instalada', 'app installed', {pt: 'app instalado'}) : tx('sin la app', 'app not installed', {pt: 'sem o app'})) + ' · ' + (w.alcanzable ? tx('al alcance', 'reachable', {pt: 'ao alcance'}) : tx('fuera de alcance', 'not reachable', {pt: 'fora de alcance'}))) : '';
      openModal(`<div class="modal"><h3>${tx('Widgets y actividades en vivo', 'Widgets and Live Activities', {pt: 'Widgets e Atividades ao Vivo'})}</h3><p class="xs mut" style="line-height:1.45">${tx('Si algo sale con ❌, haz una captura y envíala con «Contacta al creador».', 'If anything shows ❌, take a screenshot and send it with “Contact the creator”.', {pt: 'Se algo aparecer com ❌, faça uma captura e envie em “Fale com o criador”.'})}</p>${b}${bw}${bc}<button class="btn pri wide" style="margin-top:12px" data-a="closeModal">OK</button></div>`, {center: true});
    };
  }

  // ---------- 2.0 · Ajustes › Siri (iPhone; el grupo está en AJ_GRUPOS): qué se le puede decir a Siri y si contesta con el iPhone bloqueado ----------
  if (IOS){
    const FR = () => [
      [tx('Añade mi desayuno en PandarIA', 'Add my breakfast in PandarIA', {pt: 'Adicionar meu café da manhã no PandarIA'}), tx('También almuerzo, merienda o cena. Es la comida que guardaste con ese nombre o la que más repites', 'Also lunch, snack or dinner. It is the meal you saved with that name or the one you repeat most', {pt: 'Também almoço, lanche ou jantar. É a refeição que você salvou com esse nome ou a que mais repete'})],
      [tx('Añadir agua en PandarIA', 'Add water in PandarIA', {pt: 'Adicionar água no PandarIA'}), tx('Tu vaso de siempre. También «añade un café», un té, una infusión, un vaso de leche, un jugo de naranja o un refresco', 'Your usual glass. Also “add a coffee”, a tea, a herbal tea, a glass of milk, an orange juice or a soda', {pt: 'Seu copo de sempre. Também “adicionar um café”, um chá, um chá de ervas, um copo de leite, um suco de laranja ou um refrigerante'})],
      [tx('Cuánta agua llevo en PandarIA', 'How much water have I had in PandarIA', {pt: 'Quanta água bebi no PandarIA'}), ''],
      [tx('Empezar ayuno en PandarIA', 'Start fast in PandarIA', {pt: 'Começar jejum no PandarIA'}), ''],
      [tx('Terminar ayuno en PandarIA', 'End fast in PandarIA', {pt: 'Terminar jejum no PandarIA'}), ''],
      [tx('Cuánto llevo de ayuno en PandarIA', 'How long have I fasted in PandarIA', {pt: 'Quanto tempo de jejum no PandarIA'}), ''],
      [tx('Empezar entreno en PandarIA', 'Start workout in PandarIA', {pt: 'Começar treino no PandarIA'}), ''],
      [tx('Qué me toca hoy en PandarIA', 'What is my workout today in PandarIA', {pt: 'Qual é meu treino de hoje no PandarIA'}), ''],
      [tx('Qué me recomiendas comer en PandarIA', 'What should I eat in PandarIA', {pt: 'O que devo comer no PandarIA'}), 'Premium'],
      [tx('Cómo va mi semana en PandarIA', 'How is my week in PandarIA', {pt: 'Como vai minha semana no PandarIA'}), tx('También «mis puntos», «mi último entreno», «mi agua» y «mi ayuno». Con Premium, «mi proteína», «mi recuperación» y «mi déficit»', 'Also “my points”, “my last workout”, “my water” and “my fast”. With Premium, “my protein”, “my recovery” and “my deficit”', {pt: 'Também “meus pontos”, “meu último treino”, “minha água” e “meu jejum”. Com o Premium, “minha proteína”, “minha recuperação” e “meu déficit”'})]];
    window.pfVozAjustes = () => { const on = S.settings.vozBloq !== false;
      return `<p class="sm mut" style="line-height:1.45;margin:0 0 12px">${tx('Di «Oye Siri» y una de estas frases, en el iPhone o en el Apple Watch.', 'Say “Hey Siri” and one of these phrases, on your iPhone or Apple Watch.', {pt: 'Diga “E aí, Siri” e uma destas frases, no iPhone ou no Apple Watch.'})}</p>
        <div class="card">${FR().map(([f, d], i) => `<div style="padding:9px 0${i ? ';border-top:1px solid var(--line)' : ''}"><div class="sm b">${f}</div>${d ? `<div class="xs mut" style="line-height:1.4;margin-top:2px">${d}</div>` : ''}</div>`).join('')}</div>
        <div class="card" style="margin-top:12px"><button class="row" style="width:100%;gap:12px;padding:0;text-align:left" data-a="vozBloqTog" role="switch" aria-checked="${on}"><span class="grow"><span class="sm b">${tx('Contestar con el iPhone bloqueado', 'Answer while the iPhone is locked', {pt: 'Responder com o iPhone bloqueado'})}</span><span class="xs mut" style="display:block;line-height:1.4;margin-top:2px">${tx('Si lo apagas, tus datos solo se dicen con el iPhone desbloqueado.', 'If you turn it off, your data is only spoken with the iPhone unlocked.', {pt: 'Se desativar, seus dados só são ditos com o iPhone desbloqueado.'})}</span></span><span class="toggle ${on ? 'on' : ''}"></span></button></div>`; };
    A.vozBloqTog = () => { S.settings.vozBloq = S.settings.vozBloq === false; save(true); render(); };
  }

  // Arranque de las fases 3 a 7
  function init2(){
    if (PWG) PWG.addListener('nativeAction', onNativeAction);
    if (App){
      App.addListener('appUrlOpen', e => openUrl(e && e.url));
      safe(() => App.getLaunchUrl().then(r => r && r.url && openUrl(r.url, true)));
      safe(() => App.getInfo().then(i => { APPV = i.version || ''; }));
    }
    if (S.settings.theme === 'system') applyTheme();
    consumeWidget(); pushWidgets(true); svcResync(); svcSync(true);
    // 1.13: región y separador decimal del teléfono Android (coma o punto), para mostrar y escribir números como el teléfono
    if (PN) safe(() => PN.formato().then(r => { if (r && typeof window.aplicarFmtDisp === 'function') window.aplicarFmtDisp(r.region, r.decimal); }).catch(() => {}));
    setTimeout(() => hcSync(false).then(() => { if (HD.steps != null){ render.keep = true; render(); } }), 2500);
  }

  /* ---------- 8. Ciclo de vida ---------- */
  // 1.1.01: al volver a la app (por ejemplo, después de elegir una foto en la galería) no se redibuja la pantalla de encima
  // si tiene campos de texto: se borraba lo escrito y la foto elegida llegaba a un campo que ya no existía.
  const capaConCampos = () => { const l = document.querySelector('#layers .layer:last-child') || document.querySelector('.layer:last-child');
    return !!(l && l.querySelector('input:not([type=checkbox]):not([type=radio]),textarea,select')); };
  function init(){
    syncBars();
    if (App){
      if (!IOS) App.addListener('backButton', onBack);
      App.addListener('pause', () => { save(true); writeBackup().then(() => window.PF_nube && window.PF_nube.hacer()).catch(() => {}); onPauseNotif(); svcSync(true); pushWidgets(true); });
      App.addListener('resume', () => { onResumeNotif(); svcResync(); consumeWidget(); hcSync(false); if (S.active || (typeof INT !== 'undefined' && INT)) { awakeOn = false; keepAwake(); } render.keep = true; render(); if (LAYERS.length && !capaConCampos()) refreshTop(); });
    }
    if (S.active) keepAwake();
    setupNotif();
    init2();
    setTimeout(() => safe(() => Splash.hide({fadeOutDuration: 250})), 150);
    if (sessionStorage.getItem('pf-restored')){ sessionStorage.removeItem('pf-restored'); setTimeout(() => toast('Recuperamos tus datos de la copia interna'), 800); }
    setTimeout(writeBackup, 4000);
    // Copia exacta de los datos de antes de una actualización (la crea load() al migrar). No se sobrescribe nunca.
    if (window.PF_PREMIG){ const p = window.PF_PREMIG, path = 'pandaria-antes-v' + p.from + '.json';
      FS.stat({path, directory:'DATA'}).catch(() => FS.writeFile({path, directory:'DATA', encoding:'utf8', data:p.raw})).catch(()=>{}); }
  }
  /* 1.13 · Pedir la valoración en la tienda en un buen momento (iPhone y Android, ventana oficial de Apple y de Google, con estrellas y comentario).
     2.0 (Eddy, 24 dic, 15:00) · Más buenos momentos: tras un récord o una racha redonda, el entreno número 5, la primera semana completa
     de agua o de comidas y un ayuno normal terminado (12 a 18 h, desde el tercero). Con 7 días de uso o más, 60 días entre una y otra y
     como mucho 3 al año (tope de Apple). Nunca si el entreno dolió o fue muy duro, si el ayuno sentó mal o con peso bajo, ni encima de
     nada. No se pregunta antes «¿te gusta?» ni se ofrece nada a cambio (normas de Apple y Google). */
  const valV = () => S.settings.valora = S.settings.valora || {};
  const valLibre = (ahora = Date.now()) => { const v = valV();
    return !(v.ult && ahora - v.ult < 60 * 864e5) && (v.veces || []).filter(t => ahora - t < 365 * 864e5).length < 3; };
  // desde cuándo usa la app: su primer entreno, comida, agua o ayuno
  const valDesde = (ahora = Date.now()) => { let m = S.sessions.reduce((a, x) => Math.min(a, x.start || ahora), ahora); const n = S.nutri || {};
    for (const o of [n.diario, n.water]) for (const k in (o || {})){ const t = Date.parse(k + 'T00:00:00'); if (t > 0 && t < m && (o[k].length || o[k] > 0)) m = t; }
    const f = ((n.fast || {}).history || [])[0]; return f && f.start > 0 ? Math.min(m, f.start) : m; };
  window.PF_valoracionToca = (ses, ahora = Date.now()) => {
    if (!ses || !S || !S.sessions || !valLibre(ahora)) return false;
    const v = valV(), n = S.sessions.length; if (n < 5 || ahora - valDesde(ahora) < 7 * 864e5) return false;
    if ((ses.intensity || 0) >= 9 || ses.pain || ses.dolor || (ses.checkin && ses.checkin.dolor)) return false;
    let racha = 0; try{ racha = mpCalc().racha || 0; }catch(e){}
    if ([7, 14, 30, 60, 100].includes(racha) && v.racha !== racha) return 'racha';
    if (n >= 8 && (ses.prs || []).length > 0) return 'record';
    return n === 5 && !v.quinto ? 'quinto' : false;
  };
  let valMal = 0; { const _fu = A.fastUnwell; if (_fu) A.fastUnwell = function(){ valMal = Date.now(); return _fu.apply(this, arguments); }; }   // tocó «Me siento mal»: ese día no se pide
  // los momentos que no son un entreno: se miran con la app tranquila
  window.PF_valoracionHabito = (ahora = Date.now()) => { try{
    if (!S || !S.settings || !S.settings.onboarded || !S.nutri || !valLibre(ahora) || ahora - valDesde(ahora) < 6 * 864e5) return false; const v = valV();
    const dias = Array.from({length: 7}, (_, i) => { const d = new Date(ahora); d.setDate(d.getDate() - i); return dayKey(d.getTime()); });
    if (!v.agua && dias.every(k => waterToday(k) >= waterGoal())) return 'agua';
    if (!v.comida && dias.every(k => ((S.nutri.diario || {})[k] || []).length >= 2)) return 'comida';
    const H = (S.nutri.fast || {}).history || [], x = H[H.length - 1];
    if (!v.ayuno && x && x.ok && x.goalH >= 12 && x.goalH <= 18 && ahora - x.end < 20 * 6e4 && ahora - x.end > 6e4 && H.filter(y => y.ok && y.goalH).length >= 3
      && !(x.s && (x.s.a === 1 || x.s.e === 1)) && !(ahora - valMal < 864e5) && !(typeof riesgoPeso === 'function' && riesgoPeso())) return 'ayuno';
    return false; }catch(e){ return false; } };
  const valPide = por => { const R = P('InAppReview'); if (!R || !R.requestReview) return false; const v = valV();
    if (por === 'racha'){ try{ v.racha = mpCalc().racha; }catch(e){} } else if (por !== 'record') v[por] = 1;
    v.ult = Date.now(); v.veces = (v.veces || []).concat(v.ult).slice(-5); save(); R.requestReview().catch(() => {}); return true; };
  const valQuieta = () => !document.hidden && !MODALS.length && !LAYERS.length && !S.active && !S.salida && !(typeof INT !== 'undefined' && INT) && !(typeof GUI !== 'undefined' && GUI)
    && !(window.pfSug && pfSug.visible()) && !document.querySelector('.pfpop,.toast.undo') && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '');
  {
    const _fwV = finishWorkout;
    finishWorkout = function(){
      const n0 = S.sessions.length, r = _fwV.apply(this, arguments);
      try{
        const ses = S.sessions.length > n0 ? S.sessions[S.sessions.length - 1] : null, por = PF_valoracionToca(ses);
        if (por){
          // después del resumen, cuando no haya ninguna ventana abierta
          let intentos = 0; const pedir = () => { if (!valLibre()) return; if (MODALS.length || LAYERS.some(l => l.t === 'workout') || (window.pfSug && pfSug.visible())){ if (++intentos < 40) setTimeout(pedir, 1500); return; } valPide(por); };
          setTimeout(pedir, 2500);
        }
      }catch(e){}
      return r;
    };
    let toque = Date.now(); document.addEventListener('pointerdown', () => { toque = Date.now(); }, {capture: true, passive: true});
    setInterval(() => { try{ if (typeof S === 'undefined' || !S || !valQuieta() || Date.now() - toque < 4000) return; const por = PF_valoracionHabito(); if (por) valPide(por); }catch(e){} }, 20000);
  }
  // Ajustes › Acerca de › «Valorar PandarIA Fit»: abre la ficha de la tienda (la ventana oficial podría no salir desde un botón)
  A.valorarApp = () => { const u = IOS ? 'https://apps.apple.com/app/id6840140159?action=write-review' : 'https://play.google.com/store/apps/details?id=com.pandaria.fit';
    try{ valV().ult = Date.now(); save(); }catch(e){}   // quien ya fue a la tienda no recibe la ventana en 60 días
    try{ if (typeof window.__pfAbrir === 'function') window.__pfAbrir(u); else if (IOS) location.href = u; else window.open(u, '_blank'); }catch(e){} };

  // 1.13 · Al cambiar el idioma de la app: canales y botones de las notificaciones, avisos programados, notificación del entreno
  // y widgets pasan al idioma nuevo (antes se quedaban en el idioma con el que se abrió la app hasta reiniciarla)
  { const setLang0 = A.setLang;
    if (typeof setLang0 === 'function') A.setLang = function(v){ const r = setLang0.apply(this, arguments);
      setTimeout(() => { try{ notifTextos(); }catch(e){} try{ svcSync(true); }catch(e){} try{ pushWidgets(true); }catch(e){} try{ rescheduleAll(); }catch(e){} }, 0);
      return r; }; }

  // Espera a que la app termine de arrancar (S cargado) antes de conectar lo nativo
  const whenReady = () => new Promise(res => { const go = () => (typeof S !== 'undefined' && S) ? res() : setTimeout(go, 50);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go(); });
  restoreIfNeeded().then(restored => { if (!restored) whenReady().then(init); });
})();
