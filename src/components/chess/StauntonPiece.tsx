"use client";

import React, { useEffect, useState } from "react";
import type { ChessPlayer, PieceType } from "@/lib/chess/engine";
import { ClassicChessPieceSvg } from "@/components/chess/ClassicChessPieceSvg";
import {
  getStauntonSprites,
  type StauntonSpriteMap,
} from "@/lib/chess/staunton3d";

interface StauntonPieceProps {
  type: PieceType;
  player: ChessPlayer;
  onDarkSquare: boolean;
  className?: string;
  showContactShadow?: boolean;
}

let memorySprites: StauntonSpriteMap | null = null;

export function StauntonPiece({
  type,
  player,
  onDarkSquare,
  className = "w-[96%] h-[96%]",
  showContactShadow = false,
}: StauntonPieceProps) {
  const [sprites, setSprites] = useState<StauntonSpriteMap | null>(
    () => memorySprites
  );

  useEffect(() => {
    if (memorySprites) {
      if (!sprites) setSprites(memorySprites);
      return;
    }
    let mounted = true;
    getStauntonSprites().then((baked) => {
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

  const src = sprites ? sprites[`${player}-${type}`] : null;

  if (!src) {
    return (
      <ClassicChessPieceSvg
        type={type}
        player={player}
        onDarkSquare={onDarkSquare}
        className={className}
      />
    );
  }

  return (
    <span className={`relative inline-flex items-end justify-center select-none pointer-events-none ${className}`}>
      {showContactShadow && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-[5%] left-1/2 -translate-x-1/2 w-[60%] h-[14%] rounded-full blur-[2px] ${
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
              ? "drop-shadow-[0_1px_1.2px_rgba(24,15,8,0.7)] drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)]"
              : "drop-shadow-[0_0_1.3px_rgba(38,25,12,0.92)] drop-shadow-[0_2px_3px_rgba(38,25,12,0.45)]"
            : onDarkSquare
              ? "drop-shadow-[0_0_1px_rgba(242,226,192,0.52)] drop-shadow-[0_2px_3.5px_rgba(0,0,0,0.62)]"
              : "drop-shadow-[0_1px_1.5px_rgba(38,25,12,0.55)] drop-shadow-[0_2px_3px_rgba(38,25,12,0.34)]"
        }`}
      />
    </span>
  );
}
