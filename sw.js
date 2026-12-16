// Frontera · service worker · frontera-1.1-1d33d06708-drive
// La app (este HTML, el manifiesto y los íconos) se guarda en el teléfono: primero lo guardado, así abre sin señal.
// Las letras de Google se guardan la primera vez que bajan. Lo que va a la hoja de Google nunca se guarda aquí.
const CACHE = "frontera-1.1-1d33d06708-drive";
const APP = ["./", "index.html", "manifest.webmanifest", "iconos/icono-32.png", "iconos/icono-180.png", "iconos/icono-192.png", "iconos/icono-512.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(APP)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("frontera-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  if (u.hostname.endsWith("script.google.com") || u.hostname.endsWith("googleusercontent.com")) return;
  if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open(CACHE).then((c) => c.match(r).then((x) => x || fetch(r).then((res) => { if (res.ok || res.type === "opaque") c.put(r, res.clone()); return res; }))));
    return;
  }
  if (u.origin !== location.origin) return;
  if (r.mode === "navigate") { e.respondWith(caches.match("index.html").then((x) => x || fetch(r))); return; }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then((x) => x || fetch(r)));
});
