// 2.0 · Batería 5, entrega 1 · el guardado en archivos no puede perder nada (Eddy, 22 dic: «Es importante que no falle»).
// Pruebas obligatorias del plan técnico, con un almacén en memoria que puede fallar, llenarse o «morir» a mitad de escritura:
//  1. mudanza de un usuario de 5 años con 200 fotos: copia de rescate completa, archivos idénticos a los datos
//  2. guardar–cerrar–abrir 50 veces (con localStorage o las fotos de IndexedDB borrados de vez en cuando): nada cambia ni se pierde
//  3. 1.000 cortes al azar a mitad de escritura: lo que queda en el disco es siempre lo último guardado entero, nunca una mezcla
//  4. escrituras que fallan y disco lleno: no se pierde nada, aviso tras 3 fallos, se quita al volver a guardar
//  5. localStorage lleno: no se borran fotos ni copias; al abrir se usan los archivos (y nunca al revés si localStorage es más nuevo)
//  6. mudanza que falla en cada paso: la app sigue igual y la siguiente apertura la repite bien
//  7. localStorage borrado o dañado → se recupera de los archivos; «Borrar todos los datos» borra también los archivos
//  8. el arranque no lee archivos (igual de rápido) y lo nuevo lleva su hora real de registro (tReg)
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
// Corre con la memoria acotada (abre unas 150 apps con 5 años de datos): así el recolector limpia a tiempo y, dentro de la batería
// completa, no se queda sin memoria el equipo de pruebas
if (!process.env.B5G_HIJO) { const r = spawnSync(process.execPath, ['--max-old-space-size=3072', new URL(import.meta.url).pathname], { stdio: 'inherit', env: { ...process.env, B5G_HIJO: '1' } }); process.exit(r.status == null ? 1 : r.status); }
const HTML = fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
const KEY = 'pandaria-fit-v1';
const espera = ms => new Promise(r => setTimeout(r, ms));
const res = []; let mal = 0; const ok = (n, c, x) => { const l = `${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + String(x || '').slice(0, 400)}`; res.push(l); console.log(l); if (!c) mal++; };   // (cada resultado sale al momento)
const errsGlobal = [];
// SOLO=3,4 para correr solo algunas partes (la 2 necesita la 1)
const SOLO = process.env.SOLO ? process.env.SOLO.split(',').map(Number) : null; const corre = n => !SOLO || SOLO.includes(n);

// ---------- almacén en memoria (como los archivos del teléfono) que puede fallar, llenarse o «morir» ----------
function fondo(F = new Map()) {
  const st = { escr: 0, lect: 0, muerta: false, cortarEn: 0, fallar: null, leerMal: null, lleno: false };
  const B = { tipo: 'mem', F, st,
    async leer(n) { st.lect++; if (st.muerta) throw new Error('muerta'); if (!F.has(n)) return null; const t = F.get(n); return st.leerMal ? st.leerMal(n, t) : t; },
    async escribir(n, t) { if (st.muerta) throw new Error('muerta'); st.escr++; t = String(t);
      if (st.cortarEn && st.escr === st.cortarEn) { F.set(n, t.slice(0, Math.floor(t.length * st.rnd()))); st.muerta = true; throw new Error('corte'); }
      if (st.lleno || (st.fallar && st.fallar(n, st.escr))) throw new Error('sin espacio');
      F.set(n, t); },
    async borrar(n) { if (st.muerta) throw new Error('muerta'); F.delete(n); } };
  st.rnd = Math.random; return B;
}
const copiaDisco = F => new Map(F);
// ---------- IndexedDB mínima (solo para las fotos: jsdom no la trae) ----------
function idbFalsa(DB) {
  return { open(name) { const rq = {}; setTimeout(() => { const nueva = !DB.has(name); if (nueva) DB.set(name, new Map());
      const stores = DB.get(name);
      const db = { createObjectStore(s, o) { if (!stores.has(s)) stores.set(s, { kp: o && o.keyPath, m: new Map() }); },
        transaction(s) { const st = stores.get(s); const t = {}; let pend = 0, hecho = false;
          const fin = () => { if (!pend && !hecho) { hecho = true; setTimeout(() => t.oncomplete && t.oncomplete(), 0); } };
          const req = fn => { const r = {}; pend++; queueMicrotask(() => { try { r.result = fn(); r.onsuccess && r.onsuccess(); } catch (e) { r.error = e; } pend--; fin(); }); return r; };
          t.objectStore = () => ({ put: (v, k) => req(() => { st.m.set(st.kp ? v[st.kp] : k, structuredClone(v)); }), get: k => req(() => st.m.has(k) ? structuredClone(st.m.get(k)) : undefined),
            getAll: () => req(() => [...st.m.values()].map(x => structuredClone(x))), delete: k => req(() => { st.m.delete(k); }), clear: () => req(() => { st.m.clear(); }) });
          setTimeout(fin, 0); return t; } };
      rq.result = db; if (nueva && rq.onupgradeneeded) rq.onupgradeneeded(); rq.onsuccess && rq.onsuccess(); }, 0); return rq; } };
}

// ---------- abrir la app con un almacén y un localStorage dados ----------
async function abrir({ B, ls = {}, idb = new Map(), lsLleno = null, sinArchivos = false } = {}) {
  const errores = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errores.push(String(e.message || e).slice(0, 300)));
  const dom = new JSDOM(HTML, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w) {
    w.__pfSinSalida = true; w.PF_REGION = 'ES';
    // un lienzo 2D de mentira (como en sim/app.mjs): acepta cualquier dibujo
    const ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : /^create/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}, set: (t, k, v) => { t[k] = v; return true; } });
    w.HTMLCanvasElement.prototype.getContext = function () { ctx.canvas = this; return ctx; }; w.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,'; w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {};
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.__almMem = B; w.indexedDB = idbFalsa(idb); w.__FOTO = FOTO; if (sinArchivos) w.__pfSinArchivos = true;
    for (const [k, v] of Object.entries(ls)) w.localStorage.setItem(k, v);
    if (lsLleno) { const set = w.Storage.prototype.setItem; w.Storage.prototype.setItem = function (k, v) { if (lsLleno.on && k === KEY) { const e = new w.DOMException('lleno', 'QuotaExceededError'); throw e; } return set.call(this, k, v); }; }
    w.addEventListener('error', e => errores.push('error: ' + (e.message || e.error)));
    w.addEventListener('unhandledrejection', e => errores.push('promesa: ' + String(e.reason && (e.reason.stack || e.reason)).slice(0, 300)));
  } });
  const w = dom.window; await espera(60);
  // hasta que la app terminó de abrir (con el equipo cargado, abrir y recuperar de los archivos puede tardar más)
  for (let i = 0; i < 300 && !w.eval('!!(typeof boot==="function"&&boot._hecho&&typeof S!=="undefined"&&S)'); i++) await espera(50);
  const ev = c => w.eval(c);
  const cola = async () => { for (let i = 0; i < 4; i++) { await ev('ALM.cola'); await espera(1); } };
  return { w, ev, cola, errores, B, idb, cerrar: () => { try { w.close(); } catch (e) {} } };
}
const lsDe = a => { const o = {}; for (let i = 0; i < a.w.localStorage.length; i++) { const k = a.w.localStorage.key(i); o[k] = a.w.localStorage.getItem(k); } return o; };
// datos tal como se guardan, sin la hora «vista» (cambia sola al abrir: es la base del cierre del 25 ene, no un dato del usuario)
// (las fotos, en «datos», como una marca: según el momento van dentro o como «idb»; su contenido se compara con «completos»)
const sinVisto = d => { d = JSON.parse(JSON.stringify(d), (k, v) => k === 'foto' && typeof v === 'string' ? 'F' : v); if (d && d.settings) { delete d.settings.tVisto; delete d.settings.edadDesde; } return d; };   // (edadDesde: la pone cada apertura hasta el primer guardado)
const datos = a => sinVisto(JSON.parse(a.ev('datosJSON()')));
const completos = a => { const d = JSON.parse(a.ev('datosCompletosJSON()')); if (d.settings) { delete d.settings.tVisto; } return d; };
const igual = (a, b) => JSON.stringify(orden(a)) === JSON.stringify(orden(b));
// dónde difieren dos datos (para los mensajes de fallo)
function dif(a, b, r = '') { if (JSON.stringify(orden(a)) === JSON.stringify(orden(b))) return null; if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const d = dif(a[k], b[k], r + '.' + k); if (d) return d; } } return r + ': ' + String(JSON.stringify(a)).slice(0, 80) + ' ≠ ' + String(JSON.stringify(b)).slice(0, 80); }
function orden(x) { if (Array.isArray(x)) return x.map(orden); if (x && typeof x === 'object') { const o = {}; for (const k of Object.keys(x).sort()) if (x[k] !== undefined) o[k] = orden(x[k]); return o; } return x; }
// (lee una copia del disco con su propio almacén: la app sigue con el suyo)
const leerDisco = async (a, F) => { a.w.__discoTmp = fondo(copiaDisco(F)); return a.ev(`(async()=>{ const r=await almLeer(window.__discoTmp); return r?{D:r.D,gen:r.ind.gen,mig:r.ind.mig||null}:null; })()`); };

// ---------- usuario de N años (con fotos) ----------
const FOTO = i => 'data:image/jpeg;base64,' + Buffer.from('foto-' + i + '-' + 'x'.repeat(600 + (i * 37) % 900)).toString('base64');
// espera a que IndexedDB confirme todas las fotos (en la máquina Mac de GitHub tardaba más de 600 ms: 174 de 200)
async function fotosConfirmadas(a, n, max = 60000) { const t0 = Date.now(); let k = 0;
  while (Date.now() - t0 < max) { k = a.ev('S.measures.filter(m=>m.foto&&FOTOS_OK.has(fotoKey(m))).length'); if (k >= n) return k; await espera(100); }
  return k; }
function generar(a, anios, fotos) {
  a.w.__FOTO = FOTO;
  return a.ev(`(()=>{ S.settings.onboarded=true; S.profile=Object.assign(S.profile||{}, {name:'Eddy',age:30,height:178,weight:80,sex:'h'});
    const D=864e5, ahora=Date.now(), rs=[newRoutine({name:'A',items:['press_banca','sentadilla','remo_barra'].map(id=>buildItem(id,'musculo',3))}), newRoutine({name:'B',items:['peso_muerto','dominadas'].map(id=>buildItem(id,'musculo',3))})];
    S.routines=rs; const n=nut(); nd(); n.waterLog={};
    for (let d=${anios}*365; d>=1; d--){ const t=ahora-d*D, k=dayKey(t);
      if (d%2) S.sessions.push({id:'s'+d,routineId:rs[d%4<2?0:1].id,start:t-36e5,end:t,items:[{exId:'sentadilla',sets:[{kg:60+d%20,reps:10,done:true},{kg:62,reps:8,done:true}]},{exId:'press_banca',sets:[{kg:50,reps:10,done:true}]}],intensity:6});
      n.diario[k]=[{id:'d'+d,fid:'09003',n:'Manzana',gr:150,m:'cena',t},{id:'e'+d,fid:'09003',n:'Manzana',gr:120,m:'desayuno',t:t-8*36e5}]; n.water[k]=2400; n.waterLog[k]=[{t,ml:300},{t:t-36e5,ml:250}];
      if (d%3===0) n.fast.history.push({start:t-16*36e5,end:t,goalH:16}); }
    for (let i=0;i<${fotos};i++) S.measures.push({id:'m'+i,date:ahora-(${fotos}-i)*D*3,weight:80-i*0.01,foto:__FOTO(i)});
    mpS().pts=420; save(true); return S.sessions.length; })()`);
}
// anota cada estado que la app intenta escribir en los archivos (lo que haya en el disco tiene que ser exactamente uno de ellos)
function anotarIntentos(a) { a.ev(`window.__intentos=[]; { const _t=almTextosS; almTextosS=function(){ const T=_t(); try{ const P={}; for (const k of Object.keys(T)) P[k]=JSON.parse(T[k]); window.__intentos.push(JSON.stringify(almUnir(P))); }catch(e){} return T; }; }`);
  return set => { const L = a.ev('window.__intentos.splice(0)'); for (const j of L) set.add(JSON.stringify(orden(sinVisto(JSON.parse(j))))); return set; }; }
// la app «de antes» (sin archivos) con N años de uso y sus fotos ya guardadas en IndexedDB: devuelve su localStorage y su IndexedDB
async function prepara(anios, fotos, antesDeCerrar) { const IDB = new Map(); const a = await abrir({ B: null, sinArchivos: true, idb: IDB });
  generar(a, anios, fotos); await espera(200); await a.ev('fotosListo()'); await fotosConfirmadas(a, fotos); a.ev('save(true)'); if (antesDeCerrar) antesDeCerrar(a);
  const ls = lsDe(a); a.cerrar(); return { ls, IDB }; }
// cambios al azar como los de un usuario (añadir, editar, borrar; fotos nuevas y quitadas)
function cambio(a, i) {
  return a.ev(`(()=>{ const r=${i}%7, n=nut(), k=dayKey(), t=Date.now();
    if (r===0) S.sessions.push({id:'n'+${i},start:t-36e5,end:t,items:[{exId:'sentadilla',sets:[{kg:70,reps:5,done:true}]}]});
    else if (r===1){ (n.diario[k]=n.diario[k]||[]).push({id:'x'+${i},fid:'09003',n:'Manzana',gr:100+${i}%50,m:'comida',t}); }
    else if (r===2){ (n.waterLog[k]=n.waterLog[k]||[]).push({t,ml:250}); n.water[k]=(n.water[k]||0)+250; }
    else if (r===3 && S.sessions.length>5) S.sessions.splice(${i}%S.sessions.length,1);
    else if (r===4) S.measures.push({id:'f'+${i},date:t,weight:79,foto:window.__FOTO(1000+${i})});
    else if (r===5){ const m=S.measures.filter(x=>x.foto)[${i}%Math.max(1,S.measures.filter(x=>x.foto).length)]; if (m) delete m.foto; }
    else { S.settings.theme=S.settings.theme==='dark'?'light':'dark'; mpS().pts=(mpS().pts||0)+1; }
    save(true); return r; })()`);
}

// =============== 1 · mudanza de un usuario de 5 años con 200 fotos ===============
let B0 = fondo(), idb0 = new Map(), LS0;
if (corre(1) || corre(2)) {
  // primero, la app «de antes»: sin almacén de archivos (como la 1.15), con sus fotos en IndexedDB
  const g = await abrir({ B: null, idb: idb0, sinArchivos: true });
  const ns = generar(g, 5, 200); await espera(300); await g.ev('fotosListo()'); await fotosConfirmadas(g, 200); g.ev('save(true)');
  const nf = g.ev(`S.measures.filter(m=>m.foto&&FOTOS_OK.has(fotoKey(m))).length`);
  ok(`usuario de 5 años preparado: ${ns} entrenos, ${nf} fotos en IndexedDB`, ns > 800 && nf === 200, nf);
  LS0 = lsDe(g); g.cerrar();
}
let LS1 = null;
if (corre(1) || corre(2)) { const a1 = await abrir({ B: B0, ls: LS0, idb: idb0 });
  ok('al abrir, no se lee ningún archivo antes de la primera pantalla (arranque igual de rápido)', B0.st.lect === 0, B0.st.lect);
  await a1.ev('fotosListo()'); const t0 = Date.now(); await a1.ev('almArrancar()'); await a1.cola(); const ms = Date.now() - t0;
  const st = a1.ev('PF_almacen()');
  ok(`mudanza correcta (${st.archivos} archivos, ${ms} ms)`, st.migrado && st.archivos >= 10, JSON.stringify(st));
  const resc = B0.F.get('datos/rescate-1.15.json');
  const rj = resc && JSON.parse(resc); if (rj && rj.settings) delete rj.settings.tVisto;
  ok('copia de rescate completa, con las 200 fotos dentro', rj && igual(rj, completos(a1)) && (resc.match(/data:image\/jpeg/g) || []).length === 200);
  const d = await leerDisco(a1, B0.F);
  ok('los archivos tienen exactamente los datos de la app (índice activo, no «probando»)', d && !d.mig && igual(sinVisto(d.D), datos(a1)), d && d.mig);
  const lista = JSON.parse(B0.F.get('fotos/lista.json') || '{}');
  ok('las 200 fotos también quedan copiadas como archivos (comprobadas)', Object.keys(lista).length === 200 && [...B0.F.keys()].filter(k => /^fotos\/.*\.foto$/.test(k)).length === 200, Object.keys(lista).length);
  a1.ev('save(true)'); await a1.cola();   // (lo que la app pone sola al abrir, como la edad, se escribe en el primer guardado)
  const lsA = sinVisto(JSON.parse(a1.w.localStorage.getItem(KEY))), dA = datos(a1);
  ok('localStorage sigue escrito igual que siempre (regla de oro)', igual(lsA, dA), dif(lsA, dA));
  ok('sin errores al mudarse', !a1.errores.length, a1.errores.join(' | '));
  LS1 = lsDe(a1); a1.cerrar();
}

// 1b · fotos que IndexedDB aún no había confirmado al mudarse (móvil lento): siguen en localStorage y pasan a archivos al confirmarse
if (corre(1)) {
  const g = await abrir({ B: null, idb: new Map(), sinArchivos: true });
  generar(g, 1, 20); const LSg = lsDe(g); g.cerrar();   // se cierra sin esperar a IndexedDB: las fotos van dentro de localStorage
  const enLS = (LSg[KEY].match(/data:image\/jpeg/g) || []).length;
  const Bf = fondo(), a = await abrir({ B: Bf, ls: LSg, idb: new Map() });
  await a.ev('fotosListo()'); await a.ev('almArrancar()'); await a.cola();
  const nOk = await fotosConfirmadas(a, 20); await espera(300); await a.ev('almPedir(true)'); await a.cola();   // (como al salir de la app: sin esperar los 4 s de calma)
  const L = JSON.parse(Bf.F.get('fotos/lista.json') || '{}');
  ok(`fotos sin confirmar al mudarse (${enLS} dentro de localStorage): al confirmarlas IndexedDB también quedan en archivos`, enLS === 20 && nOk === 20 && Object.keys(L).length === 20 && [...Bf.F.keys()].filter(k => /^fotos\/.*\.foto$/.test(k)).length === 20, `${enLS} · ${nOk} · ${Object.keys(L).length}`);
  ok('y ninguna foto se pierde', a.ev(`S.measures.filter(m=>fotoReal(m.foto)||m.foto===FOTO_CARGANDO).length`) === 20 && !a.errores.length, a.errores.join(' | '));
  a.cerrar();
}
// =============== 2 · guardar – cerrar – abrir 50 veces ===============
if (corre(2)) {
  let ls = LS1, idb = idb0, esperado = null, esperadoC = null, fallos = [], recupLS = 0, recupFotos = 0;
  for (let i = 0; i < 50; i++) {
    const borrarLS = i % 10 === 4, borrarFotos = i % 10 === 7;
    if (borrarLS) { ls = Object.assign({}, ls); delete ls[KEY]; recupLS++; }
    if (borrarFotos) { idb = new Map(); recupFotos++; }
    const a = await abrir({ B: fondo(B0.F), ls, idb });
    await a.ev('fotosListo()'); await a.ev('almArrancar()'); await a.cola(); await a.ev('fotosListo()'); await espera(20);
    if (esperado) {
      const d = datos(a), c = completos(a);
      if (!igual(d, esperado)) fallos.push(i + ': datos distintos' + (borrarLS ? ' (localStorage borrado)' : '') + ' ' + String(JSON.stringify(dif(d, esperado))).slice(0, 300));
      else if (!igual(c, esperadoC)) fallos.push(i + ': fotos distintas' + (borrarFotos ? ' (IndexedDB vacía)' : ''));
      const disco = await leerDisco(a, B0.F); if (!disco || !igual(sinVisto(disco.D), d)) fallos.push(i + ': archivos distintos de la app');
    }
    cambio(a, i); await a.cola();
    // el contador del fundador (Bao el Pionero) se pone al día como mucho cada 1,5 s: aquí, al momento, para comparar con lo guardado
    a.ev('PIO_T=0; mascRevisar()'); a.ev('save(true)'); await a.cola(); await espera(30); await a.cola();
    esperado = datos(a); esperadoC = completos(a);
    if (a.errores.length) fallos.push(i + ': ' + a.errores[0]);
    ls = lsDe(a); idb = a.idb; a.cerrar();
  }
  ok(`guardar–cerrar–abrir 50 veces con 5 años y fotos: nada cambia ni se pierde (localStorage borrado ${recupLS} veces, fotos de IndexedDB ${recupFotos} veces)`, !fallos.length, fallos.slice(0, 4).join(' | '));
  LS1 = ls;
}

// =============== 3 · 1.000 cortes al azar a mitad de escritura ===============
if (corre(3)) {
  const B = fondo(); const { ls, IDB } = await prepara(2, 20);
  const c = await abrir({ B, ls, idb: IDB }); await c.ev('fotosListo()'); await c.ev('almArrancar()'); await c.cola();
  let seed = +process.env.SEMILLA3 || 12345; const rnd = () => { seed = (Math.imul(seed ^ seed >>> 15, 0x2c1b3c6d) + 0x9e3779b9) >>> 0; return seed / 4294967296; }; B.st.rnd = rnd;
  const intentos3 = anotarIntentos(c), enteros = new Set();
  let comprometido = datos(c), viejos = 0, nuevos = 0, otros = 0, fallos = [], t0 = Date.now();
  for (let i = 0; i < 1000; i++) {
    cambio(c, i); await c.cola();             // (lo que dejó pendiente el cambio, sin corte)
    comprometido = datos(c); const dv0 = c.ev('PF_DV');
    // el siguiente guardado se corta en una escritura al azar (1 a 8; si el guardado tiene menos, termina entero)
    cambio(c, i + 7); const nuevo = datos(c);
    B.st.cortarEn = B.st.escr + 1 + Math.floor(rnd() * 8); await c.cola(); await c.ev('almPedir(true)'); await c.cola();
    const murio = B.st.muerta; const disco = await leerDisco(c, B.F);
    const d = disco && sinVisto(disco.D);
    if (!d) fallos.push(i + ': el disco no se puede leer');
    else if (igual(d, nuevo)) nuevos++;
    else if (igual(d, comprometido)) viejos++;
    else if (intentos3(enteros).has(JSON.stringify(orden(d)))) otros++;   // un guardado entero que la app hizo sola (p. ej. un logro)
    else fallos.push(i + ': el disco tiene una mezcla · ' + dif(d, nuevo));
    if (!murio && d && !igual(d, nuevo) && !enteros.has(JSON.stringify(orden(d)))) fallos.push(i + ': sin corte y no quedó lo nuevo');
    // la app «vuelve a abrir» sobre ese disco: se sigue desde lo que quedó
    B.st.muerta = false; B.st.cortarEn = 0; c.ev('clearTimeout(ALM.t); ALM.fallos=0; almAvisoQuitar()');
    if (murio) { c.ev(`ALM.ind=null; ALM.islot=null; ALM.txt={}; ALM.listo=false; ALM.migrado=false; ALM.dv=-1`); await c.ev('almArrancar()'); await c.cola();
      if (!c.ev('ALM.migrado')) fallos.push(i + ': no volvió a abrir los archivos'); await c.ev('almPedir(true)'); await c.cola(); }
    if (fallos.length > 5) break;
  }
  ok(`1.000 cortes al azar a mitad de escritura: el disco queda siempre con lo último guardado entero (${viejos} veces lo anterior, ${nuevos} lo nuevo${otros ? ', ' + otros + ' otro guardado entero' : ''}; ${Math.round((Date.now() - t0) / 1000)} s)`, !fallos.length && viejos > 100 && viejos + nuevos + otros === 1000, fallos.slice(0, 4).join(' | '));
  ok('sin errores durante los cortes', !c.errores.length, c.errores.join(' | '));
  c.cerrar();
}

// =============== 4 · escrituras que fallan y disco lleno ===============
if (corre(4)) {
  const B = fondo(); const { ls, IDB } = await prepara(1, 5);
  const c = await abrir({ B, ls, idb: IDB }); await c.ev('almArrancar()'); await c.cola();
  const antes = datos(c);
  B.st.lleno = true; cambio(c, 0); const nuevo = datos(c); await c.cola();
  await c.ev('almPedir(true)'); await c.cola(); await c.ev('almPedir(true)'); await c.cola();
  const aviso = !!c.w.document.getElementById('almAviso'); const f = c.ev('ALM.fallos');
  ok(`disco lleno: tras 3 intentos sale el aviso fijo con «Exportar una copia» (${f} fallos)`, aviso && f >= 3 && /Exportar/.test(c.w.document.getElementById('almAviso').textContent));
  const disco = await leerDisco(c, B.F);
  ok('disco lleno: los archivos siguen con lo último bueno y localStorage tiene lo nuevo (nada se pierde)', disco && igual(sinVisto(disco.D), antes) && igual(sinVisto(JSON.parse(c.w.localStorage.getItem(KEY))), nuevo));
  ok('disco lleno: los datos de la app no cambian', igual(datos(c), nuevo));
  B.st.lleno = false; await c.ev('almPedir(true)'); await c.cola();
  const d2 = await leerDisco(c, B.F);
  ok('al haber sitio otra vez, se guarda lo nuevo y el aviso se quita solo', d2 && igual(sinVisto(d2.D), nuevo) && !c.w.document.getElementById('almAviso'));
  // escrituras que fallan al azar: lo que queda es siempre un guardado entero
  const intentos = anotarIntentos(c);
  let s = +process.env.SEMILLA4 || 7, mezcla = 0, atras = 0; const detalle = []; const vistos = new Set([JSON.stringify(orden(datos(c))), ...[...B.F.keys()].length ? [JSON.stringify(orden(sinVisto((await leerDisco(c, B.F)).D)))] : []]); B.st.fallar = () => { s = (s * 1103515245 + 12345) >>> 0; return s % 3 === 0; };
  for (let i = 0; i < (+process.env.N4 || 120); i++) { cambio(c, i); const nv = datos(c); vistos.add(JSON.stringify(orden(nv))); await c.cola(); c.ev('clearTimeout(ALM.t); ALM.fallos=0'); await c.ev('almPedir(true)'); await c.cola();
    intentos(vistos); const d = await leerDisco(c, B.F); const k = d && JSON.stringify(orden(sinVisto(d.D)));
    if (!d || !vistos.has(k)) { mezcla++; detalle.push(i + ': ' + (d ? dif(sinVisto(d.D), nv) : 'no se puede leer')); } else if (!igual(sinVisto(d.D), nv)) atras++; }
  B.st.fallar = null; c.ev('clearTimeout(ALM.t); ALM.fallos=0'); await c.ev('almPedir(true)'); await c.cola();
  // Después del último guardado la app puede poner al día sola lo que aprendió PandarIA (cuaderno, a los 1,5 s): va a localStorage al momento
  // y a los archivos a los 4 s de calma. Aquí se espera a que lo haga ella sola, sin pedírselo: si no lo hiciera, sería un fallo.
  // (23 dic) Primero pasan esos 1,5 s y además se cambia un dato sin prisa; y disco y datos se comparan solo si nada cambió mientras se leía:
  // antes, el cuaderno podía ponerse al día justo entre las dos lecturas y la prueba veía una diferencia que no era un fallo.
  const alDia = async () => { for (let k = 0; k < 250 && c.ev('PF_DV!==ALM.dv'); k++) await espera(100); await c.cola(); return c.ev('PF_DV===ALM.dv'); };
  await espera(2000); c.ev('S.settings.pruebaSola=1; save()'); const dvSola = c.ev('PF_DV');
  ok('lo que cambia sin pedir el guardado llega solo a los archivos', await alDia() && c.ev('ALM.dv') >= dvSola, c.ev('PF_DV+"/"+ALM.dv'));
  let d3, al3; for (let k = 0; k < 5; k++) { await alDia(); const v = c.ev('PF_DV'); d3 = await leerDisco(c, B.F); al3 = datos(c); if (c.ev('PF_DV') === v) break; }
  const fin3 = !d3 ? 'no se puede leer' : igual(sinVisto(d3.D), al3) ? '' : 'al final: ' + dif(sinVisto(d3.D), al3) + ' · ' + c.ev(`JSON.stringify({pf:PF_DV,alm:ALM.dv,fallos:ALM.fallos,diag:ALM.diag.slice(-3)})`);
  ok(`${+process.env.N4 || 120} guardados con escrituras que fallan al azar: el disco tiene siempre un guardado entero (${atras} veces el anterior) y al final queda todo`, !mezcla && atras > 5 && !fin3, mezcla + ' · ' + detalle.slice(0, 3).join(' | ') + fin3);
  ok('sin errores con el disco fallando', !c.errores.length, c.errores.join(' | '));
  c.cerrar();
}

// =============== 5 · localStorage lleno ===============
if (corre(5)) {
  const B = fondo(); const { ls, IDB } = await prepara(1, 6, a => { a.w.localStorage.setItem('pandaria-fit-antes-v14', '{"copia":1}') });
  const lleno = { on: false };
  const c = await abrir({ B, ls, lsLleno: lleno, idb: IDB }); await c.ev('fotosListo()'); await c.ev('almArrancar()'); await c.cola();
  const fotos0 = c.ev('S.measures.filter(m=>m.foto).length');
  lleno.on = true; cambio(c, 0); cambio(c, 2); await c.cola(); await c.ev('almPedir(true)'); await c.cola();
  const nuevo = datos(c);
  ok('localStorage lleno: no se borra ninguna foto ni la copia de antes de actualizar', c.ev('S.measures.filter(m=>m.foto).length') === fotos0 && c.w.localStorage.getItem('pandaria-fit-antes-v14') === '{"copia":1}');
  const lsViejo = lsDe(c); c.cerrar();
  const r = await abrir({ B: fondo(B.F), ls: lsViejo, idb: IDB }); await r.ev('almArrancar()'); await r.cola();
  ok('al abrir con localStorage atrasado, se usan los archivos (lo más nuevo)', igual(datos(r), nuevo), JSON.stringify(r.ev('PF_almacen().diag')).slice(-300));
  ok('y localStorage queda otra vez al día', igual(sinVisto(JSON.parse(r.w.localStorage.getItem(KEY))), nuevo));
  // al revés: localStorage falló, luego se pudo escribir algo más nuevo y la app murió antes de los archivos → gana localStorage
  const lleno2 = { on: false }; const r2s = lsDe(r); r.cerrar();
  const r2 = await abrir({ B: fondo(B.F), ls: r2s, lsLleno: lleno2, idb: IDB }); await r2.ev('almArrancar()'); await r2.cola();
  lleno2.on = true; cambio(r2, 1); await r2.cola(); await r2.ev('almPedir(true)'); await r2.cola();
  lleno2.on = false; r2.B.st.muerta = true; cambio(r2, 6); const masNuevo = datos(r2); await r2.cola();
  const ls3 = lsDe(r2); r2.cerrar();
  const r3 = await abrir({ B: fondo(B.F), ls: ls3, idb: IDB }); await r3.ev('almArrancar()'); await r3.cola();
  ok('si localStorage es más nuevo que los archivos, nunca se pisa con lo viejo', igual(datos(r3), masNuevo));
  ok('sin errores con localStorage lleno', !c.errores.length && !r3.errores.length, [...c.errores, ...r3.errores].join(' | '));
  r3.cerrar();
}

// =============== 6 · mudanza que falla en cada paso ===============
if (corre(6)) {
  const { ls, IDB } = await prepara(1, 4);
  // cuántas escrituras hace una mudanza entera
  const Bc = fondo(); const c0 = await abrir({ B: Bc, ls, idb: IDB }); await c0.ev('fotosListo()'); await c0.ev('almArrancar()'); await c0.cola(); const N = Bc.st.escr; c0.cerrar();
  const Nm = N - [...Bc.F.keys()].filter(k => /^fotos\//.test(k)).length;   // escrituras hasta que la mudanza termina (después van las fotos)
  let fallos = [];
  for (let n = 1; n <= N; n++) {
    for (const modo of ['falla', 'lee mal']) {
      const B = fondo(); if (modo === 'falla') B.st.fallar = (_, k) => k === n; else { let k = 0; B.st.leerMal = (nom, t) => (++k === n ? t.slice(0, -2) + 'x}' : t); }
      const c = await abrir({ B, ls, idb: IDB }); c.ev('save(true)'); const antes = datos(c); await c.ev('fotosListo()'); await c.ev('almArrancar()'); await c.cola();
      const st = c.ev('PF_almacen()');
      if (modo === 'falla' && n <= Nm && st.migrado) fallos.push(`${modo} ${n}: se dio por mudada`);
      if (!igual(datos(c), antes)) fallos.push(`${modo} ${n}: la app cambió`);
      { const d = await leerDisco(c, B.F); if (!st.migrado && d) fallos.push(`${modo} ${n}: quedó un índice a medias`); if (st.migrado && (!d || !igual(sinVisto(d.D), antes))) fallos.push(`${modo} ${n}: mudada pero el disco no cuadra`); }
      const ls2 = lsDe(c); c.cerrar();
      // la siguiente apertura, con el almacén bien, se muda entera
      B.st.fallar = null; B.st.leerMal = null; const c2 = await abrir({ B: fondo(B.F), ls: ls2, idb: IDB }); await c2.ev('fotosListo()'); await c2.ev('almArrancar()'); await c2.cola();
      const d2 = await leerDisco(c2, B.F);
      if (!c2.ev('ALM.migrado') || !d2 || !igual(sinVisto(d2.D), datos(c2)) || !igual(datos(c2), antes)) fallos.push(`${modo} ${n}: la apertura siguiente no se mudó bien (${[c2.ev('ALM.migrado'), !!d2, d2 && igual(sinVisto(d2.D), datos(c2)), igual(datos(c2), antes)].join()} · ${dif(datos(c2), antes)} · ${c2.ev('ALM.diag.slice(-2).join(" / ")')})`);
      if (c.errores.length || c2.errores.length) fallos.push(`${modo} ${n}: ${[...c.errores, ...c2.errores][0]}`);
      c2.cerrar();
    }
    if (fallos.length > 4) break;
  }
  ok(`mudanza que falla o lee mal en cada una de sus ${N} escrituras (${Nm} de la mudanza y ${N - Nm} de fotos): la app sigue igual, nunca queda nada a medias y la siguiente apertura se muda bien`, Nm >= 8 && !fallos.length, fallos.slice(0, 4).join(' | '));
}

// =============== 7 · localStorage borrado o dañado; «Borrar todos los datos» ===============
if (corre(7)) {
  const B = fondo(); const { ls, IDB } = await prepara(2, 8);
  const c = await abrir({ B, ls, idb: IDB }); await c.ev('fotosListo()'); await c.ev('almArrancar()'); await c.cola(); cambio(c, 0); await c.cola(); const esperado = datos(c); const lsC = lsDe(c); c.cerrar();
  // borrado: se recupera antes de la primera pantalla
  const sinLS = Object.assign({}, lsC); delete sinLS[KEY];
  const r = await abrir({ B: fondo(B.F), ls: sinLS, idb: IDB }); await espera(100);
  ok('localStorage borrado por el sistema: al abrir ya están todos los datos (sin pasar por la bienvenida)', igual(datos(r), esperado) && r.ev('S.settings.onboarded===true'));
  r.cerrar();
  // dañado: se recupera de los archivos y el texto dañado queda aparte
  const danado = Object.assign({}, lsC, { [KEY]: lsC[KEY].slice(0, 5000) });
  const r2 = await abrir({ B: fondo(B.F), ls: danado, idb: IDB }); await r2.ev('almArrancar()'); await r2.cola();
  ok('localStorage dañado (cortado): se recupera de los archivos y el texto dañado queda en «-rescate»', igual(datos(r2), esperado) && (r2.w.localStorage.getItem(KEY + '-rescate') || '').length === 5000);
  // Borrar todos los datos
  r2.ev('A.wipeData()'); await espera(20); const fu = r2.w.document.querySelector('#fundM [data-a="cbm"]'); if (fu) { fu.click(); await espera(800); } /* (quien es fundador ve antes su ventana, 23 dic: se acepta para llegar a la pregunta de siempre) */ const btn = r2.w.document.querySelector('#modals .scrim:last-child [data-a="cbm"]');
  ok('«Borrar todos los datos» pide confirmación', !!btn); if (btn) btn.click(); await espera(300); await r2.cola(); await espera(50); await r2.cola();
  const quedan = [...B.F.keys()].filter(k => /^(datos|fotos)\//.test(k));
  ok('«Borrar todos los datos» borra también todos los archivos (datos, fotos y rescate)', quedan.length === 0, quedan.slice(0, 5).join(', '));
  const lsW = lsDe(r2); r2.cerrar();
  const r3 = await abrir({ B: fondo(B.F), ls: lsW, idb: IDB }); await r3.ev('almArrancar()'); await r3.cola();
  ok('y al volver a abrir no reaparece nada', r3.ev('S.sessions.length') === 0 && !r3.ev('S.settings.onboarded'));
  r3.cerrar();
}

// =============== 8 · hora real de registro ===============
if (corre(8)) {
  const B = fondo(); const { ls, IDB } = await prepara(1, 2);
  const c = await abrir({ B, ls, idb: IDB }); const r = c.ev(`(()=>{ S.sessions.forEach(s=>{ delete s.tReg; }); REG_S=null; regMarcar(); const viejos=S.sessions.filter(s=>'tReg' in s).length; S.sessions.push({id:'nuevo',start:Date.now()-36e5,end:Date.now(),items:[]}); const k=dayKey(); (nut().diario[k]=nut().diario[k]||[]).push({id:'zz',fid:'09003',gr:10,m:'cena',t:Date.now()}); save(true);
    const siguen=S.sessions.slice(0,-1).filter(s=>'tReg' in s).length;
    return {viejos, siguen, ses:'tReg' in S.sessions[S.sessions.length-1], dia:'tReg' in nut().diario[k][nut().diario[k].length-1], visto:+S.settings.tVisto>0, desde:+S.settings.regDesde>0}; })()`);
  ok('lo nuevo lleva su hora real de registro (tReg) y lo de antes queda sin ella; la app guarda tVisto y regDesde', r.viejos === 0 && r.siguen === 0 && r.ses && r.dia && r.visto && r.desde, JSON.stringify(r));
  c.cerrar();
}

console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(mal ? 1 : 0);
