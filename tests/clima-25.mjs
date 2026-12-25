// 2.0 · Ronda 2 (25 dic): clima. Tarjeta, ciudades, pronóstico guardado, agua que sube sola con calor, privacidad y datos dañados.
import { abrirApp } from './sim/app.mjs';
const espera = ms => new Promise(r => setTimeout(r, ms)); let N = 0, MAL = 0;
const ok = (t, c, x) => { N++; if (!c) { MAL++; console.log('MAL ' + t + (x !== undefined ? ' · ' + String(typeof x === 'object' ? JSON.stringify(x) : x).slice(0, 400) : '')); } };
const a = await abrirApp({ t0: Date.parse('2026-12-25T10:00:00-03:00') }), { ev } = a, J = x => JSON.parse(ev(`JSON.stringify(${x})`));
ev(`closeAllLayers(); S.settings.onboarded=true; window.__P=true; window.isPremium=()=>window.__P; S.profile=Object.assign(S.profile||{},{sex:'m',age:32,height:176,weight:78}); save(true);
 window.__req=[]; window.__met=(max,sym)=>({v:1,t:Date.now(),h:[...Array(60).keys()].map(i=>{ const t=Math.floor(Date.now()/36e5)*36e5+i*36e5, h=new Date(t).getHours(); return [t,max-Math.abs(15-h),sym||'partlycloudy_day',.2,3,55]; })});
 window.__resp=()=>({status:200,headers:{'Cache-Control':'public, max-age=10800'},data:__met(33)});
 window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'android',Plugins:{CapacitorHttp:{get:async o=>{ __req.push(o); const r=__resp(o); if (r instanceof Error) throw r; return r; }}}}; ciudCargar();`);
for (let i = 0; i < 60 && !ev('!!CIUD'); i++) await espera(20);
const base = (lang, o = {}) => ev(`closeAllLayers(); while(MODALS.length) closeModal(); window.__P=${o.prem !== false}; S.settings.lang='${lang}'; delete S.settings.clima; S.settings.unit='kg'; S.nutri={}; delete S.profile.salud; localStorage.removeItem(CLIMA_K); CLIMA=null; CLIMA_ERR=0; CLIMA_P=null; __req.length=0; nd(); save(true); A.tab('nutricion'); NSEG='comida'; NSUB='hoy'; render()`);
const tarj = () => ev(`(()=>{ const d=document.createElement('div'); d.innerHTML=climaCard(dayKey()); return d.textContent; })()`), asienta = async () => { for (let i = 0; i < 6; i++) { await espera(5); a.avanzar(20); } };
const pon = async n => { ev(`(()=>{ const x=climaBusca(${JSON.stringify(n)})[0]; A.climaCiudad(); A.climaSet(x.c+'|'+x.i); })()`); await asienta(); };
ok('ciudades cargadas', ev('CIUD.length') > 25000);
for (const [q, c] of [['montevideo', 'UY'], ['la habana', 'CU'], ['havana', 'CU'], ['holguin', 'CU'], ['Holguín', 'CU'], ['nueva york', 'US'], ['sao paulo', 'BR'], ['londres', 'GB'], ['ciudad de mexico', 'MX'], ['madrid', 'ES']]) ok('busca ' + q, ev(`(climaBusca(${JSON.stringify(q)})[0]||{}).c`) === c, ev(`JSON.stringify(climaBusca(${JSON.stringify(q)})[0]||{})`));
ok('buscar basura no rompe', ['', ' ', '<b>', '((', 'zzzzzz', '|'].every(q => { try { ev(`climaBusca(${JSON.stringify(q)})`); return true; } catch (e) { return false; } }));
for (const lang of ['es', 'en', 'pt']) { const T = `[${lang}]`; await asienta(); a.avanzar(ev(`(()=>{ const d=new Date(); d.setDate(d.getDate()+1); d.setHours(10,0,0,0); return d.getTime()-Date.now(); })()`)); await asienta(); a.errores.splice(0); base(lang); ev(`__resp=()=>({status:200,headers:{'Cache-Control':'public, max-age=10800'},data:__met(33)})`);
  ok(`${T} sin ciudad no se consulta nada`, J('__req.length') === 0 && { es: /Toca para elegirla/, en: /Tap to choose/, pt: /Toque para escolher/ }[lang].test(tarj()), tarj());
  await pon('montevideo'); const R = J('__req'); ok(`${T} una consulta, solo con la ciudad`, R.length === 1 && /lat=-34\.9&lon=-56\.19$/.test(R[0].url) && /^https:\/\/pandaria-clima\.lunadoggybrustudios\.workers\.dev\/v1\?/.test(R[0].url) && Object.keys(R[0].headers).join() === 'Accept', R);
  ok(`${T} tarjeta`, /Montevideo/.test(tarj()) && /28 °C/.test(tarj()) && !/undefined|NaN/.test(tarj()), tarj()); if (lang !== 'es') ok(`${T} sin español`, !/Buenos|Despejado|nublado(?!s)|Editar/.test(lang === 'pt' ? tarj().replace(/Parcialmente nublado|Editar/g, '') : tarj()), tarj());
  ev('render(); render(); climaPedir()'); await asienta(); ok(`${T} no repite antes de que venza`, J('__req.length') === 1);
  ok(`${T} calor: la meta sube sola una vez`, ev('waterExtraHoy()') === 500); ev('climaCalor(); climaCalor()'); ok(`${T} no se suma dos veces`, ev('waterExtraHoy()') === 500);
  ok(`${T} Agua dice por qué`, new RegExp('33 °C').test(ev('aguaCalorHtml()')), ev('climaAguaTxt()')); ev('A.wCalor(); aguaCalorHtml(); climaCalor()'); ok(`${T} si la apaga, no vuelve a subir hoy`, ev('waterExtraHoy()') === 0);
  ev('A.climaVer()'); const m = ev(`document.body.textContent`); ok(`${T} detalle`, /33 °C/.test(m) && /MET Norway/.test(m) && /55 %/.test(m)); ev('while(MODALS.length) closeModal()');
  a.avanzar(2 * 36e5); ev('climaPedir()'); await asienta(); ok(`${T} a las 2 horas todavía no pregunta`, J('__req.length') === 1); a.avanzar(1.2 * 36e5); ev('climaPedir()'); await asienta(); ok(`${T} a las 3 horas, sí`, J('__req.length') === 2, J('__req').length);
  // sin internet o con errores: lo guardado sigue, sin insistir
  a.avanzar(4 * 36e5); for (const v of ['new Error("red")', '{status:500,headers:{},data:""}', '{status:200,headers:{},data:"<html>"}', '{status:200,headers:{},data:{}}', '{status:403,headers:{},data:""}']) { ev(`CLIMA_ERR=0; __resp=()=>(${v}); climaPedir()`); await asienta(); ok(`${T} error ${v.slice(0, 22)}: sigue lo guardado`, /°C/.test(tarj())); }
  const q = J('__req.length'); ev('climaPedir(); climaPedir()'); await asienta(); ok(`${T} tras un error espera`, J('__req.length') === q);
  a.avanzar(5 * 864e5); ok(`${T} con todo vencido lo dice`, { es: /Conéctate/, en: /Connect to/, pt: /Conecte-se/ }[lang].test(tarj()), tarj()); ev(`__resp=()=>({status:200,headers:{},data:__met(33)})`);
  ok(`${T} sin errores`, !a.errores.length, a.errores.join(' | ')); }
{ a.avanzar(864e5); await asienta(); base('es'); ev(`(()=>{ const f=n=>{ const x=climaBusca(n)[0]; A.climaCiudad(); A.climaSet(x.c+'|'+x.i); }; f('montevideo'); f('holguin'); })()`); await asienta(); ok('cambiar de ciudad mientras llega el pronóstico', J('__req.length') === 2 && /Holgu/.test(tarj()) && /°C/.test(tarj()), J('__req').map(r => r.url.slice(-22))); }
// quién no recibe la subida automática
for (const [n, p, o] of [['gratis', '', { prem: false }], ['riñón', `saludSet('rinon',true)`], ['corazón', `saludSet('corazon',true)`], ['apagada', `climaS().auto=false`]]) { base('es', o); ev(p); await pon('montevideo'); ok(`${n}: la meta no sube sola`, ev('waterExtraHoy()') === 0, ev('waterExtraHoy()')); ok(`${n}: la tarjeta sí sale`, /°C/.test(tarj())); }
base('es'); ev(`__resp=()=>({status:200,headers:{},data:__met(24)})`); await pon('montevideo'); ok('24 °C: nada cambia', ev('waterExtraHoy()') === 0); ev('A.climaTgl()'); ok('se puede quitar', ev('climaCard(dayKey())') === ''); 
ok('otro día no enseña el clima', ev('climaCard(diaMenos(1))') === '');
for (const s of ['clearsky_day', 'clearsky_night', 'fair_night', 'heavyrainandthunder', 'lightsleetshowers_day', 'fog', 'cloudy', '', null]) ok('icono ' + s, /<path|<circle/.test(ev(`climaIco(${JSON.stringify(s)},20)`)) && ev(`climaTxt(${JSON.stringify(s)})`));
for (const v of ['null', '[]', '5', '"x"', '{n:3}', '{n:"X",la:"a",lo:2}', '{n:"X",la:400,lo:2}']) { let er = ''; try { ev(`S.settings.clima=${v}; climaCard(dayKey()); climaHoy(); climaCalor(); SCREENS.climaCiudad({})`); } catch (e) { er = String(e); } ok('dañado ' + v, !er, er); }
for (const v of ['x', '{}', '{"h":[1]}', '{"h":[]}', '{"id":"-34.9,-56.19","h":[]}']) { let er = ''; try { ev(`CLIMA=null; localStorage.setItem(CLIMA_K,${JSON.stringify(v)}); S.settings.clima={c:'UY',n:'Montevideo',la:-34.9,lo:-56.19}; climaCard(dayKey()); climaHoy()`); } catch (e) { er = String(e); } ok('pronóstico dañado ' + v, !er, er); await asienta(); }
console.log(MAL ? `✗ ${MAL} de ${N}` : `✓ Todo correcto · clima · ${N} comprobaciones`); process.exit(MAL ? 1 : 0);
