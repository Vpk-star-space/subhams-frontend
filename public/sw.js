self.addEventListener("install", event => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));

self.addEventListener("push", event => {
  let data = {};
  if (event.data) {
    try { data = event.data.json() || {}; }
    catch { data = {body: event.data.text()}; }
  }
  const silent = Boolean(data.silent);
  const release = data.kind === "release";
  event.waitUntil(self.registration.showNotification(data.title || "Subhams PMMS", {
    body: data.body || "New financial update available.",
    icon: "/pmms-v3-192.png",
    badge: "/pmms-v3-192.png",
    tag: release ? "pmms-update-" + data.release : "pmms-alert-" + Date.now(),
    renotify: !release,
    requireInteraction: !release,
    silent,
    ...(!silent && {vibrate: [250, 120, 250]}),
    data: {url: data.url || "/"},
  }));
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  const home = self.location.origin + "/";
  let url = home;
  try {
    const target = new URL(event.notification.data?.url || "/", home);
    if (target.origin === self.location.origin && target.protocol === self.location.protocol) url = target.href;
  } catch { /* Use the app home for an invalid link. */ }
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({type:"window", includeUncontrolled:true});
    const existing = windows.find(client => client.url === url);
    if (existing) return existing.focus();
    return self.clients.openWindow(url);
  })());
});
