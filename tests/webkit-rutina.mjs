// 30 dic 2026: WebKit (Linux) se cierra al abrir una rutina: ¿en qué condiciones?
import { abre } from './apoyo-pantalla.mjs';
const prueba=async(n,w,h,t,antes,luego)=>{ const {p,fin}=await abre({motor:process.argv[2]||''}); let c=0; p.on('crash',()=>c=1); try{ await p.setViewportSize({width:w,height:h}); await p.evaluate(t=>{A.setTexto(t); S.settings.t1Visto=1;},t); if (antes) await p.evaluate(antes); await p.waitForTimeout(400); await p.evaluate(luego||(()=>{ A.tab('rutinas'); document.querySelector('#view [data-a="openRoutine"]').click(); })); await p.waitForTimeout(3000); await p.evaluate(()=>1); }catch(e){ c=c||String(e.message).slice(0,120); } console.log((c?'CIERRA ':'bien   ')+n+(c&&c!==1?' '+c:'')); await fin().catch(()=>{}); };
const abreR=()=>openLayer('routine',{id:S.routines[0].id}), M=+process.env.VECES||20, css=x=>`(()=>{ const s=document.createElement('style'); s.textContent=${JSON.stringify(x)}; document.head.appendChild(s); })()`;
const AN='*,*::before,*::after{animation:none!important;transition:none!important}', BL='*,*::before,*::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;filter:none!important}';
const CASOS={
 ajustes:['control: Ajustes',null,()=>A.tab('ajustes')], capa:['control: otra capa (Explorar)',null,()=>A.openExplorar()], entreno:['control: ejercicio',null,()=>openLayer('exercise',{id:S.routines[0].items[0].exId,exId:S.routines[0].items[0].exId})],
 base:['rutina',null,abreR], ambos:['rutina, sin animación ni desenfoque',css(AN+BL),abreR], corta:['rutina de un ejercicio',()=>{ S.routines[0].items.length=1; },abreR],
 texto:['rutina, sin SVG ni imágenes',css('#layers svg,#layers img,#layers canvas{display:none!important}'),abreR], sinapp:['rutina, sin animar figuras (startAnims)',()=>{ window.startAnims=()=>{}; },abreR]};
const [n,a,l]=CASOS[process.env.CASO||'base']; for (let v=0;v<M;v++) await prueba(n,390,844,'n',a,l);
process.exit(0);
