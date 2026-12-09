// Sambung Ayat service worker: makes the web app installable and playable offline.
// VERSION and PRECACHE are filled in by scripts/finalize-web.mjs at build time.
const VERSION = '202612090858';
const PRECACHE = [
 "./_expo/static/js/web/[level]-0664b300c208e150feaeac8e31bfc418.js",
 "./_expo/static/js/web/[n]-cd4933f0594391660e0e96d378dc52c2.js",
 "./_expo/static/js/web/[n]-d56c3f9d68124c9fa4444fa28f4e412b.js",
 "./_expo/static/js/web/[p]-aa9761e61d2e8e8fb0c21a4f6a87b9bd.js",
 "./_expo/static/js/web/__common-f2b4970ca7dcb9790edb484a13bd0596.js",
 "./_expo/static/js/web/__expo-metro-runtime-b6df207378fad70f7d5676de945fdb11.js",
 "./_expo/static/js/web/_layout-5c0955a8bca636200f86470b4229c349.js",
 "./_expo/static/js/web/entry-511f0d63d6d8a86832a823a3a8c74563.js",
 "./_expo/static/js/web/hafalanku-fd90d73cba0fbb4b43f054c08f4b719f.js",
 "./_expo/static/js/web/index-ecf559d2e2b2b297130271ca9ea68a9c.js",
 "./_expo/static/js/web/khatam-0eb80088cc09781f13e2bed5769a49a9.js",
 "./assets/assets/sfx/complete.0418e9bb14c495dc46bdb937993c9629.wav",
 "./assets/assets/sfx/correct.4cf51861d5104c1d9b9a5d597243e1d8.wav",
 "./assets/assets/sfx/tap.b002a4f7b524236b8e2a11f4eafa0b4d.wav",
 "./assets/assets/sfx/wrong.4c8751499e31a655e3eea34c9fc85ff0.wav",
 "./assets/node_modules/@expo-google-fonts/amiri-quran/400Regular/AmiriQuran_400Regular.f294ac0b92a74fed1018c06af36af076.ttf",
 "./assets/node_modules/@expo-google-fonts/fredoka/300Light/Fredoka_300Light.cbedf5ac5c45836f47dd224e859e19da.ttf",
 "./assets/node_modules/@expo-google-fonts/fredoka/400Regular/Fredoka_400Regular.e1acb36133ba3fedec8ab2610cd61c6b.ttf",
 "./assets/node_modules/@expo-google-fonts/fredoka/500Medium/Fredoka_500Medium.3e8c574c93c92c04130508b454b61529.ttf",
 "./assets/node_modules/@expo-google-fonts/fredoka/600SemiBold/Fredoka_600SemiBold.89a2d8224922009e6f9b96181093b634.ttf",
 "./assets/node_modules/@expo-google-fonts/fredoka/700Bold/Fredoka_700Bold.eaa34632fd156f78e16a584d1648ffcc.ttf",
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
