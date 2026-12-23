const CACHE_NAME = "fusion-amp-pwa-v16";
const TILE_CACHE_NAME = "fusion-amp-tiles-v1";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json"
];

function isTileUrl(url) {
  return url.includes("arcgisonline.com/ArcGIS/rest/services/") || url.includes("nationalmap.gov/arcgis/rest/services/");
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.allSettled(CORE_ASSETS.map((u) => cache.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== TILE_CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  // Offline map tiles: serve from persistent cache that survives app updates
  if (isTileUrl(req.url)) {
    event.respondWith(
      caches.open(TILE_CACHE_NAME).then((tileCache) =>
        tileCache.match(req).then((cached) => {
          if (cached) return cached;
          return fetch(req)
            .then((res) => {
              if (res && (res.ok || res.type === "opaque")) {
                tileCache.put(req, res.clone());
              }
              return res;
            })
            .catch(() => cached);
        })
      )
    );
    return;
  }

  // App navigation (launching from Home Screen): cache-first with fallback to ./index.html
  if (req.mode === "navigate") {
    event.respondWith(
      caches.match(req, { ignoreSearch: true })
        .then((cached) => cached || caches.match("./index.html"))
        .then((cached) => {
          const net = fetch(req)
            .then((res) => {
              if (res && res.status === 200) {
                const copy = res.clone();
                caches.open(CACHE_NAME).then((c) => {
                  c.put(req, copy.clone());
                  c.put("./index.html", copy);
                });
              }
              return res;
            })
            .catch(() => cached);
          return cached || net;
        })
    );
    return;
  }

  // Other assets (CDN CSS/JS, etc.): stale-while-revalidate
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req)
        .then((res) => {
          if (res && (res.status === 200 || res.type === "opaque")) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
