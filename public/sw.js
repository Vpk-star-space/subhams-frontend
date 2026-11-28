self.addEventListener("push", (event) => {
  console.log("🔔 [SW DEBUG 1] Push event woke up Service Worker!");

  let data = {};
  if (event.data) {
    try {
      data = event.data.json();
      console.log("📦 [SW DEBUG 2] JSON payload parsed:", data);
    } catch (e) {
      data = { body: event.data.text() };
      console.log("📦 [SW DEBUG 2] Plain text payload:", data);
    }
  } else {
    console.warn("⚠️ [SW DEBUG 2] Push event arrived with NO data.");
  }

  const title = data.title || "Subhams PMMS";
  const isSilent = Boolean(data.silent);

  const options = {
    body: data.body || "New financial update available.",
    icon: "/logo192.png",
    badge: "/logo192.png",
    tag: `pmms-alert-${Date.now()}`,
    renotify: true,
    requireInteraction: true,
    silent: isSilent,
    data: { url: data.url || "/" },
  };

  if (!isSilent) {
    options.vibrate = [250, 120, 250];
  }

  console.log("🚀 [SW DEBUG 3] Calling showNotification | permission =", Notification.permission, "| options =", options);

  event.waitUntil(
    self.registration
      .showNotification(title, options)
      .then(() => {
        console.log("✅ [SW DEBUG 4] showNotification RESOLVED! (If you still don't see a popup, Windows/Android Focus/Do Not Disturb or app notification settings are hiding it.)");
      })
      .catch((err) => {
        console.error("❌ [SW DEBUG 4] showNotification CRASHED:", err.name, err.message, err);
      })
  );
});