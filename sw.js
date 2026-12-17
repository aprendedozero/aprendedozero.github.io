/* Aprende a Programar - service worker simples e seguro.
   Network-first: sempre busca a versao nova; o cache e so reserva offline.
   Nao toca no progresso salvo (localStorage), que fica fora daqui. */
const CACHE = "aprende-v2026-12-17-instagram-threads";
self.addEventListener("install", (event) => {
     event.waitUntil(
            caches.open(CACHE)
              .then((cache) => cache.addAll(["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"]))
              .then(() => self.skipWaiting())
          );
});
self.addEventListener("activate", (event) => {
     event.waitUntil(
            caches.keys()
              .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
              .then(() => self.clients.claim())
          );
});
self.addEventListener("fetch", (event) => {
     const req = event.request;
     if (req.method !== "GET") return;
     const url = new URL(req.url);
     if (url.origin !== self.location.origin) return;
     event.respondWith(
            fetch(req)
              .then((res) => {
                         if (res && res.status === 200) {
                                      const copy = res.clone();
                                      caches.open(CACHE).then((cache) => cache.put(req, copy));
                         }
                         return res;
              })
              .catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html")))
          );
});
