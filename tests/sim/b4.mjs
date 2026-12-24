// 2.0 (Batería 4, auditoría de los 3000 · 22 dic 2026): cada persona simulada usa también la alimentación nueva como un usuario real:
// elige su país, busca y abre recetas (las 4 páginas), las añade al diario, marca «me gustó / no me gustó», marca su despensa,
// lee los consejos de los libros, la biblioteca y la guía. En cada paso un oráculo independiente comprueba la seguridad
// (alérgenos, dieta, embarazo, menores), que con TCA no salgan calorías, que lo añadido llegue al diario y la rapidez del cálculo.
import { rng } from './app.mjs';

const TERMINOS = ['pollo', 'arroz', 'huevo', 'ensalada', 'sopa', 'pasta', 'tarta', 'arepa', 'feijoada', 'milanesa', 'pescado', 'lentejas', 'chili',
  'tacos', 'torta', 'postre', 'verduras', 'chicken', 'rice', 'soup', 'frango', 'feijão', 'palta', 'boniato', 'yuca', 'queso', 'tomate'];
const LETRAS = ['L', 'H', 'G', 'M', 'N', 'S', 'P', 'C', 'O', 'Y', 'U', 'X', 'T', 'Z'];
const MARCAR = ['01123', '11282', '11215', '11529', '11352', '01077', '01001', '20044', '05062', '11124', '01026', '20120', '01032', '09150', '14106',
  '15121', '07029', '16015', '11821', '12061', '18069', '20081', '16123', '04060', '09040', '11253', '11485', '16069', '23562', '09037'];
const PAIS_DE = { UY: 'UY', MX: 'MX', BR: 'BR', AR: 'AR', US: 'US', ES: 'ES', CU: 'CU', CO: 'CO' };

// Oráculo en la app: las recetas que se ven (ids) no rompen ninguna regla de seguridad del perfil actual
const oraculo = ids => `(()=>{ const P=rdPerfil(), out=[];
  const finales=(r,cam)=>{ const refs=r.ing.map(x=>x[0]).filter(i=>!cam[i]); for (const k in cam){ const s=RD.sus[cam[k]]||cam[k]; (s.usar||[]).forEach(u=>refs.push(u[0])); } return refs; };
  const prohibe=(r,refs,cam)=>{ for (const i of refs){ const x=rdIng(i); if (!x) continue; for (const l of P.evitar) if (x.fl.includes(l)) return 'alérgeno '+l+' en '+i;
      if (P.dieta==='vegano'&&/[AV]/.test(x.fl)) return 'no es vegana ('+i+')'; if (P.dieta==='vegetariano'&&x.fl.includes('A')) return 'no es vegetariana ('+i+')'; }
    for (const [ref,mot,niv] of r.emb){ if (cam[ref]) continue; if (P.embarazo&&niv==='evitar'&&!(mot==='huevo_crudo'&&P.hp)) return 'embarazo: '+mot; if (P.menor&&mot==='alcohol') return 'alcohol con menor de edad'; }
    return null; };
  for (const id of ${JSON.stringify(ids)}){ const r=RD.rec.get(id); if (!r){ out.push(id+': no existe'); continue; } const s=rdSegura(r,P);
    if (!s.ok){ out.push(id+': se muestra pero no es apta'); continue; } const cam={}; for (const k in s.cambios) cam[k]=s.cambios[k].id; const m=prohibe(r,finales(r,cam),cam); if (m) out.push(id+': '+m); }
  return JSON.stringify(out); })()`;

export async function usarB4({ a, p, st, r, f, erroresDe, limpiar, raro, reg, dia }) {
  const c = f.b4 = f.b4 || { sesiones: 0, recetas: 0, fichas: 0, diario: 0, gustos: 0, despensa: 0, consejos: 0, biblioteca: 0, guia: 0, cargas: 0, msDespensa: [], perfil: null };
  c.sesiones++;
  const espera = async (cond, n = 80) => { for (let k = 0; k < n && !a.ev(cond); k++) { await new Promise(z => setTimeout(z, 8)); a.avanzar(50); } return a.ev(cond); };
  const malo = (q, t) => f[q].add(`B4 · ${t} (día ${dia})`);
  // 1 · datos (en segundo plano, como al abrir Nutrición)
  if (!a.ev('!!RD')) { a.ev('rdCargar()'); c.cargas++; if (!(await espera('!!RD'))) { malo('errores', 'los datos de alimentación no cargaron'); erroresDe('B4 datos'); return; } }
  // 2 · su perfil de comida, una vez: alergias, dieta y TCA salen de la persona (no del azar del resto de su vida)
  if (!p.b4perfil) {
    const q = rng(90000 + p.i * 7 + (+process.env.SEMILLA || 0) * 1009), ev = [];
    if (q() < 0.35) LETRAS.forEach(l => { if (q() < 0.14) ev.push(l); });
    const dieta = q() < 0.08 ? 'vegano' : q() < 0.12 ? 'vegetariano' : 'todo';
    p.b4perfil = { evitar: ev, dieta };
    a.ev(`(()=>{ const n=nd(); n.prefs=Object.assign(n.prefs||{}, {evitar:${JSON.stringify(ev)}, dieta:'${dieta}'}); RD_SEG.sig=null; DS_CALC.k=null; save(true); })()`);
    c.perfil = { evitar: ev.join(''), dieta, tca: !!p.tca, embarazo: !!st.embarazo, menor: p.edad < 18 };
  }
  const tca = a.ev(`!!rdPerfil().tca`), premium = a.ev('premOK()');
  const kcal = t => /\d\s?kcal\b/i.test(t);
  const comprobar = (donde, ids) => { if (!ids.length) return; const m = JSON.parse(a.ev(oraculo(ids))); m.slice(0, 4).forEach(x => malo('reglas', `${donde}: ${x}`)); };
  const enVista = sel => JSON.parse(a.ev(`JSON.stringify([...document.querySelectorAll('${sel} [data-a="rdAbrir"]')].map(b=>b.dataset.v))`));
  try {
    // 3 · Recetas: pestaña, país, lista, búsqueda
    limpiar(); a.ev(`NSEG='comida'; A.tab('nutricion'); NSEG='comida'; render();`); a.tocar('nsub', 'recetas');
    if (!a.ev('!!(rdS().pais||rdS().otro)')) { a.tocar('rdPaisSet', PAIS_DE[reg] || 'UY'); a.ev(`render()`); }
    let ids = enVista('#view'); c.recetas += ids.length;
    if (!ids.length && !a.ev(`/No hay recetas|No recipes|Não há receitas/.test($('#view').textContent)`)) malo('datos', 'Recetas sin ninguna receta ni aviso: ' + a.ev(`TAB+'/'+NSUB+' capas '+LAYERS.length+' · '+$('#view').textContent.replace(/\\s+/g,' ').slice(0,160)`));
    comprobar('lista de recetas', ids); raro('B4 recetas');
    if (tca && kcal(a.ev(`$('#view').textContent`))) malo('reglas', 'TCA: la lista de recetas muestra calorías');
    const term = TERMINOS[Math.floor(r() * TERMINOS.length)];
    a.ev(`(()=>{ const el=document.getElementById('rdQ'); if (el){ el.value=${JSON.stringify(term)}; IN.rdQ(el); } })()`); a.avanzar(300);
    const idsB = enVista('#view'); comprobar(`búsqueda «${term}»`, idsB);
    a.ev(`(()=>{ const el=document.getElementById('rdQ'); if (el){ el.value=''; IN.rdQ(el); } })()`); a.avanzar(300);
    erroresDe('B4 recetas');
    // 4 · ficha: las 4 páginas, diario, gustos
    const todos = ids.concat(idsB); const id = todos.length ? todos[Math.floor(r() * todos.length)] : null;
    if (id) {
      a.tocar('rdAbrir', id); c.fichas++;
      for (const pg of [1, 2, 3, 0]) a.tocar('rdPg', String(pg));
      const t = a.ev(`($('#layers .layer:last-child')||{}).textContent||''`);
      if (t.length < 80) malo('datos', `ficha de ${id} casi vacía`);
      if (tca && kcal(t)) malo('reglas', `TCA: la ficha de ${id} muestra calorías`);
      raro('B4 ficha');
      if (a.ev(`rdAcceso('${id}')`) && r() < (premium ? 0.5 : 0.3)) {
        const dk = a.ev('dayKeyOf()'), otroDia = dk !== a.ev('dayKey()'); const antes = a.ev(`(nd().diario['${dk}']||[]).filter(x=>x.fid==='R:${id}').length`);
        a.tocar('rdDiario');
        // la ventana de «Añadir al diario» (la de los gramos y la comida); si encima salió otra cosa (un entreno que terminó), no cuenta
        // 22 dic (Q777): si el diario está en otro día, la ventana tiene que decir a qué día va
        if (otroDia && !a.ev(`/Se añade al|It will be added to|Será adicionada em/.test((document.querySelector('#modals')||{}).textContent||'')`) && a.ev(`!!document.querySelector('#modals [data-a="rdaqMeal"]')`)) malo('datos', `«Añadir al diario» va al ${dk} sin decirlo`);
        const v = a.ev(`(()=>{ const m=[...document.querySelectorAll('#modals .scrim')].find(x=>x.querySelector('[data-a="rdaqMeal"]')); if (!m) return MODALS.length?'otra':'ninguna'; const b=m.querySelector('.btn.pri[data-a="cbm"]'); if (!b) return 'sin botón'; b.click(); return 'ok'; })()`);
        a.avanzar(400);
        if (v === 'ok') { const desp = a.ev(`(nd().diario['${dk}']||[]).filter(x=>x.fid==='R:${id}').length`);
          if (desp <= antes) malo('datos', `«Añadir al diario» no guardó la receta ${id} en ${dk}`); else c.diario++; }
        else if (v !== 'otra') malo('datos', `«Añadir al diario» de ${id}: ${v === 'ninguna' ? 'no abre su ventana' : 'la ventana no tiene botón'}`);
        else c.diarioTapado = (c.diarioTapado || 0) + 1;
      }
      // (23 dic: tocar otra vez lo mismo lo quita, como en la app: si ya no le gustaba, «No me gustó» lo deja en nada)
      if (premium && r() < 0.25) { const v = r() < 0.7 ? 1 : -1, antes = a.ev(`rdGustos()['${id}']||0`); a.tocar('rdGusto', String(v)); c.gustos++;
        const quiere = antes === v ? 0 : v;
        if (v === -1 && a.ev(`rdGustos()['${id}']||0`) !== quiere) malo('datos', `«No me gustó» no se guardó en ${id}`); }
      erroresDe('B4 ficha'); limpiar();
    }
    // 5 · Mi despensa: marca lo que tiene y mira qué puede cocinar
    if (r() < (premium ? 0.6 : 0.3)) {
      a.ev(`NSEG='comida'; A.tab('nutricion'); NSEG='comida'; render();`); a.tocar('nsub', 'despensa'); c.despensa++;
      const n = 3 + Math.floor(r() * 8);
      for (let k = 0; k < n; k++) { const ing = MARCAR[Math.floor(r() * MARCAR.length)]; if (!a.ev(`!!dsS().tengo['${ing}']`)) a.ev(`A.dsToggle('${ing}')`); }
      a.avanzar(500);
      const ms = a.ev(`(()=>{ const t=performance.now(); DS_CALC.k=null; dsCalculo(rdPerfil()); return Math.round(performance.now()-t); })()`); c.msDespensa.push(ms);
      if (ms > 400) malo('datos', `Mi despensa tardó ${ms} ms en calcular`);
      const res = JSON.parse(a.ev(`(()=>{ const c=dsCalculo(rdPerfil()); if (!c) return '[]'; const o=[]; for (const k in c.res) for (const n in c.res[k]) c.res[k][n].forEach(x=>o.push(x.id)); return JSON.stringify([...new Set(o)]); })()`));
      comprobar('Mi despensa', res.slice(0, 120));
      a.ev('render()'); const t = a.ev(`$('#view').textContent`);
      if (tca && kcal(t)) malo('reglas', 'TCA: Mi despensa muestra calorías');
      raro('B4 despensa'); erroresDe('B4 despensa');
      if (r() < 0.2) { a.ev(`(()=>{ const D=dsS(); Object.keys(D.tengo).slice(0,3).forEach(i=>{ if (D.tengo[i]) A.dsToggle(i); }); })()`); erroresDe('B4 despensa quitar'); }
    }
    // 6 · consejos de los libros
    if (r() < 0.3) { limpiar(); a.ev(`A.openConsejos()`); if (await espera('!!CS', 40)) { c.consejos++;
        const tipos = ['cocina', 'nutricion', 'conservacion', 'higiene', 'compra', 'salud', 'infancia', 'all'];
        a.tocar('csTipo', tipos[Math.floor(r() * tipos.length)]); a.tocar('csMas');
        // 24 dic (ronda 57): «capas: []» = la capa ya se había cerrado sola (retroceso del historial del simulador), no un fallo de Consejos: se vuelve a abrir una vez
        if (a.ev(`!LAYERS.some(l=>l.t==='consejos')`)) { a.ev(`A.openConsejos()`); await espera('!!CS', 40); }
        const nCards = a.ev(`document.querySelectorAll('#cslista .card').length`), txt = a.ev(`($('#layers .layer:last-child')||{}).textContent||''`);
        // (23 dic: salió 1 vez en 300 personas y no se repite con la misma semilla; para la próxima se anota qué había encima)
        if (!nCards && !/No hay consejos|No tips|Não há dicas/.test(txt)) malo('datos', 'Consejos sin tarjetas ni aviso · ' + a.ev(`JSON.stringify({capas:LAYERS.map(l=>l.t), modales:MODALS.length, cs:!!CS, err:CS_ERR})`) + ' · ' + txt.replace(/\s+/g, ' ').slice(0, 80));
        raro('B4 consejos'); }
      else malo('errores', 'los consejos de los libros no cargaron');
      erroresDe('B4 consejos'); limpiar(); }
    // 7 · biblioteca «Alimentación y recetas»
    if (r() < 0.25) { limpiar(); a.ev(`A.openCiencia()`); a.tocar('kbArea', 'alimentacion'); c.biblioteca++;
      const L = JSON.parse(a.ev(`JSON.stringify(KB_RULES.filter(x=>x.area==='alimentacion').map(x=>x.id))`)); if (L.length < 9) malo('datos', `biblioteca de alimentación con ${L.length} entradas`);
      a.tocar('kbOpen', L[Math.floor(r() * L.length)]); raro('B4 biblioteca'); erroresDe('B4 biblioteca'); limpiar(); }
    // 8 · la guía: una pregunta general (comida, reglas nuevas)
    if (r() < 0.3) { limpiar(); const Q = JSON.parse(a.ev(`JSON.stringify(CQ.filter(q=>q.t==='gen'&&!q.p).map(q=>q.id))`)); const qid = Q[Math.floor(r() * Q.length)];
      a.tocar('cqAbrir', qid); c.guia++; const t = a.ev(`($('#layers .layer:last-child')||{}).textContent||''`);
      if (t.length < 60) malo('datos', `la pregunta ${qid} sale vacía`); raro('B4 guía'); erroresDe('B4 guía'); limpiar(); }
  } catch (e) { f.errores.add(`B4 (día ${dia}): ${String(e && (e.stack || e.message) || e).slice(0, 260)}`); }
  limpiar(); a.ev(`A.tab('rutinas'); render();`); erroresDe('B4 salida');
}
