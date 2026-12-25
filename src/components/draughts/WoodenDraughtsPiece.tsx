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
}

let memorySprites: DraughtsSpriteMap | null = null;

export function WoodenDraughtsPiece({
  player,
  king,
  onDarkSquare,
  className = "w-[92%] h-[92%]",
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
      <img
        src={src}
        alt=""
        aria-hidden="true"
        draggable={false}
        referrerPolicy="no-referrer"
        className="relative z-10 w-full h-full object-contain select-none pointer-events-none"
      />
    </span>
  );
}
