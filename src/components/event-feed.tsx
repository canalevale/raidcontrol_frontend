"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePublicFeed } from "@/hooks/use-api";
import { formatElapsedTime, formatTimeAgo, formatTime } from "@/lib/utils";
import { getEventImageUrl } from "@/lib/api";
import { Radio, Clock, MapPin, Camera } from "lucide-react";
import type { FeedParams } from "@/lib/api";
import type { PublicEvent } from "@/lib/schemas";

interface EventFeedProps {
  filters?: FeedParams;
}

export function EventFeed({ filters }: EventFeedProps) {
  const { data: events, isLoading } = usePublicFeed(filters);
  const filteredEvents =
    events?.filter((e) => e.bib_number !== null && e.status === "ok") ?? [];

  const [selected, setSelected] = useState<PublicEvent | null>(null);

  const featured = filteredEvents[0] ?? null;
  const timeline = filteredEvents.slice(1);

  return (
    <>
      <div className="rounded-2xl bg-white shadow-xl shadow-black/5 ring-1 ring-black/5 h-full p-5 sm:p-6">
        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d85714]/10">
              <Radio className="h-4.5 w-4.5 text-[#d85714]" />
            </div>
            <h3 className="text-lg font-bold text-[#1d2f79]">
              Últimas Detecciones
            </h3>
          </div>
          {filteredEvents.length > 0 && (
            <div className="flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 ring-1 ring-red-100">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
              </span>
              <span className="text-[11px] font-semibold text-red-600 uppercase tracking-wider">
                En vivo
              </span>
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <div className="h-48 animate-pulse rounded-xl bg-slate-100" />
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex animate-pulse gap-3 py-3">
                <div className="h-3 w-3 shrink-0 rounded-full bg-slate-100 mt-0.5" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-4 w-2/3 rounded bg-slate-100" />
                  <div className="h-3 w-1/3 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredEvents.length > 0 ? (
          <div className="space-y-4">
            {/* Featured — latest detection */}
            {featured && (
              <button
                type="button"
                onClick={() => setSelected(featured)}
                className="group relative w-full overflow-hidden rounded-xl text-left cursor-pointer transition-shadow hover:shadow-lg"
              >
                {/* Image / placeholder */}
                <div className="relative h-48 w-full bg-slate-100">
                  {featured.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getEventImageUrl(featured.id)}
                      alt={`Evento ${featured.id}`}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-300">
                      <Camera className="h-12 w-12" />
                    </div>
                  )}
                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  {/* Info over image */}
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <div className="flex items-center gap-2 mb-1">
                      {featured.bib_number && (
                        <span className="font-mono text-xl font-black text-[#fa9e59]">
                          {featured.bib_number}
                        </span>
                      )}
                      <span className="text-lg font-bold text-white truncate">
                        {featured.cyclist_name ?? "Sin identificar"}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-white/60 flex-wrap">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {featured.checkpoint_id}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatTimeAgo(featured.ts)}
                      </span>
                      {featured.elapsed_seconds !== null && (
                        <span className="font-mono">
                          {formatElapsedTime(featured.elapsed_seconds)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            )}

            {/* Timeline — rest of events */}
            {timeline.length > 0 && (
              <div className="relative max-h-[420px] overflow-y-auto pr-1">
                {/* Vertical timeline line */}
                <div className="absolute left-[7px] top-2 bottom-2 w-px bg-slate-200" />

                <div className="space-y-0">
                  {timeline.map((event) => (
                    <button
                      key={event.id}
                      type="button"
                      onClick={() => setSelected(event)}
                      className="relative flex w-full gap-3 py-3 pl-0 text-left transition-colors cursor-pointer hover:bg-slate-50 rounded-lg group"
                    >
                      {/* Timeline dot */}
                      <div className="relative z-10 mt-1 flex h-[15px] w-[15px] shrink-0 items-center justify-center">
                        <div className="h-2.5 w-2.5 rounded-full bg-[#1d2f79]/30 ring-2 ring-white group-hover:bg-[#d85714] transition-colors" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0 pr-2">
                        <div className="flex items-center gap-2">
                          {event.bib_number && (
                            <span className="font-mono text-sm font-bold text-[#d85714]">
                              {event.bib_number}
                            </span>
                          )}
                          <span className="text-sm font-semibold text-slate-800 truncate">
                            {event.cyclist_name ?? "Sin identificar"}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                          <span>{event.checkpoint_id}</span>
                          <span>&middot;</span>
                          <span>{formatTimeAgo(event.ts)}</span>
                          {event.elapsed_seconds !== null && (
                            <>
                              <span>&middot;</span>
                              <span className="font-mono">{formatElapsedTime(event.elapsed_seconds)}</span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Mini thumbnail */}
                      {event.image_url && (
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={getEventImageUrl(event.id)}
                            alt=""
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex h-40 items-center justify-center text-slate-400">
            No hay detecciones aún
          </div>
        )}
      </div>

      {/* Detail dialog */}
      <Dialog open={!!selected} onOpenChange={(v) => !v && setSelected(null)}>
        <DialogContent className="max-w-5xl p-0 overflow-hidden">
          {selected && (
            <div className="flex flex-col md:flex-row md:min-h-[480px]">
              {/* Left — Image */}
              <div className="relative md:w-3/5 bg-muted">
                <div className="aspect-[4/3] md:aspect-auto md:h-full w-full">
                  {selected.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getEventImageUrl(selected.id)}
                      alt={`Evento ${selected.id}`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full min-h-[280px] w-full items-center justify-center text-muted-foreground">
                      <div className="flex flex-col items-center gap-3">
                        <Camera className="h-16 w-16" />
                        <span className="text-base">Sin imagen</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right — Info */}
              <div className="flex flex-1 flex-col justify-between p-7 md:w-2/5">
                <div>
                  <DialogHeader className="mb-6">
                    <DialogTitle className="flex flex-col gap-1.5">
                      <span className="font-mono text-4xl font-bold text-[#d85714]">
                        {selected.bib_number ?? "—"}
                      </span>
                      <span className="text-xl font-bold leading-tight">
                        {selected.cyclist_name ?? "Sin identificar"}
                      </span>
                    </DialogTitle>
                  </DialogHeader>

                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between border-b pb-3">
                      <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                        <MapPin className="h-4 w-4" /> Checkpoint
                      </span>
                      <span className="text-base font-semibold">{selected.checkpoint_id}</span>
                    </div>
                    <div className="flex items-center justify-between border-b pb-3">
                      <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                        <Clock className="h-4 w-4" /> Hora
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
                        <span className="text-sm text-muted-foreground">Circuito</span>
                        <Badge variant="outline" className="text-sm">{selected.cyclist_distance_label}</Badge>
                      </div>
                    )}
                    {selected.elapsed_seconds !== null && (
                      <div className="flex items-center justify-between border-b pb-3">
                        <span className="text-sm text-muted-foreground">Tiempo</span>
                        <span className="font-mono text-lg font-bold text-[#1d2f79]">
                          {formatElapsedTime(selected.elapsed_seconds)}
                        </span>
                      </div>
                    )}
                    {selected.confidence !== null && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Confianza</span>
                        <span className="text-base font-semibold">
                          {(selected.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 text-sm text-muted-foreground text-right">
                  {formatTimeAgo(selected.ts)}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
