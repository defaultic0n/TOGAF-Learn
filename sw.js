'use strict';
const scope=self.registration.scope;
const prefix=`togaf-sprint:${scope}:`;
const cacheName=prefix+'v1';
const absolute=part=>new URL(part,scope).href;
const shell=absolute('index.html');
const assets=[shell,...['manifest.webmanifest','icon-192.png','icon-512.png'].map(absolute)];
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||!u.href.startsWith(scope))return;
 if(req.mode==='navigate'&&[new URL(scope).pathname,new URL(shell).pathname].includes(u.pathname)){
  event.respondWith(caches.open(cacheName).then(cache=>cache.match(shell)).then(hit=>hit||fetch(req)));return;
 }
 if(assets.includes(u.href))event.respondWith(caches.open(cacheName).then(cache=>cache.match(req)).then(hit=>hit||fetch(req)));
});
