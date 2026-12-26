"use client";

import { useEffect } from "react";

export function PWARegistrar() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    let isMounted = true;

    const registerWorker = async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });

        if (isMounted) {
          registration.update().catch(() => {});
        }
      } catch {
        // Ignore service worker registration errors in restricted contexts
      }
    };

    if (document.readyState === "complete") {
      registerWorker();
    } else {
      window.addEventListener("load", registerWorker, { once: true });
    }

    return () => {
      isMounted = false;
      window.removeEventListener("load", registerWorker);
    };
  }, []);

  return null;
}
