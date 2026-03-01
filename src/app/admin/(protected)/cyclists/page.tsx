"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useAdminCyclists, useCreateCyclist, useUpdateCyclist } from "@/hooks/use-admin-api";
import { CsvImportDialog } from "@/components/csv-import-dialog";
import { STATUS_LABELS } from "@/lib/constants";
import { Plus, Pencil, Download } from "lucide-react";
import { exportCyclists } from "@/lib/api";
import type { Cyclist } from "@/lib/schemas";

function toLocalDatetime(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function nowLocalDatetime(): string {
  return toLocalDatetime(new Date().toISOString());
}

function formatHoraLlegada(iso: string | null | undefined): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "-";
  const base = d.toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const ms = d.getMilliseconds();
  return ms > 0 ? `${base}.${ms.toString().padStart(3, "0")}` : base;
}

export default function AdminCyclistsPage() {
  const [search, setSearch] = useState("");
  const [circuito, setCircuito] = useState("all");
  const [categoria, setCategoria] = useState("all");

  // Create dialog state
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    numero: 0,
    nombre: "",
    apellido: "",
    circuito: "",
    genero: "",
    hora_salida: "",
    categoria: "",
    localidad: "",
    status: "en_carrera",
    hora_llegada: "",
  });

  // Edit dialog state
  const [editing, setEditing] = useState<Cyclist | null>(null);
  const [editForm, setEditForm] = useState<Partial<Cyclist> & { hora_llegada_local?: string }>({});

  const { data: cyclists, isLoading } = useAdminCyclists({
    ...(search && { q: search }),
    ...(circuito !== "all" && { circuito }),
    ...(categoria !== "all" && { categoria }),
  });

  const createCyclist = useCreateCyclist();
  const updateCyclist = useUpdateCyclist();

  const uniqueCircuitos = Array.from(new Set(cyclists?.map((c) => c.circuito) ?? []));
  const uniqueCategorias = Array.from(new Set(cyclists?.map((c) => c.categoria) ?? []));

  const handleCreate = () => {
    const body: Record<string, unknown> = {
      numero: createForm.numero,
      nombre: createForm.nombre,
      apellido: createForm.apellido,
      circuito: createForm.circuito,
      genero: createForm.genero,
      hora_salida: createForm.hora_salida,
      categoria: createForm.categoria,
      localidad: createForm.localidad,
      status: createForm.status,
    };
    if (createForm.status === "llego" && createForm.hora_llegada) {
      body.hora_llegada = new Date(createForm.hora_llegada).toISOString();
    }
    createCyclist.mutate(body as Parameters<typeof createCyclist.mutate>[0], {
      onSuccess: () => {
        setCreateOpen(false);
        setCreateForm({
          numero: 0,
          nombre: "",
          apellido: "",
          circuito: "",
          genero: "",
          hora_salida: "",
          categoria: "",
          localidad: "",
          status: "en_carrera",
          hora_llegada: "",
        });
      },
    });
  };

  const openEdit = (cyclist: Cyclist) => {
    setEditing(cyclist);
    setEditForm({
      nombre: cyclist.nombre,
      apellido: cyclist.apellido,
      circuito: cyclist.circuito,
      genero: cyclist.genero,
      categoria: cyclist.categoria,
      localidad: cyclist.localidad,
      status: cyclist.status,
      hora_salida: cyclist.hora_salida,
      hora_llegada_local: toLocalDatetime(cyclist.hora_llegada),
    });
  };

  const handleSave = () => {
    if (!editing) return;
    const { hora_llegada_local, ...rest } = editForm;
    const body: Record<string, unknown> = { ...rest };
    if (editForm.status === "llego" && hora_llegada_local) {
      body.hora_llegada = new Date(hora_llegada_local).toISOString();
    } else if (editForm.status !== "llego") {
      body.hora_llegada = null;
    }
    updateCyclist.mutate(
      { cyclistId: editing.id, body: body as Partial<Omit<Cyclist, "id">> },
      { onSuccess: () => setEditing(null) }
    );
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "en_carrera": return "bg-blue-100 text-blue-800";
      case "llego": return "bg-green-100 text-green-800";
      case "abandono": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const statusLabel = (status: string) => STATUS_LABELS[status] ?? status;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-2xl font-bold text-[#1d2f79]">Ciclistas</h2>
        <div className="flex items-center gap-2">
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-[#1d2f79] hover:bg-[#1d2f79]/90">
                <Plus className="mr-2 h-4 w-4" />
                Nuevo Ciclista
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nuevo Ciclista</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-2">
                <div>
                  <Label>Dorsal (numero)</Label>
                  <Input
                    type="number"
                    value={createForm.numero || ""}
                    onChange={(e) =>
                      setCreateForm((p) => ({ ...p, numero: parseInt(e.target.value) || 0 }))
                    }
                    placeholder="ej: 42"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Nombre</Label>
                    <Input
                      value={createForm.nombre}
                      onChange={(e) =>
                        setCreateForm((p) => ({ ...p, nombre: e.target.value }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Apellido</Label>
                    <Input
                      value={createForm.apellido}
                      onChange={(e) =>
                        setCreateForm((p) => ({ ...p, apellido: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Circuito</Label>
                    <Input
                      value={createForm.circuito}
                      onChange={(e) =>
                        setCreateForm((p) => ({ ...p, circuito: e.target.value }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Categoria</Label>
                    <Input
                      value={createForm.categoria}
                      onChange={(e) =>
                        setCreateForm((p) => ({ ...p, categoria: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Genero</Label>
                    <Input
                      value={createForm.genero}
                      onChange={(e) =>
                        setCreateForm((p) => ({ ...p, genero: e.target.value }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Localidad</Label>
                    <Input
                      value={createForm.localidad}
                      onChange={(e) =>
                        setCreateForm((p) => ({ ...p, localidad: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Status</Label>
                    <Select
                      value={createForm.status}
                      onValueChange={(v) => {
                        setCreateForm((p) => ({
                          ...p,
                          status: v,
                          hora_llegada: v === "llego" ? (p.hora_llegada || nowLocalDatetime()) : "",
                        }));
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en_carrera">En Carrera</SelectItem>
                        <SelectItem value="llego">Finalizo</SelectItem>
                        <SelectItem value="abandono">Abandono</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Hora Salida</Label>
                    <Input
                      value={createForm.hora_salida}
                      onChange={(e) =>
                        setCreateForm((p) => ({ ...p, hora_salida: e.target.value }))
                      }
                    />
                  </div>
                </div>
                {createForm.status === "llego" && (
                  <div>
                    <Label>Hora de Llegada</Label>
                    <Input
                      type="datetime-local"
                      value={createForm.hora_llegada}
                      onChange={(e) =>
                        setCreateForm((p) => ({ ...p, hora_llegada: e.target.value }))
                      }
                    />
                  </div>
                )}
                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" onClick={() => setCreateOpen(false)}>
                    Cancelar
                  </Button>
                  <Button
                    onClick={handleCreate}
                    disabled={createCyclist.isPending || !createForm.numero || !createForm.nombre}
                    className="bg-[#1d2f79] hover:bg-[#1d2f79]/90"
                  >
                    {createCyclist.isPending ? "Creando..." : "Crear"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          <CsvImportDialog />
          <Button
            size="sm"
            variant="outline"
            onClick={() => exportCyclists({
              ...(circuito !== "all" && { circuito }),
              ...(categoria !== "all" && { categoria }),
            })}
          >
            <Download className="mr-2 h-4 w-4" />
            Exportar CSV
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Input
          placeholder="Buscar nombre o numero..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-[220px]"
        />
        <Select value={circuito} onValueChange={setCircuito}>
          <SelectTrigger className="w-full sm:w-[160px]">
            <SelectValue placeholder="Circuito" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {uniqueCircuitos.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={categoria} onValueChange={setCategoria}>
          <SelectTrigger className="w-full sm:w-[160px]">
            <SelectValue placeholder="Categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            {uniqueCategorias.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">
              Cargando ciclistas...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">#</TableHead>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Circuito</TableHead>
                    <TableHead>Categoria</TableHead>
                    <TableHead>Genero</TableHead>
                    <TableHead>Localidad</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Llegada</TableHead>
                    <TableHead className="w-12" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cyclists && cyclists.length > 0 ? (
                    cyclists.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="font-mono font-bold text-[#d85714]">
                          {c.numero}
                        </TableCell>
                        <TableCell className="font-medium">
                          {c.nombre} {c.apellido}
                        </TableCell>
                        <TableCell>{c.circuito}</TableCell>
                        <TableCell>{c.categoria}</TableCell>
                        <TableCell>{c.genero}</TableCell>
                        <TableCell>{c.localidad}</TableCell>
                        <TableCell>
                          <Badge className={statusColor(c.status)}>
                            {statusLabel(c.status)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatHoraLlegada(c.hora_llegada)}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEdit(c)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                        No se encontraron ciclistas
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!editing} onOpenChange={(v) => !v && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Editar ciclista #{editing?.numero}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Nombre</Label>
                <Input
                  value={editForm.nombre ?? ""}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, nombre: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>Apellido</Label>
                <Input
                  value={editForm.apellido ?? ""}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, apellido: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Circuito</Label>
                <Input
                  value={editForm.circuito ?? ""}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, circuito: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>Categoria</Label>
                <Input
                  value={editForm.categoria ?? ""}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, categoria: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Genero</Label>
                <Input
                  value={editForm.genero ?? ""}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, genero: e.target.value }))
                  }
                />
              </div>
              <div>
                <Label>Localidad</Label>
                <Input
                  value={editForm.localidad ?? ""}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, localidad: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Status</Label>
                <Select
                  value={editForm.status ?? "en_carrera"}
                  onValueChange={(v) => {
                    setEditForm((p) => ({
                      ...p,
                      status: v,
                      hora_llegada_local: v === "llego"
                        ? (p.hora_llegada_local || nowLocalDatetime())
                        : "",
                    }));
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en_carrera">En Carrera</SelectItem>
                    <SelectItem value="llego">Finalizo</SelectItem>
                    <SelectItem value="abandono">Abandono</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Hora Salida</Label>
                <Input
                  value={editForm.hora_salida ?? ""}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, hora_salida: e.target.value }))
                  }
                />
              </div>
            </div>
            {editForm.status === "llego" && (
              <div>
                <Label>Hora de Llegada</Label>
                <Input
                  type="datetime-local"
                  value={editForm.hora_llegada_local ?? ""}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, hora_llegada_local: e.target.value }))
                  }
                />
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setEditing(null)}>
                Cancelar
              </Button>
              <Button
                onClick={handleSave}
                disabled={updateCyclist.isPending}
                className="bg-[#1d2f79] hover:bg-[#1d2f79]/90"
              >
                {updateCyclist.isPending ? "Guardando..." : "Guardar"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
