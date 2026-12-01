// Pura Vida Sort: permite jugar sin internet y abrir rápido como app.
// Al subir una versión nueva del juego, cambiar el número de VERSION.
const VERSION = "pvsapp-v1";
const ARCHIVOS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png", "./privacidad.html"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("pvsapp-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const url = new URL(r.url);
  // El juego: primero internet (para tener siempre lo último); sin señal, la copia guardada.
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(res => {
      if (res.ok) { const copia = res.clone(); caches.open(VERSION).then(c => c.put(url.pathname.endsWith("privacidad.html") ? "./privacidad.html" : "./index.html", copia)); }
      return res;
    }).catch(() => caches.match(url.pathname.endsWith("privacidad.html") ? "./privacidad.html" : "./index.html")));
    return;
  }
  // Letras de Google y librerías: la copia guardada y, si no está, internet (y se guarda).
  if (url.origin !== location.origin) {
    if (!/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return;
    e.respondWith(caches.match(r).then(g => g || fetch(r).then(res => { const copia = res.clone(); caches.open(VERSION).then(c => c.put(r, copia)); return res; })));
    return;
  }
  e.respondWith(caches.match(r).then(g => g || fetch(r)));
});
