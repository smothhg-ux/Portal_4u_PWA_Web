const version='portal-4u-30';
const shell=['./','./index.html','./style.css','./app.js','./icon180.png','./icon192.png','./icon512.png','./app.webmanifest','./vendor/maplibre-gl.css','./vendor/maplibre-gl.js','./map-dark.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(shell)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(a=>Promise.all(a.filter(k=>(k.startsWith('portal-iphone-')||k.startsWith('portal-4u-'))&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)
 e.respondWith(caches.open(version).then(async c=>await c.match(e.request)||fetch(e.request)));
});
