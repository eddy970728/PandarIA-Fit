// Auditoría nocturna 1.13 · Lectura de Salud / Health Connect con muchos datos (báscula inteligente, reloj que guarda el pulso en reposo varias veces al día).
// El simulador imita a cada plugin: iPhone pide a Salud los más nuevos primero; Android (Health Connect) devuelve los más VIEJOS primero
// y el plugin deja de pedir páginas al llegar al límite, y luego los ordena. ¿Qué peso y qué pulso ve la app?
// Variante «30 días»: Health Connect sin el permiso de historial rechaza lecturas de antes de 30 días previos al permiso (según la guía de Android; a confirmar en un teléfono).
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const leer = f => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8');
const html = leer('www/index.html'), nat = leer('www/native.js'); const espera = ms => new Promise(r => setTimeout(r, ms));
const H = 3600000, D = 24 * H, ahora = Date.now(), iso = t => new Date(t).toISOString();
// Datos: peso cada mañana 90 días (de 90,0 a 82,0 kg); pulso en reposo 2 veces al día 28 días (de 70 a 58); pulso cada 10 min el último día (último: 64)
const datos = {weight: [], restingHeartRate: [], heartRate: []};
for (let d = 89; d >= 0; d--) datos.weight.push({t: ahora - d * D - 2 * H, v: Math.round((82 + 8 * d / 89) * 10) / 10});
for (let d = 27; d >= 0; d--) for (const h of [3, 15]) datos.restingHeartRate.push({t: ahora - d * D - h * H, v: Math.round(58 + 12 * d / 27)});
for (let m = 24 * 6; m >= 1; m--) datos.heartRate.push({t: ahora - m * 600000, v: m === 1 ? 64 : 80 + (m % 30)});
async function corre(plat, limite30){
  const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: new VirtualConsole(), beforeParse(w){
    w.PF_REGION = 'UY'; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}});
    Object.defineProperty(w, 'crypto', {value: globalThis.crypto}); w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder; }});
  const w = dom.window; await espera(300);
  const permiso = ahora - 5 * D;   // permiso dado hace 5 días
  const Health = {
    isAvailable: async () => ({available: true}), requestAuthorization: async () => ({}),
    queryAggregated: async () => ({samples: []}),
    readSamples: async o => {
      const t0 = Date.parse(o.startDate), t1 = Date.parse(o.endDate);
      if (plat === 'android' && limite30 && t0 < permiso - 30 * D) throw new Error('Reading data older than 30 days requires READ_HEALTH_DATA_HISTORY');
      let L = (datos[o.dataType] || []).filter(x => x.t >= t0 && x.t <= t1);
      if (plat === 'android'){ L = L.sort((a, b) => a.t - b.t).slice(0, o.limit || 1000).reverse(); }   // Health Connect: ascendente por defecto; el plugin corta al llegar al límite
      else { L = L.sort((a, b) => b.t - a.t).slice(0, o.limit || 100); }                                 // HealthKit: el plugin pide más nuevos primero
      return {samples: L.map(x => ({startDate: iso(x.t), endDate: iso(x.t + 60000), value: x.v}))};
    }
  };
  const plug = new Proxy({}, {get: (t, k) => k === 'then' ? undefined : (...a) => Promise.resolve(k === 'addListener' ? {remove(){}} : k === 'getId' ? {identifier: 'test-dev'} : {})});
  w.Capacitor = {isNativePlatform: () => true, getPlatform: () => plat, Plugins: new Proxy({}, {get: (t, k) => k === 'Health' ? Health : plug}), registerPlugin: k => k === 'Health' ? Health : plug};
  try{ w.eval(nat); }catch(e){ console.log('native', e.message); }
  await espera(300);
  w.eval(`S.settings.onboarded=true; S.measures=[]; S.settings.hc={on:true,perm13:true,steps:true,weight:true,hr:true,sleep:false,hrv:false}; save();`);
  await w.eval('A.hcSyncNow()'); await espera(400);
  const r = JSON.parse(w.eval(`(()=>{ const m=S.measures.filter(x=>x.peso).sort((a,b)=>b.date-a.date)[0]; const txt=(document.querySelector('#view')||document.body).textContent;
    return JSON.stringify({peso:m?m.peso:null, dias:m?Math.round((Date.now()-m.date)/86400000):null, rhr:window.PF_RHR||null}); })()`));
  return r;
}
for (const [plat, l30] of [['ios', false], ['android', false], ['android', true]]){
  const r = await corre(plat, l30);
  console.log(`${plat === 'ios' ? 'iPhone ' : 'Android'}${l30 ? ' (si rechaza >30 días)' : ''}: peso guardado ${r.peso ?? '—'} kg${r.dias != null ? ' (de hace ' + r.dias + ' días)' : ''} · real hoy 82 kg · aviso de pulso en reposo: ${r.rhr ? r.rhr.last + ' (real 58)' : 'ninguno'}`);
}
process.exit(0);
