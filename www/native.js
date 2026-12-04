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
  const BACKUP = 'pandaria-backup.json', BACKUP_PREV = 'pandaria-backup-anterior.json';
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
      if (!IOS) return tokAndroid();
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
  async function tokAndroid(){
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
  async function restoreIfNeeded(){
    if (localStorage.getItem(KEY)) return false;
    for (const path of [BACKUP, BACKUP_PREV]){
      try{
        const r = await FS.readFile({path, directory:'DATA', encoding:'utf8'});
        const d = JSON.parse(r.data);
        if (d && Array.isArray(d.routines) && Array.isArray(d.sessions)){
          localStorage.setItem(KEY, r.data);
          sessionStorage.setItem('pf-restored','1');
          location.reload();
          return true;
        }
      }catch(e){}
    }
    return false;
  }
  let bkT = null, lastPrevDay = null;
  async function writeBackup(){
    clearTimeout(bkT);
    if (!localStorage.getItem(KEY)) return;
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
  }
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
  speak = function(text){
    if (!S.settings.voice || !TTS || !text) return; text = typeof spkTr === 'function' ? spkTr(text) : text;
    (async () => { try{ await hablar(); } finally { if (typeof musDuck === 'function') musDuck(false); } })();
    async function hablar(){
      const k = LANG();
      if (!ttsLang || ttsLang.k !== k) ttsLang = {k, l: await pickLang()};
      if (!ttsLang.l){ ttsLang = null; return ttsHelp(); }
      for (let i = 0; i < 3; i++){
        try{ if (typeof musDuck === 'function') musDuck(true); await TTS.speak({text:String(text), lang:ttsLang.l, rate:1.0, pitch:1.0, volume:1.0}); return; }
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
  }
  const _applyTheme = applyTheme;
  applyTheme = function(){ _applyTheme(); syncBars(); };

  /* ---------- 6. Botón atrás de Android ---------- */
  let lastBack = 0;
  function onBack(){
    const ov = document.getElementById('restov');
    if (ov && !ov.classList.contains('hide')){ closeRestOv(); return; }
    if (MODALS.length){ goBack(); return; }
    if (LAYERS.length){
      const top = LAYERS[LAYERS.length-1];
      if (top.t === 'intRun' && typeof INT !== 'undefined' && INT){ A.intStop(); return; }
      if (top.t === 'onboard') return;
      goBack(); return;
    }
    if (TAB !== 'rutinas'){ A.tab('rutinas'); return; }
    const busy = !!S.active || (typeof INT !== 'undefined' && INT);
    if (Date.now() - lastBack < 2000){
      save(true); writeBackup();
      if (busy) safe(() => App.minimizeApp()); else safe(() => App.exitApp());
      return;
    }
    lastBack = Date.now();
    toast(busy ? 'Pulsa atrás otra vez para minimizar. Tu entreno sigue en curso.' : 'Pulsa atrás otra vez para salir');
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
    toast(IOS ? 'Guardado en Archivos › En mi iPhone › PandarIA Fit' : 'Guardado en Documentos › PandarIA Fit');
  }
  const fail = () => toast('No se pudo completar. Prueba con Compartir.');
  const backupText = () => typeof window.datosCompletosJSON === 'function' ? window.datosCompletosJSON() : JSON.stringify(S);

  A.exportFile = () => shareFile(`pandaria-fit-copia-${stamp()}.json`, backupText(), false, 'Copia de seguridad de PandarIA Fit').catch(fail);
  A.exportData = () => sheet('Exportar copia de seguridad', [
    {icon:'upload', label:'Compartir copia', desc:'Envíala a Google Drive, WhatsApp, correo u otra app.', fn:() => A.exportFile()},
    {icon:'download', label:'Guardar en el teléfono', desc:'Se guarda en Documentos › PandarIA Fit.', fn:() => saveToDocuments(`pandaria-fit-copia-${stamp()}.json`, backupText(), false).catch(fail)},
    {icon:'copy', label:'Copiar al portapapeles', desc:'Para pegarla en una nota o un mensaje.', fn:() => A.exportCopy()}
  ]);
  A.exportCSV = () => {
    const name = `pandaria-fit-entrenos-${stamp()}.csv`, csv = '﻿' + buildCSV();
    sheet('Exportar a Excel (CSV)', [
      {icon:'upload', label:'Compartir archivo .csv', desc:'Ábrelo con Excel, Google Sheets o envíalo.', fn:() => shareFile(name, csv, false, 'Entrenos de PandarIA Fit').catch(fail)},
      {icon:'download', label:'Guardar en el teléfono', desc:'Se guarda en Documentos › PandarIA Fit.', fn:() => saveToDocuments(name, csv, false).catch(fail)},
      {icon:'copy', label:'Copiar al portapapeles', desc:'Pégalo directamente en una hoja de cálculo.', fn:() => { const t = buildCSV(); try{ navigator.clipboard.writeText(t).then(() => toast('CSV copiado'), () => fallbackCopy(t)); }catch(e){ fallbackCopy(t); } }}
    ]);
  };
  A.shareSession = sid => {
    const s = S.sessions.find(x => x.id === sid); if (!s) return;
    const url = shareCardCanvas(s).toDataURL('image/png'), b64 = url.split(',')[1];
    openModal(`<div class="sheet"><div class="grab"></div><h3>Compartir entreno</h3><img src="${url}" alt="Tarjeta del entreno" style="width:100%;border-radius:16px;display:block">
      <div class="row" style="gap:8px;margin-top:14px"><button class="btn grow" data-a="cbm" data-v="${cb(() => saveToDocuments('pandaria-fit-entreno-' + stamp() + '.png', b64, true).catch(fail))}">${I('download',18)} Guardar</button>
      <button class="btn pri grow" data-a="cbm" data-v="${cb(() => shareFile('pandaria-fit-entreno.png', b64, true, 'Mi entreno en PandarIA Fit').catch(fail))}">${I('upload',18)} Compartir</button></div></div>`);
  };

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
    try{ exactOk = (await LN.checkExactNotificationSetting()).exact_alarm === 'granted'; }catch(e){ exactOk = true; }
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
  const litros = ml => aguaOz() ? Math.round(ml/29.5735).toLocaleString(window.LOC?LOC():'es') : (ml/1000).toLocaleString(window.LOC?LOC():'es', {maximumFractionDigits: 2});
  const uW = () => aguaOz() ? ' oz' : ' L';
  const WATER_MSG_ES = ['¡Hora de hidratarse! 💧', 'Tu cuerpo te pide un vaso de agua', 'Un sorbo más cerca de tu meta', 'Pausa de agua: tus músculos lo agradecen', '¿Un vasito? El panda también tiene sed 🐼', 'Hidratarte mejora tu energía y tu rendimiento'];
  const WATER_MSG_PT = ['Hora de se hidratar! 💧', 'Seu corpo está pedindo um copo de água', 'Um gole mais perto da sua meta', 'Pausa para a água: seus músculos agradecem', 'Um copinho? O panda também está com sede 🐼', 'Se hidratar melhora sua energia e seu desempenho'];
  const WATER_MSG_EN = ['Time to hydrate! 💧', 'Your body is asking for a glass of water', 'One sip closer to your goal', 'Water break: your muscles will thank you', 'A quick glass? The panda is thirsty too 🐼', 'Staying hydrated boosts your energy and performance'];

  async function setupNotif(){
    if (!LN) return;
    try{
      if (!IOS){ for (const old of ['entreno','recordatorios','ayuno','agua','pandaria']) { try{ await LN.deleteChannel({id: old}); }catch(e){} }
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
    openModal(`<div class="modal"><h3>${tx('🔔 Activa las notificaciones','🔔 Turn on notifications',{pt:'🔔 Ative as notificações'})}</h3><p class="mut" style="line-height:1.5;margin:0 0 18px">${tx('PandarIA te avisará cuando termine el descanso, cuándo toca entrenar, cuándo beber agua y las fases de tu ayuno. Eliges cada aviso en Ajustes › Notificaciones.','PandarIA will let you know when your rest ends, when it is time to train, when to drink water and the phases of your fast. You choose each alert in Settings › Notifications.',{pt:'O PandarIA vai avisar quando o descanso terminar, quando for hora de treinar, de beber água e as fases do seu jejum. Você escolhe cada aviso em Configurações › Notificações.'})}</p>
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
        const title = LANG() === 'pt' ? (r ? `${userName() ? cap(userName()) + 'hoje é dia de ' : 'Hoje é dia de '}${trS(r.name)}!` : `${userName() ? cap(userName()) + 'hoje é dia de treino!' : 'Hoje é dia de treino!'}`) : EN_LANG() ? (r ? `${userName()}${userName() ? 'time' : 'Time'} for ${r.name}!` : `${userName()}${userName() ? 'time' : 'Time'} to train!`) : r ? `${userName() ? userName() + '¡hoy toca ' : '¡Hoy toca '}${r.name}!` : `${userName() ? userName() + '¡hoy toca entrenar!' : '¡Hoy toca entrenar!'}`;
        push(mk(ID.train + k++, title, r ? tx(`${routineMinutes(r)} min. Tu rutina te espera: toca Empezar y a darle.`, `${routineMinutes(r)} min. Your routine is waiting: tap Start and go for it.`,{pt:`${routineMinutes(r)} min. Sua rotina espera você: toque em Começar e bora.`}) : tx('Elige una rutina y dale. Unos minutos ya cuentan.', 'Pick a routine and go. A few minutes still count.'), t, 'recordatorios', {go:'train', rid: r && r.id}, r ? 'EMPEZAR' : null), 'none');
      }
    }
    // Agua: repartida en tu horario; tras la meta, menos frecuente; no avisa si bebiste hace poco
    if (n.water){
      const goal = waterGoal(), last = (S.nutri && S.nutri.waterLast) || 0;
      let k = 0;
      for (let d = 0; d < 2 && k < 40; d++){
        const base = now + d * DAYMS, day = new Date(base);
        if (!n.waterDays.includes(day.getDay())) continue;
        const drank = d === 0 ? (typeof waterToday === 'function' ? waterToday() : (nut().water[dayKey()] || 0)) : 0, done = drank >= goal;
        if (done && !n.waterAfterGoal) continue;
        const st = atTime(base, n.waterFrom).getTime(), en = atTime(base, n.waterTo).getTime();
        const step = (done ? n.waterEvery * 2 : n.waterEvery) * 60000;
        for (let t = st, i = 0; t <= en && k < 40; t += step, i++){
          if (t <= now + 60000) continue;
          if (n.waterSmart && d === 0 && last && t - last < 60 * 60000) continue;
          let title, body;
          if (done){ title = tx('¿Un extra? 💧', 'One more? 💧'); body = tx(`Ya cumpliste tu meta de hoy (${litros(drank)}${uW()}). Un vaso más si tienes sed.`, `You already reached today's goal (${litros(drank)}${uW()}). Have another glass if you're thirsty.`,{pt:`Você já cumpriu sua meta de hoje (${litros(drank)}${uW()}). Mais um copo se tiver sede.`}); }
          else if (i === 0 && !(d === 0 && drank > 0)){ title = LANG() === 'pt' ? `${userName() ? 'Bom dia, ' + userName().replace(/, $/, '') + '!' : 'Bom dia!'} 💧` : EN_LANG() ? `${userName() ? 'Good morning, ' + userName().replace(/, $/, '') + '!' : 'Good morning!'} 💧` : `${userName() ? cap(userName()) + '¡buenos días!' : '¡Buenos días!'} 💧`; body = tx('Empieza el día con un vaso de agua.', 'Start the day with a glass of water.'); }
          else {
            { const WM = ({en:WATER_MSG_EN, pt:WATER_MSG_PT})[LANG()] || WATER_MSG_ES; title = WM[(i + d) % WM.length]; }
            const expected = goal * Math.min(1, (t - st) / Math.max(1, en - st));
            body = d === 0 ? (drank < expected - 250 ? tx(`Vas un poco atrasado: llevas ${litros(drank)} de ${litros(goal)}${uW()}.`, `You're a little behind: ${litros(drank)} of ${litros(goal)}${uW()} so far.`,{pt:`Você está um pouco atrasado: está com ${litros(drank)} de ${litros(goal)}${uW()}.`}) : tx(`Vas bien: llevas ${litros(drank)} de ${litros(goal)}${uW()}.`, `You're on track: ${litros(drank)} of ${litros(goal)}${uW()} so far.`,{pt:`Vai bem: está com ${litros(drank)} de ${litros(goal)}${uW()}.`})) : tx(`Tu meta de hoy: ${litros(goal)}${uW()}.`, `Today's goal: ${litros(goal)}${uW()}.`,{pt:`Sua meta de hoje: ${litros(goal)}${uW()}.`});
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
          push(mk(ID.fastPhase + i, `${p.h} h · ${p.n}${reached ? ' 🔥' : ''}`, (reached ? tx('Ya pasaste tu meta: sigue si te sientes bien. ', 'You passed your goal: keep going if you feel well. ') : '') + p.t, new Date(s0 + p.h * 3600000), 'ayuno', {go:'fast'}, reached || p.h >= 24 ? 'AYUNO_FIN' : null), 'skip');
        });
        if (g && n.fastHalf && g / 2 !== 4 && g / 2 !== 8 && g / 2 !== 12) push(mk(ID.fastHalf, tx('Vas por la mitad del ayuno 💪', 'Halfway through your fast 💪'), tx(`Llevas ${g/2} h. Agua, café o té sin azúcar te ayudan.`, `${g/2} h done. Water, coffee or unsweetened tea help.`,{pt:`Você está há ${g/2} h. Água, café ou chá sem açúcar ajudam.`}), new Date(s0 + g * 1800000), 'ayuno', {go:'fast'}), 'skip');
        if (g && n.fastGoal) push(mk(ID.fastGoal, tx(`¡${g} h de ayuno cumplidas! 🎉`, `${g} h fast complete! 🎉`,{pt:`${g} h de jejum cumpridas! 🎉`}), tx('Rompe el ayuno con proteína y verduras, o sigue si quieres un esfuerzo extra.', 'Break your fast with protein and vegetables, or keep going if you want an extra push.'), new Date(s0 + g * 3600000), 'ayuno', {go:'fast'}, 'AYUNO_FIN'), 'move');
      } else {
        const plan = FAST_PLANS[f.plan], last = f.history[f.history.length - 1];
        if (plan && plan.h && last && n.fastWin){
          const close = last.end + (24 - plan.h) * 3600000, lead = (+n.fastWinLead || 60) * 60000;
          push(mk(ID.fastWin, tx(`Tu ventana de comida cierra en ${fmtEvery(lead / 60000)}`, `Your eating window closes in ${fmtEvery(lead / 60000)}`,{pt:`Sua janela de alimentação fecha em ${trS(fmtEvery(lead / 60000))}`}), tx('Buen momento para tu última comida, con proteína.', 'Good time for your last meal, with protein.'), new Date(close - lead), 'ayuno', {go:'fast'}), 'move');
          push(mk(ID.fastStart, tx('Hora de empezar tu ayuno ⏱️', 'Time to start your fast ⏱️'), tx(`Plan ${plan.n}. Toca para empezarlo.`, `${plan.n} plan. Tap to start it.`,{pt:`Plano ${plan.n}. Toque para começar.`}), new Date(close), 'ayuno', {go:'fast'}, 'AYUNO'), 'move');
        }
        if (n.fastDaily) for (let d = 0; d < 2; d++)
          push(mk(ID.fastDaily + d, tx('Hora de empezar tu ayuno ⏱️', 'Time to start your fast ⏱️'), tx(`Plan ${(plan && plan.n) || 'libre'}. Toca Empezar ayuno.`, `${(plan && plan.n) || 'Free'} plan. Tap Start fast.`,{pt:`Plano ${(plan && plan.n) || 'livre'}. Toque em Começar jejum.`}), atTime(now + d * DAYMS, n.fastDailyTime), 'ayuno', {go:'fast'}, 'AYUNO'), 'none');
      }
    }
    // Racha en riesgo
    if (n.streak){
      const t = atTime(now, n.streakTime); t.setDate(t.getDate() + ((+n.streakDay - t.getDay() + 7) % 7));
      const wk = weekKey(now), days = new Set(S.sessions.filter(s => weekKey(s.end) === wk).map(s => new Date(s.end).toDateString())).size;
      const target = S.plan && S.plan.days.length ? S.plan.days.length : 1, st = streakWeeks(), falt = target - days;
      if (falt > 0 && weekKey(t.getTime()) === wk)
        push(mk(ID.streak, days === 0 && st > 0 ? tx(`🔥 Tu racha de ${plural(st,'semana','semanas')} está en riesgo`, `🔥 Your ${plural(st,'week','weeks')} streak is at risk`,{pt:`🔥 Sua sequência de ${plural(st,'semana','semanas')} está em risco`}) : tx('Se acaba la semana', 'The week is ending'),
          days === 0 ? tx('Entrena hoy para mantener la racha. Unos minutos ya cuentan.', 'Train today to keep your streak. A few minutes still count.') : tx(`Te ${falt === 1 ? 'falta 1 entreno' : 'faltan ' + falt + ' entrenos'} para tu objetivo semanal.`, `${plural(falt,'workout','workouts')} to go for your weekly goal.`,{pt:`${falt === 1 ? 'Falta 1 treino' : 'Faltam ' + falt + ' treinos'} para seu objetivo semanal.`}), t, 'recordatorios', {go:'train'}), 'move');
    }
    // Informe semanal (Premium)
    if (n.report && premium() && S.settings.report !== false){
      const t = atTime(now, n.reportTime); let add = (+n.reportDay - t.getDay() + 7) % 7; if (add === 0 && t.getTime() <= now) add = 7; t.setDate(t.getDate() + add);
      const r = weekReport(weekKey(now));
      const body = LANG() === 'pt' ? (r.n ? `Semana: ${plural(r.n,'treino','treinos')}${r.pvol ? `, ${r.vol >= r.pvol ? '+' : ''}${Math.round((r.vol - r.pvol) / r.pvol * 100)} % de volume` : ''}${r.prs ? `, ${plural(r.prs,'recorde','recordes')}` : ''}. Toque para ver.` : 'Semana nova, recomeço. Toque para ver seu relatório.') : EN_LANG() ? (r.n ? `Week: ${plural(r.n,'workout','workouts')}${r.pvol ? `, ${r.vol >= r.pvol ? '+' : ''}${Math.round((r.vol - r.pvol) / r.pvol * 100)}% volume` : ''}${r.prs ? `, ${plural(r.prs,'record','records')}` : ''}. Tap to see it.` : 'New week, fresh start. Tap to see your report.')
        : r.n ? `Semana: ${plural(r.n,'entreno','entrenos')}${r.pvol ? `, ${r.vol >= r.pvol ? '+' : ''}${Math.round((r.vol - r.pvol) / r.pvol * 100)} % de volumen` : ''}${r.prs ? `, ${plural(r.prs,'récord','récords')}` : ''}. Toca para verlo.` : 'Nueva semana, nuevo comienzo. Toca para ver tu informe.';
      push(mk(ID.report, tx('Tu informe semanal está listo 📊', 'Your weekly report is ready 📊'), body, t, 'pandaria', {go:'report'}), 'move');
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
      push(mk(ID.backup, tx('Guarda tu copia de seguridad 💾', 'Save your backup 💾'), tx('Un toque y tus rutinas y tu historial quedan a salvo en Drive.', 'One tap and your routines and history are safe in Drive.'), t, 'pandaria', {go:'backup'}), 'move');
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
  function onPauseNotif(){
    if (PN) return; // el servicio nativo ya avisa del descanso
    const n = NS();
    if (!LN || !notifOk || !n.on || !n.rest || !S.active) return;
    const a = S.active, list = [], now = Date.now();
    if (a.rest && a.rest.end > now + 1500){
      const np = nextPending(); let body = tx('A por la siguiente serie', 'On to the next set');
      if (np){ const ex = getEx(np.it.exId), wn = np.it.sets.slice(0, np.i + 1).filter(x => x.t !== 'c').length;
        body = np.it.sets[np.i].t === 'c' ? tx(`Calentamiento de ${ex.n}`, `${trN(ex.n)} warm-up`,{pt:`Aquecimento de ${trS(ex.n)}`}) : tx(`¡A por la serie ${wn} de ${ex.n}!`, `On to set ${wn} of ${trN(ex.n)}!`,{pt:`Bora para a série ${wn} de ${trS(ex.n)}!`}); }
      list.push(mk(ID.rest, tx('⏱️ Descanso terminado', '⏱️ Rest over'), body, new Date(a.rest.end), 'entreno', {go:'workout'}));
    }
    if (a.timer && a.timer.end > now + 1500){
      const it = wkItem(a.timer.uid);
      list.push(mk(ID.timer, tx('✅ Tiempo cumplido', '✅ Time is up'), it ? tx(`${getEx(it.exId).n}: serie completada`, `${trN(getEx(it.exId).n)}: set complete`,{pt:`${trS(getEx(it.exId).n)}: série concluída`}) : tx('Serie completada', 'Set complete'), new Date(a.timer.end), 'entreno', {go:'workout'}));
    }
    if (list.length) safe(() => LN.schedule({notifications: list}));
  }
  function onResumeNotif(){
    if (!LN) return;
    safe(() => LN.cancel({notifications: [{id: ID.rest}, {id: ID.timer}]}));
    refreshPerm().then(rescheduleAll);
  }

  function onNotifAction(ev){
    const x = (ev && ev.notification && ev.notification.extra) || {}, act = ev && ev.actionId;
    setTimeout(() => { try{
      if (act === 'w250' || act === 'w500'){ A.water(act === 'w250' ? 250 : 500); toast('💧 Agua añadida'); return; }
      if (act === 'faststart'){ if (!nut().fast.active) A.fastStart(); A.tab('ayuno'); return; }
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
  const nTg = (k, label, desc, lock) => {
    const n = NS(), on = !!n[k];
    return `<button class="srow" data-a="${lock ? 'pfPay' : 'nfTog'}" data-v="${k}"><span class="grow"><div class="b">${label}${lock ? ' 🔒' : ''}</div>${desc ? `<div class="xs mut">${desc}</div>` : ''}</span><span class="toggle ${on && !lock ? 'on' : ''}"></span></button>`;
  };
  const nTime = (k, label) => `<div class="row" style="padding:10px 4px;gap:10px"><span class="grow sm">${label}</span><input type="time" class="inp" style="width:148px;height:42px" value="${NS()[k]}" data-ch="nfTime" data-k="${k}"></div>`;
  const nChips = (k, opts, fmt) => `<div class="chips" style="padding:6px 4px 10px">${opts.map(o => `<button class="chip ${String(NS()[k]) === String(o) ? 'on' : ''}" data-a="nfSet" data-v="${k}|${o}">${fmt ? fmt(o) : o}</button>`).join('')}</div>`;
  const nDays = (k, multi) => `<div class="chips" style="padding:6px 0 10px;gap:6px">${[1,2,3,4,5,6,0].map(d => { const v = NS()[k], on = multi ? v.includes(d) : +v === d;
    return `<button class="chip ${on ? 'on' : ''}" style="width:36px;justify-content:center;padding:0" data-a="${multi ? 'nfDay' : 'nfSet'}" data-v="${k}|${d}">${DS[d]}</button>`; }).join('')}</div>`;
  const card = (ic, title, kind, inner) => `<div class="sec row" style="gap:8px;align-items:center">${I(ic,16)}<span class="grow">${title}</span>${kind ? `<button class="link xs" data-a="nfTest" data-v="${kind}">PROBAR</button>` : ''}</div><div class="card" style="padding:4px 12px">${inner}</div>`;

  SCREENS.nfMenu = () => {
    const n = NS(), prem = premium(), rem = S.settings.reminders;
    let b = '';
    if (!notifOk) b += `<div class="banner"><span class="ic">${I('bell',20)}</span><div class="grow sm">${tx(`Las notificaciones están desactivadas en ${IOS ? 'el iPhone' : 'Android'}.`,`Notifications are turned off on ${IOS ? 'the iPhone' : 'Android'}.`,{pt:`As notificações estão desativadas no ${IOS ? 'iPhone' : 'Android'}.`})}<br><button class="link sm" style="margin-top:8px" data-a="nfEnable">${tx('Activarlas','Turn them on',{pt:'Ativar'})}</button></div></div>`;
    else if (!exactOk && !IOS) b += `<div class="banner blue"><span class="ic">${I('timer',20)}</span><div class="grow sm">${tx('Permite <b>Alarmas y recordatorios</b> para que los avisos lleguen a su hora exacta.','Allow <b>Alarms & reminders</b> so alerts arrive right on time.',{pt:'Permita <b>Alarmes e lembretes</b> para os avisos chegarem na hora exata.'})}<br><button class="link sm" style="margin-top:8px" data-a="nfExact">${tx('Permitir','Allow')}</button></div></div>`;
    b += `<div class="card" style="padding:0 12px">${nTg('on','Notificaciones','Interruptor general de todos los avisos')}</div>`;
    if (n.on){
      b += `<div class="row" style="gap:8px;margin-bottom:6px"><button class="btn grow sm" data-a="nfNext">${I('list',16)} Próximos avisos</button><button class="btn grow sm" data-a="nfBattery"${IOS ? ' hidden' : ''}>${I('info',16)} Que lleguen siempre</button></div>`;
      b += card('moon','Horas de silencio', null, nTg('quiet','Silenciar por la noche','Agua y fases del ayuno no suenan; el resto se mueve al final. El fin del descanso siempre avisa.') + (n.quiet ? nTime('quietFrom','Desde') + nTime('quietTo','Hasta') : ''));
      b += card('dumbbell','Entreno','train', nTg('train','Recordatorio de entreno', rem.days.length ? `${rem.days.length === 7 ? 'Todos los días' : rem.days.map(d => DS[d]).join(' ')} a las ${rem.time}` : 'Elige los días abajo') +
        (n.train ? `<button class="srow" data-a="nfRemAuto"><span class="grow"><div class="b">${tx('A tu hora habitual','At your usual time')}${prem ? '' : ' 🔒'}</div><div class="xs mut">${(h => rem.auto && prem ? (h ? tx(`Sueles empezar a las ${h.hora}: aviso a las ${h.aviso}${S.plan ? ', los días de tu plan' : ''}`, `You usually start at ${h.hora}: reminder at ${h.aviso}${S.plan ? ', on your plan days' : ''}`,{pt:`Você costuma começar às ${h.hora}: aviso às ${h.aviso}${S.plan ? ', nos dias do seu plano' : ''}`}) : tx('Con 5 entrenos aprende tu hora habitual','After 5 workouts it learns your usual time')) : tx('PandarIA aprende a qué hora sueles entrenar','PandarIA learns when you usually train'))(typeof horaHabitual === 'function' ? horaHabitual() : null)}</div></span><span class="toggle ${rem.auto && prem ? 'on' : ''}"></span></button>` : '') +
        (n.train ? `<div class="xs mut" style="padding:8px 4px 0">Días de entreno</div><div class="chips" style="padding:6px 0 10px;gap:6px">${[1,2,3,4,5,6,0].map(d => `<button class="chip ${rem.days.includes(d) ? 'on' : ''}" style="width:36px;justify-content:center;padding:0" data-a="nfRemDay" data-v="${d}">${DS[d]}</button>`).join('')}</div>
          <div class="row" style="padding:4px 4px 10px;gap:10px"><span class="grow sm">Hora</span><input type="time" class="inp" style="width:148px;height:42px" value="${rem.time}" data-ch="nfRemTime"></div>
          <div class="xs mut" style="padding:0 4px">Avisar</div>${nChips('trainLead',[0,15,30], v => +v ? `${v} min antes` : 'En punto')}` : '') +
        nTg('rest','Fin del descanso','Si sales de la app durante un descanso o una serie por tiempo') +
        nTg('streak','Racha en riesgo','Si te falta entrenar al acabar la semana') + (n.streak ? `<div class="xs mut" style="padding:8px 4px 0">Día del aviso</div>${nDays('streakDay')}${nTime('streakTime','Hora')}` : ''));
      b += card('drop','Agua','water', nTg('water','Recordatorios de agua','Repartidos en tu horario') + (n.water ? `<div class="xs mut" style="padding:8px 4px 0">Frecuencia</div>${nChips('waterEvery',[30,45,60,90,120,180], v => 'Cada ' + fmtEvery(+v))}
          ${nTime('waterFrom','Desde')}${nTime('waterTo','Hasta')}<div class="xs mut" style="padding:8px 4px 0">Días</div>${nDays('waterDays', true)}
          ${nTg('waterSmart','Agua inteligente','No avisa si bebiste en la última hora y te dice si vas atrasado')}${nTg('waterAfterGoal','Seguir tras la meta','Avisos más espaciados por si quieres beber de más')}` : ''));
      const fp = n.fastPhases;
      b += card('leaf','Ayuno','fast', nTg('fastGoal','Meta cumplida','Al llegar a las horas de tu plan') + nTg('fastHalf','Mitad del ayuno') +
        `<div class="xs mut" style="padding:10px 4px 0">Fases (siguen después de tu meta)</div><div class="chips" style="padding:6px 4px 10px">${FAST_PHASES.filter(p => p.h).map(p => `<button class="chip ${fp[p.h] ? 'on' : ''}" data-a="nfPhase" data-v="${p.h}">${p.h} h · ${p.n}</button>`).join('')}</div>` +
        nTg('fastWin','Ventana de comida','Antes de que cierre y cuando toca volver a ayunar') + (n.fastWin ? `<div class="xs mut" style="padding:8px 4px 0">Avisar antes del cierre</div>${nChips('fastWinLead',[30,60], v => fmtEvery(+v) + ' antes')}` : '') +
        nTg('fastDaily','Recordatorio diario para empezar','A una hora fija, si no estás ayunando') + (n.fastDaily ? nTime('fastDailyTime','Hora') : ''));
      b += card('spark','PandarIA e informes', null, nTg('report','Informe semanal','Resumen de tu semana', !prem) + (n.report && prem ? `<div class="xs mut" style="padding:8px 4px 0">Día</div>${nDays('reportDay')}${nTime('reportTime','Hora')}` : '') +
        nTg('pandaria','Sugerencias de PandarIA','Cuando hay mejoras para tus rutinas', !prem) + (n.pandaria && prem ? nTime('pandariaTime','Hora') : '') +
        nTg('backup','Recordatorio de copia de seguridad','El día 1 de cada mes'));
    }
    return lhdr('Notificaciones') + `<div class="lbody">${b}</div>`;
  };
  SCREENS.nfNext = p => {
    const L = (p.list || []).slice().sort((a, b) => a.at - b.at);
    const rows = L.map(x => { const d = new Date(x.at);
      return `<div class="kv" style="align-items:flex-start;gap:12px"><span class="mut" style="white-space:nowrap">${d.toDateString() === new Date().toDateString() ? 'Hoy' : DL[d.getDay()].slice(0,3) + ' ' + d.getDate()} · ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}</span><span style="text-align:right"><b>${esc(x.title)}</b><br><span class="xs mut">${esc(x.body || '')}</span></span></div>`; }).join('');
    return lhdr('Próximos avisos') + `<div class="lbody"><p class="sm mut" style="margin-top:0">${L.length ? tx(`${plural(L.length,'aviso programado','avisos programados')}. Se reprograman solos cuando cambias algo.`,`${plural(L.length,'scheduled alert','scheduled alerts')}. They reschedule themselves when you change something.`,{pt:`${plural(L.length,'aviso agendado','avisos agendados')}. Eles se reagendam sozinhos quando você muda algo.`}) : tx('No hay avisos programados.','No alerts scheduled.',{pt:'Não há avisos agendados.'})}${exactOk ? '' : ' <b>'+tx('Sin el permiso de alarmas exactas, Android puede retrasarlos.','Without the exact alarms permission, Android may delay them.',{pt:'Sem a permissão de alarmes exatos, o Android pode atrasá-los.'})+'</b>'}</p>${L.length ? `<div class="card" style="padding:4px 14px">${rows}</div>` : ''}</div>`;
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
    train: ['¡Hoy toca entrenar! 💪', 'Así se verá tu recordatorio de entreno.', 'recordatorios', 'EMPEZAR'],
    water: ['¡Hora de hidratarse! 💧', 'Así se verá el aviso de agua. Prueba el botón +250 ml.', 'agua', 'AGUA'],
    fast:  ['12 h · Estado de ayuno', 'Así se verán las fases de tu ayuno.', 'ayuno', null],
    all:   ['PandarIA Fit 🐼', '¡Las notificaciones funcionan! Bloquea el teléfono y espera…', 'entreno', null]
  };
  const TESTS_PT = {
    train: ['Hoje é dia de treino! 💪', 'É assim que vai aparecer seu lembrete de treino.', 'recordatorios', 'EMPEZAR'],
    water: ['Hora de se hidratar! 💧', 'É assim que vai aparecer o aviso de água. Teste o botão +250 ml.', 'agua', 'AGUA'],
    fast:  ['12 h · Estado de jejum', 'É assim que vão aparecer as fases do seu jejum.', 'ayuno', null],
    all:   ['PandarIA Fit 🐼', 'As notificações estão funcionando! Bloqueie o celular e espere…', 'entreno', null]
  };
  const TESTS_EN = {
    train: ['Time to train! 💪', 'This is how your workout reminder will look.', 'recordatorios', 'EMPEZAR'],
    water: ['Time to hydrate! 💧', 'This is how the water reminder will look. Try the +250 ml button.', 'agua', 'AGUA'],
    fast:  ['12 h · Fasted state', 'This is how your fasting phases will look.', 'ayuno', null],
    all:   ['PandarIA Fit 🐼', 'Notifications are working! Lock your phone and wait…', 'entreno', null]
  };
  // 1.9.7: aviso inmediato (p. ej., «Ya puedes entrar en Mi PandarIA»); solo si el usuario ya dio permiso de avisos
  window.pfAvisoAhora = (title, body, go) => { if (!notifOk) return false; safe(() => LN.schedule({notifications: [mk(9100, title, body, new Date(Date.now() + 3000), 'recordatorios', {go: go || 'mp'})]})); return true; };
  A.nfTest = async kind => {
    if (!notifOk){ enableNotifs(); return; }
    const TESTS = ({en:TESTS_EN, pt:TESTS_PT})[LANG()] || TESTS_ES, t = TESTS[kind] || TESTS.all;
    try{ await LN.schedule({notifications: [mk(9999, t[0], t[1], new Date(Date.now() + 5000), t[2], {go: kind === 'water' ? 'water' : kind === 'fast' ? 'fast' : 'train'}, t[3])]}); toast('Llegará en 5 segundos. Puedes bloquear el teléfono.'); }catch(e){ toast('No se pudo programar'); }
  };
  A.nfBattery = () => openModal(`<div class="sheet"><div class="grab"></div><h3>${tx('Que los avisos lleguen siempre','Make sure alerts always arrive',{pt:'Para os avisos chegarem sempre'})}</h3>
    <p class="sm mut" style="margin:-6px 4px 14px;line-height:1.45">${tx('Samsung duerme las apps para ahorrar batería y puede retrasar los avisos. Haz esto una sola vez:','Samsung puts apps to sleep to save battery and may delay alerts. Do this just once:',{pt:'A Samsung coloca os apps para dormir para economizar bateria e pode atrasar os avisos. Faça isto uma vez só:'})}</p>
    <div class="card">${(LANG() === 'pt' ? [
      '<b>Configurações › Aplicativos › PandarIA Fit › Bateria</b> e escolha <b>Sem restrições</b>.',
      '<b>Configurações › Bateria › Limites de uso em segundo plano › Apps que nunca entram em suspensão</b> e adicione o PandarIA Fit.',
      'Em <b>Configurações › Aplicativos › PandarIA Fit › Notificações</b>, confira se todas as categorias estão ativadas e com som.',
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
    ]).map((t, i) => `<div class="row" style="align-items:flex-start;padding:6px 0"><span class="tag ac" style="min-width:24px;justify-content:center">${i+1}</span><span class="sm" style="line-height:1.45">${t}</span></div>`).join('')}</div>
    <p class="xs mut" style="line-height:1.4">${tx('Los nombres pueden variar un poco según tu versión de One UI.','Names may vary slightly depending on your One UI version.',{pt:'Os nomes podem variar um pouco conforme sua versão da One UI.'})}</p>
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
  let svcOn = false, svcSig = '', intSkips = 0;
  const intRunning = () => typeof INT !== 'undefined' && !!INT;
  // Mientras el servicio nativo lleva el tiempo, los pitidos, la voz y la vibración los pone él (sin duplicados)
  const nativeTiming = () => svcOn && (!!S.active || intRunning());
  function intPhaseInfo(p, c){
    const ex = p.ex ? getEx(p.ex).n : '';
    const en = LANG() !== 'es', exN = en ? trN(ex) : ex, lb = p.label ? (en ? trN(p.label) : p.label) : tx('Descanso', 'Rest');
    const label = p.type === 'work' ? (p.amrap ? 'AMRAP' : p.emom ? 'EMOM' : tx('TRABAJO', 'WORK')) + (ex ? ' · ' + exN : '') : p.type === 'rest' ? lb : tx('Prepárate', 'Get ready');
    const sub = p.round ? (p.emom ? tx(`Minuto ${p.round} de ${p.rounds}`, `Minute ${p.round} of ${p.rounds}`,{pt:`Minuto ${p.round} de ${p.rounds}`}) : tx(`Ronda ${p.round} de ${p.rounds}`, `Round ${p.round} of ${p.rounds}`,{pt:`Rodada ${p.round} de ${p.rounds}`})) + (p.sets > 1 ? tx(` · Tanda ${p.set} de ${p.sets}`, ` · Block ${p.set} of ${p.sets}`,{pt:` · Bloco ${p.set} de ${p.sets}`}) : '') : trN(INT_FMT[c.fmt].n);
    const say = p.type === 'work' ? (p.amrap ? tx('¡Adelante! Máximo de rondas', 'Go! As many rounds as you can') : (p.emom ? tx(`Minuto ${p.round}. `, `Minute ${p.round}. `,{pt:`Minuto ${p.round}. `}) : tx('Trabajo. ', 'Work. ')) + exN) : p.type === 'rest' ? lb : tx('Prepárate', 'Get ready');
    return {label, sub, dur: p.dur, say};
  }
  function svcState(){
    const base = {sound: S.settings.sound !== false, vibrate: S.settings.vibrate !== false, voice: !!S.settings.voice};
    if (intRunning()){
      const c = INT.cfg;
      return Object.assign(base, {mode:'intervals', title: INT_FMT[c.fmt].n, intervals: {id: INT.start, phases: INT.ph.map(p => intPhaseInfo(p, c)), idx: INT.i, startAt: INT.t0, paused: !!INT.paused, left: intLeft()}});
    }
    if (!S.active) return {mode:'none'};
    const a = S.active;
    Object.assign(base, {mode:'workout', title: a.name, startedAt: a.start});
    // 1.3: la notificación muestra la serie siguiente y un botón para marcarla hecha (solo series con peso o repeticiones)
    if (!a.rest && !a.timer){ const np = nextPending(); if (np){ const ex = getEx(np.it.exId), s1 = np.it.sets[np.i];
      if (ex.mode !== 't'){ const kg = s1.kg ?? s1.sk, reps = s1.reps ?? s1.sr; base.next = {label: tx('Siguiente','Next'), btn: tx('✓ Hecha','✓ Done'), text: `${trN(ex.n)} · ${kg ? fmtNum(toUnit(kg)) + ' ' + S.settings.unit + ' × ' : ''}${reps || '?'}`}; } } }
    if (a.timer){
      const it = wkItem(a.timer.uid), n = it ? trN(getEx(it.exId).n) : tx('Serie', 'Set');
      base.rest = {kind:'set', end: a.timer.end, total: a.timer.total, title: tx(`Serie por tiempo · ${n}`, `Timed set · ${n}`,{pt:`Série por tempo · ${trS(n)}`}), text: a.name, doneTitle: tx('✅ Tiempo cumplido', '✅ Time is up'), doneText: n, say: tx('Tiempo', 'Time')};
    } else if (a.rest){
      const en = LANG() !== 'es'; const np = nextPending(); let next = tx('la siguiente serie', 'the next set'), say = tx('Descanso terminado', 'Rest over');
      if (np){ const ex = getEx(np.it.exId), wn = np.it.sets.slice(0, np.i + 1).filter(x => x.t !== 'c').length, xn = en ? trN(ex.n) : ex.n;
        next = np.it.sets[np.i].t === 'c' ? tx(`calentamiento de ${xn}`, `${xn} warm-up`,{pt:`aquecimento de ${trS(xn)}`}) : tx(`serie ${wn} de ${xn}`, `set ${wn} of ${xn}`,{pt:`série ${wn} de ${trS(xn)}`}); say = tx(`Descanso terminado. Siguiente: ${xn}`, `Rest over. Next: ${xn}`,{pt:`Descanso terminado. Próximo: ${trS(xn)}`}); }
      base.rest = {kind:'rest', end: a.rest.end, total: a.rest.total, title: tx(`Descanso · ${cap(next)}`, `Rest · ${cap(next)}`,{pt:`Descanso · ${trS(cap(next))}`}), text: a.name, doneTitle: tx('⏱️ Descanso terminado', '⏱️ Rest over'), doneText: tx(`¡A por la ${next}!`, `On to ${next}!`,{pt:`Bora: ${trS(next)}!`}), say};
    }
    return base;
  }
  function svcSync(force){
    if (!PN) return;
    const st = svcState();
    const sig = st.mode === 'intervals' ? `i|${st.intervals.id}|${st.intervals.paused}|${intSkips}|${st.voice}${st.sound}${st.vibrate}`
      : st.mode === 'workout' ? `w|${st.startedAt}|${st.title}|${st.rest ? st.rest.end : 0}|${st.voice}${st.sound}${st.vibrate}` : 'none';
    if (!force && sig === svcSig) return;
    svcSig = sig;
    if (st.mode !== 'none') svcOn = true;
    PN.workout(st).then(() => { svcOn = st.mode !== 'none'; }).catch(() => { svcOn = false; });
  }
  setInterval(() => { if (!document.hidden) svcSync(); }, 600);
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
      else if (a === 'setdone' && S.active && !S.active.rest){ const np = nextPending(); if (np) A.wkCheck(`${np.it.uid}|${np.i}`); }
      else if ((a === 'ipause' && intRunning() && !INT.paused) || (a === 'iresume' && intRunning() && INT.paused)) A.intPause();
      else if (a === 'iskip' && intRunning()) intNext(true);
      else if (a === 'idone' && intRunning()){ intCatchUp(INT.ph.length); intFinish(); }
      else if (a === 'widgetWater' || a === 'widgetAction') consumeWidget();
    }catch(e){} }, 60);
  }

  /* ---------- 11. Widgets (Fase 4) ---------- */
  let wT = null;
  function widgetData(){
    const prem = typeof isPremium === 'function' ? isPremium() : true;
    const nx = typeof nextInPlan === 'function' ? nextInPlan() : null, r = nx && nx.r;
    const dow = new Date().getDay(), done = trainedToday().length > 0;
    const anyR = S.routines.find(x => !x.archived);
    let today;
    if (!prem) today = {locked: true};
    else if (done) today = {label:tx('HOY','TODAY'), title:tx('¡Hecho por hoy! 💪','Done for today! 💪'), sub: r ? tx('Próxima: ','Next: ') + r.name : tx('Descansa y recupera','Rest and recover'), rid:''};
    else if (r && (!S.plan || S.plan.days.includes(dow))) today = {label:tx('HOY TOCA','UP TODAY'), title: r.name, sub: `~${routineMinutes(r)} min · ${plural(r.items.filter(i => !i.warm && !i.cool).length,tx('ejercicio','exercise'),tx('ejercicios','exercises'))}`, rid: r.id};
    else if (r) today = {label:tx('HOY','TODAY'), title:tx('Día de descanso','Rest day'), sub:tx('Próxima: ','Next: ') + r.name, rid:''};
    else if (anyR) today = {label:tx('TUS RUTINAS','YOUR ROUTINES'), title: anyR.name, sub:tx('Toca para empezar','Tap to start'), rid: anyR.id};
    else today = {label:tx('HOY TOCA','UP TODAY'), title:tx('Crea tu primera rutina','Create your first routine'), sub:tx('Toca para abrir la app','Tap to open the app'), rid:''};
    if (today.rid === undefined) today.rid = '';
    today.done = done;
    // 1.8: el estado del día también en el widget Mi día
    try { const E = prem && !done && typeof estadoDia === 'function' ? estadoDia() : null; today.estado = E && E.score != null ? `${E.score} · ${E.word}` : ''; } catch (e) { today.estado = ''; }
    const f = S.nutri && S.nutri.fast;
    const planO = f ? (FAST_PLANS[f.plan] || {}) : {}, planN = f ? trN(planO.n || '') : '';
    const canStart = !!(f && f.screened && !f.blocked && f.plan !== '5:2');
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
    const doneW = new Set(S.sessions.filter(s => weekKey(s.end) === wk).map(s => new Date(s.end).toDateString())).size;
    const streak = prem ? {weeks: streakWeeks(), done: doneW, target: S.plan && S.plan.days.length ? S.plan.days.length : 1} : {locked: true};
    const cd = S.checkinDia && S.checkinDia.day === dayKey() ? S.checkinDia : null;
    const checkin = prem ? Object.assign({day: dayKey()}, cd ? {sleep: cd.sleep, energy: cd.energy, sore: cd.sore} : {}) : {locked: true};
    if (cd) ['sleep', 'energy', 'sore'].forEach(k => { if (cd[k] == null) delete checkin[k]; });
    let kcal = {locked: true};
    try{ if (prem && typeof calcNutrition === 'function' && typeof dayTotals === 'function'){ const N = calcNutrition(), T = dayTotals(dayKey());
      if (N && N.kcal) kcal = {day: dayKey(), k: Math.round(T.k), kGoal: Math.round(N.kcal), p: Math.round(T.p), pGoal: Math.round(N.prot), c: Math.round(T.c), cGoal: Math.round(N.carbs), g: Math.round(T.g), gGoal: Math.round(N.fat)}; } }catch(e){}
    const L = {dec: (1.5).toLocaleString(window.LOC ? LOC() : 'es').charAt(1) === '.' ? '.' : ',', lockSub: tx('Toca para ver PandarIA Fit Premium', 'Tap to see PandarIA Fit Premium'), tTitle: tx('Hoy toca', 'Up today'), tStart: tx('Empezar', 'Start'),
      fActive: tx('AYUNANDO', 'FASTING'), fIdle: tx('AYUNO', 'FAST'), fNone: tx('Sin ayuno en curso', 'No fast running'), fPlan: tx('Plan {x}', '{x} plan'), fGoal: tx('meta {x} h', 'goal {x} h'),
      fStart: tx('Empezar', 'Start'), fEnd: tx('Terminar', 'End'), fFrom: tx('Desde {x}', 'From {x}'),
      wDone: tx('¡Meta cumplida! 💧', 'Goal reached! 💧'), wLeft: tx('Faltan {x}' + uW(), '{x}' + uW() + ' to go'), wDiv: aguaOz() ? '29.5735' : '1000', wU: aguaOz() ? 'oz' : 'L',
      sWeek: tx('semana', 'week'), sWeeks: tx('semanas', 'weeks'), sThis: tx('Esta semana {x} de {y}', 'This week {x} of {y}'), sLock: tx('Racha · Premium', 'Streak · Premium'),
      cTitle: tx('¿Cómo llegas hoy?', 'How are you today?'), cSub: tx('Un toque en cada fila', 'One tap per row'), cDone: tx('Listo: PandarIA lo tendrá en cuenta hoy', 'Done: PandarIA will use it today'),
      cl0: tx('Sueño', 'Sleep'), cl1: tx('Energía', 'Energy'), cl2: tx('Agujetas', 'Soreness'),
      c00: tx('Mal', 'Bad'), c01: tx('Regular', 'OK'), c02: tx('Bien', 'Good'), c10: tx('Baja', 'Low'), c11: tx('Normal', 'Normal'), c12: tx('Alta', 'High'),
      c20: tx('Muchas', 'A lot'), c21: tx('Algunas', 'Some'), c22: tx('Nada', 'None'),
      kLabel: tx('CALORÍAS DE HOY', "TODAY'S CALORIES"), kLeft: tx('{x} kcal restantes', '{x} kcal left'), kOver: tx('{x} kcal de más', '{x} kcal over'),
      kMac: tx('Quedan P {p} g · C {c} g · G {g} g', 'Left P {p} g · C {c} g · F {g} g')};
    return {today, fast, water, streak, checkin, kcal, L};
  }
  function pushWidgets(now){
    if (!PN) return;
    clearTimeout(wT);
    const go = () => { try{ PN.setWidgetData({json: JSON.stringify(widgetData())}).catch(() => {}); }catch(e){} };
    if (now) go(); else wT = setTimeout(go, 1500);
  }
  window.pushWidgets = pushWidgets;
  let wBusy = false;
  async function consumeWidget(){
    if (!PN || wBusy) return;
    wBusy = true;
    try{
      const r = await PN.consumeWidgetActions();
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
        if (a.type === 'water'){ const at = a.at || Date.now(), k = dayKey(at), n = nut(), add = +a.ml || 250;
          n.waterLog = n.waterLog || {}; (n.waterLog[k] = n.waterLog[k] || []).push(Object.assign({t: at, ml: add}, a.n ? {n: String(a.n).slice(0, 18)} : {}));
          n.waterLog[k].sort((x, y) => x.t - y.t); n.water[k] = (n.water[k] || 0) + add; n.waterLast = Math.max(n.waterLast || 0, at); ml += add; }
        else if (a.type === 'wundo'){ const k = dayKey(a.at || Date.now()), n = nut(), L = (n.waterLog || {})[k] || []; const x = L.pop(); if (x){ n.water[k] = Math.max(0, (n.water[k] || 0) - x.ml); ml -= x.ml; } }
        else if (a.type === 'fastStart'){ const f = nut().fast; if (!f.active && f.screened && !f.blocked){ delete f.deshacer; f.active = {start: Math.min(Date.now(), a.at || Date.now()), goalH: (FAST_PLANS[f.plan] || {}).h || null}; msgs.push(tx('Ayuno empezado desde el widget', 'Fast started from the widget')); } }
        else if (a.type === 'fastEnd'){ const f = nut().fast, x = f.active; if (x){ const end = Math.max(x.start + 60000, a.at || Date.now()), el = (end - x.start) / 3600000;
          f.history.push({start: x.start, end, goalH: x.goalH, ok: !x.goalH || el >= x.goalH}); f.history = f.history.slice(-400); f.active = null; msgs.push(tx('Ayuno terminado desde el widget', 'Fast ended from the widget')); } }
        else if (a.type === 'chk'){ const day = a.day || dayKey(); if (!S.checkinDia || S.checkinDia.day !== day) S.checkinDia = {day, sleep: null, energy: null, sore: null};
          if (['sleep', 'energy', 'sore'].includes(a.k)) S.checkinDia[a.k] = +a.v; }
      }catch(e){} });
      if (ml > 0) msgs.unshift(tx(`💧 +${ml} ml desde el widget`, `💧 +${ml} ml from the widget`,{pt:`💧 +${ml} ml pelo widget`}));
      if (acts.length){ save(); render.keep = true; render(); if (msgs.length) toast(msgs.join(' · ')); }
  }
  window.pfWidgetData = widgetData; window.pfWidgetApply = widgetApply;

  /* ---------- 12. Enlaces, accesos directos y tema (Fase 7) ---------- */
  const PAGES = 'https://eddy970728.github.io/PandarIA-Fit/';
  function importRoutineCode(code){
    try{ const d = decodeRoutine(code); const r = newRoutine({name:'Rutina compartida', items: d.items, pandaria: true, goal: d.goal, source:'enlace'}); openEditor(r, true); toast('Rutina importada: revísala y guarda'); }
    catch(e){ toast('El enlace de la rutina no es válido'); }
  }
  function openUrl(url){
    if (!url || !/^pandariafit:/i.test(url)) return;
    let u; try{ u = new URL(url.replace(/^pandariafit:\/*/i, 'https://x/')); }catch(e){ return; }
    const path = u.pathname.replace(/^\/+|\/+$/g, '').toLowerCase(), q = u.searchParams;
    setTimeout(() => { try{
      while (MODALS.length) closeModal();
      if (path === 'entreno'){
        const rid = q.get('rid'), nx = typeof nextInPlan === 'function' ? nextInPlan() : null;
        const r = (rid && findR(rid)) || (nx && nx.r) || S.routines.find(x => !x.archived);
        A.tab('rutinas'); if (r) A.startWorkout(r.id); else toast('Crea una rutina para empezar');
      } else if (path.startsWith('agua')){
        A.irAgua(); if (path === 'agua/250'){ A.water(250); toast('💧 +250 ml'); }
      } else if (path.startsWith('ayuno')){
        A.tab('ayuno'); const f = nut().fast;
        if (path === 'ayuno/empezar'){ if (!f.screened) A.fastScreen(); else if (f.blocked) toast('El ayuno no es recomendable para ti sin supervisión'); else if (!f.active) A.fastStart(); }
        else if (path === 'ayuno/terminar' && f.active) A.fastEnd();
      } else if (path === 'rutinas') A.tab('rutinas');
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
    const text = tx(`Prueba mi rutina «${r.name}» en PandarIA Fit 💪\n${link}\n\nSi no se abre, copia este código en Nueva rutina › Importar con código: ${code}`,`Try my routine "${r.name}" on PandarIA Fit 💪\n${link}\n\nIf it does not open, paste this code in New routine › Import with code: ${code}`,{pt:`Teste minha rotina «${r.name}» no PandarIA Fit 💪\n${link}\n\nSe não abrir, cole este código em Nova rotina › Importar com código: ${code}`});
    openModal(`<div class="modal"><h3>${tx('Compartir rutina','Share routine',{pt:'Compartilhar rotina'})}</h3><p class="sm mut" style="line-height:1.45">${tx('Comparte el enlace: abre la app e importa la rutina. También vale el código, en <b>Nueva rutina › Importar con código</b>.','Share the link: it opens the app and imports the routine. The code also works, in <b>New routine › Import with code</b>.',{pt:'Compartilhe o link: ele abre o app e importa a rotina. O código também funciona, em <b>Nova rotina › Importar com código</b>.'})}</p>
      <div class="codebox" style="font-size:17px">${code}</div>${skipped ? `<p class="xs" style="color:var(--goldt)">${plural(skipped,'ejercicio propio no se incluye','ejercicios propios no se incluyen')}.</p>` : ''}
      <div class="row" style="gap:8px;margin-top:14px"><button class="btn grow" data-a="cbm" data-v="${cb(() => { try{ navigator.clipboard.writeText(text).then(() => toast('Copiado'), () => fallbackCopy(text)); }catch(e){ fallbackCopy(text); } })}">${I('copy',18)} Copiar</button>
      <button class="btn pri grow" data-a="cbm" data-v="${cb(() => { const Sh = P('Share'); if (Sh) Sh.share({title:'Rutina de PandarIA Fit', text, dialogTitle:'Compartir rutina'}).catch(() => {}); })}">${I('upload',18)} Compartir</button></div></div>`, {center:true});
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
  const HCS = () => (S.settings.hc = Object.assign({on:false, steps:true, weight:true, hr:true, sleep:true, hrv:true, writeWeight:true, writeWorkouts:true, writeFood:false, writeWater:false, useInPandaria:true, lastWeightTs:0, wk:true, wkPerm:false, wkDesde:0}, S.settings.hc || {}));
  const HC_READ = ['steps','weight','heartRate','restingHeartRate','sleep','heartRateVariability'], HC_WRITE = ['weight','calories','dietaryEnergyConsumed','dietaryWater'];
  // 1.12: en iPhone también se leen los entrenos de Salud (Apple Watch, Strava, Mi Fitness…). En Android, más adelante (pide otra declaración en Play)
  const HC_READ_WK = IOS ? [...HC_READ, 'workouts'] : HC_READ;
  const HD = {available: null, reason: '', steps: null, steps7: null, weight: null, weightAt: 0, hr: null, hrKind: '', sleep: null, hrv: null, lastSync: 0};
  const isPrem = () => typeof isPremium === 'function' ? isPremium() : true;
  async function hcAvail(){ try{ const r = await HC.isAvailable(); HD.available = !!r.available; HD.reason = r.reason || ''; }catch(e){ HD.available = false; } return HD.available; }
  // 1.11.1 · Aviso destacado (política de Health Connect de Google Play): antes del diálogo del sistema, cada dato que la app lee
  // o guarda, dónde se ve y para qué sirve. El permiso solo se pide si la persona pulsa Continuar.
  function hcAviso(seguir){
    if (IOS){ seguir(); return; }
    const li = (t, d) => `<li style="margin:0 0 8px"><b>${t}</b> · ${d}</li>`, sec = t => `<div class="xs b mut" style="letter-spacing:1px;margin:14px 0 6px">${t}</div>`;
    const lee = [
      [tx('Pasos','Steps',{pt:'Passos'}),
        tx('tus pasos de hoy y tu media de 7 días (en Ajustes › Salud › Health Connect y en Mi historial), los pasos de cada entreno en su resumen y, con Premium, el ajuste de tus calorías diarias según lo que te mueves.',
          'your steps today and your 7-day average (in Settings › Health › Health Connect and in My history), the steps of each workout in its summary and, with Premium, your daily calories adjusted to how much you move.',
          {pt:'seus passos de hoje e sua média de 7 dias (em Ajustes › Saúde › Health Connect e no Meu histórico), os passos de cada treino no resumo e, com o Premium, o ajuste das suas calorias diárias conforme você se movimenta.'})],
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
      [tx('Variabilidad de la frecuencia cardíaca (RMSSD)','Heart rate variability (RMSSD)',{pt:'Variabilidade da frequência cardíaca (RMSSD)'}),
        tx('se muestra en milisegundos y, con Premium, tu Estado del día compara tu media de 7 días con tu línea base para tener en cuenta tu recuperación.',
          'shown in milliseconds and, with Premium, your State of the day compares your 7-day average with your baseline to take your recovery into account.',
          {pt:'aparece em milissegundos e, com o Premium, seu Estado do dia compara sua média de 7 dias com sua linha de base para levar em conta sua recuperação.'})]
    ];
    openModal(`<div class="modal"><h3>${tx('Datos de salud que usará PandarIA Fit','Health data PandarIA Fit will use',{pt:'Dados de saúde que o PandarIA Fit vai usar'})}</h3>
      <div class="sm" style="line-height:1.5;max-height:58vh;overflow:auto;margin:0 0 16px">
      <p style="margin:0">${tx('PandarIA Fit lee y guarda estos datos en Health Connect solo con tu permiso. En la siguiente pantalla eliges cuáles compartir y puedes quitarlos cuando quieras.','PandarIA Fit reads and saves these data in Health Connect only with your permission. On the next screen you choose which ones to share, and you can remove them at any time.',{pt:'O PandarIA Fit lê e salva estes dados no Health Connect só com a sua permissão. Na próxima tela você escolhe quais compartilhar e pode removê-los quando quiser.'})}</p>
      ${sec(tx('LEE','READS',{pt:'LÊ'}))}<ul style="margin:0;padding-left:18px">${lee.map(([t, d]) => li(t, d)).join('')}</ul>
      ${sec(tx('GUARDA','SAVES',{pt:'SALVA'}))}<p style="margin:0">${tx('Con Premium: las calorías activas estimadas de cada entreno, tu peso cuando lo registras, las calorías de las comidas de tu diario y el agua que añades, para que tu reloj y tus otras apps de salud los vean. Puedes apagar cada uno.','With Premium: the estimated active calories of each workout, your weight when you log it, the calories of the meals in your diary and the water you add, so your watch and your other health apps can see them. You can turn each one off.',{pt:'Com o Premium: as calorias ativas estimadas de cada treino, seu peso quando você o registra, as calorias das refeições do seu diário e a água que você adiciona, para que seu relógio e seus outros apps de saúde os vejam. Você pode desligar cada um.'})}</p>
      <p class="mut" style="margin:14px 0 0">${tx('Tus datos de salud se quedan en tu teléfono (y en tu copia de Google Drive, si la activas). PandarIA Fit no los envía a sus servidores, no los comparte con nadie y no los usa para publicidad. PandarIA no diagnostica.','Your health data stay on your phone (and in your Google Drive backup, if you turn it on). PandarIA Fit does not send them to its servers, does not share them with anyone and does not use them for advertising. PandarIA does not diagnose.',{pt:'Seus dados de saúde ficam no seu telefone (e na sua cópia do Google Drive, se você ativá-la). O PandarIA Fit não os envia para servidores, não os compartilha com ninguém e não os usa para publicidade. O PandarIA não faz diagnósticos.'})}
      <button class="link sm" data-a="hcPrivacyAviso">${tx('Política de privacidad','Privacy policy',{pt:'Política de privacidade'})}</button></p></div>
      <div class="col" style="gap:8px"><button class="btn pri wide" data-a="cbm" data-v="${cb(seguir)}">${tx('Continuar','Continue',{pt:'Continuar'})}</button><button class="btn wide" data-a="closeModal">${tx('Ahora no','Not now',{pt:'Agora não'})}</button></div></div>`, {center:true});
  }
  async function hcConnect(){
    if (!HC){ toast('Health Connect no está disponible'); return; }
    if (!(await hcAvail())){ confirmBox({title:'Falta Health Connect', text:'Instala <b>Health Connect</b> de Google desde Play Store (en Android 14 o superior ya viene incluido) y vuelve a intentarlo.', okText:'Entendido', ok:() => {}}); return; }
    hcAviso(hcPedir);
  }
  async function hcPedir(){
    try{
      await HC.requestAuthorization({read: HC_READ_WK, write: HC_WRITE});
      const s0 = HCS(); s0.on = true; s0.perm13 = true; if (IOS) s0.wkPerm = true; s0.writeFood = s0.writeWater = true; save(); await hcSync(true); refreshHc(); toast('Health Connect conectado'); if (IOS) wkPrimera();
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
  async function hcSync(force){
    const s = HCS(); if (!HC || !s.on) return;
    if (!force && Date.now() - HD.lastSync < 10 * 60000) return;
    HD.lastSync = Date.now();
    const now = Date.now(), d0 = new Date(); d0.setHours(0, 0, 0, 0); const start7 = d0.getTime() - 6 * 86400000;
    if (s.steps) try{
      const r = await HC.queryAggregated({dataType:'steps', startDate: iso(start7), endDate: iso(now), bucket:'day', aggregation:'sum'});
      const arr = (r.samples || []).slice().sort((a, b) => Date.parse(a.startDate) - Date.parse(b.startDate));
      const today = arr.find(x => Date.parse(x.startDate) >= d0.getTime() - 3600000 && Date.parse(x.startDate) <= d0.getTime() + 3600000);
      HD.steps = Math.round(today ? today.value : 0);
      HD.steps7 = arr.length ? Math.round(arr.reduce((a, b) => a + (b.value || 0), 0) / 7) : 0;
    }catch(e){}
    if (s.weight) try{
      const r = await HC.readSamples({dataType:'weight', startDate: iso(now - 90 * 86400000), endDate: iso(now), limit: 30});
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
      let r = await HC.readSamples({dataType:'restingHeartRate', startDate: iso(now - 28 * 86400000), endDate: iso(now), limit: 40});
      const L = (r.samples || []).filter(y => +y.value > 25 && +y.value < 150).sort((a, b) => Date.parse(b.startDate) - Date.parse(a.startDate));
      let x = L[0];
      if (x){ HD.hr = Math.round(x.value); HD.hrKind = 'en reposo';
        // 1.0.1: PandarIA compara el pulso en reposo de hoy con tu media (señal de cansancio, Premium)
        const prev = L.slice(1), at = Date.parse(x.startDate);
        window.PF_RHR = prev.length && now - at < 36 * 3600000 ? {last: Math.round(+x.value), avg: Math.round(prev.reduce((a, y) => a + (+y.value), 0) / prev.length), n: prev.length, at} : null; }
      else { r = await HC.readSamples({dataType:'heartRate', startDate: iso(now - 86400000), endDate: iso(now), limit: 1}); x = (r.samples || [])[0]; if (x){ HD.hr = Math.round(x.value); HD.hrKind = 'última medida'; } }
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
    relojPend();
    hcWorkouts(now);
    if (s.hrv) try{
      // 1.9.5.2: 60 días, para comparar la media de 7 días con la línea base
      const r = await HC.readSamples({dataType:'heartRateVariability', startDate: iso(now - 60 * 86400000), endDate: iso(now), limit: 200});
      const L = (r.samples || []).filter(y => +y.value > 5 && +y.value < 300).sort((a, b) => Date.parse(b.startDate) - Date.parse(a.startDate));
      const x = L[0];
      if (x){ HD.hrv = Math.round(+x.value); const prev = L.slice(1), at = Date.parse(x.startDate);
        const L7 = L.filter(y => now - Date.parse(y.startDate) < 7 * 86400000), LB = L.filter(y => now - Date.parse(y.startDate) >= 7 * 86400000), med = A => A.length ? Math.round(A.reduce((a, y) => a + (+y.value), 0) / A.length) : null;
        window.PF_HRV = prev.length && now - at < 36 * 3600000 ? {last: Math.round(+x.value), avg: Math.round(prev.reduce((a, y) => a + (+y.value), 0) / prev.length), n: prev.length, at, m7: med(L7), n7: L7.length, base: med(LB), nb: LB.length} : null; }
      else { HD.hrv = null; window.PF_HRV = null; }
    }catch(e){}
  }
  // 1.9 · Datos del reloj: pulso y pasos del rato que duró cada entreno (Health Connect / Salud ya los tiene con los permisos de siempre).
  // El reloj sincroniza con retraso, así que se reintenta: a los 30 s, a los 3 min y cada vez que la app sincroniza, hasta 4 veces en 24 h.
  async function relojLeer(sess){
    const t0 = sess.start, t1 = sess.end + 60000; let hrs = [], pasos = 0;
    try{ const r = await HC.readSamples({dataType:'heartRate', startDate: iso(t0), endDate: iso(t1), limit: 5000});
      hrs = (r.samples || []).filter(x => { const t = Date.parse(x.startDate); return t >= t0 - 30000 && t <= t1; }).map(x => +x.value); }catch(e){}
    try{ const r = await HC.readSamples({dataType:'steps', startDate: iso(t0), endDate: iso(t1), limit: 2000});
      (r.samples || []).forEach(x => { const a = Date.parse(x.startDate), b = Date.parse(x.endDate || x.startDate), v = +x.value || 0;
        if (b <= a){ if (a >= t0 && a <= t1) pasos += v; return; }
        const ov = Math.max(0, Math.min(b, t1) - Math.max(a, t0)); pasos += v * ov / (b - a); }); }catch(e){}
    return {hrs, pasos};
  }
  let relojOcupado = false;
  async function relojPend(){
    const s = HCS(); window.PF_HC_ON = !!(HC && s.on && s.hr !== false);
    if (!window.PF_HC_ON || relojOcupado || typeof relojGuardar !== 'function') return;
    const now = Date.now(), L = S.sessions.filter(x => !x.reloj && x.end && x.start && now - x.end > 20000 && now - x.end < 24 * 3600000 && (x.relojN || 0) < 4).slice(-3);
    if (!L.length) return; relojOcupado = true; let cambio = false;
    try{ for (const x of L){ const d = await relojLeer(x); relojGuardar(x.id, d.hrs, d.pasos); cambio = true; } }catch(e){}
    relojOcupado = false;
    if (cambio){ save(); const top = LAYERS.length && LAYERS[LAYERS.length - 1]; if (top && (top.t === 'summary' || top.t === 'session')) refreshTop(); }
  }
  const relojTras = () => { setTimeout(relojPend, 30000); setTimeout(relojPend, 180000); };
  try{ window.PF_HC_ON = !!(HC && HCS().on); }catch(e){}
  // ===== 1.12 · Entrenos de Salud (solo iPhone) =====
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
      out.push({w, ini, fin, dur}); });
    out.sort((a, b) => b.dur - a.dur);
    const keep = []; out.forEach(c => { if (!keep.some(k => wkSolapa(k, c) > 0.5)) keep.push(c); });
    return keep.sort((a, b) => a.ini - b.ini);
  }
  function wkSesion(c, hrAvg){
    const w = c.w, act = WK_ACT[w.workoutType] || 'otro', age = +(S.profile || {}).age || 30;
    const pct = hrAvg ? hrAvg / (220 - age) : null, int = pct == null ? 'moderada' : pct < 0.64 ? 'suave' : pct < 0.77 ? 'moderada' : 'fuerte';
    const a = typeof cardioAct === 'function' ? cardioAct(act) : {}, work = Math.round(c.dur), md = w.metadata || {};
    const manual = /^(1|true|yes)$/i.test(String(md.HKWasUserEntered || md.HKMetadataKeyWasUserEntered || ''));
    const exOk = act !== 'otro' && a.ex && typeof getEx === 'function' && getEx(a.ex);
    return {id: 'hk-' + (w.platformId || c.ini), routineId: '__cardio', routineName: wkNombre(w.workoutType) + ' · ' + (w.sourceName || 'Salud'), start: c.ini, end: c.fin,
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
  let wkOcupado = false;
  async function hcWorkouts(now){
    const s = HCS(); if (!IOS || !HC || !s.on || !s.wk || !s.wkPerm || !s.wkDesde || wkOcupado) return; wkOcupado = true;
    try{
      const r = await HC.queryWorkouts({startDate: iso(Math.max(s.wkDesde, now - 14 * 86400000)), endDate: iso(now), limit: 300, ascending: true});
      const n = await wkImportar(wkFiltrar(r.workouts, now).filter(c => c.ini >= s.wkDesde));
      if (n){ save(); toast(n === 1 ? tx('Se añadió 1 entreno de Salud a Mi historial','1 workout from Health was added to My history',{pt:'1 treino do Saúde foi adicionado ao Meu histórico'}) : tx(`Se añadieron ${n} entrenos de Salud a Mi historial`,`${n} workouts from Health were added to My history`,{pt:`${n} treinos do Saúde foram adicionados ao Meu histórico`})); render.keep = true; render(); }
      else save();
    }catch(e){}
    wkOcupado = false;
  }
  // La primera vez: ofrece los últimos 30 días para que no entre todo el historial sin preguntar
  async function wkPrimera(){
    const s = HCS(), now = Date.now(); if (!IOS || !HC || !s.on || !s.wkPerm || s.wkDesde) return;
    let C = [];
    try{ const r = await HC.queryWorkouts({startDate: iso(now - 30 * 86400000), endDate: iso(now), limit: 300, ascending: true}); C = wkFiltrar(r.workouts, now); }catch(e){}
    const vistos = new Set(S.hkVistos || []); C = C.filter(c => !vistos.has(c.w.platformId || String(c.ini)));
    if (!C.length){ s.wkDesde = now - 30 * 86400000; save(); return; }
    const fila = c => `<li style="margin:0 0 6px">${esc(wkNombre(c.w.workoutType))} · ${esc(c.w.sourceName || '')} · ${fmtDate(c.ini)} · ${Math.round(c.dur / 60)} min</li>`;
    confirmBox({title: tx('Tus entrenos de Salud','Your workouts from Health',{pt:'Seus treinos do Saúde'}),
      text: tx(`Encontramos ${C.length} ${C.length === 1 ? 'entreno' : 'entrenos'} de los últimos 30 días (Apple Watch u otras apps). ¿Los añadimos a Mi historial?`,`We found ${C.length} ${C.length === 1 ? 'workout' : 'workouts'} from the last 30 days (Apple Watch or other apps). Add them to My history?`,{pt:`Encontramos ${C.length} ${C.length === 1 ? 'treino' : 'treinos'} dos últimos 30 dias (Apple Watch ou outros apps). Adicionamos ao Meu histórico?`}) + `<ul class="sm" style="margin:10px 0 0;padding-left:18px;max-height:200px;overflow:auto">${C.slice(-20).map(fila).join('')}</ul>`,
      okText: tx('Añadirlos','Add them',{pt:'Adicionar'}), ok: async () => { s.wkDesde = now - 30 * 86400000; const n = await wkImportar(C); save(); toast(tx(`Se añadieron ${n} entrenos`,`${n} workouts added`,{pt:`${n} treinos adicionados`})); render.keep = true; render(); },
      noText: tx('Solo desde hoy','Only from today',{pt:'Só a partir de hoje'}), no: () => { s.wkDesde = now; S.hkVistos = [...new Set([...(S.hkVistos || []), ...C.map(c => c.w.platformId || String(c.ini))])].slice(-1500); save(); }});
  }
  // Para quien ya tenía Salud conectada: pide el permiso de entrenos
  A.hcWkActivar = async () => { const s = HCS(); try{ await HC.requestAuthorization({read: HC_READ_WK, write: HC_WRITE}); s.wkPerm = true; s.wk = true; save(); refreshHc(); wkPrimera(); }catch(e){ toast(tx('Falta el permiso en Salud','Missing permission in Health',{pt:'Falta a permissão no Saúde'})); } };
  window.PF_wk = {wkFiltrar, wkSesion, wkImportar, wkPrimera, hcWorkouts};
  function refreshHc(){ if (LAYERS.length && LAYERS[LAYERS.length - 1].t === 'hcMenu') refreshTop(); else { render.keep = true; render(); } }
  // Escribir entrenos (calorías activas estimadas) y peso en Health Connect (Premium)
  const _fw = finishWorkout;
  finishWorkout = function(mode){
    _fw.apply(this, arguments);
    relojTras();
    const s = HCS(), sess = S.sessions[S.sessions.length - 1];
    if (HC && s.on && s.writeWorkouts && isPrem() && sess){
      const hours = Math.max(0.05, (sess.end - sess.start) / 3600000), met = 3 + (sess.intensity || 6) * 0.45;
      HC.saveSample({dataType:'calories', value: Math.round(met * bodyWeight() * hours), startDate: iso(sess.start), endDate: iso(sess.end), metadata: {source:'PandarIA Fit', workout: sess.routineName}}).catch(() => {});
    }
  };
  // 1.9: el cardio libre y los intervalos también se guardan en Health Connect / Salud
  if (typeof saveIntSession === 'function'){
    const _si = saveIntSession;
    saveIntSession = function(sess){
      _si.apply(this, arguments);
      relojTras();
      const s = HCS();
      if (HC && s.on && s.writeWorkouts && isPrem() && sess && sess.end > sess.start){
        const hours = Math.max(0.05, (sess.end - sess.start) / 3600000), met = 3 + (sess.intensity || 6) * 0.45;
        HC.saveSample({dataType:'calories', value: Math.round(met * bodyWeight() * hours), startDate: iso(sess.start), endDate: iso(sess.end), metadata: {source:'PandarIA Fit', workout: sess.routineName}}).catch(() => {});
      }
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
      { const m = HD.steps7.toLocaleString(window.LOC?LOC():'es'); c.notes.push(tx(`Ajustado con tus pasos de Health Connect (media de ${m} al día).`, `Adjusted with your Health Connect steps (average of ${m} a day).`, {pt:`Ajustado com seus passos do Health Connect (média de ${m} por dia).`})); }
    }
    return c;
  };
  SCREENS.hcMenu = () => {
    const s = HCS(), prem = isPrem();
    const tg = (k, l, d, premOnly) => { const lock = premOnly && !prem; return `<button class="srow" data-a="${lock ? 'pfPay' : 'hcTog'}" data-v="${k}"><span class="grow"><div class="b">${l}${lock ? ' 🔒' : ''}</div>${d ? `<div class="xs mut">${d}</div>` : ''}</span><span class="toggle ${s[k] && !lock ? 'on' : ''}"></span></button>`; };
    let b = `<p class="sm mut" style="margin-top:0;line-height:1.5">${tx('Conecta PandarIA Fit con Health Connect para leer tus pasos, tu peso, tu pulso (también en reposo), tu sueño y la variabilidad de tu pulso de Samsung Health u otras apps, y guardar allí tus entrenos, tu peso, tus comidas y tu agua.','Connect PandarIA Fit with Health Connect to read your steps, weight, heart rate (also at rest), sleep and heart rate variability from Samsung Health or other apps, and to save your workouts, weight, meals and water there.',{pt:'Conecte o PandarIA Fit ao Health Connect para ler seus passos, seu peso, seu pulso (também em repouso), seu sono e a variabilidade do seu pulso do Samsung Health ou de outros apps, e salvar lá seus treinos, seu peso, suas refeições e sua água.'})}</p>`;
    if (!s.on) b += `<div class="card" style="text-align:center"><div style="font-size:38px">❤️</div><div class="b" style="margin:6px 0 4px">Health Connect no está conectado</div><div class="xs mut" style="margin-bottom:14px">Tú eliges qué datos compartir. Puedes desconectarlo cuando quieras.</div><button class="btn pri wide" data-a="hcConnect">Conectar Health Connect</button></div>`;
    else {
      const fmtN = n => n == null ? '—' : n.toLocaleString(window.LOC?LOC():'es');
      b += `<div class="stats"><div class="stat"><div class="v">${fmtN(HD.steps)}</div><div class="l">Pasos hoy</div></div><div class="stat"><div class="v">${fmtN(HD.steps7)}</div><div class="l">Media 7 días</div></div></div>
        <div class="stats"><div class="stat"><div class="v">${HD.weight ? fmtNum(HD.weight) + ' kg' : '—'}</div><div class="l">Peso${HD.weightAt ? ' · ' + fmtDate(HD.weightAt) : ''}</div></div><div class="stat"><div class="v">${HD.hr ? HD.hr + ' lpm' : '—'}</div><div class="l">Pulso${HD.hrKind ? ' ' + HD.hrKind : ''}</div></div></div>
        <div class="stats"><div class="stat"><div class="v">${HD.sleep != null ? Math.floor(HD.sleep / 60) + ' h ' + String(HD.sleep % 60).padStart(2, '0') : '—'}</div><div class="l">${tx('Sueño anoche','Sleep last night')}</div>${HD.siesta ? `<div class="xs mut">+ ${tx('siesta','nap',{pt:'cochilo'})} ${Math.floor(HD.siesta / 60) ? Math.floor(HD.siesta / 60) + ' h ' + String(HD.siesta % 60).padStart(2, '0') : HD.siesta + ' min'}</div>` : ''}</div><div class="stat"><div class="v">${HD.hrv ? HD.hrv + ' ms' : '—'}</div><div class="l">${tx('Variabilidad del pulso','Heart rate variability')}</div></div></div>
        ${(HD.steps == null || HD.steps7 == null || !HD.weight || !HD.hr || HD.sleep == null || !HD.hrv) ? `<p class="xs mut" style="margin:-2px 4px 10px;line-height:1.45">${tx('«—» quiere decir que Health Connect aún no tiene ese dato. Llega de Samsung Health u otras apps y aparece aquí en cuanto Health Connect lo recibe. El pulso y los pasos de cada entreno se ven en su resumen, en Mi historial.','«—» means Health Connect does not have that data yet. It comes from Samsung Health or other apps and shows up here as soon as Health Connect receives it. The heart rate and steps of each workout are shown in its summary, in My history.',{pt:'«—» quer dizer que o Health Connect ainda não tem esse dado. Ele vem do Samsung Health ou de outros apps e aparece aqui assim que o Health Connect o recebe. O pulso e os passos de cada treino aparecem no resumo dele, no Meu histórico.'})}</p>` : ''}
        ${IOS && !s.wkPerm ? `<div class="banner blue"><span class="ic">${I('spark',20)}</span><div class="grow sm" style="line-height:1.45">${tx('Nuevo: tus entrenos del Apple Watch u otras apps (Strava, Mi Fitness…) aparecen en Mi historial y cuentan para tu racha y tu recuperación.','New: your workouts from Apple Watch or other apps (Strava, Mi Fitness…) show up in My history and count for your streak and recovery.',{pt:'Novo: seus treinos do Apple Watch ou de outros apps (Strava, Mi Fitness…) aparecem no Meu histórico e contam para sua sequência e sua recuperação.'})}<br><button class="link sm" style="margin-top:8px" data-a="hcWkActivar">${tx('Activar','Turn on',{pt:'Ativar'})}</button></div></div>` : ''}
        ${s.perm13 ? '' : `<div class="banner blue"><span class="ic">${I('spark',20)}</span><div class="grow sm" style="line-height:1.45">${tx('Nuevo: PandarIA puede tener en cuenta tu sueño y la variabilidad del pulso para tu recuperación.','New: PandarIA can take your sleep and heart rate variability into account for your recovery.')}<br><button class="link sm" style="margin-top:8px" data-a="hcPerm13">${tx('Dar permiso','Allow')}</button></div></div>`}
        <button class="btn wide" data-a="hcSyncNow">${I('refresh',18)} Actualizar ahora</button>
        <div class="sec">Leer de Health Connect</div><div class="card" style="padding:4px 12px">${tg('steps','Pasos',tx('Hoy y media de 7 días, pasos de cada entreno y, con Premium, tus calorías diarias','Today and 7-day average, steps of each workout and, with Premium, your daily calories',{pt:'Hoje e média de 7 dias, passos de cada treino e, com o Premium, suas calorias diárias'}))}${tg('weight','Peso','Se añade solo a Mi historial › Cuerpo')}${tg('hr','Pulso',tx('Pulso medio, máximo y zona en el resumen de cada entreno; en reposo, para tu Estado del día (Premium)','Average and max heart rate and zone in each workout summary; at rest, for your State of the day (Premium)',{pt:'Pulso médio, máximo e zona no resumo de cada treino; em repouso, para o seu Estado do dia (Premium)'}))}${tg('sleep',tx('Sueño','Sleep'),tx('Horas de la última noche; con Premium, cuentan en tu Estado del día','Hours last night; with Premium, they count in your State of the day',{pt:'Horas da última noite; com o Premium, contam no seu Estado do dia'}))}${tg('hrv',tx('Variabilidad del pulso','Heart rate variability'),tx('RMSSD en milisegundos; con Premium, se compara con tu línea base en el Estado del día','RMSSD in milliseconds; with Premium, compared with your baseline in the State of the day',{pt:'RMSSD em milissegundos; com o Premium, comparada com sua linha de base no Estado do dia'}))}${IOS && s.wkPerm ? tg('wk',tx('Entrenos','Workouts',{pt:'Treinos'}),tx('Los de tu Apple Watch u otras apps entran en Mi historial: cuentan para la racha, tus minutos de la semana y la recuperación','Those from your Apple Watch or other apps go into My history: they count for your streak, your weekly minutes and recovery',{pt:'Os do seu Apple Watch ou de outros apps entram no Meu histórico: contam para a sequência, seus minutos da semana e a recuperação'})) : ''}</div>
        <div class="sec">Guardar en Health Connect</div><div class="card" style="padding:4px 12px">${tg('writeWorkouts','Entrenos','Como calorías activas estimadas por duración e intensidad', true)}${tg('writeWeight','Peso','Cuando registras tu peso en Cuerpo', true)}${tg('writeFood','Comidas','Las calorías de lo que añades hoy a tu diario', true)}${tg('writeWater','Agua','Cada vaso o botella que sumas', true)}</div>
        <div class="xs mut" style="margin:-4px 4px 8px;line-height:1.4">Si quitas algo del diario o del agua, bórralo también en Health Connect: PandarIA solo añade.</div>
        <div class="sec">PandarIA</div><div class="card" style="padding:4px 12px">${tg('useInPandaria','Usar mis pasos en las recomendaciones','Ajusta tus calorías diarias según tu actividad', true)}<button class="srow" data-a="estadoVer"><span class="grow"><div class="b">${tx('Estado del día','State of the day')}${prem ? '' : ' 🔒'}</div><div class="xs mut">${tx('Tu pulso en reposo, tu sueño y tu variabilidad del pulso frente a tu propia media','Your resting heart rate, sleep and heart rate variability against your own average',{pt:'Seu pulso em repouso, seu sono e sua variabilidade do pulso frente à sua própria média'})}</div></span>${I('right',16)}</button></div>
        <div class="row" style="gap:8px;margin-top:14px"><button class="btn grow sm" data-a="hcSettings">Permisos en Health Connect</button><button class="btn grow sm danger" data-a="hcOff">Desconectar</button></div>`;
    }
    b += `<p class="xs mut" style="line-height:1.5;margin-top:16px">Tus datos de salud se quedan en tu teléfono: PandarIA Fit no los envía a ningún servidor. <button class="link xs" data-a="hcPrivacy">Política de privacidad</button></p>`;
    return lhdr('Health Connect') + `<div class="lbody">${b}</div>`;
  };
  A.hcMenu = () => { openLayer('hcMenu'); if (HCS().on) hcSync(true).then(refreshHc); };
  A.hcConnect = () => hcConnect();
  // 1.3: pide los permisos nuevos (sueño y variabilidad del pulso) a quien ya tenía Health Connect conectado
  A.hcPerm13 = () => hcAviso(async () => { try{ await HC.requestAuthorization({read: HC_READ, write: HC_WRITE}); }catch(e){} const s = HCS(); s.perm13 = true; save(); await hcSync(true); refreshHc(); });
  A.hcPrivacyAviso = () => { closeModal(); A.hcPrivacy(); };
  A.hcTog = async k => { const s = HCS(); s[k] = !s[k]; save(); refreshTop();
    if (k === 'wk' && s.wk) hcWorkouts(Date.now());
    if (s[k] && (k === 'writeFood' || k === 'writeWater')) try{ await HC.requestAuthorization({read: HC_READ, write: HC_WRITE}); }catch(e){ s[k] = false; save(); refreshTop(); toast('Falta el permiso en Health Connect'); } };
  A.hcSyncNow = async () => { toast('Actualizando…'); await hcSync(true); refreshHc(); };
  A.hcSettings = () => { try{ HC.openHealthConnectSettings(); }catch(e){} };
  A.hcOff = () => confirmBox({title:'¿Desconectar Health Connect?', text:'Dejaremos de leer y guardar datos. Para quitar también los permisos, hazlo en los ajustes de Health Connect.', okText:'Desconectar', danger:true, ok:() => { HCS().on = false; save(); refreshTop(); }});
  SCREENS.privacy = p => lhdr('Privacidad') + `<div class="lbody" style="line-height:1.55">${p.html || 'Cargando…'}</div>`;
  A.hcPrivacy = async () => { let html = ''; try{ const t = await (await fetch('privacypolicy.html')).text(); html = (t.match(/<main[^>]*>([\s\S]*)<\/main>/) || [,''])[1]; }catch(e){} openLayer('privacy', {html: html || 'No se pudo cargar la política de privacidad.'}); };

  // Ajustes: tema del sistema, Health Connect y versión real
  const _vaN = viewAjustes;
  viewAjustes = function(){
    let h = _vaN.apply(this, arguments);
    const s = HCS();
    const row = `<div class="sec">Salud</div><div class="card" style="padding:0 12px"><button class="srow" data-a="hcMenu"><span class="si">${I('flame',20)}</span><span class="grow"><div class="b">Health Connect</div><div class="xs mut">${s.on ? 'Conectado' + (HD.steps != null ? ` · ${HD.steps.toLocaleString(window.LOC?LOC():'es')} pasos hoy` : '') : 'Pasos, peso y pulso de Samsung Health'}</div></span>${I('right',18)}</button></div>`;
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
      const card = `<div class="card row" data-a="hcMenu" style="gap:10px;cursor:pointer;padding:10px 14px"><span style="color:var(--bad)">${I('flame',18)}</span><div class="grow sm"><b>${HD.steps.toLocaleString(window.LOC?LOC():'es')} pasos hoy</b> <span class="mut">· media ${(HD.steps7 || 0).toLocaleString(window.LOC?LOC():'es')}${HD.hr ? ` · pulso ${HD.hr} lpm` : ''}</span>${typeof pasosMeta === 'function' ? (m => `<div class="xs mut" style="margin-top:2px">${tx(`Tu meta: ${m[0].toLocaleString(LOC())} pasos al día (${m[1].toLocaleString(LOC())} si quieres más)`, `Your goal: ${m[0].toLocaleString(LOC())} steps a day (${m[1].toLocaleString(LOC())} if you want more)`,{pt:`Sua meta: ${m[0].toLocaleString(LOC())} passos por dia (${m[1].toLocaleString(LOC())} se quiser mais)`})}${(HD.steps7 || 0) > 0 && HD.steps7 < kb('pasos.meta').bajo ? ' · ' + tx('sube 500–1.000 pasos al día cada semana', 'add 500–1,000 steps a day each week', {pt:'suba 500–1.000 passos por dia a cada semana'}) : ''}</div>`)(pasosMeta()) : ''}</div>${I('right',16)}</div>`;
      h = h.replace('<div class="stats">', card + '<div class="stats">');
    }
    return h;
  };

  // Arranque de las fases 3 a 7
  /* ---------- Liquid Glass nativo (rama ios-liquid-glass · solo iPhone con iOS 26 o posterior) ----------
     La barra de pestañas pasa a ser una barra flotante nativa de vidrio (UIGlassEffect) y los avisos de confirmar
     y los menús sencillos pasan a avisos y hojas nativas de iOS (UIAlertController), que en iOS 26 salen con Liquid Glass.
     La barra HTML sigue debajo, invisible: la nativa solo se muestra cuando la HTML estaría a la vista
     (ni pantallas encima, ni ventanas, ni el entreno a pantalla completa), y al tocar una pestaña nativa
     se pulsa la pestaña HTML, así que toda la lógica de siempre se mantiene. En iOS anteriores no cambia nada. */
  const GL = IOS ? P('PFGlass') : null;
  const GL_SYM = {rutinas:'dumbbell.fill', nutricion:'leaf.fill', historial:'clock.arrow.circlepath', ajustes:'gearshape.fill', mipandaria:'trophy.fill'};
  let glassUlt = '', glassPend = false, glassAccent = '#ff7a1a';
  const glassHex = () => { try{ const d = document.createElement('span'); d.style.color = 'var(--act)'; document.body.appendChild(d);
    const m = getComputedStyle(d).color.match(/\d+/g); d.remove(); if (m && m.length >= 3) return '#' + m.slice(0, 3).map(n => (+n).toString(16).padStart(2, '0')).join(''); }catch(e){} return '#ff7a1a'; };
  // ¿Se vería la barra HTML? Se mira qué hay encima de ella: si lo de arriba es la propia barra, no hay nada tapándola.
  function glassNavVisible(){
    const nav = document.getElementById('nav'); if (!nav || !nav.querySelector('button')) return false;
    if (typeof LAYERS !== 'undefined' && LAYERS.length) return false;
    if (typeof MODALS !== 'undefined' && MODALS.length) return false;
    const r = nav.getBoundingClientRect(); if (!r.width || !r.height) return false;
    if (getComputedStyle(nav).display === 'none') return false;
    if (document.elementFromPoint){ const el = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(20, r.height / 2)); if (el && !nav.contains(el)) return false; }
    return true;
  }
  function glassItems(){
    return [...document.querySelectorAll('#nav button[data-v]')].map(b => {
      const id = b.dataset.v, nl = b.querySelector('.nl');
      const locked = id === 'mipandaria' && typeof mpS === 'function' && !mpS().unl;
      return {id, title: (nl ? nl.textContent : id).trim(), symbol: locked ? 'lock.fill' : (GL_SYM[id] || 'circle'), dot: !!b.querySelector('.dot')};
    });
  }
  function glassSync(){
    glassPend = false;
    if (!window.PF_GLASS) return;
    const on = document.querySelector('#nav button.on'), items = glassItems();
    const st = {items, selected: on ? on.dataset.v : '', accent: glassAccent, visible: glassNavVisible()};
    const k = JSON.stringify(st); if (k === glassUlt) return; glassUlt = k;
    window.PF_GLASS_ESTADO = st;
    safe(() => GL.setBar(st));
  }
  const glassPedir = () => { if (glassPend) return; glassPend = true; (window.requestAnimationFrame || setTimeout)(glassSync); };
  window.PF_glassSync = () => { glassUlt = ''; glassSync(); };
  async function glassInit(){
    if (!GL || !GL.info) return;
    let r = null; try{ r = await GL.info(); }catch(e){ return; }
    if (!r || !r.glass) return;
    window.PF_GLASS = true; document.documentElement.classList.add('glass-ios');
    glassAccent = glassHex();
    safe(() => GL.addListener('barTap', e => { const b = document.querySelector(`#nav button[data-v="${e && e.id}"]`); if (b) b.click(); glassPedir(); }));
    try{ new MutationObserver(glassPedir).observe(document.getElementById('app') || document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style']});
      new MutationObserver(() => { glassAccent = glassHex(); glassPedir(); }).observe(document.documentElement, {attributes: true, attributeFilter: ['class', 'data-theme', 'style']}); }catch(e){}
    window.addEventListener('resize', glassPedir);
    setInterval(glassPedir, 1500);
    // Avisos nativos: solo los de texto simple (sin campos, listas ni enlaces); los demás siguen siendo los de la app
    const conf0 = window.confirmBox, sheet0 = window.sheet;
    // texto plano y traducido (la app traduce el HTML al pintarlo; aquí se traduce antes de mandarlo a iOS)
    const plano = t => { const d = document.createElement('div'); d.innerHTML = String(t || ''); const x = d.textContent.replace(/[ \t]+\n/g, '\n').trim();
      const tr1 = l => { try{ return typeof trS === 'function' ? trS(l) : l; }catch(e){ return l; } };
      // la marca de opción elegida («  ✓») se separa para traducir el texto y se vuelve a poner
      return x.split('\n').map(l => { const m = l.match(/^(.*?)(\s*✓)$/); return m ? tr1(m[1]) + m[2] : tr1(l); }).join('\n'); };
    window.confirmBox = function(o){
      o = o || {};
      if (o.extra || o.html || /<(?!br\s*\/?>)[a-z]/i.test(String(o.text || ''))) return conf0(o);
      // si «no» hace algo (no es solo cerrar), es un botón normal; si no, es el de cancelar
      const botones = [{title: plano(o.okText || tx('Aceptar', 'OK', {pt: 'Aceitar'})), style: o.danger ? 'destructive' : 'default'}, {title: plano(o.noText || tx('Cancelar', 'Cancel', {pt: 'Cancelar'})), style: o.no ? 'default' : 'cancel'}];
      GL.alert({title: plano(o.title), message: plano(String(o.text || '').replace(/<br\s*\/?>/gi, '\n')), buttons: botones}).then(r => {
        setTimeout(() => { try{ if (r && r.index === 0){ o.ok && o.ok(); } else if (o.no) o.no(); }catch(e){} glassPedir(); }, 30);
      }).catch(() => conf0(o));
    };
    window.sheet = function(title, items){
      const L = (items || []).filter(it => !it.sep);
      if (!L.length || L.some(it => it.head || it.desc || it.right || typeof it.fn !== 'function' || !it.label)) return sheet0(title, items);
      const botones = L.map(it => ({title: plano(it.label), style: it.danger ? 'destructive' : 'default'})).concat([{title: tx('Cancelar', 'Cancel', {pt: 'Cancelar'}), style: 'cancel'}]);
      GL.actions({title: plano(title || ''), buttons: botones}).then(r => {
        const it = r && L[r.index]; setTimeout(() => { try{ it && it.fn(); }catch(e){} glassPedir(); }, 30);
      }).catch(() => sheet0(title, items));
    };
    glassSync();
  }
  window.PF_glassInit = glassInit;

  function init2(){
    if (PN) PN.addListener('nativeAction', onNativeAction);
    if (App){
      App.addListener('appUrlOpen', e => openUrl(e && e.url));
      safe(() => App.getLaunchUrl().then(r => r && r.url && openUrl(r.url)));
      safe(() => App.getInfo().then(i => { APPV = i.version || ''; }));
    }
    if (S.settings.theme === 'system') applyTheme();
    consumeWidget(); pushWidgets(true); svcResync(); svcSync(true);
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
      App.addListener('pause', () => { save(true); writeBackup(); onPauseNotif(); svcSync(true); pushWidgets(true); });
      App.addListener('resume', () => { onResumeNotif(); svcResync(); consumeWidget(); hcSync(false); if (S.active || (typeof INT !== 'undefined' && INT)) { awakeOn = false; keepAwake(); } render.keep = true; render(); if (LAYERS.length && !capaConCampos()) refreshTop(); });
    }
    if (S.active) keepAwake();
    setupNotif();
    init2();
    glassInit();
    setTimeout(() => safe(() => Splash.hide({fadeOutDuration: 250})), 150);
    if (sessionStorage.getItem('pf-restored')){ sessionStorage.removeItem('pf-restored'); setTimeout(() => toast('Recuperamos tus datos de la copia interna'), 800); }
    setTimeout(writeBackup, 4000);
    // Copia exacta de los datos de antes de una actualización (la crea load() al migrar). No se sobrescribe nunca.
    if (window.PF_PREMIG){ const p = window.PF_PREMIG, path = 'pandaria-antes-v' + p.from + '.json';
      FS.stat({path, directory:'DATA'}).catch(() => FS.writeFile({path, directory:'DATA', encoding:'utf8', data:p.raw})).catch(()=>{}); }
  }
  // Espera a que la app termine de arrancar (S cargado) antes de conectar lo nativo
  const whenReady = () => new Promise(res => { const go = () => (typeof S !== 'undefined' && S) ? res() : setTimeout(go, 50);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go(); });
  restoreIfNeeded().then(restored => { if (!restored) whenReady().then(init); });
})();
