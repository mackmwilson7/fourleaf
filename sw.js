// Shows notifications, and keeps a copy of the app so it opens without signal.
const CACHE = "fourleaf-10";
const FILES = ["./", "index.html", "icon-192.png"];
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); });
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("fourleaf-") && x !== CACHE).map((x) => caches.delete(x)))).then(() => clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(CACHE).then((x) => x.put(e.request, c))); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || Response.error())));
});
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data.json(); } catch {}
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || "Fourleaf", { body: d.body || "", icon: "icon-192.png", badge: "icon-192.png", tag: d.plan ? "plan-" + d.plan : undefined, renotify: !!d.plan, data: d }),
    clients.matchAll({ type: "window" }).then((w) => w.forEach((c) => c.postMessage("refresh"))),
  ]));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const w = (await clients.matchAll({ type: "window" }))[0];
    if (w) { await w.focus(); w.postMessage("plans"); } else await clients.openWindow("./#plans");
  })());
});
