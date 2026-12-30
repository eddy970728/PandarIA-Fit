/* ============ PandarIA Fit · Liquid Glass nativo en iPhone (rama ios-liquid-glass) ============
   Archivo aparte de native.js: solo actúa en iPhone con el complemento nativo PFGlass (plugins/pandaria-glass)
   y con iOS 26 o posterior (lo dice info()). En el navegador, en Android y en iOS anteriores no hace nada. */
(function(){
  const C = window.Capacitor;
  if (!C || !C.getPlatform || C.getPlatform() !== 'ios') return;
  const IOS = true;
  // Al arrancar, en iOS 26+ se esconde ya la barra HTML para que no se vean dos barras un instante mientras sale la nativa;
  // si al final no hay vidrio (sin complemento o iOS anterior), se vuelve a mostrar
  // (no se mira la versión en el userAgent: iOS 26 dice «18_6» ahí; info() del complemento lo resuelve en milisegundos)
  const ESPERA = true; if (ESPERA) document.documentElement.classList.add('glass-wait');
  const finEspera = () => document.documentElement.classList.remove('glass-wait');
  if (ESPERA) setTimeout(() => { if (!window.PF_GLASS) finEspera(); }, 4000);
  const P = name => (C.Plugins && C.Plugins[name]) || (C.registerPlugin ? C.registerPlugin(name) : null);
  const safe = (fn) => { try { const r = fn(); if (r && r.catch) r.catch(()=>{}); return r; } catch(e){} };
  /* ---------- Liquid Glass nativo (rama ios-liquid-glass · solo iPhone con iOS 26 o posterior) ----------
     La barra de pestañas pasa a ser una barra flotante nativa de vidrio (UIGlassEffect) y los avisos de confirmar
     y los menús sencillos pasan a avisos y hojas nativas de iOS (UIAlertController), que en iOS 26 salen con Liquid Glass.
     La barra HTML sigue debajo, invisible: la nativa solo se muestra cuando la HTML estaría a la vista
     (ni pantallas encima, ni ventanas, ni el entreno a pantalla completa), y al tocar una pestaña nativa
     se pulsa la pestaña HTML, así que toda la lógica de siempre se mantiene. En iOS anteriores no cambia nada. */
  const GL = IOS ? P('PFGlass') : null;
  // 2.0 · icono de la app por categoría e idioma (iOS enseña su propio aviso al cambiarlo)
  if (GL) window.PF_icono = n => GL.icono({ nombre: n });
  const GL_SYM = {rutinas:'dumbbell.fill', nutricion:'leaf.fill', historial:'clock.arrow.circlepath', ajustes:'gearshape.fill', mipandaria:'chart.xyaxis.line', agua:'drop.fill', ayuno:'timer', mas:'ellipsis.circle.fill'};
  let glassUlt = '', glassPend = false, glassAccent = '#ff7a1a';
  const glassHex = () => { try{ const d = document.createElement('span'); d.style.color = 'var(--act)'; document.body.appendChild(d);
    const m = getComputedStyle(d).color.match(/\d+/g); d.remove(); if (m && m.length >= 3) return '#' + m.slice(0, 3).map(n => (+n).toString(16).padStart(2, '0')).join(''); }catch(e){} return '#ff7a1a'; };
  // ¿Se vería la barra HTML? Se mira qué hay encima de ella: si lo de arriba es la propia barra, no hay nada tapándola.
  function glassNavVisible(){
    const nav = document.getElementById('nav'); if (!nav || !nav.querySelector('button')) return false;
    if (typeof LAYERS !== 'undefined' && LAYERS.length) return false;
    if (typeof MODALS !== 'undefined' && MODALS.length) return false;
    const r = window.PF_zVista ? window.PF_zVista(nav) : nav.getBoundingClientRect(); if (!r.width || !r.height) return false;
    if (getComputedStyle(nav).display === 'none') return false;
    if (document.elementFromPoint){ const el = document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(20, r.height / 2)); if (el && !nav.contains(el) && !(el.closest && el.closest('.pfpop'))) return false; }   // 2.0: las ventanitas no tapan la barra (antes la escondían y volvía a salir: parpadeo)
    return true;
  }
  function glassItems(){
    return [...document.querySelectorAll('#nav button[data-v]')].map(b => {
      const id = b.dataset.v, nl = b.querySelector('.nl');
      const locked = id === 'mipandaria' && typeof mpS === 'function' && !mpS().unl;
      // 1.13 · nombres cortos para que nunca salgan cortados con «…» (en portugués iOS también dice «Ajustes»)
      const CORTO = {'Configurações': 'Ajustes', 'Configuração': 'Ajustes', 'Histórico de treinos': 'Histórico'};
      const tt = (nl ? nl.textContent : id).trim();
      return {id, title: CORTO[tt] || tt, symbol: locked ? 'lock.fill' : (GL_SYM[id] || 'circle'), dot: !!b.querySelector('.dot')};
    });
  }
  function glassSync(){
    glassPend = false;
    if (!window.PF_GLASS) return;
    // 2.0 · con la ventanita de «Más» abierta, «Más» queda marcado en la barra nativa (no salta el resaltado de un lado a otro)
    const on = document.getElementById('masPop') ? document.querySelector('#nav button[data-v="mas"]') : document.querySelector('#nav button.on'), items = glassItems();
    const st = {items, selected: on ? on.dataset.v : '', accent: glassAccent, visible: glassNavVisible()};
    const k = JSON.stringify(st); if (k === glassUlt) return; glassUlt = k;
    window.PF_GLASS_ESTADO = st;
    safe(() => GL.setBar(st));
  }
  const glassPedir = () => { if (glassPend) return; glassPend = true; (window.requestAnimationFrame || setTimeout)(glassSync); };
  window.PF_glassSync = () => { glassUlt = ''; glassSync(); };
  async function glassInit(){
    if (!GL || !GL.info) return finEspera();
    let r = null; try{ r = await GL.info(); }catch(e){ return finEspera(); }
    try{ if (r && typeof window.aplicarFmtDisp === 'function') window.aplicarFmtDisp(r.region, r.decimal); }catch(e){}   // 1.13: coma o punto como el iPhone
    if (!r || !r.glass) return finEspera();
    window.PF_GLASS = true; document.documentElement.classList.add('glass-ios'); finEspera();
    glassAccent = glassHex();
    safe(() => GL.addListener('barTap', e => { const b = document.querySelector(`#nav button[data-v="${e && e.id}"]`); if (b) b.click(); glassPedir(); }));
    // 1.14 · rendimiento: las figuras animadas y los relojes cambian muchas veces por segundo y no mueven la barra;
    // antes cada cambio volvía a medir la página para la barra de vidrio (tirones al desplazar)
    const IGNORA = '[data-anim],.exsvg,.tick-clock,.tick-int,#rb,#tb,#restov,#pfMus,#it,#gt';
    const cambio = recs => { for (const r of recs){ const t = r.target && (r.target.nodeType === 1 ? r.target : r.target.parentElement);
      if (!t || !t.closest || !t.closest(IGNORA)) return glassPedir(); } };
    try{ new MutationObserver(cambio).observe(document.getElementById('app') || document.body, {childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style']});
      new MutationObserver(() => { glassAccent = glassHex(); glassPedir(); }).observe(document.documentElement, {attributes: true, attributeFilter: ['class', 'data-theme', 'style']}); }catch(e){}
    window.addEventListener('resize', () => { glassUlt = ''; glassPedir(); }); // al girar, iOS recoloca el resaltado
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
      const botones = [{title: plano(o.okText || tx('Aceptar', 'OK', {pt: 'Aceitar'})), style: o.danger ? 'destructive' : 'default'}, {title: plano(o.noText || tx('Cancelar', 'Cancel', {pt: 'Cancelar'})), style: o.no ? (o.danger2 ? 'destructive' : 'default') : 'cancel'}];
      // 1.13 · si «no» hace algo (p. ej. «Eliminar de todos modos»), también hay un «Cancelar» que solo cierra
      if (o.no && o.cancelar) botones.push({title: plano(typeof o.cancelar === 'string' ? o.cancelar : tx('Cancelar', 'Cancel', {pt: 'Cancelar'})), style: 'cancel'});
      GL.alert({title: plano(o.title), message: plano(String(o.text || '').replace(/<br\s*\/?>/gi, '\n')), buttons: botones}).then(r => {
        setTimeout(() => { try{ if (r && r.index === 0){ o.ok && o.ok(); } else if (r && r.index === 1 && o.no) o.no(); }catch(e){} glassPedir(); }, 30);
      }).catch(() => conf0(o));
    };
    // 1.13 · dónde tocó el dedo por última vez (el botón): los menús nativos salen pegados a él, como en las apps de Apple
    let toque = null;
    document.addEventListener('pointerdown', e => { const b = e.target && e.target.closest && e.target.closest('button,[data-a],.srow'); if (!b) return;
      const r = window.PF_zVista ? window.PF_zVista(b) : b.getBoundingClientRect(); toque = {x: r.left, y: r.top, w: r.width, h: r.height, t: Date.now()}; }, true);
    const ancla = () => toque && Date.now() - toque.t < 2500 && toque.w > 0 ? {x: toque.x, y: toque.y, w: toque.w, h: toque.h} : null;
    window.sheet = function(title, items){
      const L = (items || []).filter(it => !it.sep);
      if (!L.length || L.some(it => it.head || it.desc || it.right || typeof it.fn !== 'function' || !it.label)) return sheet0(title, items);
      const botones = L.map(it => ({title: plano(it.label), style: it.danger ? 'destructive' : 'default'})).concat([{title: tx('Cancelar', 'Cancel', {pt: 'Cancelar'}), style: 'cancel'}]);
      GL.actions({title: plano(title || ''), buttons: botones, ancla: ancla()}).then(r => {
        const it = r && L[r.index]; setTimeout(() => { try{ it && it.fn(); }catch(e){} glassPedir(); }, 30);
      }).catch(() => sheet0(title, items));
    };
    glassSync();
  }
  window.PF_glassInit = glassInit;

  // Espera a que la app termine de arrancar (S cargado y la barra pintada)
  const listo = () => typeof S !== 'undefined' && S && document.getElementById('nav');
  const go = () => listo() ? glassInit() : setTimeout(go, 80);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
