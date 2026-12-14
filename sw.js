const CACHE='reisekompass-v27';
const ASSETS=[
  './reef.css','./reef.js?v=27','./animals.js?v=27',
  './reef/suez.webp','./reef/blaugold.webp','./reef/hornhecht.webp','./reef/floete.webp','./reef/seenadel.webp','./reef/flach.webp',
  './reef/spanier.webp','./reef/indische.webp','./reef/gold.webp',
  './reef/clown.webp','./reef/wimpel.webp','./reef/rochen.webp','./reef/gruene.webp','./reef/feuer.webp','./reef/falter.webp','./reef/krake.webp','./reef/muraene.webp','./reef/dugong.webp','./reef/napoleon.webp','./reef/muschel.webp','./reef/karett.webp','./reef/sohal.webp','./reef/tuemmler.webp',
  './','./index.html','./styles.css?v=5','./cards.css?v=1','./maps.css?v=1','./app.js?v=16','./hotel-notes.js?v=3','./hotel-notes.css?v=3','./note-timeline-core.js?v=1','./proofreading.js?v=1','./cards.js?v=3','./maps.js?v=1','./core.js?v=4','./data.js?v=6','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',event=>{self.skipWaiting();event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)))});
self.addEventListener('activate',event=>event.waitUntil(Promise.all([self.clients.claim(),caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('reisekompass-')&&key!==CACHE).map(key=>caches.delete(key))))])));
self.addEventListener('fetch',event=>{if(event.request.method==='GET')event.respondWith(fetch(event.request).then(response=>{const clone=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,clone));return response}).catch(()=>caches.match(event.request)))})
