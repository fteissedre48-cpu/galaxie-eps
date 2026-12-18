/* Garde la page du téléphone en mémoire : la version gardée s'affiche tout de suite, la nouvelle est prise en arrière-plan. */
const C = "eps-muscu-1";
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.add(new Request("./", {cache:"reload"}))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("eps-muscu-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if(e.request.method !== "GET" || e.request.mode !== "navigate") return;
  e.respondWith(caches.open(C).then(async c => {
    const old = await c.match("./");
    const net = fetch("./", {cache:"no-cache"}).then(r => { if(r.ok) c.put("./", r.clone()); return r; });
    if(old){ e.waitUntil(net.catch(() => {})); return old; }
    return net;
  }));
});
