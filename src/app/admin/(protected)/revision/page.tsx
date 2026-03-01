"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  useAdminEvents,
  useUpdateEvent,
  useDeleteEvent,
} from "@/hooks/use-admin-api";
import { getEventImageUrl } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import { CheckCircle, XCircle, Trash2 } from "lucide-react";

export default function RevisionPage() {
  const { data: events, isLoading } = useAdminEvents({ needs_review: true });
  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();
  const [bibInputs, setBibInputs] = useState<Record<number, string>>({});

  const handleApprove = (eventId: number) => {
    const bibValue = bibInputs[eventId];
    const bib = bibValue ? parseInt(bibValue, 10) : undefined;
    updateEvent.mutate({
      eventId,
      body: {
        ...(bib && !isNaN(bib) ? { bib_number_real: bib } : {}),
        status: "ok",
      },
    });
  };

  const handleReject = (eventId: number) => {
    updateEvent.mutate({
      eventId,
      body: { status: "rejected" },
    });
  };

  const handleDelete = (eventId: number) => {
    deleteEvent.mutate(eventId);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#1d2f79]">
          Cola de revision
        </h2>
        <p className="text-sm text-muted-foreground">
          Eventos pendientes de verificacion manual
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="flex animate-pulse gap-4 p-4">
                <div className="h-24 w-24 rounded-lg bg-muted" />
                <div className="flex-1 space-y-3">
                  <div className="h-4 w-1/3 rounded bg-muted" />
                  <div className="h-4 w-1/2 rounded bg-muted" />
                  <div className="h-4 w-1/4 rounded bg-muted" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : events && events.length > 0 ? (
        <div className="space-y-4">
          {events.map((event) => (
            <Card key={event.id} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex flex-col gap-4 sm:flex-row">
                  {/* Thumbnail */}
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {event.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={getEventImageUrl(event.id)}
                        alt={`Evento ${event.id}`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                        Sin foto
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-muted-foreground">
                        ID: {event.id}
                      </span>
                      <Badge variant="outline">{event.checkpoint_id}</Badge>
                      <Badge
                        variant="secondary"
                        className="bg-amber-100 text-amber-800"
                      >
                        {event.status}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-4 text-sm flex-wrap">
                      {event.bib_number_pred !== null && (
                        <span>
                          Prediccion:{" "}
                          <span className="font-mono font-bold text-[#d85714]">
                            #{event.bib_number_pred}
                          </span>
                        </span>
                      )}
                      {event.conf !== null && (
                        <span>
                          Confianza:{" "}
                          <span
                            className={
                              event.conf < 0.6
                                ? "font-bold text-[#ce1d1a]"
                                : "text-green-600"
                            }
                          >
                            {(event.conf * 100).toFixed(0)}%
                          </span>
                        </span>
                      )}
                      {event.note && (
                        <span className="text-muted-foreground italic">
                          {event.note}
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-muted-foreground">
                      {formatDateTime(event.ts)}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3 pt-2 flex-wrap">
                      <Input
                        type="number"
                        placeholder="Dorsal correcto"
                        className="w-36 h-9"
                        value={bibInputs[event.id] ?? ""}
                        onChange={(e) =>
                          setBibInputs((prev) => ({
                            ...prev,
                            [event.id]: e.target.value,
                          }))
                        }
                      />
                      <button
                        onClick={() => handleApprove(event.id)}
                        disabled={updateEvent.isPending}
                        className="flex items-center gap-1.5 rounded-md bg-green-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50 transition-colors"
                      >
                        <CheckCircle className="h-4 w-4" />
                        Aprobar
                      </button>
                      <button
                        onClick={() => handleReject(event.id)}
                        disabled={updateEvent.isPending}
                        className="flex items-center gap-1.5 rounded-md bg-[#ce1d1a] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#ce1d1a]/90 disabled:opacity-50 transition-colors"
                      >
                        <XCircle className="h-4 w-4" />
                        Rechazar
                      </button>
                      <button
                        onClick={() => handleDelete(event.id)}
                        disabled={deleteEvent.isPending}
                        className="flex items-center gap-1.5 rounded-md border border-red-200 px-3 py-1.5 text-sm font-medium text-[#ce1d1a] hover:bg-red-50 disabled:opacity-50 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex h-48 items-center justify-center p-4">
            <div className="text-center">
              <CheckCircle className="mx-auto h-12 w-12 text-green-500" />
              <p className="mt-2 text-lg font-medium">Todo al dia</p>
              <p className="text-sm text-muted-foreground">
                No hay eventos pendientes de revision
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
