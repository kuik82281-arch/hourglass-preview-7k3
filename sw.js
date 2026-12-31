// 打开过一次就存下来：有网先问有没有新版（最多等 2.5 秒），没网直接用存的
const C = "hourglass", KEY = new URL("./", self.location).href;
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.add(new Request(KEY, { cache: "no-cache" })))); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.mode !== "navigate") return;
  e.respondWith((async () => {
    const c = await caches.open(C), old = await c.match(KEY), net = fetch(KEY, { cache: "no-cache" }).then(async r => { if (r.ok) await c.put(KEY, r.clone()); return r; });
    if (!old) return net; e.waitUntil(net.catch(() => 0)); return Promise.race([net.then(r => r.ok ? r : old).catch(() => old), new Promise(k => setTimeout(() => k(old), 2500))]);
  })());
});
