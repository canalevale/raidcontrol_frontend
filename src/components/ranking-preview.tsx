"use client";

import { useState } from "react";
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
  { emoji: "\uD83E\uDD47", color: "#EAB308", bgFrom: "from-yellow-400/20", bgTo: "to-yellow-500/5", border: "border-yellow-300", label: "1er puesto", height: "h-44" },
  { emoji: "\uD83E\uDD48", color: "#94A3B8", bgFrom: "from-slate-300/20", bgTo: "to-slate-400/5", border: "border-slate-300", label: "2do puesto", height: "h-40" },
  { emoji: "\uD83E\uDD49", color: "#D97706", bgFrom: "from-amber-400/20", bgTo: "to-amber-500/5", border: "border-amber-300", label: "3er puesto", height: "h-36" },
] as const;

export function RankingPreview({
  checkpointId,
  category,
  distanceLabel,
  genero,
}: RankingPreviewProps) {
  const { data: filters } = useFilters();
  const [selected, setSelected] = useState<LeaderboardEntry | null>(null);

  const cpName = (id: string) =>
    filters?.checkpoints.find((c) => c.checkpoint_id === id)?.name ?? id;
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
  // Reorder for podium visual: [2nd, 1st, 3rd]
  const podiumOrder = entries.length >= 3
    ? [entries[1], entries[0], entries[2]]
    : entries.slice(0, 3);
  const medalOrder = entries.length >= 3 ? [1, 0, 2] : [0, 1, 2];
  const rest = entries.slice(3);

  const getMedalForPosition = (pos: number) => {
    if (pos >= 1 && pos <= 3) return MEDAL_CONFIG[pos - 1];
    return null;
  };

  return (
    <>
      <div className="rounded-2xl bg-white shadow-xl shadow-black/5 ring-1 ring-black/5 h-full p-5 sm:p-6">
        {/* Header */}
        <div className="mb-6 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d85714]/10">
            <Trophy className="h-4.5 w-4.5 text-[#d85714]" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#1d2f79]">
              Top {DEFAULT_LEADERBOARD_LIMIT}
            </h3>
            <p className="text-xs text-slate-400">{checkpointName || "Meta"}</p>
          </div>
        </div>

        {!hasCheckpoint ? (
          <div className="flex h-40 items-center justify-center text-slate-400">
            No hay checkpoints configurados
          </div>
        ) : isLoading ? (
          <div className="space-y-4">
            <div className="flex items-end justify-center gap-3 h-44">
              <div className="w-24 h-28 animate-pulse rounded-xl bg-slate-100" />
              <div className="w-28 h-36 animate-pulse rounded-xl bg-slate-100" />
              <div className="w-24 h-24 animate-pulse rounded-xl bg-slate-100" />
            </div>
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-11 animate-pulse rounded-lg bg-slate-100" />
              ))}
            </div>
          </div>
        ) : entries.length > 0 ? (
          <div className="space-y-5">
            {/* Podium — visual stepped layout */}
            {podiumOrder.length > 0 && (
              <div className="flex items-end justify-center gap-2 sm:gap-3 pb-2">
                {podiumOrder.map((entry, visualIdx) => {
                  if (!entry) return null;
                  const medalIdx = medalOrder[visualIdx];
                  const medal = MEDAL_CONFIG[medalIdx];
                  return (
                    <button
                      key={entry.position}
                      type="button"
                      onClick={() => setSelected(entry)}
                      className={`flex ${medal.height} w-[30%] max-w-[140px] flex-col items-center justify-end gap-1 rounded-t-2xl border-b-4 ${medal.border} bg-gradient-to-b ${medal.bgFrom} ${medal.bgTo} px-2 pb-3 pt-2 transition-all hover:shadow-lg hover:scale-[1.03] cursor-pointer`}
                    >
                      <span className="text-3xl sm:text-4xl leading-none drop-shadow-sm">
                        {medal.emoji}
                      </span>
                      <span className="font-mono text-lg font-black text-[#d85714]">
                        {entry.bib_number}
                      </span>
                      <span className="w-full truncate text-center text-xs sm:text-sm font-semibold text-slate-700">
                        {entry.cyclist_name ?? "Sin nombre"}
                      </span>
                      <div className="flex items-center gap-1 text-[11px] text-slate-400">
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

            {/* Rest of the list */}
            {rest.length > 0 && (
              <div className="space-y-1">
                {rest.map((entry) => (
                  <button
                    key={entry.position}
                    type="button"
                    onClick={() => setSelected(entry)}
                    className="flex w-full items-center gap-3 rounded-lg border-l-[3px] border-transparent px-3 py-2.5 text-sm transition-all cursor-pointer hover:bg-slate-50 hover:border-l-[#1d2f79]/30"
                  >
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold ${
                        entry.position <= 5
                          ? "bg-[#1d2f79] text-white"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {entry.position}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#d85714]">
                      {entry.bib_number}
                    </span>
                    <span className={`flex-1 truncate text-left ${entry.position <= 5 ? "font-semibold text-slate-800" : "font-medium text-slate-600"}`}>
                      {entry.cyclist_name ?? "Sin nombre"}
                    </span>
                    <span className="font-mono text-xs text-slate-400">
                      {formatElapsedTime(entry.elapsed_seconds)}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Footer note */}
            <div className="flex items-center justify-center gap-1.5 pt-1 text-[11px] text-slate-400">
              <Medal className="h-3 w-3 text-[#d85714]" />
              <span>Posiciones 1-5: Podio por categoría</span>
            </div>
          </div>
        ) : (
          <div className="flex h-40 flex-col items-center justify-center gap-2">
            <Trophy className="h-8 w-8 text-slate-300" />
            <span className="text-sm text-slate-400">Sin clasificaciones aún</span>
          </div>
        )}
      </div>

      {/* Detail dialog */}
      <Dialog open={!!selected} onOpenChange={(v) => !v && setSelected(null)}>
        <DialogContent className="max-w-lg p-0 overflow-hidden">
          {selected && (() => {
            const medal = getMedalForPosition(selected.position);
            return (
              <div className="flex flex-col">
                <div className={`flex items-center justify-center gap-3 px-6 py-5 ${
                  medal
                    ? `bg-gradient-to-b ${medal.bgFrom} ${medal.bgTo} border-b ${medal.border}`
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

                <div className="p-6 space-y-3.5">
                  <DialogHeader className="hidden">
                    <DialogTitle>{selected.cyclist_name ?? "Ciclista"}</DialogTitle>
                  </DialogHeader>

                  <div className="flex items-center justify-between border-b pb-3">
                    <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                      <Trophy className="h-4 w-4" /> Posición
                    </span>
                    <span className="text-base font-bold">
                      {medal ? medal.label : `${selected.position}° puesto`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b pb-3">
                    <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                      <MapPin className="h-4 w-4" /> Checkpoint
                    </span>
                    <span className="text-base font-semibold">{cpName(selected.checkpoint_id)}</span>
                  </div>
                  <div className="flex items-center justify-between border-b pb-3">
                    <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                      <Clock className="h-4 w-4" /> Hora de paso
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
                        <Bike className="h-4 w-4" /> Circuito
                      </span>
                      <Badge variant="outline" className="text-sm">{selected.cyclist_distance_label}</Badge>
                    </div>
                  )}
                  {selected.elapsed_seconds !== null && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                        <Timer className="h-4 w-4" /> Tiempo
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
