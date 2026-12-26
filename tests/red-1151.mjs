// 1.15.1 · red de seguridad para pasar a la 2.0 (plan aprobado por Eddy el 22 dic):
//   · copia «antes de la 2.0» completa y con fotos, una vez al día, que nunca se pisa con datos vacíos
//   · revisión de los datos al abrir: si algo estaba dañado se arregla, se anota y el texto de antes queda aparte
//   · hora real de registro (tReg) en lo nuevo, tReg:0 en lo de antes, y momento más reciente visto (tVisto)
//   · aviso de una sola vez para activar la copia en Drive
//   · los datos de la 1.15 pasan idénticos (solo se añaden tReg, tVisto y regDesde)
// Uso: node tests/red-1151.mjs   (lanza Android e iPhone)
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.RED_HIJO) {
  let mal = 0;
  for (const plat of ['android', 'ios']) {
    const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: { ...process.env, RED_HIJO: '1', PLAT: plat, NATIVO: '1' }, encoding: 'utf8', timeout: 600000 });
    process.stdout.write(r.stdout || ''); process.stderr.write((r.stderr || '').slice(-3000));
    if (r.status !== 0) mal++;
  }
  console.log(mal ? `\n✗ ${mal} plataforma(s) con fallos` : '\n✓ Todo correcto · red de seguridad de la 1.15.1');
  process.exit(mal ? 1 : 0);
}

const { abrirApp, IOS } = await import('./sim/app.mjs');
const PLAT = IOS ? 'iPhone' : 'Android';
let fallos = 0;
const ok = (n, c, d = '') => { console.log(`${c ? '✓' : '✗'} [${PLAT}] ${n}${c ? '' : ' · ' + d}`); if (!c) fallos++; };
const KEY = 'pandaria-fit-v1', DAY = 864e5, T0 = Date.UTC(2026, 11, 26, 15);
const espera = () => new Promise(r => setTimeout(r, 40));

// Sistema de archivos simulado (Capacitor Filesystem, directorio DATA)
function conFS(FSD) {
  return w => {
    const FS = {
      readFile: async ({ path }) => { if (!(path in FSD)) throw new Error('no existe'); return { data: FSD[path] }; },
      writeFile: async ({ path, data }) => { FSD[path] = data; return {}; },
      stat: async ({ path }) => { if (!(path in FSD)) throw new Error('no existe'); return { size: FSD[path].length }; },
      deleteFile: async ({ path }) => { delete FSD[path]; return {}; },
      readdir: async () => ({ files: Object.keys(FSD).map(name => ({ name })) })
    };
    const viejo = w.Capacitor.Plugins, reg = w.Capacitor.registerPlugin;
    w.Capacitor.Plugins = new Proxy({}, { get: (t, k) => k === 'Filesystem' ? FS : viejo[k] });
    w.Capacitor.registerPlugin = k => k === 'Filesystem' ? FS : reg(k);
  };
}

// Datos de una persona con la 1.15: 2 rutinas, 6 entrenos, diario, agua, ayunos, medidas con una foto
function datos115() {
  const d0 = T0 - 20 * DAY, dk = t => new Date(t).toISOString().slice(0, 10);
  const routines = [{ id: 'r1', name: 'Pierna', items: [{ exId: 'sentadilla', uid: 'u1', sets: [{ t: 'n', kg: 60, reps: 8 }] }] },
    { id: 'r2', name: 'Torso', items: [{ exId: 'press_banca', uid: 'u2', sets: [{ t: 'n', kg: 40, reps: 10 }] }] }];
  const sessions = [...Array(6).keys()].map(i => ({ id: 's' + i, routineId: i % 2 ? 'r2' : 'r1', routineName: i % 2 ? 'Torso' : 'Pierna', start: d0 + i * 2 * DAY, end: d0 + i * 2 * DAY + 3600e3, intensity: 7, checkin: null,
    items: [{ exId: i % 2 ? 'press_banca' : 'sentadilla', uid: 'u' + i, sets: [{ t: 'n', kg: 50, reps: 8, done: true }] }], vol: 400, prs: [] }));
  const diario = {}, water = {}, waterLog = {};
  for (let i = 0; i < 5; i++) { const k = dk(d0 + i * DAY); diario[k] = [{ id: 'e' + i, n: 'Arroz', k: 200, p: 4, c: 44, g: 0.5, gr: 150 }]; water[k] = 1500; waterLog[k] = [{ t: d0 + i * DAY + 9 * 3600e3, ml: 1500 }]; }
  const foto = 'data:image/jpeg;base64,' + 'A'.repeat(400);
  return { routines, sessions, measures: [{ id: 'm1', date: d0, peso: 80 }, { id: 'm2', date: d0 + 10 * DAY, peso: 79, foto }], goals: [], customEx: [],
    nutri: { goal: 'mantener', water, waterLog, diario, fast: { plan: '16:8', active: null, history: [{ start: d0, end: d0 + 16 * 3600e3 }], screened: true, blocked: false, days52: [1, 4] } },
    settings: { onboarded: true, lang: 'es', unit: 'kg', cloudAsked: true, notif: { asked: true } }, profile: { name: 'N', age: 31, height: 175, weight: 80, sex: 'h', fitness: 'activo', injuries: [] }, dismissed: {}, dataVer: 3 };
}

// ---------- 1. Primera apertura de la 1.15.1 con datos de la 1.15 ----------
{
  const FSD = {}, D = datos115(), raw = JSON.stringify(D);
  const a = await abrirApp({ t0: T0, storage: { [KEY]: raw }, antes: conFS(FSD) });
  a.avanzar(8000); await espera(); a.avanzar(500); await espera();
  const S = JSON.parse(a.ev('JSON.stringify(S)'));
  const limpio = x => x;
  ok('los entrenos, rutinas, diario, agua, ayunos y medidas pasan idénticos', JSON.stringify(limpio(S.sessions)) === JSON.stringify(D.sessions) && JSON.stringify(S.routines) === JSON.stringify(D.routines)
    && JSON.stringify(limpio(S.nutri.diario)) === JSON.stringify(D.nutri.diario) && JSON.stringify(limpio(S.nutri.waterLog)) === JSON.stringify(D.nutri.waterLog)
    && JSON.stringify(S.nutri.water) === JSON.stringify(D.nutri.water) && JSON.stringify(limpio(S.nutri.fast.history)) === JSON.stringify(D.nutri.fast.history)
    && S.measures.length === 2 && S.measures[1].foto === D.measures[1].foto);
  ok('lo de antes no se toca (sin tReg: «no consta»)', JSON.stringify(S).indexOf('tReg') < 0 && JSON.stringify(S.sessions) === JSON.stringify(D.sessions) && JSON.stringify(S.nutri.diario) === JSON.stringify(D.nutri.diario), JSON.stringify(S.sessions[0]).slice(0, 200));
  ok('regDesde y tVisto guardados', S.settings.regDesde > 0 && S.settings.tVisto >= S.settings.regDesde);
  ok('no hay revisión con datos sanos', !a.ev(`localStorage.getItem('${KEY}-revision')`) && !Object.keys(FSD).some(f => /^pandaria-revision-/.test(f)));
  const C = FSD['pandaria-antes-2.0.json'];
  let c = null; try { c = JSON.parse(C); } catch (e) {}
  ok('la copia «antes de la 2.0» existe y se lee entera, con la foto', c && c.sessions.length === 6 && c.routines.length === 2 && Object.keys(c.nutri.diario).length === 5 && c.measures[1].foto === D.measures[1].foto, C ? C.slice(0, 120) : 'sin archivo');
  const m = JSON.parse(a.ev(`localStorage.getItem('${KEY}-antes20')`) || 'null');
  // 1.15.2: la marca lleva la versión que la escribió (1.15.1, 1.15.2, 1.15.3, 1.15.4 o 1.15.5); la 2.0 no la usa para nada
  ok('marca para la 2.0 con fecha, versión de datos y fotos', m && m.f > 0 && m.v === 3 && m.entrenos === 6 && m.fotos === 1 && m.fotosOk === 1 && /^1\.15\.[1-5]$/.test(m.app), JSON.stringify(m));
  a.ev(`A.tab('ajustes'); A.ajGrupo('cuenta')`); a.avanzar(500);
  ok('Ajustes › Mi cuenta enseña la copia', /Copia para la próxima gran actualización/.test(a.texto()));

  // un entreno nuevo lleva su hora real de registro
  a.ev(`(()=>{ const s=JSON.parse(JSON.stringify(S.sessions[0])); delete s.tReg; s.id='nuevo'; s.start=Date.now()-3*DAY; s.end=s.start+3600e3; S.sessions.push(s); save(true); })()`);
  const n1 = JSON.parse(a.ev(`JSON.stringify(S.sessions.find(s=>s.id==='nuevo'))`));
  ok('lo nuevo guarda la hora real en que se registró (aunque sea de otro día)', Math.abs(n1.tReg - a.ev('Date.now()')) < 2000, String(n1.tReg));
  // si la hora del teléfono vuelve atrás, lo nuevo se marca con el momento más reciente visto
  a.ev(`S.settings.tVisto=Date.now()+5*DAY; S.nutri.diario[dayKey()]=[{id:'x1',n:'Pan',k:80,gr:30}]; save(true);`);
  const x1 = JSON.parse(a.ev(`JSON.stringify(S.nutri.diario[dayKey()][0])`)), tv = +a.ev('S.settings.tVisto');
  ok('con la hora atrasada se usa el momento más reciente visto', x1.tReg === tv, `${x1.tReg} ≠ ${tv}`);

  // importar una copia vieja: lo importado no se marca como nuevo
  a.ev(`confirmBox=o=>o.ok(); importText(${JSON.stringify(JSON.stringify(datos115()))}); save(true);`);
  ok('al importar una copia, lo importado no se marca como nuevo', a.ev(`S.sessions.every(s=>!('tReg' in s)) && Object.values(S.nutri.diario).flat().every(e=>!('tReg' in e))`));
  a.ev(`S.sessions.push({id:'tras',routineId:'r1',routineName:'Pierna',start:Date.now()-DAY,end:Date.now()-DAY+60e3,items:[]}); save(true);`);
  ok('lo añadido después de importar sí se marca', a.ev(`S.sessions.find(s=>s.id==='tras').tReg>0`));
  // la copia no se vuelve a escribir el mismo día; al día siguiente sí, pero nunca con datos vacíos
  const antes = FSD['pandaria-antes-2.0.json'];
  a.ev(`S.sessions.push({id:'otro',routineId:'r1',routineName:'Pierna',start:Date.now(),end:Date.now()+1,items:[]}); save(true);`);
  await a.ev('PF_writeAntes20()'); await espera();
  ok('la copia se renueva como mucho una vez al día', FSD['pandaria-antes-2.0.json'] === antes);
  a.ev(`localStorage.setItem('${KEY}-antes20', JSON.stringify({f:Date.now()-2*DAY}))`);
  a.ev(`S.sessions=[]; S.measures=[]; S.nutri.diario={}; S.nutri.water={}; save(true);`);
  await a.ev('PF_writeAntes20()'); await espera();
  ok('nunca se pisa una copia con datos por otra vacía', FSD['pandaria-antes-2.0.json'] === antes);
  a.ev(`S.sessions=[{id:'z',routineId:'r1',routineName:'Pierna',start:Date.now(),end:Date.now()+1,items:[]}]; save(true);`);
  await a.ev('PF_writeAntes20()'); await espera();
  ok('al día siguiente, con datos, se renueva', FSD['pandaria-antes-2.0.json'] !== antes && JSON.parse(FSD['pandaria-antes-2.0.json']).sessions.length === 1);
  ok('sin errores', !a.errores.length, a.errores.slice(0, 3).join(' | '));
  await a.cerrar();
}

// ---------- 2. Datos dañados: se arreglan, se anota y lo de antes queda aparte ----------
{
  const FSD = {}, D = datos115();
  D.routines[0].items.push(null); D.sessions[1].items[0].sets.push(null); D.nutri.diario[Object.keys(D.nutri.diario)[0]].push(null);
  const raw = JSON.stringify(D);
  const a = await abrirApp({ t0: T0, storage: { [KEY]: raw }, antes: conFS(FSD) });
  a.avanzar(8000); await espera(); a.avanzar(500); await espera();
  const rv = JSON.parse(a.ev(`localStorage.getItem('${KEY}-revision')`) || 'null');
  const f = Object.keys(FSD).find(x => /^pandaria-revision-\d{4}-\d\d-\d\d\.json$/.test(x));
  ok('la revisión arregla los datos dañados y lo anota', rv && rv.f > 0 && a.ev('S.routines[0].items.every(Boolean) && S.sessions[1].items[0].sets.every(Boolean)'));
  ok('el texto de antes de arreglar queda guardado aparte', f && JSON.parse(FSD[f]).routines[0].items.includes(null), f || 'sin archivo');
  a.ev(`A.tab('ajustes'); A.ajGrupo('cuenta')`); a.avanzar(500);
  ok('Ajustes › Mi cuenta enseña la revisión', /Revisión de tus datos/.test(a.texto()), a.ev('antes20Html()').slice(0,80)+' · '+a.ev('LAYERS.map(l=>l.t).join()')+' · '+a.texto().slice(0,120));
  ok('«Borrar todos los datos» borra también la copia y la revisión', await (async () => { await a.ev('PF_borrarCopias()'); await espera(); return !FSD['pandaria-antes-2.0.json'] && !Object.keys(FSD).some(x => /^pandaria-revision-/.test(x)) && !a.ev(`localStorage.getItem('${KEY}-antes20')`); })());
  ok('sin errores', !a.errores.length, a.errores.slice(0, 3).join(' | '));
  await a.cerrar();
}

// ---------- 3. Aviso de Drive antes de la gran actualización ----------
{
  const FSD = {}, D = datos115();
  const a = await abrirApp({ t0: T0, storage: { [KEY]: JSON.stringify(D) }, antes: w => { conFS(FSD)(w); w.PFCloud = { ok: true }; } });
  a.avanzar(3000);
  a.ev(`window.PFCloud=window.PFCloud||{}; PFCloud.ok=true; A.tab('rutinas'); render();`); a.avanzar(500);
  const hay = () => /Antes de la gran actualización/.test(a.ev(`avisosLista().join(' ')`));
  ok('sale el aviso para activar la copia en Drive', hay());
  a.ev(`S.settings.cloud={sub:'1',email:'x@y.z'}`);
  ok('con la copia en Drive ya activa no sale', !hay());
  a.ev(`delete S.settings.cloud; A.dismiss('drive20')`); a.avanzar(300);
  ok('al cerrarlo no vuelve a salir', !hay());
  a.ev(`S.dismissed={}; PFCloud.ok=false`);
  ok('sin copia en Drive disponible no sale', !hay());
  for (const l of ['en', 'pt']) { a.ev(`S.dismissed={}; PFCloud.ok=true; S.settings.lang='${l}'; applyLang();`); ok(`aviso traducido (${l})`, /Before the big update|Antes da grande atualização/.test(a.ev(`avisosLista().join(' ')`))); }
  ok('sin errores', !a.errores.length, a.errores.slice(0, 3).join(' | '));
  await a.cerrar();
}

console.log(fallos ? `✗ [${PLAT}] ${fallos} fallos` : `✓ [${PLAT}] red de seguridad correcta`);
process.exit(fallos ? 1 : 0);
