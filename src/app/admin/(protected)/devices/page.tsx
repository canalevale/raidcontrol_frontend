"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useAdminDevices,
  useCreateDevice,
  useUpdateDevice,
  useDeleteDevice,
  useAdminCheckpoints,
} from "@/hooks/use-admin-api";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { formatTimeAgo } from "@/lib/utils";
import type { Device } from "@/lib/schemas";

const NONE_VALUE = "__none__";

export default function AdminDevicesPage() {
  const { data: devices, isLoading } = useAdminDevices();
  const { data: checkpoints } = useAdminCheckpoints();
  const createDevice = useCreateDevice();
  const updateDevice = useUpdateDevice();
  const deleteDevice = useDeleteDevice();

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    device_id: "",
    name: "",
    checkpoint_id: "" as string,
    is_active: true,
  });

  const [editing, setEditing] = useState<Device | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    checkpoint_id: "" as string,
    is_active: true,
  });

  const handleCreate = () => {
    createDevice.mutate(
      {
        device_id: createForm.device_id,
        name: createForm.name || undefined,
        checkpoint_id: createForm.checkpoint_id || null,
        is_active: createForm.is_active,
      },
      {
        onSuccess: () => {
          setCreateOpen(false);
          setCreateForm({
            device_id: "",
            name: "",
            checkpoint_id: "",
            is_active: true,
          });
        },
      }
    );
  };

  const openEdit = (device: Device) => {
    setEditing(device);
    setEditForm({
      name: device.name,
      checkpoint_id: device.checkpoint_id ?? "",
      is_active: device.is_active,
    });
  };

  const handleUpdate = () => {
    if (!editing) return;
    updateDevice.mutate(
      {
        deviceId: editing.device_id,
        body: {
          name: editForm.name,
          checkpoint_id: editForm.checkpoint_id || null,
          is_active: editForm.is_active,
        },
      },
      { onSuccess: () => setEditing(null) }
    );
  };

  const handleDelete = (deviceId: string) => {
    if (confirm("Eliminar este dispositivo?")) {
      deleteDevice.mutate(deviceId);
    }
  };

  const getCheckpointName = (checkpointId: string | null) => {
    if (!checkpointId) return "-";
    const cp = checkpoints?.find((c) => c.checkpoint_id === checkpointId);
    return cp ? cp.name : checkpointId;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-[#1d2f79]">Dispositivos</h2>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="bg-[#1d2f79] hover:bg-[#1d2f79]/90">
              <Plus className="mr-2 h-4 w-4" />
              Nuevo
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nuevo Dispositivo</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-2">
              <div>
                <Label>Device ID</Label>
                <Input
                  value={createForm.device_id}
                  onChange={(e) =>
                    setCreateForm((p) => ({
                      ...p,
                      device_id: e.target.value,
                    }))
                  }
                  placeholder="ej: rpi-001"
                />
              </div>
              <div>
                <Label>Nombre</Label>
                <Input
                  value={createForm.name}
                  onChange={(e) =>
                    setCreateForm((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="ej: Raspberry Pi Puesto 1"
                />
              </div>
              <div>
                <Label>Checkpoint</Label>
                <Select
                  value={createForm.checkpoint_id || NONE_VALUE}
                  onValueChange={(v) =>
                    setCreateForm((p) => ({
                      ...p,
                      checkpoint_id: v === NONE_VALUE ? "" : v,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sin asignar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE_VALUE}>Sin asignar</SelectItem>
                    {checkpoints?.map((cp) => (
                      <SelectItem key={cp.checkpoint_id} value={cp.checkpoint_id}>
                        {cp.name} ({cp.checkpoint_id})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="create-active">Activo</Label>
                <input
                  id="create-active"
                  type="checkbox"
                  checked={createForm.is_active}
                  onChange={(e) =>
                    setCreateForm((p) => ({
                      ...p,
                      is_active: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-gray-300"
                />
              </div>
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
                    createDevice.isPending || !createForm.device_id
                  }
                  className="bg-[#1d2f79] hover:bg-[#1d2f79]/90"
                >
                  {createDevice.isPending ? "Creando..." : "Crear"}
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
              Cargando dispositivos...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Device ID</TableHead>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Checkpoint</TableHead>
                    <TableHead className="w-24">Activo</TableHead>
                    <TableHead className="w-28">Eventos</TableHead>
                    <TableHead className="w-44">Ultima actividad</TableHead>
                    <TableHead className="w-24" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {devices && devices.length > 0 ? (
                    devices.map((d) => (
                      <TableRow key={d.id}>
                        <TableCell className="font-mono text-sm font-medium">
                          {d.device_id}
                        </TableCell>
                        <TableCell>{d.name || "-"}</TableCell>
                        <TableCell>
                          {getCheckpointName(d.checkpoint_id)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              d.is_active
                                ? "bg-green-100 text-green-800"
                                : "bg-gray-100 text-gray-600"
                            }
                          >
                            {d.is_active ? "Si" : "No"}
                          </Badge>
                        </TableCell>
                        <TableCell>{d.event_count}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {d.last_seen ? formatTimeAgo(d.last_seen) : "-"}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEdit(d)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(d.device_id)}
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
                        colSpan={7}
                        className="h-24 text-center text-muted-foreground"
                      >
                        No hay dispositivos registrados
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
            <DialogTitle>Editar {editing?.device_id}</DialogTitle>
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
              <Label>Checkpoint</Label>
              <Select
                value={editForm.checkpoint_id || NONE_VALUE}
                onValueChange={(v) =>
                  setEditForm((p) => ({
                    ...p,
                    checkpoint_id: v === NONE_VALUE ? "" : v,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sin asignar" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE_VALUE}>Sin asignar</SelectItem>
                  {checkpoints?.map((cp) => (
                    <SelectItem key={cp.checkpoint_id} value={cp.checkpoint_id}>
                      {cp.name} ({cp.checkpoint_id})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="edit-active">Activo</Label>
              <input
                id="edit-active"
                type="checkbox"
                checked={editForm.is_active}
                onChange={(e) =>
                  setEditForm((p) => ({
                    ...p,
                    is_active: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded border-gray-300"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditing(null)}>
                Cancelar
              </Button>
              <Button
                onClick={handleUpdate}
                disabled={updateDevice.isPending}
                className="bg-[#1d2f79] hover:bg-[#1d2f79]/90"
              >
                {updateDevice.isPending ? "Guardando..." : "Guardar"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
