// 2.0 · Batería 5 · ayudas comunes de las pruebas del guardado en archivos (almacén en memoria que falla, IndexedDB mínima,
// abrir la app, usuarios de N años con fotos y cambios al azar). Las usan b5-entrega2-24 y siguientes.
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
export const HTML_DE = () => fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
let HTML = HTML_DE();
export const usarHTML = h => { HTML = h || HTML_DE(); };   // (otra versión de la app: p. ej. la beta de la entrega 1)
export const KEY = 'pandaria-fit-v1';
export const espera = ms => new Promise(r => setTimeout(r, ms));
// espera a que IndexedDB confirme todas las fotos (en una máquina lenta tarda más de unos cientos de ms)
export async function fotosConfirmadas(a, n, max = 60000) { const t0 = Date.now(); let k = 0;
  while (Date.now() - t0 < max) { k = a.ev('S.measures.filter(m=>m.foto&&FOTOS_OK.has(fotoKey(m))).length'); if (k >= n) return k; await espera(100); }
  return k; }
// ---------- almacén en memoria (como los archivos del teléfono) que puede fallar, llenarse o «morir» ----------
export function fondo(F = new Map()) {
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
export const copiaDisco = F => new Map(F);
// ---------- IndexedDB mínima (solo para las fotos: jsdom no la trae) ----------
export function idbFalsa(DB) {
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
export async function abrir({ B, ls = {}, idb = new Map(), lsLleno = null, sinArchivos = false, antes = null } = {}) {
  const errores = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errores.push(String(e.message || e).slice(0, 300)));
  const dom = new JSDOM(HTML, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w) { w.fetch = w.fetch || (() => Promise.reject(new TypeError('Failed to fetch')));   // como un teléfono sin internet
     
    w.__pfSinSalida = true; w.PF_REGION = 'ES';
    // un lienzo 2D de mentira (como en sim/app.mjs): acepta cualquier dibujo
    const ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({ width: 10 }) : k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : /^create/.test(String(k)) ? () => ({ addColorStop() {} }) : () => {}, set: (t, k, v) => { t[k] = v; return true; } });
    w.HTMLCanvasElement.prototype.getContext = function () { ctx.canvas = this; return ctx; }; w.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,'; w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {};
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.__almMem = B; w.indexedDB = idbFalsa(idb); w.__FOTO = FOTO; if (sinArchivos) w.__pfSinArchivos = true;
    for (const [k, v] of Object.entries(ls)) w.localStorage.setItem(k, v);
    if (lsLleno) { const set = w.Storage.prototype.setItem; w.Storage.prototype.setItem = function (k, v) { if (lsLleno.on && k === KEY) { const e = new w.DOMException('lleno', 'QuotaExceededError'); throw e; } return set.call(this, k, v); }; }
    if (antes) antes(w);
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
export const lsDe = a => { const o = {}; for (let i = 0; i < a.w.localStorage.length; i++) { const k = a.w.localStorage.key(i); o[k] = a.w.localStorage.getItem(k); } return o; };
// datos tal como se guardan, sin la hora «vista» (cambia sola al abrir: es la base del cierre del 25 ene, no un dato del usuario)
// (las fotos, en «datos», como una marca: según el momento van dentro o como «idb»; su contenido se compara con «completos»)
export const sinVisto = d => { d = JSON.parse(JSON.stringify(d), (k, v) => k === 'foto' && typeof v === 'string' ? 'F' : v); if (d && d.settings) { delete d.settings.tVisto; delete d.settings.edadDesde; } return d; };   // (edadDesde: la pone cada apertura hasta el primer guardado)
export const datos = a => sinVisto(JSON.parse(a.ev('datosJSON()')));
export const completos = a => { const d = JSON.parse(a.ev('datosCompletosJSON()')); if (d.settings) { delete d.settings.tVisto; } return d; };
export const igual = (a, b) => JSON.stringify(orden(a)) === JSON.stringify(orden(b));
// dónde difieren dos datos (para los mensajes de fallo)
export function dif(a, b, r = '') { if (JSON.stringify(orden(a)) === JSON.stringify(orden(b))) return null; if (a && b && typeof a === 'object' && typeof b === 'object') { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const d = dif(a[k], b[k], r + '.' + k); if (d) return d; } } return r + ': ' + String(JSON.stringify(a)).slice(0, 80) + ' ≠ ' + String(JSON.stringify(b)).slice(0, 80); }
export function orden(x) { if (Array.isArray(x)) return x.map(orden); if (x && typeof x === 'object') { const o = {}; for (const k of Object.keys(x).sort()) if (x[k] !== undefined) o[k] = orden(x[k]); return o; } return x; }
// (lee una copia del disco con su propio almacén: la app sigue con el suyo)
export const leerDisco = async (a, F) => { a.w.__discoTmp = fondo(copiaDisco(F)); return a.ev(`(async()=>{ const r=await almLeer(window.__discoTmp); return r?{D:r.D,gen:r.ind.gen,mig:r.ind.mig||null}:null; })()`); };

// ---------- usuario de N años (con fotos) ----------
export const FOTO = i => 'data:image/jpeg;base64,' + Buffer.from('foto-' + i + '-' + 'x'.repeat(600 + (i * 37) % 900)).toString('base64');
export function generar(a, anios, fotos) {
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
export function anotarIntentos(a) { a.ev(`window.__intentos=[]; { const _t=almTextosS; almTextosS=function(){ const T=_t(); try{ const P={}; for (const k of Object.keys(T)) P[k]=JSON.parse(T[k]); window.__intentos.push(JSON.stringify(almUnir(P))); }catch(e){} return T; }; }`);
  return set => { const L = a.ev('window.__intentos.splice(0)'); for (const j of L) set.add(JSON.stringify(orden(sinVisto(JSON.parse(j))))); return set; }; }
// la app «de antes» (sin archivos) con N años de uso y sus fotos ya guardadas en IndexedDB: devuelve su localStorage y su IndexedDB
export async function prepara(anios, fotos, antesDeCerrar) { const IDB = new Map(); const a = await abrir({ B: null, sinArchivos: true, idb: IDB });
  generar(a, anios, fotos); await espera(200); await a.ev('fotosListo()'); await fotosConfirmadas(a, fotos); a.ev('save(true)'); if (antesDeCerrar) antesDeCerrar(a);
  const ls = lsDe(a); a.cerrar(); return { ls, IDB }; }
// cambios al azar como los de un usuario (añadir, editar, borrar; fotos nuevas y quitadas)
export function cambio(a, i) {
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

