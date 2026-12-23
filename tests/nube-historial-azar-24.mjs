// 2.0 · Batería 5 (23 dic) · historial en la nube al azar: dos teléfonos con la misma cuenta de Google que entrenan, comen, borran,
// importan copias viejas, pierden Premium, recuperan años y hacen copias con la red fallando y archivos que llegan dañados.
// En cada paso se comprueba:
//  1. una copia (salga bien o mal) no cambia ni un dato del teléfono
//  2. recuperar un año solo añade: todo lo que había sigue igual, y si salió bien está todo lo que traía Drive
//  3. un año de Drive solo pierde lo que se borró a propósito en ese teléfono (nunca por importar, ni por lo que falta en el otro)
//  4. al final, con la red bien, los dos teléfonos y Drive acaban con lo mismo de siempre: cada año de Drive entero y legible
// Uso: node tests/nube-historial-azar-24.mjs   (SEMILLAS=1,2,3 PASOS=120)
import { gunzipSync } from 'node:zlib';
import { drive, abrir, copia, enteros, tick } from './drive-falso.mjs';
const SEMILLAS = (process.env.SEMILLAS || '1,2').split(',').map(Number), PASOS = +process.env.PASOS || 70; let mal = 0;
const leer = f => { try { return JSON.parse((f.bytes[0] === 0x1f ? gunzipSync(f.bytes) : f.bytes).toString('utf8')); } catch (e) { return null; } };
const claves = o => { const L = new Set(); if (!o || !o.entrenos) return L; o.entrenos.forEach(s => L.add('e:' + s.id)); Object.entries(o.diario).forEach(([k, v]) => v.forEach(x => L.add('d:' + k + ':' + x.id))); Object.keys(o.agua).forEach(k => L.add('a:' + k)); o.ayunos.forEach(x => L.add('y:' + x.start)); return L; };
const enDrive = D => { const R = {}; for (const f of D.F.values()) { const m = /historial-(\d{4})/.exec(f.name); if (m) R[m[1]] = claves(leer(f)); } return R; };
const foto = a => a.ev(`JSON.stringify({s:S.sessions,d:S.nutri.diario,w:S.nutri.water,l:S.nutri.waterLog,f:S.nutri.fast.history,m:S.measures,r:S.routines})`);
// todo lo del teléfono, pieza a pieza, para ver que recuperar solo añade
const piezas = a => { const d = JSON.parse(foto(a)), M = new Map(); d.s.forEach(s => M.set('e:' + s.id, JSON.stringify(s))); Object.entries(d.d || {}).forEach(([k, v]) => (v || []).forEach(x => M.set('d:' + k + ':' + x.id, JSON.stringify(x)))); Object.entries(d.w || {}).forEach(([k, v]) => M.set('a:' + k, String(v))); (d.f || []).forEach(x => M.set('y:' + x.start, JSON.stringify(x))); return M; };
for (const semilla of SEMILLAS) {
  let x = semilla * 7919 + 17; const r = () => (x = (x * 1103515245 + 12345) % 2147483648) / 2147483648, el = L => L[Math.floor(r() * L.length)];
  const D = drive(), fallos = [], hist = []; let nid = 0; const mira = (c, q) => { if (!c && fallos.length < 6) fallos.push(q); };
  const T = [await abrir(D), await abrir(D, { datos: false })]; T[1].ev(`S.settings.onboarded=true; nut(); nd(); nut().water=nut().water||{}; nut().waterLog=nut().waterLog||{}; nut().fast.history=nut().fast.history||[]; save(true)`);
  const borrado = [new Set(), new Set()], vieja = [null, null];
  const red = m => { D.falla = null; D.danar = null; if (m === 'sube') { const p = r() * .8; D.falla = (M, u) => u.pathname.startsWith('/upload/') && /(historial|.)/.test(u.href) && r() < p; } else if (m === 'baja') { const p = r() * .8; D.falla = (M, u) => u.searchParams.get('alt') === 'media' && r() < p; } else if (m === 'dana') { const p = r(); D.danar = meta => /historial/.test(meta.name || '') || !meta.name ? r() < p : false; } };
  const cuenta = {};
  for (let i = 0; i < PASOS; i++) {
    const t = r() < .5 ? 0 : 1, a = T[t], y = el([2022, 2023, 2024, 2024, 2025, 2026]), mes = Math.floor(r() * 11), dia = 1 + Math.floor(r() * 27), id = 'z' + (++nid); const op = el(['entreno', 'entreno', 'comida', 'comida', 'agua', 'ayuno', 'editar', 'borrarE', 'borrarC', 'copia', 'copia', 'copia', 'recuperar', 'recuperar', 'exportar', 'importar', 'premium']);
    cuenta[op] = (cuenta[op] || 0) + 1; hist.push(`${i}:${t}${op}`); const antes = enDrive(D);
    if (op === 'entreno') a.ev(`S.sessions.push({id:'${id}',routineId:'x',routineName:'R',start:new Date(${y},${mes},${dia},9).getTime(),end:new Date(${y},${mes},${dia},10).getTime(),items:[{exId:'sentadilla',sets:[{t:'n',kg:50,reps:8,done:true}]}],prs:[],vol:400}); S.sessions.sort((p,q)=>p.start-q.start); save(true)`);
    else if (op === 'comida') a.ev(`(()=>{ const N=nd(), k=dayKey(new Date(${y},${mes},${dia % 6 + 1},13).getTime()); (N.diario[k]=N.diario[k]||[]).push({id:'${id}',fid:'x',n:'Pan ñ',m:'cena',gr:60,k:150,p:5,c:30,g:1,t:new Date(${y},${mes},${dia % 6 + 1},13).getTime()}); save(true); })()`);
    else if (op === 'agua') a.ev(`(()=>{ const n=nut(), k=dayKey(new Date(${y},${mes},${dia},12).getTime()); n.water=n.water||{}; n.waterLog=n.waterLog||{}; if (!n.water[k]){ n.water[k]=250; n.waterLog[k]=[{t:new Date(${y},${mes},${dia},12).getTime(),ml:250}]; } save(true); })()`);
    else if (op === 'ayuno') a.ev(`(()=>{ const f=nut().fast, s=new Date(${y},${mes},${dia},20,${nid % 60}).getTime(); f.history=f.history||[]; f.history.push({start:s,end:s+16*36e5,goalH:16,ok:true}); f.history.sort((p,q)=>p.start-q.start); save(true); })()`);
    else if (op === 'editar') a.ev(`(()=>{ const L=S.sessions; if (L.length) L[Math.floor(${r()}*L.length)].note='n${i}'; save(true); })()`);
    else if (op === 'borrarE') { const q = a.ev(`(()=>{ const L=S.sessions; if (!L.length) return ''; return L.splice(Math.floor(${r()}*L.length),1)[0].id; })()`); a.ev('save(true)'); if (q) borrado[t].add('e:' + q); }
    else if (op === 'borrarC') { const q = a.ev(`(()=>{ const N=nd(), K=Object.keys(N.diario).filter(k=>N.diario[k].length); if (!K.length) return ''; const k=K[Math.floor(${r()}*K.length)], e=N.diario[k].pop(); if (!N.diario[k].length) delete N.diario[k]; save(true); return 'd:'+k+':'+e.id; })()`); if (q) borrado[t].add(q); }
    else if (op === 'exportar') vieja[t] = a.ev('datosParaExportar()');
    else if (op === 'importar') { if (vieja[t]) { a.w.__v = vieja[t]; a.ev(`(()=>{ const d=JSON.parse(window.__v); const nube=S.settings.cloud; S=Object.assign(DEF(),d); S.settings=Object.assign(DEF().settings,d.settings||{}); S.settings.cloud=nube; iaTrasRestaurar(); save(true); })()`); } }
    else if (op === 'premium') a.w.__prem = r() < .8;
    else if (op === 'copia') { red(el(['', '', 'sube', 'baja', 'dana'])); const f0 = foto(a);
      // (si el otro teléfono hizo la última copia, la app pregunta; aquí el usuario elige «usar la de este teléfono»)
      a.ev(`S.settings.cloud.conflict=null; S.settings.cloud.at=Date.now()+9e9; save(true)`); await copia(a); red(''); mira(foto(a) === f0, `${i}: la copia cambió datos del teléfono ${t}`);
      const des = enDrive(D); for (const an of Object.keys(antes)) for (const c of antes[an]) if (!(des[an] && des[an].has(c)) && !borrado[t].has(c)) {
        // un archivo dañado al subir se queda ilegible hasta la próxima copia: lo suyo tiene que seguir en este teléfono
        if (!des[an] || !des[an].size) mira(piezas(a).has(c), `${i}: ${an} dañado en Drive y ${c} ya no está en el teléfono ${t}`); else mira(false, `${i}: Drive perdió ${c} de ${an} con la copia del teléfono ${t}`); } }
    else if (op === 'recuperar') { const F = [...D.F.values()].filter(f => /historial/.test(f.name)); if (F.length) { const f = el(F), an = /(\d{4})\.json/.exec(f.name)[1], p0 = piezas(a), trae = claves(leer(f)), rompe = r() < .2; if (rompe) D.falla = () => true;
      a.w.__q = 0; a.ev(`nhTraer('${an}',{id:'${f.id}',s:'${f.appProperties.s}'}).then(()=>{ window.__q=1; })`); for (let k = 0; k < 300 && !a.w.__q; k++) await tick(10); D.falla = null;
      const p1 = piezas(a); for (const [k, v] of p0) if (p1.get(k) !== v) { mira(false, `${i}: recuperar ${an} cambió ${k} en el teléfono ${t}`); break; }
      if (!rompe && enteros({ F: new Map([[1, f]]) }, a)) for (const c of trae) if (!p1.has(c)) { mira(false, `${i}: recuperar ${an} no trajo ${c}`); break; } if (!rompe) for (const c of trae) borrado[t].delete(c); } }
    a.avanzar(60000); if (a.errores.length) { mira(false, `${i}: ${op} · ${a.errores[0].slice(0, 200)}`); a.errores.length = 0; }
  }
  // al final, con la red bien: el primero recupera lo que falte y hace la copia; el segundo, igual
  for (const t of [0, 1, 0]) { const a = T[t]; a.w.__prem = true; for (const f of [...D.F.values()].filter(f => /historial/.test(f.name))) { a.w.__q = 0; a.ev(`nhTraer('${/(\d{4})\.json/.exec(f.name)[1]}',{id:'${f.id}',s:'${f.appProperties.s}'}).then(()=>{ window.__q=1; })`); for (let k = 0; k < 300 && !a.w.__q; k++) await tick(10); }
    a.ev(`S.settings.cloud.conflict=null; S.settings.cloud.at=Date.now()+9e9; save(true)`); await copia(a); }
  mira(enteros(D, T[0]), 'al final: un año de Drive está dañado');
  const fin = enDrive(D), p = [piezas(T[0]), piezas(T[1])]; for (const an of Object.keys(fin)) for (const c of fin[an]) for (const t of [0, 1]) if (!p[t].has(c) && !(t === 1 && p[0].has(c))) mira(false, `al final: ${c} de ${an} está en Drive y no en el teléfono ${t}`);
  for (const an of ['2022', '2023', '2024']) for (const [k] of p[0]) if (k[0] === 'd' && k.slice(2, 6) === an) mira(fin[an] && fin[an].has(k), `al final: ${k} no llegó a Drive`);
  console.log(`${fallos.length ? 'MAL' : 'OK '} semilla ${semilla}: ${PASOS} pasos con dos teléfonos (${Object.entries(cuenta).map(([k, v]) => k + ' ' + v).join(', ')})${fallos.length ? '\n   ' + fallos.join('\n   ') + '\n   pasos: ' + hist.slice(0, 80).join(' ') : ''}`); if (fallos.length) mal++;
  for (const a of T) await a.cerrar();
}
console.log(mal ? `✗ ${mal} semillas con fallos` : '✓ Todo correcto · historial en la nube al azar'); process.exit(mal ? 1 : 0);
