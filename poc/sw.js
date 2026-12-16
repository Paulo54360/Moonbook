const CACHE = "moonbook-demo-v1";
const FILES = ["./", "index.html", "style.css", "manifest.webmanifest", "icon.svg", "js/main.js", "js/store.js", "js/util.js", "js/i18n.js",
  "js/seed.js", "js/mapart.js", "js/views/library.js", "js/views/home.js", "js/views/write.js", "js/views/sheets.js",
  "js/views/map.js", "js/views/plots.js", "js/views/inbox.js"];

self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))));
self.addEventListener("fetch", (e) => e.respondWith(fetch(e.request).catch(() => caches.match(e.request))));
