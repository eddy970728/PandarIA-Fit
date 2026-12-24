// 2.0 (pedido de Eddy, 23 dic 2026: «esto pruébalo tú y verifica que no tenga errores»): «Borrar todos los datos» y borrar un vaso
// de agua, en Chrome de verdad y tocando los botones como en el teléfono. Un fundador con datos en todas las secciones:
//  1. borra un vaso: si le quedan 70 registros o más no sale la ventana de fundador, y deshacer lo devuelve;
//  2. Más › Ajustes › tu nombre › Mi cuenta › Borrar todos los datos → ventana de fundador → «Más información» → «Dejar mis datos como están»:
//     no cambia nada, tampoco al volver a abrir la app;
//  3. «Acepto» y después «Cancelar» en la pregunta: tampoco cambia nada y sigue siendo fundador;
//  4. «Acepto» y «Borrar todo»: no queda nada en localStorage ni en IndexedDB (datos, archivos, fotos, cuaderno), sale la bienvenida,
//     se conservan idioma y aspecto, y al abrir la app dos veces más no vuelve nada.
// Uso: node tests/visual/borrar-todo.mjs [carpeta de capturas]   (necesita Playwright y Chrome)
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)(process.env.PW || '/opt/npm-tools/node_modules/playwright');
import http from 'http'; import fs from 'fs'; import os from 'os'; import path from 'path';
const WWW = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../www'), OUT = process.argv[2] || '/tmp/borrar-todo'; fs.mkdirSync(OUT, { recursive: true });
const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.css': 'text/css' };
const srv = http.createServer((q, r) => { const f = path.join(WWW, decodeURIComponent(q.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TIPO[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); }); });
await new Promise(r => srv.listen(0, '127.0.0.1', r)); const URL0 = `http://127.0.0.1:${srv.address().port}/`;
let n = 0, mal = 0; const ok = (t, c, d = '') => { n++; if (!c) mal++; console.log((c ? 'OK  ' : 'MAL ') + t + (c ? '' : ' · ' + String(d).slice(0, 400))); };
const espera = ms => new Promise(r => setTimeout(r, ms));
const TX = { es: { mas: 'Más', aj: 'Ajustes', cta: 'Mi cuenta', bor: 'Borrar todos los datos', info: 'Más información', dejar: 'Dejar mis datos como están', ac: 'Acepto', can: 'Cancelar', todo: 'Borrar todo' },
  en: { mas: 'More', aj: 'Settings', cta: 'My account', bor: 'Delete all data', info: 'More information', dejar: 'Leave my data as it is', ac: 'I accept', can: 'Cancel', todo: 'Delete everything' },
  pt: { mas: 'Mais', aj: 'Ajustes', cta: 'Minha conta', bor: 'Apagar todos os dados', info: 'Mais informações', dejar: 'Deixar meus dados como estão', ac: 'Aceito', can: 'Cancelar', todo: 'Apagar tudo' } };
const IDB = `(async()=>{ const o={}; for (const d of await indexedDB.databases()){ await new Promise(r=>{ const q=indexedDB.open(d.name); q.onsuccess=()=>{ const db=q.result, st=[...db.objectStoreNames]; if (!st.length){ db.close(); return r(); } const t=db.transaction(st,'readonly'); st.forEach(s=>{ const g=t.objectStore(s).getAllKeys(); g.onsuccess=()=>{ o[d.name+'/'+s]=g.result.map(String); }; }); t.oncomplete=()=>{ db.close(); r(); }; t.onerror=()=>{ db.close(); r(); }; }; q.onerror=()=>r(); }); } return o; })()`;
for (const L of ['es', 'en', 'pt']) {
  const X = TX[L], dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pf-borra-'));
  const ctx = await chromium.launchPersistentContext(dir, { executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'], viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const errores = []; let p;
  const abre = async () => { if (p) await p.close({ runBeforeUnload: true }); await espera(200); p = await ctx.newPage(); p.on('pageerror', e => errores.push(e.message.slice(0, 200))); await p.goto(URL0); await p.waitForFunction(() => typeof S === 'object' && document.getElementById('nav')); await espera(4200); };
  const foto = k => p.screenshot({ path: `${OUT}/${L}-${k}.png` });
  const boton = async (txt, raiz = 'body') => { const b = p.locator(`${raiz} button:visible`, { hasText: txt }).last(); await b.waitFor({ timeout: 6000 }); await b.scrollIntoViewIfNeeded(); await b.click(); await espera(500); };
  await abre();
  await p.evaluate(L => { const H = 36e5, D = 864e5, ahora = Date.now(), t = d => ahora - d * D;
    S.settings.onboarded = true; S.settings.lang = L; S.settings.cloudAsked = true; S.settings.checkin = false; S.settings.t1Visto = 1; S.settings.bigText = false; applyLang(); S.settings.notif = Object.assign(S.settings.notif || {}, { asked: true });
    S.profile = Object.assign(S.profile || {}, { name: 'Ana Test', age: 30, height: 178, weight: 80, sex: 'h', fitness: 'activo', injuries: [] }); const n = nut(); nd(); n.waterLog = n.waterLog || {}; n.water = n.water || {}; S.nutri.diario = S.nutri.diario || {};
    S.routines = [newRoutine({ name: 'Fuerza A', items: ['press_banca', 'sentadilla'].map(id => buildItem(id, 'musculo')) })];
    for (let d = 1; d <= 14; d++) { S.sessions.push({ id: 's' + d, routineId: S.routines[0].id, routineName: 'Fuerza A', start: t(d) - H, end: t(d), items: [{ exId: 'sentadilla', sets: [{ t: 'n', kg: 60 + d, reps: 8, done: true }] }], prs: [] });
      const k = dayKey(t(d)); n.waterLog[k] = [1, 2, 3, 4].map(i => ({ t: t(d) - i * 6e5, ml: 300 })); n.water[k] = 1200; S.nutri.diario[k] = [{ id: 'c' + d, fid: 'x', n: 'Arroz', m: 'almuerzo', gr: 150, k: 195, p: 4, c: 42, g: 0, t: t(d) }]; S.measures.push({ id: 'm' + d, date: t(d), weight: 80 - d / 10 }); }
    n.fast = n.fast || {}; n.fast.history = [{ start: t(2) - 16 * H, end: t(2), goalH: 16, ok: true }];
    const c = document.createElement('canvas'); c.width = c.height = 40; c.getContext('2d').fillRect(0, 0, 40, 40); S.measures[0].foto = c.toDataURL('image/jpeg');
    const M = mascS(); M.pio = { n: 0, base: 0, ok: ahora - D }; save(true); render(); }, L);
  await espera(1500); await abre();
  const huella = () => p.evaluate(() => JSON.stringify({ s: S.sessions.length, r: S.routines.length, m: S.measures.length, f: S.measures.filter(x => x.foto).length, d: Object.keys(S.nutri.diario).length, a: Object.values(S.nutri.waterLog).reduce((a, x) => a + x.length, 0), ay: S.nutri.fast.history.length, fund: !!mascS().pio.ok, tot: pioTotal() }));
  const h0 = await huella(); ok(`${L}: los datos de prueba se guardan y vuelven al abrir (${h0})`, JSON.parse(h0).s === 14 && JSON.parse(h0).f === 1 && JSON.parse(h0).fund && JSON.parse(h0).tot > 75, h0);
  // 1 · un vaso de agua
  await p.evaluate(() => A.tab('agua')); await espera(500); await p.evaluate(() => A.water(250)); await espera(400); const h1 = await huella();
  await p.evaluate(() => A.water(-1)); await espera(500); ok(`${L}: borrar un vaso no saca la ventana de fundador y quita solo ese`, await huella() === h0 && !(await p.locator('#fundM').count()), await huella()); await foto('1-vaso');
  ok(`${L}: el vaso apuntado sí estaba`, JSON.parse(h1).a === JSON.parse(h0).a + 1, h1);
  // 2 · hasta la ventana, tocando como en el teléfono
  const hastaBorrar = async () => { await p.evaluate(() => { closeAllLayers(); while (MODALS.length) MODALS.pop(); renderModals(); }); await espera(300); await p.locator('#nav button', { hasText: X.mas }).click(); await espera(500); await boton(X.aj, '#masPop'); await boton('Ana Test'); await boton(X.cta); await boton(X.bor); };
  await hastaBorrar(); ok(`${L}: sale antes la ventana de fundador`, await p.locator('#fundM:visible').count() === 1); await foto('2-fundador');
  await boton(X.info, '#fundM'); ok(`${L}: «${X.info}» se despliega ahí mismo`, await p.locator('#fundMas').isVisible()); await foto('3-mas-informacion');
  ok(`${L}: la ventana cabe y sus botones se ven`, await p.evaluate(() => [...document.querySelectorAll('#fundM button')].every(b => { const r = b.getBoundingClientRect(); return r.width > 40 && r.top >= 0 && r.bottom <= innerHeight; })));
  await boton(X.dejar, '#fundM'); ok(`${L}: «${X.dejar}» cierra y no cambia nada`, !(await p.locator('#fundM').count()) && await huella() === h0, await huella());
  await abre(); ok(`${L}: … tampoco al volver a abrir`, await huella() === h0, await huella());
  // 3 · acepta y luego cancela
  await hastaBorrar(); const t0 = Date.now(); await boton(X.ac, '#fundM'); await p.locator('#modals button:visible', { hasText: X.todo }).waitFor({ timeout: 5000 }).catch(() => {}); const ms = Date.now() - t0; ok(`${L}: «${X.ac}» lleva a la pregunta final (${ms} ms), sin borrar`, await p.locator('#modals button:visible', { hasText: X.todo }).count() >= 1 && await huella() === h0, await p.locator('#modals').textContent()); await foto('4-pregunta');
  await boton(X.can, '#modals'); ok(`${L}: «${X.can}» no borra y sigue siendo fundador`, await huella() === h0, await huella());
  // 4 · borra de verdad
  const antes = await p.evaluate(IDB); ok(`${L}: antes había archivos, fotos y cuaderno`, Object.values(antes).flat().length > 5, JSON.stringify(antes));
  await hastaBorrar(); await boton(X.ac, '#fundM'); await boton(X.todo, '#modals'); await espera(1200); await foto('5-bienvenida');
  const vacio = `JSON.stringify({s:S.sessions.length,r:S.routines.length,m:S.measures.length,d:Object.values((S.nutri&&S.nutri.diario)||{}).flat().length,a:Object.values((S.nutri&&S.nutri.waterLog)||{}).flat().length,ay:(((S.nutri||{}).fast||{}).history||[]).length,fund:!!mascS().pio.ok,cuad:Object.keys((S.cuaderno||{}).items||{}).length,nombre:(S.profile||{}).name||'',onb:!!S.settings.onboarded})`;
  const V = '{"s":0,"r":0,"m":0,"d":0,"a":0,"ay":0,"fund":false,"cuad":0,"nombre":"","onb":false}';
  ok(`${L}: no queda nada y sale la bienvenida`, await p.evaluate(vacio) === V && await p.evaluate(`LAYERS.some(l=>l.t==='onboard')`), await p.evaluate(vacio));
  ok(`${L}: se conserva el idioma`, await p.evaluate('S.settings.lang') === L);
  for (const v of [1, 2]) { await abre(); await espera(1500); ok(`${L}: al abrir otra vez (${v}) no vuelve nada`, await p.evaluate(vacio) === V, await p.evaluate(vacio)); }
  await foto('6-al-abrir');
  const rastro = await p.evaluate(`(async()=>{ const o=[]; for (let i=0;i<localStorage.length;i++){ const k=localStorage.key(i), v=localStorage.getItem(k); if (/Fuerza A|Ana Test|Arroz/.test(v)) o.push('ls:'+k); }
    for (const d of await indexedDB.databases()) await new Promise(r=>{ const q=indexedDB.open(d.name); q.onsuccess=()=>{ const db=q.result, st=[...db.objectStoreNames]; if (!st.length) return r(); const t=db.transaction(st); st.forEach(s=>{ const g=t.objectStore(s).openCursor(); g.onsuccess=()=>{ const c=g.result; if (!c) return; const v=typeof c.value==='string'?c.value:JSON.stringify(c.value); if (/Fuerza A|Ana Test|Arroz|data:image/.test(v||'')) o.push(d.name+'/'+s+'/'+c.key); c.continue(); }; }); t.oncomplete=()=>{ db.close(); r(); }; }; q.onerror=()=>r(); }); return o; })()`);
  ok(`${L}: ni rastro de los datos en la memoria del teléfono`, !rastro.length, rastro.join());
  ok(`${L}: sin errores`, !errores.length, errores.join(' | '));
  await ctx.close(); fs.rmSync(dir, { recursive: true, force: true });
}
srv.close(); console.log(`PRUEBAS ${n} MAL ${mal}`); console.log(mal ? '✗ fallos' : '✓ Todo correcto · borrar todo en Chrome'); process.exit(mal ? 1 : 0);
