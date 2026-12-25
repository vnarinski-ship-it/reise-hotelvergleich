const CACHE='reisekompass-v29';
const ASSETS=[
  './reef.css?v=29','./reef.js?v=29','./animals.js?v=29',
  './','./index.html','./styles.css?v=5','./cards.css?v=1','./maps.css?v=1','./app.js?v=17','./hotel-notes.js?v=4','./hotel-notes.css?v=4','./note-timeline-core.js?v=2','./proofreading.js?v=1','./cards.js?v=3','./maps.js?v=1','./core.js?v=4','./data.js?v=6','./manifest.webmanifest','./icon.svg'];
const photos = [
  './reef/clown.webp',
  './reef/wimpel.webp',
  './reef/rochen.webp',
  './reef/gruene.webp',
  './reef/feuer.webp',
  './reef/falter.webp',
  './reef/krake.webp',
  './reef/muraene.webp',
  './reef/dugong.webp',
  './reef/napoleon.webp',
  './reef/muschel.webp',
  './reef/karett.webp',
  './reef/sohal.webp',
  './reef/tuemmler.webp',
  './reef/spanier.webp',
  './reef/indische.webp',
  './reef/gold.webp',
  './reef/suez.webp',
  './reef/blaugold.webp',
  './reef/hornhecht.webp',
  './reef/floete.webp',
  './reef/seenadel.webp',
  './reef/flach.webp',
  './reef/cetoscarus-bicolor.webp',
  './reef/scarus-ferrugineus.webp',
  './reef/chlorurus-gibbus.webp',
  './reef/balistapus-undulatus.webp',
  './reef/balistoides-viridescens.webp',
  './reef/rhinecanthus-assasi.webp',
  './reef/odonus-niger.webp',
  './reef/pseudobalistes-fuscus.webp',
  './reef/chaetodon-auriga.webp',
  './reef/chaetodon-fasciatus.webp',
  './reef/chaetodon-austriacus.webp',
  './reef/chaetodon-paucifasciatus.webp',
  './reef/chaetodon-lineolatus.webp',
  './reef/chaetodon-trifascialis.webp',
  './reef/chaetodon-larvatus.webp',
  './reef/forcipiger-flavissimus.webp',
  './reef/pomacanthus-imperator.webp',
  './reef/pygoplites-diacanthus.webp',
  './reef/pomacanthus-maculosus.webp',
  './reef/pomacanthus-asfur.webp',
  './reef/centropyge-multispinis.webp',
  './reef/cephalopholis-miniata.webp',
  './reef/epinephelus-fasciatus.webp',
  './reef/variola-louti.webp',
  './reef/grammistes-sexlineatus.webp',
  './reef/zebrasoma-xanthurum.webp',
  './reef/zebrasoma-desjardinii.webp',
  './reef/naso-unicornis.webp',
  './reef/naso-elegans.webp',
  './reef/acanthurus-nigrofuscus.webp',
  './reef/ctenochaetus-striatus.webp',
  './reef/arothron-diadematus.webp',
  './reef/arothron-stellatus.webp',
  './reef/canthigaster-margaritata.webp',
  './reef/diodon-hystrix.webp',
  './reef/diodon-holocanthus.webp',
  './reef/ostracion-cubicus.webp',
  './reef/lactoria-cornuta.webp',
  './reef/labroides-dimidiatus.webp',
  './reef/gomphosus-caeruleus.webp',
  './reef/thalassoma-rueppellii.webp',
  './reef/thalassoma-lunare.webp',
  './reef/bodianus-anthioides.webp',
  './reef/novaculichthys-taeniourus.webp',
  './reef/sphyraena-barracuda.webp',
  './reef/sphyraena-qenie.webp',
  './reef/lutjanus-bohar.webp',
  './reef/lutjanus-kasmira.webp',
  './reef/lutjanus-monostigma.webp',
  './reef/macolor-niger.webp',
  './reef/plectorhinchus-gaterinus.webp',
  './reef/mulloidichthys-flavolineatus.webp',
  './reef/parupeneus-forsskali.webp',
  './reef/parupeneus-cyclostomus.webp',
  './reef/myripristis-murdjan.webp',
  './reef/sargocentron-spiniferum.webp',
  './reef/pseudanthias-squamipinnis.webp',
  './reef/dascyllus-trimaculatus.webp',
  './reef/chromis-viridis.webp',
  './reef/abudefduf-vaigiensis.webp',
  './reef/platax-teira.webp',
  './reef/platax-orbicularis.webp',
  './reef/zanclus-cornutus.webp',
  './reef/siganus-stellatus.webp',
  './reef/siganus-luridus.webp',
  './reef/siganus-rivulatus.webp',
  './reef/torpedo-panthera.webp',
  './reef/aetobatus-ocellatus.webp',
  './reef/pastinachus-sephen.webp',
  './reef/glaucostegus-halavi.webp',
  './reef/mobula-alfredi.webp',
  './reef/triaenodon-obesus.webp',
  './reef/carcharhinus-melanopterus.webp',
  './reef/carcharhinus-amblyrhynchos.webp',
  './reef/carcharhinus-longimanus.webp',
  './reef/rhincodon-typus.webp',
  './reef/sphyrna-lewini.webp',
  './reef/nebrius-ferrugineus.webp',
  './reef/gymnothorax-flavimarginatus.webp',
  './reef/echidna-nebulosa.webp',
  './reef/gymnothorax-griseus.webp',
  './reef/gymnothorax-undulatus.webp',
  './reef/gorgasia-sillneri.webp',
  './reef/heteroconger-hassi.webp',
  './reef/synanceia-verrucosa.webp',
  './reef/scorpaenopsis-diabolus.webp',
  './reef/pterois-radiata.webp',
  './reef/plotosus-lineatus.webp',
  './reef/exallias-brevis.webp',
  './reef/salarias-fasciatus.webp',
  './reef/panulirus-penicillatus.webp',
  './reef/stenopus-hispidus.webp',
  './reef/lysmata-amboinensis.webp',
  './reef/dardanus-megistos.webp',
  './reef/fromia-ghardaqana.webp',
  './reef/diadema-setosum.webp',
  './reef/heterocentrotus-mammillatus.webp',
  './reef/holothuria-atra.webp',
  './reef/entacmaea-quadricolor.webp',
  './reef/tridacna-squamosa.webp',
  './reef/tectus-dentatus.webp',
  './reef/conus-textile.webp',
  './reef/sepia-pharaonis.webp',
  './reef/sepioteuthis-lessoniana.webp',
  './reef/chromodoris-quadricolor.webp',
  './reef/hypselodoris-infucata.webp',
  './reef/cassiopea-andromeda.webp',
  './reef/stylophora-pistillata.webp',
  './reef/pocillopora-verrucosa.webp',
  './reef/millepora-dichotoma.webp',
  './reef/tubipora-musica.webp',
  './reef/acropora-humilis.webp',
  './reef/tursiops-aduncus.webp',
  './reef/stenella-longirostris.webp',
];
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(ASSETS);
  // Limit parallel requests on mobile connections. A missing photo must
  // never prevent the rest of the application from updating.
  for (let i = 0; i < photos.length; i += 6) {
    await Promise.allSettled(photos.slice(i, i + 6).map(url => cache.add(url)));
  }
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim();
  const keys = await caches.keys();
  await Promise.all(keys.filter(key => key.startsWith('reisekompass-') && key !== CACHE).map(key => caches.delete(key)));
})()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(request);
    if (saved && request.destination === 'image') return saved;
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone()).catch(() => {});
      return response;
    } catch (error) {
      if (saved) return saved;
      if (request.mode === 'navigate') return cache.match('./index.html');
      throw error;
    }
  })());
});
