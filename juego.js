{
// ---------- árbol ----------
const C=DATOS.clados,E=DATOS.especies,$=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const camino=E.map(e=>{const r=[];for(let i=e[2];i>=0;i=C[i][2])r.push(i);return r.reverse()});
const hijos=C.map(()=>0),cuantas=C.map(()=>0);
C.forEach(c=>{if(c[2]>=0)hijos[c[2]]++});E.forEach((e,k)=>{hijos[e[2]]++;camino[k].forEach(i=>cuantas[i]++)});
const comun=(a,b)=>{const p=camino[a],q=camino[b];let n=0;while(n<p.length&&n<q.length&&p[n]===q[n])n++;return p[n-1]};
const clado=n=>C.findIndex(c=>c[0]===n);
const REINOS=['Metazoa','Viridiplantae','Fungi','Bacteria','Archaea'].map(n=>[clado(n),n]);
const color=k=>{for(const[i,n]of REINOS)if(camino[k].includes(i))return`var(--c-${n})`;return'var(--c-otros)'};
// Medallón grabado: silueta con aguada del color de su reino, contorno de tinta y tramado
const med=(n,c)=>{const b=DATOS.iconos[n],m=n[0]==='@';return`<span class="disco" style="--c:${c}"><svg class="med" viewBox="-90 -90 692 692" aria-hidden="true"><circle class="mf" cx="256" cy="256" r="332"/><circle class="mp" cx="256" cy="256" r="306"/><g class="${m?'mano':'gi'}"><g class="a">${b}</g>${m?'':`<g class="b">${b}</g>`}</g></svg></span>`};
const disco=k=>med(E[k][5],color(k));
// Medallón con la fotografía de la especie virada a sepia; si no hay foto, el medallón grabado
const rom=n=>{let r='';[[10,'x'],[9,'ix'],[5,'v'],[4,'iv'],[1,'i']].forEach(([v,t])=>{while(n>=v){r+=t;n-=v}});return r};
// FG (fotosg.js): taxid → [ancho, alto, casilla de medallón, tira t<n>.webp, y dentro de la tira, alto de la tira]
const celdaG=f=>`background-image:url(fotos/t${f[3]}.webp);background-size:${FG_W/f[0]*100}% auto;background-position:0 ${f[5]>f[1]?f[4]/(f[5]-f[1])*100:0}%`;
const cubre=f=>{const r=f[0]/f[1];return r>1?`height:100%;width:${r*100}%;margin-left:${(1-r)*50}%`:`width:100%;height:${100/r}%;margin-top:${(1-1/r)*38}%`};
const discoFoto=(k,grande)=>{const f=typeof FG!=='undefined'&&FG[E[k][3]];if(!f)return disco(k);
 return grande?`<span class="disco fo gr"><span style="${celdaG(f)};${cubre(f)}"></span></span>`:`<span class="disco fo" style="background-image:url(fotos/med${Math.floor(f[2]/FG_N/FG_N)}.jpg);background-size:${FG_N*100}%;background-position:${f[2]%FG_N/(FG_N-1)*100}% ${Math.floor(f[2]/FG_N)%FG_N/(FG_N-1)*100}%"></span>`};
const colorClado=i=>{for(let j=i;j>=0;j=C[j][2]){const r=REINOS.find(x=>x[0]===j);if(r)return`var(--c-${r[1]})`}return'var(--c-otros)'};
const iconoClado=i=>{for(let j=i;j>=0;j=C[j][2])if(DATOS.mapa[C[j][0]])return DATOS.mapa[C[j][0]];return'@cocos'};
const discoClado=i=>med(iconoClado(i),colorClado(i));
const lamina=(h,c)=>`<svg class="emb" viewBox="-100 -100 200 200" aria-hidden="true"${c?` style="--c:${c}"`:''}>${h}</svg>`;
const ROMANO=['I','II','III','IV','V','VI','VII','VIII','IX'];
const propio=k=>E[k][1]&&E[k][1][0]!=='~',vulgar=k=>E[k][1].replace(/^~/,'');
const llamar=k=>propio(k)?vulgar(k).split(',')[0]:E[k][0];
const dosNombres=k=>propio(k)?`<b>${esc(vulgar(k))}</b><i>${esc(E[k][0])}</i>`:`<b><i>${esc(E[k][0])}</i></b><span>${esc(vulgar(k))}</span>`;
const latin0=i=>['género','subgénero'].includes(C[i][1])?`<i>${esc(C[i][0])}</i>`:esc(C[i][0]);
// Tiempo geológico: edad del nodo en millones de años (TimeTree), con el periodo geológico al que corresponde
const PERIODOS=[[2.58,'Cuaternario'],[23,'Neógeno'],[66,'Paleógeno'],[145,'Cretácico'],[201,'Jurásico'],[252,'Triásico'],[299,'Pérmico'],[359,'Carbonífero'],[419,'Devónico'],[444,'Silúrico'],[485,'Ordovícico'],[539,'Cámbrico'],[1000,'Neoproterozoico'],[1600,'Mesoproterozoico'],[2500,'Paleoproterozoico'],[4031,'Arcaico'],[1e9,'Hádico']];
const edad=i=>typeof EDADES!=='undefined'?EDADES[C[i][0]]:undefined;
const ma=x=>x>=1000?(x/1000).toFixed(1).replace('.',',')+' Ga':String(x).replace('.',',')+' Ma';
const periodo=x=>PERIODOS.find(p=>x<=p[0])[1];
const hace=i=>{const x=edad(i);return x===undefined?'':`hace unos ${ma(x)} (${periodo(x)})`};
// Un grupo dado como pista de carácter no enseña su nombre hasta que un intento llega a él o más adentro
const oculto=i=>!!P&&!P.fin&&P.jug.some(j=>j.p&&j.c&&cp(j.p)===i)&&!intentos().some(k=>k!==meta()&&fondo(comun(k,meta()))>=fondo(i));
const latin=i=>oculto(i)?'<span class="inc">grupo de la pista</span>':latin0(i);

// ---------- modos, niveles y sorteo ----------
// Cada modo abarca uno o más clados. Bacterias y arqueas no forman un clado: su nudo común es Biota.
const MODOS=[
 {id:'procariotas',n:'Bacterias y arqueas',lat:'Bacteria · Archaea',d:'Los dos dominios procariotas',r:['Bacteria','Archaea'],base:'Biota',c:'var(--c-Bacteria)',e:()=>GRAB.microbios()},
 {id:'plantas',n:'Plantas',lat:'Archaeplastida',d:'Plantas terrestres, algas verdes y algas rojas',r:['Archaeplastida'],c:'var(--c-Viridiplantae)',e:()=>GRAB.helecho()},
 {id:'animales',n:'Animales',lat:'Holozoa',d:'De las esponjas a los vertebrados, con sus parientes unicelulares',r:['Holozoa'],c:'var(--c-Metazoa)',e:()=>GRAB.medusa()},
 {id:'hongos',n:'Hongos',lat:'Holomycota',d:'Setas, mohos, levaduras y líquenes',r:['Holomycota'],c:'var(--c-Fungi)',e:()=>GRAB.seta()},
 {id:'todo',n:'Árbol completo',lat:'Biota',d:'Todo junto, con los protistas. El más difícil',r:['Biota'],c:'var(--c-otros)',e:()=>GRAB.radiolario('Biota',{n:12,tipo:1,alt:true,J:5,R:40})},
 {id:'mamiferos',n:'Mamíferos',lat:'Mammalia',d:'Monotremas, marsupiales y placentarios',r:['Mammalia'],c:'var(--c-Metazoa)',e:()=>GRAB.radiolario('Mammalia',{n:10,tipo:0,alt:true,J:4,R:42})},
 {id:'aves',n:'Aves',lat:'Aves',d:'De las ratites a los pájaros cantores',r:['Aves'],c:'var(--c-otros)',e:()=>GRAB.radiolario('Aves',{n:16,tipo:1,alt:false,J:3,R:36})},
 {id:'insectos',n:'Insectos',lat:'Insecta',d:'El grupo animal con más especies descritas',r:['Insecta'],c:'var(--c-Fungi)',e:()=>GRAB.radiolario('Insecta',{n:6,tipo:0,alt:true,J:6,R:44})},
 {id:'flores',n:'Plantas con flor',lat:'Magnoliopsida',d:'Las angiospermas, según APG IV',r:['Magnoliopsida'],c:'var(--c-Viridiplantae)',e:()=>GRAB.radiolario('Magnoliopsida',{n:9,tipo:1,alt:true,J:4,R:38})}];
MODOS.forEach(m=>{m.ri=m.r.map(clado);m.raiz=clado(m.base||m.r[0]);m.esp=E.map((_,k)=>k).filter(k=>m.ri.some(i=>camino[k].includes(i)))});
const NIVEL=[{n:'Estudiante',max:20,pistas:true,cuenta:true,notas:true,t:'20 intentos, pistas, descripción de cada grupo y recuento de las especies que aún encajan.'},{n:'Investigador',max:15,pistas:true,notas:true,t:'15 intentos, pistas y descripción de cada grupo.'},{n:'Sistemático',max:12,latin:true,t:'12 intentos, sin pistas y solo con nombres científicos. Las descripciones llegan al terminar.'}];
const COSTE=3,EPOCA=new Date(2026,11,25);
const azar=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// Cada gran rama tiene su cuota para que los vertebrados no acaparen el sorteo
const CUOTA=[['Vertebrata',.25],['Metazoa',.27],['Viridiplantae',.22],['Fungi',.08],['Bacteria',.08],['Archaea',.02],['Biota',.08]].map(([n,q])=>[clado(n),q]);
const estrato=camino.map(p=>CUOTA.findIndex(([i])=>p.includes(i)));
const enEstrato=CUOTA.map((_,j)=>estrato.filter(x=>x===j).length);
const peso=k=>CUOTA[estrato[k]][1]/enEstrato[estrato[k]];
const numDia=()=>{const h=new Date();return Math.max(0,Math.round((new Date(h.getFullYear(),h.getMonth(),h.getDate())-EPOCA)/864e5))};
const delDia=(m,d)=>{const r=azar(2026+MODOS.indexOf(m)*977+Math.floor(d/m.esp.length)*31);return m.esp.map(k=>[-Math.log(r()+1e-12)/peso(k),k]).sort((a,b)=>a[0]-b[0])[d%m.esp.length][1]};
const sortear=m=>{let t=Math.random()*m.esp.reduce((s,k)=>s+peso(k),0);for(const k of m.esp)if((t-=peso(k))<=0)return k;return m.esp[0]};

// ---------- estado ----------
const lee=(k,d)=>{try{return JSON.parse(localStorage.getItem('arbor-'+k))??d}catch{return d}};
const guarda=(k,v)=>{try{localStorage.setItem('arbor-'+k,JSON.stringify(v))}catch{}};
const porId=new Map(E.map((e,k)=>[e[3],k]));
let tNueva=0,M=null,P=null,tipo=lee('tipo','dia')==='libre'?'libre':'dia',aviso='';
// P: {modo, dia, nivel, meta(taxid), jug:[taxid | {p:nombre de clado}], fin:'gana'|'pierde'|null}
const nivelPref=()=>NIVEL[lee('nivel',1)]?lee('nivel',1):1;
const nueva=()=>tipo==='dia'?{modo:M.id,dia:numDia(),nivel:nivelPref(),meta:E[delDia(M,numDia())][3],jug:[],fin:null}:{modo:M.id,nivel:nivelPref(),meta:E[sortear(M)][3],jug:[],fin:null};
const valida=(p,m)=>p&&p.modo===m.id&&m.esp.includes(porId.get(p.meta))&&Array.isArray(p.jug)&&p.jug.every(j=>j.p?camino[porId.get(p.meta)].some(i=>C[i][0]===j.p):m.esp.includes(porId.get(j)))&&NIVEL[p.nivel];
const clave=()=>`partida-${M.id}-${tipo}`;
const salva=()=>{guarda(clave(),P);guarda('tipo',tipo)};
const meta=()=>porId.get(P.meta),nv=()=>NIVEL[P.nivel];
const cp=n=>camino[meta()].find(i=>C[i][0]===n); // clado de una pista: siempre está en el linaje de la especie oculta
const gastado=()=>P.jug.reduce((s,j)=>s+(j.p?COSTE:1),0);
const intentos=()=>P.jug.filter(j=>!j.p).map(j=>porId.get(j));
const fondo=i=>camino[meta()].indexOf(i);
const mejor=()=>P.jug.reduce((m,j)=>{const k=j.p?null:porId.get(j);if(k===meta())return m;const i=j.p?cp(j.p):comun(k,meta());return fondo(i)>fondo(m)?i:m},M.raiz);
const siguiente=()=>camino[meta()].slice(fondo(mejor())+1).find(i=>hijos[i]>1);
const candidatas=()=>M.esp.reduce((s,k)=>s+P.jug.every(j=>j.p?camino[k].includes(cp(j.p)):porId.get(j)!==k&&comun(porId.get(j),k)===comun(porId.get(j),meta())),0);

// Cuaderno personal: especies y grupos que ya han salido en tus partidas (solo en este navegador)
const anota=(ks,cs)=>{const q=lee('cuaderno',{e:[],c:[]});ks.forEach(t=>q.e.includes(t)||q.e.push(t));cs.forEach(i=>{const n=C[i][0];if(!q.c.includes(n)){q.c.push(n);P.nuevos=[...(P.nuevos||[]),n]}});guarda('cuaderno',q)};
// ---------- jugar ----------
const probar=k=>{
 if(P.fin||P.jug.includes(E[k][3]))return;
 const antes=mejor(),ant=P.jug.length;P.jug.push(E[k][3]);tNueva=Date.now();
 anota([E[k][3]],k===meta()?[]:[comun(k,meta())]);SON.toca('tipo');
 if(k===meta())acabar('gana');
 else{const c=comun(k,meta()),n=esc(llamar(k));
  aviso=`${n[0].toUpperCase()+n.slice(1)} y la especie oculta comparten <b class="lat">${latin(c)}</b>${edad(c)!==undefined&&!oculto(c)?`: sus linajes se separaron ${hace(c)}`:''}.`+(ant===0||fondo(c)>fondo(antes)?'':fondo(c)===fondo(antes)?' No te acercas ni te alejas.':` Ya sabías que está en <b class="lat">${latin(antes)}</b>.`);
  if(gastado()>=nv().max)acabar('pierde');else{SON.toca('pluma');const q=nv().max-gastado();if(q<=3)setTimeout(()=>SON.toca('reloj'),1100)}}
 salva();pinta(true)};
const puedePista=()=>nv().pistas&&!P.fin&&intentos().length>0&&nv().max-gastado()>COSTE&&siguiente()!==undefined;
const pista=()=>{if(!puedePista())return;const s=siguiente();const car=C[s][3];P.jug.push(car?{p:C[s][0],c:1}:{p:C[s][0]});aviso=car?`Pista: la especie oculta pertenece a un grupo con este carácter: <b>«${esc(car)}»</b> Su nombre aparecerá cuando pruebes una especie de ese grupo.`:`Pista: la especie oculta pertenece a <b class="lat">${latin(s)}</b>.`;SON.toca('pista');salva();pinta(true)};
const acabar=r=>{P.fin=r;aviso='';setTimeout(()=>SON.toca(r==='gana'?'lacre':'fin'),180);if(r==='gana')encuaderna();anota([P.meta],camino[meta()].filter(i=>hijos[i]>1&&fondo(i)>=fondo(M.raiz)));if(tipo==='dia'){const e=lee('stats',[]);if(!e.some(x=>x.d===P.dia&&x.m===M.id)){e.push({d:P.dia,m:M.id,g:r==='gana',n:gastado(),v:P.nivel});guarda('stats',e)}}};

// ---------- árbol de la partida ----------
// Cladograma: el tronco es el linaje de la especie oculta (raíz abajo, especie arriba). De cada grupo del tronco
// cuelgan, con ramas en ángulo recto, las especies probadas que se separan ahí, agrupadas a su vez por parentesco.
const ramaHTML=(clad,hojas,num)=>{
 const g=new Map();
 hojas.forEach(k=>{const s=camino[k][camino[k].indexOf(clad)+1]??'h'+k;g.set(s,[...(g.get(s)||[]),k])});
 return[...g.values()].map(v=>{
  if(v.length===1){const k=v[0],nu=num.get(k)===P.jug.length&&!P.fin&&Date.now()-tNueva<2500;return`<li class="h${nu?' nueva':''}"><div class="hoja" data-e="${k}" tabindex="0" role="button" aria-label="Ficha de ${esc(llamar(k))}">${discoFoto(k)}<span class="dos">${dosNombres(k)}</span><span class="n" title="Intento n.º ${num.get(k)}">fig. ${rom(num.get(k))}</span></div></li>`}
  let a=comun(v[0],v[1]);v.slice(2).forEach(k=>{const b=comun(v[0],k);if(camino[v[0]].indexOf(b)<camino[v[0]].indexOf(a))a=b});
  return`<li class="g"><button class="tsub" data-c="${a}">${discoClado(a)}<span>${latin(a)}<small>${esc(C[a][1])}</small></span></button><ul class="cl">${ramaHTML(a,v,num)}</ul></li>`}).join('')};
const arbolHTML=()=>{
 const t=meta(),nudos=new Map([[M.raiz,[]]]),num=new Map();let n=0;
 P.jug.forEach(j=>{if(j.p){const c=cp(j.p);if(!nudos.has(c))nudos.set(c,[]);return}
  const k=porId.get(j);num.set(k,++n);if(k===t)return;const c=comun(k,t);nudos.set(c,[...(nudos.get(c)||[]),k])});
 const pistas=new Set(P.jug.filter(j=>j.p).map(j=>cp(j.p))),sabidos=new Set(nudos.keys());
 // al terminar se dibuja la rama completa: todos los grupos de la especie, también los que no se descubrieron
 if(P.fin)camino[t].forEach(i=>{if(fondo(i)>fondo(M.raiz)&&!nudos.has(i)&&(hijos[i]>1||PRIN.includes(C[i][1])))nudos.set(i,[])});
 const filas=[...nudos.keys()].sort((a,b)=>fondo(b)-fondo(a));
 const glosa=(c,u)=>{const ver=(nv().notas||P.fin)&&C[c][3];return ver||u?`<p class="gl">${u?'<b>La especie oculta está dentro de este grupo.</b> ':''}${ver?esc(C[c][3]):''}</p>`:''};
 const fruto=P.fin?`<div id="fruto" class="fin" data-e="${t}" tabindex="0" role="button"><div class="d">${discoFoto(t,true)}</div><span>${dosNombres(t)}</span></div>`:`<div id="fruto" aria-label="Especie oculta"><div class="d">${lamina(GRAB.radiolario(M.id+'?',{R:44,L:97,J:5,tipo:1,n:12,alt:true}))}<span>?</span></div><span class="inc">Especie oculta</span></div>`;
 const rot=`<p class="rot t1">Arbor vitae</p><p class="rot t2">Tab. ${ROMANO[MODOS.indexOf(M)]}</p><p class="rot t3">${esc(M.lat)}</p>`;
 const orla=['a','b','c','d'].map(e=>`<span class="esq ${e}">${lamina(GRAB.radiolario(M.id+e,{n:8,tipo:e<'c'?0:1,alt:true,R:40,J:4}))}</span>`).join('')+'<p class="rotulo"><span>Tabula phylogenetica</span></p>';
 return rot+orla+`<div class="clad">${fruto}<ol class="tr">`+filas.map((c,i)=>{const hs=nudos.get(c);return`<li class="nd${i===0&&!P.fin?' ult':''}${sabidos.has(c)?'':' oc'}"><div class="cab"><button class="pl" data-c="${c}">${discoClado(c)}<span>${latin(c)}<small>${esc(C[c][1])}${pistas.has(c)?', pista':''}${sabidos.has(c)?'':', sin descubrir'}${filas[i+1]!==undefined?`, dentro de ${latin(filas[i+1])}`:''}${edad(c)!==undefined&&!oculto(c)?`<em class="ed">${ma(edad(c))}</em>`:''}</small></span></button>${glosa(c,i===0&&!P.fin)}</div>${hs.length?`<ul class="cl">${ramaHTML(c,hs,num)}</ul>`:''}</li>`}).join('')+'</ol></div>'};
const trazar=()=>{};
// ---------- pantalla de partida ----------
const pinta=mover=>{
 const n=nv(),q=Math.max(0,n.max-gastado());
 $('t-modo').textContent=M.n;$('t-lat').textContent=M.lat;
 $('m-dia').setAttribute('aria-pressed',tipo==='dia');$('m-libre').setAttribute('aria-pressed',tipo==='libre');
 $('nivel').value=P.nivel;$('nivel').disabled=tipo==='dia'&&P.jug.length>0&&!P.fin;
 $('entra').disabled=!!P.fin;$('entra').placeholder=P.fin?'Partida terminada':n.latin?'Nombre científico…':'Nombre común o científico…';
 $('b-pista').hidden=!n.pistas||!!P.fin;$('b-pista').disabled=!puedePista();$('b-pista').innerHTML=`Pedir pista<small>cuesta ${COSTE} intentos</small>`;
 let h='',m=M.raiz,prim=true;P.jug.forEach(j=>{if(j.p){h+='<span class="p"></span>'.repeat(COSTE);m=cp(j.p);return}const k=porId.get(j),c=k===meta()?null:comun(k,meta());const sube=c===null||(prim?fondo(c)>=fondo(m):fondo(c)>fondo(m));if(c!==null&&fondo(c)>fondo(m))m=c;prim=false;h+=`<span class="${sube?'m':'g'}"></span>`});
 $('puntos').innerHTML=h+'<span></span>'.repeat(q);$('puntos').setAttribute('aria-label',`Quedan ${q} de ${n.max} intentos`);
 const quedan=q===1?'Queda 1 intento.':`Quedan ${q} intentos.`,b=mejor();
 $('msg').innerHTML=P.fin?(P.fin==='gana'?'<b>¡Identificada!</b>':'<b>Se acabaron los intentos.</b>'):(P.jug.length?(aviso||`Lo más cerca que has llegado es <b class="lat">${latin(b)}</b>.`)+' ':(tipo==='dia'?`Especie del día n.º ${P.dia+1}. `:'')+`Escribe cualquier especie de este modo (${M.esp.length} posibles). `)+quedan+(n.cuenta&&P.jug.length?` ${candidatas()===1?'Solo 1 especie encaja':candidatas()+' especies encajan'}.`:'');
 const sab=[...new Set([M.raiz,...P.jug.map(j=>j.p?cp(j.p):porId.get(j)===meta()?M.raiz:comun(porId.get(j),meta()))])].sort((x,y)=>fondo(x)-fondo(y));
 $('camino').innerHTML='<li class="et">Lo que sabes:</li>'+sab.map(i=>`<li><button data-c="${i}">${latin(i)}</button></li>`).join('')+(P.fin?`<li><i>${esc(E[meta()][0])}</i></li>`:'<li class="inc">especie oculta</li>');
 const ver=n.notas&&!P.fin&&P.jug.length&&C[b][3];$('nota').hidden=!ver;if(ver)$('nota').innerHTML=`${discoClado(b)}<span><b>${latin(b)}</b> <i>(${esc(C[b][1])})</i>. ${esc(C[b][3])}</span>`;
 $('mesa').style.position=P.fin?'static':'';
 $('arbol').innerHTML=arbolHTML();
 final();trazar();
 if(mover&&P.fin)$('final').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
const PRIN=['raíz','dominio','reino','filo','clase','orden','familia','género'];
const linaje=(lista,vistos)=>`<ol class="linaje">${lista.map(i=>`<li class="${vistos.has(i)?'v':''}">${C[i][3]?`<button data-c="${i}">`:''}${latin(i)}<small>${esc(C[i][1])}</small>${C[i][3]?'</button>':''}</li>`).join('')}</ol>`;
const wiki=k=>`https://es.wikipedia.org/wiki/${encodeURIComponent(E[k][0].replace(/^Candidatus /,'').replace(/ /g,'_'))}`,ncbi=k=>`https://www.ncbi.nlm.nih.gov/datasets/taxonomy/${E[k][3]}/`;
const final=()=>{const F=$('final');F.hidden=!P.fin;if(!P.fin)return;const k=meta(),n=intentos().length,ps=P.jug.length-n;
 const vistos=new Set([M.raiz,...P.jug.map(j=>j.p?cp(j.p):porId.get(j)===k?-1:comun(porId.get(j),k))]);
 F.innerHTML=`<h2>${propio(k)?esc(vulgar(k)[0].toUpperCase()+vulgar(k).slice(1)):`<i>${esc(E[k][0])}</i>`}</h2><p><i>${esc(E[k][0])}</i>${E[k][4]?` (sin. <i>${esc(E[k][4])}</i>)`:''}${propio(k)?'':', '+esc(vulgar(k))}. ${P.fin==='gana'?`La has identificado con ${n} ${n===1?'especie':'especies'}${ps?` y ${ps} ${ps===1?'pista':'pistas'}`:''}, nivel ${nv().n}.`:`Llegaste hasta <b class="lat">${latin(mejor())}</b>.`}</p>${fotoEsp(k)}${datosEsp(k)}${etimEsp(k)}${linaje(camino[k].filter(i=>PRIN.includes(C[i][1])||hijos[i]>1),vistos)}<p>En oscuro, los grupos que revelaste. Pulsa un grupo para leer su descripción. <a href="${wiki(k)}" target="_blank" rel="noopener">Wikipedia</a> · <a href="${ncbi(k)}" target="_blank" rel="noopener">NCBI Taxonomy</a></p>${P.nuevos?.length?`<h3>Lo aprendido en esta partida</h3><p>${P.nuevos.length===1?'Un grupo nuevo':P.nuevos.length+' grupos nuevos'} en tu cuaderno, que ya guarda ${lee('cuaderno',{c:[]}).c.length}:</p><p class="cua">${P.nuevos.map(n=>{const i=C.findIndex(c=>c[0]===n);return i<0?'':`<button data-c="${i}">${latin0(i)}</button>`}).join(' ')}</p>`:''}<div class="bot">${tipo==='dia'?'<button class="pri" id="f-libre">Jugar partida libre</button>':'<button class="pri" id="f-otra">Otra especie</button>'}<button id="f-menu">Cambiar de modo</button>${P.fin==='gana'&&tratado().some(x=>x.t===P.meta)?`<button data-tr="${tratado().findIndex(x=>x.t===P.meta)}">Tu tratado, Tab. ${ROM(tratado().findIndex(x=>x.t===P.meta)+1)}</button>`:''}<button id="f-copia">Copiar resultado</button></div>`;
 $('f-libre')?.addEventListener('click',()=>ponTipo('libre'));
 $('f-otra')?.addEventListener('click',otra);
 $('f-menu').addEventListener('click',()=>ir(null));
 $('f-copia').addEventListener('click',async ev=>{const b=ev.currentTarget;let m=M.raiz,t='',x=true;P.jug.forEach(j=>{if(j.p){t+='◆';m=cp(j.p);return}const c=porId.get(j);if(c===k){t+='●';return}const z=comun(c,k);t+=(x?fondo(z)>=fondo(m):fondo(z)>fondo(m))?'▲':'△';if(fondo(z)>fondo(m))m=z;x=false});
  const txt=`Arbor vitae, ${M.n.toLowerCase()} ${tipo==='dia'?'n.º '+(P.dia+1):'(partida libre)'}, nivel ${nv().n}\n${t} ${P.fin==='gana'?gastado():'X'}/${nv().max}`;
  try{await navigator.clipboard.writeText(txt);b.textContent='Copiado'}catch{b.textContent='No se pudo copiar'}})};
const abrir=()=>{const s=lee(clave(),null);P=valida(s,M)&&(tipo!=='dia'||s.dia===numDia())?s:nueva();aviso='';pinta()};
const otra=()=>{aviso='';P=nueva();salva();pinta();scrollTo({top:0});$('entra').focus({preventScroll:true})};
const ponTipo=t=>{if(tipo===t)return;tipo=t;guarda('tipo',t);abrir();scrollTo({top:0})};

// ---------- menú y navegación ----------
const estadoDia=m=>{const s=lee(`partida-${m.id}-dia`,null);if(!valida(s,m)||s.dia!==numDia())return'Especie del día pendiente';const g=s.jug.reduce((a,j)=>a+(j.p?COSTE:1),0);return s.fin==='gana'?`Hoy: identificada en ${g}`:s.fin?'Hoy: no identificada':`Hoy: en curso, ${g} gastados`};
// Modos ilustrados con una lámina auténtica de las Kunstformen der Natur de Haeckel (dominio público)
const LAMINAS=['procariotas','plantas','animales','hongos','todo','mamiferos','aves','insectos','flores'];
const pintaMenu=()=>{
 $('filete').innerHTML=lamina(GRAB.radiolario('filete',{n:8,tipo:0,alt:true,R:38,J:3}));
 $('modos').innerHTML=MODOS.map((m,i)=>`<button class="modo" data-m="${m.id}" style="--c:${m.c}"><span class="tab">Tab. ${ROMANO[i]}</span>${LAMINAS.includes(m.id)?`<span class="emb lam" style="background-image:url(laminas/${m.id}.jpg)"></span>`:lamina(m.e())}<b>${m.n}</b><span class="lat">${m.lat}</span><small>${m.d}. ${m.esp.length} especies.</small><em>${estadoDia(m)}</em></button>`).join('');
 const v=nivelPref();$('niveles').innerHTML=NIVEL.map((n,i)=>`<button data-n="${i}" aria-pressed="${i===v}">${n.n}</button>`).join('');$('nivel-txt').textContent=NIVEL[v].t};
const ir=id=>{const h=id?'#'+id:'#';if(location.hash!==h&&!(h==='#'&&!location.hash))location.hash=h;else ruta()};
const ruta=()=>{M=MODOS.find(m=>'#'+m.id===location.hash)||null;$('menu').hidden=!!M;$('juego').hidden=!M;const hoja=$(M?'juego':'menu');hoja.classList.remove('pasa');void hoja.offsetWidth;hoja.classList.add('pasa');SON.toca('hoja');if(M)abrir();else{P=null;pintaMenu()}scrollTo({top:0})};
addEventListener('hashchange',ruta);
$('modos').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b)ir(b.dataset.m)});
$('niveles').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b){guarda('nivel',+b.dataset.n);pintaMenu()}});
$('b-menu').addEventListener('click',()=>ir(null));
$('nivel').innerHTML=NIVEL.map((n,i)=>`<option value="${i}">${n.n}</option>`).join('');
$('m-dia').addEventListener('click',()=>ponTipo('dia'));$('m-libre').addEventListener('click',()=>ponTipo('libre'));
$('nivel').addEventListener('change',e=>{guarda('nivel',+e.target.value);if(P.jug.length)otra();else{P.nivel=+e.target.value;salva();pinta()}});
$('b-pista').addEventListener('click',pista);

// ---------- buscador ----------
const llano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/ +/g,' ').trim();
const indice=E.map((e,k)=>({k,lat:[llano(e[0].replace(/^Candidatus /,'')),llano(e[0]),llano(e[4]||'')],es:llano(vulgar(k)),nom:propio(k)}));
let op=[],sel=0;
const buscar=t=>{const q=llano(t);if(q.length<2)return[];const pal=q.split(' '),en=new Set(M.esp);
 return indice.filter(o=>en.has(o.k)).map(o=>{const w=(o.lat.join(' ')+(nv().latin?'':' '+o.es)).split(' ');
  if(!pal.every(p=>w.some(x=>x.startsWith(p))))return null;
  const ini=o.lat.some(x=>x.startsWith(q))||(o.nom&&!nv().latin&&(' '+o.es).includes(' '+q));
  const ex=!nv().latin&&vulgar(o.k).split(',').some(x=>llano(x)===q)||o.lat.includes(q);return[(ex?0:ini&&o.es.startsWith(q)?1:ini?2:3)+(o.nom?0:.5),o.k]}).filter(Boolean).sort((a,b)=>a[0]-b[0]||E[a[1]][0].localeCompare(E[b[1]][0])).slice(0,40).map(x=>x[1])};
const fuera=t=>{const q=llano(t),o=indice.find(o=>!M.esp.includes(o.k)&&(o.lat.includes(q)||(!nv().latin&&vulgar(o.k).split(',').some(x=>llano(x)===q))));return o?`${esc(llamar(o.k)[0].toUpperCase()+llamar(o.k).slice(1))} no pertenece a ${esc(M.lat)}. Está en otro modo.`:'Esa especie no está en el catálogo. Prueba con una emparentada.'};
const lista=()=>{const L=$('lista'),t=$('entra').value;op=buscar(t);sel=op.findIndex(k=>!P.jug.includes(E[k][3]));L.hidden=llano(t).length<2;$('entra').setAttribute('aria-expanded',!L.hidden);
 L.innerHTML=op.length?op.map((k,i)=>`<li role="option" id="op${i}" data-i="${i}" aria-selected="${i===sel}" aria-disabled="${P.jug.includes(E[k][3])}">${disco(k)}<span class="dos">${nv().latin?`<i>${esc(E[k][0])}</i>`:dosNombres(k)}${E[k][4]?`<small>sin. <i>${esc(E[k][4])}</i></small>`:''}</span></li>`).join(''):`<li aria-disabled="true">${fuera(t)}</li>`;marca()};
const marca=()=>{[...$('lista').children].forEach((l,i)=>l.setAttribute('aria-selected',i===sel));$('entra').setAttribute('aria-activedescendant',sel>=0?'op'+sel:'');$('op'+sel)?.scrollIntoView({block:'nearest'})};
const cerrar=()=>{$('lista').hidden=true;$('entra').setAttribute('aria-expanded',false)};
const elegir=i=>{const k=op[i];if(k===undefined||P.jug.includes(E[k][3]))return;$('entra').value='';cerrar();probar(k)};
$('entra').addEventListener('input',lista);
$('entra').addEventListener('focus',()=>{if($('entra').value)lista()});
$('entra').addEventListener('keydown',e=>{if(e.key==='Escape')return cerrar();if($('lista').hidden)return;
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=(sel+(e.key==='ArrowDown'?1:-1)+op.length)%(op.length||1);marca()}
 if(e.key==='Enter'){e.preventDefault();elegir(sel)}});
$('lista').addEventListener('mousedown',e=>e.preventDefault());
$('lista').addEventListener('click',e=>{const l=e.target.closest('li[data-i]');if(l)elegir(+l.dataset.i)});
document.addEventListener('click',e=>{if(!e.target.closest('#fila'))cerrar()});

// ---------- ventanas ----------
const ventana=(h,son)=>{$('cont').innerHTML=h;SON.toca(son||($('dlg').open?'hoja':'cajon'));if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0};
$('dlg').addEventListener('click',e=>{if(e.target===$('dlg'))$('dlg').close()});
// Obras de referencia de la clasificación, por gran grupo. Cada grupo hereda la del antepasado más cercano que tenga una.
const REFS={
 adl:['Adl et al. (2019), «Revisions to the Classification, Nomenclature, and Diversity of Eukaryotes», J. Eukaryot. Microbiol. 66','https://pmc.ncbi.nlm.nih.gov/articles/PMC6492006/'],
 burki:['Burki, Roger, Brown y Simpson (2020), «The New Tree of Eukaryotes», Trends Ecol. Evol. 35','https://pubmed.ncbi.nlm.nih.gov/31606140/'],
 gtdb:['Parks et al. (2022), «GTDB: an ongoing census of bacterial and archaeal diversity», Nucleic Acids Res. 50','https://pmc.ncbi.nlm.nih.gov/articles/PMC8728215/'],
 inv:['Giribet y Edgecombe (2020), The Invertebrate Tree of Life, Princeton University Press','https://press.princeton.edu/books/ebook/9780691197067/the-invertebrate-tree-of-life'],
 mam:['Upham, Esselstyn y Jetz (2019), «Inferring the mammal tree», PLoS Biol. 17','https://pmc.ncbi.nlm.nih.gov/articles/PMC6892540/'],
 aves:['Prum et al. (2015), «A comprehensive phylogeny of birds (Aves)», Nature 526','https://doi.org/10.1038/nature15697'],
 apg:['Angiosperm Phylogeny Group (2016), «APG IV», Bot. J. Linn. Soc. 181','https://repository.naturalis.nl/pub/801236/'],
 ppg:['Pteridophyte Phylogeny Group (2016), «A community-derived classification for extant lycophytes and ferns (PPG I)», J. Syst. Evol. 54','https://findscholars.unh.edu/display/publication341086'],
 nar:['Naranjo-Ortiz y Gabaldón (2019), «Fungal evolution: diversity, taxonomy and phylogeny of the Fungi», Biol. Rev. 94','https://pmc.ncbi.nlm.nih.gov/articles/PMC6899921/'],
 ash:['Asher y Helgen (2010), «Nomenclature and placental mammal phylogeny», BMC Evol. Biol. 10: 102','https://pmc.ncbi.nlm.nih.gov/articles/PMC2865478/'],
 pet:['Peters et al. (2014), «The evolutionary history of holometabolous insects inferred from transcriptome-based phylogeny and comprehensive morphological data», BMC Evol. Biol. 14: 52','https://pmc.ncbi.nlm.nih.gov/articles/PMC4000048/'],
 kuhl:['Kuhl et al. (2021), «An unbiased molecular approach using 3′-UTRs resolves the avian family-level tree of life», Mol. Biol. Evol. 38: 108','https://pmc.ncbi.nlm.nih.gov/articles/PMC7783168/'],
 fungi:['Spatafora et al. (2016), «A phylum-level phylogenetic classification of zygomycete fungi based on genome-scale data», Mycologia 108','https://doi.org/10.3852/16-042']};
const REFDE={Eukaryota:'adl',Diaphoretickes:'burki',Bacteria:'gtdb',Archaea:'gtdb',Metazoa:'inv',Mammalia:'mam',Aves:'aves',Magnoliopsida:'apg',Polypodiopsida:'ppg',Lycopodiopsida:'ppg',Fungi:'fungi'};
// Descripciones leídas frente a la obra citada (lista en fuente/cotejo-clados.txt; se amplía por tandas)
const COT={adl:'Amorphea Obazoa Opisthokonta Holozoa Holomycota Choanoflagellata Salpingoecidae Amoebozoa Evosea Eumycetozoa Elardia Metazoa Ichthyosporea Ichthyophonida Ministeriida Diaphoretickes Archaeplastida Rhodophyta Cyanidiophyceae Eurhodophytina Florideophyceae Rhodymeniophycidae Viridiplantae Chlorophyta Trebouxiophyceae Ulvophyceae Streptophyta Streptophytina Zygnematophycidae Embryophyta Cryptophyceae Prymnesiophyceae Sar Alveolata Ciliophora Intramacronucleata Oligohymenophorea Apicomplexa Aconoidasida Dinophyceae Gonyaulacales Rhizaria Cercozoa Foraminifera Rotaliida Stramenopiles Opalozoa Gyrista Ochrophyta Bacillariophyta Bacillariophycidae Chrysista Phaeophyceae Fucales Laminariales Oomycota Discoba Euglenozoa Metakinetoplastina Trypanosomatidae Metamonada Parabasalia',nar:'Fungi Dikarya Ascomycota Basidiomycota Pezizomycotina Saccharomycotina Taphrinomycotina Agaricomycotina Ustilaginomycotina Opisthosporidia Mucoromyceta',ash:'Afrotheria Paenungulata Euarchontoglires Laurasiatheria Afrosoricida Boreoeutheria Scrotifera Ferae Whippomorpha Eulipotyphla',pet:'Endopterygota Aparaglossata Neuropteroidea Coleopterida',kuhl:'Galloanserae Neoaves Mirandornithes Australaves'};
const COTEJADAS={};for(const k in COT)COT[k].split(' ').forEach(n=>COTEJADAS[n]=k);
const CTRL=new Set('Acetobacteraceae Acholeplasmataceae Actinomycetota Actinopteri Actinopterygii Agaricaceae Agaricales Agaricomycetes Agaricomycetidae Alphaproteobacteria Amanita Ambulacraria Aquificaceae Archaea Aspergillaceae Asteroidea Asterozoa Bacillati Bacilli Bacillota Bacillus Bacteria Bacteroidales Bacteroidota Bartonella Batoidea Bifidobacteriaceae Bifidobacterium Bilateria Burkholderia Burkholderiaceae Burkholderiales Campylobacterales Carcharhinidae Carcharhiniformes Caryophanales Chimaeriformes Chlorobiaceae Chloroflexales Chloroflexia Chloroflexota Choanozoa Chondrichthyes Chordata Chroococcales Clostridia Clostridium Corynebacterium Ctenophora Cyclostomata Deinococci Deinococcus Desulfurococcaceae Desulfurococcales Deuterostomia Echinodermata Echinozoa Elasmobranchii Eleutherozoa Elopomorpha Enterobacterales Enterobacteriaceae Enteropneusta Entomophthorales Erwiniaceae Eukaryota Euteleosteomorpha Euteleostomi Filozoa Flavobacterium Fusobacteriales Fusobacterium Galeomorphii Gammaproteobacteria Gnathostomata Halobacteriales Haloferacaceae Hemichordata Holostei Holothuroidea Hyphomicrobiales Hypocreales Lactobacillaceae Lactobacillales Lamniformes Legionellales Leotiomyceta Leptospira Methanobacteriati Methanosarcina Micrococcaceae Mollicutes Moraxellaceae Morganellaceae Mucorales Mycobacterium Mycoplasmatota Mycoplasmoidaceae Myxococcota Negativicutes Neisseria Neomura Neopterygii Nitrobacteraceae Nitrosomonadales Nitrososphaeria Nitrososphaerota Nocardiaceae Nostoc Nostocaceae Olfactores Onygenales Oscillospiraceae Paracoccaceae Pasteurellaceae Penicillium Perciformes Pezizales Planctomycetota Pleurotus Polyporaceae Promethearchaeaceae Propionibacteriaceae Pseudomonadaceae Pseudomonadati Pseudomonadota Pseudomonas Pucciniales Pyrodictiaceae Rhizobiaceae Rickettsia Rickettsiales Russulaceae Saccharomyceta Scorpaenoidei Selachii Selenomonadales Sordariomycetes Sordariomycetidae Spirochaetota Squalomorphii Staphylococcus Streptococcaceae Streptococcus Streptomyces Sulfolobaceae Synechococcales Teleostei Tentaculata Tetraodontiformes Thermaceae Thermococcaceae Thermococcus Thermodesulfobacteriota Thermoplasmata Thermoplasmatales Thermoproteati Thermoproteota Thermotogales Thermus Thiotrichaceae Tremellales Treponema Tunicata Vertebrata Vibrio Vibrionaceae Yersiniaceae'.split(' '));
const fuente=i=>{const c=COTEJADAS[C[i][0]];let r=c;for(let j=i;j>=0&&!r;j=C[j][2])r=REFDE[C[j][0]];if(!r)return'';const[t,u]=REFS[r];
 return`<p class="fte">${c?'Descripción cotejada con':'Clasificación de referencia del grupo:'} <a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>.${c?'':CTRL.has(C[i][0])?' La descripción no está cotejada con esta obra; se leyó frente a la entradilla de su artículo en Wikipedia en inglés, como texto de control, y no se halló contradicción.':' La descripción aún no está cotejada con esta obra.'}</p>`};
const ficha=i=>{const s=[];for(let j=i;j>=0;j=C[j][2])s.unshift(j);const ver=!P||nv().notas||P.fin;
 ventana(`<div class="cab">${discoClado(i)}<div><h2>${latin(i)}</h2><p>${esc(C[i][1][0].toUpperCase()+C[i][1].slice(1))}. ${cuantas[i]} ${cuantas[i]===1?'especie':'especies'} del catálogo.</p></div></div>${ver?C[i][3]?`<p>${esc(C[i][3])}</p>`:'':'<p>En el nivel Sistemático la descripción aparece al terminar.</p>'}${ver&&edad(i)!==undefined&&!oculto(i)?`<p><b>Tiempo geológico.</b> Los linajes actuales del grupo empezaron a separarse ${hace(i)}, según <a href="https://timetree.org" target="_blank" rel="noopener">TimeTree</a>.</p>`:''}${ver&&!oculto(i)?etimClado(i):''}${ver?fuente(i):''}${linaje(s.filter(j=>j===i||hijos[j]>1||PRIN.includes(C[j][1])),new Set([i]))}`)};
// Ficha de una especie ya puesta: hábitat, distribución y estado de conservación
const UICN={EX:['Extinta','ex'],EW:['Extinta en estado silvestre','ex'],CR:['En peligro crítico','cr'],EN:['En peligro','en'],VU:['Vulnerable','vu'],NT:['Casi amenazada','nt'],LC:['Preocupación menor','lc'],DD:['Datos insuficientes','dd'],NE:['No evaluada','dd']};
const fotoEsp=k=>{const f=typeof FOTOS!=='undefined'&&FOTOS[E[k][3]],g=typeof FG!=='undefined'&&FG[E[k][3]];if(!f||!g)return'';
 return`<figure class="foto"><div role="img" aria-label="Fotografía de ${esc(E[k][0])}" style="${celdaG(g)};aspect-ratio:${g[0]}/${g[1]};max-width:min(${g[0]}px,calc(70vh*${(g[0]/g[1]).toFixed(3)}))"></div><figcaption>Foto: ${esc(f[2])}, ${esc(f[3])}, vía <a href="https://commons.wikimedia.org/wiki/${encodeURI(f[4])}" target="_blank" rel="noopener">Wikimedia Commons</a>.</figcaption></figure>`};
const datosEsp=k=>{const f=FICHAS[E[k][3]];if(!f)return'';const u=UICN[f[2]]||UICN.NE;
 return`<dl class="ficha"><dt>Hábitat</dt><dd>${esc(f[0][0].toUpperCase()+f[0].slice(1))}. <small>${f[4]?'Medio (marino, de agua dulce o terrestre) contrastado con los perfiles de GBIF.':'Sin contrastar.'}</small></dd><dt>Distribución</dt><dd>${esc(f[1][0].toUpperCase()+f[1].slice(1))}. <small>${f[3]?`Contrastada por continentes con los <a href="https://www.gbif.org/species/${f[3]}" target="_blank" rel="noopener">registros de GBIF</a>.`:'Sin contrastar.'}</small></dd><dt>Conservación</dt><dd><span class="uicn ${u[1]}">${f[2]&&f[2]!=='NE'?f[2]+' · ':''}${u[0]}</span> <small>Lista Roja de la UICN</small></dd></dl>`};
const fichaEsp=k=>{const v=new Set(P?[...P.jug.map(j=>j.p?cp(j.p):porId.get(j)===meta()?-1:comun(porId.get(j),meta()))]:[]);
 ventana(`<div class="lamesp"><div class="cab">${discoFoto(k,true)}<div><h2>${propio(k)?esc(vulgar(k)[0].toUpperCase()+vulgar(k).slice(1)):`<i>${esc(E[k][0])}</i>`}</h2><p><i>${esc(E[k][0])}</i>${E[k][4]?` (sin. <i>${esc(E[k][4])}</i>)`:''}${propio(k)?'':', '+esc(vulgar(k))}</p></div></div>${fotoEsp(k)}${datosEsp(k)}${etimEsp(k)}<h3>Posición taxonómica</h3>${linaje(camino[k].filter(i=>PRIN.includes(C[i][1])||hijos[i]>1),v)}<p><a href="${wiki(k)}" target="_blank" rel="noopener">Wikipedia</a> · <a href="https://commons.wikimedia.org/wiki/Special:Search?search=${encodeURIComponent(E[k][0])}&ns6=1&ns14=1" target="_blank" rel="noopener">Fotos en Wikimedia Commons</a> · <a href="${ncbi(k)}" target="_blank" rel="noopener">NCBI Taxonomy</a></p></div>`)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b)return ficha(+b.dataset.c);const h=e.target.closest('[data-e]');if(h)fichaEsp(+h.dataset.e)});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('[data-e]')){e.preventDefault();fichaEsp(+e.target.dataset.e)}});
const VENT={
como:()=>`<h2>Reglas</h2><p>Hay una especie oculta. Escribe cualquier ser vivo del modo elegido y el juego te dirá, en latín, el grupo más pequeño que comparte con ella.</p><p>Si pruebas con el león y sale <b class="lat">Carnivora</b>, la especie oculta es un carnívoro, pero no un félido ni otro feliforme. Saldría <b class="lat">Feliformia</b> o <b class="lat">Felidae</b> si lo fuera.</p><h3>Cómo leer el árbol</h3><ul><li>El tronco sube desde la raíz hasta el radiolario de la copa, que guarda la especie oculta.</li><li>Cada cinta del tronco es un grupo al que pertenece. Cada grupo está dentro del que tiene debajo: el de abajo del todo es el más amplio y la cinta de color sanguina es el más preciso que conoces.</li><li>Al lado de cada cinta se lee el carácter que define al grupo, su sinapomorfía.</li><li>Al terminar, aciertes o no, el tronco muestra la rama completa de la especie. Las cintas más oscuras son los grupos que no habías descubierto.</li><li>Sobre el buscador, «Lo que sabes» repite la misma cadena de grupos, del más amplio al más preciso.</li><li>Tus intentos cuelgan de la rama en la que se separan del tronco, numerados como las figuras de una lámina.</li><li>Pulsa una especie que ya hayas puesto para abrir su ficha: hábitat, distribución, estado de conservación, quién describió la especie, qué significa su nombre y posición taxonómica.</li><li>Cada especie que identifiques se encuaderna como lámina numerada en «Tu tratado», que puedes hojear y descargar como volumen ilustrado.</li><li>Pulsa cualquier cinta para leer la descripción del grupo y su sinapomorfía.</li></ul><h3>Modos</h3><ul>${MODOS.map(m=>`<li><b>${m.n}</b> (<span class="lat">${m.lat}</span>): ${m.esp.length} especies.</li>`).join('')}</ul><p>Cada modo tiene su propia especie del día y partidas libres sin límite.</p><h3>Niveles</h3><ul>${NIVEL.map(n=>`<li><b>${n.n}</b>: ${n.t}</li>`).join('')}</ul><p>La pista es opcional: solo se gasta si pulsas «Pedir pista». Se abre tras el primer intento, te cuesta ${COSTE} intentos y da un carácter del siguiente grupo hacia la especie oculta, sin decir su nombre: el nombre aparece cuando pruebas una especie de ese grupo.</p>`,
crit:()=>`<h2>Criterios científicos</h2><p>El árbol parte de <a href="https://www.ncbi.nlm.nih.gov/taxonomy" target="_blank" rel="noopener">NCBI Taxonomy</a> (volcado del 25 de diciembre de 2026). El nombre científico de cada especie es el que usa esa base. Los sinónimos habituales también sirven para buscar.</p>
<h3>Solo grupos con antepasado común</h3><p>No verás Pisces, Reptilia, Dicotyledoneae ni Protista, porque dejan fuera a parte de sus descendientes. También se deshicieron grupos que NCBI conserva por tradición, como Polychaeta, Nematocera o Ascidiacea. El modo de bacterias y arqueas reúne dos dominios que no forman un clado: su único grupo común es Biota.</p>
<h3>Correcciones sobre NCBI</h3><p>Se añadieron clados respaldados por la filogenómica que NCBI no nombra: Neomura, Amorphea, Obazoa, Diaphoretickes, Archaeplastida, Holozoa, Choanozoa, Parahoxozoa, Ambulacraria, Olfactores, Paenungulata, Arachnopulmonata, Conchifera, Superrosidae y otros. Las sanguijuelas y lombrices van dentro de Sedentaria, los acantocéfalos dentro de Syndermata, los micoplasmas dentro de Bacilli y las betaproteobacterias dentro de Gammaproteobacteria, como en la base GTDB.</p>
<h3>Lo que sigue en discusión</h3><p>Esponjas y ctenóforos salen del mismo nudo porque no hay acuerdo sobre cuál se separó antes. Los eucariotas aparecen como hermanos de Archaea, aunque muchos estudios los colocan dentro, junto a las arqueas de Asgard. Archaeplastida, Acari, Paraneoptera y Palaeoptera se mantienen, pero algunos análisis no los recuperan. Donde el orden de las ramas es dudoso, parten todas del mismo punto.</p>
<h3>Descripciones</h3><p>Cada grupo que puede aparecer en el tronco lleva una descripción en español centrada en su sinapomorfía, el carácter derivado que comparten sus miembros. Muchos clados modernos solo se reconocen por el ADN; en esos casos se dice así en lugar de atribuirles un rasgo anatómico.</p>
<h3>Fichas de especie</h3><p>La categoría de conservación es la de la Lista Roja de la UICN tal como la recoge <a href="https://www.gbif.org" target="_blank" rel="noopener">GBIF</a> (consulta del 25 de diciembre de 2026). «No evaluada» significa que la UICN no la ha estudiado, no que esté a salvo. Las fotografías son de Wikimedia Commons, cada una con su autor y su licencia al pie; por ahora solo una parte de las especies tiene foto. La distribución de 1259 especies está contrastada con los registros de GBIF (25-12-2026) a escala de continente: se comprobó que los continentes con más registros aparecen en el texto y se revisaron a mano las 132 que no cuadraban, casi todas por ser especies marinas o cultivadas lejos de su origen. Es una comprobación gruesa, no de detalle. Las otras 182 no tienen registros suficientes y figuran como sin contrastar. El hábitat está redactado para este juego; en 787 especies se contrastó el medio (marino, de agua dulce o terrestre) con los perfiles de especie de GBIF (26-12-2026), que reúnen datos de WoRMS, la UICN y otras fuentes, sin hallar contradicciones. El detalle del hábitat no está cotejado.</p><h3>Nombres</h3><p>Los grupos se dan siempre en latín científico. Los clados botánicos que suelen escribirse en inglés usan su forma latina: Rosidae, Asteridae, Fabidae, Lamiidae, Eudicotyledoneae. Tres clados bacterianos sin nombre propio se citan por los filos que contienen. Los virus no están, porque no comparten un antepasado común demostrado.</p><p>Los nombres comunes se cotejaron con Wikidata y GBIF. Si una especie no tiene nombre asentado en español, se muestra una descripción en lugar de inventarlo.</p>
<h3>Créditos</h3><p>Mecánica inspirada en Metazooa, de Trainwreck Labs. El aspecto imita las láminas de historia natural de los siglos XVIII y XIX y, sobre todo, las <i>Kunstformen der Natur</i> de Ernst Haeckel (1899 a 1904). Los radiolarios, la medusa, el helecho, las setas, el campo de microscopio y el árbol se dibujan por código y no copian ninguna lámina concreta. Las siluetas de los medallones parten de <a href="https://game-icons.net" target="_blank" rel="noopener">game-icons.net</a> (Lorc, Delapouite y colaboradores, CC BY 3.0), grabadas con tramado, salvo las de microbios, esponjas y ctenóforos, que son propias.</p><h3>Tiempo geológico</h3><p>La edad de cada grupo es el tiempo de divergencia entre dos de sus especies de ramas distintas, tomado de <a href="https://timetree.org" target="_blank" rel="noopener">TimeTree</a> (consultado el 25 de diciembre de 2026), que resume estudios publicados de reloj molecular. Es una estimación con mucho margen, sobre todo en bacterias, arqueas y los nodos más profundos de los eucariotas. Se omite cuando falta o cuando contradice la de un grupo contenido en él: ${Object.keys(EDADES).length} de 902 grupos tienen edad. Ma son millones de años y Ga, miles de millones.</p><h3>Nombres: autor y etimología</h3><p>El autor y el año de cada nombre científico vienen de <a href="https://www.gbif.org" target="_blank" rel="noopener">GBIF</a> y, cuando falta ahí, de NCBI Taxonomy (consultas del 26 de diciembre de 2026): lo tienen 1424 de 1441 especies y 1786 grupos. En zoología y bacteriología se da el año; en botánica y micología el autor va abreviado y sin año. El significado de los nombres está redactado para este juego: 1644 términos, que alcanzan a 1071 especies. De ellos, 704 están cotejados palabra por palabra con el diccionario latino de Lewis y Short (1879) o con el griego de Liddell, Scott y Jones (1940), en la edición digital de Perseus; el cotejo corrigió una docena. Los demás son compuestos modernos, topónimos, nombres de persona o voces de otras lenguas, y figuran como sin cotejar. Donde el origen es dudoso no se da ninguno.</p><h3>Sonidos</h3><p>No hay grabaciones: la plumilla, el paso de hoja, el cajón, el lacre, las campanillas y el ambiente se sintetizan en el navegador con ruido filtrado y tonos amortiguados. Se apagan con el botón «Sonido».</p><h3>Láminas</h3><p>El friso de la portada y varios modos llevan láminas auténticas de Ernst Haeckel, <i>Kunstformen der Natur</i> (1899 a 1904), en dominio público y tomadas de Wikimedia Commons: Stephoidea, Discomedusae, Filicinae, Chiroptera, Tineida, Trochilidae y Orchidae. La lámina de los hongos, con colmenillas (<i>Morchella esculenta</i>), es de Anna Maria Hussey, <i>Illustrations of British Mycology</i> (1847 a 1855). La de bacterias y arqueas es la lámina IX de Antoine Magnin, <i>The Bacteria</i>, traducido por George M. Sternberg (1880), digitalizada por la Biodiversity Heritage Library. Ambas están en dominio público y vienen también de Wikimedia Commons.</p><h3>Obras de referencia</h3><p>Cada ficha de grupo cita la obra que sigue su clasificación y dice si su descripción ya está cotejada con ella. El cotejo se hace por tandas y aún no cubre la mayoría de los grupos.</p><ul>${Object.values(REFS).map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul>`,
bib:()=>`<h2>Bibliografía</h2><p>Fuentes de cada dato del juego. Al lado de cada dato se dice si está cotejado con su fuente o todavía no.</p>
<h3>Clasificación y nombres</h3><ul class="bib"><li>Schoch, C. L., et al. (2020). NCBI Taxonomy: a comprehensive update on curation, resources and tools. <i>Database</i> 2020: baaa062. Volcado del 25-12-2026: árbol y nombres científicos.</li><li>GBIF Secretariat (2023). <i>GBIF Backbone Taxonomy</i>. Checklist dataset, <a href="https://doi.org/10.15468/39omei" target="_blank" rel="noopener">doi:10.15468/39omei</a>. Consulta del 26-12-2026: autor y año de los nombres, perfiles de especie.</li>${Object.values(REFS).map(([t,u])=>`<li>${u?`<a href="${u}" target="_blank" rel="noopener">${t}</a>`:t}.</li>`).join('')}</ul>
<h3>Tiempo geológico</h3><ul class="bib"><li>Kumar, S., et al. (2022). TimeTree 5: an expanded resource for species divergence times. <i>Molecular Biology and Evolution</i> 39: msac174. Consulta del 25-12-2026.</li></ul>
<h3>Distribución, hábitat y conservación</h3><ul class="bib"><li>GBIF.org. Registros de presencia por continente y perfiles de especie, <a href="https://www.gbif.org" target="_blank" rel="noopener">gbif.org</a>. Consultas del 25 y 26-12-2026.</li><li>UICN. <i>Lista Roja de Especies Amenazadas</i>, según el conjunto de datos que publica en GBIF. Consulta del 25-12-2026.</li></ul>
<h3>Etimologías</h3><ul class="bib"><li>Lewis, C. T., y Short, C. (1879). <i>A Latin Dictionary</i>. Oxford: Clarendon Press. Edición digital de Perseus Digital Library.</li><li>Liddell, H. G., Scott, R., y Jones, H. S. (1940). <i>A Greek-English Lexicon</i>, 9.ª ed. Oxford: Clarendon Press. Edición digital de Perseus Digital Library.</li></ul>
<h3>Láminas y fotografías</h3><ul class="bib"><li>Haeckel, E. (1899 a 1904). <i>Kunstformen der Natur</i>. Leipzig y Viena: Bibliographisches Institut.</li><li>Hussey, A. M. (1847 a 1855). <i>Illustrations of British Mycology</i>. Londres: Reeve.</li><li>Magnin, A. (1880). <i>The Bacteria</i>, traducido por G. M. Sternberg. Boston: Little, Brown.</li><li>Wikimedia Commons: cada fotografía lleva su autor y su licencia al pie.</li></ul>
<h3>Texto de control</h3><ul class="bib"><li>Wikipedia en inglés, entradillas de los artículos de cada grupo, <a href="https://en.wikipedia.org" target="_blank" rel="noopener">en.wikipedia.org</a> (CC BY-SA 4.0). Consulta del 26-12-2026. Solo como control de las descripciones que no tienen obra abierta con la que cotejarlas.</li></ul>
<h3>Estado del cotejo</h3><ul class="bib"><li>Distribución: 1259 de 1441 especies, por continentes.</li><li>Hábitat: 787 de 1441, solo el medio.</li><li>Etimologías: ${Object.keys(ETF).length} de ${Object.keys(ETS).length} términos.</li><li>Descripciones de grupos: ${Object.keys(COTEJADAS).length} de ${C.filter(c=>c[3]).length} leídas frente a una obra citada, que aparece en la ficha del grupo. Otras ${CTRL.size} se leyeron frente a un texto de control, la entradilla de su artículo en Wikipedia en inglés, sin hallar contradicción; no es una obra de referencia y sirve para cazar errores. El resto sigue sin cotejar.</li><li>Autor, año, conservación y edades vienen directamente de las bases citadas.</li></ul>`,
est:()=>{const e=lee('stats',[]),g=e.filter(x=>x.g),q=lee('cuaderno',{e:[],c:[]});
 const dias=[...new Set(g.map(x=>x.d))].sort((a,b)=>a-b);let mej=0,ra=0,act=0;dias.forEach((d,i)=>{ra=i&&d===dias[i-1]+1?ra+1:1;mej=Math.max(mej,ra)});
 if(dias.length&&numDia()-dias[dias.length-1]<=1){act=1;for(let i=dias.length-1;i>0&&dias[i]===dias[i-1]+1;i--)act++}
 const cua=`<h3>Cuaderno</h3><p>Han pasado por tus partidas <b>${q.e.length}</b> de ${E.length} especies y <b>${q.c.length}</b> de ${C.filter((c,i)=>hijos[i]>1).length} grupos.</p>${q.c.length?`<p class="cua">${q.c.map(n=>{const i=C.findIndex(c=>c[0]===n);return i<0?'':`<button data-c="${i}">${latin0(i)}</button>`}).join(' ')}</p>`:''}`;
 return`<h2>Resultados</h2>${e.length?`<div class="cif"><span><b>${e.length}</b>especies del día jugadas</span><span><b>${Math.round(100*g.length/e.length)} %</b>identificadas</span><span><b>${act}</b>racha de días</span><span><b>${mej}</b>mejor racha</span></div><h3>Identificadas por modo</h3><div class="barras">${MODOS.map(m=>{const t=e.filter(x=>(x.m||'todo')===m.id),a=t.filter(x=>x.g).length;return`<div>${m.n}<span style="width:${t.length?100*a/t.length:0}%">${a}/${t.length}</span></div>`}).join('')}</div>`:'<p>Aquí aparecerán tus especies del día. Aún no has terminado ninguna.</p>'}${cua}<p>Se guardan solo en este navegador.</p>`}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b)ventana(VENT[b.dataset.v]())});

// ---------- tu propio tratado: cada especie identificada se encuaderna como lámina numerada ----------
const ROM=n=>{let r='';[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']].forEach(([v,t])=>{while(n>=v){r+=t;n-=v}});return r};
const tratado=()=>lee('tratado',[]).filter(x=>x&&porId.has(x.t));
const encuaderna=()=>{const T=lee('tratado',[]);if(T.some(x=>x.t===P.meta))return;const h=new Date(),n=intentos().length;T.push({t:P.meta,m:M.id,f:[h.getFullYear(),h.getMonth()+1,h.getDate()],n,p:P.jug.length-n,v:P.nivel});guarda('tratado',T)};
// las partidas ganadas antes de existir el tratado que sigan guardadas entran sin fecha
{const T=lee('tratado',[]);let c=false;MODOS.forEach(m=>['dia','libre'].forEach(t=>{const s=lee(`partida-${m.id}-${t}`,null);if(s&&s.fin==='gana'&&porId.has(s.meta)&&Array.isArray(s.jug)&&!T.some(x=>x.t===s.meta)){const n=s.jug.filter(j=>!j.p).length;T.push({t:s.meta,m:m.id,f:null,n,p:s.jug.length-n,v:s.nivel});c=true}}));if(c)guarda('tratado',T)}
const tituloEsp=k=>propio(k)?esc(vulgar(k)[0].toUpperCase()+vulgar(k).slice(1)):`<i>${esc(E[k][0])}</i>`;
const colofonLam=x=>{const m=MODOS.find(m=>m.id===x.m);return`Identificada${x.f?` el ${x.f[2]}-${x.f[1]}-${x.f[0]}`:''} con ${x.n} ${x.n===1?'especie':'especies'}${x.p?` y ${x.p} ${x.p===1?'pista':'pistas'}`:''}${NIVEL[x.v]?', nivel '+NIVEL[x.v].n:''}${m?', en el modo '+m.n:''}.`};
const ramaTxt=k=>camino[k].filter(i=>PRIN.includes(C[i][1])&&i!==0).map(i=>latin0(i)).join(' › ');
const caracter=k=>{const i=[...camino[k]].reverse().find(i=>C[i][3]&&hijos[i]>1);return i===undefined?'':`<p><b class="lat">${latin0(i)}</b> (${esc(C[i][1])}). ${esc(C[i][3])}</p>`};
let TR=-1;
const tratPinta=()=>{const T=tratado(),au=lee('autor','');
 if(!T.length)return ventana(`<div class="trat"><p class="tab">Tractatus</p><h2>Tu propio tratado</h2><p>Aún no tiene láminas. Cada especie que identifiques se encuaderna aquí como una lámina numerada, con su foto, su ficha y su rama. Al final podrás hojearlo y llevarte el volumen ilustrado.</p></div>`);
 if(TR>=T.length)TR=T.length-1;
 if(TR<0)return ventana(`<div class="trat port"><p class="tab">Volumen I</p><h2>Tractatus de arbore vitae</h2><p class="tsub">Láminas de las especies identificadas por</p><p><input id="tr-autor" type="text" maxlength="60" autocomplete="off" placeholder="Tu nombre, si quieres firmarlo" aria-label="Autor del tratado" value="${esc(au)}"></p><p class="tsub">${T.length} ${T.length===1?'lámina':'láminas'} · anno ${ROM(new Date().getFullYear())}</p><div class="bot"><button class="pri" data-tr="0">Abrir el tratado</button><button id="tr-vol">Descargar el volumen</button></div><p id="tr-msg" class="tsub" aria-live="polite"></p><h3>Índice de láminas</h3><ol class="tr-ind">${T.map((x,i)=>{const k=porId.get(x.t);return`<li><button data-tr="${i}"><span>Tab. ${ROM(i+1)}</span><span class="dos">${dosNombres(k)}</span></button></li>`}).join('')}</ol><p class="tsub">El tratado se guarda solo en este navegador.</p></div>`);
 const x=T[TR],k=porId.get(x.t);
 ventana(`<div class="trat lamesp"><p class="tab">Tab. ${ROM(TR+1)}</p><div class="cab"><div><h2>${tituloEsp(k)}</h2><p><i>${esc(E[k][0])}</i>${autorEsp(k)}${propio(k)?'':', '+esc(vulgar(k))}</p></div></div>${fotoEsp(k)}${datosEsp(k)}${etimEsp(k)}<h3>Posición taxonómica</h3><p class="lat">${ramaTxt(k)}</p>${caracter(k)}<p class="tsub">${colofonLam(x)}</p><div class="bot tr-nav"><button data-tr="${TR-1}" ${TR?'':'disabled'}>← Anterior</button><button data-tr="-1">Portada</button><button data-tr="${TR+1}" ${TR+1<T.length?'':'disabled'}>Siguiente →</button></div></div>`,'hoja')};
// el volumen: un documento HTML independiente, con las fotos dentro, que se puede abrir sin conexión e imprimir
const hojasImg=new Map();
const fotoDatos=k=>{const g=typeof FG!=='undefined'&&FG[E[k][3]];if(!g)return Promise.resolve('');
 if(!hojasImg.has(g[3]))hojasImg.set(g[3],new Promise(r=>{const im=new Image();im.onload=()=>r(im);im.onerror=()=>r(null);im.src=`fotos/t${g[3]}.webp`}));
 return hojasImg.get(g[3]).then(im=>{if(!im)return'';try{const c=document.createElement('canvas');c.width=g[0];c.height=g[1];c.getContext('2d').drawImage(im,0,g[4],g[0],g[1],0,0,g[0],g[1]);return c.toDataURL('image/jpeg',.88)}catch{return''}})};
const volumen=async()=>{const T=tratado(),au=lee('autor',''),h=new Date(),fotos=await Promise.all(T.map(x=>fotoDatos(porId.get(x.t))));
 const lam=T.map((x,i)=>{const k=porId.get(x.t),f=typeof FOTOS!=='undefined'&&FOTOS[x.t],d=FICHAS[x.t],u=d&&(UICN[d[2]]||UICN.NE);
  return`<section><p class="tab">Tab. ${ROM(i+1)}</p><h2>${tituloEsp(k)}</h2><p class="sci"><i>${esc(E[k][0])}</i>${autorEsp(k)}${propio(k)?'':', '+esc(vulgar(k))}</p>${fotos[i]?`<figure><img src="${fotos[i]}" alt=""><figcaption>${f?`Foto: ${esc(f[2])}, ${esc(f[3])}, vía Wikimedia Commons.`:''}</figcaption></figure>`:''}${d?`<dl><dt>Hábitat</dt><dd>${esc(d[0][0].toUpperCase()+d[0].slice(1))}.</dd><dt>Distribución</dt><dd>${esc(d[1][0].toUpperCase()+d[1].slice(1))}.</dd><dt>Conservación</dt><dd>${d[2]&&d[2]!=='NE'?d[2]+' · ':''}${u[0]} (Lista Roja de la UICN)</dd></dl>`:''}${etimEsp(k)}<p class="lin">${ramaTxt(k)}</p>${caracter(k)}<p class="col">${colofonLam(x)}</p></section>`}).join('');
 return`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tractatus de arbore vitae${au?', '+esc(au):''}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC&family=Old+Standard+TT:ital,wght@0,400;0,700;1,400&display=swap"><style>@page{size:A5;margin:14mm}body{margin:0;background:#e9dfc6;color:#2a2118;font:16px/1.5 "Old Standard TT",Georgia,serif}section,header{box-sizing:border-box;max-width:620px;margin:24px auto;padding:34px 38px;background:#f6f0de;border:1px solid #2a2118;outline:1px solid #a8997c;outline-offset:-7px;page-break-after:always;break-after:page}h1,h2{font-family:"IM Fell English SC","IM Fell English",Georgia,serif;font-weight:400;text-align:center;margin:.2em 0}h1{font-size:2.4em;letter-spacing:.04em}h2{font-size:1.7em}h3{font:italic 1.05em "IM Fell English",Georgia,serif;margin:1em 0 .2em}.tab{font:italic 1em "IM Fell English",Georgia,serif;text-align:right;margin:0}.sci,.sub{text-align:center;margin:.2em 0 1em}figure{margin:1em auto;max-width:440px}img{display:block;max-width:100%;max-height:115mm;margin:auto;border:1px solid #2a2118;padding:5px;box-sizing:border-box;background:#fff}figcaption,.col{font-size:.82em;color:#6b5d48;text-align:center;margin-top:.4em}dl{display:grid;grid-template-columns:auto 1fr;gap:.2em 1em;border-top:1px solid #a8997c;border-bottom:1px solid #a8997c;padding:.6em 0}dt{font-style:italic}dd{margin:0}.lin{font-style:italic;text-align:center}ol{columns:2;padding-left:2.2em;font-size:.95em}.col{font-style:italic;margin-top:1.4em}@media print{body{background:none}section,header{margin:0 auto;border:0;outline:0;padding:0}}</style></head><body><header><p class="tab">Volumen I</p><h1>Tractatus de arbore vitae</h1><p class="tsub">Láminas de las especies identificadas${au?' por<br><b>'+esc(au)+'</b>':''}</p><p class="tsub">${T.length} ${T.length===1?'lámina':'láminas'} · ${h.getDate()}-${h.getMonth()+1}-${h.getFullYear()} · anno ${ROM(h.getFullYear())}</p><h3>Índice</h3><ol>${T.map(x=>`<li>${esc(llamar(porId.get(x.t)))}</li>`).join('')}</ol><p class="col">Compuesto con el juego Arbor vitae. Taxonomía de NCBI, conservación según la UICN vía GBIF, fotografías de Wikimedia Commons con su autor y licencia al pie.</p></header>${lam}</body></html>`};
const descarga=async()=>{const m=$('tr-msg'),nombre='tractatus-de-arbore-vitae.html';m.textContent='Componiendo el volumen…';
 try{const html=await volumen(),blob=new Blob([html],{type:'text/html'});
  if(self.claude?.use){const d=await Promise.race([self.claude.use('downloads'),new Promise(r=>setTimeout(()=>r(null),8000))]);
   if(!d){m.innerHTML='Aquí no se puede descargar. Abre el juego en <a href="https://sepietta.github.io/arbor-vitae/" target="_blank" rel="noopener">sepietta.github.io/arbor-vitae</a> y descárgalo desde allí.';return}
   await d.save({filename:nombre,data:blob})}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nombre;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
  m.textContent='Volumen descargado. Ábrelo con el navegador; desde ahí puedes imprimirlo o guardarlo como PDF.'}
 catch{m.textContent='No se pudo descargar el volumen.'}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-tr],[data-trat],#tr-vol');if(!b)return;if(b.id==='tr-vol')return descarga();TR=b.dataset.trat!==undefined?-1:+b.dataset.tr;tratPinta()});
document.addEventListener('input',e=>{if(e.target.id==='tr-autor')guarda('autor',e.target.value.slice(0,60))});
// ---------- etimologías y autoría de los nombres ----------
const AUTS=typeof AUT!=='undefined'?AUT:{},ETS=typeof ETIM!=='undefined'?ETIM:{},ETF=typeof ETIMF!=='undefined'?ETIMF:{};
const cotejo=x=>` <small class="cot">${ETF[x]===1?'Cotejada con Lewis y Short.':ETF[x]===2?'Cotejada con Liddell, Scott y Jones.':'Sin cotejar.'}</small>`;
const autorEsp=k=>{const a=AUTS[E[k][0]];return a?` <span class="aut">${esc(a)}</span>`:''};
const etimEsp=k=>{const w=E[k][0].replace(/^Candidatus /,'').split(' ').filter(x=>ETS[x]),a=AUTS[E[k][0]];if(!w.length&&!a)return'';
 return`<h3>El nombre</h3>${a?`<p><i>${esc(E[k][0])}</i> <span class="aut">${esc(a)}</span>. ${autoria(a)}</p>`:''}${w.length?`<ul class="etim">${w.map(x=>`<li><i>${esc(x)}</i>: ${esc(ETS[x])}.${cotejo(x)}</li>`).join('')}</ul>`:''}`};
const SUF=[['mycotina','subfilo de hongos'],['mycetes','clase de hongos'],['mycota','filo de hongos'],['phyceae','clase de algas'],['phytina','subfilo de plantas'],['phyta','filo de plantas o algas'],['opsida','clase de plantas'],['iformes','orden de vertebrados: «con forma de»'],['oidea','superfamilia zoológica'],['oidei','suborden zoológico'],['aceae','familia en botánica, micología y bacteriología'],['ineae','suborden en botánica y bacteriología'],['idae','familia zoológica; en botánica, subclase'],['inae','subfamilia zoológica'],['ales','orden en botánica, micología y bacteriología'],['ota','filo de procariotas'],['ia','']];
const etimClado=i=>{const n=C[i][0],a=AUTS[n],e=ETS[n],sf=!e&&['familia','orden','clase','filo','subfamilia','superfamilia','suborden','subclase','subfilo'].includes(C[i][1])&&SUF.find(x=>n.toLowerCase().endsWith(x[0])&&x[1]);
 if(!a&&!e&&!sf)return'';return`<p><b>El nombre.</b> ${e?esc(e[0].toUpperCase()+e.slice(1))+'.'+cotejo(n)+' ':''}${sf?`La terminación <i>-${sf[0]}</i> es la de ${sf[1]}. `:''}${a?`Autor del nombre: <span class="aut">${esc(a)}</span>.`:''}</p>`};
const autoria=a=>{const y=(a.match(/\b(1[5-9]\d\d|20\d\d)\b/g)||[]),par=a.trim().startsWith('(');return(y.length?`Descrita en ${y[0]}. `:'En botánica y micología el autor se cita abreviado y sin año. ')+(/(^|[ (])L\.( |\)|$)/.test(a)?'L. es la abreviatura de Carlos Linneo. ':'')+(par?'El paréntesis indica que se describió con otro nombre de género y después se trasladó a este.':'')};

// ---------- modo inverso: se da el carácter de un grupo y hay que nombrar una especie que pertenezca a él ----------
let INV=null;
const invNueva=()=>{const c=C.map((_,i)=>i).filter(i=>C[i][3]&&cuantas[i]>=2&&cuantas[i]<=400&&i!==0),r=azar(Date.now()%1e9),g=[];while(g.length<10){const i=c[Math.floor(r()*c.length)];if(!g.includes(i))g.push(i)}INV={g,n:0,ok:0,res:null};invPinta()};
const invPinta=()=>{const i=INV.g[INV.n],fin=INV.n>=INV.g.length;
 if(fin)return ventana(`<h2>Modo inverso</h2><p class="cif"><span><b>${INV.ok}/${INV.g.length}</b>grupos acertados</span></p><div class="bot"><button class="pri" id="inv-otra">Otra tanda</button></div>`);
 const r=INV.res,ej=E.findIndex((e,k)=>camino[k].includes(i));
 ventana(`<h2>Modo inverso</h2><p>Grupo ${INV.n+1} de ${INV.g.length}. Nombra una especie que pertenezca a este grupo (${esc(C[i][1])}, ${cuantas[i]} especies del catálogo):</p><p class="inv-car">«${esc(C[i][3])}»</p>${r===null?`<div class="inv-f"><input id="inv-e" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Nombre común o científico…" aria-label="Escribe una especie"><ul id="inv-l"></ul></div>`:`<p><b>${r.ok?'Correcto.':'No.'}</b> ${esc(llamar(r.k))} ${r.ok?'pertenece':'no pertenece'} a <b class="lat">${latin0(i)}</b>${r.ok?'':`, donde está por ejemplo ${esc(llamar(ej))}`}.</p><div class="bot"><button class="pri" id="inv-sig">${INV.n+1<INV.g.length?'Siguiente grupo':'Ver resultado'}</button></div>`}`);
 $('inv-e')?.focus()};
document.addEventListener('input',e=>{if(e.target.id!=='inv-e')return;const q=llano(e.target.value),L=$('inv-l');if(q.length<2){L.innerHTML='';return}
 const m=[];for(let k=0;k<E.length&&m.length<7;k++)if(llano(E[k][0]).includes(q)||llano(vulgar(k)).includes(q))m.push(k);
 L.innerHTML=m.map(k=>`<li><button data-inv-k="${k}">${disco(k)}<span class="dos">${dosNombres(k)}</span></button></li>`).join('')});
document.addEventListener('click',e=>{const t=e.target.closest('[data-inv-k],#inv-sig,#inv-otra,#b-inv');if(!t)return;
 if(t.id==='b-inv'||t.id==='inv-otra')return invNueva();
 if(t.id==='inv-sig'){INV.n++;INV.res=null;return invPinta()}
 const k=+t.dataset.invK,ok=camino[k].includes(INV.g[INV.n]);INV.ok+=ok;INV.res={k,ok};invPinta()});

// ---------- arranque ----------
const obs=new ResizeObserver(()=>trazar());obs.observe($('arbol'));document.fonts?.ready.then(trazar);
const hot=self.claude?.hot;hot?.snapshot(()=>({P,tipo,t:$('entra').value}));
SON.pinta();
const arranca=d=>{const m=d?.P&&MODOS.find(x=>x.id===d.P.modo);if(m&&valida(d.P,m)){tipo=d.tipo==='libre'?'libre':'dia';guarda(`partida-${m.id}-${tipo}`,d.P);guarda('tipo',tipo);$('entra').value=d.t||'';if(location.hash!=='#'+m.id){location.hash='#'+m.id;return}}ruta()};
if(hot?.ready)hot.ready(arranca);else arranca(hot?.data);
}
