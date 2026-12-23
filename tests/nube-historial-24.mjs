// 2.0 · Batería 5 (Eddy, 23 dic) · historial en la nube de Premium, contra un Google Drive simulado (la API de archivos de verdad:
// buscar por nombre, subir, cambiar, bajar y borrar en la carpeta oculta de la app):
// - los años terminados hace más de 12 meses se suben aparte, comprobados; los demás no; en gratis no se sube nada
// - la copia de siempre no cambia (mismo nombre, un solo archivo) y nada se borra del teléfono
// - si nada cambió, ni una petición más; si cambió un año, solo se sube ese
// - lo que subió otro teléfono y aquí falta no se pisa; recuperar solo añade lo que falta y nunca quita ni cambia lo que hay
// - una subida o una bajada que falla o llega dañada no cambia nada en el teléfono y se vuelve a intentar
// - «Borrar mi copia» borra también los años; sin años archivados no sale nada en la pantalla; es/en/pt
// Uso: node tests/nube-historial-24.mjs
import { abrirApp } from './sim/app.mjs';
const T0 = Date.UTC(2026, 11, 23, 18, 0, 0);
const res = []; let mal = 0; const ok = (n, c, x) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + String(x ?? '').slice(0, 300)}`); if (!c) mal++; };
// (comprimir y descomprimir va en hilos de verdad: se espera tiempo real, no solo vueltas del bucle)
const tick = async (n = 30) => { for (let i = 0; i < n; i += 5) await new Promise(r => setTimeout(r, 4)); };
// Google Drive de mentira: archivos {id,name,appProperties,modifiedTime,bytes}
function drive() {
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
async function abrir(D, { prem = true, storage = {}, datos = true, lang = 'es' } = {}) {
  const a = await abrirApp({ t0: T0, storage, antes: w => { w.Blob = Blob; w.Response = Response; w.CompressionStream = CompressionStream; w.DecompressionStream = DecompressionStream; w.TextDecoder = TextDecoder; w.Uint8Array = Uint8Array; } });
  a.w.fetch = D.fetch; a.w.PFCloud = { ok: true, token: async () => 'T', signOut: async () => ({}) }; a.w.__prem = prem;
  a.ev(`window.isPremium=()=>window.__prem; S.settings.lang='${lang}'; try{ applyLang(); }catch(e){}`);
  if (datos) a.ev(`(()=>{ S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'Eddy',age:30,height:178,weight:80,sex:'h'}); const n=nut(), N=nd(), f=(y,m,d,h)=>new Date(y,m,d,h||10).getTime();
    S.sessions=[]; N.diario={}; n.water={}; n.waterLog={}; n.fast.history=[];
    for (const y of [2022,2023,2024,2025,2026]) for (let i=0;i<6;i++){ const t=f(y,i,10); S.sessions.push({id:'s'+y+i,routineId:'x',routineName:'Día '+i,start:t,end:t+36e5,items:[{exId:'sentadilla',sets:[{t:'n',kg:40+i,reps:10,done:true}]}],prs:[],vol:100}); const k=dayKey(t); N.diario[k]=[{id:'c'+y+i,fid:'x',n:'Arroz ñ «'+i+'»',m:'almuerzo',gr:100,k:130,p:3,c:28,g:0,t}]; n.water[k]=500; n.waterLog[k]=[{t,ml:500}]; n.fast.history.push({start:t-16*36e5,end:t,goalH:16,ok:true}); } save(true); })()`);
  a.ev(`S.settings.cloud=S.settings.cloud||{sub:'1',email:'a@b.c',name:'Eddy',at:0,fileId:null}; save(true)`); a.avanzar(300); await tick(5); return a;
}
const copia = async a => { a.w.__r = null; a.ev(`cloudBackup({}).then(async r=>{ window.__r={r, h:await HIST_P}; })`); for (let i = 0; i < 400 && !a.w.__r; i++) await tick(20); return a.w.__r || {}; };
const lsDe = x => { const o = {}; for (let i = 0; i < x.w.localStorage.length; i++) { const k = x.w.localStorage.key(i); o[k] = x.w.localStorage.getItem(k); } return o; };
const HIST = y => `pandaria-fit-historial-${y}.json`;
const foto = a => a.ev(`JSON.stringify({s:S.sessions,d:S.nutri.diario,w:S.nutri.water,l:S.nutri.waterLog,f:S.nutri.fast.history})`);

// 1 · Premium: suben 2022, 2023 y 2024 (terminaron hace más de 12 meses), no 2025 ni 2026
const D = drive(); let ls1;
{ const a = await abrir(D), antes = foto(a), r = await copia(a);
  ok('la copia de siempre sale bien', r.r === true, JSON.stringify(r));
  ok('suben aparte solo los años terminados hace más de 12 meses', JSON.stringify(D.nombres()) === JSON.stringify(['pandaria-fit-copia.json', HIST(2022), HIST(2023), HIST(2024)]) && r.h && r.h.subidos === 3, D.nombres().join(','));
  ok('van a la carpeta oculta de la app', [...D.F.values()].every(f => f.parents && f.parents[0] === 'appDataFolder'));
  ok('en el teléfono no cambia ni se borra nada', foto(a) === antes);
  const n0 = D.log.length, r2 = await copia(a), extra = D.log.slice(n0);
  ok('otra copia sin cambios: ni una petición del historial', r2.h && r2.h.subidos === 0 && !extra.some(x => /historial|contains/.test(x)) && D.F.size === 4, extra.join(' | '));
  a.ev(`S.sessions.find(s=>s.id==='s20232').note='nueva'; save(true)`); const m0 = D.F.get([...D.F.values()].find(f => f.name === HIST(2022)).id).modifiedTime, r3 = await copia(a);
  ok('si cambia un año, solo se sube ese (sin duplicar archivos)', r3.h.subidos === 1 && D.F.size === 4 && [...D.F.values()].find(f => f.name === HIST(2022)).modifiedTime === m0);
  a.ev(`A.openPremium&&0; S.sessions=S.sessions.filter(s=>!/^s2022/.test(s.id)); Object.keys(S.nutri.diario).filter(k=>/^2022/.test(k)).forEach(k=>{ delete S.nutri.diario[k]; delete S.nutri.water[k]; delete S.nutri.waterLog[k]; }); S.nutri.fast.history=S.nutri.fast.history.filter(x=>new Date(x.start).getFullYear()!==2022); save(true)`);
  await copia(a); ok('si un año se queda vacío en el teléfono, su archivo de Drive no se toca', D.nombres().includes(HIST(2022)));
  const html = a.ev(`cloudCardHtml()`); ok('la pantalla enseña los años guardados y «Recuperar un año»', /Historial en la nube/.test(html) && /2022, 2023, 2024/.test(html) && /data-a="histRecuperar"/.test(html), html.slice(-500));
  // recuperar 2022: vuelve todo
  a.ev('A.histRecuperar()'); await tick(60); const hoja = a.ev(`document.getElementById('modals').textContent`);
  ok('la lista enseña cada año con lo que trae', /2022/.test(hoja) && /2024/.test(hoja) && /6 entrenos y 6 días de diario/.test(hoja) && /Solo añade lo que falte/.test(hoja), hoja.slice(0, 200));
  a.ev(`[...document.querySelectorAll('#modals [data-a="cbm"]')].find(b=>/2022/.test(b.textContent)).click()`); a.avanzar(200); await tick(80);
  ok('recuperar 2022 devuelve los entrenos, el diario, el agua y los ayunos, exactos', a.ev(`S.sessions.filter(s=>/^s2022/.test(s.id)).length`) === 6 && a.ev(`Object.keys(S.nutri.diario).filter(k=>/^2022/.test(k)).length`) === 6 && a.ev(`Object.keys(S.nutri.waterLog).filter(k=>/^2022/.test(k)).length`) === 6 && a.ev(`S.nutri.fast.history.filter(x=>new Date(x.start).getFullYear()===2022).length`) === 6 && a.ev(`nd().diario[Object.keys(nd().diario).filter(k=>/^2022/.test(k)).sort()[3]][0].n`) === 'Arroz ñ «3»');
  ok('… en orden y sin duplicar', a.ev(`S.sessions.every((s,i,L)=>!i||L[i-1].start<=s.start)&&new Set(S.sessions.map(s=>s.id)).size===S.sessions.length&&S.sessions.length===30`), a.ev('S.sessions.length'));
  const f1 = foto(a); a.ev(`nhTraer('2022',{id:'${[...D.F.values()].find(f => f.name === HIST(2022)).id}',s:'${[...D.F.values()].find(f => f.name === HIST(2022)).appProperties.s}'})`); await tick(80);
  ok('recuperarlo otra vez no cambia nada', foto(a) === f1);
  ok('sin errores', !a.errores.length, a.errores.join(' | ')); ls1 = lsDe(a); await a.cerrar(); }

// 2 · gratis: la copia de siempre sí, el historial aparte no; quien dejó Premium sigue pudiendo recuperar
{ const G = drive(), a = await abrir(G, { prem: false }), r = await copia(a); ok('en gratis no se sube el historial (la copia de siempre sí)', r.r === true && G.nombres().join() === 'pandaria-fit-copia.json' && !/Historial en la nube/.test(a.ev('cloudCardHtml()')), G.nombres().join()); await a.cerrar(); }
{ const a = await abrir(D, { prem: false, storage: ls1, datos: false }); ok('quien dejó Premium sigue viendo sus años y puede recuperarlos', /data-a="histRecuperar"/.test(a.ev('cloudCardHtml()'))); await a.cerrar(); }

// 3 · otro teléfono con menos datos no pisa el año de Drive
{ const b = await abrir(D); b.ev(`S.sessions=S.sessions.filter(s=>s.id!=='s20241'); S.sessions.push({id:'solo-aqui',start:new Date(2024,7,1).getTime(),end:new Date(2024,7,1,1).getTime(),items:[],prs:[]}); S.settings.cloud.at=Date.now()+9e9; save(true)`);
  const f24 = [...D.F.values()].find(f => f.name === HIST(2024)), s0 = f24.appProperties.s; await copia(b);
  ok('lo que subió otro teléfono y aquí falta no se pisa', f24.appProperties.s === s0 && b.ev(`!!(S.settings.cloud.hist['2024']||{}).dif`), f24.appProperties.s + ' ' + s0);
  b.ev(`nhTraer('2024',{id:'${f24.id}',s:'${s0}'})`); await tick(80);
  ok('… al recuperarlo se une: vuelve lo que faltaba y lo de aquí sigue', b.ev(`S.sessions.some(s=>s.id==='s20241')&&S.sessions.some(s=>s.id==='solo-aqui')`));
  await copia(b); ok('… y entonces sí se sube, con las dos partes', f24.appProperties.s !== s0 && +f24.appProperties.entrenos === 7, f24.appProperties.entrenos); await b.cerrar(); }

// 4 · fallos: no se da por bueno nada que no se haya comprobado, y el teléfono no cambia
{ const E = drive(); E.falla = (m, u) => u.pathname.startsWith('/upload/') && E.F.size >= 1; const a = await abrir(E), antes = foto(a), r = await copia(a);
  ok('si falla la subida del historial, la copia de siempre ya está y el teléfono no cambia', r.r === true && r.h === null && E.F.size === 1 && foto(a) === antes && !a.ev('S.settings.cloud.hist'));
  E.falla = null; const r2 = await copia(a); ok('… y con la próxima copia se sube', r2.h && r2.h.subidos === 3 && E.F.size === 4); await a.cerrar(); }
{ const E = drive(); let una = true; E.danar = meta => { if (/historial/.test(meta.name || '') && una) { una = false; return true; } return false; }; const a = await abrir(E), r = await copia(a);
  ok('si lo subido llega dañado, no se da por bueno', r.r === true && r.h === null && !a.ev('S.settings.cloud.hist')); const r2 = await copia(a);
  ok('… y la próxima vez se arregla', r2.h && r2.h.subidos >= 1 && a.ev(`['2022','2023','2024'].every(y=>S.settings.cloud.hist[y]&&!S.settings.cloud.hist[y].dif)`), JSON.stringify(r2)); await a.cerrar(); }
{ const f = [...D.F.values()].find(x => x.name === HIST(2023)); const b0 = f.bytes; f.bytes = Buffer.from('basura'); const a = await abrir(D), antes = foto(a); a.ev(`nhTraer('2023',{id:'${f.id}',s:'${f.appProperties.s}'})`); await tick(60);
  ok('recuperar un año dañado avisa y no cambia nada', foto(a) === antes && /dañada/.test(a.ev(`(document.querySelector('.toast')||{}).textContent||''`)), a.ev(`(document.querySelector('.toast')||{}).textContent||''`)); f.bytes = b0; await a.cerrar(); }

// 5 · «Borrar mi copia» borra también los años
{ const a = await abrir(D, { storage: ls1, datos: false }); a.ev('A.cloudDelete()'); a.avanzar(200); a.ev(`document.querySelector('#modals .scrim:last-child [data-a="cbm"]').click()`); a.avanzar(200); await tick(120);
  ok('«Borrar mi copia» deja Drive vacío (copia y años) y no toca el teléfono', D.F.size === 0 && a.ev('S.sessions.length') === 30 && !a.ev('S.settings.cloud'), D.nombres().join()); await a.cerrar(); }

// 6 · sin años archivados (lo normal hoy) no hay peticiones de más ni sale nada; idiomas
{ const N = drive(), a = await abrir(N); a.ev(`S.sessions=S.sessions.filter(s=>/^s2026/.test(s.id)); S.nutri.diario={}; S.nutri.water={}; S.nutri.waterLog={}; S.nutri.fast.history=[]; save(true)`); await copia(a);
  ok('sin años terminados hace más de 12 meses no sube nada ni enseña nada', N.F.size === 1 && !/Historial en la nube/.test(a.ev('cloudCardHtml()'))); const n0 = N.log.length; await copia(a); ok('… y no vuelve a preguntar a Drive por el historial', !N.log.slice(n0).some(x => /contains/.test(x))); await a.cerrar(); }
for (const [l, re] of [['en', /Cloud history[\s\S]*Years saved separately and checked: 2022, 2023, 2024[\s\S]*Recover a year/], ['pt', /Histórico na nuvem[\s\S]*Anos salvos à parte e conferidos: 2022, 2023, 2024[\s\S]*Recuperar um ano/]]) { const X = drive(), a = await abrir(X, { lang: l }); await copia(a); ok(`${l}: traducido`, re.test(a.ev('cloudCardHtml()')), a.ev('cloudCardHtml()').slice(-400)); await a.cerrar(); }
console.log(res.join('\n')); console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto · historial en la nube'); process.exit(mal ? 1 : 0);
