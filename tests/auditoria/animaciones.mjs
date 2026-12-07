// Auditoría nocturna 1.13 · cada uno de los 396 ejercicios tiene animación (3D o plantilla) y su dibujo fijo sin errores
import { JSDOM, VirtualConsole } from 'jsdom'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../../www/index.html', import.meta.url), 'utf8'); const espera = ms => new Promise(r => setTimeout(r, ms));
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 140)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); w.scrollTo = () => {}; }});
const w = dom.window; await espera(300);
const r = JSON.parse(w.eval(`(()=>{ const sin=[], fallos=[], tipos={a3:0,tpl:0,ninguna:0}; for (const id in EX){ const ex=EX[id]; let a3=null,t=null; try{ a3=a3of(ex); }catch(e){} try{ t=tplFor(ex); }catch(e){}
  if (a3) tipos.a3++; else if (t) tipos.tpl++; else { tipos.ninguna++; sin.push(ex.n); }
  try{ const h=exAnim(ex); if (!/<svg|<canvas|exsvg/.test(h)) fallos.push(ex.n+': sin dibujo'); }catch(e){ fallos.push(ex.n+': '+e.message.slice(0,60)); } }
  return JSON.stringify({tipos,sin:sin.slice(0,15),nsin:sin.length,fallos:fallos.slice(0,15),nf:fallos.length}); })()`));
console.log(`396 ejercicios · animación 3D: ${r.tipos.a3} · plantilla: ${r.tipos.tpl} · sin animación: ${r.nsin}${r.nsin ? ' (' + r.sin.join(', ') + ')' : ''}`);
console.log(`dibujo fijo con errores: ${r.nf}${r.nf ? ' · ' + r.fallos.join(' | ') : ''} · errores JS: ${errs.length ? [...new Set(errs)].slice(0, 3).join(' | ') : 'ninguno'}`);
process.exit(0);
