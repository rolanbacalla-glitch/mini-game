"use client";

import React from "react";
import type { ChessPlayer, PieceType } from "@/lib/chess/engine";

const LIGHT_HEX = "#ffffff";
const DARK_HEX = "#221d04";

interface ClassicChessPieceSvgProps {
  type: PieceType;
  player: ChessPlayer;
  /**
   * Whether the piece currently sits on a dark (#221d04) square.
   * Mirrors the 1:1 adaptive silhouette/outline contrast style:
   * - White on light square -> crisp white fill with dark outline & dark linework
   * - White on dark square  -> solid white silhouette with dark negative-space cutouts
   * - Black on light square -> solid dark silhouette with white negative-space cutouts
   * - Black on dark square  -> deep dark fill with crisp white outline & white linework
   */
  onDarkSquare: boolean;
  className?: string;
}

export function ClassicChessPieceSvg({
  type,
  player,
  onDarkSquare,
  className = "w-[82%] h-[82%]",
}: ClassicChessPieceSvgProps) {
  const isWhite = player === 1;
  const fill = isWhite ? LIGHT_HEX : DARK_HEX;
  const accent = isWhite ? DARK_HEX : LIGHT_HEX;
  const isOutlined = (isWhite && !onDarkSquare) || (!isWhite && onDarkSquare);

  const outerStroke = isOutlined ? accent : "none";
  const sw = isOutlined ? 3.4 : 0;

  return (
    <svg
      viewBox="0 0 100 100"
      className={`${className} select-none pointer-events-none block`}
      aria-hidden="true"
      shapeRendering="geometricPrecision"
    >
      {type === "r" && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Battlement Crown (3 crisp crenellations) */}
          <path
            d="M 21 21 H 34 V 31 H 43.5 V 21 H 56.5 V 31 H 66 V 21 H 79 V 37 L 71 44 H 29 L 21 37 Z"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {/* Tower Shaft */}
          <path
            d="M 31 44 H 69 L 71 67 H 29 Z"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {/* Sloped Plinth */}
          <path
            d="M 25 67 H 75 L 79 78 H 21 Z"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {/* Flat Pedestal Base */}
          <rect
            x="17"
            y="78"
            width="66"
            height="11"
            rx="2.2"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {/* Crisp Cutout Separation Seams when Solid */}
          {!isOutlined && (
            <>
              <line x1="28" y1="44" x2="72" y2="44" stroke={accent} strokeWidth="3.2" />
              <line x1="25" y1="67" x2="75" y2="67" stroke={accent} strokeWidth="3.2" />
              <line x1="19" y1="78" x2="81" y2="78" stroke={accent} strokeWidth="3.4" />
            </>
          )}
        </g>
      )}

      {type === "n" && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Horse Head & Sweeping Curved Neck facing left (1:1 match to reference) */}
          <path
            d="M 27 72 C 27 61 36 53 44 47 C 39 47 32 49 27 49 C 22 49 19 45 20 40 C 21 35 28 29 36 24 L 44 13 C 46 11 49 12 50 16 L 51 19 C 65 20 75 31 76 47 C 77 58 74 66 73 72 Z"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {/* Stepped Collar Plinth */}
          <path
            d="M 23 72 H 77 L 80 79 H 20 Z"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {/* Flat Base */}
          <rect
            x="17"
            y="79"
            width="66"
            height="10"
            rx="2.2"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {/* Eye & Jaw/Collar Detail */}
          <circle cx="40" cy="31" r="2.6" fill={accent} />
          <path
            d="M 29 44 C 34 43 39 42 44 43"
            fill="none"
            stroke={accent}
            strokeWidth="2.4"
          />
          {!isOutlined && (
            <>
              <line x1="23" y1="72" x2="77" y2="72" stroke={accent} strokeWidth="3.2" />
              <line x1="19" y1="79" x2="81" y2="79" stroke={accent} strokeWidth="3.4" />
            </>
          )}
        </g>
      )}

      {type === "b" && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Top Finial Sphere */}
          <circle
            cx="50"
            cy="16.5"
            r="5.5"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {/* Rounded Teardrop Mitre Head */}
          <path
            d="M 50 22 C 63 26 72 38 72 51 C 72 60 66 66 61 69 H 39 C 34 66 28 60 28 51 C 28 38 37 26 50 22 Z"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {/* Waist Collar Band */}
          <rect
            x="33"
            y="69"
            width="34"
            height="8"
            rx="2.5"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {/* Twin Curved Leaf Base Feet (exact signature silhouette from reference) */}
          <path
            d="M 48 77 C 37 77 25 81 18 89 H 45 C 47 85 48.5 81 48 77 Z"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          <path
            d="M 52 77 C 63 77 75 81 82 89 H 55 C 53 85 51.5 81 52 77 Z"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {/* Bold Centered Cross inside Mitre */}
          <line x1="50" y1="36" x2="50" y2="56" stroke={accent} strokeWidth="5.2" />
          <line x1="40" y1="46" x2="60" y2="46" stroke={accent} strokeWidth="5.2" />
          {!isOutlined && (
            <>
              <line x1="33" y1="69" x2="67" y2="69" stroke={accent} strokeWidth="3.2" />
              <line x1="31" y1="77" x2="69" y2="77" stroke={accent} strokeWidth="3.2" />
            </>
          )}
        </g>
      )}

      {type === "k" && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Unified Upright Top Cross + 3-Lobed Royal Crown (single continuous outline when outlined) */}
          <path
            d="M 46.5 11 H 53.5 V 18 H 61.5 V 24.5 H 53.5 V 32 C 56 32.5 58 34.5 59.5 37 C 64 31.5 71 31 77.5 35 C 83.5 39 86 47.5 83.5 56 C 81.5 62.5 76.5 67 72 69.5 H 28 C 23.5 67 18.5 62.5 16.5 56 C 14 47.5 16.5 39 22.5 35 C 29 31 36 31.5 40.5 37 C 42 34.5 44 32.5 46.5 32 V 24.5 H 38.5 V 18 H 46.5 Z"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {/* Inner 3-lobed crown contour arcs & cross-neck detail when outlined */}
          {isOutlined && (
            <>
              <path
                d="M 40.5 37 C 42.5 46 43.5 57 43.5 69.5"
                fill="none"
                stroke={accent}
                strokeWidth="2.5"
              />
              <path
                d="M 59.5 37 C 57.5 46 56.5 57 56.5 69.5"
                fill="none"
                stroke={accent}
                strokeWidth="2.5"
              />
            </>
          )}
          {/* Royal Jewelled Waist Band (generous walls so borders stay intact at all sizes) */}
          <rect
            x="25"
            y="69.5"
            width="50"
            height="11.5"
            rx="2"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {/* Pedestal Base */}
          <rect
            x="21"
            y="81"
            width="58"
            height="8.5"
            rx="2.2"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {/* 3 Crisp Rectangular Jewel Cutouts inside Waist Band (1:1 with reference) */}
          <rect x="33.5" y="73.2" width="6.5" height="4.2" rx="1.2" fill={accent} />
          <rect x="46.75" y="73.2" width="6.5" height="4.2" rx="1.2" fill={accent} />
          <rect x="60" y="73.2" width="6.5" height="4.2" rx="1.2" fill={accent} />
          {/* Crisp Hairline Separation Seams when Solid (preserves solid band framing) */}
          {!isOutlined && (
            <>
              <line x1="28" y1="69.5" x2="72" y2="69.5" stroke={accent} strokeWidth="2.2" />
              <line x1="25" y1="81" x2="75" y2="81" stroke={accent} strokeWidth="2.2" />
            </>
          )}
        </g>
      )}

      {type === "q" && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Unified 5-Point Open Fanning Coronet */}
          <path
            d="M 26 70.5 L 16 40 L 31 53 L 34 29 L 44 50 L 50 24 L 56 50 L 66 29 L 69 53 L 84 40 L 74 70.5 Z"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {/* 5 Pearl Tips perched cleanly on the crown points */}
          <circle cx="15.5" cy="36" r="4.2" fill={fill} stroke={outerStroke} strokeWidth={sw} />
          <circle cx="33.5" cy="25.5" r="4.4" fill={fill} stroke={outerStroke} strokeWidth={sw} />
          <circle cx="50" cy="20.5" r="4.7" fill={fill} stroke={outerStroke} strokeWidth={sw} />
          <circle cx="66.5" cy="25.5" r="4.4" fill={fill} stroke={outerStroke} strokeWidth={sw} />
          <circle cx="84.5" cy="36" r="4.2" fill={fill} stroke={outerStroke} strokeWidth={sw} />
          {/* Jewelled Waist Band */}
          <rect
            x="25"
            y="70.5"
            width="50"
            height="10.5"
            rx="2"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {/* Flat Pedestal Base */}
          <rect
            x="21"
            y="81"
            width="58"
            height="8.5"
            rx="2.2"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {/* Decorative Jewels inside Waist Band */}
          <rect x="33.5" y="73.8" width="6.2" height="3.9" rx="1.2" fill={accent} />
          <rect x="46.9" y="73.8" width="6.2" height="3.9" rx="1.2" fill={accent} />
          <rect x="60.3" y="73.8" width="6.2" height="3.9" rx="1.2" fill={accent} />
          {!isOutlined && (
            <>
              <line x1="26" y1="70.5" x2="74" y2="70.5" stroke={accent} strokeWidth="2.2" />
              <line x1="25" y1="81" x2="75" y2="81" stroke={accent} strokeWidth="2.2" />
            </>
          )}
        </g>
      )}

      {type === "p" && (
        <g strokeLinejoin="round" strokeLinecap="round">
          {/* Concave Flared Body */}
          <path
            d="M 40 46 H 60 C 60 58 67 69 77 78 H 23 C 33 69 40 58 40 46 Z"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {/* Neck Collar Ring */}
          <rect
            x="35"
            y="41.5"
            width="30"
            height="6.5"
            rx="3.2"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {/* Spherical Head */}
          <circle
            cx="50"
            cy="28"
            r="14.5"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {/* Wide Flat Pedestal Base */}
          <rect
            x="17"
            y="78"
            width="66"
            height="11"
            rx="2.4"
            fill={fill}
            stroke={outerStroke}
            strokeWidth={sw}
          />
          {!isOutlined && (
            <>
              <line x1="36" y1="45" x2="64" y2="45" stroke={accent} strokeWidth="3" />
              <line x1="19" y1="78" x2="81" y2="78" stroke={accent} strokeWidth="3.4" />
            </>
          )}
        </g>
      )}
    </svg>
  );
}
