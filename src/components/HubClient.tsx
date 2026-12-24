"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Coffee,
  Croissant,
  Flame,
  Link2,
  Lock,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { TopBar } from "@/components/TopBar";
import { ClassicChessPieceSvg } from "@/components/chess/ClassicChessPieceSvg";
import { ClassicDraughtsPieceSvg } from "@/components/draughts/ClassicDraughtsPieceSvg";
import {
  Accordion,
  Alert,
  Badge,
  Button,
  ProgressBar,
} from "@/components/ui";
import {
  formatBritishDate,
  GAMES,
  getTodayKey,
  type GameMeta,
} from "@/lib/games";
import {
  formatDuration,
  loadCauseEffectStats,
  loadChessStats,
  loadChromaStats,
  loadDailyFourStats,
  loadDraughtsStats,
  loadLoomStats,
  type CauseEffectStats,
  type ChessStats,
  type ChromaStats,
  type DailyFourStats,
  type DraughtsStats,
  type LoomStats,
} from "@/lib/storage";

function LoomPreviewGraphic() {
  const tokens = [
    "var(--tile-emerald-fill)",
    "var(--tile-emerald-fill)",
    "var(--tile-lavender-fill)",
    "var(--tile-lavender-fill)",
    "var(--tile-lavender-fill)",
    "var(--tile-emerald-fill)",
    "var(--tile-ochre-fill)",
    "var(--tile-ochre-fill)",
    "var(--tile-lavender-fill)",
    "var(--tile-terracotta-fill)",
    "var(--tile-emerald-fill)",
    "var(--tile-ochre-fill)",
    "var(--tile-slate-fill)",
    "var(--tile-terracotta-fill)",
    "var(--tile-terracotta-fill)",
    "var(--tile-slate-fill)",
    "var(--tile-ochre-fill)",
    "var(--tile-slate-fill)",
    "var(--tile-slate-fill)",
    "var(--tile-terracotta-fill)",
    "var(--tile-slate-fill)",
    "var(--tile-rose-fill)",
    "var(--tile-rose-fill)",
    "var(--tile-rose-fill)",
    "var(--tile-rose-fill)",
  ];

  return (
    <div className="w-full h-36 rounded-xl bg-[var(--sys-color-surface-low)] border border-[var(--sys-color-border-subtle)] p-3 flex items-center justify-center">
      <div className="grid grid-cols-5 gap-1 w-28 h-28">
        {tokens.map((colour, idx) => {
          const isPeg = idx === 1 || idx === 12 || idx === 23;
          return (
            <div
              key={idx}
              style={{ backgroundColor: colour }}
              className="rounded-[4px] relative flex items-center justify-center"
            >
              {isPeg && (
                <span className="w-2 h-2 rounded-full bg-[var(--sys-color-surface-lowest)] ring-1 ring-[var(--sys-color-border-default)]" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Connect4PreviewGraphic() {
  // 5x4 miniature monochrome symbol Connect 4 grid (1 = smooth ivory Coffee, 2 = grooved charcoal Croissant)
  const cells: Array<0 | 1 | 2> = [
    0, 0, 0, 1, 0,
    0, 0, 1, 2, 0,
    0, 1, 2, 1, 0,
    1, 2, 2, 1, 2,
  ];

  return (
    <div className="w-full h-36 rounded-xl bg-[var(--sys-color-surface-low)] border border-[var(--sys-color-border-subtle)] p-3 flex items-center justify-center">
      <div className="rounded-xl bg-[var(--sys-color-surface-container)] border border-[var(--sys-color-border-subtle)] p-2 grid grid-cols-5 gap-1.5">
        {cells.map((v, idx) => (
          <div
            key={idx}
            className="w-5 h-5 rounded-full bg-[var(--sys-color-surface-canvas)] flex items-center justify-center"
          >
            {v === 1 && (
              <span className="w-4.5 h-4.5 rounded-full bg-[var(--sys-color-surface-lowest)] border border-[var(--sys-color-text-primary)] text-[var(--sys-color-text-primary)] flex items-center justify-center">
                <Coffee className="w-2.5 h-2.5" strokeWidth={2.3} aria-hidden="true" />
              </span>
            )}
            {v === 2 && (
              <span className="w-4.5 h-4.5 rounded-full bg-[var(--sys-color-text-primary)] text-[var(--sys-color-surface-lowest)] flex items-center justify-center">
                <Croissant className="w-2.5 h-2.5" strokeWidth={2.3} aria-hidden="true" />
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ChromaCalmPreviewGraphic() {
  const swatches = [
    "var(--tile-emerald-fill)",
    "var(--tile-teal-fill)",
    "var(--tile-slate-fill)",
    "var(--tile-lavender-fill)",
    "var(--tile-rose-fill)",
    "var(--tile-ochre-fill)",
    "var(--tile-terracotta-fill)",
    "var(--tile-rose-fill)",
    "var(--tile-lavender-fill)",
    "var(--tile-slate-fill)",
  ];

  return (
    <div className="w-full h-36 rounded-xl bg-[var(--sys-color-surface-low)] border border-[var(--sys-color-border-subtle)] p-4 flex items-center justify-center opacity-80">
      <div className="grid grid-cols-5 gap-1.5 w-full max-w-[164px]">
        {swatches.map((bg, i) => (
          <div
            key={i}
            style={{ backgroundColor: bg }}
            className="h-9 rounded-lg"
          />
        ))}
      </div>
    </div>
  );
}

function DraughtsPreviewGraphic() {
  // 4x4 miniature high-contrast #FFFFFF / #221D04 board matching live Draughts 1:1
  const layout: Array<0 | 1 | 2 | 3> = [
    0, 2, 0, 2,
    0, 0, 2, 0,
    0, 3, 0, 0,
    1, 0, 1, 0,
  ];

  return (
    <div className="w-full h-36 rounded-xl bg-[var(--sys-color-surface-low)] border border-[var(--sys-color-border-subtle)] p-3 flex items-center justify-center">
      <div className="grid grid-cols-4 grid-rows-4 w-28 h-28 rounded-md overflow-hidden border-2 border-[var(--board-frame-border)]">
        {layout.map((piece, idx) => {
          const r = Math.floor(idx / 4);
          const c = idx % 4;
          const darkSq = (r + c) % 2 === 1;
          return (
            <div
              key={idx}
              className={`flex items-center justify-center ${
                darkSq
                  ? "bg-[var(--board-square-dark)]"
                  : "bg-[var(--board-square-light)]"
              }`}
            >
              {(piece === 1 || piece === 3) && (
                <ClassicDraughtsPieceSvg
                  player={1}
                  king={piece === 3}
                  onDarkSquare={darkSq}
                  className="w-[82%] h-[82%]"
                />
              )}
              {piece === 2 && (
                <ClassicDraughtsPieceSvg
                  player={2}
                  king={false}
                  onDarkSquare={darkSq}
                  className="w-[82%] h-[82%]"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ChessPreviewGraphic() {
  // 4x4 miniature high-contrast #FFFFFF / #221D04 board with 1:1 adaptive silhouette/outline vector pieces
  const layout: Array<{ player: 1 | 2; type: "r" | "n" | "b" | "q" | "k" | "p" } | null> = [
    { player: 2, type: "r" }, { player: 2, type: "n" }, { player: 2, type: "b" }, { player: 2, type: "k" },
    { player: 2, type: "p" }, { player: 2, type: "p" }, { player: 2, type: "p" }, { player: 2, type: "p" },
    { player: 1, type: "p" }, { player: 1, type: "p" }, { player: 1, type: "p" }, { player: 1, type: "p" },
    { player: 1, type: "r" }, { player: 1, type: "n" }, { player: 1, type: "b" }, { player: 1, type: "q" },
  ];

  return (
    <div className="w-full h-36 rounded-xl bg-[var(--sys-color-surface-low)] border border-[var(--sys-color-border-subtle)] p-3 flex items-center justify-center">
      <div className="grid grid-cols-4 grid-rows-4 w-28 h-28 rounded-md overflow-hidden border-2 border-[var(--board-frame-border)]">
        {layout.map((piece, idx) => {
          const r = Math.floor(idx / 4);
          const c = idx % 4;
          const darkSq = (r + c) % 2 === 1;
          return (
            <div
              key={idx}
              className={`flex items-center justify-center ${
                darkSq
                  ? "bg-[var(--board-square-dark)]"
                  : "bg-[var(--board-square-light)]"
              }`}
            >
              {piece && (
                <ClassicChessPieceSvg
                  type={piece.type}
                  player={piece.player}
                  onDarkSquare={darkSq}
                  className="w-[84%] h-[84%]"
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CauseEffectPreviewGraphic() {
  return (
    <div className="w-full h-36 rounded-xl bg-[var(--sys-color-surface-low)] border border-[var(--sys-color-border-subtle)] p-3 flex items-center justify-center">
      <div className="flex items-center gap-2">
        {/* Miniature Warm Amber Cause Card */}
        <div
          className="w-20 h-24 rounded-lg border-2 p-2 flex flex-col justify-between"
          style={{
            backgroundColor: "var(--card-cause-bg)",
            borderColor: "var(--card-cause-border)",
          }}
        >
          <span
            className="inline-flex items-center gap-0.5 font-mono text-[8px] font-semibold uppercase tracking-wider"
            style={{ color: "var(--card-cause-accent)" }}
          >
            <Zap className="w-2.5 h-2.5" aria-hidden="true" />
            <span>CAUSE</span>
          </span>
          <span className="text-[10px] font-medium leading-tight text-[var(--sys-color-text-primary)]">
            White light hits prism
          </span>
          <span
            className="inline-flex items-center gap-0.5 font-mono text-[8px] font-semibold uppercase"
            style={{ color: "var(--card-cause-accent)" }}
          >
            <Lock className="w-2 h-2" aria-hidden="true" />
            <span>2x</span>
          </span>
        </div>

        {/* Link Connector */}
        <div className="flex flex-col items-center gap-1 text-[var(--sys-color-text-muted)]">
          <Link2 className="w-4 h-4" aria-hidden="true" />
          <span className="font-mono text-[9px] font-semibold">→</span>
        </div>

        {/* Miniature Cool Teal Effect Card */}
        <div
          className="w-20 h-24 rounded-lg border-2 p-2 flex flex-col justify-between"
          style={{
            backgroundColor: "var(--card-effect-bg)",
            borderColor: "var(--card-effect-border)",
          }}
        >
          <span
            className="inline-flex items-center gap-0.5 font-mono text-[8px] font-semibold uppercase tracking-wider"
            style={{ color: "var(--card-effect-accent)" }}
          >
            <Sparkles className="w-2.5 h-2.5" aria-hidden="true" />
            <span>EFFECT</span>
          </span>
          <span className="text-[10px] font-medium leading-tight text-[var(--sys-color-text-primary)]">
            Rainbow spectrum
          </span>
          <span
            className="inline-flex items-center gap-0.5 font-mono text-[8px] font-semibold uppercase"
            style={{ color: "var(--card-effect-accent)" }}
          >
            <Lock className="w-2 h-2" aria-hidden="true" />
            <span>LOCK</span>
          </span>
        </div>
      </div>
    </div>
  );
}

function AutumnHavenPreviewGraphic() {
  return (
    <div
      className="relative flex items-center justify-center w-full h-36 rounded-xl overflow-hidden"
      style={{
        background: "linear-gradient(135deg, rgba(217, 107, 39, 0.14), rgba(232, 168, 56, 0.14))",
        border: "1px solid var(--border-subtle)",
      }}
      aria-hidden="true"
    >
      <div className="flex items-center gap-3">
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm"
          style={{
            background: "var(--tile-terracotta-fill)",
            border: "1.5px solid var(--tile-terracotta-border)",
            color: "#FDF6EC",
          }}
        >
          <span className="text-xl" role="img" aria-label="Autumn leaf">🍂</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="w-20 h-2.5 rounded-full bg-[var(--tile-terracotta-border)]/30" />
          <div className="w-14 h-2.5 rounded-full bg-[var(--tile-terracotta-border)]/20" />
        </div>
      </div>
    </div>
  );
}

function GamePreview({ id }: { id: string }) {
  if (id === "loom-and-latch") return <LoomPreviewGraphic />;
  if (id === "connect-4") return <Connect4PreviewGraphic />;
  if (id === "draughts") return <DraughtsPreviewGraphic />;
  if (id === "chess") return <ChessPreviewGraphic />;
  if (id === "cause-and-effect") return <CauseEffectPreviewGraphic />;
  if (id === "autumn-haven") return <AutumnHavenPreviewGraphic />;
  return <ChromaCalmPreviewGraphic />;
}

export function HubClient() {
  const [todayLabel, setTodayLabel] = useState<string>("");
  const [todayKey, setTodayKey] = useState<string>("");
  const [loomStats, setLoomStats] = useState<LoomStats | null>(null);
  const [fourStats, setFourStats] = useState<DailyFourStats | null>(null);
  const [chromaStats, setChromaStats] = useState<ChromaStats | null>(null);
  const [draughtsStats, setDraughtsStats] = useState<DraughtsStats | null>(null);
  const [chessStats, setChessStats] = useState<ChessStats | null>(null);
  const [causeEffectStats, setCauseEffectStats] =
    useState<CauseEffectStats | null>(null);

  useEffect(() => {
    const now = new Date();
    setTodayLabel(formatBritishDate(now));
    setTodayKey(getTodayKey(now));
    setLoomStats(loadLoomStats());
    setFourStats(loadDailyFourStats());
    setChromaStats(loadChromaStats());
    setDraughtsStats(loadDraughtsStats());
    setChessStats(loadChessStats());
    setCauseEffectStats(loadCauseEffectStats());
  }, []);

  const todayLoom = todayKey && loomStats ? loomStats.history[todayKey] : undefined;
  const todayFour = todayKey && fourStats ? fourStats.history[todayKey] : undefined;
  const todayChroma =
    todayKey && chromaStats ? chromaStats.history[todayKey] : undefined;
  const todayDraughts =
    todayKey && draughtsStats ? draughtsStats.history[todayKey] : undefined;
  const todayChess =
    todayKey && chessStats ? chessStats.history[todayKey] : undefined;
  const todayCauseEffect =
    todayKey && causeEffectStats
      ? causeEffectStats.history[todayKey]
      : undefined;
  const liveGamesCount = GAMES.filter(
    (g) => g.status === "live" && !g.slug.startsWith("http")
  ).length;
  const completedTodayCount =
    (todayLoom ? 1 : 0) +
    (todayFour ? 1 : 0) +
    (todayChroma ? 1 : 0) +
    (todayDraughts ? 1 : 0) +
    (todayChess ? 1 : 0) +
    (todayCauseEffect ? 1 : 0);
  const topStreak = Math.max(
    loomStats?.currentStreak ?? 0,
    fourStats?.currentStreak ?? 0,
    chromaStats?.currentStreak ?? 0,
    draughtsStats?.currentStreak ?? 0,
    chessStats?.currentStreak ?? 0,
    causeEffectStats?.currentStreak ?? 0
  );
  const totalDaily =
    (loomStats?.totalDailySolved ?? 0) +
    (fourStats?.totalDailySolved ?? 0) +
    (chromaStats?.totalDailySolved ?? 0) +
    (draughtsStats?.totalDailySolved ?? 0) +
    (chessStats?.totalDailySolved ?? 0) +
    (causeEffectStats?.totalDailySolved ?? 0);
  const totalZen =
    (loomStats?.totalZenSolved ?? 0) +
    (fourStats?.totalZenPlayed ?? 0) +
    (chromaStats?.totalZenSolved ?? 0) +
    (draughtsStats?.totalZenPlayed ?? 0) +
    (chessStats?.totalZenPlayed ?? 0) +
    (causeEffectStats?.totalZenPlayed ?? 0);

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-16">
        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="mb-10"
        >
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <Badge tone="neutral">
              <Clock className="w-3.5 h-3.5 text-[var(--sys-color-action-primary)]" />
              <span>{todayLabel || "Today's Ritual"}</span>
            </Badge>

            {topStreak > 0 && (
              <Badge tone="success">
                <Flame className="w-3.5 h-3.5" />
                <span className="font-mono tabular-nums">
                  {topStreak}-day streak
                </span>
              </Badge>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--sys-color-text-primary)] max-w-2xl leading-tight">
            Step away for three restorative minutes.
          </h1>
          <p className="mt-3 text-base sm:text-lg text-[var(--sys-color-text-secondary)] max-w-2xl leading-relaxed">
            Simple, calming games to clear your head between tasks — no sign-ups,
            no stressful timers, and an easy place to stop.
          </p>

          <div className="mt-6 max-w-md">
            <ProgressBar
              value={completedTodayCount}
              max={liveGamesCount}
              label={
                completedTodayCount >= liveGamesCount
                  ? "All daily rituals complete"
                  : `Today's daily rituals (${completedTodayCount} of ${liveGamesCount})`
              }
            />
          </div>
        </motion.section>

        {/* Game Shelf — Solid 5-Step Tonal Cards */}
        <section aria-label="Available coffee-break games">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {GAMES.map((game: GameMeta, index: number) => {
              const isLive = game.status === "live";
              const isExternal = game.slug.startsWith("http");
              const solvedBadgeText =
                game.id === "loom-and-latch" && todayLoom
                  ? formatDuration(todayLoom.elapsedSeconds)
                  : game.id === "connect-4" && todayFour
                    ? `${todayFour.moves} moves`
                    : game.id === "chroma-calm" && todayChroma
                      ? `${todayChroma.swaps} swaps`
                      : game.id === "draughts" && todayDraughts
                        ? `${todayDraughts.turns} turns`
                        : game.id === "chess" && todayChess
                          ? `${todayChess.moves} moves`
                          : game.id === "cause-and-effect" && todayCauseEffect
                            ? `${todayCauseEffect.score.toLocaleString()} pts`
                            : null;
              const isSolvedToday = Boolean(solvedBadgeText);

              return (
                <motion.article
                  key={game.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: 0.06 * index,
                    ease: "easeOut",
                  }}
                  className={`tonal-card p-5 flex flex-col justify-between ${
                    isLive
                      ? "hover:border-[var(--sys-color-border-focus)]"
                      : "opacity-80"
                  }`}
                >
                  <div>
                    <GamePreview id={game.id} />

                    <div className="mt-5 flex items-center justify-between gap-2">
                      <span className="font-mono text-xs tabular-nums text-[var(--sys-color-text-muted)]">
                        {game.duration} ·{" "}
                        {game.supportsTwoPlayers ? "1–2 Players" : "Solo"}
                      </span>

                      {isSolvedToday ? (
                        <Badge tone="success">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span className="font-mono tabular-nums">
                            {solvedBadgeText}
                          </span>
                        </Badge>
                      ) : isExternal ? (
                        <Badge tone="neutral">External</Badge>
                      ) : isLive ? (
                        <Badge tone="accent">
                          <Sparkles className="w-3 h-3" />
                          <span>Daily ready</span>
                        </Badge>
                      ) : (
                        <Badge tone="neutral">{game.statusLabel}</Badge>
                      )}
                    </div>

                    <h2 className="mt-2.5 text-xl font-semibold tracking-tight text-[var(--sys-color-text-primary)]">
                      {game.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-[var(--sys-color-text-secondary)] leading-relaxed">
                      {game.subtitle}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[var(--sys-color-border-subtle)]">
                    {isLive ? (
                      isExternal ? (
                        <a
                          href={game.slug}
                          className="block w-full"
                          rel="noopener noreferrer"
                        >
                          <Button variant="primary" className="w-full">
                            <span>{game.statusLabel}</span>
                            <ArrowRight className="w-4 h-4" />
                          </Button>
                        </a>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Link href={game.slug} className="flex-1">
                            <Button variant="primary" className="w-full">
                              <span>
                                {isSolvedToday ? "Revisit daily" : "Play daily"}
                              </span>
                              <ArrowRight className="w-4 h-4" />
                            </Button>
                          </Link>
                          {game.supportsTwoPlayers ? (
                            <Link href={`${game.slug}?mode=2p`}>
                              <Button variant="secondary">
                                <Users className="w-4 h-4" aria-hidden="true" />
                                <span>2 Players</span>
                              </Button>
                            </Link>
                          ) : (
                            <Link href={`${game.slug}?mode=zen`}>
                              <Button variant="secondary">Zen</Button>
                            </Link>
                          )}
                        </div>
                      )
                    ) : (
                      <p className="text-xs text-[var(--sys-color-text-muted)] leading-relaxed">
                        {game.restorativeBenefit}
                      </p>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        </section>

        {/* Restorative Contract Alert & Expandable Philosophy */}
        <section className="mt-10 space-y-4">
          <Alert tone="info" title="The one-round contract">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-[var(--sys-color-text-secondary)]">
                Every daily puzzle is seeded locally from today&apos;s date, takes
                two to three minutes, and ends cleanly so you can return to work
                refreshed.
              </p>
              {totalDaily + totalZen > 0 && (
                <Badge tone="neutral" className="shrink-0 font-mono tabular-nums">
                  {totalDaily} daily · {totalZen} zen
                </Badge>
              )}
            </div>
          </Alert>

          <Accordion
            items={[
              {
                id: "restorative-design",
                title: "Why three-minute spatial breaks work",
                content:
                  "Grounded in Attention Restoration Theory, light tactile puzzles trigger soft fascination — actively detaching attention from work rumination without taxing executive memory or creating endless scrolling loops.",
              },
              {
                id: "zero-backend",
                title: "Private by default — zero accounts or tracking",
                content:
                  "Your daily seed is computed deterministically in the browser from YYYY-MM-DD, audio is synthesised locally via Web Audio, and streaks are stored purely in your browser's localStorage.",
              },
            ]}
          />
        </section>
      </main>
    </div>
  );
}
