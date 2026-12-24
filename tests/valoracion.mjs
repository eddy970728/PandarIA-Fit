// 1.13 · Pedir la valoración en la tienda en un buen momento (native.js): cuándo sí y cuándo no.
import { JSDOM, VirtualConsole } from 'jsdom';
import fs from 'node:fs';
const leer = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const html = leer('www/index.html'), nat = leer('www/native.js');
const espera = ms => new Promise(r => setTimeout(r, ms));
let mal = 0; const ok = (n, c, x) => { console.log(`${c ? 'OK ' : 'MAL'} ${n}${c ? '' : ' · ' + (x || '')}`); if (!c) mal++; };
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', e => errs.push(String(e.message || e).slice(0, 200)));
const dom = new JSDOM(html, {runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc, beforeParse(w){ w.PF_REGION = 'UY'; w.__pfSinSalida = true; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({matches: false, addEventListener(){}, addListener(){}}); }});
const w = dom.window; await espera(300);
let pedidas = 0;
const plug = new Proxy({}, {get: (t, k) => k === 'then' ? undefined : (...a) => Promise.resolve(k === 'addListener' ? {remove(){}} : {})});
w.Capacitor = {isNativePlatform: () => true, getPlatform: () => 'android',
  Plugins: new Proxy({}, {get: (t, k) => k === 'InAppReview' ? {requestReview: async () => { pedidas++; }} : plug}), registerPlugin: () => plug};
w.eval(`S.settings.onboarded=true; S.settings.notif=Object.assign(S.settings.notif||{},{asked:true});`);
w.eval(nat); await espera(1500);
const D = 864e5, ahora = Date.now();
const ses = (n, desde) => JSON.stringify(Array.from({length: n}, (_, i) => ({id: 's' + i, start: desde + i * D, end: desde + i * D + 3600e3, intensity: 7, prs: []})));
const toca = (o) => w.eval(`(()=>{ S.sessions=${ses(o.n, ahora - o.dias * D)}; S.settings.valora=${JSON.stringify(o.v || {})}; return PF_valoracionToca(${JSON.stringify(o.s)}); })()`);
ok('Con pocos entrenos (4) no se pide', !toca({n: 4, dias: 30, s: {prs: [1], intensity: 7}}));
ok('Con poco tiempo de uso (5 días) no se pide', !toca({n: 10, dias: 5, s: {prs: [1], intensity: 7}}));
ok('Tras un récord, con 10 entrenos y 30 días: sí', toca({n: 10, dias: 30, s: {prs: [1], intensity: 7}}) === 'record');
ok('Sin récord ni racha redonda: no', !toca({n: 10, dias: 30, s: {prs: [], intensity: 7}}));
ok('Si el entreno fue muy duro (9/10): no', !toca({n: 10, dias: 30, s: {prs: [1], intensity: 9}}));
ok('Si hubo dolor: no', !toca({n: 10, dias: 30, s: {prs: [1], intensity: 6, dolor: true}}));
ok('Si se pidió hace 30 días: no', !toca({n: 10, dias: 60, v: {ult: ahora - 30 * D}, s: {prs: [1], intensity: 7}}));
ok('Si ya se pidió 3 veces este año: no', !toca({n: 10, dias: 300, v: {ult: ahora - 130 * D, veces: [ahora - 300 * D, ahora - 250 * D, ahora - 130 * D]}, s: {prs: [1]}}));
ok('Hace 59 días: no', !toca({n: 10, dias: 90, v: {ult: ahora - 59 * D}, s: {prs: [1], intensity: 7}}));
ok('Pasados 61 días: sí', toca({n: 10, dias: 90, v: {ult: ahora - 61 * D}, s: {prs: [1], intensity: 7}}) === 'record');
ok('Entreno número 5: sí, una sola vez', toca({n: 5, dias: 20, s: {prs: [], intensity: 7}}) === 'quinto' && !toca({n: 5, dias: 20, v: {quinto: 1}, s: {prs: [], intensity: 7}}));
ok('Entreno número 5 muy duro: no', !toca({n: 5, dias: 20, s: {prs: [], intensity: 9}}));
ok('Pasados 120 días desde la última vez: sí', toca({n: 10, dias: 300, v: {ult: ahora - 130 * D, veces: [ahora - 130 * D]}, s: {prs: [1]}}) === 'record');
// 2.0 (Eddy, 24 dic): agua, comidas y ayuno
const hab = (cod, v = {}) => w.eval(`(()=>{ const D=864e5, h=Date.now(); S.sessions=[]; S.profile=Object.assign(S.profile||{},{age:30,height:178,weight:80,sex:'h'}); S.settings.valora=${JSON.stringify(v)}; const n=nut(); n.water={}; n.diario={}; n.fast.history=[]; n.fast.active=null; S.settings.aguaMeta=2000; const k=i=>dayKey(h-i*D); ${cod}; return PF_valoracionHabito(); })()`);
const agua = (n, ml = 6000) => `for (let i=0;i<${n};i++) n.water[k(i)]=${ml};`, comida = (n, c = 2) => `for (let i=0;i<${n};i++) n.diario[k(i)]=Array.from({length:${c}},(_,j)=>({id:'x'+i+j,fid:'09003',gr:100,t:h-i*D,k:50,p:1,c:10,g:0}));`;
const ayuno = (o = {}) => `for (let i=3;i>=1;i--) n.fast.history.push({start:h-(i*3+8)*D,end:h-(i*3+8)*D+16.2*36e5,goalH:16,ok:true}); n.fast.history.push(Object.assign({start:h-16.2*36e5-3*6e4,end:h-3*6e4,goalH:16,ok:true},${JSON.stringify(o)}));`;
ok('Una semana entera con la meta de agua: sí, una vez', hab(agua(7)) === 'agua' && !hab(agua(7), {agua: 1}));
ok('Seis días de agua o un día corto: no', !hab(agua(6)) && !hab(agua(7) + 'n.water[k(3)]=300;'));
ok('Una semana entera de comidas apuntadas: sí', hab(comida(7)) === 'comida' && !hab(comida(6)) && !hab(comida(7, 1)));
ok('Un ayuno de 16 h terminado: sí', hab(ayuno()) === 'ayuno', hab(ayuno()));
ok('Un ayuno de 23 h: no se celebra pidiendo nada', !hab(ayuno({goalH: 23})));
ok('Un ayuno sin llegar a la meta, o que sentó mal: no', !hab(ayuno({ok: false})) && !hab(ayuno({s: {a: 1}})) && !hab(ayuno({s: {e: 1}})));
ok('Con peso bajo no se pide tras un ayuno', !hab(ayuno() + 'S.profile.weight=48; S.measures=[{id:"m",date:h,peso:48}];'));
ok('Pedida hace 30 días o ya 3 este año: no', !hab(agua(7), {ult: ahora - 30 * D}) && !hab(agua(7), {ult: ahora - 70 * D, veces: [ahora - 300 * D, ahora - 200 * D, ahora - 70 * D]}));
ok('Tras tocar «Me siento mal»: no', (w.eval('A.fastUnwell(); while(MODALS.length) closeModal();'), !hab(ayuno())));
// el botón de Ajustes › Acerca de
for (const l of ['es', 'en', 'pt']) { const t = w.eval(`(()=>{ A.setLang('${l}'); MODALS.length=0; LAYERS.length=0; openLayer('ajGrupo',{g:'acerca'}); return document.getElementById('layers').textContent; })()`); ok(`Ajustes › Acerca de tiene el botón (${l})`, {es: /Valorar PandarIA Fit.*Tus estrellas y tu comentario/s, en: /Rate PandarIA Fit.*Your stars/s, pt: /Avaliar o PandarIA Fit.*Suas estrelas/s}[l].test(t), t.slice(0, 200)); }
w.eval(`window.__u=[]; window.__pfAbrir=u=>__u.push(u); S.settings.valora={}; A.valorarApp()`); ok('El botón abre la ficha de Google Play y no se vuelve a pedir en 60 días', w.__u[0] === 'https://play.google.com/store/apps/details?id=com.pandaria.fit' && w.eval('S.settings.valora.ult>0'), w.__u.join());
ok('Sin errores de JavaScript', !errs.length, errs.join(' | '));
console.log(mal ? `\n✗ ${mal} fallo(s)` : '\n✓ Todo correcto');
setTimeout(() => process.exit(mal ? 1 : 0), 50);
