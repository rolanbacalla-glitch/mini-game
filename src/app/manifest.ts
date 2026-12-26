import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Coffee Break — Restorative Mini-Games",
    short_name: "Coffee Break",
    description:
      "Simple, calming 3-minute games to clear your head between tasks — Chess, Draughts, Connect 4, Loom & Latch, Chroma Calm, and Cause & Effect.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#f9fafd",
    theme_color: "#f9fafd",
    categories: ["games", "puzzle", "entertainment"],
    icons: [
      {
        src: "/pwa-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/pwa-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "Chess",
        short_name: "Chess",
        description: "Play classic 8x8 chess with 3D Staunton pieces",
        url: "/chess",
        icons: [{ src: "/pwa-192x192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Draughts",
        short_name: "Draughts",
        description: "Play English Draughts with crowned 3D wood discs",
        url: "/draughts",
        icons: [{ src: "/pwa-192x192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Connect 4",
        short_name: "Connect 4",
        description: "Play carved wood emblem Connect 4",
        url: "/connect-4",
        icons: [{ src: "/pwa-192x192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Loom & Latch",
        short_name: "Loom & Latch",
        description: "Play today's 5x5 spatial tile puzzle",
        url: "/loom-and-latch",
        icons: [{ src: "/pwa-192x192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
  };
}
