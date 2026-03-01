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

  return (
    <>
      <Card className="h-full">
        <CardContent className="p-4">
          <div className="mb-4 flex items-center gap-2">
            <Radio className="h-5 w-5 text-[#d85714]" />
            <h3 className="text-lg font-semibold text-[#1d2f79]">
              Ultimas Detecciones
            </h3>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  className="flex animate-pulse gap-4 rounded-lg border p-4"
                >
                  <div className="h-20 w-20 shrink-0 rounded-lg bg-muted" />
                  <div className="flex-1 space-y-2">
                    <div className="h-5 w-3/4 rounded bg-muted" />
                    <div className="h-4 w-1/2 rounded bg-muted" />
                    <div className="h-4 w-1/3 rounded bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredEvents.length > 0 ? (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {filteredEvents.map((event) => (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => setSelected(event)}
                  className="flex w-full gap-4 rounded-lg border p-4 text-left transition-all hover:bg-muted/30 hover:shadow-sm hover:border-[#1d2f79]/20 cursor-pointer"
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {event.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={getEventImageUrl(event.id)}
                        alt={`Evento ${event.id}`}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                        <Camera className="h-6 w-6" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {event.bib_number && (
                        <span className="font-mono text-base font-bold text-[#d85714]">
                          {event.bib_number}
                        </span>
                      )}
                      <span className="text-base font-semibold truncate">
                        {event.cyclist_name ?? "Sin identificar"}
                      </span>
                    </div>

                    <div className="mt-1.5 flex items-center gap-3 text-sm text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {event.checkpoint_id}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {formatTimeAgo(event.ts)}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center gap-2 flex-wrap">
                      {event.cyclist_category && (
                        <Badge variant="secondary" className="text-xs">
                          {event.cyclist_category}
                        </Badge>
                      )}
                      {event.cyclist_distance_label && (
                        <Badge variant="outline" className="text-xs">
                          {event.cyclist_distance_label}
                        </Badge>
                      )}
                      {event.elapsed_seconds !== null && (
                        <span className="font-mono text-xs text-muted-foreground">
                          {formatElapsedTime(event.elapsed_seconds)}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex h-40 items-center justify-center text-muted-foreground">
              No hay detecciones aun
            </div>
          )}
        </CardContent>
      </Card>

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
                {/* Header */}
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

                  {/* Info rows */}
                  <div className="space-y-3.5">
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
                        Hora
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

                {/* Footer */}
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
