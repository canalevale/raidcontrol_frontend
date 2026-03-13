"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import { StatsOverview } from "@/components/stats-overview";
import { RankingPreview } from "@/components/ranking-preview";
import { EventFeed } from "@/components/event-feed";
import { FiltersBar } from "@/components/filters-bar";
import { ConnectionStatus } from "@/components/connection-status";
import { FadeIn } from "@/components/fade-in";
import { useWebSocket } from "@/hooks/use-websocket";
import { useRaceSettings } from "@/hooks/use-api";
import { TvMode } from "@/components/tv-mode";
import { CyclistSearch } from "@/components/cyclist-search";
import { CountdownTimer } from "@/components/countdown-timer";
import { ChevronDown, Monitor } from "lucide-react";
import type { FeedParams } from "@/lib/api";

export default function DashboardPage() {
  const [checkpointId, setCheckpointId] = useState("all");
  const [category, setCategory] = useState("all");
  const [distanceLabel, setDistanceLabel] = useState("all");
  const [genero, setGenero] = useState("all");
  const [search, setSearch] = useState("");
  const [tvMode, setTvMode] = useState(false);

  const { isConnected } = useWebSocket();
  const { data: raceSettings } = useRaceSettings();
  const isCountdownActive = raceSettings?.countdown_active ?? false;
  const raceStartTime = raceSettings?.race_start_time ?? null;
  const [countdownFinished, setCountdownFinished] = useState(false);
  const isBlocked = isCountdownActive && !countdownFinished;

  const feedFilters: FeedParams = {
    ...(checkpointId !== "all" && { checkpoint_id: checkpointId }),
    ...(category !== "all" && { category }),
    ...(distanceLabel !== "all" && { distance_label: distanceLabel }),
    ...(genero !== "all" && { genero }),
    ...(search && { q: search }),
  };

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
  }, []);

  const scrollToContent = () => {
    document.getElementById("content")?.scrollIntoView({ behavior: "smooth" });
  };

  if (tvMode) {
    return <TvMode onExit={() => setTvMode(false)} />;
  }

  return (
    <div className="min-h-screen">
      {/* ── Hero Section ── */}
      <section
        className="relative flex min-h-[100vh] flex-col items-center justify-center bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url(/branding/042.png)" }}
      >
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/00 via-black/0 to-black/10" />

        {/* Top right: TV mode + connection status */}
        <div className="absolute top-4 right-4 z-10 flex items-center gap-3 animate-hero-fade-up-delay-4">
          <button
            onClick={() => setTvMode(true)}
            className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/80 ring-1 ring-white/15 backdrop-blur-sm transition-all hover:bg-white/20 hover:text-white cursor-pointer"
          >
            <Monitor className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Modo TV</span>
          </button>
          <ConnectionStatus isConnected={isConnected} />
        </div>

        {/* Hero content */}
        <div className="relative z-10 flex flex-col items-center gap-4 px-4 text-center">
          {/* Logo */}
          <div className="animate-hero-fade-up">
            <div className="relative flex h-60 w-60 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-white/20 via-white/0 to-white/10 ring-1 ring-white/20 backdrop-blur-sm sm:h-60 sm:w-60">
              <Image
                src="/branding/logo.png"
                alt="Raid Control"
                width={120}
                height={120}
                className="h-52 w-52 object-contain sm:h-56 sm:w-56"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                  const parent = (e.target as HTMLImageElement).parentElement;
                  if (parent) {
                    const fallback = document.createElement("span");
                    fallback.className = "text-white font-bold text-4xl";
                    fallback.textContent = "RC";
                    parent.appendChild(fallback);
                  }
                }}
              />
            </div>
          </div>

          {/* Logo name */}
          <div className="animate-hero-fade-up-delay-1">
            <Image
              src="/branding/logo_name.png"
              alt="Raid Control"
              width={600}
              height={80}
              className="h-aut0 object-contain mx-auto"
            />
          </div>

          {/* Title */}
          <h1 className="animate-hero-fade-up-delay-2 text-2xl font-extrabold tracking-wider text-white sm:text-3xl md:text-4xl">
            RAID CONTROL SYSTEM
          </h1>

          {/* Subtitle */}
          <p className="animate-hero-fade-up-delay-3 text-base font-medium uppercase tracking-[0.3em] text-white/60 sm:text-lg">
            Seguimiento en vivo
          </p>

          {/* Accent line */}
          <div className="animate-hero-fade-up-delay-3 h-0.5 w-24 bg-gradient-to-r from-transparent via-[#fa9e59] to-transparent" />

          {/* Countdown */}
          {raceStartTime && isBlocked && (
            <div className="animate-hero-fade-up-delay-4 mt-6">
              <CountdownTimer
                targetDate={raceStartTime}
                onFinished={() => setCountdownFinished(true)}
              />
            </div>
          )}
        </div>

        {/* Scroll indicator */}
        {!isBlocked && (
          <button
            onClick={scrollToContent}
            className="absolute bottom-6 z-10 animate-hero-fade-up-delay-4 cursor-pointer border-0 bg-transparent"
            aria-label="Scroll a contenido"
          >
            <ChevronDown className="h-8 w-8 text-white/50 animate-bounce-slow" />
          </button>
        )}
      </section>

      {/* ── Disclaimer ── */}
      <div className="bg-amber-50 border-y border-amber-200 px-4 py-3">
        <div className="container mx-auto flex gap-2 text-xs text-amber-800 leading-relaxed sm:text-sm">
          <span className="shrink-0 mt-0.5">⚠️</span>
          <p>
            <strong>Aviso:</strong> RaCo es un sistema en etapa de prototipo, por lo que la
            detección automática puede cometer errores ocasionales. Si observás algún dato
            incorrecto, no te preocupes: todos los resultados son revisados posteriormente por
            nuestros colaboradores. En esta edición, la detección en vivo se realiza únicamente
            en la llegada (Santa Eleodora).
          </p>
        </div>
      </div>

      {/* ── Content Section ── */}
      <section
        id="content"
        className={`min-h-screen bg-gradient-to-b from-[#FAFAFA] via-[#EEEEEE] to-[#FAFAFA] relative ${
          isBlocked ? "overflow-hidden" : ""
        }`}
      >
        {isBlocked && (
          <div className="absolute inset-0 z-30 bg-white/30 backdrop-blur-sm" />
        )}
        <main
          className={`container mx-auto space-y-6 px-4 py-10 transition-all duration-1000 ${
            isBlocked ? "grayscale pointer-events-none select-none" : ""
          }`}
        >
          <FadeIn>
            <CyclistSearch />
          </FadeIn>

          <FadeIn delay={100}>
            <StatsOverview />
          </FadeIn>

          <FadeIn delay={150}>
            <FiltersBar
              checkpointId={checkpointId}
              category={category}
              distanceLabel={distanceLabel}
              genero={genero}
              search={search}
              onCheckpointChange={setCheckpointId}
              onCategoryChange={setCategory}
              onDistanceLabelChange={setDistanceLabel}
              onGeneroChange={setGenero}
              onSearchChange={handleSearchChange}
            />
          </FadeIn>

          <FadeIn delay={250}>
            <div className="grid gap-6 lg:grid-cols-2">
              <RankingPreview
                checkpointId={checkpointId !== "all" ? checkpointId : undefined}
                category={category !== "all" ? category : undefined}
                distanceLabel={distanceLabel !== "all" ? distanceLabel : undefined}
                genero={genero !== "all" ? genero : undefined}
              />
              <EventFeed filters={feedFilters} />
            </div>
          </FadeIn>
        </main>
      </section>

      <footer className="border-t border-slate-200 bg-[#FAFAFA] py-4 text-center text-sm text-slate-400">
        Raid Control &mdash; Seguimiento en tiempo real
      </footer>
    </div>
  );
}
