/* Offline support for Running plan studio. Keep this file next to the HTML file.
   Change VERSION when you edit this file or the CDN list. */
const VERSION='runstudio-v3';
const CDN=['https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js',
 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
 'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js'];
const PAGE=new URL(self.location).searchParams.get('page')||'./';
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll([PAGE,'manifest.webmanifest','icon-192.png','icon-512.png',...CDN])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys()
 .then(keys=>Promise.all(keys.filter(k=>k.startsWith('runstudio-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const store=(req,res)=>{if(res.ok){const copy=res.clone();caches.open(VERSION).then(c=>c.put(req,copy))}return res};
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;
 if(req.mode==='navigate')e.respondWith(fetch(req).then(r=>store(req,r)).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match(PAGE))));
 else if(CDN.includes(req.url))e.respondWith(caches.match(req.url).then(r=>r||fetch(req).then(x=>store(req,x))));
});
/* tapping a reminder brings the app forward */
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(list=>list[0]?list[0].focus():self.clients.openWindow(PAGE)))});
