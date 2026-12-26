// Ornamentos dibujados por código, a la manera de las láminas de historia natural del siglo XIX.
// Cada función devuelve el interior de un <svg viewBox="-100 -100 200 200">.
// Colores: trazo en currentColor, aguadas en var(--aguada) y huecos en var(--lam).
const GRAB=(()=>{
const TAU=Math.PI*2;
const azar=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const semilla=t=>{let h=2166136261;for(const c of String(t))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const n1=v=>Math.round(v*10)/10;
const P=(r,a,cx=0,cy=0)=>`${n1(cx+r*Math.cos(a))} ${n1(cy+r*Math.sin(a))}`;
const G=(s,w=.7,ex='')=>`<g fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${ex}>${s}</g>`;
const AG='fill="var(--aguada)"',LAM='fill="var(--lam)"',espejo=s=>s+`<g transform="scale(-1 1)">${s}</g>`;

// Radiolario: esfera enrejada con espinas radiales. La semilla decide simetría, espinas y poros.
const radiolario=(sem,o={})=>{
 const r=azar(semilla(sem)),n=o.n||[6,8,8,10,12,12,16][r()*7|0],R=o.R||34+r()*8,tipo=o.tipo??(r()*4|0),alt=o.alt??r()<.5,J=o.J||4+(r()*2|0),largo=o.L||94;
 let esp='',cer='';
 for(let i=0;i<n;i++){const a=i/n*TAU-TAU/4,L=(alt&&i%2?.76:1)*largo,w=.085;
  esp+=`<path ${AG} d="M${P(R-2,a-w)}L${P(L,a)}L${P(R-2,a+w)}Z"/><path d="M${P(R,a)}L${P(L-8,a)}" stroke-width=".3"/>`;
  if(tipo===1)for(const q of[.3,.48,.66]){const d=R+(L-R)*q,l=(1-q)*13+3;esp+=`<path d="M${P(d+l*.7,a-l/d*.8)}L${P(d,a)}L${P(d+l*.7,a+l/d*.8)}"/>`}
  if(tipo===2){const d=L*.78;esp+=`<path d="M${P(L*.99,a-.08)}Q${P(d+3,a-.06)} ${P(d,a)}Q${P(d+3,a+.06)} ${P(L*.99,a+.08)}"/>`}
  if(tipo===3){const d=R+(L-R)*.45,[x,y]=P(d,a).split(' ');esp+=`<circle cx="${x}" cy="${y}" r="2.4" ${LAM}/>`}
  for(let k=1;k<4;k++){const b=a+k/4*TAU/n;cer+=`<path d="M${P(R,b)}L${P(R+(k===2?13:7),b)}"/>`}}
 let esf=`<circle r="${n1(R)}" ${LAM} stroke-width="1.1"/><circle r="${n1(R*.16)}"/>`;
 const D=Math.PI/2/(J+.55);
 for(let j=1;j<=J;j++){const th=j*D,rj=R*Math.sin(th),d=R*D,m=Math.max(n,Math.round(TAU*rj/d/n)*n),rt=Math.min(d,TAU*rj/m)*.4,rr=d*.4*Math.cos(th);
  for(let i=0;i<m;i++){const a=(i+(j%2)/2)/m*TAU-TAU/4,[x,y]=P(rj,a).split(' ');esf+=`<ellipse cx="${x}" cy="${y}" rx="${n1(rr)}" ry="${n1(rt)}" transform="rotate(${n1(a*360/TAU)} ${x} ${y})"/>`}}
 return G(cer,.4)+G(esp,.6)+G(esf,.5)};

// Medusa de perfil: umbrela con canales radiales, borde festoneado, brazos orales y tentáculos.
const medusa=()=>{
 let c=`<path ${AG} d="M-56 -12C-56 -62 -26 -80 0 -80C26 -80 56 -62 56 -12Q28 -2 0 -2Q-28 -2 -56 -12Z" stroke-width="1"/>`,t='',can='',b='';
 for(const k of[.2,.42,.64,.84])can+=`<path d="M0 -80C${n1(k*30)} -77 ${n1(k*56)} -52 ${n1(k*56)} ${n1(-12+(1-k*k)*10)}" stroke-width=".4"/>`;
 for(let i=0;i<7;i++)can+=`<path d="M${30+i*3.2} ${-62+i*6.6}q5 5 6 12" stroke-width=".3"/>`;
 for(let i=0;i<5;i++)can+=`<path d="M${n1(8+i*8.5)} ${n1(-28+i*1.5)}q3 -9 9 -6t3 10" stroke-width=".4"/>`;
 for(let i=0;i<4;i++)b+=`<path ${AG} d="M${i*14} -11q7 13 14 0" stroke-width=".8"/><circle cx="${i*14+14}" cy="-9" r="1" fill="currentColor" stroke="none"/>`;
 for(let i=0;i<5;i++){const x0=8+i*11.5,l=78-i*8,a=5+i*1.7;let d=`M${x0} ${-3+i*.5}`;for(let k=0;k<5;k++)d+=`q${n1((k%2?-1:1)*a)} ${n1(l/10)} ${n1(i*1.4)} ${n1(l/5)}`;t+=`<path d="${d}" stroke-width="${i%2?.4:.7}"/>`}
 const brazo=(x,l,z)=>{let a=`M${x} -4`,e=`M${x+z} -4`;for(let k=0;k<7;k++){const u=l/7,q=(k%2?-1:1)*z*(1+k*.12);a+=`q${n1(q)} ${n1(u/2)} ${n1(-x*.04)} ${n1(u)}`;e+=`q${n1(q*1.9)} ${n1(u/2)} ${n1(-x*.04)} ${n1(u)}`}return`<path d="${a}" stroke-width=".8"/><path d="${e}" stroke-width=".4"/>`};
 return G(espejo(t)+brazo(4,90,5)+brazo(-10,78,-4.4)+brazo(15,60,3.6)+brazo(-20,52,-3),.6)+G(c+espejo(can)+espejo(b)+`<path d="M-56 -12Q-28 -23 0 -23Q28 -23 56 -12" stroke-width=".4"/>`,.8)};

// Helecho: roseta de frondes pinnadas, las dos de fuera aún enrolladas en báculo.
const helecho=()=>{
 let s='';
 const fronda=(ang,L)=>{const a=ang*TAU/360,x1=Math.sin(a)*L,y1=86-Math.cos(a)*L,cx=Math.sin(a)*L*.35,cy=86-Math.cos(a)*L*.75;
  const pt=t=>[(1-t)*(1-t)*0+2*t*(1-t)*cx+t*t*x1,(1-t)*(1-t)*86+2*t*(1-t)*cy+t*t*y1],tg=t=>Math.atan2(2*(1-t)*(cy-86)+2*t*(y1-cy),2*(1-t)*cx+2*t*(x1-cx));
  let h=`<path d="M0 86Q${n1(cx)} ${n1(cy)} ${n1(x1)} ${n1(y1)}" stroke-width=".9"/>`;
  for(let k=1;k<=13;k++){const t=.2+k*.06,[x,y]=pt(t),g=tg(t),l=L*.2*Math.sin(Math.PI*Math.min(1,t*1.05))**.8*(1-t*.35)+1.5;
   for(const z of[-1,1]){const d=g+z*1.15,tx=x+Math.cos(d)*l,ty=y+Math.sin(d)*l,q=g+z*.55,w=l*.5;
    h+=`<path ${AG} d="M${n1(x)} ${n1(y)}Q${n1(x+Math.cos(q)*w)} ${n1(y+Math.sin(q)*w)} ${n1(tx)} ${n1(ty)}Q${n1(x+Math.cos(d+z*.5)*w)} ${n1(y+Math.sin(d+z*.5)*w)} ${n1(x)} ${n1(y)}Z"/>`}}
  return h};
 const baculo=z=>{let d=`M0 86C${z*10} 62 ${z*17} 50 ${z*19} 30`,x=z*19,y=30,a=-TAU/4+z*.1,l=7;for(let k=0;k<16;k++){a+=z*.62;l*=.88;x+=Math.cos(a)*l;y+=Math.sin(a)*l;d+=`L${n1(x)} ${n1(y)}`}
  let p='';for(let k=0;k<7;k++)p+=`<path d="M${n1(z*(4+k*2.3))} ${n1(74-k*6)}l${z*4} -1" stroke-width=".4"/>`;return`<path d="${d}" stroke-width="1"/>`+p};
 for(const[a,L]of[[-64,112],[64,112],[-33,140],[33,140],[0,164]])s+=fronda(a,L);
 s+=baculo(-1)+baculo(1)+`<path d="M-26 88q12 -7 26 -2t26 2M-18 93q9 -3 18 -1t18 1" stroke-width=".5"/>`;
 return G(s,.5)};

// Setas: una adulta con láminas, anillo y volva, y dos jóvenes a los lados.
const seta=()=>{
 const una=(x,y,z,joven)=>{let s='';
  if(joven){s+=`<path ${AG} d="M-17 -6C-19 -34 19 -34 17 -6C9 0 -9 0 -17 -6Z" stroke-width="1"/><path ${LAM} d="M-7 -2C-8 14 -10 26 -12 34Q0 40 12 34C10 26 8 14 7 -2Z"/>`;
   for(let i=0;i<5;i++)s+=`<path d="M${-13+i*6} ${-10-(2-Math.abs(i-2))*2}q2 -6 5 -9" stroke-width=".35"/>`}
  else{s+=`<path ${LAM} d="M-7 -8C-6 14 -8 40 -11 58Q0 68 11 58C8 40 6 14 7 -8Z"/><path ${AG} d="M-13 8Q0 14 13 8Q9 20 0 18Q-9 20 -13 8Z"/>`;
   s+=`<path ${LAM} d="M-48 -20Q0 -4 48 -20Q0 -30 -48 -20Z"/>`;
   for(let i=-11;i<=11;i++){const u=i/11.6,xx=u*48,yy=-20+7.6*(1-u*u);s+=`<path d="M${n1(xx)} ${n1(yy)}L${n1(u*8)} -11" stroke-width=".35"/>`}
   s+=`<path ${AG} d="M-48 -20C-48 -52 -22 -68 0 -68C22 -68 48 -52 48 -20Q0 -31 -48 -20Z" stroke-width="1"/>`;
   for(const[a,b,c]of[[-24,-46,3.4],[-6,-56,2.6],[14,-50,3.8],[30,-36,2.6],[-36,-32,2.2],[2,-40,2.2],[-16,-34,1.8],[20,-33,1.6]])s+=`<ellipse cx="${a}" cy="${b}" rx="${c}" ry="${n1(c*.6)}" ${LAM} stroke-width=".4"/>`;
   for(let i=0;i<6;i++)s+=`<path d="M${24+i*3.4} ${-58+i*6.5}q5 6 6 14" stroke-width=".3"/>`;
   for(let i=0;i<7;i++)s+=`<path d="M${n1(3+i*.4)} ${-2+i*8}l${n1(2+i*.2)} 0" stroke-width=".3"/>`;
   s+=`<path ${LAM} d="M-15 56q-3 9 3 14h24q6 -5 3 -14q-7 7 -15 6t-15 -6Z"/>`}
  return`<g transform="translate(${x} ${y}) scale(${z})">${s}</g>`};
 let suelo='';for(let i=0;i<4;i++)suelo+=`<path d="M${-84+i*14} ${82+i*5}q${40-i*8} ${-5+i} ${84-i*14} 0t${84-i*14} 0" stroke-width="${n1(.6-i*.1)}"/>`;
 for(const x of[-70,-34,-22,24,40,74])suelo+=`<path d="M${x} 82q-1 -7 -4 -10M${x} 82q1 -8 1 -12M${x} 82q2 -6 5 -8" stroke-width=".4"/>`;
 return G(suelo+una(-56,48,.62,true)+una(58,40,.5,false)+una(0,12,1,false),.7)};

// Campo de microscopio con bacilos flagelados, espirilos, vibrios y cadenas y racimos de cocos.
const microbios=()=>{
 let s='',c='';
 for(let i=0;i<6;i++){const g=i*60;
  s+=`<g transform="rotate(${g})"><rect ${AG} x="-6.5" y="-74" width="13" height="30" rx="6.5"/><path d="M-2.5 -66v14M2.5 -64v10" stroke-width=".3"/><path d="M-3 -74q-8 -8 -3 -15t-2 -12M3 -74q8 -7 4 -14t3 -12M0 -74q-1 -9 2 -13" stroke-width=".4"/></g>`;
  let e='M0 -80';for(let k=0;k<7;k++)e+=`q${k%2?-6:6} 4.5 0 9`;
  s+=`<g transform="rotate(${g+30})"><path d="${e}" stroke-width="3.2"/><path d="${e}" stroke="var(--aguada)" stroke-width="2"/><path d="M0 -80q-4 -5 0 -9" stroke-width=".4"/></g>`;
  let cad='';for(let k=0;k<6;k++){const a=(g+8+k*8.6)*TAU/360,rr=31+Math.sin(k*1.1)*2.4;cad+=`<circle cx="${P(rr,a).split(' ')[0]}" cy="${P(rr,a).split(' ')[1]}" r="3.5" ${AG}/>`}
  c+=cad;
  s+=`<g transform="rotate(${g+12})"><path ${AG} d="M-5 -42q-6 -8 2 -14q5 2 3 7q-4 3 -1 8Z"/></g>`}
 for(const[x,y]of[[0,0],[7.4,0],[-7.4,0],[3.7,6.4],[-3.7,6.4],[3.7,-6.4],[-3.7,-6.4],[11,6.4],[-11,-6.4]])c+=`<circle cx="${x}" cy="${y}" r="3.7" ${AG}/><circle cx="${x-.8}" cy="${y-.8}" r=".5" fill="currentColor" stroke="none"/>`;
 return G(`<circle r="96" ${LAM} stroke-width="1.1"/><circle r="92" stroke-width=".4"/>`)+G(s+c,.6)};

return{radiolario,medusa,helecho,seta,microbios,azar,semilla}})();
