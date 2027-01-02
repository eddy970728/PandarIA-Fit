// 1.10.1 · Copia en Drive en Android: simula el plugin de Google (con su comportamiento real: pedir el token con el ID caducado cierra la sesión)
// y comprueba que la app renueva antes, que sin red no se pierde la sesión y que sin sesión pide entrar. Uso: node tests/drive-android.mjs
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../www/index.html', import.meta.url),'utf8'), nat=fs.readFileSync(process.argv[2]||new URL('../www/native.js', import.meta.url),'utf8');
async function run(nombre, escenario){
  const errs=[]; const vc=new VirtualConsole(); vc.on('jsdomError',e=>errs.push(String(e.message||e).slice(0,200)));
  const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://localhost/',virtualConsole:vc,beforeParse(w){ w.PF_REGION='ES'; w.HTMLCanvasElement.prototype.getContext=()=>null; w.matchMedia=()=>({matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}}); w.scrollTo=()=>{}; }});
  const w=dom.window; await new Promise(r=>setTimeout(r,300));
  // plugin de Google simulado con el comportamiento real del plugin en Android (8.7.5)
  const G={ idOk:true, accOk:true, logueado:true, red:true, llamadas:[] };
  const SL={ initialize:async()=>({}), login:async()=>({result:{accessToken:{token:'A1'},idToken:'x.eyJzdWIiOiIxIn0.y',profile:{}}}),
    refresh:async()=>{ G.llamadas.push('refresh'); if(!G.red) throw new Error('Failed to refresh tokens: network'); if(!G.logueado) throw new Error('User not logged in'); G.idOk=true; G.accOk=true; },
    getAuthorizationCode:async()=>{ G.llamadas.push('getAuth'); if(!G.logueado) throw new Error('User is not logged in'); if(!G.idOk){ G.logueado=false; throw new Error('User is not logged in'); } return {jwt:'j',accessToken:G.accOk?'A2':null}; },
    logout:async()=>{ G.logueado=false; } };
  const plug=new Proxy({},{get:(t,k)=>k==='then'?undefined:(...a)=>Promise.resolve(k==='addListener'?{remove(){}}:{})});
  w.Capacitor={ isNativePlatform:()=>true, getPlatform:()=>'android', Plugins:new Proxy({},{get:(t,k)=>k==='SocialLogin'?SL:k==='PandaNative'&&G.PN?G.PN:plug}), registerPlugin:k=>k==='SocialLogin'?SL:k==='PandaNative'&&G.PN?G.PN:plug };
  try{ w.eval(nat); }catch(e){ errs.push('eval '+e.message); }
  const out=await escenario(w,G).catch(e=>'ERR '+e.message);
  return {nombre,out,llamadas:G.llamadas.join(','),sigueDentro:G.logueado,errs:errs.slice(0,3)};
}
const r=[];
r.push(await run('token caducado tras 1 h (el caso del fallo)', async(w,G)=>{ await w.PFCloud.signIn(); G.idOk=false; G.accOk=false; const t0=Date.now; w.Date.now=()=>t0()+50*60000; const t=await w.PFCloud.token(false); return t; }));
r.push(await run('al abrir la app (sin token en memoria) con el ID caducado', async(w,G)=>{ G.idOk=false; return await w.PFCloud.token(false); }));
r.push(await run('sin red: no se cierra la sesión', async(w,G)=>{ G.idOk=false; G.red=false; try{ return await w.PFCloud.token(false); }catch(e){ return 'lanza '+e.message; } }));
r.push(await run('nunca entró: pide entrar', async(w,G)=>{ G.logueado=false; return await w.PFCloud.token(false); }));
// 2 ene: con la app nueva el permiso se renueva por detrás y nunca se llama a refresh (abría la ventana de cuentas)
const nat2=f=>async(w,G)=>{ G.PN={tokenDrive:async o=>{ G.llamadas.push('tokenDrive'+(o.viejo?':viejo':'')); return f(o); }}; try{ return await w.PFCloud.token(!!f.forzar); }catch(e){ return 'lanza '+e.message; } };
r.push(await run('por detrás: da el permiso', nat2(()=>({token:'N1'}))));
r.push(await run('por detrás: Google pide entrar', nat2(()=>({ui:true}))));
r.push(await run('por detrás: sin red', nat2(()=>{ throw new Error('network'); })));
const mal=r.slice(-3).filter((x,i)=>x.out!==['N1',null,'lanza network'][i]||/refresh/.test(x.llamadas)); if (mal.length){ console.log('MAL', JSON.stringify(mal)); process.exitCode=1; }
console.log(JSON.stringify(r,null,1));
process.exit(process.exitCode||0);
