// Service worker: keeps the site readable offline. scripts/prerender.mjs writes it to dist/client/sw.js
// with VERSION (a hash of the built assets) and PRECACHE (assets, home pages, offline page, tables of contents) prepended.
/* global VERSION, PRECACHE */

// Pages live with the assets they reference, so a deploy drops both together.
const SHELL = `kt-shell-${VERSION}`;
// Chapter and mood data, fonts and flame animations stay across deploys.
const DATA = "kt-data";
const OFFLINE = "/offline.html";

self.addEventListener("install", (event) => {
  // Take over at once: an installed app may never close every window, which would keep the old worker for days.
  event.waitUntil(caches.open(SHELL).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== SHELL && key !== DATA).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (request.mode === "navigate") return event.respondWith(page(request));
  if (url.origin === self.location.origin) {
    if (url.pathname.startsWith("/assets/")) return event.respondWith(cacheFirst(request, SHELL));
    if (url.pathname.startsWith("/data/")) return event.respondWith(networkFirst(request));
    if (url.pathname.startsWith("/lottie/")) return event.respondWith(staleWhileRevalidate(request, event));
    return;
  }
  if (url.hostname === "fonts.googleapis.com") return event.respondWith(staleWhileRevalidate(request, event));
  if (url.hostname === "fonts.gstatic.com") return event.respondWith(cacheFirst(request, DATA));
});

/** Network first, so readers always get the latest page; the last copy, then the offline page, when there is no network. */
async function page(request) {
  const cache = await caches.open(SHELL);
  try {
    const res = await fetch(request);
    if (res.ok && res.headers.get("content-type")?.includes("text/html")) await cache.put(request, res.clone());
    return res;
  } catch {
    const hit = (await cache.match(request, { ignoreSearch: true })) ?? (await cache.match(OFFLINE));
    if (!hit) return Response.error();
    // A navigation refuses a redirected response, which a host with clean URLs gives /offline.html; copy it.
    return hit.redirected ? new Response(hit.body, hit) : hit;
  }
}

/** Chapter and mood data: the latest when online, so new notes show at once; the last copy offline. */
async function networkFirst(request) {
  const cache = await caches.open(DATA);
  try {
    const res = await fetch(request);
    if (res.ok) await cache.put(request, res.clone());
    return res;
  } catch {
    return (await cache.match(request)) ?? Response.error();
  }
}

async function cacheFirst(request, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) await cache.put(request, res.clone());
  return res;
}

async function staleWhileRevalidate(request, event) {
  const cache = await caches.open(DATA);
  const hit = await cache.match(request);
  const update = fetch(request).then(async (res) => {
    if (res.ok) await cache.put(request, res.clone());
    return res;
  });
  if (!hit) return update;
  event.waitUntil(update.catch(() => {}));
  return hit;
}

// Reading reminders, sent by the history function (functions/history/push-routes.ts).
self.addEventListener("push", (event) => {
  let data = null;
  try {
    data = event.data?.json();
  } catch {
    return;
  }
  if (typeof data?.title !== "string") return;
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icon-192.png",
      tag: data.tag,
      data: { url: data.url },
    }),
  );
});

/** Opens the reminder's page in the site's open window, or a new one. */
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url ?? "/", self.location.origin);
  // Only ever open this site.
  const target = url.origin === self.location.origin ? url.href : self.location.origin;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (windows) => {
      const win = windows.find((w) => new URL(w.url).origin === self.location.origin);
      if (!win) return self.clients.openWindow(target);
      await win.focus();
      return win.navigate(target).catch(() => self.clients.openWindow(target));
    }),
  );
});
