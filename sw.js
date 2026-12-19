const prefix = "my-qibla-noor-",
  version = prefix + "20.2";
const assets = [
  "./",
  "./index.html",
  "./app.js",
  "./settings.js",
  "./updates.js",
  "./settings.css",
  "./library.js",
  "./amaal.js",
  "./schedule.js",
  "./amaal.css",
  "./data/events.js",
  "./shelf.js",
  "./shelf.css",
  "./catalog.js",
  "./imports.js",
  "./vendor/zip.js",
  "./vendor/pdf.min.mjs",
  "./vendor/pdf.worker.min.mjs",
  "./library.css",
  "./ui.js",
  "./icons.js",
  "./flow.js",
  "./dashboard.css",
  "./backup.js",
  "./audio.js",
  "./tools.js",
  "./quran.js",
  "./data/editions.js",
  "./data/references.js",
  "./data/index.json",
  "./data/selections.json",
  "./data/post.js",
  "./data/provenance.js",
  "./data/quran.txt",
  "./data/readings.js",
  "./manifest.webmanifest",
  "./icon.png",
  "./icon-192.png",
  "./icon-512.png",
];
self.addEventListener("install", (event) =>
  event.waitUntil(
    caches
      .open(version)
      .then((cache) =>
        cache.addAll(
          assets.map((url) => new Request(url, { cache: "reload" })),
        ),
      )
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const k of await caches.keys())
        if (
          (k.startsWith(prefix) && k !== version) ||
          k === "my-qibla-v11-worship" ||
          k === "my-qibla-v10-counter"
        )
          await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(self.registration.scope))
    return;
  event.respondWith(
    caches
      .open(version)
      .then(
        async (cache) =>
          (await cache.match(req, { ignoreSearch: true })) || fetch(req),
      ),
  );
});
self.addEventListener("message", (e) => {
  if (e.data === "version")
    e.ports[0]?.postMessage(version.slice(prefix.length));
});
