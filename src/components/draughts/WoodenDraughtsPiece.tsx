"use client";

import React, { useEffect, useState } from "react";
import type { Player } from "@/lib/draughts/engine";
import { ClassicDraughtsPieceSvg } from "@/components/draughts/ClassicDraughtsPieceSvg";
import {
  getDraughtsSprites,
  type DraughtsSpriteMap,
} from "@/lib/draughts/draughts3d";

interface WoodenDraughtsPieceProps {
  player: Player;
  king: boolean;
  onDarkSquare: boolean;
  className?: string;
  showContactShadow?: boolean;
}

let memorySprites: DraughtsSpriteMap | null = null;

export function WoodenDraughtsPiece({
  player,
  king,
  onDarkSquare,
  className = "w-[92%] h-[92%]",
  showContactShadow = false,
}: WoodenDraughtsPieceProps) {
  const [sprites, setSprites] = useState<DraughtsSpriteMap | null>(
    () => memorySprites
  );

  useEffect(() => {
    if (memorySprites) {
      if (!sprites) setSprites(memorySprites);
      return;
    }
    let mounted = true;
    getDraughtsSprites().then((baked) => {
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

  const src = sprites ? sprites[`${player}-${king ? "king" : "man"}`] : null;

  if (!src) {
    return (
      <ClassicDraughtsPieceSvg
        player={player}
        king={king}
        onDarkSquare={onDarkSquare}
        className={className}
      />
    );
  }

  return (
    <span
      className={`relative inline-flex items-center justify-center select-none pointer-events-none ${className}`}
    >
      {showContactShadow && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-[12%] left-1/2 -translate-x-1/2 w-[76%] h-[22%] rounded-full blur-[2px] ${
            onDarkSquare ? "bg-black/55" : "bg-[#2b1d10]/45"
          }`}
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
            ? onDarkSquare
              ? "drop-shadow-[0_1px_1.2px_rgba(24,15,8,0.68)] drop-shadow-[0_2.5px_3.5px_rgba(0,0,0,0.48)]"
              : "drop-shadow-[0_0_1.3px_rgba(38,25,12,0.9)] drop-shadow-[0_2px_3px_rgba(38,25,12,0.42)]"
            : onDarkSquare
              ? "drop-shadow-[0_0_1px_rgba(242,226,192,0.55)] drop-shadow-[0_2px_3.5px_rgba(0,0,0,0.6)]"
              : "drop-shadow-[0_1px_1.5px_rgba(38,25,12,0.52)] drop-shadow-[0_2px_3px_rgba(38,25,12,0.34)]"
        }`}
      />
    </span>
  );
}
