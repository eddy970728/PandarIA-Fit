/* PandarIA Fit 2.0 · Ronda 3 (26 dic 2026): motor de las salidas con GPS (caminar, correr y bici).
   Solo cuentas: recibe puntos del teléfono y da distancia, ritmo, kilómetros, paradas y desnivel. No pide permisos, no dibuja y no envía nada.
   Todo el estado es un objeto normal (E) que se puede guardar con JSON y seguir después, por si el sistema cierra la app a mitad de la salida.
   punto: {t:ms, la, lo, ac:metros de precisión, v:m/s (sensor, −1 si no hay), al:altitud, bar:altura relativa del barómetro} */
(function(G){
'use strict';
// por actividad: vMax = velocidad imposible · vPara = por debajo está quieto · seg = segundos quieto para pausar · acel = cuánto puede cambiar la velocidad
const ACT={caminar:{vMax:4.5,vPara:.45,seg:8,acel:.6}, correr:{vMax:11,vPara:.75,seg:6,acel:.9}, bici:{vMax:30,vPara:.9,seg:6,acel:1.5}};
const K={acMax:40, hueco:12, salto:5, minPaso:.05, desBar:1.2, desGps:4, max:20000, km:1000};
const RAD=Math.PI/180, R=6371008.8;
function nueva(act,t,u){ return {v:1, u:u||K.km, act:ACT[act]?act:'correr', ini:t||Date.now(), t:0, o:null, k:null, d:0, est:0, mov:0, total:0, quieto:0, para:false, pausaT:0, paradas:[], km:[], kmT0:0, kmM0:0, kmS0:0, sub:0, baj:0, ref:null, srcAlt:null, p:[], malos:0, sep:[], n:0, vv:0, f:1, deu:0, z:null}; }
const aXY=(E,la,lo)=>[(lo-E.o[1])*RAD*R*Math.cos(E.o[0]*RAD),(la-E.o[0])*RAD*R];
const aLL=(E,x,y)=>[E.o[0]+y/R/RAD,E.o[1]+x/(R*Math.cos(E.o[0]*RAD))/RAD];
// Filtro de Kalman (posición y velocidad) en cada eje: quita el temblor sin recortar las curvas
function kIni(x,y,ac){ const v=ac*ac; return {x,y,vx:0,vy:0,a:v,b:0,c:4}; }
function kPred(k,dt,q){ k.x+=k.vx*dt; k.y+=k.vy*dt; const a=k.a+2*dt*k.b+dt*dt*k.c+q*dt*dt*dt/3, b=k.b+dt*k.c+q*dt*dt/2, c=k.c+q*dt; k.a=a; k.b=b; k.c=c; }
function kMide(k,x,y,r){ const s=k.a+r, g=k.a/s, h=k.b/s, dx=x-k.x, dy=y-k.y; k.x+=g*dx; k.y+=g*dy; k.vx+=h*dx; k.vy+=h*dy; const a=k.a, b=k.b; k.a=(1-g)*a; k.b=(1-g)*b; k.c-=h*b; }
// la rapidez del sensor (Doppler) es muy buena: ajusta el tamaño de la velocidad y deja el rumbo como está
function kRap(k,v){ const s=Math.hypot(k.vx,k.vy); if (s<.3) return; const f=1+(v/s-1)*.5; k.vx*=f; k.vy*=f; }
function altura(E,p){ const bar=p.bar!=null&&isFinite(p.bar), h=bar?p.bar:(p.al!=null&&isFinite(p.al)&&!(p.vac>12)?p.al:null); if (h==null) return; const s=bar?'bar':'gps';
  if (E.srcAlt==='bar'&&s==='gps') return; if (E.srcAlt!==s){ E.srcAlt=s; E.ref=h; E.hs=h; return; }
  E.hs+=(h-E.hs)*(bar?.5:ALF); const u=bar?K.desBar:UMB, d=E.hs-E.ref; if (d>=u){ E.sub+=d; E.ref=E.hs; } else if (d<=-u){ E.baj-=d; E.ref=E.hs; } }
function suma(E,d,ms,est){ if (!(d>0)) return; let queda=d; const d0=E.d;
  while (Math.floor((E.d+queda)/E.u+1e-9)>Math.floor(E.d/E.u+1e-9)){ const corte=(Math.floor(E.d/E.u+1e-9)+1)*E.u, a=corte-E.d; E.d=corte; queda-=a; const m=E.mov-ms*queda/d; E.km.push({s:Math.round((m-E.kmM0)/100)/10, sub:Math.round(E.sub-E.kmS0)}); E.kmM0=m; E.kmS0=E.sub; if (queda<=0) break; }
  E.d=d0+d; if (E.d%E.u>E.u-1e-6) E.d=Math.round(E.d); if (est) E.est+=d; }
function guarda(E,p,f){ const [la,lo]=aLL(E,E.k.x,E.k.y), u=E.p[E.p.length-1]; if (u&&!f&&p.t-u[0]<2500&&!0) return;
  E.p.push([p.t,Math.round(la*1e6)/1e6,Math.round(lo*1e6)/1e6,Math.round(E.d),E.hs==null?null:Math.round(E.hs*10)/10,f||0]);
  if (E.p.length>K.max) E.p=E.p.filter((x,i)=>x[5]||i%2===0); }
/* 27 dic 2026 · la rapidez del GPS sola no basta: con ruido suma de más (bolsillo, ciudad) y andando despacio marca cero.
   Dos comprobaciones: cada 30 s contra los pasos, y cada 200 m contra el sitio por donde se pasó. Lo que sobra se descuenta poco a poco (la distancia nunca baja) y lo que falta se suma. */
const W={t:30000, lado:200, tolC:.09, tolA:.12, tol:.17};
// metros que valen unos pasos: los del iPhone ya vienen en metros; si no, según altura y cadencia. k se aprende en tramos rectos con buena señal. Al trotar, sin haber aprendido aún, no se sabe
function dePasos(E,dz,ds,dm){ if (!(dz>0)||!(ds>0)) return 0; const c=dz/ds, k=c>2.25?'kr':'ka', a=E[k]; if (dm>0) return dm*(a?a[0]:1); const h=E.alto||1.68; if (k==='kr') return a?dz*h*a[0]:null; return dz*h*(.24+.1*Math.min(2.2,Math.max(1,c)))*(a?a[0]:1); }
const aprende=(E,q,x)=>{ const a=E[q]; E[q]=a?[a[0]+(x-a[0])*Math.max(.1,1/(a[1]+1)),a[1]+1]:[x,1]; };
const andando=(E,t)=>!!E.z&&E.act!=='bici'&&t-E.z.u<5000;
function ventana(E,t){ E.w={t,s:0,q:0,c:0,z:E.z?E.z.n:0,m:E.z?E.z.m:0}; }
function contra(E,t){ const w=E.w, z=E.z; if (!w||!z||E.act==='bici'||t-w.t<W.t) return; const ds=(t-w.t)/1000, dz=z.n-w.z, Z=dePasos(E,dz,ds,z.m-w.m);
  // señal limpia y sin ceros: el GPS manda y además enseña cuánto mide su paso
  const lim=limpia(E)&&w.q>=20&&w.c<=w.q*.05;
  if (lim&&dz>=20&&w.s>15){ const K=dz/ds>2.25?'kr':'ka', u=(z.m-w.m)>0?z.m-w.m:K==='kr'?dz*(E.alto||1.68):dePasos(Object.assign({},E,{ka:null}),dz,ds,0), x=w.s/(E.f||1)/u, ap=z.m>0; if (!E.sucia&&!aTrozos(E)&&(ap?x>.85&&x<1.17:x>.6&&x<(K==='kr'?1:1.3))){ aprende(E,K,x); E.f=1+((E.f||1)-1)*.5; ventana(E,t); return; } }
  if (Z>0&&dz>=12){ const c=dz/ds>2.25?E.kr:E.ka, to=c&&c[1]>1?W.tolC:z.m>0?W.tolA:W.tol; let B=w.s; if (w.s>Z*(1+to)&&!(aTrozos(E)&&w.s<Z*1.6)) B=Z*(1+to*.3); else if (w.s<Z*(1-to)) B=Z*(1-to*.3); if (B!==w.s){ E.deu=(E.deu||0)+B-w.s; if (w.s>5) E.f=Math.max(.45,Math.min(1.25,(E.f||1)*Math.sqrt(B/w.s))); } }
  ventana(E,t); }
// una rapidez que salta de un segundo a otro es ruido: entonces se confía más en el sitio
const limpia=E=>E.jv!=null&&E.jv<.05;
const tiembla=E=>(E.jv||0)>.12+.05*(E.vv||0)*(E.vv||0)/4;
// por donde se pasó: tramos rectos más largos que el temblor de la señal
function lugar(E,k,ac,t){ let l=E.l; if (!l){ E.l={x:k.x,y:k.y,p:0,s:0,t,a:ac,x0:k.x,y0:k.y,c:[k.x,k.x,k.y,k.y],z:E.z?E.z.n:0,m:E.z?E.z.m:0}; return; } l.a+=(ac-l.a)*.05; l.c=[Math.min(l.c[0],k.x),Math.max(l.c[1],k.x),Math.min(l.c[2],k.y),Math.max(l.c[3],k.y)]; const L=Math.hypot(k.x-l.x,k.y-l.y); if (L<Math.max(TR,ac*TM)) return; l.p+=L; l.x=k.x; l.y=k.y; if (l.p<Math.max(W.lado,l.a*14)) return;
  const ds=(t-l.t)/1000, dz=E.z?E.z.n-l.z:0, rec=Math.hypot(k.x-l.x0,k.y-l.y0)/l.p, ancho=Math.max(l.c[1]-l.c[0],l.c[3]-l.c[2]);
  if (ancho>60) E.sucia=l.s>l.p*1.2;
  if (dz>60&&E.act!=='bici'&&l.a<=14&&rec>.8){ const c=dz/ds, q=c>2.25?'kr':'ka', dm=E.z.m-l.m, u=dm>0?dm:q==='kr'?dz*(E.alto||1.68):dePasos(Object.assign({},E,{ka:null}),dz,ds,0), v=l.p*1.01/u; if (dm>0?v>.85&&v<1.17:v>.3&&v<1.3) aprende(E,q,v); }
  else if (!(dz>60)&&ancho>60&&l.s>l.p*(tiembla(E)?1.12:limpia(E)?1.6:1.32)+l.a*.5){ const B=l.p*(tiembla(E)?1.04:1.12); E.deu=(E.deu||0)+B-l.s; E.f=Math.max(.45,Math.min(1.25,(E.f||1)*Math.pow(B/l.s,.8))); }
  E.l=null; lugar(E,k,ac,t); }
/* 28 dic 2026 (Eddy, A16: 8 % de más) · una rapidez suave pero siempre alta engaña a todo lo anterior: parece señal limpia y hasta le enseña un paso demasiado largo.
   Lo único que no se hincha es el sitio: en los tramos rectos largos, lo sumado tiene que ser lo que hay de punta a punta. De todos juntos sale una escala (g) para la salida entera; con pocos tramos o mala señal casi no se mueve, y con señal buena se queda en 1. */
function cuerda(E,k,ac,d){ const b=E.cb; if (!b){ E.cb={x:k.x,y:k.y,u:k.x,w:k.y,p:0,s:0,a:ac}; return; } b.s+=d; b.a+=(ac-b.a)*.1; const q=Math.hypot(k.x-b.u,k.y-b.w); if (q>=CU.sub){ b.p+=q; b.u=k.x; b.w=k.y; } const L=Math.hypot(k.x-b.x,k.y-b.y);
  if (b.s<Math.max(CU.min,b.a*CU.pr)&&L<Math.max(CU.min,b.a*CU.pr)) return; const p=b.p+Math.hypot(k.x-b.u,k.y-b.w); E.cb=null; cuerda(E,k,ac,0); if (!(p>0)||L/p<CU.rec||L<CU.min*.6) return;
  const c=E.cu||(E.cu={L:0,S:0,v:0,n:0}); c.L+=L; c.S+=b.s; c.v+=b.a*b.a*CU.err; c.n++; if (c.n<CU.n||c.L<CU.lar) return; const x=c.L*CU.cur/c.S-1, se=Math.sqrt(c.v)/c.L, u=(E.act==='correr'?CU.kr:CU.k)*se+CU.base, m=Math.abs(x)*Math.max(0,Math.min(1,(Math.abs(x)-u)/u/CU.w)), g=Math.max(.8,Math.min(1.2,1+Math.sign(x)*m)), g0=E.g||1; E.gd=(E.gd||0)+(g-g0)*(E.sA||0); E.g=g; }
const CU={sub:22,min:60,pr:9,rec:.97,err:1.2,n:8,lar:600,cur:1.006,k:1.3,base:.005,w:.6,kr:2.2};
/* 29 dic 2026 (Eddy, A16: 9 % de menos en 3 km) · con el teléfono en el bolsillo, la rapidez del A16 falta en uno de cada cinco puntos y el resto se queda un tercio corta. Como es suave, parecía señal limpia y enseñaba un paso demasiado corto: nada la levantaba.
   Entonces manda el sitio: la media de cada 15 s quita el temblor, y cada 300 m lo sumado se ajusta a ese camino. Solo si la rapidez llega a trozos y la señal se puede creer. */
const SU={s:15000,m:300,ac:16,f:1.01,faltan:.08,mas:1.03};
// el iPhone da los metros de su podómetro y no lo necesita; sin ninguna rapidez ya se mide por el sitio
const aTrozos=E=>E.sinV>SU.faltan&&E.sinV<.6&&!(E.z&&E.z.m>0);
function suelo(E,x,y,ac,t){ let b=E.su; const w=1/Math.max(16,ac*ac); if (!b) b=E.su={i:t,x:0,y:0,w:0,L:0,a:0,n:0,d:E.d+(E.deu||0)}; if (t-b.i>=SU.s&&b.w>0){ const X=b.x/b.w, Y=b.y/b.w; if (b.X!=null) b.L+=Math.hypot(X-b.X,Y-b.Y); b.X=X; b.Y=Y; b.i=t; b.x=b.y=b.w=0;
    if (b.L>=SU.m){ const m=E.d+(E.deu||0)+(E.gd||0)-b.d, B=b.L*SU.f; if (b.a/b.n<=SU.ac&&aTrozos(E)&&(m<B||(E.act==='caminar'&&m>B*SU.mas))) E.deu=(E.deu||0)+(m<B?B:B*SU.mas)-m; b.L=0; b.a=b.n=0; b.d=E.d+(E.deu||0)+(E.gd||0); } }
  b.x+=x*w; b.y+=y*w; b.w+=w; b.a+=ac; b.n++; }
// f del punto guardado: 0 normal · 1 empieza o sigue tras una pausa · 2 llega de un hueco sin señal (tramo estimado)
function punto(E,p){
  if (E.fin||E.man||!p||!isFinite(p.la)||!isFinite(p.lo)||!isFinite(p.t)||Math.abs(p.la)>90||Math.abs(p.lo)>180) return false;
  const ac=Math.max(1,+p.ac||20); if (ac>K.acMax||p.t<=E.t) return false;
  const C=ACT[E.act], v=p.v!=null&&p.v>=0&&p.v<C.vMax*1.2?+p.v:null; E.n++;
  if (!E.o){ E.o=[p.la,p.lo]; E.k=kIni(0,0,ac); E.t=p.t; E.iniP=p.t; altura(E,p); guarda(E,p,1); return true; }
  const [x,y]=aXY(E,p.la,p.lo); let dt=(p.t-E.t)/1000; const k=E.k;
  if (E.nuevo){ E.k=kIni(x,y,ac); E.anc=E.l=E.cb=E.su=null; ventana(E,p.t); E.zP=E.z?[E.z.n,E.z.m]:null; E.t=p.t; E.nuevo=0; E.srcAlt=null; altura(E,p); guarda(E,p,1); return true; }   // tras una pausa a mano: lo andado en la pausa no cuenta
  if (dt>K.hueco){ // sin señal: línea recta, o los pasos si dicen que anduvo más
    const L=Math.hypot(x-k.x,y-k.y), vm=L/dt, porP=E.z&&E.zP&&E.act!=='bici'?dePasos(E,E.z.n-E.zP[0],dt,E.z.m-E.zP[1])||0:0; let d=vm<=C.vMax&&L>ac*1.5?L:0; if (porP>d&&porP/dt<=C.vMax) d=porP;
    if (d>0){ if (E.para) cierraPara(E,p.t); E.mov+=dt*1000; suma(E,d,dt*1000,true); } else if (!E.para){ E.para=true; E.paradas.push({t:E.t,m:Math.round(E.d),s:0}); }
    E.k=kIni(x,y,ac); E.anc=E.l=E.cb=E.su=null; ventana(E,p.t); E.zP=E.z?[E.z.n,E.z.m]:null; E.t=p.t; E.quieto=0; E.malos=0; altura(E,p); guarda(E,p,2); return true; }
  const pre={x:k.x,y:k.y}, q=C.acel*C.acel; const kk=Object.assign({},k); kPred(kk,dt,q);
  const inn=Math.hypot(x-kk.x,y-kk.y), lim=Math.max(12,3.5*Math.sqrt(kk.a+ac*ac));
  if (inn>lim||inn/Math.max(dt,1)>C.vMax*3){ // salto imposible: se ignora; si varios seguidos dicen lo mismo, es verdad y se vuelve a empezar desde ahí
    E.sep.push([x,y,p.t]); if (E.sep.length>K.salto) E.sep.shift(); const S=E.sep;
    if (S.length===K.salto&&S.every((z,i)=>!i||Math.hypot(z[0]-S[i-1][0],z[1]-S[i-1][1])<=C.vMax*Math.max(1,(z[2]-S[i-1][2])/1000)+4)){ const d=Math.hypot(x-k.x,y-k.y), ds=(p.t-E.t)/1000; E.sep=[]; if (d/ds<=C.vMax){ E.mov+=ds*1000; suma(E,d,ds*1000,true); } E.k=kIni(x,y,ac); E.anc=E.l=E.cb=E.su=null; ventana(E,p.t); E.zP=E.z?[E.z.n,E.z.m]:null; E.t=p.t; guarda(E,p,2); return true; }
    return false; }
  E.sep=[]; kMide(kk,x,y,ac*ac*C_R); if (v!=null) kRap(kk,v); E.k=kk; E.t=p.t; altura(E,p);
  const vf=Math.hypot(kk.vx,kk.vy), dp=Math.hypot(kk.x-pre.x,kk.y-pre.y), ve=v!=null?v:vf; if (v!=null){ if (E.v0!=null) E.jv=(E.jv||0)+((v-E.v0)*(v-E.v0)/2-(E.jv||0))*.03; E.v0=v; } E.sinV=(E.sinV||0)+((v==null||v<.05?1:0)-(E.sinV||0))*Math.max(.0015,1/(E.nV=(E.nV||0)+1)); E.vv+=(ve-E.vv)*Math.min(1,dt/4);
  const pie=andando(E,p.t), z0=E.zP, dz=E.z&&z0?E.z.n-z0[0]:0, dm=E.z&&z0?E.z.m-z0[1]:0; E.zP=E.z?[E.z.n,E.z.m]:null;
  // sin un solo paso en 12 s y casi en el mismo sitio, está parado aunque la rapidez tiemble
  const sinP=!!E.z&&E.act!=='bici'&&E.z.n>40&&p.t-E.z.u>12000&&ve<C.vPara*4;
  // parado: poca velocidad seguida; mientras se decide, lo andado se guarda aparte y vuelve si sigue
  if (sinP||(ve<C.vPara&&!pie)){ E.quieto+=dt; } else E.quieto=0;
  if (E.para){ if (E.quieto===0) E.va=(E.va||0)+dt; else E.va=0; if (E.va>=2||(v==null&&E.va>=3)){ cierraPara(E,p.t); ventana(E,p.t); E.l=E.cb=E.su=null; guarda(E,p,1); } else { E.pausaT+=dt*1000; ventana(E,p.t); E.l=E.cb=E.su=null; return true; } }
  else if (E.quieto>=C.seg){ E.para=true; E.va=0; E.mov=Math.max(E.kmM0,E.mov-(E.quieto-dt)*1000); E.paradas.push({t:p.t-E.quieto*1000,m:Math.round(E.d),s:0}); E.pausaT+=E.quieto*1000; ventana(E,p.t); E.l=E.cb=E.su=null; guarda(E,p,1); return true; }
  let d=0; const paso=Math.max(TR,ac*TM);
  if (!E.anc) E.anc=[pre.x,pre.y,0];
  if (v!=null){ // con la rapidez del sensor: se suma tal cual, y cada tramo largo se compara con el sitio al que se llegó
    d=v<C.vPara*.6?0:v*dt*(E.f||1); E.anc[2]+=d*(E.g||1); const L=Math.hypot(kk.x-E.anc[0],kk.y-E.anc[1]);
    if (E.anc[2]>=VIG||L>=VIG){ const falta=L-3*ac-E.anc[2]; if (falta>0) d+=falta/(E.g||1); E.anc=[kk.x,kk.y,0]; } }   // nunca puede haber andado menos que la línea recta
  else if (E.z&&E.act!=='bici'&&dePasos(E,100,60,0)!=null&&(E.z.m>0||dz===0||dePasos(E,dz,dz/1.8,dm)!=null)&&E.z.n>40){ d=dz>0?dePasos(E,dz,Math.max(dz/2.2,(E.z.u-(E.zu||E.z.u-dz*550))/1000),dm)||0:0; if (dz>0) E.zu=E.z.u; E.anc[2]+=d*(E.g||1); }   // sin rapidez pero con pasos: mandan los pasos
  else { const L=Math.hypot(kk.x-E.anc[0],kk.y-E.anc[1]); E.anc[3]=(E.anc[3]||0)+dt; if (L>=paso){ if (L/E.anc[3]>=C.vPara) d=Math.max(0,L-E.anc[2]); E.anc=[kk.x,kk.y,0]; } }   // sin ella: tramos rectos más largos que el temblor de la señal
  if (E.act!=='bici') suelo(E,x,y,ac,p.t); if (!E.w) ventana(E,E.t); E.w.s+=d; if (v!=null){ E.w.q++; if (v<C.vPara*.6) E.w.c++; } if (E.l) E.l.s+=d; if (v!=null) contra(E,p.t); lugar(E,kk,ac,p.t);
  if (E.deu>0){ d+=E.deu; E.deu=0; } else if (E.deu<0){ const q=Math.min(d*.7,-E.deu); d-=q; E.deu+=q; }
  if (E.act!=='bici'&&v!=null) cuerda(E,kk,ac,d); else E.cb=null; E.sA=(E.sA||0)+d; d*=E.g||1; if (E.gd>0){ d+=E.gd; E.gd=0; } else if (E.gd<0){ const q=Math.min(d*.35,-E.gd); d-=q; E.gd+=q; }
  E.mov+=dt*1000; suma(E,d,dt*1000,false); guarda(E,p,0); return true; }
const C_R=1, TR=12, TM=2.6; const VIG=150;
const ALF=.03, UMB=8;   // altitud del GPS: tiembla mucho; mejor quedarse algo corto que inventar cuestas
function cierraPara(E,t){ const u=E.paradas[E.paradas.length-1]; if (u&&!u.s) u.s=Math.max(1,Math.round((t-u.t)/1000)); if (u&&u.s<C_MIN) E.paradas.pop(); E.para=false; E.va=0; E.quieto=0; }
const C_MIN=5;
// pasos (y metros, si el teléfono los da) desde que empezó la salida, según su propio sensor. t: hora del último paso contado
function pasos(E,t,n,m){ if (E.fin||!(n>=0)||!isFinite(t)) return; const z=E.z; if (!z){ E.z={n:+n,m:+m||0,u:n>0?t:0}; E.zP=[0,0]; return; } if (n>z.n){ z.n=+n; z.u=Math.max(z.u,t); } if (m>z.m) z.m=+m; }
// 2 ene 2027 (propuesta 7) · pasos y metros del Apple Watch, acumulados. Solo se guardan para compararlos: no cambian la distancia. Lo andado en una pausa a mano no cuenta
function reloj(E,t,n,m){ if (E.fin||!(n>=0)||!isFinite(t)) return; const r=E.rj||(E.rj={n:0,m:0,n1:0,m1:0,corte:0}); m=+m||0; if (n<r.n1) return; if (r.corte){ r.corte=0; } else { r.n+=n-r.n1; r.m+=Math.max(0,m-r.m1); } r.n1=+n; r.m1=Math.max(r.m1,m); }
function pausar(E,t){ if (E.man||E.fin) return; if (E.para) cierraPara(E,t); E.man=t; }
function seguir(E,t){ if (!E.man) return; if (E.rj) E.rj.corte=1; E.manT=(E.manT||0)+Math.max(0,t-E.man); E.man=0; E.nuevo=1; E.t=Math.max(E.t,E.man); E.sep=[]; }
function ritmo(E){ return E.vv>.3?1000/E.vv:null; } // segundos por km, ahora mismo
function resumen(E,t){ t=t||E.t; const tot=Math.max(0,t-E.ini-(E.manT||0)-(E.man?t-E.man:0)); return {m:E.d, est:E.est, mov:Math.round(E.mov/1000), total:Math.round(tot/1000), todo:Math.round(Math.max(0,t-E.ini)/1000), medio:E.d>50?E.mov/E.d:null, kmh:E.mov?E.d/E.mov*3600:0, km:E.km.slice(), resto:E.d%E.u, u:E.u, restoS:Math.round((E.mov-E.kmM0)/1000), paradas:E.paradas.filter(x=>x.s>=C_MIN||!x.s).map(x=>Object.assign({},x)), sub:E.srcAlt?Math.round(E.sub):null, baj:E.srcAlt?Math.round(E.baj):null, alt:E.srcAlt}; }
// 2 ene 2027 (Eddy) · desde cuándo está sin avanzar (0 si avanza): parada, pausa a mano o sin señal y sin pasos
function parado(E,t,senal){ if (!E||E.fin) return 0; const u=E.paradas[E.paradas.length-1]; if (E.man) return u&&u.s&&Math.abs(u.t+u.s*1000-E.man)<1500?u.t:E.man; if (E.para&&u) return u.t; const s=Math.max(senal||0,(E.z&&E.z.u)||0,E.ini); return t-s>60000?s:0; }
function acabar(E,t){ if (E.fin) return resumen(E); if (E.para) cierraPara(E,t); if (E.w&&E.z&&E.t-E.w.t>=12000){ const g=W.t; W.t=0; contra(E,E.t); W.t=g; if (E.deu>0){ suma(E,E.deu,0,false); E.deu=0; } } if (E.gd){ E.deu=(E.deu||0)+E.gd; E.gd=0; if (E.deu>0){ suma(E,E.deu,0,false); E.deu=0; } } if (E.deu<0){ E.d-=Math.min(-E.deu,Math.max(0,E.d%E.u-1)); E.deu=0; } E.fin=t; return resumen(E,t); }
/* «Tu bambú» (idea aprobada por Eddy): la ruta con su forma real, sin mapa, como una caña. Nudo = kilómetro · color = ritmo · grosor = subida · anillo = parada · hoja = el kilómetro más rápido.
   Devuelve un SVG. o: {w,h, oscuro, hasta:0..1 (para dibujarla poco a poco), vivo:true (punto luminoso), recorta:metros (compartir sin enseñar dónde vives), nudos:false, etiqueta(i,s)} */
function bambu(E,o){ o=o||{}; const U=E.u||1000, W=o.w||340, H=o.h||340, M=o.margen||30; let P=(E.p||[]).filter(x=>x&&isFinite(x[1])&&isFinite(x[2])); if (o.recorta){ const D=P.length?P[P.length-1][3]:0; P=P.filter(x=>x[3]>=o.recorta&&x[3]<=D-o.recorta); }
  if (P.length<2) return ''; const c=Math.cos(P[0][1]*RAD), X=P.map(p=>[p[2]*c,-p[1]]); let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; X.forEach(([x,y])=>{ x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,y); y1=Math.max(y1,y); });
  const min=60/111000, k=Math.min((W-2*M)/Math.max(x1-x0,min),(H-2*M)/Math.max(y1-y0,min)), ox=(W-(x1-x0)*k)/2, oy=(H-(y1-y0)*k)/2, n2=x=>Math.round(x*10)/10;
  // se quitan los puntos que caen casi encima y se redondean las esquinas
  let Q=[]; X.forEach(([x,y],i)=>{ const q=[ox+(x-x0)*k,oy+(y-y0)*k,P[i][3],P[i][0],P[i][4],P[i][5]], u=Q[Q.length-1]; if (!u||i===X.length-1||Math.hypot(q[0]-u[0],q[1]-u[1])>=3) Q.push(q); });
  for (let r=0;r<2;r++) Q=Q.map((q,i)=>!i||i===Q.length-1?q:[(Q[i-1][0]+2*q[0]+Q[i+1][0])/4,(Q[i-1][1]+2*q[1]+Q[i+1][1])/4,...q.slice(2)]);
  const Dt=Q[Q.length-1][2], fin=Q[0][2]+(Dt-Q[0][2])*(o.hasta==null?1:Math.max(.02,o.hasta)); let V=Q.filter(q=>q[2]<=fin); if (V.length<2) V=Q.slice(0,2);
  // ritmo suave por tramos: la escala va de tu tramo más lento al más rápido de esta salida
  const vel=V.map((q,i)=>{ const a=V[Math.max(0,i-4)], b=V[Math.min(V.length-1,i+4)], s=(b[3]-a[3])/1000; return s>0?(b[2]-a[2])/s:0; }), or=vel.slice().sort((a,b)=>a-b), lo=or[Math.floor(or.length*.08)], hi=or[Math.floor(or.length*.92)], fr=v=>hi-lo<.15?.5:Math.max(0,Math.min(1,(v-lo)/(hi-lo)));
  const mez=(a,b,f)=>a.map((x,i)=>Math.round(x+(b[i]-x)*f)), hex=a=>'#'+a.map(x=>x.toString(16).padStart(2,'0')).join(''), C1=o.oscuro?[214,226,140]:[196,205,104], C2=o.oscuro?[96,190,104]:[92,160,72], C3=o.oscuro?[28,138,84]:[20,104,62], col=f=>hex(f<.5?mez(C1,C2,f*2):mez(C2,C3,f*2-1)), bor=o.oscuro?'#0f3d27':'#0d4028';
  const cues=V.map((q,i)=>{ const a=V[Math.max(0,i-5)], b=V[Math.min(V.length-1,i+5)], d=b[2]-a[2]; return q[4]==null||d<20?0:Math.max(0,Math.min(1,(b[4]-a[4])/d/.08)); }), g=o.grosor||8, an=i=>g*(1+.75*cues[i]);
  let s1='', s2='', s3='', bri=-1; for (let i=1;i<V.length;i++){ const a=V[i-1], b=V[i], w=(an(i)+an(i-1))/2, d=`M${n2(a[0])} ${n2(a[1])}L${n2(b[0])} ${n2(b[1])}`; if (b[5]===2){ s2+=`<path d="${d}" stroke="${col(fr(vel[i]))}" stroke-width="${n2(w*.55)}" stroke-dasharray="3 5"/>`; continue; }
    s1+=`<path d="${d}" stroke="${bor}" stroke-width="${n2(w+2.4)}"/>`; s2+=`<path d="${d}" stroke="${col(fr(vel[i]))}" stroke-width="${n2(w)}"/>`; s3+=(s3&&bri===i-1?'':`M${n2(a[0]-w*.17)} ${n2(a[1]-w*.17)}`)+`L${n2(b[0]-w*.17)} ${n2(b[1]-w*.17)}`; bri=i; }
  const en=m=>{ for (let i=1;i<V.length;i++) if (V[i][2]>=m){ const a=V[i-1], b=V[i], f=(m-a[2])/Math.max(.1,b[2]-a[2]), l=Math.hypot(b[0]-a[0],b[1]-a[1])||1; return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,(b[0]-a[0])/l,(b[1]-a[1])/l,an(i)]; } return null; };
  const KM=E.km||[], rap=KM.length>1?KM.reduce((m,x,i)=>x.s<KM[m].s?i:m,0):-1, cada=KM.length>24?5:1, tx=o.oscuro?'#eef3ea':'#16301f'; let nu='', fi='', ho='', pa='', puestas=[]; const cam=Dt-Q[0][2], tra=cam<=6*U?U/5:cam<=15*U?U/2:0;
  // entre kilómetro y kilómetro, las juntas finas de la caña
  if (tra) for (let m=Math.ceil((V[0][2]+30)/tra)*tra;m<fin-30;m+=tra){ if (Math.abs(m/U-Math.round(m/U))<.001) continue; const q=en(m); if (!q) continue; const w=q[4]/2+.6, nx=-q[3], ny=q[2]; fi+=`<path d="M${n2(q[0]-nx*w)} ${n2(q[1]-ny*w)}L${n2(q[0]+nx*w)} ${n2(q[1]+ny*w)}" stroke="${bor}" stroke-width="1.7" stroke-opacity=".75" stroke-linecap="butt"/>`; }
  if (o.nudos!==false) KM.forEach((x,i)=>{ const q=en((i+1)*U); if (!q||(i+1)%cada) return; const w=q[4]/2+2.6, nx=-q[3], ny=q[2]; nu+=`<path d="M${n2(q[0]-nx*w)} ${n2(q[1]-ny*w)}L${n2(q[0]+nx*w)} ${n2(q[1]+ny*w)}" stroke="${bor}" stroke-width="4.6"/><path d="M${n2(q[0]-nx*(w-.8))} ${n2(q[1]-ny*(w-.8))}L${n2(q[0]+nx*(w-.8))} ${n2(q[1]+ny*(w-.8))}" stroke="${o.oscuro?'#f3f0c8':'#eef0c0'}" stroke-width="2"/>`;
    // el número va al lado con más sitio libre
    let me=null; for (const s of [1,-1]) for (const d of [15,21]){ const a=[q[0]+nx*s*(w+d-6),q[1]+ny*s*(w+d-6)], lib=Math.min(...V.map(z=>Math.hypot(z[0]-a[0],z[1]-a[1])),...puestas.map(z=>Math.hypot(z[0]-a[0],z[1]-a[1])-6),a[0]-6,W-6-a[0],a[1]-4,H-6-a[1]); if (!me||lib>me[2]+1) me=[a[0],a[1],lib]; }
    if (me[2]>7){ puestas.push(me); nu+=`<text x="${n2(me[0])}" y="${n2(me[1]+4)}" font-size="11.5" font-weight="700" text-anchor="middle" fill="${tx}" stroke="none">${o.etiqueta?o.etiqueta(i+1,x.s):i+1}</text>`; } });
  if (rap>=0){ let me=null; for (const f of [.3,.4,.5,.6,.7]) for (const s of [1,-1]){ const q=en((rap+f)*U); if (!q) continue; const a=[q[0]-q[3]*s*24,q[1]+q[2]*s*24], lib=Math.min(...V.map(z=>Math.hypot(z[0]-a[0],z[1]-a[1])),...puestas.map(z=>Math.hypot(z[0]-a[0],z[1]-a[1])-4)); if (!me||lib>me[2]+1) me=[q,s,lib]; }
    if (me){ const [q,s]=me, L=(a,e)=>`<g transform="translate(${n2(q[0])} ${n2(q[1])}) rotate(${n2(Math.atan2(q[3],q[2])*180/Math.PI+s*a)}) scale(${e})"><path d="M3 0C10 -8 22 -8 33 0C22 6 10 6 3 0Z" fill="${col(1)}" stroke="${bor}" stroke-width="1.4"/><path d="M5 0L28 0" stroke="${o.oscuro?'#bfe3b0':'#8fc27a'}" stroke-width="1"/></g>`; ho=L(108,.8)+L(80,1)+L(52,.85); } }
  (E.paradas||[]).forEach(p=>{ if (!(p.s>=20)) return; const q=en(Math.max(p.m,V[0][2]+.1)); if (q) pa+=`<circle cx="${n2(q[0])}" cy="${n2(q[1])}" r="${n2(q[4]/2+4.5)}" fill="none" stroke="${o.oscuro?'#ffb27a':'#c2500c'}" stroke-width="2"/>`; });
  const a=V[0], z=V[V.length-1], pu=o.vivo?`<circle cx="${n2(z[0])}" cy="${n2(z[1])}" r="13" fill="#e0620d" fill-opacity=".22" stroke="none"/><circle cx="${n2(z[0])}" cy="${n2(z[1])}" r="6.5" fill="#e0620d" stroke="#fff" stroke-width="2"/>`:`<circle cx="${n2(z[0])}" cy="${n2(z[1])}" r="5.5" fill="#e0620d" stroke="${o.oscuro?'#15181d':'#fff'}" stroke-width="2"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" style="display:block"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${s1}${ho}${s2}<path d="${s3}" stroke="#fff" stroke-opacity=".28" stroke-width="${n2(g*.24)}"/>${fi}${pa}${nu}<circle cx="${n2(a[0])}" cy="${n2(a[1])}" r="5" fill="${o.oscuro?'#15181d':'#fff'}" stroke="${bor}" stroke-width="2.4"/>${pu}</g></svg>`; }
// ruta guardada: pocos puntos y en poco texto (una hora, unos 3 KB). Se quedan los giros, un punto cada tramo y las marcas
function resume(p,n){ if (p.length<=n) return p.slice(); const c=Math.cos(p[0][1]*RAD), xy=p.map(q=>[(q[2]-p[0][2])*c*RAD*R,(q[1]-p[0][1])*RAD*R]), v=new Float64Array(p.length); v[0]=v[p.length-1]=1e9; const pi=[[0,p.length-1,1e9]];
  while (pi.length){ const [a,b,m]=pi.pop(); if (b-a<2) continue; const [ax,ay]=xy[a],[bx,by]=xy[b],dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy); let k=a+1,d=-1; for (let i=a+1;i<b;i++){ const e=l<1e-6?Math.hypot(xy[i][0]-ax,xy[i][1]-ay):Math.abs(dy*(xy[i][0]-ax)-dx*(xy[i][1]-ay))/l; if (e>d){ d=e; k=i; } } v[k]=Math.min(m,d); pi.push([a,k,v[k]],[k,b,v[k]]); }
  const D=p[p.length-1][3]||1, paso=D/(n*.45); let s=0; p.forEach((q,i)=>{ if (q[5]) v[i]=Math.max(v[i],1e8); if (q[3]>=s){ v[i]=Math.max(v[i],1e7); s=q[3]+paso; } }); const or=Array.from(v).sort((a,b)=>b-a), u=or[Math.min(n,or.length)-1]; let q=0; return p.filter((x,i)=>v[i]>=u&&q++<n||i===p.length-1); }
const AB='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_';
function comprime(E,n){ const p=resume(E.p,n||260); if (!p.length) return ''; let o='', u=[Math.floor(E.ini/1000),0,0,0,0,0]; p.forEach(q=>{ const w=[Math.round(q[0]/1000),Math.round(q[1]*1e5),Math.round(q[2]*1e5),q[3],q[4]==null?-99999:Math.round(q[4]),q[5]||0]; w.forEach((x,i)=>{ let z=x-u[i]; z=z<0?-z*2-1:z*2; do { const r=z%32; z=Math.floor(z/32); o+=AB[r+(z?32:0)]; } while (z); }); u=w; }); return '1'+o; }
function abre(s,ini){ if (typeof s!=='string'||s[0]!=='1') return []; const N=[]; let z=0,m=1; for (let i=1;i<s.length;i++){ const c=AB.indexOf(s[i]); if (c<0) return []; z+=(c%32)*m; if (c>=32) m*=32; else { N.push(z%2?-(z+1)/2:z/2); z=0; m=1; } } const P=[]; let u=[Math.floor(ini/1000),0,0,0,0,0]; for (let i=0;i+5<N.length;i+=6){ u=u.map((x,k)=>x+N[i+k]); P.push([u[0]*1000,u[1]/1e5,u[2]/1e5,u[3],u[4]<=-99999?null:u[4],u[5]]); } return P; }
G.PFGps={CU,ACT,K,comprime,abre,nueva,punto,pasos,reloj,pausar,seguir,ritmo,resumen,parado,acabar,bambu};
})(typeof window!=='undefined'?window:globalThis);
