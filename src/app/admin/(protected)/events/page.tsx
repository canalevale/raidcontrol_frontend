"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  useAdminEvents,
  useCreateEvent,
  useUpdateEvent,
  useDeleteEvent,
  useAdminCheckpoints,
} from "@/hooks/use-admin-api";
import { getEventImageUrl } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import { Plus, CheckCircle, XCircle, Trash2 } from "lucide-react";

function toLocalDatetime(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function nowLocalDatetime(): string {
  return toLocalDatetime(new Date().toISOString());
}

export default function AdminEventsPage() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [checkpointFilter, setCheckpointFilter] = useState("");
  const [bibFilter, setBibFilter] = useState("");

  // Create event dialog state
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    bib_number: 0,
    checkpoint_id: "",
    ts: nowLocalDatetime(),
    status: "ok",
    note: "",
  });

  const params = {
    ...(statusFilter !== "all" && { status: statusFilter }),
    ...(checkpointFilter && { checkpoint_id: checkpointFilter }),
    ...(bibFilter && { bib_number: parseInt(bibFilter, 10) || undefined }),
    limit: 100,
  };

  const { data: events, isLoading } = useAdminEvents(params);
  const { data: checkpoints } = useAdminCheckpoints();
  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();
  const [bibInputs, setBibInputs] = useState<Record<number, string>>({});
  const [tsInputs, setTsInputs] = useState<Record<number, string>>({});

  const handleCreateEvent = () => {
    const body: {
      bib_number: number;
      checkpoint_id: string;
      ts?: string;
      status?: string;
      note?: string;
    } = {
      bib_number: createForm.bib_number,
      checkpoint_id: createForm.checkpoint_id,
      status: createForm.status,
    };
    if (createForm.ts) {
      body.ts = new Date(createForm.ts).toISOString();
    }
    if (createForm.note.trim()) {
      body.note = createForm.note.trim();
    }
    createEvent.mutate(body, {
      onSuccess: () => {
        setCreateOpen(false);
        setCreateForm({
          bib_number: 0,
          checkpoint_id: "",
          ts: nowLocalDatetime(),
          status: "ok",
          note: "",
        });
      },
    });
  };

  const handleApprove = (eventId: number) => {
    const bibValue = bibInputs[eventId];
    const bib = bibValue ? parseInt(bibValue, 10) : undefined;
    const tsValue = tsInputs[eventId];
    updateEvent.mutate({
      eventId,
      body: {
        ...(bib && !isNaN(bib) ? { bib_number_real: bib } : {}),
        ...(tsValue ? { ts: new Date(tsValue).toISOString() } : {}),
        status: "ok",
      },
    });
  };

  const handleReject = (eventId: number) => {
    updateEvent.mutate({ eventId, body: { status: "rejected" } });
  };

  const handleDelete = (eventId: number) => {
    deleteEvent.mutate(eventId);
  };

  const statusBadgeColor = (status: string) => {
    switch (status) {
      case "ok":
        return "bg-green-100 text-green-800";
      case "needs_review":
        return "bg-amber-100 text-amber-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-2xl font-bold text-[#1d2f79]">Todos los Eventos</h2>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-[#1d2f79] hover:bg-[#1d2f79]/90">
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Evento
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nuevo Evento</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-2">
              <div>
                <Label>Dorsal</Label>
                <Input
                  type="number"
                  value={createForm.bib_number || ""}
                  onChange={(e) =>
                    setCreateForm((p) => ({
                      ...p,
                      bib_number: parseInt(e.target.value) || 0,
                    }))
                  }
                  placeholder="ej: 42"
                />
              </div>
              <div>
                <Label>Checkpoint</Label>
                <Select
                  value={createForm.checkpoint_id}
                  onValueChange={(v) =>
                    setCreateForm((p) => ({ ...p, checkpoint_id: v }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar checkpoint" />
                  </SelectTrigger>
                  <SelectContent>
                    {checkpoints?.map((cp) => (
                      <SelectItem key={cp.checkpoint_id} value={cp.checkpoint_id}>
                        {cp.name} ({cp.checkpoint_id})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Timestamp</Label>
                <Input
                  type="datetime-local"
                  value={createForm.ts}
                  onChange={(e) =>
                    setCreateForm((p) => ({ ...p, ts: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>Status</Label>
                <Select
                  value={createForm.status}
                  onValueChange={(v) =>
                    setCreateForm((p) => ({ ...p, status: v }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ok">OK</SelectItem>
                    <SelectItem value="needs_review">Pendiente de revision</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Nota (opcional)</Label>
                <Input
                  value={createForm.note}
                  onChange={(e) =>
                    setCreateForm((p) => ({ ...p, note: e.target.value }))
                  }
                  placeholder="Nota opcional..."
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" onClick={() => setCreateOpen(false)}>
                  Cancelar
                </Button>
                <Button
                  onClick={handleCreateEvent}
                  disabled={
                    createEvent.isPending ||
                    !createForm.bib_number ||
                    !createForm.checkpoint_id
                  }
                  className="bg-[#1d2f79] hover:bg-[#1d2f79]/90"
                >
                  {createEvent.isPending ? "Creando..." : "Crear"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los status</SelectItem>
            <SelectItem value="ok">OK</SelectItem>
            <SelectItem value="needs_review">Pendientes</SelectItem>
            <SelectItem value="rejected">Rechazados</SelectItem>
          </SelectContent>
        </Select>
        <Input
          placeholder="Checkpoint ID..."
          value={checkpointFilter}
          onChange={(e) => setCheckpointFilter(e.target.value)}
          className="w-full sm:w-[180px]"
        />
        <Input
          type="number"
          placeholder="Dorsal..."
          value={bibFilter}
          onChange={(e) => setBibFilter(e.target.value)}
          className="w-full sm:w-[140px]"
        />
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="flex animate-pulse gap-4 p-4">
                <div className="h-20 w-20 rounded-lg bg-muted" />
                <div className="flex-1 space-y-3">
                  <div className="h-4 w-1/3 rounded bg-muted" />
                  <div className="h-4 w-1/2 rounded bg-muted" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : events && events.length > 0 ? (
        <div className="space-y-3">
          {events.map((event) => (
            <Card key={event.id}>
              <CardContent className="p-4">
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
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

                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-muted-foreground">
                        ID: {event.id}
                      </span>
                      <Badge variant="outline">{event.checkpoint_id}</Badge>
                      <Badge className={statusBadgeColor(event.status)}>
                        {event.status}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-4 text-sm flex-wrap">
                      {event.bib_number_pred !== null && (
                        <span>
                          Pred:{" "}
                          <span className="font-mono font-bold text-[#d85714]">
                            #{event.bib_number_pred}
                          </span>
                        </span>
                      )}
                      {event.bib_number_real !== null && (
                        <span>
                          Real:{" "}
                          <span className="font-mono font-bold text-green-600">
                            #{event.bib_number_real}
                          </span>
                        </span>
                      )}
                      {event.conf !== null && (
                        <span>
                          Conf:{" "}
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
                    </div>

                    <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
                      <Input
                        type="datetime-local"
                        step="1"
                        className="w-52 h-7 text-xs"
                        value={tsInputs[event.id] ?? toLocalDatetime(event.ts)}
                        onChange={(e) =>
                          setTsInputs((prev) => ({
                            ...prev,
                            [event.id]: e.target.value,
                          }))
                        }
                      />
                      {tsInputs[event.id] && tsInputs[event.id] !== toLocalDatetime(event.ts) && (
                        <button
                          onClick={() => {
                            updateEvent.mutate({
                              eventId: event.id,
                              body: { ts: new Date(tsInputs[event.id]).toISOString() },
                            }, {
                              onSuccess: () => setTsInputs((prev) => {
                                const next = { ...prev };
                                delete next[event.id];
                                return next;
                              }),
                            });
                          }}
                          disabled={updateEvent.isPending}
                          className="rounded-md bg-[#1d2f79] px-2 py-0.5 text-xs font-medium text-white hover:bg-[#1d2f79]/90 disabled:opacity-50 transition-colors"
                        >
                          Guardar
                        </button>
                      )}
                      {event.note && (
                        <span className="italic">{event.note}</span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 pt-1 flex-wrap">
                      <Input
                        type="number"
                        placeholder="Dorsal correcto"
                        className="w-36 h-8 text-sm"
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
                        className="flex items-center gap-1 rounded-md bg-green-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-green-700 disabled:opacity-50 transition-colors"
                      >
                        <CheckCircle className="h-3.5 w-3.5" />
                        Aprobar
                      </button>
                      <button
                        onClick={() => handleReject(event.id)}
                        disabled={updateEvent.isPending}
                        className="flex items-center gap-1 rounded-md bg-[#ce1d1a] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#ce1d1a]/90 disabled:opacity-50 transition-colors"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Rechazar
                      </button>
                      <button
                        onClick={() => handleDelete(event.id)}
                        disabled={deleteEvent.isPending}
                        className="flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1 text-xs font-medium text-[#ce1d1a] hover:bg-red-50 disabled:opacity-50 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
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
          <CardContent className="flex h-48 items-center justify-center p-4 text-muted-foreground">
            No se encontraron eventos con los filtros seleccionados
          </CardContent>
        </Card>
      )}
    </div>
  );
}
