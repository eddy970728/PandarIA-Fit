/* 2.0 · «En el gym»: núcleo sin radio. Decide qué se emite, qué se entiende y qué se reenvía. La radio (Bluetooth y wifi local) solo mueve paquetes.
   Privacidad (Eddy, 26 dic): apagado de entrada. Nunca salen nombre, peso, comidas ni nada de salud.
   · Público: un identificador al azar que cambia cada día y los puntos y el rango de hoy. Privado: ni emite ni ve a desconocidos.
   · El código de amigo NO va por el aire: quien viera dos códigos podría hacerse pasar por un amigo. De los dos códigos sale la clave de cada pareja.
   · Lo de amigos va cifrado y con una marca que cambia cada hora: quien lo reenvía no sabe de quién es ni qué dice. */
(function(G){ 'use strict';
const HOY=()=>{ const d=new Date(); return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate(); }, seg=()=>Math.floor(Date.now()/1000);
const azar=n=>{ const b=new Uint8Array(n); crypto.getRandomValues(b); return b; }, u8=s=>Uint8Array.from(unescape(encodeURIComponent(s)),c=>c.charCodeAt(0)), txt=b=>{ try{ return decodeURIComponent(escape(String.fromCharCode(...b))); }catch(e){ return ''; } };
const hexa=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join(''), junta=(...a)=>{ const r=new Uint8Array(a.reduce((n,x)=>n+x.length,0)); let i=0; a.forEach(x=>{ r.set(x,i); i+=x.length; }); return r; };
const n4=v=>new Uint8Array([v>>>24,v>>>16,v>>>8,v]), l4=(b,i)=>((b[i]<<24|b[i+1]<<16|b[i+2]<<8|b[i+3])>>>0);
/* SHA-256 y HMAC sobre octetos: el WebView del iPhone no siempre ofrece crypto.subtle */
const K=[], H0=[]; { let c=0; for (let i=2;c<64;i++){ let p=true; for (let j=2;j*j<=i;j++) if (i%j===0){ p=false; break; } if (p){ if (c<8) H0[c]=Math.pow(i,.5)*4294967296|0; K[c++]=Math.pow(i,1/3)*4294967296|0; } } }
function sha(b){ const n=b.length, L=((n+8>>6)+1)*16, W=new Uint32Array(L), H=H0.slice(), w=new Int32Array(64), r=(x,k)=>x>>>k|x<<32-k; for (let i=0;i<n;i++) W[i>>2]|=b[i]<<24-i%4*8; W[n>>2]|=128<<24-n%4*8; W[L-1]=n<<3;
  for (let o=0;o<L;o+=16){ let [a,d,e,f,g,h,k,l]=H; for (let t=0;t<64;t++){ if (t<16) w[t]=W[o+t]; else { const x=w[t-15], y=w[t-2]; w[t]=(r(x,7)^r(x,18)^x>>>3)+w[t-7]+(r(y,17)^r(y,19)^y>>>10)+w[t-16]|0; } const T=l+(r(g,6)^r(g,11)^r(g,25))+(g&h^~g&k)+K[t]+w[t]|0, U=(r(a,2)^r(a,13)^r(a,22))+(a&d^a&e^d&e)|0; l=k;k=h;h=g;g=f+T|0;f=e;e=d;d=a;a=T+U|0; } [a,d,e,f,g,h,k,l].forEach((x,i)=>{ H[i]=H[i]+x|0; }); }
  return junta(...H.map(x=>n4(x>>>0))); }
function hmac(k,m){ if (k.length>64) k=sha(k); const a=new Uint8Array(64).fill(54), b=new Uint8Array(64).fill(92); k.forEach((x,i)=>{ a[i]^=x; b[i]^=x; }); return sha(junta(b,sha(junta(a,m)))); }
const igual=(a,b)=>{ let d=a.length^b.length; for (let i=0;i<a.length;i++) d|=a[i]^b[i]; return d===0; };
/* código de amigo: 16 letras y números sin los que se confunden (0 O 1 I L), y el último comprueba los otros */
const ABC='23456789ABCDEFGHJKMNPQRSTUVWXYZ', control=c=>ABC[sha(u8('pf-codigo|'+c))[0]%ABC.length];
function codigoNuevo(){ let c=''; while (c.length<15) for (const x of azar(24)) if (x<248&&c.length<15) c+=ABC[x%31]; return c+control(c); }
const codigoLimpio=s=>{ const c=String(s||'').toUpperCase().replace(/[^0-9A-Z]/g,''); return c.length===16&&[...c].every(x=>ABC.includes(x))&&control(c.slice(0,15))===c[15]?c:''; }, codigoVista=c=>c.replace(/(.{4})(?=.)/g,'$1 ');
function pareja(mio,suyo){ const [a,b]=[mio,suyo].sort(), r=sha(u8('pf-gym-1|'+a+'|'+b)); return {cif:hmac(r,u8('cifrar')),mac:hmac(r,u8('comprobar')),yo:mio===a?0:1}; }
const marca=(p,quien,hora)=>hmac(p.mac,u8('marca|'+quien+'|'+hora)).slice(0,8);
const V=1, PUB=1, AMI=2, SALTOS=7, CADUCA=180, VISTO=300, TAM=160, LARGO=149, CLARO=112, HUECO=CLARO-6; const EST=1, AYUDA=2, FIN=3, VOY=4, NO=5, ADIOS=6, DOS=7, LLEGO=8, FUERA=255;
/* 29 dic (Eddy) · «Necesito tu ayuda» insiste 20 s con cifrado nuevo cada vez (repetido igual, los del medio lo tirarían) hasta que el otro teléfono confirma. Los del medio guardan 60 s lo de amigos para quien se conecte después. */
const INSISTE=20000, CADA=2400, GUARDA=60000;
/* El cifrado es AES-256-GCM del sistema (CryptoKit en iPhone, javax.crypto en Android), nunca uno propio: o.cifra(clave,nonce,datos,cabecera) y o.descifra(...) → promesa. HMAC-SHA-256 solo saca claves y marcas.
   o: {modo:'no'|'privado'|'publico', codigo, amigos:[{codigo,mote}], ocultos:{id:dia}, estado:()=>({pts,rango,ej,serie,de,descansa,entrena}), emite(bytes), avisa(tipo,amigo,datos), cambia(), visto(amigo,entrena), molestar()→¿no molestar?, anonimo(dia,nuevo)→el de hoy, guardado} */
G.PF_gymCrear=function(o){
  const vistos=new Map(), gente=new Map(), amigos=new Map(), vecinos=new Map(), envio=new Map(), recibo=new Map(), pend=new Map(), acuse=new Map(); let paso=[]; let dia='', eph='', par=new Map(), parK='';
  // el identificador público es el mismo todo el día aunque se cierre la app: si no, el mismo teléfono sale dos o tres veces
  const yo=()=>{ if (dia!==HOY()){ dia=HOY(); const n=hexa(azar(6)), g=o.anonimo?o.anonimo(dia,n):n; eph=/^[0-9a-f]{12}$/.test(g)?g:n; gente.clear(); } return eph; };
  const parejas=()=>{ const k=o.codigo+'|'+o.amigos.map(a=>a.codigo).join(); if (k!==parK){ parK=k; par=new Map(o.amigos.map(a=>[a.codigo,pareja(o.codigo,a.codigo)])); [...amigos.keys()].forEach(c=>{ if (!par.has(c)) amigos.delete(c); }); } return par; };
  const sello=c=>hexa(sha(c).slice(0,8)), apunta=k=>{ if (vistos.has(k)) return false; vistos.set(k,Date.now()); if (vistos.size>600){ const it=vistos.keys(); for (let i=0;i<200;i++) vistos.delete(it.next().value); } return true; };
  const manda=cuerpo=>{ apunta(sello(cuerpo)); o.emite(junta(new Uint8Array([V,SALTOS]),cuerpo)); };
  const ent=(x,a,b)=>Math.max(a,Math.min(b,Math.round(+x)||0));
  async function paraAmigo(p,tipo,datos,t){ t=t||seg(); const j=u8(JSON.stringify(datos||{})); if (j.length>HUECO) return null; const claro=new Uint8Array(CLARO); claro[0]=tipo; claro.set(n4(t),1); claro[5]=j.length; claro.set(j,6); const cab=junta(new Uint8Array([AMI]),marca(p,p.yo,Math.floor(t/3600)),azar(12)); const c=await o.cifra(p.cif,cab.slice(9),claro,cab); return c&&c.length===CLARO+16?junta(cab,c):null; }
  const deQuien=cuerpo=>{ const h=Math.floor(seg()/3600), m=cuerpo.slice(1,9); for (const [cod,p] of parejas()) for (const d of [0,-1,1]) if (igual(m,marca(p,1-p.yo,h+d))) return {cod,p}; return null; };
  async function abre(q,cuerpo){ let c; try{ c=await o.descifra(q.p.cif,cuerpo.slice(9,21),cuerpo.slice(21),cuerpo.slice(0,21)); }catch(e){ return null; } if (!c||c.length!==CLARO||o.modo==='no'||!parejas().has(q.cod)) return null; const t=l4(c,1); if (Math.abs(seg()-t)>CADUCA||c[5]>HUECO) return null; let x; try{ x=JSON.parse(txt(c.slice(6,6+c[5]))); }catch(e){ return null; } return x&&typeof x==='object'?{cod:q.cod,tipo:c[0],t,x}:null; }
  const llego=cod=>{ const p=pend.get(cod); if (!p) return; p.si=1; pend.delete(cod); envio.set(cod+AYUDA,Date.now()); if (o.entrega) o.entrega(cod,true); };
  const paraMi=m=>{ if (!m) return; const am=o.amigos.find(a=>a.codigo===m.cod); if (!am) return; if (m.tipo===EST){ const a=amigos.get(m.cod); if (!a||a.t<=m.t){ if (o.visto) o.visto(am,ent(m.x.d,0,99)>0); amigos.set(m.cod,{t:m.t,nm:m.x.n===1,pts:ent(m.x.p,0,65535),rango:ent(m.x.r,0,255),ej:typeof m.x.e==='string'?m.x.e.slice(0,40):null,serie:ent(m.x.s,0,99),de:ent(m.x.d,0,99),descansa:m.x.z===1,pub:typeof m.x.i==='string'&&/^[0-9A-Za-z+/]{8}$/.test(m.x.i)?hexa(Uint8Array.from(atob(m.x.i),c=>c.charCodeAt(0))):null}); o.cambia&&o.cambia(); } }
    else if (m.tipo===ADIOS){ const a=amigos.get(m.cod); if (!a||a.t<=m.t){ amigos.set(m.cod,{t:0}); o.cambia&&o.cambia(); } }
    else if (m.tipo===LLEGO) llego(m.cod);
    else if ([AYUDA,FIN,VOY,NO,DOS].includes(m.tipo)){ if ((m.tipo===AYUDA||m.tipo===FIN)&&o.molestar&&o.molestar()) return; if (m.tipo===AYUDA&&Date.now()-(acuse.get(m.cod)||0)>=2000){ acuse.set(m.cod,Date.now()); paraAmigo(parejas().get(m.cod),LLEGO,{}).then(z=>{ if (z&&o.modo!=='no') manda(z); }).catch(()=>{}); } const c=m.cod+m.tipo, u=recibo.get(c)||0; if (Date.now()-u>=110000||m.tipo===VOY||m.tipo===NO||m.tipo===DOS){ recibo.set(c,Date.now()); o.avisa(({2:'ayuda',3:'fin',4:'voy',5:'no',7:'dos'})[m.tipo],am,{ej:typeof m.x.e==='string'?m.x.e.slice(0,40):null}); } } };
  const datosMios=e=>{ const d={p:ent(e.pts,0,65535),r:ent(e.rango,0,254)}; if (o.modo==='publico'&&!(o.reposo&&o.reposo())) d.i=btoa(String.fromCharCode(...yo().match(/../g).map(x=>parseInt(x,16))));   // un amigo sabe cuál de los pandas eres: así no sales dos veces
      if (e.entrena){ d.e=String(e.ej||'').slice(0,40); d.s=ent(e.serie,0,99); d.d=ent(e.de,0,99); if (e.descansa) d.z=1; } if (o.molestar&&o.molestar()) d.n=1; return d; };
  const cuerpoPub=(id,p,r,t)=>{ const b=new Uint8Array(14); b[0]=PUB; for (let i=0;i<6;i++) b[1+i]=parseInt(id.substr(i*2,2),16); b[7]=p>>8; b[8]=p; b[9]=r; b.set(n4(t||seg()),10); return b; }, publico=(id,p,r)=>manda(cuerpoPub(id,p,r));
  const pide=(cod,x)=>{ const p=parejas().get(cod); if (!p) return; x.ult=Date.now(); paraAmigo(p,AYUDA,x.d).then(c=>{ if (c&&o.modo!=='no'&&!x.si) manda(c); }).catch(()=>{}); };
  return {
    // se llama cada 2 s: repite la petición de ayuda sin confirmar y, a los 20 s, dice que no llegó. Si la confirmación llega después (hasta 90 s), también se dice
    insiste(){ const t=Date.now(); for (const [cod,x] of pend){ if (t-x.ini>90000||o.modo==='no'||!parejas().has(cod)){ pend.delete(cod); continue; } if (t-x.ini<INSISTE){ if (t-x.ult>=CADA-500) pide(cod,x); } else if (!x.no){ x.no=1; envio.set(cod+AYUDA,1); if (o.entrega) o.entrega(cod,false); } } },
    confirma:llego,
    esperando:()=>[...pend].filter(([,x])=>!x.no).map(([c])=>c),
    // peticiones sin confirmar ya cerradas, para que la radio siga insistiendo con la app dormida
    async sueltas(){ const L=[]; for (const [cod,x] of pend){ const p=parejas().get(cod), queda=INSISTE-(Date.now()-x.ini); if (!p||queda<=0) continue; const b=[]; for (let i=0;i<Math.ceil(queda/CADA);i++){ const c=await paraAmigo(p,AYUDA,x.d).catch(()=>null); if (c) b.push(junta(new Uint8Array([V,SALTOS]),c)); } L.push({cod,b}); } return L; },
    // se acaba de unir un teléfono: lo que pasó por aquí en el último minuto entre amigos, otra vez (quien ya lo tenga lo tira)
    nuevo(){ const t=Date.now(); paso=paso.filter(x=>t-x.t<GUARDA); if (o.modo!=='no') paso.forEach(x=>o.emite(x.b,x.de)); },
    // cada 20 s y cuando algo cambia
    late(){ if (o.modo==='no') return; const e=o.estado(); if (o.modo==='publico'&&!(o.reposo&&o.reposo())){ publico(yo(),ent(e.pts,0,65535),ent(e.rango,0,254)); }
      const d=datosMios(e); for (const p of parejas().values()){ paraAmigo(p,EST,d).then(c=>{ if (c&&o.modo!=='no') manda(c); }).catch(()=>{}); } },
    /* 27 dic (Eddy) · con la app minimizada o la pantalla apagada esta parte duerme: se le dejan hechos a la radio los latidos de los próximos minutos (uno por minuto, cada uno con su hora)
       y, por cada amigo, la clave de pareja y sus marcas, para que reconozca un «necesita tu ayuda» y avise. Todo se queda en la memoria del teléfono y se borra al volver. */
    async duerme(min){ if (o.modo==='no'||!o.cifraLote) return null; const e=o.estado(), t0=seg(), P=[...parejas()], n=Math.max(1,Math.min(min,Math.floor(1500/(P.length+1)))), d=u8(JSON.stringify(datosMios(e))), rep=!!(o.reposo&&o.reposo()), pub=o.modo==='publico'&&!rep, HS=30, L=[], X=[], mm=new Map(); if (d.length>HUECO) return null; const hoy=yo();
      const cab0=new Uint8Array([V,SALTOS]), fin=new Date(); fin.setHours(24,0,0,0); const corte=fin.getTime()/1000;   // a medianoche cambia el nombre público: desde ahí, solo los amigos
      for (let i=0;i<n;i++){ const t=t0+i*60; L.push({t,b:pub&&t<corte?[junta(cab0,cuerpoPub(hoy,ent(e.pts,0,65535),ent(e.rango,0,254),t))]:[]}); for (const [c,p] of P){ const h=Math.floor(t/3600), k=c+h; let m=mm.get(k); if (!m) mm.set(k,m=marca(p,p.yo,h)); const claro=new Uint8Array(CLARO); claro[0]=EST; claro.set(n4(t),1); claro[5]=d.length; claro.set(d,6); const a=junta(new Uint8Array([AMI]),m,azar(12)); X.push({i:L.length-1,k:p.cif,n:a.slice(9),d:claro,a}); } }
      const C=await o.cifraLote(X.map(({k,n,d,a})=>({k,n,d,a}))); if (o.modo==='no') return null; C.forEach((c,j)=>{ if (c&&c.length===CLARO+16) L[X[j].i].b.push(junta(cab0,X[j].a,c)); });
      const h0=Math.floor(t0/3600); return {latidos:L,h0,amigos:P.map(([c,p])=>({cod:c,cif:p.cif,m:Array.from({length:HS+2},(_,i)=>marca(p,1-p.yo,h0+i-1)),yo:Array.from({length:HS+1},(_,i)=>marca(p,p.yo,h0+i))}))}; },
    // un aviso que ya dio la radio con la app dormida: no se repite al volver
    dado(cod,que){ const tipo=({ayuda:AYUDA,fin:FIN,voy:VOY,no:NO,dos:DOS})[que]; if (tipo) recibo.set(cod+tipo,Date.now()); },
    // la radio ya mandó un aviso mío (pedido desde el reloj con la app dormida): cuenta para no repetirlo
    mandado(cod,t){ envio.set(cod+AYUDA,Math.max(envio.get(cod+AYUDA)||0,+t||Date.now())); },
    puede(cod){ return Date.now()-(envio.get(cod+AYUDA)||0)>=120000; },
    // al apagar: los demás lo quitan ya, sin esperar 5 minutos. Devuelve una promesa: hay que dejar salir los paquetes
    async adios(solo){ if (o.modo==='no'&&!solo) return; if (solo!=='amigos'&&eph&&dia===HOY()) publico(eph,0,FUERA); if (solo==='publico') return; for (const p of parejas().values()){ const c=await paraAmigo(p,ADIOS,{}).catch(()=>null); if (c) manda(c); } },
    // llega algo por la radio. «de» es el vecino que lo pasó: si manda demasiado, se le ignora un minuto
    llega(b,de){ if (o.modo==='no'||!(b instanceof Uint8Array)||b.length<16||b.length>TAM||b[0]!==V) return; const v=vecinos.get(de)||{t:Date.now(),n:0}; if (Date.now()-v.t>60000){ v.t=Date.now(); v.n=0; } v.n++; vecinos.set(de,v); if (vecinos.size>200) vecinos.delete(vecinos.keys().next().value); if (v.n>400) return;
      const cuerpo=b.slice(2), k=sello(cuerpo); if (!apunta(k)) return; const tipo=cuerpo[0]; if (tipo===PUB?cuerpo.length!==14:tipo!==AMI||cuerpo.length!==LARGO) return;
      if (tipo===PUB){ const t=l4(cuerpo,10); if (Math.abs(seg()-t)>CADUCA) return; if (o.modo==='publico'){ const id=hexa(cuerpo.slice(1,7)); if (id!==yo()&&(o.ocultos||{})[id]!==HOY()){ const a=gente.get(id); if (!a||a.t<t){ if (gente.size<200||a) gente.set(id,{id,pts:cuerpo[7]<<8|cuerpo[8],rango:cuerpo[9],t,fuera:cuerpo[9]===FUERA}); o.cambia&&o.cambia(); } } } }
      else { const q=deQuien(cuerpo); if (q){ abre(q,cuerpo).then(paraMi).catch(()=>{}); return; } }   // era para mí: no hace falta que siga
      if (b[1]>0&&b[1]<=SALTOS){ const r=b.slice(); r[1]=b[1]-1; o.emite(r,de); if (tipo===AMI){ paso.push({t:Date.now(),b:r,de}); if (paso.length>60) paso.shift(); } } },
    // un aviso cada 2 minutos por amigo. Devuelve false si aún no toca
    avisar(cod,que,ej){ const p=parejas().get(cod), tipo=({ayuda:AYUDA,fin:FIN,voy:VOY,no:NO,dos:DOS})[que]; if (!p||!tipo||o.modo==='no') return false; const k=cod+tipo; if ((tipo===AYUDA||tipo===FIN)&&Date.now()-(envio.get(k)||0)<120000) return false; envio.set(k,Date.now()); if (tipo===AYUDA){ const x={ini:Date.now(),ult:0,d:ej?{e:String(ej).slice(0,40)}:{}}; pend.set(cod,x); pide(cod,x); return true; } paraAmigo(p,tipo,ej?{e:String(ej).slice(0,40)}:{}).then(c=>{ if (c&&o.modo!=='no') manda(c); }).catch(()=>{}); return true; },
    /* 27 dic (Eddy): si se pierde la conexión, se sigue viendo 5 minutos lo último que se supo; un paquete, en cambio, solo vale 3 minutos (CADUCA) */
    lista(){ const t=seg(), e=o.estado(); for (const [k,x] of gente) if (t-x.t>VISTO) gente.delete(k); for (const [k,x] of amigos) if (t-x.t>VISTO) amigos.delete(k); const de=new Map(o.amigos.map(a=>[(amigos.get(a.codigo)||{}).pub,a]).filter(x=>x[0])), pub=o.modo==='publico'?[...gente.values()].filter(x=>!x.fuera):[]; const R=pub.length>=2?[...pub.map(x=>{ const a=de.get(x.id), r={id:x.id,pts:x.pts,rango:x.rango}; if (a){ r.mote=a.mote; r.codigo=a.codigo; } return r; }),{yo:true,id:yo(),pts:ent(e.pts,0,65535),rango:ent(e.rango,0,255)}].sort((a,b)=>b.pts-a.pts||(a.yo?-1:b.yo?1:0)):[];
      return {cerca:pub.filter(x=>!de.has(x.id)).length,total:pub.length,ranking:R,amigos:o.modo==='no'?[]:o.amigos.map(a=>Object.assign({mote:a.mote,codigo:a.codigo},amigos.get(a.codigo)||{t:0}))}; },
    quita(id){ gente.delete(id); },
    olvida(){ gente.clear(); amigos.clear(); vecinos.clear(); vistos.clear(); pend.clear(); paso=[]; dia=''; },
  }; };
G.PF_gymCodigo={nuevo:codigoNuevo,limpio:codigoLimpio,vista:codigoVista}; G.PF_gymSha=b=>hexa(sha(u8(b)));
})(typeof window==='undefined'?globalThis:window);
