// 30 dic 2026: WebKit (Linux) se cierra al abrir una rutina: ¿en qué condiciones?
import { abre } from './apoyo-pantalla.mjs';
const prueba=async(n,w,h,t,antes,luego)=>{ const {p,fin}=await abre({motor:process.argv[2]||''}); let c=0; p.on('crash',()=>c=1); try{ await p.setViewportSize({width:w,height:h}); await p.evaluate(t=>{A.setTexto(t); S.settings.t1Visto=1;},t); if (antes) await p.evaluate(antes); await p.waitForTimeout(400); await p.evaluate(luego||(()=>{ A.tab('rutinas'); document.querySelector('#view [data-a="openRoutine"]').click(); })); await p.waitForTimeout(3000); await p.evaluate(()=>1); }catch(e){ c=c||String(e.message).slice(0,120); } console.log((c?'CIERRA ':'bien   ')+n+(c&&c!==1?' '+c:'')); await fin().catch(()=>{}); };
await prueba('vertical normal',390,844,'n'); await prueba('vertical grande',390,844,'g'); await prueba('vertical muy grande',390,844,'mg'); await prueba('pequeño muy grande',320,568,'mg'); await prueba('girado normal',800,360,'n'); await prueba('girado muy grande',800,360,'mg');
await prueba('girado mg, sin animar figuras',800,360,'mg',()=>{ window.startAnims=()=>{}; }); await prueba('girado mg, animaciones apagadas',800,360,'mg',()=>{ S.settings.anim=false; applyA11y(); });
await prueba('girado mg, por capa',800,360,'mg',null,()=>openLayer('routine',{id:S.routines[0].id}));
await prueba('girado mg, tres veces',800,360,'mg',null,async()=>{ for (let i=0;i<3;i++){ A.tab('rutinas'); document.querySelector('#view [data-a="openRoutine"]').click(); await new Promise(r=>setTimeout(r,700)); LAYERS.length=0; renderLayers(); } });
process.exit(0);
