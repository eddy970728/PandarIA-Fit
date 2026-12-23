// 2.0 · Batería 5, entrega 2 · años archivados (comprimidos), resumen por ejercicio, copia del día anterior, copias de antes de
// actualizar y vigilancia del espacio. Mismas reglas que la entrega 1: nada se pierde ni cambia, nada queda a medias.
//  1. años viejos comprimidos: se leen idénticos, ocupan menos y la huella es la del contenido; sin compresión, como siempre
//  2. 300 cortes a mitad de escritura con años comprimidos: el disco queda siempre con un guardado entero
//  3. compresión que falla o archivo comprimido dañado: se guarda sin comprimir / se usa el índice anterior
//  4. copia del día anterior: se hace en el primer guardado del día; si los archivos de hoy se dañan y localStorage se borra,
//     la app recupera lo de ayer (y native.js prefiere antes la copia interna, que es más nueva)
//  5. copias de antes de actualizar: una por versión, nunca se pisan, se borran solo a los 30 días
//  6. resumen por ejercicio: igual a un cálculo hecho aparte, en 300 perfiles al azar, y se rehace al cambiar los datos
//  7. espacio: aviso amable con menos de 200 MB libres, una vez por semana; Ajustes muestra lo usado en MB
//  8. «Borrar todos los datos» borra también «anterior/» y «antes/»
import { spawnSync } from 'node:child_process';
if (!process.env.B5E2_HIJO) { const r = spawnSync(process.execPath, ['--max-old-space-size=3072', new URL(import.meta.url).pathname], { stdio: 'inherit', env: { ...process.env, B5E2_HIJO: '1' } }); process.exit(r.status == null ? 1 : r.status); }
const { fondo, copiaDisco, abrir, lsDe, sinVisto, datos, igual, dif, orden, leerDisco, generar, cambio, anotarIntentos, espera, KEY } = await import('./b5-comun.mjs');
let mal = 0; const ok = (n, c, x) => { console.log(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + String(x || '').slice(0, 400)}`); if (!c) mal++; };
const SOLO = process.env.SOLO ? process.env.SOLO.split(',').map(Number) : null; const corre = n => !SOLO || SOLO.includes(n);
// compresión de Node dentro del navegador simulado (jsdom no la trae; los teléfonos sí)
const conZ = w => { w.CompressionStream = globalThis.CompressionStream; w.DecompressionStream = globalThis.DecompressionStream; w.Response = globalThis.Response; };
const AN = new Date().getFullYear();
async function usuario(anios, fotos, opc = {}) {   // la app «de antes» con N años, después abierta con archivos (y compresión)
  const IDB = new Map(); const g = await abrir({ B: null, sinArchivos: true, idb: IDB });
  generar(g, anios, fotos); await espera(150); await g.ev('fotosListo()'); g.ev('save(true)'); const ls = lsDe(g); g.cerrar();
  const B = opc.B || fondo(); const a = await abrir({ B, ls, idb: IDB, antes: w => { if (opc.z !== false) conZ(w); if (opc.antes) opc.antes(w); } });
  await a.ev('fotosListo()'); await a.ev('almArrancar()'); await a.cola(); return { a, B, ls, IDB };
}

// =============== 1 · años viejos comprimidos ===============
if (corre(1)) {
  const { a, B } = await usuario(4, 6);
  const ind = a.ev('JSON.parse(JSON.stringify(ALM.ind))');
  const viejos = Object.keys(ind.f).filter(n => /^(entrenos|nutricion)-\d{4}\.json$/.test(n) && +n.match(/\d{4}/)[0] <= AN - 2);
  const nuevos = Object.keys(ind.f).filter(n => /^(entrenos|nutricion)-\d{4}\.json$/.test(n) && +n.match(/\d{4}/)[0] > AN - 2);
  ok(`los años que terminaron hace más de 12 meses van comprimidos (${viejos.length}: ${viejos.join(', ')}); el año pasado y este, no`,
    viejos.length >= 4 && viejos.every(n => ind.f[n].z === 1) && nuevos.length >= 2 && nuevos.every(n => !ind.f[n].z), JSON.stringify(ind.f).slice(0, 300));
  const crudo = viejos.map(n => B.F.get('datos/' + n + '.' + ind.f[n].k)), plano = viejos.map(n => a.ev(`ALM.txt[${JSON.stringify(n)}]`));
  const tc = crudo.reduce((s, x) => s + x.length, 0), tp = plano.reduce((s, x) => s + x.length, 0);
  ok(`comprimidos ocupan mucho menos (${Math.round(tc / 1024)} KB en vez de ${Math.round(tp / 1024)} KB) y la huella es la del contenido`, tc < tp / 3 && viejos.every((n, i) => a.ev(`almSuma(ALM.txt[${JSON.stringify(n)}])`) === ind.f[n].s));
  const d = await a.ev(`(async()=>{ const r=await almLeer(); return r?{D:r.D}:null; })()`);
  ok('se leen y dan exactamente los datos de la app', d && igual(sinVisto(d.D), datos(a)));
  a.cerrar();
  // sin compresión (iPhone con iOS anterior al 16.4): todo como en la entrega 1
  const { a: b, B: B2 } = await usuario(4, 2, { z: false });
  const ind2 = b.ev('JSON.parse(JSON.stringify(ALM.ind))');
  ok('sin compresión en el teléfono, nada va comprimido y se lee igual', Object.values(ind2.f).every(e => !e.z) && igual(sinVisto((await leerDisco(b, B2.F)).D), datos(b)));
  // un archivo del año pasado que cambia (editar un entreno viejo) se reescribe comprimido, y el resto no se toca
  b.cerrar();
}

// =============== 2 · cortes a mitad de escritura con años comprimidos ===============
if (corre(2)) {
  const { a: c, B } = await usuario(3, 4);
  let seed = 777; const rnd = () => { seed = (Math.imul(seed ^ seed >>> 15, 0x2c1b3c6d) + 0x9e3779b9) >>> 0; return seed / 4294967296; }; B.st.rnd = rnd;
  const intentos = anotarIntentos(c), enteros = new Set(); let viejo = 0, nuevo = 0, otros = 0; const fallos = [];
  for (let i = 0; i < 300; i++) {
    // de vez en cuando se edita un entreno de hace 2 años (archivo comprimido)
    if (i % 5 === 0) c.ev(`(()=>{ const s=S.sessions.find(x=>new Date(x.end||x.start).getFullYear()===${AN - 2}); if (s&&s.items[0]&&s.items[0].sets[0]) { s.items[0].sets[0].reps=(+s.items[0].sets[0].reps||0)+1; save(true); } })()`);
    cambio(c, i); await c.cola(); const antes = datos(c);
    cambio(c, i + 3); const desp = datos(c);
    B.st.cortarEn = B.st.escr + 1 + Math.floor(rnd() * 8); await c.cola(); await c.ev('almPedir(true)'); await c.cola();
    const murio = B.st.muerta, disco = await leerDisco(c, B.F), d = disco && sinVisto(disco.D);
    if (!d) fallos.push(i + ': el disco no se puede leer');
    else if (igual(d, desp)) nuevo++; else if (igual(d, antes)) viejo++;
    else if (intentos(enteros).has(JSON.stringify(orden(d)))) otros++; else fallos.push(i + ': mezcla · ' + dif(d, desp));
    B.st.muerta = false; B.st.cortarEn = 0; c.ev('clearTimeout(ALM.t); ALM.fallos=0; almAvisoQuitar()');
    if (murio) { c.ev('ALM.ind=null; ALM.islot=null; ALM.txt={}; ALM.listo=false; ALM.migrado=false; ALM.dv=-1'); await c.ev('almArrancar()'); await c.cola(); await c.ev('almPedir(true)'); await c.cola(); }
    if (fallos.length > 4) break;
  }
  ok(`300 cortes con años comprimidos y ediciones de entrenos viejos: siempre un guardado entero (${viejo} el anterior, ${nuevo} el nuevo${otros ? ', ' + otros + ' otro entero' : ''})`, !fallos.length && viejo > 30 && viejo + nuevo + otros === 300, fallos.slice(0, 3).join(' | '));
  ok('sin errores durante los cortes', !c.errores.length, c.errores.join(' | '));
  c.cerrar();
}

// =============== 3 · compresión que falla, archivo comprimido dañado ===============
if (corre(3)) {
  // la compresión da otra cosa al descomprimir → se guarda sin comprimir y no se vuelve a intentar en esa sesión
  const { a, B } = await usuario(3, 2, { antes: w => { const C = globalThis.CompressionStream; w.CompressionStream = class { constructor(f) { const c = new C(f); this.readable = c.readable; this.writable = c.writable; } }; w.DecompressionStream = class { constructor() { const t = new TransformStream({ transform(ch, ctl) { ctl.enqueue(new Uint8Array([120])); } }); this.readable = t.readable; this.writable = t.writable; } }; } });
  const ind = a.ev('JSON.parse(JSON.stringify(ALM.ind))');
  ok('si lo comprimido no se descomprime igual, se guarda sin comprimir (y se anota)', Object.values(ind.f).every(e => !e.z) && a.ev('ALM.zNo===true') && a.ev('PF_almacen().diag.some(x=>/no se comprime/.test(x))') && igual(sinVisto((await leerDisco(a, B.F)).D), datos(a)));
  a.cerrar();
  // un archivo comprimido dañado en el disco: ese índice no sirve y se usa el anterior (entero)
  const { a: b, B: B2 } = await usuario(3, 2);
  const d0 = datos(b); cambio(b, 1); await b.cola(); await b.ev('almPedir(true)'); await b.cola();
  const n = `entrenos-${AN - 2}.json`;   // (el archivo del entreno viejo que se edita: solo ese cambia de casilla)
  const otro = b.ev(`(()=>{ const s=S.sessions.find(x=>new Date(x.end||x.start).getFullYear()===${AN - 2}); s.items[0].sets[0].reps=99; save(true); return 1; })()`); await b.cola(); await b.ev('almPedir(true)'); await b.cola();
  const ind3 = b.ev('JSON.parse(JSON.stringify(ALM.ind))'), ruta = 'datos/' + n + '.' + ind3.f[n].k, viejoTxt = B2.F.get(ruta);
  B2.F.set(ruta, viejoTxt.slice(0, 20) + 'AAAA' + viejoTxt.slice(24));
  const r = await leerDisco(b, B2.F);
  ok('archivo comprimido dañado: se usa el índice anterior, entero (con el entreno viejo como estaba)', r && ind3.f[n].z === 1 && r.gen === ind3.gen - 1 && !igual(sinVisto(r.D), datos(b)), JSON.stringify({gen: r && r.gen, ind: ind3.gen, z: ind3.f[n]}));
  b.cerrar();
}

// =============== 4 · copia del día anterior ===============
if (corre(4)) {
  const { a, B, IDB } = await usuario(2, 3);
  const ayer = datos(a);
  // el siguiente guardado es «otro día»: antes de escribir, se copia lo de ayer
  a.ev(`ALM.ind.dia='2000-01-01'`); cambio(a, 0); await a.cola(); await a.ev('almPedir(true)'); await a.cola();
  const o = a.ev(`(async()=>{ const t=await ALM.b.leer('anterior/indice'); return almIndLeer(t); })()`); const oi = await o;
  ok('primer guardado del día: lo de ayer queda copiado en «anterior/», comprobado, con su índice', oi && oi.dia === '2000-01-01' && Object.keys(oi.f).every(n => B.F.has('anterior/' + n)) && Object.keys(oi.f).some(n => oi.f[n].z === 1));
  cambio(a, 2); await a.cola(); const hoy = datos(a); const ls = lsDe(a); a.cerrar();
  // se dañan los dos índices de hoy y el sistema borra localStorage: la app abre con lo de ayer (mejor que nada)
  for (const k of ['a', 'b']) if (B.F.has('datos/indice.' + k)) B.F.set('datos/indice.' + k, B.F.get('datos/indice.' + k).slice(0, 50));
  const sin = Object.assign({}, ls); delete sin[KEY];
  const r = await abrir({ B: fondo(B.F), ls: sin, idb: IDB, antes: conZ });
  ok('índices de hoy dañados y localStorage borrado: la app abre con la copia del día anterior', igual(datos(r), ayer) && r.ev('S.settings.onboarded===true'), dif(datos(r), ayer));
  // native.js: primero los archivos de hoy (ninguno sirve), luego la copia interna (más nueva) y solo después la de ayer
  ok('native.js no toma la copia de ayer antes de la copia interna', (await r.ev('PF_almLeer()')) === null && !!(await r.ev('PF_almLeerAnterior()')));
  await r.ev('almArrancar()'); await r.cola(); cambio(r, 4); await r.cola(); await r.ev('almPedir(true)'); await r.cola();
  const d2 = await leerDisco(r, B.F);
  ok('y lo siguiente se guarda entero otra vez (con un número de generación mayor que los dañados)', d2 && igual(sinVisto(d2.D), datos(r)) && d2.gen > (oi.gen || 0));
  ok('sin errores', !r.errores.length, r.errores.join(' | '));
  r.cerrar();
}

// =============== 5 · copias de antes de actualizar ===============
if (corre(5)) {
  const { a, B } = await usuario(1, 0, { antes: w => { w.__premig = 1; } });
  a.ev(`window.PF_PREMIG={from:14, raw:'{"version":14,"sessions":[]}'}`); await a.ev('almAntes()');
  ok('se guarda la copia de antes de actualizar en «antes/», con su fecha', B.F.get('antes/v14.json') === '{"version":14,"sessions":[]}' && JSON.parse(B.F.get('antes/lista.json')).v14 > 0);
  a.ev(`window.PF_PREMIG={from:14, raw:'otra cosa'}`); await a.ev('almAntes()');
  ok('nunca se pisa', B.F.get('antes/v14.json') === '{"version":14,"sessions":[]}');
  const L = JSON.parse(B.F.get('antes/lista.json')); L.v14 = Date.now() - 31 * 864e5; L.v13 = Date.now() - 29 * 864e5; B.F.set('antes/lista.json', JSON.stringify(L)); B.F.set('antes/v13.json', '{}');
  a.ev('window.PF_PREMIG=null'); await a.ev('almAntes()');
  ok('se borran solo a los 30 días', !B.F.has('antes/v14.json') && B.F.has('antes/v13.json') && !JSON.parse(B.F.get('antes/lista.json')).v14);
  a.cerrar();
}

// =============== 6 · resumen por ejercicio ===============
if (corre(6)) {
  const { a } = await usuario(2, 4);
  // cálculo aparte, en Node, con la misma fórmula de la biblioteca (Epley con tope de 20 repeticiones) y la semana desde el lunes
  const K = a.ev(`({div:kb('fuerza.e1rm').div, max:kb('fuerza.e1rm').maxReps})`);
  const ref = (D, kcal) => { const R = { v: 1, ej: {}, sem: {}, peso: {}, mes: {} }; const p2 = x => String(x).padStart(2, '0');
    const fd = t => { const d = new Date(t); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
    const lun = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return fd(d.getTime()); };
    const num = x => { const v = +x; return Number.isFinite(v) ? v : 0; };
    for (const s of D.sessions || []) { if (!s || typeof s !== 'object') continue; const t = num(s.end) || num(s.start); if (!(t > 0)) continue; const w = lun(t);
      R.sem[w] = R.sem[w] || { e: 0, min: 0, kcal: 0 }; R.sem[w].e++; const mi = (num(s.end) - num(s.start)) / 60000; if (mi > 0 && mi < 1440) R.sem[w].min += Math.round(mi); const kc = kcal[s.id]; if (kc > 0) R.sem[w].kcal += kc;
      const v = new Set(); for (const it of Array.isArray(s.items) ? s.items : []) { if (!it || !it.exId || !Array.isArray(it.sets)) continue; const E = R.ej[it.exId] = R.ej[it.exId] || { n: 0, ult: 0, mejor: null, mes: {}, vol: {} };
        if (!v.has(it.exId)) { v.add(it.exId); E.n++; if (t > E.ult) E.ult = t; }
        for (const x of it.sets) { if (!x || !x.done || x.t === 'c') continue; const kg = num(x.kg), reps = num(x.reps); if (!(kg > 0) || !(reps > 0)) continue;
          const f = Math.round(kg * (1 + Math.min(reps, K.max) / K.div) * 10) / 10, m = fd(t).slice(0, 7);
          if (!E.mejor || f > E.mejor.e1rm) E.mejor = { kg, reps, e1rm: f, t }; if (!(E.mes[m] >= f)) E.mes[m] = f; E.vol[w] = Math.round(((E.vol[w] || 0) + kg * reps) * 10) / 10; } } }
    const pw = {}; for (const m of D.measures || []) { if (!m || !(num(m.date) > 0) || !(num(m.weight) > 0)) continue; const w = lun(num(m.date)); (pw[w] = pw[w] || []).push(num(m.weight)); }
    for (const w of Object.keys(pw)) R.peso[w] = Math.round(pw[w].reduce((x, y) => x + y, 0) / pw[w].length * 10) / 10;
    const n = D.nutri && typeof D.nutri === 'object' ? D.nutri : {}, okK = k => /^\d{4}-\d{2}-\d{2}$/.test(k), M = m => R.mes[m] = R.mes[m] || { dd: 0, agua: 0, ay: 0 };
    if (n.diario && typeof n.diario === 'object') for (const k of Object.keys(n.diario)) if (okK(k) && Array.isArray(n.diario[k]) && n.diario[k].length) M(k.slice(0, 7)).dd++;
    if (n.water && typeof n.water === 'object') { const ag = {}; for (const k of Object.keys(n.water)) { const v = num(n.water[k]); if (okK(k) && v > 0) (ag[k.slice(0, 7)] = ag[k.slice(0, 7)] || []).push(v); } for (const m of Object.keys(ag)) M(m).agua = Math.round(ag[m].reduce((x, y) => x + y, 0) / ag[m].length); }
    for (const x of (n.fast && Array.isArray(n.fast.history) ? n.fast.history : [])) { if (!x) continue; const s0 = num(x.start), e0 = num(x.end), g = num(x.goalH); if (!(s0 > 0) || !(e0 > s0)) continue; if (g > 0 && (e0 - s0) < g * 3600000) continue; M(fd(s0).slice(0, 7)).ay++; }
    return R; };
  // perfiles al azar (datos raros incluidos), como en b5-partir
  let bien = 0; const malos = [];
  for (let k = 1; k <= 300; k++) {
    const r = a.ev(`(()=>{ let s=${k * 7919}>>>0; const r=()=>{ s=Math.imul(s^s>>>15,0x2c1b3c6d)+0x9e3779b9>>>0; return s/4294967296; };
      const T0=Date.now(), raro=()=>[null,'x',NaN,0,-5,1e20,'2026-01-01',undefined,{a:1},[1,2]][Math.floor(r()*10)];
      const D={sessions:[],measures:[],nutri:{diario:{},water:{},waterLog:{},fast:{history:[]}}};
      for (let i=0;i<Math.floor(r()*150);i++){ const t=T0-Math.floor(r()*1500)*864e5; D.sessions.push(r()<.06?{id:'q'+i,start:raro(),end:raro(),items:raro()}:{id:'q'+i,start:t-(20+r()*90)*60000,end:t,items:[{exId:['sentadilla','press_banca','peso_muerto'][Math.floor(r()*3)],sets:[{kg:r()<.1?raro():Math.round(r()*120),reps:r()<.1?raro():1+Math.floor(r()*25),done:r()<.9,t:r()<.15?'c':undefined},{kg:40,reps:8,done:true}]},r()<.1?null:{exId:'remo_barra',sets:r()<.1?raro():[{kg:50,reps:10,done:true}]}]}); }
      for (let i=0;i<Math.floor(r()*40);i++) D.measures.push(r()<.08?{date:raro(),weight:raro()}:{id:'m'+i,date:T0-i*3*864e5,weight:60+r()*30});
      for (let d=0;d<Math.floor(r()*300);d++){ const kk=r()<.03?['bad','',null][Math.floor(r()*3)]:new Date(T0-d*864e5).toISOString().slice(0,10); D.nutri.diario[kk]=r()<.1?[]:[{id:'d'+d,gr:100}]; D.nutri.water[kk]=r()<.1?raro():Math.round(r()*3000); }
      for (let i=0;i<Math.floor(r()*60);i++) D.nutri.fast.history.push(r()<.06?{start:raro(),end:raro()}:{start:T0-i*864e5-r()*20*36e5,end:T0-i*864e5,goalH:[16,18,0,undefined][Math.floor(r()*4)]});
      const kcal={}; for (const x of D.sessions){ try{ kcal[x.id]=gastoSesion(x); }catch(e){} }
      return {D:JSON.parse(JSON.stringify(D)), R:almResumen(D), kcal}; })()`);
    if (igual(r.R, ref(r.D, r.kcal))) bien++; else malos.push(k + ': ' + dif(r.R, ref(r.D, r.kcal)));
  }
  ok(`resumen por ejercicio igual a un cálculo hecho aparte en 300 perfiles al azar (datos raros incluidos)`, bien === 300, malos.slice(0, 3).join(' | '));
  // va en los archivos, con su huella, y se rehace al cambiar los datos
  const r1 = a.ev(`JSON.parse(ALM.txt['resumen.json']||'null')`), n1 = r1 && r1.ej.sentadilla && r1.ej.sentadilla.n;
  a.ev(`S.sessions.push({id:'nuevo',start:Date.now()-36e5,end:Date.now(),items:[{exId:'sentadilla',sets:[{kg:300,reps:2,done:true}]}]}); save(true);`); await a.cola(); await a.ev('almPedir(true)'); await a.cola();
  const r2 = a.ev(`JSON.parse(ALM.txt['resumen.json']||'null')`);
  ok('el resumen va en los archivos y se rehace al guardar (nueva mejor marca y un entreno más)', r1 && r2 && r2.ej.sentadilla.n === n1 + 1 && r2.ej.sentadilla.mejor.kg === 300 && a.ev('!!ALM.ind.f["resumen.json"]'));
  const t0 = Date.now(); a.ev('almResumen(S)'); const ms = Date.now() - t0;
  ok(`calcular el resumen de 2 años tarda poco (${ms} ms en el equipo de pruebas)`, ms < 400);
  a.cerrar();
}

// =============== 7 · espacio ===============
if (corre(7)) {
  const { a } = await usuario(1, 2, { antes: w => { w.PF_espacio = async () => ({ libre: w.__libre || 5e9, total: 64e9 }); } });
  a.w.__libre = 150 * 1024 * 1024; await a.ev('almEspacio()');
  const avisos = () => a.ev(`banners()`).replace(/<[^>]+>/g, ' ');
  ok('con menos de 200 MB libres sale el aviso amable, con «Exportar copia»', /poco espacio libre/.test(avisos()) && /Tus datos están a salvo/.test(avisos()) && /Exportar copia/.test(avisos()));
  a.ev(`A.dismiss('espacio-'+weekKey(Date.now()))`); await espera(30);
  ok('cerrado, no vuelve a salir esa semana', !/poco espacio libre/.test(avisos()));
  a.w.__libre = 5e9; await a.ev('almEspacio()'); a.ev(`delete S.dismissed['espacio-'+weekKey(Date.now())]`);
  ok('con espacio de sobra, no sale', !/poco espacio libre/.test(avisos()));
  ok('nunca sale el aviso viejo de los 5 MB con el guardado en archivos', !/Tus datos ocupan mucho/.test(avisos()));
  const h = a.ev('almEstadoHtml()'); a.ev('A.almInfo()'); const m = a.w.document.querySelector('#modals .scrim:last-child').textContent; a.ev('closeModal()');
  ok('Ajustes › Mi cuenta › Guardado en archivos: lo usado en MB y, al tocarlo, lo libre en el teléfono; sin «de unos 5 MB»', /MB en los archivos de la app/.test(h) && /Libre en el teléfono/.test(m) && /GB/.test(m) && !/5 MB/.test(h + m) && a.ev('usoDatosHtml()') === '', h.slice(0, 300) + ' | ' + m.slice(0, 200));
  const g = a.ev(`SCREENS.ajGrupo({g:'cuenta'})`);
  ok('y las dos filas nuevas están en Ajustes › Mi cuenta (Guardado en archivos y Qué aprendió PandarIA)', g.includes('data-a="almInfo"') && g.includes('data-a="cuadAbrir"'));
  a.cerrar();
}

// =============== 8 · «Borrar todos los datos» ===============
if (corre(8)) {
  const { a, B } = await usuario(3, 2);
  a.ev(`ALM.ind.dia='2000-01-01'`); cambio(a, 0); await a.cola(); await a.ev('almPedir(true)'); await a.cola();
  a.ev(`window.PF_PREMIG={from:12, raw:'{}'}`); await a.ev('almAntes()');
  ok('antes de borrar hay copia de ayer y de antes de actualizar', B.F.has('anterior/indice') && B.F.has('antes/v12.json'));
  a.ev('A.wipeData()'); await espera(30); const fu = a.w.document.querySelector('#fundM [data-a="cbm"]'); if (fu) { fu.click(); await espera(800); } const btn = a.w.document.querySelector('#modals .scrim:last-child [data-a="cbm"]'); if (btn) btn.click(); await espera(300); await a.cola(); await espera(50); await a.cola();
  const quedan = [...B.F.keys()];
  ok('«Borrar todos los datos» borra también «anterior/» y «antes/»', !!btn && quedan.length === 0, quedan.slice(0, 6).join(', '));
  a.cerrar();
}
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(mal ? 1 : 0);
