const V='david-e897a748',F=["./", "game.js?v=e897a748", "peerjs.min.js", "qrcode.js", "bird.png", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "te/a.webp?v=3ae7e1", "te/as.webp?v=3ae7e1", "te/b.webp?v=3ae7e1", "te/bs.webp?v=3ae7e1", "te/p.webp?v=3ae7e1", "te/ps.webp?v=3ae7e1", "te/t.webp?v=3ae7e1", "te/ts.webp?v=3ae7e1", "te/h.webp?v=3ae7e1", "te/hs.webp?v=3ae7e1"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('david-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
/* ページ本体は、まず新しいものを取りにいく。つながらないときや遅いときは、保存した版で開く */
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;const old=()=>caches.open(V).then(c=>c.match('./'));
 if(q.mode==='navigate')e.respondWith(new Promise((ok,ng)=>{let d=false;const t=setTimeout(()=>old().then(r=>{if(r&&!d){d=true;ok(r)}}),4000);fetch(u.pathname,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;clearTimeout(t);if(!d){d=true;ok(r)}}).catch(()=>{clearTimeout(t);if(!d)old().then(r=>r?ok(r):ng(new Error('offline')))})}));
 else e.respondWith(caches.open(V).then(c=>c.match(q)).then(r=>r||fetch(q)))});
