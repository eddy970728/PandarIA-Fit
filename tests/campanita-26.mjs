// 2.0 (Eddy, 26 dic) · La campanita: avisos y consejos de Nutrición, Agua y Ayuno en un botón de la cabecera
import { abrirApp } from './sim/app.mjs';
let mal=0,n=0; const ok=(t,c,d='')=>{ n++; if (!c){ mal++; console.log('✗ '+t+(d?' → '+String(d).slice(0,300):'')); } };
const a=await abrirApp({ t0: Date.UTC(2026, 11, 28, 15), seed: 26 }); const ev=a.ev, txt=q=>ev(`((document.querySelector('${q}')||{}).textContent||'').replace(/\\s+/g,' ').trim()`);
const ir=s=>{ ev(`closeAllLayers(); while(MODALS.length)closeModal(); TAB='nutricion'; NSEG='${s}'; NSUB='hoy'; render()`); a.avanzar(100); };
const base=(lang='es')=>ev(`S.settings.onboarded=true; S.settings.ui='completa'; S.settings.t1Visto=1; S.settings.lang='${lang}'; S.profile={name:'Ana',age:30,sex:'m',height:165,weight:62,fitness:'activo',injuries:[]}; S.settings.novVisto={}; nut().goal='mantener'; nut().fast=Object.assign(nut().fast||{},{screened:true,blocked:false,plan:'16:8',history:[],active:null}); window.isPremium=()=>true; save()`);
base(); ir('comida');
ok('Nutrición: solo el consejo, «1 novedad hoy», sin rojo', ev(`document.querySelector('#view .novbtn').title`)==='1 novedad hoy' && !ev(`!!document.querySelector('#view .novbtn.av')`), ev(`document.querySelector('#view .novbtn').title`));
ok('El botón va justo a la izquierda del carrito', ev(`document.querySelector('#view .novbtn').nextElementSibling.dataset.a`)==='compraAbrir');
ok('El consejo ya no está en la pantalla', !/CONSEJO NUTRICIONAL/.test(txt('#view')));
ev(`document.querySelector('#view .novbtn').click()`); a.avanzar(300);
ok('Al tocar se abre la pantalla con el consejo', /Novedades de hoy.*CONSEJO NUTRICIONAL DEL DÍA/.test(txt('#layers')), txt('#layers'));
ir('comida'); ok('Vista: sigue contando, pero sin resaltar', ev(`document.querySelector('#view .novbtn').title`)==='1 novedad hoy' && !ev(`!!document.querySelector('#view .novbtn.on')`));
ir('agua'); ok('Agua sin avisos: «Sin novedades»', ev(`document.querySelector('#view .novbtn').title`)==='Sin novedades');
ev(`document.querySelector('#view .novbtn').click()`); a.avanzar(300); ok('Y lo explica al tocar', /Hoy no hay novedades ni avisos.*A seguir mejorando/.test(txt('#layers')), txt('#layers'));
// avisos de salud
ev(`S.profile.weight=44; save()`); 
for (const s of ['comida','ayuno']){ ir(s); ok(s+': con bajo peso el botón sale en rojo', ev(`!!document.querySelector('#view .novbtn.av')`), txt('#view .hdr')); ev(`document.querySelector('#view .novbtn').click()`); a.avanzar(300); ok(s+': el aviso completo está dentro', /médico o nutricionista|no te propone déficit/.test(txt('#layers')), txt('#layers'));
  ir(s); ok(s+': ya visto sigue en rojo mientras siga siendo verdad', ev(`!!document.querySelector('#view .novbtn.av')`)); }
base(); for (const prem of [true,false]){ ev(`window.isPremium=()=>${prem}; nut().fast.active={start:Date.now()-75*3600000,target:16}`); ir('ayuno'); ok('Más de 72 h de ayuno, premium '+prem+': en rojo y dentro', ev(`!!document.querySelector('#view .novbtn.av')`) && /72 horas/.test(ev(`novLista('ayuno').map(x=>x.h).join()`)), txt('#view .hdr'));
  ev(`S.profile.weight=44`); ok('… y con bajo peso salen los dos avisos', ev(`novLista('ayuno').length`)===2 && /72 horas/.test(ev(`novLista('ayuno').map(x=>x.h).join()`))); ev(`S.profile.weight=62`); }
ev(`nut().fast.active=null`); ir('ayuno'); ok('Gratis: la invitación a Premium no cuenta como novedad y sigue en la pantalla', ev(`document.querySelector('#view .novbtn').title`)==='Sin novedades' && /avanzar en tu ayuno/.test(txt('#view')), ev(`document.querySelector('#view .novbtn').title`));
base(); ev(`S.profile.salud=Object.assign({},S.profile.salud,{corazon:true}); S.settings.salud=S.profile.salud; save()`); if (ev(`!!saludPerfil().corazon`)){ ir('agua'); ok('Agua con enfermedad del corazón: en rojo y dentro', ev(`!!document.querySelector('#view .novbtn.av')`) && /corazón o del riñón/.test(ev(`novLista('agua').map(x=>x.h).join()`))); } else console.log('(corazón: el perfil se guarda en otro sitio)');
for (const [l,uno,cero,nada] of [['en','1 update today','Nothing new','Keep improving'],['pt','1 novidade hoje','Sem novidades','Continue melhorando']]){ base(l); ir('agua'); ok(l+': sin novedades', ev(`document.querySelector('#view .novbtn').title`)===cero, ev(`document.querySelector('#view .novbtn').title`)); ev(`document.querySelector('#view .novbtn').click()`); a.avanzar(200); ok(l+': texto vacío', new RegExp(nada).test(txt('#layers')), txt('#layers'));
  ev(`S.profile.weight=44`); ir('comida'); ok(l+': un aviso', ev(`document.querySelector('#view .novbtn').title`)===uno && ev(`!!document.querySelector('#view .novbtn.av')`), ev(`document.querySelector('#view .novbtn').title`)); }
// Eddy, 30 dic: comer muy poco varios días o tener un peso demasiado bajo sale también a la vista en Nutrición › Hoy, gratis y en 3 idiomas; nada más sale ahí
const vista=()=>ev(`[...document.querySelectorAll('#view .card')].filter(x=>(x.getAttribute('style')||'').includes('--bad')&&x.querySelector('[data-v="seguridad.peso_bajo"]')).length`);
const come=k=>ev(`nut(); S.nutri.diario={}; for (let i=1;i<=7;i++) S.nutri.diario[diaMenos(i)]=[1,2,3].map(j=>({n:'x',id:'p'+i+j,k:${k},p:20,c:40,g:8,m:'almuerzo'})); save()`);
for (const l of ['es','en','pt']) for (const prem of [true,false]){ const q=l+(prem?' Premium':' gratis'); base(l); ev(`window.isPremium=()=>${prem}`);
  come(600); ir('comida'); ok(q+': con peso y comida normales no sale', vista()===0, vista());
  come(250); ir('comida'); ok(q+': comiendo muy poco sale una vez', vista()===1, ev(`JSON.stringify(riesgoPeso())`)); ok(q+': y sigue en la campanita', ev(`!!document.querySelector('#view .novbtn.av')`));
  ev(`A.nsub('recetas')`); a.avanzar(100); ok(q+': no sale en Recetas', vista()===0); ir('agua'); ok(q+': ni en Agua', vista()===0);
  come(600); ev(`S.profile.weight=44; save()`); ir('comida'); ok(q+': con peso demasiado bajo sale una vez', vista()===1); ok(q+': sin «undefined» ni NaN', !/undefined|NaN/.test(txt('#view')));
  ev(`S.nutri.habitos=true; save()`); ir('comida'); ok(q+': en modo hábitos sale sin cifras', vista()===1 && !/\d/.test(ev(`(document.querySelector('#view .card [data-v="seguridad.peso_bajo"]').closest('.card').querySelector('.grow').firstChild||{}).textContent||''`))); ev(`S.nutri.habitos=false; S.nutri.diario={}; A.nsub('hoy')`); }
console.log(mal?`${mal} de ${n} mal`:`✓ Todo correcto (${n})`); process.exit(mal?1:0);
