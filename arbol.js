// Arbor vitae: árbol explorable («Tabula universalis»).
// Al terminar una partida, el árbol entero del modo se dibuja en un lienzo como lámina circular:
// la raíz en el centro y las especies en el borde. Se arrastra, se pellizca para acercar y al tocar
// un grupo o una especie se abre su ficha. Los nombres salen según caben: primero los grupos grandes,
// y las especies con su foto cuando hay sitio para ellas.
const EXPL=(()=>{
 const R=1000,TAU=Math.PI*2,A=()=>self.ARBOR;
 let caja=null,cv,ctx,L=[],G=[],Gt=[],raiz=null,oculta=null,rama=new Set(),puestas=new Map(),grupos=new Map();
 let W=0,Hh=0,dpr=1,z0=1,zMax=1,pend=0,cajas=[],tono={},hojasImg={},animId=0,abierto=false;
 const v={x:0,y:0,z:1};
 const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
 const romano=n=>{let s='';[[10,'x'],[9,'ix'],[5,'v'],[4,'iv'],[1,'i']].forEach(([q,t])=>{while(n>=q){s+=t;n-=q}});return s};

 // ---------- el árbol del modo, sin nudos de un solo hijo ----------
 const monta=()=>{const{E,camino,M,P,meta,intentos,colorClado,color}=A(),m=new Map(),nuevo=(c,p)=>({c,k:-1,hs:[],p,n:0,h:0,d:0,a:0,r:0}),r0=nuevo(M.raiz,null);m.set(M.raiz,r0);
  M.esp.forEach(k=>{const cam=camino[k];let p=r0;for(let i=cam.indexOf(M.raiz)+1;i<cam.length;i++){let q=m.get(cam[i]);if(!q){q=nuevo(cam[i],p);m.set(cam[i],q);p.hs.push(q)}p=q}p.hs.push({c:-1,k,hs:[],p,n:1,h:0,d:0,a:0,r:R})});
  const comprime=n=>{n.hs=n.hs.map(h=>{while(h.k<0&&h.hs.length===1)h=h.hs[0];h.p=n;return h});n.hs.forEach(comprime)};comprime(r0);
  const mide=(n,d)=>{n.d=d;if(n.k>=0)return;n.hs.forEach(h=>mide(h,d+1));n.n=n.hs.reduce((s,h)=>s+h.n,0);n.h=1+Math.max(...n.hs.map(h=>h.h));n.hs.sort((a,b)=>a.n-b.n||(a.k>=0?a.k:a.c)-(b.k>=0?b.k:b.c))};mide(r0,0);
  L=[];G=[];const pone=n=>{if(n.k>=0){n.i=L.length;L.push(n);return}n.i0=L.length;n.hs.forEach(pone);n.i1=L.length-1;G.push(n)};pone(r0);
  const t=L.length,ang=i=>(i+.5)/t*TAU-Math.PI/2;
  L.forEach(h=>{h.a=ang(h.i);h.r=R});G.forEach(n=>{n.a=(ang(n.i0)+ang(n.i1))/2;n.r=n===r0?0:R*Math.pow(n.d/(n.d+n.h),.6)});
  [...L,...G].forEach(n=>{n.x=n.r*Math.cos(n.a);n.y=n.r*Math.sin(n.a);n.b=Math.min(5,Math.floor(Math.log2(n.n)/1.7));n.col=(n.k>=0?color(n.k):colorClado(n.c)).replace(/^var\(|\)$/g,'')});
  raiz=r0;Gt=G.slice().sort((a,b)=>b.n-a.n||a.d-b.d);
  // grupos de trazo: un camino por color y grosor
  grupos=new Map();[...G,...L].forEach(n=>{const k=n.col+'|'+n.b;if(!grupos.has(k))grupos.set(k,[]);grupos.get(k).push(n)});
  // la rama de la especie de la partida y los intentos
  const km=P?meta():-1;oculta=L.find(h=>h.k===km)||null;rama=new Set();for(let n=oculta;n;n=n.p)rama.add(n);
  puestas=new Map();if(P)intentos().forEach((k,i)=>{if(k!==km)puestas.set(k,i+1)})};

 // ---------- vista ----------
 const mide=()=>{const r=caja.getBoundingClientRect();W=r.width;Hh=r.height;dpr=Math.min(self.devicePixelRatio||1,2.5);cv.width=Math.round(W*dpr);cv.height=Math.round(Hh*dpr);
  const lado=Math.min(W,Hh-130)/2,k=TAU*R/L.length;z0=lado/(R+70);
  // si a ese tamaño ya salen los nombres de las especies, se deja margen para ellos; si no caben, se empieza justo por debajo
  if(k*z0>=11){const zn=Math.min((lado-190)/R,14.9/k);z0=k*zn>=11?zn:10.9/k}
  zMax=Math.max(z0*6,64*L.length/(TAU*R))};
 const entero=()=>({x:W/2,y:Hh/2+8,z:z0});
 const pide=()=>{if(!pend)pend=requestAnimationFrame(pinta)};
 const zoomEn=(px,py,f)=>{const z2=Math.max(z0*.7,Math.min(zMax,v.z*f));v.x=px-(px-v.x)*z2/v.z;v.y=py-(py-v.y)*z2/v.z;v.z=z2;pide()};
 const anima=(d,ms=650)=>{cancelAnimationFrame(animId);if(matchMedia('(prefers-reduced-motion:reduce)').matches){Object.assign(v,d);return pide()}
  const o={...v},t0=performance.now(),c0=[(W/2-o.x)/o.z,(Hh/2-o.y)/o.z],c1=[(W/2-d.x)/d.z,(Hh/2-d.y)/d.z];
  const paso=t=>{const u=Math.min(1,(t-t0)/ms),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;v.z=Math.exp(Math.log(o.z)+(Math.log(d.z)-Math.log(o.z))*e);
   const cx=c0[0]+(c1[0]-c0[0])*e,cy=c0[1]+(c1[1]-c0[1])*e;v.x=W/2-cx*v.z;v.y=Hh/2-cy*v.z;pinta();if(u<1)animId=requestAnimationFrame(paso)};animId=requestAnimationFrame(paso)};
 const haciaNudo=(n,z)=>({z,x:W/2-n.x*z,y:Hh/2-n.y*z});
 const paso=()=>TAU*R*v.z/L.length;   // píxeles entre dos especies vecinas del borde

 // ---------- dibujo ----------
 const lamina=s=>{if(hojasImg[s]===undefined){hojasImg[s]=null;const im=new Image();im.onload=()=>{hojasImg[s]=im;pide()};im.src=`fotos/med${s}.jpg`}return hojasImg[s]};
 const pinta=()=>{pend=0;if(!abierto)return;const z=v.z,{E,C,propio,vulgar}=A(),esp=paso();cajas=[];
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,Hh);ctx.lineCap='round';ctx.lineJoin='round';
  ctx.save();ctx.translate(v.x,v.y);ctx.scale(z,z);
  const tronco=n=>{if(n.p){ctx.moveTo(n.p.r*Math.cos(n.a),n.p.r*Math.sin(n.a));ctx.lineTo(n.x,n.y)}},
   arco=n=>{if(n.k<0&&n.r>0&&n.hs.length>1){const a0=n.hs[0].a,a1=n.hs[n.hs.length-1].a;ctx.moveTo(n.r*Math.cos(a0),n.r*Math.sin(a0));ctx.arc(0,0,n.r,a0,a1)}};
  ctx.globalAlpha=.9;grupos.forEach((ns,k)=>{const[c,b]=k.split('|');ctx.strokeStyle=tono[c]||tono.tinta;ctx.lineWidth=(.55+b*.5)/z;ctx.beginPath();ns.forEach(n=>{tronco(n);arco(n)});ctx.stroke()});ctx.globalAlpha=1;
  // la rama de la especie de la partida, en sanguina
  if(oculta){ctx.strokeStyle=tono.sanguina;ctx.lineWidth=3.2/z;ctx.beginPath();rama.forEach(n=>{tronco(n);if(n.p&&n.p.r>0){const a0=Math.min(n.a,n.p.a),a1=Math.max(n.a,n.p.a);ctx.moveTo(n.p.r*Math.cos(a0),n.p.r*Math.sin(a0));ctx.arc(0,0,n.p.r,a0,a1)}});ctx.stroke()}
  ctx.restore();
  const sx=n=>n.x*z+v.x,sy=n=>n.y*z+v.y,dentro=(x,y,m)=>x>-m&&x<W+m&&y>-m&&y<Hh+m;
  const libre=(x0,y0,x1,y1)=>!cajas.some(c=>x0<c.x1&&x1>c.x0&&y0<c.y1&&y1>c.y0);
  const rotulo=(t,x,y,o)=>{ctx.font=o.f;ctx.textAlign=o.al||'center';ctx.textBaseline='middle';const w=ctx.measureText(t).width,x0=o.al==='left'?x:o.al==='right'?x-w:x-w/2,h=o.h;
   if(!o.fuerza&&!libre(x0-3,y-h/2-2,x0+w+3,y+h/2+2))return false;
   ctx.lineWidth=4;ctx.strokeStyle=tono.papel;ctx.strokeText(t,x,y);ctx.fillStyle=o.c||tono.tinta;ctx.fillText(t,x,y);cajas.push({x0:x0-3,y0:y-h/2-2,x1:x0+w+3,y1:y+h/2+2,n:o.n});return true};
  const punto=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r+1.6,0,TAU);ctx.fillStyle=tono.papel;ctx.fill();ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=c;ctx.fill()};
  const nombre=h=>propio(h.k)?vulgar(h.k).split(',')[0]:E[h.k][0];
  // especies del borde
  if(esp>=11){const fs=esp>=15?13:11,foto=esp>=22,d=foto?Math.min(esp-4,46):0,sep=foto?d+11:8;
   for(const h of L){const x=sx(h),y=sy(h);if(!dentro(x,y,360))continue;const cos=Math.cos(h.a),sin=Math.sin(h.a),esOc=h===oculta,nf=puestas.get(h.k),c=esOc?tono.sanguina:tono.tinta;
    if(foto){const cx=x+cos*(d/2+5),cy=y+sin*(d/2+5),f=typeof FG!=='undefined'&&FG[E[h.k][3]],im=f&&lamina(Math.floor(f[2]/FG_N/FG_N));
     ctx.beginPath();ctx.arc(cx,cy,d/2+1.5,0,TAU);ctx.fillStyle=esOc?tono.sanguina:tono.tinta;ctx.fill();
     if(im){const q=im.width/FG_N;ctx.save();ctx.beginPath();ctx.arc(cx,cy,d/2,0,TAU);ctx.clip();ctx.drawImage(im,(f[2]%FG_N)*q,(Math.floor(f[2]/FG_N)%FG_N)*q,q,q,cx-d/2,cy-d/2,d,d);ctx.restore()}
     else{ctx.beginPath();ctx.arc(cx,cy,d/2,0,TAU);ctx.fillStyle=tono[h.col]||tono.madera;ctx.globalAlpha=f?.25:.5;ctx.fill();ctx.globalAlpha=1}}
    else punto(x,y,esOc?4:nf?3.2:1.8,esOc?tono.sanguina:nf?tono.tinta:(tono[h.col]||tono.tinta));
    const izq=cos<0,p=propio(h.k),t1=(nf?`fig. ${romano(nf)} · `:'')+nombre(h),t2=p&&esp>=15?E[h.k][0]:'';
    ctx.save();ctx.translate(x,y);ctx.rotate(izq?h.a+Math.PI:h.a);ctx.textBaseline='middle';ctx.textAlign=izq?'right':'left';const s=izq?-1:1;
    ctx.font=`${p?'700':'italic 700'} ${fs}px "Old Standard TT",Georgia,serif`;ctx.lineWidth=3.5;ctx.strokeStyle=tono.papel;ctx.strokeText(t1,s*sep,0);ctx.fillStyle=c;ctx.fillText(t1,s*sep,0);
    if(t2){const w=ctx.measureText(t1).width;ctx.font=`italic 400 ${fs}px "Old Standard TT",Georgia,serif`;ctx.strokeText(t2,s*(sep+w+7),0);ctx.fillStyle=esOc?c:tono.suave;ctx.fillText(t2,s*(sep+w+7),0)}
    ctx.restore()}}
  else{if(esp>=3.5){L.forEach(h=>{if(h===oculta||puestas.has(h.k))return;const x=sx(h),y=sy(h);if(dentro(x,y,6)){ctx.beginPath();ctx.arc(x,y,Math.min(1.8,esp/3),0,TAU);ctx.fillStyle=tono[h.col]||tono.tinta;ctx.fill()}})}
   // sin sitio para todos los nombres: se marcan la especie de la partida y los intentos
   const marca=(h,t,c,r)=>{const x=sx(h),y=sy(h);if(!dentro(x,y,40))return;punto(x,y,r,c);const cos=Math.cos(h.a),sin=Math.sin(h.a);
    rotulo(t,x+cos*12,y+sin*12,{f:'700 13px "Old Standard TT",Georgia,serif',h:15,al:Math.abs(cos)<.35?'center':cos<0?'right':'left',c,n:h})};
   if(oculta)marca(oculta,nombre(oculta),tono.sanguina,4.5);
   L.forEach(h=>{const nf=puestas.get(h.k);if(nf)marca(h,`fig. ${romano(nf)}`,tono.tinta,3.2)})}
  // nombres de los grupos, de mayor a menor, mientras quepan
  let puestos=0;for(const n of Gt){const ext=n.n*esp;if(ext<34||puestos>70)break;const x=sx(n),y=sy(n);if(!dentro(x,y,20))continue;
   const fs=ext>=420?17:ext>=140?15:13,gen=['género','subgénero'].includes(C[n.c][1]),en=rama.has(n);
   const o={f:`${gen?'italic ':''}400 ${fs}px "IM Fell English SC","IM Fell English",Georgia,serif`,h:fs+2,n,c:en?tono.sanguina:tono.tinta};
   if(rotulo(C[n.c][0],x,y-fs*.85,o)||rotulo(C[n.c][0],x,y+fs*.95,o)){punto(x,y,2.4,en?tono.sanguina:tono.tinta);puestos++}}};

 // ---------- tocar ----------
 const toca=(x,y)=>{const{ficha,fichaEsp}=A();for(let i=cajas.length-1;i>=0;i--){const c=cajas[i];if(c.n&&x>=c.x0&&x<=c.x1&&y>=c.y0&&y<=c.y1)return c.n.k>=0?fichaEsp(c.n.k):ficha(c.n.c)}
  const wx=(x-v.x)/v.z,wy=(y-v.y)/v.z,rr=Math.hypot(wx,wy),esp=paso();
  if(esp>=7&&rr>=R-12/v.z&&rr<=R+(esp>=11?340:18)/v.z){const a=((Math.atan2(wy,wx)+Math.PI/2)%TAU+TAU)%TAU;return fichaEsp(L[Math.min(L.length-1,Math.floor(a/TAU*L.length))].k)}
  let m=null,md=22;G.forEach(n=>{const d=Math.hypot(n.x*v.z+v.x-x,n.y*v.z+v.y-y);if(d<md){md=d;m=n}});if(m)ficha(m.c)};

 // ---------- gestos ----------
 const dedos=new Map();let toque=null;
 const gestos=()=>{
  cv.addEventListener('pointerdown',e=>{cancelAnimationFrame(animId);caja.classList.add('visto');cv.setPointerCapture(e.pointerId);dedos.set(e.pointerId,[e.offsetX,e.offsetY]);toque=dedos.size===1?{x:e.offsetX,y:e.offsetY,t:performance.now(),m:0}:null});
  cv.addEventListener('pointermove',e=>{const p=dedos.get(e.pointerId);if(!p)return;const q=[e.offsetX,e.offsetY];
   if(dedos.size===1){v.x+=q[0]-p[0];v.y+=q[1]-p[1];if(toque)toque.m+=Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1]);dedos.set(e.pointerId,q);return pide()}
   const o=[...dedos.entries()].find(([i])=>i!==e.pointerId)[1],d0=Math.hypot(p[0]-o[0],p[1]-o[1]),d1=Math.hypot(q[0]-o[0],q[1]-o[1]),m0=[(p[0]+o[0])/2,(p[1]+o[1])/2],m1=[(q[0]+o[0])/2,(q[1]+o[1])/2];
   v.x+=m1[0]-m0[0];v.y+=m1[1]-m0[1];dedos.set(e.pointerId,q);if(d0>0)zoomEn(m1[0],m1[1],d1/d0);else pide()});
  const suelta=e=>{if(!dedos.delete(e.pointerId))return;if(toque&&e.type==='pointerup'&&toque.m<9&&performance.now()-toque.t<600)toca(e.offsetX,e.offsetY);toque=null};
  cv.addEventListener('pointerup',suelta);cv.addEventListener('pointercancel',suelta);
  cv.addEventListener('wheel',e=>{e.preventDefault();zoomEn(e.offsetX,e.offsetY,Math.exp(-e.deltaY*(e.deltaMode?.05:.0016)))},{passive:false});
  cv.addEventListener('keydown',e=>{const k=e.key,d=60;if(k==='+'||k==='=')zoomEn(W/2,Hh/2,1.5);else if(k==='-')zoomEn(W/2,Hh/2,1/1.5);else if(k==='0')anima(entero());
   else if(k==='ArrowLeft'){v.x+=d;pide()}else if(k==='ArrowRight'){v.x-=d;pide()}else if(k==='ArrowUp'){v.y+=d;pide()}else if(k==='ArrowDown'){v.y-=d;pide()}else return;e.preventDefault()})};

 // ---------- abrir y cerrar ----------
 const crea=()=>{caja=document.createElement('div');caja.id='expl';caja.hidden=true;caja.setAttribute('role','dialog');caja.setAttribute('aria-label','Árbol explorable');
  caja.innerHTML=`<canvas tabindex="0" aria-label="Árbol entero del modo, dibujado en círculo. Se mueve con las flechas y se acerca con las teclas más y menos."></canvas>
<div class="ex-cab"><p><b>Tabula universalis</b><span id="ex-sub"></span></p><button data-x="cerrar">Cerrar</button></div>
<div class="ex-pie"><p class="ex-ay">Arrastra para moverte, pellizca para acercar y toca un nombre para abrir su ficha.</p>
<div class="ex-bot"><button data-x="menos" aria-label="Alejar">−</button><button data-x="mas" aria-label="Acercar">+</button><button data-x="todo">Árbol entero</button><button data-x="meta" class="pri">Ir a la especie</button></div></div>`;
  document.body.appendChild(caja);cv=caja.querySelector('canvas');ctx=cv.getContext('2d');gestos();
  caja.addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(!b)return;const x=b.dataset.x;
   if(x==='cerrar')cierra();else if(x==='mas')anima({...zoomDe(1.7)},260);else if(x==='menos')anima({...zoomDe(1/1.7)},260);else if(x==='todo')anima(entero());
   else if(x==='meta'&&oculta)anima(haciaNudo(oculta,Math.min(zMax,Math.max(z0*2,30*L.length/(TAU*R)))),900)});
  addEventListener('resize',()=>{if(!abierto)return;const c=[(W/2-v.x)/v.z,(Hh/2-v.y)/v.z];mide();v.z=Math.max(z0*.7,Math.min(zMax,v.z));v.x=W/2-c[0]*v.z;v.y=Hh/2-c[1]*v.z;pide()});
  addEventListener('popstate',()=>{if(abierto)cierra(true)});
  addEventListener('keydown',e=>{if(abierto&&e.key==='Escape'&&!document.querySelector('dialog[open]'))cierra()})};
 const zoomDe=f=>{const z2=Math.max(z0*.7,Math.min(zMax,v.z*f));return{z:z2,x:W/2-(W/2-v.x)*z2/v.z,y:Hh/2-(Hh/2-v.y)*z2/v.z}};
 const abre=()=>{if(!A()?.M||!A().P)return;if(!caja)crea();monta();
  tono={tinta:css('--tinta'),suave:css('--suave'),papel:css('--papel'),sanguina:css('--sanguina'),madera:css('--madera')};new Set([...L,...G].map(n=>n.col)).forEach(c=>tono[c]=css(c));
  const{M}=A();caja.querySelector('#ex-sub').textContent=`${M.lat}: ${L.length} especies y ${G.length} grupos`;caja.querySelector('[data-x=meta]').hidden=!oculta;
  caja.classList.remove('visto');caja.hidden=false;abierto=true;document.documentElement.classList.add('con-expl');mide();Object.assign(v,entero());pinta();
  try{history.pushState({expl:1},'')}catch{}
  document.fonts?.ready.then(pide);cv.focus({preventScroll:true})};
 const cierra=desdeAtras=>{if(!abierto)return;abierto=false;cancelAnimationFrame(animId);caja.hidden=true;document.documentElement.classList.remove('con-expl');
  if(!desdeAtras&&history.state?.expl)try{history.back()}catch{}};
 return{abre,cierra,estado:()=>({abierto,especies:L.length,grupos:G.length,z:v.z,z0,zMax,paso:abierto?paso():0,rotulos:cajas.length,oculta:oculta?oculta.k:-1,rama:rama.size}),
  // para las pruebas: posición en pantalla de un grupo por su nombre o de la especie de la partida, y salto a ella
  donde:n=>{const g=n===undefined?oculta:G.find(x=>A().C[x.c][0]===n);return g?[g.x*v.z+v.x,g.y*v.z+v.y]:null},ir:d=>{Object.assign(v,d);pinta()}}})();
