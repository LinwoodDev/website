const workerUrl = new URL("/offline.js", location.origin).href;
const cacheName = "workbox-precache-v2-" + location.origin + "/";

async function installOffline() {
  const registration = await navigator.serviceWorker.register(workerUrl);
  const worker = registration.installing ?? registration.waiting ?? registration.active;
  if (!worker) throw new Error("Missing offline worker");
  await new Promise<void>((resolve, reject) => {
    const checkState = () => {
      if (worker.state === "activated") resolve();
      else if (worker.state === "redundant") reject(new Error("Offline installation failed"));
      else return;
      worker.removeEventListener("statechange", checkState);
    };
    worker.addEventListener("statechange", checkState);
    checkState();
  });
}

async function setupOffline() {
  const controls = document.getElementById("offline");
  const button = controls?.querySelector("button");
  const label = button?.querySelector("span");
  const icon = button?.querySelector("i");
  const status = controls?.querySelector("p");
  if (!controls || !button || !label || !icon || !status || !("serviceWorker" in navigator) || !("caches" in window)) return;

  const german = document.documentElement.lang === "de";
  const save = german ? "Offline speichern" : "Save offline";
  const remove = german ? "Offline-Kopie löschen" : "Remove offline copy";
  const refresh = async () => {
    const registration = await navigator.serviceWorker.getRegistration("/");
    const worker = registration?.installing ?? registration?.waiting ?? registration?.active;
    const enabled = worker?.scriptURL === workerUrl || await caches.has(cacheName);
    label.textContent = enabled ? remove : save;
    icon.className = enabled ? "ph-bold ph-trash" : "ph-bold ph-download-simple";
    button.disabled = false;
    button.onclick = async () => {
      button.disabled = true;
      status.textContent = german ? "Bitte warten …" : "Please wait…";
      try {
        if (enabled) {
          if (worker?.scriptURL === workerUrl) await registration?.unregister();
          await caches.delete(cacheName);
        } else {
          await installOffline();
        }
        status.textContent = enabled
          ? (german ? "Offline-Kopie gelöscht." : "Offline copy removed.")
          : (german ? "Offline verfügbar." : "Available offline.");
      } catch {
        status.textContent = german ? "Aktion fehlgeschlagen. Bitte erneut versuchen." : "Failed. Please try again.";
      } finally {
        await refresh();
      }
    };
  };
  await refresh();
  controls.hidden = false;
}

document.addEventListener("astro:page-load", () => {
  // Private browsing or blocked storage may make the API unavailable.
  setupOffline().catch(() => {});
});
