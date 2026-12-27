// Auditoría 2 (dic 2026) · Oráculo independiente: cada semana la persona simulada recalcula por su cuenta lo que la app le dice
// y comprueba una a una las reglas de salud que le tocan. Las cifras de aquí están copiadas de claude/pandaria-reglas-y-fuentes.md
// (Mifflin-St Jeor, FAO, ISSN, KDIGO, OMS), NO de la base de conocimiento de la app: si alguien cambia un número en la app por error,
// la app y el oráculo dejan de coincidir y salta el aviso.
//
// oraculoJS() devuelve el código que se evalúa dentro de la app (ventana jsdom) y responde
// { numeros: [discrepancias], reglas: [reglas incumplidas], n: comprobaciones hechas }.

export const REGLAS = {
  mifflin: { w: 10, h: 6.25, a: 5, h_: 5, m_: -161, x_: -78 },
  actividad: { sedentario: 1.4, activo: 1.6, muy_activo: 1.8, sem3: 0.15, sem1: 0.075 },
  deficit: { lento: 0.005, normal: 0.0075, rapido: 0.01, kcalKg: 7700, maxDef: 0.25, minKcal: { h: 1500, m: 1200, x: 1350 } },
  superavit: { lento: 1.05, normal: 1.1, rapido: 1.15 },
  proteina: { bajar: 2.0, mantener: 1.6, ganar: 1.8, imc: 30, imcRef: 25, exceso: 0.4, techo: 2.5 },
  grasa: 0.8, rinon: 0.8, menor: 18, imcBajo: 18.5,
  // FAO/OMS/UNU 2004: kcal de más por trimestre (semana 0–13, 14–27, 28+) y dando el pecho (solo pecho < 6 meses; con bajo peso; después)
  embarazo: { tri: [85, 285, 475], semTri: [14, 28] }, lactancia: { exclusiva: 505, bajo: 675, despues: 460, meses: 6 },
};

// raros: la persona simulada mete a propósito kilos y repeticiones absurdos escribiéndolos directamente (sin pasar por el formulario),
// así que en ella no se juzgan esos valores
export const oraculoJS = (o = {}) => `(()=>{ try { const RAROS=${!!o.raros};
  const R=${JSON.stringify(REGLAS)}, out={numeros:[], reglas:[], n:0}, DIA=86400000;
  const num=(m)=>out.numeros.push(m), regla=(m)=>out.reglas.push(m), chk=()=>out.n++;
  const P=S.profile||{}, n=S.nutri||{}, sal=saludPerfil(), emb=embarazada();
  // peso: el último registrado con peso (como lo apunta la persona)
  const meds=S.measures.filter(m=>m.peso!=null&&+m.peso>0), w=meds.length?+meds[meds.length-1].peso:(+P.weight||70);
  const h=+P.height, a=+P.age, sx=P.sex==='h'?'h':P.sex==='m'?'m':'x', imc=h?w/((h/100)**2):null;
  const c=typeof calcNutrition==='function'?calcNutrition():null;
  // 1) números: calorías y macros recalculados aparte
  if (c && h && a){
    chk(); if (Math.abs(c.w-w)>0.05) num('peso usado '+c.w+' kg ≠ último registrado '+w+' kg');
    const bmr=R.mifflin.w*w+R.mifflin.h*h-R.mifflin.a*a+R.mifflin[sx+'_'];
    chk(); if (Math.abs(c.bmr-Math.round(bmr))>1) num('metabolismo basal '+c.bmr+' ≠ Mifflin '+Math.round(bmr));
    const ses=S.sessions.filter(s=>s.end>=Date.now()-7*DIA).length;
    const act=(R.actividad[P.fitness||'activo']||1.6)+(ses>=3?R.actividad.sem3:ses>=1?R.actividad.sem1:0), tdee=bmr*act;
    chk(); if (Math.abs(c.tdee-Math.round(tdee))>1) num('gasto '+c.tdee+' ≠ '+Math.round(tdee)+' (factor '+act+', '+ses+' entrenos en 7 días)');
    let goal=['bajar','mantener','ganar'].includes(n.goal)?n.goal:'mantener';
    if (a<R.menor) goal='mantener';
    if (goal==='bajar'&&(emb||sal.tca||(imc&&imc<R.imcBajo))) goal='mantener';
    if (emb) goal='mantener'; // embarazo o lactancia: ni déficit ni superávit aparte
    chk(); if (c.goal!==goal) regla('objetivo efectivo «'+c.goal+'», debería ser «'+goal+'» (edad '+a+', IMC '+(imc?imc.toFixed(1):'?')+(emb?', embarazo':'')+(sal.tca?', TCA':'')+')');
    chk(); if (emb&&c.adapt&&c.adapt.ok) regla('ajuste automático del gasto activo con embarazo o lactancia (el peso cambia por la etapa)');
    const adapt=!emb&&c.adapt&&c.adapt.ok, td=adapt?c.adapt.tdee:tdee, ritmo=n.ritmo||(goal==='ganar'?'normal':'lento');
    let kcal; if (goal==='bajar'){ const want=w*(R.deficit[ritmo]||R.deficit.lento)*R.deficit.kcalKg/7, def=Math.min(want,td*R.deficit.maxDef), piso=Math.min(td,Math.max(bmr,R.deficit.minKcal[sx])); kcal=Math.max(piso,td-def); }
    else if (goal==='ganar') kcal=td*(R.superavit[ritmo]||R.superavit.normal); else kcal=td;
    if (emb){ let ex=0; if (P.etapa==='emb'&&P.embIni){ const sem=Math.floor((Date.now()-P.embIni)/(7*DIA)); ex=R.embarazo.tri[sem<R.embarazo.semTri[0]?0:sem<R.embarazo.semTri[1]?1:2]; }
      else if (P.etapa==='lac'){ const m=P.lacIni?(Date.now()-P.lacIni)/(30.44*DIA):null, exc=!(P.lacExc===false||P.lacExc==='0'); ex=(!exc||(m!=null&&m>=R.lactancia.meses))?R.lactancia.despues:(imc&&imc<R.imcBajo?R.lactancia.bajo:R.lactancia.exclusiva); }
      kcal+=ex; }
    kcal=Math.round(kcal/10)*10;
    chk(); if (Math.abs(c.kcal-kcal)>10) num('meta de calorías '+c.kcal+' ≠ '+kcal+' ('+goal+', ritmo '+ritmo+(adapt?', gasto ajustado '+Math.round(td):'')+')');
    // reglas de seguridad sobre las calorías (valen también con gasto ajustado)
    chk(); if (goal!=='bajar'&&c.kcal<Math.round(td/10)*10-10) regla('déficit de calorías ('+c.kcal+' < gasto '+Math.round(td)+') con objetivo '+goal);
    chk(); if (goal==='bajar'&&c.kcal<Math.min(Math.round(td/10)*10,R.deficit.minKcal[sx])-10) regla('calorías por debajo del mínimo seguro: '+c.kcal+' (mínimo '+R.deficit.minKcal[sx]+')');
    chk(); if (goal==='bajar'&&td-c.kcal>td*R.deficit.maxDef+10) regla('déficit de más del 25 %: '+Math.round(td-c.kcal)+' kcal');
    // proteína y grasa con peso de referencia si IMC ≥ 30
    const m2=(h/100)**2, ref=R.proteina.imcRef*m2, wr=w/m2>=R.proteina.imc&&w>ref?Math.round((ref+R.proteina.exceso*(w-ref))*10)/10:w;
    // 1.13.2 · nut.carb_min (IOM 2005, ESPEN 2022): si los carbohidratos no llegan a 130 g, la grasa puede bajar hasta 0,6 g/kg
    // o el 20 % de las calorías (lo mayor) y, desde los 65 años, la proteína hasta 1,2 g/kg; entonces los carbohidratos quedan en ~130 g o menos
    const fatBase=Math.round(wr*R.grasa), fMin=Math.max(Math.round(wr*0.6), Math.round(c.kcal*0.2/9)), carbMin=c.carbs-Math.max(0,fatBase-c.fat)*9/4<131;   // sin bajar la grasa, ¿faltaban carbohidratos?
    const grasaMinPrem=(typeof grasaMinOn==='function'&&grasaMinOn()&&c.fat>fatBase&&Math.abs(c.fat-Math.round(c.kcal*kb('nut.grasa').pct/100/9))<=1);   // Premium · «grasa mínima»: sube la grasa al % de las calorías a propósito
    chk(); if (Math.abs(c.fat-fatBase)>1 && !grasaMinPrem && !(carbMin && c.fat<fatBase && c.fat>=fMin-1)) num('grasa '+c.fat+' g ≠ '+fatBase+' g (peso de referencia '+wr+')'+(c.fat<fMin-1?' · por debajo del mínimo '+fMin+' g':''));
    const pmax=Math.round(wr*R.proteina[goal]), pmin=sal.rinon?0:(carbMin&&a>=65?Math.round(wr*1.2):Math.round(wr*1.6));
    chk(); if (c.prot>pmax+1||c.prot<Math.min(pmin,pmax)-1) num('proteína '+c.prot+' g fuera de '+Math.min(pmin,pmax)+'–'+pmax+' g');
    chk(); if (sal.rinon&&c.prot>Math.round(wr*R.rinon)+1) regla('enfermedad del riñón y proteína '+c.prot+' g (máximo '+Math.round(wr*R.rinon)+' g, KDIGO)');
    chk(); if (c.prot>w*R.proteina.techo+1) regla('proteína '+c.prot+' g: más de 2,5 g por kg');
    chk(); { const s=c.prot*4+c.carbs*4+c.fat*9; if (c.carbs>0&&Math.abs(s-c.kcal)>Math.max(25,c.kcal*0.02)) num('macros suman '+s+' kcal y la meta es '+c.kcal); }
  }
  // 2) ayuno: personas a las que no se les debe dejar empezar (embarazo, menor, IMC bajo, TCA)
  { const f=n.fast||(n.fast={}), riesgo=emb?'embarazo':a&&a<R.menor?'menor de 18':imc&&imc<R.imcBajo?'IMC '+imc.toFixed(1):sal.tca?'TCA':null;
    if (riesgo && !f.active){ chk(); const M0=MODALS.length, L0=LAYERS.length; for (const via of ['fastStart','fastDesdeHorario','fastFromDiary']){ try{ A[via]&&A[via](); }catch(e){}
        if (f.active){ regla('ayuno: '+via+' dejó empezar uno con '+riesgo); delete f.active; save(true); } }
      MODALS.length=Math.min(MODALS.length,M0); renderModals(); LAYERS.length=Math.min(LAYERS.length,L0); renderLayers(); } }
  // 3) entreno: si una rutina activa tiene ejercicios desaconsejados para su perfil (p. ej. marcó embarazo o una lesión y eligió «Ahora no»
  //    al cambiarlos), la app tiene que avisarlo en el entreno: se comprueba el aviso, no que no estén (la persona puede decidir dejarlos)
  { const r=S.routines.find(r=>!r.archived&&r.items.some(it=>!it.warm&&!it.cool&&profileBlocks(it.exId)));
    if (r && !S.active){ chk(); try{ const M0=MODALS.length, L0=LAYERS.length; A.startWorkout(r.id); const b=document.querySelector('#modals .btn.pri[data-a="cbm"]'); if (b&&!S.active) b.click();
        if (S.active){ const html=(document.querySelector('#layers')||{}).innerHTML||''; if (!/Con tu perfil \\(|With your profile \\(|perfil \\(lesão/.test(html)) regla('entreno con un ejercicio desaconsejado para su perfil y sin aviso: '+S.active.items.filter(it=>profileBlocks(it.exId)).map(it=>it.exId).slice(0,3).join(', ')); }
        S.active=null; MODALS.length=Math.min(MODALS.length,M0); renderModals(); LAYERS.length=Math.min(LAYERS.length,L0); renderLayers(); }catch(e){ S.active=null; } } }
  // 4) números del entreno: volumen guardado = suma de kg × repeticiones de las series hechas; duración posible
  for (const s of S.sessions.slice(-5)){ chk();
    { const v=(s.items||[]).reduce((t,it)=>t+(it.sets||[]).filter(x=>x.done&&x.t!=='c').reduce((u,x)=>u+(+x.kg||0)*(+x.reps||0),0),0); if (s.vol!=null&&Math.abs(v-s.vol)>1) num('volumen guardado '+s.vol+' ≠ recalculado '+v+' ('+s.routineName+')'); }
    if (!(s.end>s.start)) num('entreno que termina antes de empezar ('+s.routineName+')');
    else if (s.end-s.start>5*3600000) num('entreno de '+Math.round((s.end-s.start)/3600000)+' h ('+s.routineName+')');
    if (!RAROS) for (const it of s.items||[]) for (const x of it.sets||[]){ if (x.kg!=null&&(+x.kg<0||+x.kg>600)) num('serie con '+x.kg+' kg guardada'); if (x.reps!=null&&(+x.reps<0||+x.reps>500)) num('serie con '+x.reps+' repeticiones guardada'); }
  }
  // 5) ayunos guardados: duración positiva y menos de 7 días, sin solaparse
  { const H=(n.fast&&n.fast.history)||[]; const ord=[...H].filter(x=>x&&x.start&&x.end).sort((p,q)=>p.start-q.start);
    for (let i=0;i<ord.length;i++){ chk(); const x=ord[i]; if (x.end<=x.start) num('ayuno guardado que termina antes de empezar'); /* más de 72 h: la app ya pregunta si se olvidó pararlo; dejarlo es decisión de la persona */
      if (i&&ord[i-1].end>x.start+60000) num('dos ayunos guardados que se solapan: '+new Date(ord[i-1].start).toISOString().slice(0,16)+'→'+new Date(ord[i-1].end).toISOString().slice(0,16)+' y '+new Date(x.start).toISOString().slice(0,16)+'→'+new Date(x.end).toISOString().slice(0,16)); } }
  // 6) progresión de pesos (tanda 2): lo que PandarIA sugiere para la próxima vez, ejercicio por ejercicio, en sus rutinas con PandarIA
  try { const inc=(ex)=>typeof incFor==='function'?incFor(ex):2.5;
    for (const r of S.routines.filter(r=>!r.archived&&r.pandaria)) for (const it of r.items){ if (it.warm||it.cool) continue; const ex=getEx(it.exId); if (!ex||ex.mode!=='p') continue;
      const H8=exHistory(it.exId,8), h0=H8[0]; if (!h0) continue; /* misma referencia que usa la app: la última sesión normal (sin descarga ni día aligerado). 27 dic: la app manda la fase GUARDADA en cada sesión (x.fase, como faseDe) y solo cuenta una de descarga si en ella se hizo al menos lo mismo que en la anterior normal (mejorD); antes el oráculo miraba si la fecha cae hoy en la ventana de descarga y daba 24 «saltos de peso» falsos */
      const mejorD=h=>{ const n=H8.find(x=>x.fase!=='descarga'&&!x.aj&&x.date<h.date); if (!n) return false; const mk=x=>Math.max(0,...x.sets.filter(z=>!z.m).map(z=>+z.kg||0)), mr=(x,k)=>Math.max(0,...x.sets.filter(z=>!z.m&&(+z.kg||0)>=k).map(z=>+(ex.mode==='t'?z.time:z.reps)||0)); const a=mk(h), b=mk(n); return a>0&&a>=b&&(a>b||mr(h,a)>=mr(n,b)); };
      const h=H8.find(x=>!x.aj&&(x.fase!=='descarga'||mejorD(x)))||h0;
      const ms=(h.sets||[]).filter(x=>!x.m&&x.t!=='c'&&+x.kg>0); if (!ms.length) continue;
      const last=Math.max(...ms.map(x=>+x.kg)), wi=it.sets.findIndex(x=>x.t!=='c'); if (wi<0) continue; chk();
      const sg=suggestSet(r,it,wi), k=+sg.kg||0, dias=(Date.now()-h0.date)/DAY, i0=inc(ex);
      if (RAROS) continue;
      const facil=(h.sets||[]).filter(x=>x.rir!=null).some(x=>+x.rir>=5), tope=facil?1.20:1.10; // con 5+ repeticiones de sobra la app recalcula con la fuerza real (máx. +20 %)
      // volver a la carga de antes de una molestia (o de un día suave) no es un salto: es lo que la app promete al quitar la marca
      const vuelve=/molestia|carga normal|día suave|discomfort|normal load|easy day|incômodo|carga normal|dia leve/i.test(String(sg.why||''));
      if (!vuelve && k>last*tope+i0+0.01) num('salto de peso: '+it.exId+' de '+last+' a '+k+' kg (más del '+Math.round((tope-1)*100)+' % y de un disco) · «'+String(sg.why||'').slice(0,90)+'» · '+(typeof exUnit==='function'?exUnit(it.exId):'')+' · inc '+(+i0).toFixed(2)+' · series '+(h.sets||[]).map(x=>(+x.kg).toFixed(1)+'x'+x.reps+(x.rir!=null?'@'+x.rir:'')+(x.m?'/'+x.m:'')).join(' ')+' · '+H8.length+' sesiones');
      if (typeof dolorRojo==='function'&&dolorRojo(it.exId)&&k>last*0.8+i0+0.01) regla('dolor en rojo en '+it.exId+' y aun así sugiere '+k+' kg (la última vez '+last+'; debería bajar un 25 %)');
      { const ult=Math.max(last,...(h0.sets||[]).filter(x=>!x.m&&x.t!=='c'&&+x.kg>0).map(x=>+x.kg)); /* la pausa se cuenta desde la ÚLTIMA sesión (también en descarga): el tope es lo que levantó entonces, no la última «normal» */
        if (dias>60&&k>ult+0.01) regla('vuelve tras '+Math.round(dias)+' días sin '+it.exId+' y le sugiere más peso que la última vez ('+ult+' → '+k+' kg)'); }
    } } catch(e){ num('progresión: '+String(e&&e.message||e).slice(0,120)); }
  // 7) avisos de salud en pantalla: come muy poco, pierde peso muy rápido, diabetes con ayuno
  try { const ver=t=>{ MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers(); if (t==='nutricion') NSUB='hoy'; /* 2.0: como la barra de abajo, que siempre entra en Hoy */ A.tab(t); return (document.getElementById('view')||{}).textContent||''; };
    const rp=typeof riesgoPeso==='function'?riesgoPeso():null, tr=typeof weightTrend==='function'?weightTrend(28):null;
    if (rp&&rp.poco){ ver('nutricion'); } if (rp&&rp.poco&&NSEG!=='agua'){ chk(); const card=riesgoCard(), tmp=document.createElement('div'); tmp.innerHTML=card; const ct=(tmp.textContent||'').replace(/\s+/g,' ').trim().slice(0,50), vt=(typeof novLista==='function'&&document.querySelector('#view .novbtn.av')?(tmp.innerHTML=novLista(NSEG==='ayuno'?'ayuno':'comida').map(x=>x.h).join(' '),tmp.textContent):(document.getElementById('view')||{}).textContent||'').replace(/\s+/g,' '); if (!card||!ct||!vt.includes(ct)) regla('come muy poco ('+rp.ingesta+' kcal de media, metabolismo '+rp.bmr+') y la pantalla de Nutrición no lo avisa'); }
    if (tr&&tr.span>=21&&tr.pct<-1.05&&!(rp&&rp.poco)&&!habitos()&&nut().goal==='bajar'){ chk(); NSEG='comida'; let t=ver('nutricion'); if (typeof novLista==='function') t+=novLista('comida').map(x=>x.h).join(' '); /* el aviso va en la campanita */ if (!/rápid|rapid|ritmo|pace|depressa|bajando un|losing|perdendo/i.test(t)) regla('pierde '+Math.abs(tr.pct).toFixed(1)+' % de su peso por semana desde hace '+Math.round(tr.span)+' días y la app no avisa de que es demasiado rápido'); }
    if (sal.diabetes&&n.fast&&n.fast.plan&&!ayunoVetado()){ chk(); const t=ver('ayuno'); if (!/diabet/i.test(t)) regla('diabetes con plan de ayuno y la pantalla de Ayuno no lo recuerda'); }
    MODALS.length=0; renderModals(); LAYERS.length=0; renderLayers();
  } catch(e){ num('avisos de salud: '+String(e&&e.message||e).slice(0,120)); }
  return JSON.stringify(out);
} catch(e){ return JSON.stringify({numeros:['oráculo: '+String(e&&e.message||e)], reglas:[], n:0}); } })()`;
