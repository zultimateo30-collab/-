// service worker: เก็บทุกไฟล์ของแอปไว้ในเครื่อง เปิดครั้งแรกแล้วเล่นออฟไลน์ได้
const CACHE='mookmook-1.0.0';
const ASSETS=[
"./",
"./index.html",
"./manifest.webmanifest",
"./icons/apple-touch-icon.png",
"./icons/favicon-32.png",
"./icons/icon-192.png",
"./icons/icon-512.png",
"./icons/maskable-512.png",
"./fonts/ibm-plex-sans-thai-latin-400-normal.woff2",
"./fonts/ibm-plex-sans-thai-latin-500-normal.woff2",
"./fonts/ibm-plex-sans-thai-latin-600-normal.woff2",
"./fonts/ibm-plex-sans-thai-thai-400-normal.woff2",
"./fonts/ibm-plex-sans-thai-thai-500-normal.woff2",
"./fonts/ibm-plex-sans-thai-thai-600-normal.woff2",
"./fonts/mitr-latin-400-normal.woff2",
"./fonts/mitr-latin-500-normal.woff2",
"./fonts/mitr-latin-600-normal.woff2",
"./fonts/mitr-thai-400-normal.woff2",
"./fonts/mitr-thai-500-normal.woff2",
"./fonts/mitr-thai-600-normal.woff2"
];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>hit||fetch(req).then(res=>{
    if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy))}return res}).catch(()=>caches.match('./index.html'))));
});
