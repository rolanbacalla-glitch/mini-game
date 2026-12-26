import React from "react";
import Link from "next/link";
import { Coffee, WifiOff } from "lucide-react";
import { TopBar } from "@/components/TopBar";

const OFFLINE_GAMES = [
  { href: "/", label: "Coffee Break Hub" },
  { href: "/chess", label: "Chess" },
  { href: "/draughts", label: "Draughts" },
  { href: "/connect-4", label: "Connect 4" },
  { href: "/loom-and-latch", label: "Loom & Latch" },
  { href: "/chroma-calm", label: "Chroma Calm" },
  { href: "/cause-and-effect", label: "Cause & Effect" },
];

export default function OfflineFallbackPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <TopBar backHref="/" title="Offline" />

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-12 flex items-center justify-center">
        <div className="w-full tonal-card p-6 sm:p-8 text-center">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-[var(--sys-color-bg-action-primary-subtle)] text-[var(--sys-color-action-primary)] flex items-center justify-center mb-4">
            <WifiOff className="w-6 h-6" aria-hidden="true" />
          </div>

          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--sys-color-text-primary)]">
            You&apos;re currently offline
          </h1>
          <p className="mt-2 text-sm text-[var(--sys-color-text-secondary)] leading-relaxed">
            This page hasn&apos;t been cached on your device yet, but all six local
            Coffee Break games work without an internet connection once loaded.
          </p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
            {OFFLINE_GAMES.map((game) => (
              <Link
                key={game.href}
                href={game.href}
                className="flex items-center gap-2.5 rounded-xl border border-[var(--sys-color-border-subtle)] bg-[var(--sys-color-surface-low)] px-3.5 py-2.5 text-sm font-medium text-[var(--sys-color-text-primary)] hover:bg-[var(--sys-color-surface-high)] transition-colors"
              >
                <Coffee
                  className="w-4 h-4 text-[var(--sys-color-action-primary)] shrink-0"
                  aria-hidden="true"
                />
                <span>{game.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
