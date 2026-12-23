// Google Drive simulado y teléfono de prueba para el historial en la nube (nube-historial-24 y nube-historial-azar-24)
import { gunzipSync } from 'node:zlib';
import { abrirApp } from './sim/app.mjs';
export const T0 = Date.UTC(2026, 11, 23, 18, 0, 0);
// (comprimir y descomprimir va en hilos de verdad: se espera tiempo real, no solo vueltas del bucle)
export const tick = async (n = 30) => { for (let i = 0; i < n; i += 5) await new Promise(r => setTimeout(r, 4)); };
// Google Drive de mentira: archivos {id,name,appProperties,modifiedTime,bytes}
export function drive() {
  const D = { F: new Map(), n: 0, log: [], falla: null, danar: null, t: 0 };
  const resp = (status, body) => ({ ok: status < 400, status, json: async () => JSON.parse(Buffer.from(body).toString('utf8')), arrayBuffer: async () => { const b = Buffer.from(body); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); } });
  D.fetch = async (url, opt = {}) => {
    const m = (opt.method || 'GET').toUpperCase(), u = new URL(url); D.log.push(m + ' ' + (u.searchParams.get('q') || u.pathname.split('/').pop() + (u.searchParams.get('alt') ? '?media' : '')));
    if (D.falla && D.falla(m, u)) return resp(500, '{}');
    if (u.pathname.startsWith('/upload/')) {
      const raw = Buffer.from(await opt.body.arrayBuffer()), B = /boundary=(.+)$/.exec(opt.headers['Content-Type'])[1], sep = Buffer.from('--' + B), ini = raw.indexOf('\r\n\r\n') + 4, fin1 = raw.indexOf(sep, ini) - 2;
      const meta = JSON.parse(raw.subarray(ini, fin1).toString('utf8')), i2 = raw.indexOf('\r\n\r\n', fin1 + 2) + 4, fin2 = raw.lastIndexOf(sep) - 2; let bytes = Buffer.from(raw.subarray(i2, fin2));
      if (D.danar && D.danar(meta)) bytes = Buffer.from('{"roto":1}');
      const id = m === 'PATCH' ? u.pathname.split('/').pop() : 'f' + (++D.n), f = D.F.get(id) || { id, name: meta.name, parents: meta.parents, appProperties: {} };
      f.appProperties = Object.assign({}, f.appProperties, meta.appProperties); f.bytes = bytes; f.modifiedTime = new Date(T0 + (++D.t) * 1000).toISOString(); D.F.set(id, f); return resp(200, JSON.stringify({ id })); }
    const id = u.pathname.split('/files/')[1];
    if (id) { const f = D.F.get(id); if (!f) return resp(404, '{}'); if (m === 'DELETE') { D.F.delete(id); return resp(204, ''); } return resp(200, f.bytes); }
    const q = u.searchParams.get('q'), ig = /name='([^']+)'/.exec(q), co = /name contains '([^']+)'/.exec(q);
    const L = [...D.F.values()].filter(f => ig ? f.name === ig[1] : f.name.startsWith(co[1])).sort((a, b) => a.modifiedTime < b.modifiedTime ? 1 : -1);
    return resp(200, JSON.stringify({ files: L.map(({ id, name, appProperties, modifiedTime }) => ({ id, name, appProperties, modifiedTime })) })); };
  D.nombres = () => [...D.F.values()].map(f => f.name).sort();
  return D;
}
// cada año de Drive, abierto y leído: su contenido es el que dice su etiqueta
export const enteros = (D, a) => [...D.F.values()].filter(f => /historial/.test(f.name)).every(f => { try { const t = (f.bytes[0] === 0x1f ? gunzipSync(f.bytes) : f.bytes).toString('utf8'); return a.ev(`almSuma(${JSON.stringify(t)})`) === f.appProperties.s && JSON.parse(t).tipo === 'historial'; } catch (e) { return false; } });
export async function abrir(D, { prem = true, storage = {}, datos = true, lang = 'es' } = {}) {
  const a = await abrirApp({ t0: T0, storage, antes: w => { w.Blob = Blob; w.Response = Response; w.CompressionStream = CompressionStream; w.DecompressionStream = DecompressionStream; w.TextDecoder = TextDecoder; w.Uint8Array = Uint8Array; } });
  a.w.fetch = D.fetch; a.w.PFCloud = { ok: true, token: async () => 'T', signOut: async () => ({}) }; a.w.__prem = prem;
  a.ev(`window.isPremium=()=>window.__prem; S.settings.lang='${lang}'; try{ applyLang(); }catch(e){}`);
  if (datos) a.ev(`(()=>{ S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'Eddy',age:30,height:178,weight:80,sex:'h'}); const n=nut(), N=nd(), f=(y,m,d,h)=>new Date(y,m,d,h||10).getTime();
    S.sessions=[]; N.diario={}; n.water={}; n.waterLog={}; n.fast.history=[];
    for (const y of [2022,2023,2024,2025,2026]) for (let i=0;i<6;i++){ const t=f(y,i,10); S.sessions.push({id:'s'+y+i,routineId:'x',routineName:'Día '+i,start:t,end:t+36e5,items:[{exId:'sentadilla',sets:[{t:'n',kg:40+i,reps:10,done:true}]}],prs:[],vol:100}); const k=dayKey(t); N.diario[k]=[{id:'c'+y+i,fid:'x',n:'Arroz ñ «'+i+'»',m:'almuerzo',gr:100,k:130,p:3,c:28,g:0,t}]; n.water[k]=500; n.waterLog[k]=[{t,ml:500}]; n.fast.history.push({start:t-16*36e5,end:t,goalH:16,ok:true}); } save(true); })()`);
  a.ev(`S.settings.cloud=S.settings.cloud||{sub:'1',email:'a@b.c',name:'Eddy',at:0,fileId:null}; save(true)`); a.avanzar(300); await tick(5); return a;
}
export const copia = async a => { a.w.__r = null; a.ev(`cloudBackup({}).then(async r=>{ window.__r={r, h:await HIST_P}; })`); for (let i = 0; i < 400 && !a.w.__r; i++) await tick(20); return a.w.__r || {}; };
