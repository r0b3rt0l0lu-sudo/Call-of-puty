// Service worker mínimo: precachea el shell y sirve offline lo ya visitado (red primero para HTML y datos, caché primero para estáticos).
const C = "midia-v1";
self.addEventListener("install", (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(["/", "/manifest.webmanifest"]))); self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/")) return; // nunca cachea la API ni datos
  if (u.pathname.startsWith("/_next/static/")) { e.respondWith(caches.match(r).then((m) => m || fetch(r).then((x) => { const y = x.clone(); caches.open(C).then((c) => c.put(r, y)); return x; }))); return; }
  e.respondWith(fetch(r).then((x) => { const y = x.clone(); caches.open(C).then((c) => c.put(r, y)); return x; }).catch(() => caches.match(r).then((m) => m || caches.match("/"))));
});

// Avisos push: muestran el texto que manda el servidor y abren la pantalla indicada al tocarlos.
self.addEventListener("push", (e) => { let d = {}; try { d = e.data.json(); } catch {} e.waitUntil(self.registration.showNotification(d.title || "Ritmia", { body: d.body || "", icon: "/icon-192.png", badge: "/icon-192.png", data: { url: d.url || "/" } })); });
self.addEventListener("notificationclick", (e) => { e.notification.close(); const u = e.notification.data?.url || "/"; e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then((l) => { const w = l.find((c) => "focus" in c); return w ? (w.navigate(u), w.focus()) : clients.openWindow(u); })); });
