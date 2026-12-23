// 2.0 · Batería 5, entrega 4 · un usuario gratis de la 1.15 con 3 años de historia actualiza a la 2.0 (checklist 3, «Pruebas»):
// pantalla por pantalla no ve nada de PandarIA sin candado, conserva lo congelado (su meta de agua y de calorías tal como
// estaban) y no pierde ni cambia ningún dato al recorrer la app.
import { spawnSync } from 'node:child_process';
if (!process.env.B5G115_HIJO) { const r = spawnSync(process.execPath, ['--max-old-space-size=3072', new URL(import.meta.url).pathname], { stdio: 'inherit', env: { ...process.env, B5G115_HIJO: '1' } }); process.exit(r.status == null ? 1 : r.status); }
const { abrir, prepara, fondo, espera, datos, igual, dif } = await import('./b5-comun.mjs');
let mal = 0; const ok = (n, c, x) => { console.log(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + String(x || '').slice(0, 500)}`); if (!c) mal++; };

// la app de antes, con 3 años, cintura, ayuno 23:1 y sin la marca de la 2.0 (como quien viene de la 1.15)
const { ls, IDB } = await prepara(3, 10, a => a.ev(`(()=>{ const ahora=Date.now(), D=864e5; S.measures.push({id:'c1',date:ahora-30*D,peso:80,cintura:86},{id:'c2',date:ahora-3*D,peso:80,cintura:83});
  const f=nut().fast; f.screened=true; f.plan='23:1'; nut().goal='bajar'; S.sessions[S.sessions.length-1].end=ahora-60000;
  S.sessions.forEach(s=>{ s.prs=s.prs||[]; s.routineName=s.routineName||'A'; }); delete S.settings.ia20;
  S.masc=S.masc||{}; S.masc.imp=Date.now(); S.masc.pio={n:0,base:0}; save(true); })()`));   // (sus datos vienen de una copia: no es fundador; el fundador se prueba en b5-iagratis-24)
const B = fondo();
const a = await abrir({ B, ls, idb: IDB }); a.ev('window.isPremium=()=>false');   // (antes de que pase nada: lo congelado se hace a los 3 s)
await espera(3400); await a.cola();
const z = a.ev('JSON.parse(JSON.stringify(S.settings.ia20||null))');
ok('al abrir la 2.0: quien ya tenía la app queda marcado y congela su meta de agua y de calorías', z && z.previo === 1 && z.agua > 0 && z.nut && z.nut.kcal > 0, JSON.stringify(z));
const kcal0 = z && z.nut && z.nut.kcal;
const antes = datos(a);

// pantalla por pantalla
const textos = [];
const vista = () => a.ev("document.getElementById('view').textContent").replace(/\s+/g, ' ');
const capa = () => a.ev("(document.getElementById('layers').lastElementChild||{}).textContent||''").replace(/\s+/g, ' ');
const tab = async (t, extra = '') => { a.ev(`LAYERS.length=0; renderLayers(); ${extra}; TAB='${t}'; render()`); await espera(40); textos.push([`pestaña ${t} ${extra}`, vista()]); };
await tab('rutinas'); await tab('mipandaria');
for (const s of ['hoy', 'agua', 'ayuno', 'diario', 'recetas', 'despensa']) await tab('nutricion', `NSEG='${s}'; NSUB='${s}'`);
await tab('ayuno');
for (const h of ['resumen', 'dias', 'informes', 'progreso', 'records', 'metas', 'cuerpo', 'logros', 'retos']) await tab('historial', `HSEG='${h}'`);
await tab('ajustes');
const sid = a.ev('S.sessions[S.sessions.length-1].id'), rid = a.ev('S.routines[0].id');
const capas = [['fuerza', {}], ['fuerzaEj', { id: 'press_banca' }], ['fuerzaEj', { id: 'sentadilla' }], ['exercise', { id: 'sentadilla', key: 'sentadilla' }], ['exercise', { id: 'press_banca', key: 'press_banca' }],
  ['objetivo', {}], ['cuaderno', {}], ['routine', { id: rid }], ['summary', { sid }]];
for (const [t, p] of capas) { a.ev(`LAYERS.length=0; renderLayers(); openLayer('${t}',${JSON.stringify(p)})`); await espera(40); textos.push([`pantalla ${t} ${JSON.stringify(p)}`, capa()]); }
a.ev("LAYERS.length=0; renderLayers(); openLayer('editor',{isNew:true,draft:newRoutine({name:'Nueva',items:['sentadilla','press_banca_man','jalon_pecho'].map(id=>buildItem(id,'fuerza',3))})})"); await espera(40);
const editor = capa(); textos.push(['editor de rutina nueva', editor]);
a.ev('LAYERS.length=0; renderLayers()');

// lo que es de PandarIA y en gratis tiene que ir con candado (o no estar)
const PROHIBIDO = [
  [/Peso inicial estimado por PandarIA/, 'peso de partida calculado'], [/prueba a subir el peso/, '«prueba a subir el peso»'],
  [/Cafeína de hoy: unos/, 'contador de cafeína'], [/Cómo se calcula tu meta/, 'cálculo de la meta de agua'], [/Suma [\d.,]+ (ml|oz) a la meta de hoy/, 'día de calor'],
  [/probablemente estás perdiendo grasa/, 'recomposición'], [/Cintura \/ altura\s*[\d,]+\s*(sano|riesgo)/, 'nivel de riesgo'], [/Fórmula de Mifflin/, 'cálculo de calorías'], [/RITMO PARA (BAJAR|GANAR)/, 'ritmo de calorías'],
  [/Para empezar te sugiero 12:12|Antes de un 23:1/, 'consejos de ayuno'], [/Fuerza estimada hoy/, 'fuerza estimada de «Tu fuerza»'], [/% en 3 meses/, 'cambio de fuerza'], [/A este ritmo, tu fuerza/, 'récord previsto'],
  [/rindes un \d+ % (menos|más) que el resto del ciclo/, 'rendimiento por fase'], [/Tu receta de hoy/, 'receta de la despensa'], [/Calidad de tu día/, 'calidad del día'] ];
const vistos = [];
for (const [donde, t] of textos) for (const [re, que] of PROHIBIDO) if (re.test(t)) vistos.push(`${que} en ${donde}`);
ok(`${textos.length} pantallas: nada de PandarIA sin candado`, !vistos.length, vistos.join(' | '));
ok('el editor enseña el peso de referencia con su aviso, y 3 series de 10', /Es solo un peso de referencia/.test(editor) && a.ev("buildItem('sentadilla','fuerza',3).sets.filter(x=>x.t!=='c').every(x=>x.reps===10)"));
ok('los candados están (calorías, análisis de la semana, Tu fuerza)', textos.some(([d, t]) => /objetivo/.test(d) && /Con Premium, PandarIA la recalcula/.test(t)) && textos.some(([d, t]) => /informes/.test(d) && /El análisis de PandarIA de tu semana · Premium/.test(t)) && textos.some(([d, t]) => /pantalla fuerza \{\}/.test(d) && /Tu fuerza completa · Premium/.test(t)));
ok('su meta de calorías se ve tal como estaba', textos.some(([d, t]) => /objetivo/.test(d) && t.includes(Math.round(kcal0).toLocaleString('es'))), kcal0);
// nada cambia al recorrer
const despues = datos(a);
// todo lo que había sigue igual (lo que la app crea la primera vez que se abre una pantalla, como los recipientes del agua o el
// estado de Mi PandarIA, no es un dato que se pierda o cambie)
const cambiados = (x, y, r = '') => { if (JSON.stringify(x) === JSON.stringify(y)) return [];
  if (x && y && typeof x === 'object' && typeof y === 'object' && !Array.isArray(x) && !Array.isArray(y)) return Object.keys(x).flatMap(k => cambiados(x[k], y[k], r + '.' + k));
  return [r + ': ' + JSON.stringify(x).slice(0, 80) + ' → ' + JSON.stringify(y).slice(0, 80)]; };
const L = cambiados(antes, despues).filter(c => !/^\.mp\.unl:/.test(c));
ok('al recorrer la app no se pierde ni cambia ningún dato', !L.length, L.join(' | '));
ok('y no es fundador (sin ventajas)', !a.ev('iaFundador()'));
ok('sin errores', !a.errores.length, a.errores.join(' | '));
a.cerrar();
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto');
process.exit(mal ? 1 : 0);
