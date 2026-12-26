// Arbor vitae: sonidos de gabinete. No hay grabaciones: todo se sintetiza con Web Audio
// (ruido filtrado para papel, plumilla y madera; senos amortiguados para campanillas; silbos y
// zumbidos modulados para la selva del ambiente).
const SON=(()=>{
 const AC=self.AudioContext||self.webkitAudioContext;
 const lee=k=>{try{return localStorage.getItem('arbor-'+k)}catch{return null}},pon=(k,v)=>{try{localStorage.setItem('arbor-'+k,v)}catch{}};
 let ctx=null,sal=null,ruido=null,on=lee('son')!=='0',amb=lee('amb2')===null?1:Math.min(3,+lee('amb2')||0),gesto=false,nAmb=null,tAmb=0;
 const AMB=['no','selva','chimenea','caja de música'];
 const monta=c=>{const m=c.createGain();m.gain.value=.55;m.connect(c.destination);const n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return[m,b]};
 const ini=()=>{if(!AC||!gesto)return false;if(!ctx)[sal,ruido]=monta(ctx=new AC());if(ctx.state==='suspended')ctx.resume();return true};
 // ráfaga de ruido filtrado con envolvente: papel, plumilla, madera, clics
 const rz=(c,m,b,t,d,o)=>{const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;s.loop=true;
  f.type=o.tipo||'bandpass';f.frequency.setValueAtTime(o.f,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+d);f.Q.value=o.q||.8;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.g,t+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0001,t+d);
  s.connect(f);f.connect(g);g.connect(m);s.start(t,Math.random()*1.5);s.stop(t+d+.05)};
 // tono amortiguado: golpes sordos y campanillas
 const tn=(c,m,t,d,o)=>{const s=c.createOscillator(),g=c.createGain();s.type=o.tipo||'sine';s.frequency.setValueAtTime(o.f,t);if(o.f2)s.frequency.exponentialRampToValueAtTime(o.f2,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.g,t+(o.a||.004));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(g);g.connect(m);s.start(t);s.stop(t+d+.05)};
 const campana=(c,m,t,f,g,d)=>{tn(c,m,t,d,{f,g});tn(c,m,t,d*.6,{f:f*2.76,g:g*.3});tn(c,m,t,d*.35,{f:f*5.4,g:g*.12})};
 const S={
  // tipo de imprenta al escribir un intento
  tipo:(c,m,b,t)=>{rz(c,m,b,t,.05,{tipo:'lowpass',f:2400,g:.3,a:.001});tn(c,m,t,.1,{f:150,f2:70,g:.28,a:.002});rz(c,m,b,t+.012,.03,{f:4200,q:3,g:.1,a:.001})},
  // plumilla que rasca el papel al trazarse la rama
  pluma:(c,m,b,t)=>{let x=t+.16;for(let i=0;i<6;i++){const d=.07+Math.random()*.08;rz(c,m,b,x,d,{f:3000+Math.random()*2400,f2:2600+Math.random()*2600,q:1.3,g:.2+Math.random()*.1,a:.02});x+=d+.02+Math.random()*.05}},
  // hoja gruesa que pasa
  hoja:(c,m,b,t)=>{rz(c,m,b,t,.4,{f:800,f2:3400,q:.7,g:.4,a:.09});rz(c,m,b,t+.3,.14,{tipo:'highpass',f:2600,g:.14,a:.02})},
  // cajón de madera al abrir una ficha
  cajon:(c,m,b,t)=>{rz(c,m,b,t,.2,{tipo:'lowpass',f:420,f2:900,g:.22,a:.05});tn(c,m,t+.19,.13,{f:190,f2:115,g:.3,a:.002});rz(c,m,b,t+.19,.04,{tipo:'lowpass',f:1300,g:.2,a:.001})},
  // sello de lacre y campanilla al acertar
  lacre:(c,m,b,t)=>{tn(c,m,t,.2,{f:120,f2:52,g:.36,a:.003});rz(c,m,b,t,.07,{tipo:'lowpass',f:900,g:.2,a:.002});campana(c,m,t+.22,1568,.12,1.7);campana(c,m,t+.4,2093,.09,1.9)},
  // campana grave de reloj al agotar los intentos
  fin:(c,m,b,t)=>{campana(c,m,t,392,.13,2.4);campana(c,m,t+.7,330,.11,2.6)},
  // tictac de reloj de sobremesa cuando quedan pocos intentos
  reloj:(c,m,b,t)=>{[0,.5,1,1.5].forEach((x,i)=>rz(c,m,b,t+x,.03,{f:i%2?1900:2400,q:9,g:1.6,a:.001}))},
  // pista: roce de papel y una nota de campanilla
  pista:(c,m,b,t)=>{rz(c,m,b,t,.18,{f:2200,f2:3200,q:.9,g:.2,a:.04});campana(c,m,t+.12,1175,.1,1.1)},
  // nota de caja de música (ambiente)
  nota:(c,m,b,t,f)=>{tn(c,m,t,1.9,{f,g:.035,a:.003});tn(c,m,t,.5,{f:f*3,g:.008,a:.002})},
  // selva (ambiente): silbo de ave que baja o sube, repetido dos a cuatro veces
  silbo:(c,m,b,t)=>{const f=1900+Math.random()*1700,k=Math.random()<.5?.72:1.3,n=2+Math.floor(Math.random()*3),g=.03+Math.random()*.045,d=.11+Math.random()*.1;for(let i=0;i<n;i++)tn(c,m,t+i*(d+.09),d,{f,f2:f*k,g,a:.02})},
  // trino rápido de dos notas alternas
  trino:(c,m,b,t)=>{const f=2600+Math.random()*1500,n=5+Math.floor(Math.random()*7),g=.022+Math.random()*.033;for(let i=0;i<n;i++)tn(c,m,t+i*.065,.05,{f:i%2?f*1.18:f,f2:i%2?f*1.1:f*1.06,g,a:.008})},
  // arrullo grave y lejano, como de paloma o de rana arborícola
  arrullo:(c,m,b,t)=>{const f=430+Math.random()*190,g=.035+Math.random()*.025;[0,.34,.6].forEach((x,i)=>tn(c,m,t+x,i?.2:.3,{f,f2:f*.93,g,a:.05}))},
  // gota que cae de una hoja
  gota:(c,m,b,t)=>{const f=900+Math.random()*700;tn(c,m,t,.07,{f,f2:f*2.1,g:.03+Math.random()*.03,a:.003})},
  // grillo: tres pulsos agudos y breves
  grillo:(c,m,b,t)=>{const f=4300+Math.random()*600,g=.01+Math.random()*.012;for(let i=0;i<3;i++)tn(c,m,t+i*.055,.035,{f,g,a:.006})},
  // chasquido de leña (ambiente)
  chasquido:(c,m,b,t)=>rz(c,m,b,t,.02+Math.random()*.04,{tipo:'highpass',f:1500+Math.random()*2500,g:.02+Math.random()*.05,a:.001})};
 const toca=(n,x)=>{if(!on||!S[n]||!ini())return;try{S[n](ctx,sal,ruido,ctx.currentTime+.01,x)}catch{}};
 // ambiente opcional, muy bajo: rumor de chimenea con chasquidos, o caja de música lenta en escala pentatónica
 const ESC=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.5];let ult=3;
 // fondo de la selva: aire entre las hojas que sube y baja despacio, y un zumbido tenue de insectos
 const selva=(c,m,b,t)=>{const ss=[],g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.setTargetAtTime(1,t,1.5);g.connect(m);
  const osc=(f,dst,k)=>{const o=c.createOscillator(),a=c.createGain();o.frequency.value=f;a.gain.value=k;o.connect(a);a.connect(dst);o.start(t);ss.push(o)};
  const capa=(tipo,f,q,niv,lf,lk)=>{const s=c.createBufferSource(),fl=c.createBiquadFilter(),a=c.createGain();s.buffer=b;s.loop=true;fl.type=tipo;fl.frequency.value=f;fl.Q.value=q;a.gain.value=niv;s.connect(fl);fl.connect(a);a.connect(g);s.start(t,Math.random()*1.5);ss.push(s);lf.forEach((x,i)=>osc(x,a.gain,lk[i]));return a};
  capa('bandpass',700,.5,.11,[.07],[.05]);capa('highpass',3000,.5,.014,[.045],[.007]);capa('bandpass',5400,9,.028,[43,.11],[.02,.012]);
  return{g,ss}};
 const paraAmb=()=>{clearTimeout(tAmb);if(nAmb){try{nAmb.g.gain.setTargetAtTime(0,ctx.currentTime,.3);nAmb.ss.forEach(s=>s.stop(ctx.currentTime+1.5))}catch{}nAmb=null}};
 const sigue=()=>{if(!on||!amb||!ctx||document.hidden)return;
  if(amb===1){const r=Math.random();toca(r<.34?'silbo':r<.52?'trino':r<.64?'arrullo':r<.8?'gota':'grillo');if(Math.random()<.35)setTimeout(()=>toca('grillo'),300+Math.random()*500);tAmb=setTimeout(sigue,900+Math.random()*3600)}
  else if(amb===2){toca('chasquido');if(Math.random()<.3)setTimeout(()=>toca('chasquido'),60);tAmb=setTimeout(sigue,250+Math.random()*1400)}
  else{ult=Math.max(0,Math.min(ESC.length-1,ult+[-2,-1,-1,1,1,2][Math.floor(Math.random()*6)]));toca('nota',ESC[ult]);tAmb=setTimeout(sigue,[650,650,1300,1300,1950][Math.floor(Math.random()*5)])}};
 const ponAmb=()=>{paraAmb();if(!on||!amb||!ini())return;
  if(amb===1)nAmb=selva(ctx,sal,ruido,ctx.currentTime);
  if(amb===2){const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=ruido;s.loop=true;f.type='lowpass';f.frequency.value=260;g.gain.value=0;g.gain.setTargetAtTime(.11,ctx.currentTime,1.2);s.connect(f);f.connect(g);g.connect(sal);s.start();nAmb={g,ss:[s]}}
  tAmb=setTimeout(sigue,600)};
 const pinta=()=>{document.querySelectorAll('[data-son]').forEach(b=>{b.textContent='Sonido: '+(on?'sí':'no');b.setAttribute('aria-pressed',on)});
  document.querySelectorAll('[data-amb]').forEach(b=>{b.textContent='Ambiente: '+AMB[amb];b.disabled=!on})};
 const primer=()=>{if(gesto)return;gesto=true;if(on&&amb)ponAmb()};
 addEventListener('pointerdown',primer,true);addEventListener('keydown',primer,true);
 // en el móvil el permiso de audio llega al levantar el dedo: se reanuda entonces el contexto que quedó en espera
 const reanuda=()=>{if(ctx&&ctx.state==='suspended'&&on)ctx.resume()};addEventListener('pointerup',reanuda,true);addEventListener('touchend',reanuda,true);addEventListener('click',reanuda,true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)paraAmb();else if(gesto)ponAmb()});
 document.addEventListener('click',e=>{const b=e.target.closest('[data-son],[data-amb]');if(!b)return;
  if(b.dataset.son!==undefined){on=!on;pon('son',on?'1':'0');if(on)toca('pista')}else{amb=(amb+1)%4;pon('amb2',amb)}
  pinta();ponAmb()});
 // para las pruebas: sintetiza un sonido fuera de línea y devuelve su duración útil, pico y nivel medio
 const prueba=async n=>{const OC=self.OfflineAudioContext||self.webkitOfflineAudioContext,c=new OC(1,44100*4,44100),[m,b]=monta(c);S[n](c,m,b,.01,880);
  const d=(await c.startRendering()).getChannelData(0);let p=0,q=0,fin=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(a>p)p=a;q+=a*a;if(a>.003)fin=i}
  return{n,dur:+(fin/44100).toFixed(2),pico:+p.toFixed(3),rms:+Math.sqrt(q/Math.max(1,fin)).toFixed(4)}};
 // lo mismo para el fondo de la selva con unos cuantos cantos encima, durante s segundos
 const pruebaSelva=async(s=12)=>{const OC=self.OfflineAudioContext||self.webkitOfflineAudioContext,c=new OC(1,44100*s,44100),[m,b]=monta(c);selva(c,m,b,0);
  ['silbo','gota','trino','grillo','arrullo','silbo','grillo','gota'].forEach((n,i)=>S[n](c,m,b,1+i*(s-2)/8));
  const d=(await c.startRendering()).getChannelData(0);let p=0,q=0,q0=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(a>p)p=a;q+=a*a;if(i<44100)q0+=a*a}
  return{dur:s,pico:+p.toFixed(3),rms:+Math.sqrt(q/d.length).toFixed(4),rmsPrimerSegundo:+Math.sqrt(q0/44100).toFixed(4)}};
 return{toca,pinta,prueba,pruebaSelva,nombres:Object.keys(S),estado:()=>({on,amb:AMB[amb],ctx:ctx?ctx.state:null,fondo:!!nAmb})}})();
