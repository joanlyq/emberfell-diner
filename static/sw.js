// Offline copy of the app (only active over https / localhost — browsers require it).
// Network first, so you always get fresh data when online; the last copy when not.
const CACHE = "emberfell-v1";
const SHELL = ["/", "/index.html", "/style.css", "/app.js", "/pets.js", "/api/recipes"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const keep = SHELL.includes(u.pathname) || u.pathname === "/api/db" || u.pathname === "/api/words" || u.pathname.startsWith("/img/");
  if (!keep) return;
  e.respondWith(fetch(e.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match("/index.html"))));
});
