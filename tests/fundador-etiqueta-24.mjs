// 2.0 (Eddy, 23 dic): la app no es un juego. Mi PandarIA enseña la etiqueta «Fundador» solo a quien llega a los 70 registros del
// periodo (antes ponía «Pionero» a cualquiera con puntos en la Temporada 0), y ningún texto habla de «jugar» la temporada. es/en/pt.
import fs from 'node:fs';
import { abrirApp } from './sim/app.mjs';
let mal = 0; const ok = (n, c, x) => { console.log(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + String(x ?? '').slice(0, 300)}`); if (!c) mal++; };
const leer = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
// los textos de la app y de las tiendas
const JUEGO = /\b(jugar\w*|jueg(?:a|as|an|o|os|ue|uen)|jugador\w*|gamer?s?|plays (?:it|this|the season)|play the next|jogar|jogador\w*)\b/gi, VALE = /videojuego|video ?game|videogame|I Play Rocky/i;
for (const f of ['www/index.html', 'www/premium.js', 'www/native.js', 'www/watch.js', 'www/glass.js', ...fs.readdirSync(new URL('../notas-tienda/', import.meta.url)).map(x => 'notas-tienda/' + x)]) {
  const t = leer(f), L = []; for (const m of t.matchAll(JUEGO)) { const c = t.slice(Math.max(0, m.index - 40), m.index + 50); if (!VALE.test(c)) L.push(c.replace(/\s+/g, ' ')); }
  ok(`${f}: no habla de jugar`, !L.length, L.slice(0, 3).join(' ‖ ')); }
ok('la etiqueta «Pionero» ya no existe', !/tx\('Pionero'/.test(leer('www/index.html')));
const NOM = { es: 'Fundador', en: 'Founder', pt: 'Fundador' };
for (const lang of ['es', 'en', 'pt']) for (const fund of [false, true]) {
  const a = await abrirApp({ t0: Date.UTC(2026, 11, 23, 18) });
  a.ev(`S.settings.onboarded=true; S.settings.lang='${lang}'; try{ applyLang(); }catch(e){} S.profile=Object.assign(S.profile||{},{name:'Eddy',age:30,height:178,weight:80,sex:'h'}); for (let i=0;i<12;i++){ const t=new Date(2026,11,3+i,10).getTime(); S.sessions.push({id:'s'+i,routineId:'x',routineName:'Día',start:t,end:t+36e5,items:[{exId:'sentadilla',sets:[{t:'n',kg:40,reps:10,done:true}]}],prs:[],vol:400}); } S.masc=S.masc||{}; S.masc.pio=${fund ? '{n:80,ok:Date.now()}' : '{n:12}'}; mpS().unl=true; mpS().vista=true; save(true); MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); TAB='mipandaria'; render();`);
  a.avanzar(500); const chips = a.ev(`document.getElementById('view').textContent`), tiene = new RegExp('\\b' + NOM[lang] + '\\b').test(chips.replace(/([a-zá-ú])([A-ZÁ-Ú])/g, '$1 $2').replace(/(\d)([A-Z])/g, '$1 $2').replace(/BETA/g, ' BETA ').replace(/(Founder|Fundador)/g, ' $1 '));
  ok(`${lang}: ${fund ? 'con 70 registros sale «' + NOM[lang] + '»' : 'con puntos pero sin 70 registros no sale'}`, tiene === fund, chips.slice(0, 260));
  a.ev(`openLayer('mpCal',{})`); const cal = a.ev(`document.getElementById('layers').textContent`); if (fund) ok(`${lang}: el calendario dice el requisito de verdad`, /70/.test(cal) && cal.includes(NOM[lang]) && !/Pion|jog|juegu|plays/i.test(cal), cal.slice(-260));
  await a.cerrar(); }
console.log(mal ? `✗ ${mal} fallos` : '✓ Todo correcto · etiqueta de fundador'); process.exit(mal ? 1 : 0);
