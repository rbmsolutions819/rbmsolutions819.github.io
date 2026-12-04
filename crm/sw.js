// RBM CRM: siempre busca la versión más nueva; sin internet usa la última guardada.
const CACHE = "rbm-crm-v12";
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !u.pathname.startsWith("/crm/") || u.pathname.includes("/equipo/")) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
// Avisos al celular (Web Push)
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { d = { title: "RBM CRM", body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "RBM CRM", { body: d.body || "", tag: d.tag || undefined, renotify: !!d.tag, icon: "/crm/icon-192.png", badge: "/crm/icon-192.png", data: { url: d.url || "/crm/" } }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = e.notification.data?.url || "/crm/";
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(l => { const c = l.find(x => x.url.includes("/crm/")); return c ? c.focus() : clients.openWindow(url); }));
});
