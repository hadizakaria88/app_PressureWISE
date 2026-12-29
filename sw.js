const CACHE = "pressurewise-2.1.1-63da038a";
const FILES = ["apple-touch-icon.png", "icon-192.png", "icon-512.png", "index.html", "manifest.webmanifest", "vendor/lang/eng.traineddata.gz", "vendor/pdf.min.js", "vendor/pdf.worker.min.js", "vendor/tesseract-core/tesseract-core-lstm.wasm.js", "vendor/tesseract-core/tesseract-core-simd-lstm.wasm.js", "vendor/tesseract.min.js", "vendor/worker.min.js", "vendor/xlsx.full.min.js"];
// Other sites, or a second copy of this one, can share the address: cache names carry our folder.
const ROOT = new URL(self.registration.scope).pathname;
const NAME = CACHE + "@" + ROOT;

// All or nothing: if one file fails, this version is not installed.
self.addEventListener("install", e => e.waitUntil(
  caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))
));

// Only old caches of this folder are removed.
self.addEventListener("activate", e => e.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith("pressurewise-") && k.endsWith("@" + ROOT) && k !== NAME).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

self.addEventListener("message", e => { if (e.data === "SKIP_WAITING") self.skipWaiting(); });

self.addEventListener("fetch", e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  // The app's own address, with or without index.html: the tool also reads itself this way.
  const page = url.pathname === ROOT || url.pathname === ROOT + "index.html";
  if (req.mode === "navigate" && !page) return;
  e.respondWith(caches.open(NAME)
    .then(c => c.match(page ? "index.html" : req, { ignoreSearch: true, ignoreVary: true }))
    .then(hit => hit || fetch(req)));
});
