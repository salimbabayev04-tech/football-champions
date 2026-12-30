// Offline support: every game file is stored on install, so the installed app works without internet.
const V = 'fc-1798643452975';
const FILES = ["./assets/condensed-cyrillic-BoqAdnJd.woff2","./assets/condensed-cyrillic-ext-IxHM2cMc.woff2","./assets/condensed-latin-DsAD_hOx.woff2","./assets/condensed-latin-ext-CF2pCH9N.woff2","./assets/extra-condensed-cyrillic-C09MSO0C.woff2","./assets/extra-condensed-cyrillic-ext-Cc2Wf4gu.woff2","./assets/extra-condensed-latin-CF4o1LBE.woff2","./assets/extra-condensed-latin-ext-Cy_Zibko.woff2","./assets/index-BISrW-8A.css","./assets/index-CMxvvbA1.js","./data/logos-2ef4368e-0.webp","./data/logos-2ef4368e-1.webp","./data/logos-2ef4368e-2.webp","./data/logos-2ef4368e-3.webp","./data/logos-2ef4368e-4.webp","./data/logos-2ef4368e-5.webp","./data/logos.json","./data/photos.bin","./data/world.json","./icon-180.png","./icon-192.png","./icon-512.png","./icon.png","./index.html","./manifest.webmanifest","./stadium.jpg","./"];
// the songs are big and never change: they have their own store, which stays when the game is updated
const SONGS = 'fc-music-files';
// inside the Windows and Android apps the files are already on the device: this worker only cleans up after older versions and leaves
const APP = self.location.hostname === 'localhost' || self.location.hostname === 'appassets.androidplatform.net';
self.addEventListener('install', e => e.waitUntil(APP ? self.skipWaiting() : caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(APP ? caches.keys().then(ks => Promise.all(ks.map(k => caches.delete(k)))).then(() => self.registration.unregister()).then(() => self.clients.matchAll({ type: 'window' })).then(cs => cs.forEach(c => c.navigate(c.url).catch(() => {}))) : caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== SONGS).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (APP || e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/update.json') || /^\/(ws|info|tunnel)/.test(u.pathname)) return;
  e.respondWith(caches.open(u.pathname.includes('/data/music/') ? SONGS : V).then(async c => (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })));
});
