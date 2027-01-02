// 2.0 · Batería 5 (23 dic, pruebas nocturnas): toques al azar con un usuario de 2 años que guarda en archivos,
// en Premium, en gratis y como fundador gratis, pasando por «Tu fuerza», «Qué aprendió PandarIA» y la pantalla de Premium.
// No debe saltar ningún error de la app; al final el cuaderno está sellado y el disco tiene exactamente lo que hay en memoria.
import { abrir, prepara, fondo, espera, datos, igual, dif, sinVisto, leerDisco } from './b5-comun.mjs';
const DE_JSDOM = /createObjectURL|HTMLMediaElement|Not implemented|scrollTo is not a function|scrollBy is not a function|navigation \(except hash changes\)|speechSynthesis/;
const TOQUES = +process.env.TOQUES || 400, SEMILLAS = (process.env.SEMILLAS || '41,42').split(',').map(Number);
const MODOS = ['premium', 'gratis', 'fundador'];
const res = []; let mal = 0;
const base = await prepara(2, 10);
for (const semilla of SEMILLAS) for (const modo of MODOS) {
  let x = semilla * 7919 + MODOS.indexOf(modo); const r = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648;
  const B = fondo(); const IDB = new Map(base.IDB);
  const a = await abrir({ B, ls: base.ls, idb: IDB, antes: w => { w.speechSynthesis = { speak() {}, cancel() {}, getVoices: () => [] }; w.URL.createObjectURL = () => 'blob:x'; w.URL.revokeObjectURL = () => {}; w.HTMLMediaElement.prototype.play = () => Promise.resolve(); w.HTMLMediaElement.prototype.pause = () => {}; w.Element.prototype.scrollTo = () => {}; w.Element.prototype.scrollBy = () => {}; } });
  await espera(300); await a.cola();
  if (process.env.IDIOMA) a.ev(`S.settings.lang=${JSON.stringify(process.env.IDIOMA)}`);   // (IDIOMA=en o pt: los mismos toques en otro idioma)
  a.ev(`window.confetti=()=>{}; ${modo === 'premium' ? '' : 'window.isPremium=()=>false;'} ${modo === 'fundador' ? "S.masc=S.masc||{}; S.masc.pio=Object.assign(S.masc.pio||{},{ok:true});" : ''} MODALS.length=0; cuadAprender(); save(); render();`);
  const abrirNuevo = ['A.fzAbrir()', "A.fzEj('sentadilla')", "A.fzEj('press_banca')", 'A.cuadAbrir&&A.cuadAbrir()', "openLayer('premium')", "TAB='historial'; render()", "TAB='mi'; render()", "TAB='nutricion'; render()"];
  const errAntes = a.errores.length; const vistas = new Set();
  for (let i = 0; i < TOQUES; i++) {
    try {
      if (i % 25 === 0) a.ev(abrirNuevo[(i / 25) % abrirNuevo.length]);
      else { const els = [...a.w.document.querySelectorAll('[data-a], button, [data-tab], input[type=checkbox]')]; if (!els.length) break;
        const el = els[Math.floor(r() * els.length)];
        if (r() < 0.05) a.ev(`LAYERS.length?closeLayer():MODALS.length&&closeModal&&closeModal()`); else el.dispatchEvent(new a.w.MouseEvent('click', { bubbles: true })); }
    } catch (e) { const t = String(e && e.stack || e); if (!DE_JSDOM.test(t)) a.errores.push('al tocar: ' + t.replace(/\n\s+/g, ' ‖ ').slice(0, 300)); }
    if (i % 10 === 0) await espera(2);
    try { vistas.add(a.ev(`LAYERS.length?LAYERS[LAYERS.length-1].t:'tab:'+TAB`)); } catch (e) {}
  }
  await espera(400);
  // el cuaderno, sellado; el disco, igual que la memoria
  const sello = a.ev(`(()=>{ const c=S.cuaderno; return !c || !c.h || almSuma(cuadContenido(c))===c.h; })()`);
  // (un guardado puede estar esperando a que termine una animación: se guarda ya, como al salir de la app)
  // un intervalo en marcha puede pasar de fase entre el guardado y la lectura: se pausa antes de comparar
  a.ev('if (typeof INT!=="undefined"&&INT&&!INT.paused) INT.paused=Date.now()'); a.ev('clearTimeout(ALM.t); save(true)'); await a.cola(); await espera(50); await a.cola();
  let enDisco = a.ev('!!ALM.migrado') ? await leerDisco(a, B.F) : null;
  // (un intervalo en marcha adelanta su segundo en memoria cada segundo, sin guardar: no es un dato del usuario)
  const sinReloj = d => { d = JSON.parse(JSON.stringify(d)); if (d.intActivo) delete d.intActivo.lastSec; return d; };
  // 2 ene: un dibujo pendiente del último toque puede marcar un punto de «nuevo» como visto justo después del guardado (se guarda solo a los 1,5 s): se guarda otra vez y se vuelve a mirar
  if (enDisco && !igual(sinReloj(sinVisto(enDisco.D)), sinReloj(datos(a)))) { await espera(1800); a.ev('clearTimeout(ALM.t); save(true)'); await a.cola(); await espera(50); await a.cola(); enDisco = await leerDisco(a, B.F); }
  const discoBien = !enDisco || igual(sinReloj(sinVisto(enDisco.D)), sinReloj(datos(a)));
  const u = [...new Set(a.errores.slice(errAntes).filter(t => !DE_JSDOM.test(t)))];
  const nuevas = ['fuerza', 'fuerzaEj', 'cuaderno', 'premium'].filter(t => vistas.has(t));
  const bien = !u.length && sello && discoBien && nuevas.length >= 3;
  res.push(`${bien ? 'OK ' : 'MAL'} semilla ${semilla} · ${modo} · ${TOQUES} toques${enDisco ? ' · disco al día' : ' · (sin archivos activos)'} · ${vistas.size} pantallas (${nuevas.join(', ')})${bien ? '' : ' · ' + JSON.stringify({ errores: u.slice(0, 3), sello, disco: discoBien ? null : dif(sinReloj(sinVisto(enDisco.D)), sinReloj(datos(a))) })}`);
  if (!bien) mal++;
  a.cerrar();
}
// Casos fijos de lo que encontraron estos toques (23 dic, madrugada)
{ const B = fondo(); const a = await abrir({ B, ls: base.ls, idb: new Map(base.IDB) });
  for (let i = 0; i < 400 && !a.ev('!!ALM.migrado'); i++) await espera(50);
  await espera(9000); await a.cola();   // (que pasen los guardados de después de abrir)
  // 1 · el guardado por inactividad de un cambio anterior sale entre save() y guardarYa(): la hora de registro (tReg) que pone
  //     guardarYa no llegaba nunca a los archivos, porque los archivos ya «estaban al día»
  a.ev(`(()=>{ const n=nut(), k=dayKey(Date.now()-864e5); n.diario[k]=(n.diario[k]||[]).concat([{id:'nuevo',fid:'09003',n:'Manzana',gr:99,m:'cena',t:Date.now()-864e5}]); pfAnimando(800); save(); })()`);
  a.ev('clearTimeout(ALM.t)'); await a.ev('almPedir(true)'); await a.cola();
  await espera(1500); await a.cola(); await espera(8000); await a.cola();
  const d = await leerDisco(a, B.F); const conHora = a.ev(`'tReg' in nut().diario[dayKey(Date.now()-864e5)].find(x=>x.id==='nuevo')`);
  const b1 = conHora && igual(sinVisto(d.D), datos(a));
  res.push(`${b1 ? 'OK ' : 'MAL'} Un guardado en archivos que sale entre save() y guardarYa(): la hora de registro llega igual a los archivos${b1 ? '' : ' · ' + dif(sinVisto(d.D), datos(a))}`); if (!b1) mal++;
  // 2 · compartir un entreno sin nombre de rutina (la tarjeta fallaba con «reading 'split'»)
  const e0 = a.errores.length;
  try { a.ev(`(()=>{ const s=S.sessions[S.sessions.length-1]; delete s.routineName; delete s.name; A.shareSession(s.id); })()`); } catch (e) { a.errores.push(String(e && e.message || e)); } await espera(50);
  const tarjeta = a.ev(`!!document.querySelector('.modal img, .sheet img')`), e2 = a.errores.slice(e0);
  const b2 = !e2.length && tarjeta;
  res.push(`${b2 ? 'OK ' : 'MAL'} Compartir un entreno sin nombre de rutina: sale la tarjeta («Entreno») sin errores${b2 ? '' : ' · ' + JSON.stringify({ tarjeta, e2: e2.slice(0, 2) })}`); if (!b2) mal++;
  a.cerrar(); }
console.log(res.join('\n')); console.log(mal ? `✗ ${mal} mal` : '✓ Todo correcto'); process.exit(mal ? 1 : 0);
