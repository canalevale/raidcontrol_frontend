"use client";

import axios from "axios";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  useAdminCheckpoints,
  useCreateCheckpoint,
  useUpdateCheckpoint,
  useDeleteCheckpoint,
} from "@/hooks/use-admin-api";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import type { AdminCheckpoint } from "@/lib/schemas";

interface DistanceRow {
  circuito: string;
  km: number;
}

function distancesToRows(distances: Record<string, number>): DistanceRow[] {
  return Object.entries(distances).map(([circuito, km]) => ({ circuito, km }));
}

function rowsToDistances(rows: DistanceRow[]): Record<string, number> {
  const result: Record<string, number> = {};
  for (const row of rows) {
    if (row.circuito.trim()) {
      result[row.circuito.trim()] = row.km;
    }
  }
  return result;
}

function formatDistances(distances: Record<string, number>): string {
  const entries = Object.entries(distances);
  if (entries.length === 0) return "-";
  return entries.map(([c, km]) => `${c}: ${km} km`).join(", ");
}

export default function AdminCheckpointsPage() {
  const { data: checkpoints, isLoading } = useAdminCheckpoints();
  const createCheckpoint = useCreateCheckpoint();
  const updateCheckpoint = useUpdateCheckpoint();
  const deleteCheckpoint = useDeleteCheckpoint();

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    checkpoint_id: "",
    name: "",
    ordering: 0,
    is_meta: false,
  });
  const [createDistances, setCreateDistances] = useState<DistanceRow[]>([
    { circuito: "", km: 0 },
  ]);

  const [editing, setEditing] = useState<AdminCheckpoint | null>(null);
  const [editForm, setEditForm] = useState({ name: "", ordering: 0, is_meta: false });
  const [editDistances, setEditDistances] = useState<DistanceRow[]>([]);

  const handleCreate = () => {
    createCheckpoint.mutate(
      {
        ...createForm,
        distances: rowsToDistances(createDistances),
      },
      {
        onSuccess: () => {
          setCreateOpen(false);
          setCreateForm({ checkpoint_id: "", name: "", ordering: 0, is_meta: false });
          setCreateDistances([{ circuito: "", km: 0 }]);
        },
      }
    );
  };

  const openEdit = (cp: AdminCheckpoint) => {
    setEditing(cp);
    setEditForm({ name: cp.name, ordering: cp.ordering, is_meta: cp.is_meta });
    const rows = distancesToRows(cp.distances);
    setEditDistances(rows.length > 0 ? rows : [{ circuito: "", km: 0 }]);
  };

  const handleUpdate = () => {
    if (!editing) return;
    updateCheckpoint.mutate(
      {
        id: editing.checkpoint_id,
        body: { ...editForm, distances: rowsToDistances(editDistances) },
      },
      { onSuccess: () => setEditing(null) }
    );
  };

  const handleDelete = (checkpointId: string) => {
    if (confirm("Eliminar este checkpoint?")) {
      deleteCheckpoint.mutate(checkpointId, {
        onError: (error: unknown) => {
          const detail =
            axios.isAxiosError(error) && error.response?.data?.detail;
          alert(detail || "No se pudo eliminar el checkpoint");
        },
      });
    }
  };

  const updateDistanceRow = (
    rows: DistanceRow[],
    setRows: (rows: DistanceRow[]) => void,
    index: number,
    field: "circuito" | "km",
    value: string | number
  ) => {
    const updated = [...rows];
    if (field === "circuito") {
      updated[index] = { ...updated[index], circuito: value as string };
    } else {
      updated[index] = { ...updated[index], km: value as number };
    }
    setRows(updated);
  };

  const addDistanceRow = (
    rows: DistanceRow[],
    setRows: (rows: DistanceRow[]) => void
  ) => {
    setRows([...rows, { circuito: "", km: 0 }]);
  };

  const removeDistanceRow = (
    rows: DistanceRow[],
    setRows: (rows: DistanceRow[]) => void,
    index: number
  ) => {
    if (rows.length <= 1) return;
    setRows(rows.filter((_, i) => i !== index));
  };

  const renderDistanceRows = (
    rows: DistanceRow[],
    setRows: (rows: DistanceRow[]) => void
  ) => (
    <div className="space-y-2">
      <Label>Distancias por circuito</Label>
      {rows.map((row, i) => (
        <div key={i} className="flex items-center gap-2">
          <Input
            placeholder="Circuito (ej: 42K)"
            value={row.circuito}
            onChange={(e) =>
              updateDistanceRow(rows, setRows, i, "circuito", e.target.value)
            }
            className="flex-1"
          />
          <Input
            type="number"
            step="0.1"
            placeholder="km"
            value={row.km}
            onChange={(e) =>
              updateDistanceRow(
                rows,
                setRows,
                i,
                "km",
                parseFloat(e.target.value) || 0
              )
            }
            className="w-24"
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => removeDistanceRow(rows, setRows, i)}
            disabled={rows.length <= 1}
            className="shrink-0 text-muted-foreground hover:text-[#ce1d1a]"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => addDistanceRow(rows, setRows)}
      >
        <Plus className="mr-1 h-3 w-3" />
        Agregar circuito
      </Button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-[#1d2f79]">
          Puestos de Control
        </h2>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-[#1d2f79] hover:bg-[#1d2f79]/90">
              <Plus className="mr-2 h-4 w-4" />
              Nuevo
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nuevo Checkpoint</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-2">
              <div>
                <Label>ID del Checkpoint</Label>
                <Input
                  value={createForm.checkpoint_id}
                  onChange={(e) =>
                    setCreateForm((p) => ({
                      ...p,
                      checkpoint_id: e.target.value,
                    }))
                  }
                  placeholder="ej: pc1"
                />
              </div>
              <div>
                <Label>Nombre</Label>
                <Input
                  value={createForm.name}
                  onChange={(e) =>
                    setCreateForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="ej: Puesto de Control 1"
                />
              </div>
              <div>
                <Label>Orden</Label>
                <Input
                  type="number"
                  value={createForm.ordering}
                  onChange={(e) =>
                    setCreateForm((p) => ({
                      ...p,
                      ordering: parseInt(e.target.value) || 0,
                    }))
                  }
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="create-is-meta"
                  checked={createForm.is_meta}
                  onChange={(e) =>
                    setCreateForm((p) => ({ ...p, is_meta: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-gray-300"
                />
                <Label htmlFor="create-is-meta">Es meta (linea de llegada)</Label>
              </div>
              {renderDistanceRows(createDistances, setCreateDistances)}
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setCreateOpen(false)}
                >
                  Cancelar
                </Button>
                <Button
                  onClick={handleCreate}
                  disabled={
                    createCheckpoint.isPending ||
                    !createForm.checkpoint_id ||
                    !createForm.name
                  }
                  className="bg-[#1d2f79] hover:bg-[#1d2f79]/90"
                >
                  {createCheckpoint.isPending ? "Creando..." : "Crear"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">
              Cargando checkpoints...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Nombre</TableHead>
                    <TableHead className="w-24">Orden</TableHead>
                    <TableHead>Distancias</TableHead>
                    <TableHead className="w-20">Meta</TableHead>
                    <TableHead className="w-24" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {checkpoints && checkpoints.length > 0 ? (
                    checkpoints.map((cp) => (
                      <TableRow key={cp.id}>
                        <TableCell className="font-mono text-sm">
                          {cp.checkpoint_id}
                        </TableCell>
                        <TableCell className="font-medium">
                          {cp.name}
                        </TableCell>
                        <TableCell>{cp.ordering}</TableCell>
                        <TableCell className="text-sm">
                          {formatDistances(cp.distances)}
                        </TableCell>
                        <TableCell>
                          {cp.is_meta && (
                            <Badge className="bg-green-100 text-green-800">
                              Meta
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEdit(cp)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(cp.checkpoint_id)}
                              className="text-[#ce1d1a] hover:text-[#ce1d1a]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="h-24 text-center text-muted-foreground"
                      >
                        No hay checkpoints configurados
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
            <DialogTitle>Editar {editing?.checkpoint_id}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div>
              <Label>Nombre</Label>
              <Input
                value={editForm.name}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, name: e.target.value }))
                }
              />
            </div>
            <div>
              <Label>Orden</Label>
              <Input
                type="number"
                value={editForm.ordering}
                onChange={(e) =>
                  setEditForm((p) => ({
                    ...p,
                    ordering: parseInt(e.target.value) || 0,
                  }))
                }
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="edit-is-meta"
                checked={editForm.is_meta}
                onChange={(e) =>
                  setEditForm((p) => ({ ...p, is_meta: e.target.checked }))
                }
                className="h-4 w-4 rounded border-gray-300"
              />
              <Label htmlFor="edit-is-meta">Es meta (linea de llegada)</Label>
            </div>
            {renderDistanceRows(editDistances, setEditDistances)}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditing(null)}>
                Cancelar
              </Button>
              <Button
                onClick={handleUpdate}
                disabled={updateCheckpoint.isPending}
                className="bg-[#1d2f79] hover:bg-[#1d2f79]/90"
              >
                {updateCheckpoint.isPending ? "Guardando..." : "Guardar"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
