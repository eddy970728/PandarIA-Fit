// Auditoría 2 (dic 2026) · Sin red o con fallos: la copia en Google Drive sin conexión, cortada a mitad de subida, con el servidor
// caído (500), con la sesión caducada (401) y con una copia dañada al recuperar; y el aviso de versiones de GitHub sin red.
// En todos los casos: los datos del teléfono no se tocan, se avisa con un texto claro, la copia queda pendiente y se reintenta bien.
//   node tests/auditoria/sin-red.mjs
import { abrirApp, RAROS } from '../sim/app.mjs';
const a = await abrirApp({ t0: Date.UTC(2026, 11, 7, 13), seed: 5 });
if (!a.w.Response) a.w.Response = Response; if (!a.w.TextDecoder) a.w.TextDecoder = TextDecoder; // jsdom no trae Response: la de Node, para simular las respuestas de Google
const mal = [], bien = [];
const ok = (c, m) => (c ? bien : mal).push(m);
a.ev(`S=DEF(); S.settings.onboarded=true; S.settings.cloudAsked=true; S.settings.lang='es'; window.isPremium=()=>true;
  S.profile={name:'Red',age:30,height:175,weight:78,sex:'h',fitness:'activo',injuries:[]};
  for (let i=0;i<5;i++) S.sessions.push({id:'s'+i,routineId:'r',routineName:'Full body',start:Date.now()-(i+1)*DAY-3600e3,end:Date.now()-(i+1)*DAY,intensity:7,items:[],vol:1000});
  S.settings.cloud={sub:'123',email:'red@example.com',at:Date.now()-2*DAY}; save(true);
  window.__toasts=[]; const t0=toast; toast=function(m){ window.__toasts.push(String(m)); return t0.apply(this,arguments); };
  window.__modo='ok'; window.__subidas=0;
  window.PFCloud={ ok:true, async token(){ return window.__modo==='auth'?null:'tok'; }, async signOut(){} };
  window.fetch=async (url,opt)=>{ const m=window.__modo; const u=String(url);
    if (m==='red') throw new TypeError('Failed to fetch');
    if (m==='corte' && /upload/.test(u)) throw new TypeError('network connection was lost');
    if (m==='500') return new Response('error',{status:500});
    if (m==='401') return new Response('',{status:401});
    if (m==='danada' && /alt=media/.test(u)) return new Response(new Uint8Array([1,2,3,4,5]),{status:200});
    if (/upload/.test(u)){ window.__subidas++; return new Response(JSON.stringify({id:'f1'}),{status:200,headers:{'Content-Type':'application/json'}}); }
    if (/files\\?/.test(u)) return new Response(JSON.stringify({files:[]}),{status:200,headers:{'Content-Type':'application/json'}});
    return new Response('{}',{status:200}); };
  render();`);
const huella = () => a.ev(`JSON.stringify({n:S.sessions.length, ids:S.sessions.map(s=>s.id).join(), p:S.profile.name})`);
const antes = huella();
const prueba = async (modo, nombre, esperaPendiente = true) => {
  a.ev(`window.__modo='${modo}'; window.__toasts=[]; CLOUD_BUSY=false;`); a.ev(`window.__r=null; cloudBackup({manual:true}).then(r=>window.__r=r).catch(e=>window.__r='excepción '+e)`);
  for (let i = 0; i < 40 && a.ev('window.__r===null'); i++) { a.avanzar(100); await new Promise(r => setTimeout(r, 5)); }
  const r = a.ev('String(window.__r)'), c = JSON.parse(a.ev('JSON.stringify(S.settings.cloud||{})')), t = a.ev('window.__toasts.join(" | ")');
  ok(r === 'false', `${nombre}: la copia no se da por hecha (${r})`);
  if (esperaPendiente) ok(c.pending === true, `${nombre}: queda pendiente para reintentar`);
  ok(!!c.err || /Drive|conexi|internet|sesión|intent/i.test(t), `${nombre}: avisa con un texto («${(c.err || t).slice(0, 70)}»)`);
  ok(!RAROS.test(t + ' ' + (c.err || '')), `${nombre}: el aviso no tiene textos rotos`);
  ok(huella() === antes, `${nombre}: los datos del teléfono siguen iguales`);
  ok(a.ev('CLOUD_BUSY') === false, `${nombre}: no se queda «ocupado» para siempre`);
  return c;
};
a.ev(`Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>false})`);
await prueba('ok', 'sin conexión');
a.ev(`Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>true})`);
await prueba('red', 'red que falla');
await prueba('corte', 'subida cortada a la mitad');
await prueba('500', 'servidor de Google caído');
const c401 = await prueba('401', 'sesión caducada');
ok(c401.reauth === true, 'sesión caducada: pide volver a entrar con Google');
// vuelve la red: la copia pendiente se guarda
a.ev(`window.__modo='ok'; window.__r=null; CLOUD_BUSY=false; cloudBackup({manual:true}).then(r=>window.__r=r)`);
for (let i = 0; i < 40 && a.ev('window.__r===null'); i++) { a.avanzar(100); await new Promise(r => setTimeout(r, 5)); }
const c = JSON.parse(a.ev('JSON.stringify(S.settings.cloud||{})'));
ok(a.ev('window.__r') === true && c.pending === false && !c.err, `al volver la red la copia se guarda y deja de estar pendiente (${a.ev('String(window.__r)')})`);
// recuperar una copia dañada: no se tocan los datos
a.ev(`window.__modo='danada'; window.__toasts=[]; cloudRestore({id:'f1'}, true)`);
for (let i = 0; i < 30; i++) { a.avanzar(100); await new Promise(r => setTimeout(r, 5)); }
ok(huella() === antes, 'copia dañada al recuperar: los datos del teléfono siguen iguales');
ok(/dañada|damaged|danificad/i.test(a.ev('window.__toasts.join(" | ")')), `copia dañada: lo dice («${a.ev('window.__toasts.join(" | ")').slice(0, 80)}»)`);
// aviso de versiones nuevas (GitHub) sin red: sin errores
a.ev(`window.__modo='red'; try{ typeof checkUpdates==='function'&&checkUpdates(true); }catch(e){}`); for (let i = 0; i < 10; i++) { a.avanzar(100); await new Promise(r => setTimeout(r, 5)); }
const errs = a.errores.filter(e => !/Failed to fetch|network connection/.test(e));
ok(!errs.length, `sin errores de la app${errs.length ? ': ' + errs.slice(0, 2).join(' / ').slice(0, 200) : ''}`);
bien.forEach(m => console.log('  ✓ ' + m)); mal.forEach(m => console.log('  ✗ MAL ' + m));
console.log(mal.length ? `${mal.length} fallos` : `✓ Todo correcto (${bien.length} comprobaciones)`);
process.exit(mal.length ? 1 : 0);
