import { useEffect, useState } from "react";
export function Offline() {
  const [status, set] = useState("Preparing offline access…");
  useEffect(() => {
    let active = true;
    const check = async () => {
      if (!("serviceWorker" in navigator) || !("caches" in window)) {
        set("Offline storage is unavailable in this browser.");
        return;
      }
      try {
        const keys = (await caches.keys()).filter((x) => x.startsWith("workbox-precache"));
        let ready = false;
        for (const key of keys) {
          const cache = await caches.open(key);
          const files = (await cache.keys()).map((k) => new URL(k.url).pathname);
          if (
            files.includes("/index.html") &&
            files.some((k) => k.includes("/Orbit-")) &&
            files.some((k) => k.includes("/Stack-")) &&
            files.some((k) => /index-.*\.js$/.test(k)) &&
            files.some((k) => k.endsWith(".css")) &&
            files.some((k) => k.endsWith(".woff2"))
          )
            ready = true;
        }
        if (active)
          set(
            ready && navigator.serviceWorker.controller
              ? "Core data and interface ready offline"
              : "Still preparing. Stay online and reopen the app to check again.",
          );
      } catch {
        if (active) set("Could not check storage. Reopen online before relying on offline access.");
      }
    };
    check();
    navigator.serviceWorker?.addEventListener("controllerchange", check);
    return () => {
      active = false;
      navigator.serviceWorker?.removeEventListener("controllerchange", check);
    };
  }, []);
  return (
    <div className="box pad" role="status">
      {status}
      <small>
        Applies to this installation only. Your phone can reclaim storage. AI and voice files are
        optional downloads.
      </small>
    </div>
  );
}
