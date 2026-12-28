const CACHE_NAME = 'varzin-pwa-v18';
const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './js/science-engine.js',
  './js/art-and-svg.js',
  './js/zip-backup.js',
  './js/db-repository.js',
  './js/i18n-dict.js',
  './js/plan-pdf.js',
  './js/coach-ui.js',
  './js/screens-extra.js',
  './js/app.js',
  './data/exercises.json',
  './data/featured-art.json',
  './data/art-all.json.gz',
  './data/art-vb.json',
  './data/foods.json',
  './fonts/nunito.ttf',
  './fonts/nunito_extrabold.ttf',
  './fonts/vazirmatn.woff2',
  './fonts/vazirmatn_medium.woff2',
  './fonts/vazirmatn_semibold.woff2',
  './fonts/vazirmatn_bold.woff2',
  './fonts/vazirmatn_extrabold.woff2',
  './icons/apple-touch-icon.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/foods/food_breakfast.jpg',
  './icons/foods/food_lunch.jpg',
  './icons/foods/food_dinner.jpg',
  './icons/foods/food_snack.jpg',
  './assets/audio/rest_over.wav',
  './assets/badges/earlyBird.webp',
  './assets/badges/earlyBird_off.webp',
  './assets/badges/exercises75.webp',
  './assets/badges/exercises75_off.webp',
  './assets/badges/firstRecord.webp',
  './assets/badges/firstRecord_off.webp',
  './assets/badges/firstRoutine.webp',
  './assets/badges/firstRoutine_off.webp',
  './assets/badges/firstStep.webp',
  './assets/badges/firstStep_off.webp',
  './assets/badges/firstWorkout.webp',
  './assets/badges/firstWorkout_off.webp',
  './assets/badges/food1.webp',
  './assets/badges/food1_off.webp',
  './assets/badges/heavyDay.webp',
  './assets/badges/heavyDay_off.webp',
  './assets/badges/hours10.webp',
  './assets/badges/hours10_off.webp',
  './assets/badges/sets100.webp',
  './assets/badges/sets100_off.webp',
  './assets/badges/sets1000.webp',
  './assets/badges/sets1000_off.webp',
  './assets/badges/streak3.webp',
  './assets/badges/streak3_off.webp',
  './assets/badges/streak7.webp',
  './assets/badges/streak7_off.webp',
  './assets/badges/streak30.webp',
  './assets/badges/streak30_off.webp',
  './assets/badges/tonne1.webp',
  './assets/badges/tonne1_off.webp',
  './assets/badges/tonnes10.webp',
  './assets/badges/tonnes10_off.webp',
  './assets/badges/tonnes100.webp',
  './assets/badges/tonnes100_off.webp',
  './assets/badges/water30.webp',
  './assets/badges/water30_off.webp',
  './assets/badges/workouts10.webp',
  './assets/badges/workouts10_off.webp',
  './assets/badges/workouts50.webp',
  './assets/badges/workouts50_off.webp',
  './assets/badges/workouts100.webp',
  './assets/badges/workouts100_off.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL.map((url) => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

function isNetworkFirstAsset(pathname) {
  return (
    pathname.endsWith('/') ||
    pathname.endsWith('.html') ||
    pathname.endsWith('.js') ||
    pathname.endsWith('.css') ||
    pathname.endsWith('.webmanifest')
  );
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', clone));
          }
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Network-first for app shell code (HTML/JS/CSS/manifest) so live deploys reach users immediately
  if (isNetworkFirstAsset(url.pathname)) {
    event.respondWith(
      fetch(event.request, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return res;
        })
        .catch(() => caches.match(event.request, { ignoreSearch: true }))
    );
    return;
  }

  // Cache-first for heavy static artwork, fonts, badges, and audio
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      });
    })
  );
});
