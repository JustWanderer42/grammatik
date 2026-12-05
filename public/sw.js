// Keeps the app usable offline. Network first so updates show up straight away; cache as fallback.
const CACHE = "grammatik-v3";
const SHELL = ["./", "index.html", "styles.css", "app.js", "verbs.js", "grammar.js", "decl.js", "words.js", "sentences.js", "store.js", "firebase-config.js",
  "manifest.webmanifest", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-192.png", "icon-maskable-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  const appFile = url.origin === location.origin && !url.pathname.startsWith("/__/");
  const sdkFile = url.hostname === "www.gstatic.com" && url.pathname.startsWith("/firebasejs/");
  if (e.request.method !== "GET" || !(appFile || sdkFile)) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request).then(hit => hit || caches.match("index.html"))));
});
