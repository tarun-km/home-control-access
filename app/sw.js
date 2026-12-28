// Keeps a copy of the app so it opens without the internet. Asks the network first, so updates arrive.
// Only this app's own files are kept. Calls to the home are never stored.
const CACHE = 'home-control-1';
const FILES = [
  './', 'index.html', 'styles.css', 'strings.js', 'icon.svg', 'manifest.webmanifest',
  'js/main.js', 'js/core/home.js', 'js/core/access.js', 'js/core/screens.js', 'js/core/voice.js',
  'js/home/demo.js', 'js/home/homeassistant.js', 'js/ui/icons.js', 'js/ui/mic.js', 'js/ui/setup.js',
  'vendor/indic-voice/dtw.js', 'vendor/indic-voice/features.js', 'vendor/indic-voice/phrase-recognizer.js', 'vendor/indic-voice/capture-worklet.js',
];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('home-control-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope) || new URL(e.request.url).pathname.startsWith('/api/')) return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy))); }
      return res;
    }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) ?? Response.error()),
  );
});
