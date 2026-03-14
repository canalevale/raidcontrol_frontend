"use client";

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import Image from "next/image";
import { usePublicFeed, usePublicStats, useFilters, useRaceSettings } from "@/hooks/use-api";
import { CountdownTimer } from "./countdown-timer";
import { useWebSocket } from "@/hooks/use-websocket";
import { STATUS_COLORS } from "@/lib/constants";
import { formatElapsedTime, formatTimeAgo } from "@/lib/utils";
import { resolveImageUrl } from "@/lib/api";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  Minimize2,
  Camera,
  MapPin,
  Clock,
  Timer,
  Bike,
  Flag,
  XCircle,
  Users,
} from "lucide-react";
import { ConnectionStatus } from "./connection-status";
import type { PublicEvent } from "@/lib/schemas";

const FLASH_DURATION = 30_000; // 30s
const CAROUSEL_INTERVAL = 6_000; // 6s per detection
const STATS_ROTATION_INTERVAL = 10_000; // 10s per stat slide

interface TvModeProps {
  onExit: () => void;
}

export function TvMode({ onExit }: TvModeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { isConnected } = useWebSocket();

  // Race countdown
  const { data: raceSettings } = useRaceSettings();
  const isCountdownActive = raceSettings?.countdown_active ?? false;
  const raceStartTime = raceSettings?.race_start_time ?? null;
  const [countdownFinished, setCountdownFinished] = useState(false);
  const isTvBlocked = isCountdownActive && !countdownFinished;

  // Data
  const { data: filters } = useFilters();
  const { data: events } = usePublicFeed({});
  const distances = filters?.distances ?? [];

  const cpName = (id: string) =>
    filters?.checkpoints.find((c) => c.checkpoint_id === id)?.name ?? id;

  const filteredEvents = useMemo(
    () => events?.filter((e) => e.bib_number !== null && e.status === "ok") ?? [],
    [events]
  );
  const lastTen = filteredEvents.slice(0, 10);

  // --- Carousel state (left side) ---
  const [carouselIndex, setCarouselIndex] = useState(0);

  useEffect(() => {
    if (lastTen.length === 0) return;
    const timer = setInterval(() => {
      setCarouselIndex((prev) => (prev + 1) % lastTen.length);
    }, CAROUSEL_INTERVAL);
    return () => clearInterval(timer);
  }, [lastTen.length]);

  // Reset index if it goes out of bounds
  const safeIndex = lastTen.length > 0 ? carouselIndex % lastTen.length : 0;
  const currentEvent = lastTen[safeIndex] ?? null;

  // --- Stats rotation (right side) ---
  // Cycle: "General" → distance1 → distance2 → ... → "General" → ...
  const rotationSlides = ["__general__", ...distances];
  const [statsSlideIndex, setStatsSlideIndex] = useState(0);

  useEffect(() => {
    if (rotationSlides.length <= 1) return;
    const timer = setInterval(() => {
      setStatsSlideIndex((prev) => (prev + 1) % rotationSlides.length);
    }, STATS_ROTATION_INTERVAL);
    return () => clearInterval(timer);
  }, [rotationSlides.length]);

  const safeSlideIndex = rotationSlides.length > 0 ? statsSlideIndex % rotationSlides.length : 0;
  const currentSlide = rotationSlides[safeSlideIndex];
  const statsCircuito = currentSlide === "__general__" ? undefined : currentSlide;
  const statsLabel = currentSlide === "__general__" ? "General" : currentSlide;

  const { data: stats } = usePublicStats(
    statsCircuito ? { circuito: statsCircuito } : undefined
  );

  const chartData = stats
    ? [
        { name: "En Carrera", value: stats.en_carrera, color: STATUS_COLORS.en_carrera },
        { name: "Finalizaron", value: stats.llego, color: STATUS_COLORS.llego },
        { name: "Abandonaron", value: stats.abandono, color: STATUS_COLORS.abandono },
      ]
    : [];

  // --- New detection flash ---
  const [flashEvent, setFlashEvent] = useState<PublicEvent | null>(null);
  const lastSeenIdRef = useRef<number | null>(null);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (filteredEvents.length === 0) return;
    const newest = filteredEvents[0];

    // On first load, just record the ID
    if (lastSeenIdRef.current === null) {
      lastSeenIdRef.current = newest.id;
      return;
    }

    // New event detected
    if (newest.id !== lastSeenIdRef.current) {
      lastSeenIdRef.current = newest.id;
      setFlashEvent(newest);

      // Clear previous timer
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
      flashTimerRef.current = setTimeout(() => {
        setFlashEvent(null);
      }, FLASH_DURATION);
    }
  }, [filteredEvents]);

  // Cleanup flash timer on unmount
  useEffect(() => {
    return () => {
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    };
  }, []);

  // --- Fullscreen ---
  useEffect(() => {
    const el = containerRef.current;
    if (el && el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const handler = () => {
      if (!document.fullscreenElement) onExit();
    };
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, [onExit]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (document.fullscreenElement) document.exitFullscreen();
        else onExit();
      }
    },
    [onExit]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const exitTv = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else onExit();
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[100] flex flex-col bg-white text-foreground"
    >
      {/* Countdown blocking overlay */}
      {isTvBlocked && raceStartTime && (
        <div className="absolute inset-0 z-[120] flex flex-col items-center justify-center bg-gradient-to-b from-[#1d2f79] via-[#2a3d8f] to-[#1a2660]">
          <Image
            src="/branding/logo.png"
            alt="Raid Control"
            width={160}
            height={160}
            className="mb-8 h-40 w-40 object-contain"
          />
          <CountdownTimer
            targetDate={raceStartTime}
            onFinished={() => setCountdownFinished(true)}
          />
          <p className="mt-8 text-sm font-medium uppercase tracking-[0.2em] text-white/40">
            Seguimiento en vivo
          </p>
        </div>
      )}

      {/* Flash overlay for new detection */}
      {flashEvent && !isTvBlocked && (
        <div className="absolute inset-0 z-[110] flex items-center justify-center bg-white animate-in fade-in duration-500">
          <div className="flex flex-col items-center gap-6 p-8 max-w-4xl w-full">
            {/* Image */}
            <div className="w-full max-w-2xl aspect-[4/3] overflow-hidden rounded-2xl bg-muted shadow-2xl">
              {flashEvent.image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={resolveImageUrl(flashEvent.image_url!)}
                  alt={`Detección ${flashEvent.bib_number}`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                  <Camera className="h-24 w-24" />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex flex-col items-center gap-2 text-center">
              <div className="rounded-full bg-[#d85714]/10 px-5 py-1 text-sm font-semibold uppercase tracking-widest text-[#d85714]">
                Nueva detección
              </div>
              <span className="font-mono text-7xl font-bold text-[#d85714]">
                {flashEvent.bib_number}
              </span>
              <span className="text-3xl font-bold">
                {flashEvent.cyclist_name ?? "Sin identificar"}
              </span>
              <div className="mt-2 flex items-center gap-6 text-lg text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-5 w-5" />
                  {cpName(flashEvent.checkpoint_id)}
                </span>
                {flashEvent.elapsed_seconds !== null && (
                  <span className="flex items-center gap-1.5 font-mono font-bold text-[#1d2f79]">
                    <Timer className="h-5 w-5" />
                    {formatElapsedTime(flashEvent.elapsed_seconds)}
                  </span>
                )}
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full max-w-md h-1 rounded-full bg-muted overflow-hidden mt-4">
              <div
                className="h-full bg-[#d85714] rounded-full"
                style={{
                  animation: `shrink-bar ${FLASH_DURATION}ms linear forwards`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left — Detection carousel */}
        <div className="flex w-1/2 flex-col border-r border-border p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="h-3 w-3 rounded-full bg-[#d85714] animate-pulse" />
            <h2 className="text-2xl font-bold text-[#1d2f79]">Últimas Detecciones</h2>
          </div>

          {currentEvent ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-6">
              {/* Image */}
              <div className="w-full max-w-lg aspect-[4/3] overflow-hidden rounded-2xl bg-muted shadow-lg">
                {currentEvent.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={resolveImageUrl(currentEvent.image_url!)}
                    alt={`Evento ${currentEvent.id}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                    <Camera className="h-16 w-16" />
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex flex-col items-center gap-2 text-center">
                <span className="font-mono text-5xl font-bold text-[#d85714]">
                  {currentEvent.bib_number}
                </span>
                <span className="text-2xl font-bold">
                  {currentEvent.cyclist_name ?? "Sin identificar"}
                </span>
                <div className="flex items-center gap-5 text-base text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    {cpName(currentEvent.checkpoint_id)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4" />
                    {formatTimeAgo(currentEvent.ts)}
                  </span>
                  {currentEvent.elapsed_seconds !== null && (
                    <span className="flex items-center gap-1.5 font-mono font-bold text-[#1d2f79]">
                      <Timer className="h-4 w-4" />
                      {formatElapsedTime(currentEvent.elapsed_seconds)}
                    </span>
                  )}
                </div>
              </div>

              {/* Dots indicator */}
              <div className="flex items-center gap-2">
                {lastTen.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCarouselIndex(i)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      i === safeIndex
                        ? "w-6 bg-[#d85714]"
                        : "w-2 bg-muted-foreground/30"
                    }`}
                  />
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center text-muted-foreground">
              No hay detecciones aún
            </div>
          )}
        </div>

        {/* Right — Rotating stats */}
        <div className="flex w-1/2 flex-col p-8">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-[#1d2f79]">Estado de la Carrera</h2>
            <div className="rounded-full bg-[#1d2f79]/10 px-4 py-1.5 text-sm font-bold text-[#1d2f79]">
              {statsLabel}
            </div>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center gap-8">
            {/* Pie chart */}
            {stats && stats.total > 0 ? (
              <div className="relative">
                <ResponsiveContainer width={320} height={320}>
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={90}
                      outerRadius={140}
                      paddingAngle={3}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value: number) => [value, "Ciclistas"]} />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center total */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-5xl font-bold text-[#1d2f79]">
                    {stats.total}
                  </span>
                  <span className="text-sm text-muted-foreground">Total</span>
                </div>
              </div>
            ) : (
              <div className="flex h-[320px] w-[320px] items-center justify-center">
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <Users className="h-16 w-16 text-muted-foreground/30" />
                  <span className="text-lg">Sin datos</span>
                </div>
              </div>
            )}

            {/* Stat cards */}
            {stats && (
              <div className="grid w-full max-w-md grid-cols-3 gap-4">
                <div className="flex flex-col items-center gap-2 rounded-xl border-2 border-blue-200 bg-blue-50 p-5">
                  <Bike className="h-6 w-6 text-blue-500" />
                  <span className="text-4xl font-bold text-blue-600">{stats.en_carrera}</span>
                  <span className="text-sm font-medium text-blue-500">En Carrera</span>
                </div>
                <div className="flex flex-col items-center gap-2 rounded-xl border-2 border-green-200 bg-green-50 p-5">
                  <Flag className="h-6 w-6 text-green-500" />
                  <span className="text-4xl font-bold text-green-600">{stats.llego}</span>
                  <span className="text-sm font-medium text-green-500">Finalizaron</span>
                </div>
                <div className="flex flex-col items-center gap-2 rounded-xl border-2 border-red-200 bg-red-50 p-5">
                  <XCircle className="h-6 w-6 text-red-500" />
                  <span className="text-4xl font-bold text-red-600">{stats.abandono}</span>
                  <span className="text-sm font-medium text-red-500">Abandonaron</span>
                </div>
              </div>
            )}

            {/* Rotation dots */}
            {rotationSlides.length > 1 && (
              <div className="flex items-center gap-2">
                {rotationSlides.map((_, i) => (
                  <div
                    key={i}
                    className={`h-2 rounded-full transition-all ${
                      i === safeSlideIndex
                        ? "w-6 bg-[#1d2f79]"
                        : "w-2 bg-muted-foreground/30"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="flex items-center justify-between border-t border-border bg-slate-50 px-6 py-3">
        <div className="flex items-center gap-3">
          <Image
            src="/branding/logo.png"
            alt="Raid Control"
            width={28}
            height={28}
            className="h-7 w-7 object-contain"
          />
          <span className="text-sm font-bold tracking-wider text-[#1d2f79]">RAID CONTROL</span>
        </div>

        <div className="flex items-center gap-4">
          <ConnectionStatus isConnected={isConnected} />
          <button
            onClick={exitTv}
            className="flex items-center gap-1.5 rounded-lg border border-border bg-white px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted cursor-pointer"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            Salir
          </button>
        </div>
      </div>
    </div>
  );
}
