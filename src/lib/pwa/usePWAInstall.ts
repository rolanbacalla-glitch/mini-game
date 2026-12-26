"use client";

import { useCallback, useEffect, useState } from "react";

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

let cachedPromptEvent: BeforeInstallPromptEvent | null = null;
const promptListeners = new Set<(event: BeforeInstallPromptEvent | null) => void>();

function setCachedPromptEvent(event: BeforeInstallPromptEvent | null) {
  cachedPromptEvent = event;
  promptListeners.forEach((listener) => listener(event));
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    setCachedPromptEvent(event as BeforeInstallPromptEvent);
  });

  window.addEventListener("appinstalled", () => {
    setCachedPromptEvent(null);
  });
}

function checkIsStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function checkIsIOS(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent.toLowerCase();
  const isAppleTouchDevice =
    /iphone|ipad|ipod/.test(ua) ||
    (window.navigator.platform === "MacIntel" &&
      window.navigator.maxTouchPoints > 1);
  // Exclude Chrome/Edge/Firefox on desktop; keep iOS/iPadOS browsers
  return isAppleTouchDevice;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(() => cachedPromptEvent);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    setIsInstalled(checkIsStandalone());
    setIsIOS(checkIsIOS());
    setDeferredPrompt(cachedPromptEvent);

    const listener = (event: BeforeInstallPromptEvent | null) => {
      setDeferredPrompt(event);
    };
    promptListeners.add(listener);

    const standaloneQuery = window.matchMedia("(display-mode: standalone)");
    const handleDisplayChange = () => {
      setIsInstalled(checkIsStandalone());
    };
    const handleInstalled = () => {
      setIsInstalled(true);
      setCachedPromptEvent(null);
    };

    standaloneQuery.addEventListener("change", handleDisplayChange);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      promptListeners.delete(listener);
      standaloneQuery.removeEventListener("change", handleDisplayChange);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) return false;
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setIsInstalled(true);
        setCachedPromptEvent(null);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, [deferredPrompt]);

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}
