// Sambung Ayat service worker: makes the web app installable and playable offline.
// VERSION and PRECACHE are filled in by scripts/finalize-web.mjs at build time.
const VERSION = '202612210453';
const PRECACHE = [
 "./_expo/static/js/web/[level]-d3cfb62ff3885d3b5f3244b677bb873d.js",
 "./_expo/static/js/web/[n]-31a79eec781a9883fee4ce5191e6c46d.js",
 "./_expo/static/js/web/[n]-4923529b88ce2067f7eea447718b6b80.js",
 "./_expo/static/js/web/[n]-ab5a6be237601acaae0dcaabb46c7441.js",
 "./_expo/static/js/web/[p]-1c5c3b5e55152cc1890d63e7fa890031.js",
 "./_expo/static/js/web/__common-dca9a1a9e717dd2e88ab7127caf616ab.js",
 "./_expo/static/js/web/__expo-metro-runtime-b6df207378fad70f7d5676de945fdb11.js",
 "./_expo/static/js/web/_layout-c7c7564cd4b1cc9d3c5a44db98a600ac.js",
 "./_expo/static/js/web/entry-15a8b1ca1b2c3165b606f9bb42c6ce34.js",
 "./_expo/static/js/web/hafalanku-2fb8a586873288b3b7fa0f252794e153.js",
 "./_expo/static/js/web/index-66f52eed79687cf25e9bd95ac9e4ae7c.js",
 "./_expo/static/js/web/khatam-44e4916f90d6d4d92d799add5c63ee0d.js",
 "./assets/assets/fonts/Fredoka_400Regular.21baaa627a8c73acd7efb20b85d158d7.ttf",
 "./assets/assets/fonts/Fredoka_500Medium.2aff3363350ce39bb56fd2239929432f.ttf",
 "./assets/assets/fonts/Fredoka_600SemiBold.5d172ab200ed05abeb06705bfaa72f3d.ttf",
 "./assets/assets/fonts/Fredoka_700Bold.2350ac0851d3541846323399a61f200c.ttf",
 "./assets/assets/sfx/complete.0418e9bb14c495dc46bdb937993c9629.wav",
 "./assets/assets/sfx/correct.4cf51861d5104c1d9b9a5d597243e1d8.wav",
 "./assets/assets/sfx/tap.b002a4f7b524236b8e2a11f4eafa0b4d.wav",
 "./assets/assets/sfx/wrong.4c8751499e31a655e3eea34c9fc85ff0.wav",
 "./assets/node_modules/@expo-google-fonts/amiri-quran/400Regular/AmiriQuran_400Regular.f294ac0b92a74fed1018c06af36af076.ttf",
 "./assets/node_modules/expo-router/assets/react-navigation/elements/back-icon-mask.0a328cd9c1afd0afe8e3b1ec5165b1b4.png",
 "./assets/node_modules/expo-router/assets/react-navigation/elements/back-icon.35ba0eaec5a4f5ed12ca16fabeae451d.png",
 "./assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55.png",
 "./assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@2x.png",
 "./assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@3x.png",
 "./assets/node_modules/expo-router/assets/react-navigation/elements/clear-icon.c94f6478e7ae0cdd9f15de1fcb9e5e55@4x.png",
 "./assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7.png",
 "./assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@2x.png",
 "./assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@3x.png",
 "./assets/node_modules/expo-router/assets/react-navigation/elements/close-icon.808e1b1b9b53114ec2838071a7e6daa7@4x.png",
 "./assets/node_modules/expo-router/assets/react-navigation/elements/search-icon.286d67d3f74808a60a78d3ebf1a5fb57.png",
 "./favicon.ico",
 "./icons/apple-touch-icon.png",
 "./icons/icon-192.png",
 "./icons/icon-512.png",
 "./icons/maskable-192.png",
 "./icons/maskable-512.png",
 "./manifest.webmanifest"
];
const CACHE = `sambung-ayat-${VERSION}`;
const SHELL = './';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll([SHELL, ...PRECACHE]))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('sambung-ayat-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || !url.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;

  // Page loads (incl. deep links like /surah/1): network first so updates show up, app shell when offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => (res.ok ? res : caches.match(SHELL).then((r) => r || res)))
        .catch(() => caches.match(SHELL)),
    );
    return;
  }

  // Everything else is content-hashed: cache first, then remember it.
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
