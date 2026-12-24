// 2.0 · la música que se descarga, probada con la app de verdad (APK en un emulador y app de iPhone en el simulador).
// Este archivo NO va en la app: el trabajo «Música real» lo añade solo a la copia que compila para probar. Cada paso sale en la
// consola como «MUSREAL {…}» y al final «MUSREAL FIN n»; el trabajo lo lee del registro del sistema.
(async () => {
  const di = (n, ok, x) => console.log('MUSREAL ' + JSON.stringify({ n, ok: !!ok, x: String(x === undefined ? '' : x).slice(0, 300) })); let mal = 0, tot = 0;
  const ok = (n, c, x) => { tot++; if (!c) mal++; di(n, c, x); };
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const conTope = (p, ms, t) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('tarda más de ' + ms / 1000 + ' s en ' + t)), ms))]);
  // carga de verdad en el reproductor del sistema: duración y salto (el salto pide un trozo del archivo)
  const suena = (src, d) => conTope(new Promise((si, no) => { const a = new Audio(); a.preload = 'auto'; a.muted = true;
    a.addEventListener('error', () => no(new Error('error ' + (a.error && a.error.code) + ' ' + (a.error && a.error.message)))); a.addEventListener('loadedmetadata', () => { const dur = a.duration; if (Math.abs(dur - d) > 3) return no(new Error('dura ' + dur + ' y debe durar ' + d)); a.addEventListener('seeked', () => si(Math.round(dur) + ' s, salto a ' + Math.round(a.currentTime))); a.currentTime = Math.floor(dur / 2); }); a.src = src; a.load(); }), 30000, 'cargar ' + src);
  const oir = async (n, src, d) => { let r; try { r = await suena(src, d); } catch (e) { r = 'FALLA ' + e.message; } ok(n, !/^FALLA/.test(r), r); };
  try {
    await espera(6000);
    const P = window.PFMusica; ok('PFMusica existe', P); if (!P) throw new Error('sin PFMusica');
    if (window.PFMusReal) return; window.PFMusReal = 1;
    ok('la app sabe la red', ['wifi', 'datos'].includes(await P.red()), await P.red());
    for (const x of await P.lista()) await P.borrar(x.id);
    ok('al empezar no hay canciones descargadas', (await P.lista()).length === 0);
    const y = MUSICA.canciones.find(x => x.f); await oir('yoga suena desde dentro de la app', y.f, y.d);
    const cat = await conTope(P.texto(MUS_HOSTS[1] + 'catalogo.json'), 30000, 'la lista'); ok('la lista de canciones se lee', JSON.parse(cat).canciones.length >= 13 && JSON.parse(cat).canciones.every(x => x.desde), cat.length + ' letras');
    const c = MUSICA.canciones.find(x => x.r); let t = Date.now();
    await conTope(P.bajar(c.id, MUS_HOSTS[1] + c.r, c.b), 90000, 'bajar'); let L = await P.lista();
    ok('una canción baja entera', L.length === 1 && L[0].id === c.id && L[0].b === c.b, JSON.stringify(L) + ' en ' + (Date.now() - t) + ' ms');
    await oir('suena desde el archivo descargado', P.src(c.id), c.d);
    let e1 = ''; try { await conTope(P.bajar('t0-gym-mal-tamano', MUS_HOSTS[1] + c.r, c.b + 1), 90000, 'bajar mal'); } catch (e) { e1 = e.message; }
    ok('si el tamaño no cuadra, no se guarda', /tamano/.test(e1) && (await P.lista()).length === 1, e1);
    e1 = ''; try { await conTope(P.bajar('t0-gym-no-existe', MUS_HOSTS[1] + 't0/gym/no-existe.m4a', 100), 60000, 'bajar 404'); } catch (e) { e1 = e.message || 'error'; }
    ok('si no existe, no queda nada a medias', e1 && (await P.lista()).length === 1, e1);
    await P.borrar(c.id); await P.borrar(c.id); ok('se borra (y borrar dos veces no da error)', (await P.lista()).length === 0);
    // el camino completo de la app: «Descargar todas»
    S.settings.onboarded = true; S.settings.t1Visto = 1; S.profile = Object.assign(S.profile || {}, { name: 'Emu', age: 33, height: 176, weight: 79, sex: 'h', injuries: [] }); musCfg().gym = true;
    await musDisco(); MUSD.tengo = new Set(); t = Date.now(); A.musBajarTodas(); for (let i = 0; i < 240 && (MUSD.corre || MUSD.tengo.size < 13); i++) { await espera(1000); if (!MUSD.corre && i > 5) break; }
    L = await P.lista(); const b = L.reduce((s, x) => s + x.b, 0); ok('«Descargar todas» baja las 13', L.length === 13 && MUSD.tengo.size === 13, L.length + ' canciones, ' + (b / 1e6).toFixed(1) + ' MB en ' + Math.round((Date.now() - t) / 1000) + ' s · fallo: ' + MUSD.fallo);
    const h = MUSICA.canciones.filter(x => x.r)[9]; await oir('otra canción descargada suena', P.src(h.id), h.d);
  } catch (e) { mal++; di('se cortó', false, e && (e.stack || e.message || e)); }
  console.log('MUSREAL FIN ' + JSON.stringify({ tot, mal }));
})();
