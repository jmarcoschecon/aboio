/* Aboio · service worker: guarda o app no aparelho para abrir sem internet */
const V='aboio-v40-2026-12-23a';
const BASE=['./','index.html','vaqueiro/','vaqueiro/manifest.webmanifest','config.js','fb.js','manifest.webmanifest','icons/app-192.png','icons/app-512.png','icons/vaq-192.png','icons/vaq-512.png','icons/apple-app.png','icons/apple-vaq.png'];
const SDK=['https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js','https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(async c=>{await c.addAll(BASE);await Promise.all(SDK.map(u=>c.add(new Request(u,{mode:'cors'})).catch(()=>{})))}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 // banco e login do Firebase: sempre direto pela rede
 if(/googleapis\.com|firebaseio|identitytoolkit|securetoken/.test(u.host))return;
 // SDK do Firebase: usa a cópia guardada
 if(u.host==='www.gstatic.com'){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res})));return}
 if(u.origin!==location.origin)return;
 // prévia do visual novo: sempre direto da rede, sem mexer na cópia guardada
 if(u.pathname.includes('/previa/'))return;
 // páginas: tenta a rede (versão nova); sem internet, abre a guardada
 if(r.mode==='navigate'){const vq=u.pathname.includes('/vaqueiro/'),k=vq?'vaqueiro/':'index.html';e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(k,c))}return res}).catch(()=>caches.match(k).then(m=>m||caches.match('index.html'))));return}
 // demais arquivos: tenta a rede (versão nova); sem internet, usa a cópia guardada
 e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})));
});
