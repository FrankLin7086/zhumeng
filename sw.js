// 築夢人生：離線快取。改版時請一併修改 CACHE 名稱。
const CACHE='zhumeng-1.28.0';
const IMGC='zhumeng-img-1';// 插畫快取跨版本保留；換同名圖檔時改這個名稱
const ASSETS=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!==IMGC).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// 網頁先抓網路（拿到最新版），沒網路才用快取
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
  // 插畫：先用快取，沒有才下載
  if(/\/img\/[^/]+\.webp$/.test(new URL(r.url).pathname)){e.respondWith(caches.open(IMGC).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));return}
  e.respondWith(fetch(r.mode==='navigate'||/\.html$|\/$/.test(new URL(r.url).pathname)?new Request(r.url,{cache:'no-cache'}):r).then(res=>{if(res.ok&&new URL(r.url).origin===location.origin){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))))});
