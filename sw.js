// SPACE COWBOY service worker: оболочка сайта работает и без сети.
// Сначала всегда берётся свежая версия из сети, кэш используется только если сети нет.
// Запросы к серверу серий, шрифтам и видео не перехватываются.
const CACHE = 'sc-shell-v3';
const SHELL = ['covers/violet.svg','covers/violet-special.svg','covers/violet-eternity.svg','covers/violet-movie.svg','covers/eighty-six.svg','covers/eighty-six-part2.svg','covers/ippo.svg','covers/ippo-champion.svg','covers/ippo-kimura.svg','covers/ippo-challenger.svg','covers/ippo-rising.svg','covers/ippo-fist.svg','./', 'index.html', 'style.css', 'app.js', 'config.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then(r => r || caches.match('index.html')))
  );
});
