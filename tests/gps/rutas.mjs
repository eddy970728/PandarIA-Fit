// Recorridos inventados con distancia exacta conocida y ruido como el de un GPS de verdad (el error va cambiando despacio, no salta al azar).
export function azar(s){ return ()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const nor=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
export const FORMAS={
  recta:s=>[s,0],
  manzanas:s=>{ const L=100, i=Math.floor(s/L), r=s%L, x=Math.ceil(i/2)*L, y=Math.floor(i/2)*L; return i%2?[x,y+r]:[Math.floor((i+1)/2)*L+r,y]; },
  pista:s=>{ s%=400; const a=84.39, R=36.8, c=Math.PI*R; if (s<a) return [s,0]; if (s<a+c){ const t=(s-a)/R; return [a+R*Math.sin(t),R-R*Math.cos(t)]; } if (s<2*a+c) return [a-(s-a-c),2*R]; const t=(s-2*a-c)/R; return [-R*Math.sin(t),R+R*Math.cos(t)]; },
  parque:(()=>{ const P=[[0,0]]; let x=0,y=0; for (let i=1;i<=60000;i++){ const h=.9*Math.sin(i/37)+1.1*Math.sin(i/113+1)+i/900; x+=Math.cos(h); y+=Math.sin(h); P.push([x,y]); } return s=>{ const i=Math.min(59999,Math.floor(s)), f=s-i; return [P[i][0]+(P[i+1][0]-P[i][0])*f,P[i][1]+(P[i+1][1]-P[i][1])*f]; }; })()};
// o: {forma, vel(t)->m/s, dur s, sig metros, tau s, blanco, dop: ¿rapidez del sensor?, cada: s, huecos:[[ini,fin]], saltos: prob, alt(s)->m, bar, semilla}
export function salida(o){ const r=azar(o.semilla||1), F=FORMAS[o.forma||'recta'], la0=o.la??-34.9, lo0=-56.18, R=6371008.8, G=Math.PI/180, tau=o.tau||30, sig=o.sig??4, bl=o.blanco??.6, cada=o.cada||1; let ex=nor(r)*sig, ey=nor(r)*sig, ez=nor(r)*sig*1.5, s=0; const P=[], t0=1.8e12;
  for (let t=0;t<=o.dur;t+=cada){ const v=o.vel(t); const f=Math.exp(-cada/tau), g=Math.sqrt(1-f*f)*sig; ex=ex*f+nor(r)*g; ey=ey*f+nor(r)*g; ez=ez*f+nor(r)*g*1.5; const [x,y]=F(s); let X=x+ex+nor(r)*bl, Y=y+ey+nor(r)*bl;
    if (o.saltos&&r()<o.saltos){ X+=nor(r)*120; Y+=nor(r)*120; }
    if (!(o.huecos||[]).some(([a,b])=>t>=a&&t<b)) P.push({t:t0+t*1000, la:la0+Y/R/G, lo:lo0+X/(R*Math.cos(la0*G))/G, ac:Math.max(3,sig*1.3), v:o.dop===false?-1:Math.max(0,v+nor(r)*(o.dopR??.15)), al:(o.alt?o.alt(s):20)+ez, ...(o.bar&&o.alt?{bar:o.alt(s)+nor(r)*.15}:{})});
    s+=v*cada; }
  return {P,real:s-o.vel(o.dur)*cada,t0}; }
