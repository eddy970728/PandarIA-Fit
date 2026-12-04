/* PandarIA Fit · recorrido visual automático para el simulador de iPhone (solo lo inyecta .github/workflows/ios-glass-visual.yml).
   Prepara un usuario de prueba y, con un horario fijo, cambia de pestaña tocando y deslizando la barra de vidrio,
   abre pantallas, ventanas, avisos y menús nativos, cambia de idioma y de tema y hace un entreno. El flujo de GitHub
   saca una captura por segundo y graba vídeo; cada paso queda escrito en pantalla (arriba) y en window.TOUR_LOG. */
(function(){
  const T0 = Date.now(); window.TOUR_LOG = [];
  const marca = txt => { window.TOUR_LOG.push(((Date.now() - T0) / 1000).toFixed(1) + 's ' + txt);
    let el = document.getElementById('tourMarca');
    if (!el){ el = document.createElement('div'); el.id = 'tourMarca'; el.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top) + 2px);left:50%;transform:translateX(-50%);z-index:99999;background:#000c;color:#0f0;font:600 11px ui-monospace,monospace;padding:2px 8px;border-radius:8px;pointer-events:none;max-width:92vw;white-space:nowrap;overflow:hidden'; document.body.appendChild(el); }
    el.dataset.t = txt; };
  // reloj en la etiqueta (cada 100 ms): marca el segundo exacto de cada fotograma y obliga al vídeo a grabar sin saltos
  setInterval(() => { const el = document.getElementById('tourMarca'); if (el) el.textContent = ((Date.now() - T0) / 1000).toFixed(1) + 's · ' + el.dataset.t; }, 100);
  const listo = () => typeof S !== 'undefined' && S && typeof generateProgram === 'function' && document.getElementById('nav');
  const sembrar = () => {
    S.settings.onboarded = true; S.settings.lang = 'es';
    S.settings.notif = Object.assign(S.settings.notif || {}, {asked: true});
    S.profile = Object.assign(S.profile || {}, {name: 'Eddy', age: 30, height: 178, weight: 80, sex: 'h', fitness: 'activo', injuries: []});
    if (!S.routines.length){
      const prog = generateProgram({goal: 'musculo', days: 3, minutes: 60, level: LEVELS[1] || 1, priorities: [], equip: S.settings.equip});
      prog.forEach(d => S.routines.push(newRoutine({name: d.name, items: d.items, pandaria: true, goal: 'musculo', source: 'pandaria'})));
      for (let k = 0; k < 6; k++){ const r = S.routines[k % S.routines.length], end = Date.now() - (1 + k * 2) * DAY;
        S.sessions.push({id: 'tv' + k, routineId: r.id, routineName: r.name, start: end - 3600000, end, intensity: 7, items: [], prs: [], vol: 0}); }
    }
    save(); MODALS.length = 0; renderModals(); LAYERS.length = 0; renderLayers(); TAB = 'rutinas'; render();
  };
  const G = () => window.Capacitor && (window.Capacitor.Plugins && window.Capacitor.Plugins.PFGlass || (window.Capacitor.registerPlugin && window.Capacitor.registerPlugin('PFGlass')));
  const limpio = () => { if (MODALS.length){ MODALS.length = 0; renderModals(); } };
  const pasos = [
    [3, 'Rutinas (inicio)', () => limpio()],
    [6, 'Toque nativo: Nutrición', () => G().debugTap({index: 1})],
    [9, 'Toque nativo: Historial', () => G().debugTap({index: 3})],
    [12, 'Toque nativo: Ajustes', () => G().debugTap({index: 4})],
    [15, 'Deslizar el dedo de Ajustes a Nutrición y soltar', () => G().debugDrag({from: 4, to: 1, release: true, step: 0.5})],
    [20, 'Deslizar de Nutrición a Historial SIN soltar en la barra (cancelar)', () => G().debugDrag({from: 1, to: 3, release: false, step: 0.5})],
    [24, 'Toque nativo: Rutinas', () => G().debugTap({index: 0})],
    [27, 'Pantalla encima (perfil): la barra se esconde', () => openLayer('profile')],
    [31, 'Cerrar pantalla: la barra vuelve', () => closeLayer()],
    [34, 'Menú nativo: Descanso por defecto', () => A.setRestDef()],
    [39, 'Contestar menú: Cancelar', () => G().debugAnswer({index: 99})],
    [41, 'Aviso nativo: ¿Descartar entreno? (prueba)', () => confirmBox({title: '¿Descartar entreno?', text: 'No se guardará nada de esta sesión.', okText: 'Descartar', danger: true, ok: () => marca('ERROR: se ejecutó Descartar')})],
    [45, 'Contestar aviso: Cancelar', () => G().debugAnswer({index: 1})],
    [48, 'Ventana de la app (con negrita): la barra se esconde', () => { const r = S.routines[0]; if (r) deleteRoutineAsk(r.id); }],
    [52, 'Cerrar ventana: la barra vuelve', () => limpio()],
    [55, 'Idioma: English', () => A.setLang('en')],
    [60, 'Idioma: Português', () => A.setLang('pt')],
    [65, 'Idioma: Español', () => { A.setLang('es'); setTimeout(limpio, 300); }],
    [69, 'Tema claro', () => A.setThemeMode('light')],
    [74, 'Tema oscuro', () => A.setThemeMode('dark')],
    [78, 'Empezar entreno: pantalla completa, sin barra', () => { limpio(); const r = S.routines[0]; if (r) A.startWorkout(r.id); setTimeout(limpio, 600); }],
    [84, 'Minimizar entreno: vuelve la barra con «Entreno en curso»', () => A.wkMin()],
    [89, 'Descartar el entreno de prueba', () => { S.active = null; save(); render(); }],
    [92, 'Deslizar por toda la barra y soltar en Mi PandarIA o Historial', () => G().debugDrag({from: 0, to: 2, release: true, step: 0.6})],
    [97, 'Volver a Rutinas', () => G().debugTap({index: 0})],
    [100, 'Menú nativo otra vez (¿sale al instante?)', () => A.setRestDef()],
    [104, 'Contestar menú: Cancelar', () => G().debugAnswer({index: 99})],
    [107, 'Menú con «Eliminar» que abre un aviso al elegirlo', () => sheet('Rutina de prueba', [{label: 'Eliminar', danger: true, fn: () => confirmBox({title: '¿Eliminar rutina de prueba?', text: 'Es solo una prueba.', okText: 'Eliminar', danger: true, ok: () => marca('ERROR: se eliminó')})}])],
    [110, 'Elegir «Eliminar»: debe salir el aviso enseguida', () => G().debugAnswer({index: 0})],
    [114, 'Contestar aviso: Cancelar', () => G().debugAnswer({index: 1})],
    [117, 'FIN DEL RECORRIDO', () => {}]
  ];
  const go = () => {
    if (!listo()) return setTimeout(go, 200);
    sembrar(); marca('Usuario de prueba listo');
    pasos.forEach(([t, nombre, fn]) => setTimeout(() => { marca(nombre); try{ const r = fn(); if (r && r.catch) r.catch(e => marca('ERROR ' + nombre + ': ' + e)); }catch(e){ marca('ERROR ' + nombre + ': ' + e.message); } }, t * 1000));
    window.addEventListener('error', e => marca('ERROR JS: ' + (e.message || e)));
  };
  setTimeout(go, 1500);
})();
