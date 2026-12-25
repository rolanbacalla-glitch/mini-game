"use client";

import React, { useEffect, useState } from "react";
import {
  Anchor,
  Cat,
  Coffee,
  Croissant,
  Fish,
  Moon,
  Star,
  Sun,
} from "lucide-react";
import type { EmblemSpec, Player } from "@/lib/connect-4/engine";
import {
  getConnect4Sprites,
  type Connect4SpriteMap,
} from "@/lib/connect-4/connect43d";

interface WoodenConnect4TokenProps {
  player: Player;
  iconKey: EmblemSpec["iconKey"];
  className?: string;
  showContactShadow?: boolean;
}

let memorySprites: Connect4SpriteMap | null = null;

function FallbackEmblem({
  iconKey,
  className,
}: {
  iconKey: EmblemSpec["iconKey"];
  className?: string;
}) {
  switch (iconKey) {
    case "coffee":
      return <Coffee className={className} strokeWidth={2.3} aria-hidden="true" />;
    case "croissant":
      return <Croissant className={className} strokeWidth={2.3} aria-hidden="true" />;
    case "cat":
      return <Cat className={className} strokeWidth={2.3} aria-hidden="true" />;
    case "fish":
      return <Fish className={className} strokeWidth={2.3} aria-hidden="true" />;
    case "sun":
      return <Sun className={className} strokeWidth={2.3} aria-hidden="true" />;
    case "moon":
      return <Moon className={className} strokeWidth={2.3} aria-hidden="true" />;
    case "star":
      return <Star className={className} strokeWidth={2.3} aria-hidden="true" />;
    case "anchor":
      return <Anchor className={className} strokeWidth={2.3} aria-hidden="true" />;
  }
}

export function WoodenConnect4Token({
  player,
  iconKey,
  className = "w-full h-full",
  showContactShadow = false,
}: WoodenConnect4TokenProps) {
  const [sprites, setSprites] = useState<Connect4SpriteMap | null>(
    () => memorySprites
  );

  useEffect(() => {
    if (memorySprites) {
      if (!sprites) setSprites(memorySprites);
      return;
    }
    let mounted = true;
    getConnect4Sprites().then((baked) => {
      if (baked) {
        memorySprites = baked;
      }
      if (mounted && baked) {
        setSprites(baked);
      }
    });
    return () => {
      mounted = false;
    };
  }, [sprites]);

  const src = sprites ? sprites[`${player}-${iconKey}`] : null;

  if (!src) {
    const isP1 = player === 1;
    return (
      <span
        className={`relative rounded-full inline-flex items-center justify-center select-none pointer-events-none ${className} ${
          isP1
            ? "bg-[var(--sys-color-surface-lowest)] text-[var(--sys-color-text-primary)] border-2 border-[var(--sys-color-text-primary)]"
            : "bg-[var(--sys-color-text-primary)] text-[var(--sys-color-surface-lowest)] border-2 border-[var(--sys-color-text-primary)]"
        }`}
      >
        <FallbackEmblem iconKey={iconKey} className="w-[54%] h-[54%]" />
      </span>
    );
  }

  return (
    <span
      className={`relative inline-flex items-center justify-center select-none pointer-events-none ${className}`}
    >
      {showContactShadow && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[8%] translate-y-[4%] rounded-full bg-black/28 blur-[2px]"
        />
      )}
      <img
        src={src}
        alt=""
        aria-hidden="true"
        draggable={false}
        referrerPolicy="no-referrer"
        className={`relative z-10 w-full h-full object-contain select-none pointer-events-none ${
          player === 1
            ? "drop-shadow-[0_0_1.2px_rgba(36,24,12,0.82)] drop-shadow-[0_2px_3px_rgba(24,16,8,0.4)]"
            : "drop-shadow-[0_0_1px_rgba(242,226,192,0.42)] drop-shadow-[0_2px_3.5px_rgba(0,0,0,0.55)]"
        }`}
      />
    </span>
  );
}
