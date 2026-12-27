// Arbor vitae: juego sin conexión. Al instalar se guarda todo el juego salvo las fotos grandes,
// que se guardan según se van viendo. Con red, el código y los datos se piden siempre frescos.
const V='arbor-1',FOTOS='arbor-fotos',FUENTES='arbor-fuentes';
const BASE=["./", "index.html", "datos.js", "fichas.js", "fotos.js", "fotosg.js", "edades.js", "etim.js", "grabado.js", "sonido.js", "juego.js", "arbol.js", "fosiles.js", "papel.png", "manifest.json", "iconos/icon-192.png", "iconos/icon-512.png", "laminas/animales.jpg", "laminas/aves.jpg", "laminas/f0.jpg", "laminas/f1.jpg", "laminas/f2.jpg", "laminas/f3.jpg", "laminas/f4.jpg", "laminas/f5.jpg", "laminas/flores.jpg", "laminas/fosiles.jpg", "laminas/hongos.jpg", "laminas/insectos.jpg", "laminas/mamiferos.jpg", "laminas/plantas.jpg", "laminas/procariotas.jpg", "laminas/todo.jpg", "fotos/med0.jpg", "fotos/med1.jpg", "fotos/med2.jpg", "fotos/med3.jpg", "fotos/med4.jpg", "fotos/med5.jpg", "fotos/med6.jpg", "fotos/med7.jpg", "fotos/med8.jpg", "fotos/med9.jpg", "fotos/med10.jpg", "fotos/med11.jpg"];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>Promise.all(BASE.map(u=>fetch(u,{cache:'no-cache'}).then(r=>r.ok?c.put(u,r):null).catch(()=>null)))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('arbor-')&&![V,FOTOS,FUENTES].includes(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// código y datos: primero la red, para recibir cada versión nueva; si no responde en 4 s o no hay red, la copia guardada
const primeroRed=async r=>{const c=await caches.open(V),copia=await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'?await c.match('index.html'):undefined);
 const red=fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok)c.put(r,x.clone());return x});
 if(!copia)return red;
 return Promise.race([red.catch(()=>copia),new Promise(f=>setTimeout(()=>f(copia),4000))])};
// imágenes y tipografías: la copia guardada al instante, y por detrás se renueva
const copiaYRenueva=(e,nombre)=>{const r=e.request,p=caches.open(nombre).then(async c=>{const copia=await c.match(r),red=fetch(r).then(x=>{if(x.ok||x.type==='opaque')c.put(r,x.clone());return x});
  if(copia){e.waitUntil(red.catch(()=>null));return copia}return red});return p};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin){if(/\/fotos\/t\d+\.webp$/.test(u.pathname))return e.respondWith(copiaYRenueva(e,FOTOS));
  if(/\.(jpg|png|webp)$/.test(u.pathname))return e.respondWith(copiaYRenueva(e,V));
  return e.respondWith(primeroRed(r))}
 if(/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(copiaYRenueva(e,FUENTES))});
