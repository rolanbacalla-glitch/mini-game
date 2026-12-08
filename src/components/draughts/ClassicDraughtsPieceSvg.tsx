"use client";

import React from "react";
import type { Player } from "@/lib/draughts/engine";

const LIGHT_HEX = "#ffffff";
const DARK_HEX = "#221d04";

interface ClassicDraughtsPieceSvgProps {
  player: Player;
  king: boolean;
  /**
   * Matches the 1:1 adaptive polarity of ClassicChessPieceSvg:
   * - On dark (#221d04) squares:
   *   - White piece -> solid pure white disc with crisp dark concentric grooves (and dark crown if King)
   *   - Black piece -> deep #221d04 disc with crisp white outer outline & concentric ring (and white crown if King)
   * - On light surfaces (e.g., sidebar badge):
   *   - White piece -> white disc with crisp #221d04 outer outline & grooves
   *   - Black piece -> solid #221d04 disc with crisp white concentric ring
   */
  onDarkSquare?: boolean;
  className?: string;
}

export function ClassicDraughtsPieceSvg({
  player,
  king,
  onDarkSquare = true,
  className = "w-[80%] h-[80%]",
}: ClassicDraughtsPieceSvgProps) {
  const isWhite = player === 1;
  const fill = isWhite ? LIGHT_HEX : DARK_HEX;
  const accent = isWhite ? DARK_HEX : LIGHT_HEX;
  const isOutlined = (isWhite && !onDarkSquare) || (!isWhite && onDarkSquare);

  return (
    <svg
      viewBox="0 0 100 100"
      className={`${className} select-none pointer-events-none block`}
      aria-hidden="true"
      shapeRendering="geometricPrecision"
    >
      {/* Main Flat Geometric Checker Disc */}
      <circle
        cx="50"
        cy="50"
        r="41"
        fill={fill}
        stroke={isOutlined ? accent : "none"}
        strokeWidth={isOutlined ? 4.2 : 0}
      />

      {/* Crisp Concentric Turned Groove Ring */}
      <circle
        cx="50"
        cy="50"
        r="31"
        fill="none"
        stroke={accent}
        strokeWidth="3.2"
        strokeDasharray={!isWhite ? "6 4.5" : undefined}
        strokeLinecap="round"
      />

      {king ? (
        /* Crowned King — Matching the Chess Coronet Motif */
        <g strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M 32 61 L 27 42 L 40 49 L 50 34 L 60 49 L 73 42 L 68 61 Z"
            fill={accent}
          />
          <circle cx="26.5" cy="39" r="3" fill={accent} />
          <circle cx="50" cy="31" r="3.4" fill={accent} />
          <circle cx="73.5" cy="39" r="3" fill={accent} />
          <rect x="31" y="64" width="38" height="5" rx="1.8" fill={accent} />
        </g>
      ) : (
        /* Clean Inner Concentric Medallion for Men */
        <circle
          cx="50"
          cy="50"
          r="15"
          fill="none"
          stroke={accent}
          strokeWidth="3"
        />
      )}
    </svg>
  );
}
