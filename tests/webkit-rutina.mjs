// 30 dic 2026: WebKit (Linux) se cierra al abrir una rutina: ¿en qué condiciones?
import { abre } from './apoyo-pantalla.mjs';
const prueba=async(n,w,h,t,antes,luego)=>{ const {p,fin}=await abre({motor:process.argv[2]||''}); let c=0; p.on('crash',()=>c=1); try{ await p.setViewportSize({width:w,height:h}); await p.evaluate(t=>{A.setTexto(t); S.settings.t1Visto=1;},t); if (antes) await p.evaluate(antes); await p.waitForTimeout(400); await p.evaluate(luego||(()=>{ A.tab('rutinas'); document.querySelector('#view [data-a="openRoutine"]').click(); })); await p.waitForTimeout(3000); await p.evaluate(()=>1); }catch(e){ c=c||String(e.message).slice(0,120); } console.log((c?'CIERRA ':'bien   ')+n+(c&&c!==1?' '+c:'')); await fin().catch(()=>{}); };
const abreR=()=>openLayer('routine',{id:S.routines[0].id}), M=+process.env.VECES||6; const CASOS=[
 ['control: quieta en Rutinas',null,()=>A.tab('rutinas')],
 ['control: otra pantalla (Ajustes)',null,()=>A.tab('ajustes')],
 ['rutina',null,abreR],
 ['rutina, animaciones apagadas',()=>{ S.settings.anim=false; applyA11y(); },abreR],
 ['rutina, sin CSS animado',()=>{ const s=document.createElement('style'); s.textContent='*,*::before,*::after{animation:none!important;transition:none!important}'; document.head.appendChild(s); },abreR],
 ['rutina, sin desenfoques',()=>{ const s=document.createElement('style'); s.textContent='*,*::before,*::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;filter:none!important}'; document.head.appendChild(s); },abreR],
 ['rutina, sin figuras',()=>{ window.exAnim=()=>''; },abreR]];
for (let v=0;v<M;v++) for (const [n,a,l] of CASOS) await prueba(n,390,844,'n',a,l);
process.exit(0);
