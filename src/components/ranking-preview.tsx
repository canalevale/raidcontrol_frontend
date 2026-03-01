"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLeaderboard, useFilters } from "@/hooks/use-api";
import { DEFAULT_LEADERBOARD_LIMIT } from "@/lib/constants";
import { formatElapsedTime, formatTime } from "@/lib/utils";
import { Trophy, Medal, Timer, MapPin, Clock, Bike } from "lucide-react";
import type { LeaderboardEntry } from "@/lib/schemas";

interface RankingPreviewProps {
  checkpointId?: string;
  category?: string;
  distanceLabel?: string;
  genero?: string;
}

const MEDAL_CONFIG = [
  { emoji: "\uD83E\uDD47", bg: "bg-gradient-to-b from-yellow-100 to-yellow-50", border: "border-yellow-300", ring: "ring-yellow-400/30", text: "text-yellow-700", label: "1er puesto" },
  { emoji: "\uD83E\uDD48", bg: "bg-gradient-to-b from-gray-100 to-gray-50", border: "border-gray-300", ring: "ring-gray-400/30", text: "text-gray-600", label: "2do puesto" },
  { emoji: "\uD83E\uDD49", bg: "bg-gradient-to-b from-amber-100 to-orange-50", border: "border-amber-400", ring: "ring-amber-400/30", text: "text-amber-700", label: "3er puesto" },
] as const;

export function RankingPreview({
  checkpointId,
  category,
  distanceLabel,
  genero,
}: RankingPreviewProps) {
  const { data: filters } = useFilters();
  const [selected, setSelected] = useState<LeaderboardEntry | null>(null);

  const metaCheckpoint = filters?.checkpoints.find((cp) => cp.is_meta);

  const effectiveCheckpointId =
    checkpointId ||
    metaCheckpoint?.checkpoint_id ||
    filters?.checkpoints[0]?.checkpoint_id ||
    "";

  const effectiveCheckpoint = filters?.checkpoints.find(
    (cp) => cp.checkpoint_id === effectiveCheckpointId
  );
  const checkpointName = effectiveCheckpoint?.name ?? effectiveCheckpointId;

  const hasCheckpoint = !!effectiveCheckpointId;

  const { data, isLoading } = useLeaderboard(
    {
      checkpoint_id: effectiveCheckpointId,
      ...(distanceLabel && { circuito: distanceLabel }),
      ...(category && { categoria: category }),
      ...(genero && { genero }),
      limit: DEFAULT_LEADERBOARD_LIMIT,
    },
    hasCheckpoint
  );

  const entries = data?.entries ?? [];
  const podium = entries.slice(0, 3);
  const rest = entries.slice(3);

  const getMedalForPosition = (pos: number) => {
    if (pos >= 1 && pos <= 3) return MEDAL_CONFIG[pos - 1];
    return null;
  };

  return (
    <>
      <Card className="h-full">
        <CardContent className="p-4 sm:p-5">
          {/* Header */}
          <div className="mb-5 flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#d85714]/10">
              <Trophy className="h-4.5 w-4.5 text-[#d85714]" />
            </div>
            <h3 className="text-lg font-bold text-[#1d2f79]">
              Top {DEFAULT_LEADERBOARD_LIMIT} &mdash; {checkpointName || "Meta"}
            </h3>
          </div>

          {!hasCheckpoint ? (
            <div className="flex h-40 items-center justify-center text-muted-foreground">
              No hay checkpoints configurados
            </div>
          ) : isLoading ? (
            /* Skeleton */
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex animate-pulse flex-col items-center gap-2 rounded-xl border p-4">
                    <div className="h-8 w-8 rounded-full bg-muted" />
                    <div className="h-4 w-12 rounded bg-muted" />
                    <div className="h-3 w-16 rounded bg-muted" />
                    <div className="h-3 w-14 rounded bg-muted" />
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex animate-pulse gap-3 py-1.5">
                    <div className="h-5 w-6 rounded bg-muted" />
                    <div className="h-5 flex-1 rounded bg-muted" />
                    <div className="h-5 w-16 rounded bg-muted" />
                  </div>
                ))}
              </div>
            </div>
          ) : entries.length > 0 ? (
            <div className="space-y-4">
              {/* Podium cards */}
              {podium.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {podium.map((entry, i) => {
                    const medal = MEDAL_CONFIG[i];
                    return (
                      <button
                        key={entry.position}
                        type="button"
                        onClick={() => setSelected(entry)}
                        className={`flex flex-col items-center gap-1.5 rounded-xl border ${medal.border} ${medal.bg} p-3 ring-1 ${medal.ring} transition-shadow hover:shadow-md cursor-pointer`}
                      >
                        <span className="text-2xl leading-none">{medal.emoji}</span>
                        <span className="font-mono text-sm font-bold text-[#d85714]">
                          {entry.bib_number}
                        </span>
                        <span className="w-full truncate text-center text-sm font-semibold">
                          {entry.cyclist_name ?? "Sin nombre"}
                        </span>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Timer className="h-3 w-3" />
                          <span className="font-mono">
                            {formatElapsedTime(entry.elapsed_seconds)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Divider */}
              {rest.length > 0 && (
                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-border" />
                  <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
                    Clasificación
                  </span>
                  <div className="h-px flex-1 bg-border" />
                </div>
              )}

              {/* Rest of the list */}
              {rest.length > 0 && (
                <div className="space-y-0.5">
                  {rest.map((entry) => (
                    <button
                      key={entry.position}
                      type="button"
                      onClick={() => setSelected(entry)}
                      className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-colors cursor-pointer ${
                        entry.position <= 5
                          ? "bg-[#1d2f79]/[0.03] border border-[#1d2f79]/10"
                          : "hover:bg-muted/50"
                      }`}
                    >
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                          entry.position <= 5
                            ? "bg-[#1d2f79] text-white"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {entry.position}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#d85714]">
                        {entry.bib_number}
                      </span>
                      <span className={`flex-1 truncate text-left ${entry.position <= 5 ? "font-semibold" : "font-medium"}`}>
                        {entry.cyclist_name ?? "Sin nombre"}
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">
                        {formatElapsedTime(entry.elapsed_seconds)}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {/* Footer note */}
              <div className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-muted-foreground">
                <Medal className="h-3 w-3 text-[#d85714]" />
                <span>Posiciones 1-5: Podio por categoría</span>
              </div>
            </div>
          ) : (
            <div className="flex h-40 flex-col items-center justify-center gap-2 text-muted-foreground">
              <Trophy className="h-8 w-8 text-muted-foreground/30" />
              <span>Sin clasificaciones aún</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail dialog */}
      <Dialog open={!!selected} onOpenChange={(v) => !v && setSelected(null)}>
        <DialogContent className="max-w-lg p-0 overflow-hidden">
          {selected && (() => {
            const medal = getMedalForPosition(selected.position);
            return (
              <div className="flex flex-col">
                {/* Medal banner */}
                <div className={`flex items-center justify-center gap-3 px-6 py-5 ${
                  medal
                    ? `${medal.bg} border-b ${medal.border}`
                    : "bg-[#1d2f79]/5 border-b border-[#1d2f79]/10"
                }`}>
                  {medal ? (
                    <span className="text-5xl">{medal.emoji}</span>
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1d2f79] text-white text-xl font-bold">
                      {selected.position}
                    </div>
                  )}
                  <div className="flex flex-col">
                    <span className="font-mono text-3xl font-bold text-[#d85714]">
                      {selected.bib_number}
                    </span>
                    <span className="text-lg font-bold leading-tight">
                      {selected.cyclist_name ?? "Sin nombre"}
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="p-6 space-y-3.5">
                  <DialogHeader className="hidden">
                    <DialogTitle>{selected.cyclist_name ?? "Ciclista"}</DialogTitle>
                  </DialogHeader>

                  <div className="flex items-center justify-between border-b pb-3">
                    <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                      <Trophy className="h-4 w-4" />
                      Posición
                    </span>
                    <span className="text-base font-bold">
                      {medal ? medal.label : `${selected.position}° puesto`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b pb-3">
                    <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                      <MapPin className="h-4 w-4" />
                      Checkpoint
                    </span>
                    <span className="text-base font-semibold">{selected.checkpoint_id}</span>
                  </div>
                  <div className="flex items-center justify-between border-b pb-3">
                    <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                      <Clock className="h-4 w-4" />
                      Hora de paso
                    </span>
                    <span className="text-base font-semibold">{formatTime(selected.ts)}</span>
                  </div>
                  {selected.cyclist_category && (
                    <div className="flex items-center justify-between border-b pb-3">
                      <span className="text-sm text-muted-foreground">Categoría</span>
                      <Badge variant="secondary" className="text-sm">{selected.cyclist_category}</Badge>
                    </div>
                  )}
                  {selected.cyclist_distance_label && (
                    <div className="flex items-center justify-between border-b pb-3">
                      <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                        <Bike className="h-4 w-4" />
                        Circuito
                      </span>
                      <Badge variant="outline" className="text-sm">{selected.cyclist_distance_label}</Badge>
                    </div>
                  )}
                  {selected.elapsed_seconds !== null && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                        <Timer className="h-4 w-4" />
                        Tiempo
                      </span>
                      <span className="font-mono text-xl font-bold text-[#1d2f79]">
                        {formatElapsedTime(selected.elapsed_seconds)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>
    </>
  );
}
