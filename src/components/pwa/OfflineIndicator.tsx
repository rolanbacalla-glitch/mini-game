"use client";

import React, { useEffect, useState } from "react";
import { WifiOff, X } from "lucide-react";
import { useOnlineStatus } from "@/lib/pwa/useOnlineStatus";

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (isOnline) {
      setDismissed(false);
    }
  }, [isOnline]);

  if (isOnline || dismissed) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-[var(--sys-z-toast,500)] pb-[env(safe-area-inset-bottom)] flex items-center gap-2 rounded-xl border border-[var(--sys-color-border-subtle)] bg-[var(--sys-color-feedback-warning-bg)] text-[var(--sys-color-feedback-warning)] px-3 py-2 text-xs font-medium shadow-md"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Offline — Playing with cached games</span>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss offline notice"
        className="ml-1 rounded-md p-0.5 hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
      >
        <X className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
