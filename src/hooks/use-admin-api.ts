"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchAdminDashboard,
  fetchAdminEvents,
  createAdminEvent,
  updateAdminEvent,
  deleteAdminEvent,
  fetchAdminCyclists,
  createAdminCyclist,
  updateAdminCyclist,
  importCyclists,
  fetchAdminCheckpoints,
  createAdminCheckpoint,
  updateAdminCheckpoint,
  deleteAdminCheckpoint,
  fetchAdminDevices,
  createAdminDevice,
  updateAdminDevice,
  deleteAdminDevice,
  fetchAdminCategories,
  fetchAdminSettings,
  fetchAdminRaceSettings,
  updateAdminRaceSettings,
} from "@/lib/api";
import type { Cyclist } from "@/lib/schemas";

// --- Dashboard ---

export function useAdminDashboard() {
  return useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: fetchAdminDashboard,
    refetchInterval: 30000,
  });
}

// --- Events ---

export function useAdminEvents(params?: {
  needs_review?: boolean;
  status?: string;
  checkpoint_id?: string;
  bib_number?: number;
  has_image?: boolean;
  min_conf?: number;
  limit?: number;
  skip?: number;
}) {
  return useQuery({
    queryKey: ["admin-events", params],
    queryFn: () => fetchAdminEvents(params),
    refetchInterval: 15000,
  });
}

export function useCreateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      bib_number: number;
      checkpoint_id: string;
      ts?: string;
      status?: string;
      note?: string;
    }) => createAdminEvent(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-events"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });
}

export function useUpdateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      eventId,
      body,
    }: {
      eventId: number;
      body: { bib_number_real?: number; status?: string; note?: string; ts?: string };
    }) => updateAdminEvent(eventId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-events"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (eventId: number) => deleteAdminEvent(eventId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-events"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });
}

// --- Cyclists ---

export function useAdminCyclists(params?: {
  q?: string;
  circuito?: string;
  genero?: string;
  categoria?: string;
  status?: string;
}) {
  return useQuery({
    queryKey: ["admin-cyclists", params],
    queryFn: () => fetchAdminCyclists(params),
  });
}

export function useCreateCyclist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      numero: number;
      nombre: string;
      apellido: string;
      circuito?: string;
      genero?: string;
      hora_salida?: string;
      categoria?: string;
      localidad?: string;
      status?: string;
      hora_llegada?: string | null;
    }) => createAdminCyclist(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-cyclists"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });
}

export function useUpdateCyclist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      cyclistId,
      body,
    }: {
      cyclistId: number;
      body: Partial<Omit<Cyclist, "id">>;
    }) => updateAdminCyclist(cyclistId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-cyclists"] });
    },
  });
}

export function useImportCyclists() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ file, mode }: { file: File; mode: string }) =>
      importCyclists(file, mode),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-cyclists"] });
      queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
    },
  });
}

// --- Checkpoints ---

export function useAdminCheckpoints() {
  return useQuery({
    queryKey: ["admin-checkpoints"],
    queryFn: fetchAdminCheckpoints,
  });
}

export function useCreateCheckpoint() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      checkpoint_id: string;
      name: string;
      ordering?: number;
      distances?: Record<string, number>;
      is_meta?: boolean;
    }) => createAdminCheckpoint(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-checkpoints"] });
    },
  });
}

export function useUpdateCheckpoint() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string;
      body: { name?: string; ordering?: number; distances?: Record<string, number>; is_meta?: boolean };
    }) => updateAdminCheckpoint(id, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-checkpoints"] });
    },
  });
}

export function useDeleteCheckpoint() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteAdminCheckpoint(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-checkpoints"] });
    },
  });
}

// --- Devices ---

export function useAdminDevices() {
  return useQuery({
    queryKey: ["admin-devices"],
    queryFn: fetchAdminDevices,
    refetchInterval: 30000,
  });
}

export function useCreateDevice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAdminDevice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-devices"] });
    },
  });
}

export function useUpdateDevice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      deviceId,
      body,
    }: {
      deviceId: string;
      body: { name?: string; checkpoint_id?: string | null; is_active?: boolean };
    }) => updateAdminDevice(deviceId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-devices"] });
    },
  });
}

export function useDeleteDevice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAdminDevice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-devices"] });
    },
  });
}

// --- Categories ---

export function useAdminCategories() {
  return useQuery({
    queryKey: ["admin-categories"],
    queryFn: fetchAdminCategories,
  });
}

// --- Settings ---

export function useAdminSettings() {
  return useQuery({
    queryKey: ["admin-settings"],
    queryFn: fetchAdminSettings,
    staleTime: 60000,
  });
}

// --- Race Settings ---

export function useAdminRaceSettings() {
  return useQuery({
    queryKey: ["admin-race-settings"],
    queryFn: fetchAdminRaceSettings,
  });
}

export function useUpdateRaceSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateAdminRaceSettings,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-race-settings"] });
    },
  });
}
