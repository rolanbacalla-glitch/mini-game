export interface GameMeta {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  duration: string;
  supportsTwoPlayers: boolean;
  status: "live" | "coming-soon";
  statusLabel: string;
  restorativeBenefit: string;
  accentColour: string;
}

export const GAMES: GameMeta[] = [
  {
    id: "loom-and-latch",
    slug: "/loom-and-latch",
    title: "Loom & Latch",
    subtitle: "Snap tactile geometric tiles into a calm 5×5 daily loom.",
    duration: "2–3 mins",
    supportsTwoPlayers: false,
    status: "live",
    statusLabel: "Play today's ritual",
    restorativeBenefit: "Order from chaos — spatial closure with zero verbal strain.",
    accentColour: "var(--tile-emerald-fill)",
  },
  {
    id: "connect-4",
    slug: "/connect-4",
    title: "Connect 4",
    subtitle: "Drop 3D turned ivory boxwood and espresso-ebony emblem discs to connect four in a row — built without relying on colour.",
    duration: "2–3 mins",
    supportsTwoPlayers: true,
    status: "live",
    statusLabel: "Play today's ritual",
    restorativeBenefit: "Calm tactical pattern reading through inlaid wood emblems and tactile contrast.",
    accentColour: "var(--tile-terracotta-fill)",
  },
  {
    id: "chroma-calm",
    slug: "/chroma-calm",
    title: "Chroma Calm",
    subtitle: "Rearrange scrambled colour swatches to restore a harmonious daily gradient.",
    duration: "2–3 mins",
    supportsTwoPlayers: false,
    status: "live",
    statusLabel: "Play today's ritual",
    restorativeBenefit: "Gentle left-to-right brain switch into pure visual perception.",
    accentColour: "var(--tile-lavender-fill)",
  },
  {
    id: "draughts",
    slug: "/draughts",
    title: "Draughts",
    subtitle: "Classic English Draughts on the crisp 8×8 board with 3D turned ivory boxwood and espresso-ebony discs.",
    duration: "3–5 mins",
    supportsTwoPlayers: true,
    status: "live",
    statusLabel: "Play today's ritual",
    restorativeBenefit: "Deep diagonal foresight with stacked crowned kings and multi-jump chains.",
    accentColour: "var(--tile-slate-fill)",
  },
  {
    id: "chess",
    slug: "/chess",
    title: "Chess",
    subtitle: "Classic chess on the crisp 8×8 board with 3D turned ivory boxwood and espresso-ebony Staunton pieces.",
    duration: "5–10 mins",
    supportsTwoPlayers: true,
    status: "live",
    statusLabel: "Play today's ritual",
    restorativeBenefit: "Measured positional planning with crisp monochrome piece tokens and full rules.",
    accentColour: "var(--tile-ochre-fill)",
  },
  {
    id: "cause-and-effect",
    slug: "/cause-and-effect",
    title: "Cause & Effect",
    subtitle: "Match asymmetrical Cause and Effect cards on a 4×5 grid to build cascading multiplier chains.",
    duration: "2–4 mins",
    supportsTwoPlayers: false,
    status: "live",
    statusLabel: "Play today's ritual",
    restorativeBenefit: "Associative memory with crisp cause-and-effect links and streak reveals.",
    accentColour: "var(--card-cause-border)",
  },
  {
    id: "autumn-haven",
    slug: "https://diorama.rolanbacalla.online/",
    title: "Autumn Haven",
    subtitle: "Search cosy hand-crafted dioramas for hidden autumn treasures with optional AI whispers.",
    duration: "3–5 mins",
    supportsTwoPlayers: false,
    status: "live",
    statusLabel: "Play diorama",
    restorativeBenefit: "Unwind with gentle visual discovery across warm, tactile miniature worlds.",
    accentColour: "var(--tile-terracotta-fill)",
  },
];

export function getTodayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatBritishDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatShortBritishDate(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}
