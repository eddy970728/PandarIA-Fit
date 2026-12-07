// Correcciones de la auditoría 1.13 · batería 3 (idiomas, buscadores, accesibilidad y pulido): comprueba que cada arreglo está aplicado.
// Uso: node tests/auditoria/correcciones-b3.mjs
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const leer = p => fs.readFileSync(new URL('../../' + p, import.meta.url), 'utf8');
const html = leer('www/index.html');
const espera = ms => new Promise(r => setTimeout(r, ms));
const res = []; let fallos = 0;
const ok = (n, c, info) => { res.push(`${c ? 'OK ' : 'MAL'} ${n}${info ? ' · ' + info : ''}`); if (!c) fallos++; };
async function app(o = {}){
  const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 160)));
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.PF_REGION = o.region || 'UY';
    if (o.nav) { Object.defineProperty(w.navigator, 'language', {get: () => o.nav}); Object.defineProperty(w.navigator, 'languages', {get: () => [o.nav]}); }
    if (o.nativa) w.Capacitor = {isNativePlatform: () => true, getPlatform: () => 'android', Plugins: {}};
    w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
  const w = dom.window; await espera(300); w.__errs = errs;
  if (!o.crudo) w.eval(`window.isPremium=()=>${o.prem !== false}; window.confetti=()=>{}; S.settings.onboarded=true; S.profile=Object.assign(S.profile||{},{name:'A',age:30,height:178,weight:80,sex:'h',fitness:'activo',injuries:[]}); S.measures=[{id:'m',date:Date.now()-DAY,peso:80}]; save();`);
  if (o.lang) w.eval(`A.setLang('${o.lang}')`);
  return w;
}
const busca = (w, q) => JSON.parse(w.eval(`(()=>{ const p={mode:'browse',q:${JSON.stringify(q)},m:'',mine:false}; const d=document.createElement('div'); d.innerHTML=pkList(p); return JSON.stringify([...d.querySelectorAll('[data-a="pkTap"]')].map(x=>x.dataset.v)); })()`));

// #2 buscador de ejercicios en inglés y portugués
{ const w = await app({lang: 'en'}); const r = ['bench press', 'deadlift', 'plank', 'lunges', 'running'].map(q => [q, busca(w, q).length]);
  ok('#2 en inglés: bench press, deadlift, plank, lunges y running dan resultados', r.every(([, n]) => n > 0), JSON.stringify(r)); }
{ const w = await app({lang: 'pt'}); const r = ['agachamento', 'levantamento terra', 'prancha', 'flexão', 'puxada'].map(q => [q, busca(w, q).length]);
  ok('#2 en portugués: agachamento, levantamento terra, prancha, flexão y puxada dan resultados', r.every(([, n]) => n > 0), JSON.stringify(r)); }
// #19 buscar alimento
{ const w = await app({lang: 'en'}); const r = JSON.parse(w.eval(`JSON.stringify(['Butter','Ham','Tea','coke'].map(q=>[q,trS(alimSearch(q)[0].n)]))`));
  ok('#19 en inglés: Butter, Ham y Tea primero; coke → cola', r[0][1] === 'Butter' && r[1][1] === 'Ham' && /^Tea/.test(r[2][1]) && /cola/i.test(r[3][1]), JSON.stringify(r)); }
{ const w = await app({lang: 'pt'}); const r = JSON.parse(w.eval(`JSON.stringify(['Batata','Mel','maçã'].map(q=>[q,trS(alimSearch(q)[0].n)]))`));
  ok('#19 en portugués: Batata, Mel y maçã primero', /^Batata$/.test(r[0][1]) && /^Mel$/.test(r[1][1]) && /^Maçã/.test(r[2][1]), JSON.stringify(r)); }

// #11–#16, #27–#29, #53, #73 textos con tx
const conTx = [
  ['#11 sugerencias de la rutina', /You marked that it bothers you/, /You did this routine/],
  ['#12 objetivo ajustado y rutina adelantada', /Adjusted with your diary/, /PandarIA moved this routine forward/],
  ['#13 resumen del entreno', /You moved \$\{Math\.round\(d\)\} % more volume/, /Very hard session\. Sleep well/],
  ['#14 avisos del check-in', /You are very sore: warm up longer/, /You arrive rested and full of energy/],
  ['#15 informe semanal', /A week without workouts/, /Your volume dropped compared/],
  ['#27 descansos del editor', /This exercise has no warm-up sets/, /You need at least 3 working sets/],
  ['#29 avisos cortos', /E\.g\.: the last set was hard/, /Paste the backup text here/],
  ['#53 recetas', /'Edit recipe'/, /'Deleted food'/],
  ['#73 aviso de la web', /Time to train today! Your routine is waiting\./, /🔔 Time to train today!/]];
conTx.forEach(([n, a, b]) => ok(n + ' traducidos', a.test(html) && b.test(html)));
// #16 músculos traducidos en la pregunta de series
{ const w = await app({lang: 'en'}); const t = w.eval(`(()=>{ const mus=['pecho','dorsales']; return \`Below 10: \${mus.map(m=>trS(MUSCLES[m]).toLowerCase()).join(', ')}.\`; })()`);
  ok('#16 músculos en inglés (no «pecho, dorsales»)', !/pecho|dorsales/.test(t), t); }
// #28 lastre en portugués
{ const w = await app({lang: 'pt'}); const r = w.eval(`(()=>{ buildPT(); const x=LX[Object.keys(LX).find(k=>LX[k].base==='dominadas')]; return PT_MAP.get(x.tip)||''; })()`);
  ok('#28 cómo poner el lastre en portugués', /Lastro: cinto com anilhas/.test(r), r.slice(-70)); }
// #30 porción por defecto
ok('#30 «1 porción» ya traducida en el campo', /porl:tx\('1 porción','1 serving',\{pt:'1 porção'\}\)/.test(html));
// #31 degradado en las filas deslizables
ok('#31 degradado al final de las filas deslizables', /\.chips\.scroll\{-webkit-mask-image:linear-gradient/.test(html) && /\.chips\.scroll\.fin\{/.test(html));
// #32 #40 #58 diccionario
{ const w = await app({lang: 'pt'}); const r = JSON.parse(w.eval(`JSON.stringify([trS('Saltos de peso grandes'),trS('Menores de 18'),trS('20 unidades pequeñas'),trS('Hacia atrás')])`));
  ok('#32 #40 #58 textos de portugués (Reglas, porciones, rótulo «Hacia atrás»)', r[0] !== 'Saltos de peso grandes' && r[1] !== 'Menores de 18' && /pequenas/.test(r[2]) && r[3] === 'Para trás', JSON.stringify(r)); }
{ const w = await app({lang: 'en'}); const r = JSON.parse(w.eval(`JSON.stringify([trS('Sube, gira y empuja'),trS('1 torta'),trS('20 unidades pequeñas')])`));
  ok('#40 #58 en inglés («Sube, gira y empuja», «1 torta»)', r[0] === 'Up, rotate and press' && r[1] === '1 flatbread' && /small/.test(r[2]), JSON.stringify(r)); }
// #35 plurales
{ const w = await app({lang: 'es'}); const r = w.eval(`(()=>{ const prs=1, n=1, T=(a)=>a; return \`\${n} \${n===1?"entreno":"entrenos"} y \${prs} \${prs===1?"récord":"récords"}\`; })()`);
  ok('#35 singular con 1 (racha y récords)', /\$\{C\.racha===1\?tx\('día de racha'/.test(html) && /\$\{prs===1\?"récord":"récords"\}/.test(html), r); }
// #47 altura en pies y pulgadas
{ const w = await app({lang: 'en'}); w.eval(`S.settings.uLong='in';`); const e = w.eval(`fueraDeRango('height',30)`);
  ok('#47 rango de altura en pies y pulgadas', /ft/.test(e) && /in/.test(e), e); }
// #37 #41 #42 accesibilidad
{ const w = await app(); w.eval(`openLayer('picker',{mode:'browse',q:'',m:'pecho',mine:false}); a11yFix();`); await espera(100);
  const fila = w.document.querySelector('[data-a="pkTap"]');
  ok('#42 filas de la Biblioteca anunciadas como botón', fila && fila.getAttribute('role') === 'button' && fila.getAttribute('tabindex') === '0'); }
{ const w = await app(); w.eval(`openLayer('profile',{}); a11yFix();`); await espera(100);
  const el = w.document.getElementById('pf_weight'); const lb = w.document.querySelector('label[for="pf_weight"]');
  ok('#41 el campo de peso tiene su nombre', !!lb || !!el.getAttribute('aria-label')); }
ok('#37 zonas táctiles de 44 px (editor, animación, alimentos)', /button\[data-a=edMove\]::after\{inset:-9px -5px\}/.test(html) && /button\[data-a=alPick\]\{min-height:44px\}/.test(html));
// #38 contraste
ok('#38 contraste: --bad en claro y --mut2 en oscuro', /--bad:#c62a38/.test(html) && /--mut2:#737b8a/.test(html));
// #33 panda
ok('#33 el panda se aparta de los botones anchos', /el\.tagName==='BUTTON'\?ix>6&&iy>8/.test(html));
// #84 color-mix con reserva
ok('#84 color de reserva antes de cada color-mix de fondo', /background:var\(--card2\);background:color-mix/.test(html) && /html\.native-ios #nav\{background:var\(--bg2\);background:color-mix/.test(html));
// #76 idioma inicial
{ const w = await app({crudo: true, nativa: true, nav: 'fr-FR', region: 'FR'}); ok('#76 teléfono en francés: la app instalada empieza en inglés', w.eval('S.settings.lang') === 'en', w.eval('S.settings.lang')); }
{ const w = await app({crudo: true, nativa: true, nav: 'ca-ES', region: 'ES'}); ok('#76 teléfono en catalán: empieza en español', w.eval('S.settings.lang') === 'es', w.eval('S.settings.lang')); }
// #77 duración con poco material
ok('#77 aviso cuando la sesión dura bastante menos de lo pedido', /r\.minPedidos && mm<r\.minPedidos\*0\.8/.test(html) && /minPedidos:o\.minutes\|\|null/.test(html));
// #78 política con la parte de iPhone
ok('#78 política con la sección de iPhone y enlace por idioma', /id="iphone"/.test(leer('docs/privacidad.html')) && /id="iphone"/.test(leer('www/privacypolicy-pt.html')) && /#iphone/.test(html));
// #82 onzas en el diario
{ const w = await app(); w.eval(`S.settings.unit='lb';`); ok('#82 con libras, gramos también en onzas', /oz\)$/.test(w.eval('fmtGoz(100)')), w.eval('fmtGoz(100)')); }
// #69 aviso del reloj sin desplazamiento
ok('#69 aviso Premium del reloj solo con opacidad', /\.transition\(\.opacity\)\n\s*\.id\(t\)/.test(leer('watch/PandarIAWatch/ContentView.swift')));

console.log(res.join('\n')); console.log(`\n${res.length - fallos} de ${res.length} correctas`);
process.exit(fallos ? 1 : 0);
