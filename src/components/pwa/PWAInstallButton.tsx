"use client";

import React, { useState } from "react";
import { Download, PlusSquare, Share } from "lucide-react";
import { usePWAInstall } from "@/lib/pwa/usePWAInstall";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui";

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="primary"
            size="sm"
            onClick={install}
            aria-label="Install Coffee Break app"
            className="gap-1.5"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Install</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>Install Coffee Break app</TooltipContent>
      </Tooltip>
    );
  }

  if (isIOS) {
    return (
      <>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setShowIOSGuide(true)}
              aria-label="Install Coffee Break on iPhone or iPad"
              className="gap-1.5"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Install</span>
            </Button>
          </TooltipTrigger>
          <TooltipContent>Add Coffee Break to Home Screen</TooltipContent>
        </Tooltip>

        <Dialog open={showIOSGuide} onOpenChange={setShowIOSGuide}>
          <DialogContent>
            <DialogTitle>Install Coffee Break</DialogTitle>
            <DialogDescription>
              Add Coffee Break to your iPhone or iPad Home Screen for full-screen
              offline play.
            </DialogDescription>

            <ol className="mt-4 space-y-3 text-sm text-[var(--sys-color-text-secondary)]">
              <li className="flex items-start gap-3 rounded-xl border border-[var(--sys-color-border-subtle)] bg-[var(--sys-color-surface-low)] p-3">
                <span className="w-7 h-7 rounded-lg bg-[var(--sys-color-bg-action-primary-subtle)] text-[var(--sys-color-action-primary)] flex items-center justify-center shrink-0">
                  <Share className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-medium text-[var(--sys-color-text-primary)]">
                    1. Tap Share in Safari
                  </p>
                  <p className="text-xs mt-0.5">
                    Look for the Share icon in Safari&apos;s toolbar.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3 rounded-xl border border-[var(--sys-color-border-subtle)] bg-[var(--sys-color-surface-low)] p-3">
                <span className="w-7 h-7 rounded-lg bg-[var(--sys-color-bg-action-primary-subtle)] text-[var(--sys-color-action-primary)] flex items-center justify-center shrink-0">
                  <PlusSquare className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-medium text-[var(--sys-color-text-primary)]">
                    2. Tap Add to Home Screen
                  </p>
                  <p className="text-xs mt-0.5">
                    Scroll down the share sheet and confirm &ldquo;Add&rdquo;.
                  </p>
                </div>
              </li>
            </ol>

            <div className="mt-5 flex justify-end">
              <DialogClose asChild>
                <Button variant="primary" size="sm">
                  Got it
                </Button>
              </DialogClose>
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return null;
}
