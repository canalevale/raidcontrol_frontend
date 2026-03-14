import axios from "axios";
import { API_BASE } from "./constants";
import { z } from "zod";
import {
  PublicStatsSchema,
  PublicFeedResponseSchema,
  LeaderboardResponseSchema,
  FiltersResponseSchema,
  CyclistSearchResponseSchema,
  PublicCyclistDetailSchema,
  AdminEventSchema,
  DashboardStatsSchema,
  CyclistSchema,
  ImportResponseSchema,
  AdminCheckpointSchema,
  DeviceSchema,
  CategorySummarySchema,
  type PublicStats,
  type PublicEvent,
  type LeaderboardResponse,
  type FiltersResponse,
  type CyclistSearchResponse,
  type PublicCyclistDetail,
  type AdminEvent,
  type DashboardStats,
  type Cyclist,
  type ImportResponse,
  type AdminCheckpoint,
  type Device,
  type CategorySummary,
} from "./schemas";

const client = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

// Interceptor: si cualquier request admin devuelve 401, limpiar token y redirigir a login
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.status === 401 &&
      typeof window !== "undefined" &&
      !error.config?.url?.includes("/auth/login")
    ) {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_token_expires");
      window.location.href = "/admin/login";
    }
    return Promise.reject(error);
  }
);

export interface StatsParams {
  circuito?: string;
  categoria?: string;
  genero?: string;
}

export interface FeedParams {
  checkpoint_id?: string;
  category?: string;
  distance_label?: string;
  genero?: string;
  q?: string;
  limit?: number;
  since?: string;
}

export interface LeaderboardParams {
  checkpoint_id: string;
  circuito?: string;
  categoria?: string;
  genero?: string;
  limit?: number;
}

function cleanParams(params: object) {
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      cleaned[key] = value;
    }
  }
  return cleaned;
}

export async function fetchStats(params?: StatsParams): Promise<PublicStats> {
  const { data } = await client.get("/api/v1/public/stats", {
    params: cleanParams(params ?? {}),
  });
  return PublicStatsSchema.parse(data);
}

export async function fetchFeed(params?: FeedParams): Promise<PublicEvent[]> {
  const { data } = await client.get("/api/v1/public/feed", {
    params: cleanParams(params ?? {}),
  });
  return PublicFeedResponseSchema.parse(data).events;
}

export async function fetchLeaderboard(
  params: LeaderboardParams
): Promise<LeaderboardResponse> {
  const { data } = await client.get("/api/v1/public/leaderboard", {
    params: cleanParams(params),
  });
  return LeaderboardResponseSchema.parse(data);
}

export async function fetchFilters(): Promise<FiltersResponse> {
  const { data } = await client.get("/api/v1/public/filters");
  return FiltersResponseSchema.parse(data);
}

export async function searchCyclists(q: string): Promise<CyclistSearchResponse> {
  const { data } = await client.get("/api/v1/public/cyclists/search", { params: { q } });
  return CyclistSearchResponseSchema.parse(data);
}

export async function fetchCyclistByNumber(numero: number): Promise<PublicCyclistDetail> {
  const { data } = await client.get(`/api/v1/public/cyclists/${numero}`);
  return PublicCyclistDetailSchema.parse(data);
}

/**
 * Resolve an image_url from the API response.
 * Absolute URLs (CDN/Spaces) are used directly.
 * Relative paths (local fallback) are prefixed with API_BASE.
 */
export function resolveImageUrl(imageUrl: string): string {
  if (imageUrl.startsWith("http")) return imageUrl;
  return `${API_BASE}${imageUrl}`;
}

// === Admin API ===

function getAuthHeaders(): Record<string, string> {
  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("admin_token")
      : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function adminLogin(
  username: string,
  password: string
): Promise<{ access_token: string; expires_in: number }> {
  const { data } = await client.post("/api/v1/admin/auth/login", {
    username,
    password,
  });
  return data;
}

export async function fetchAdminDashboard(): Promise<DashboardStats> {
  const { data } = await client.get("/api/v1/admin/dashboard", {
    headers: getAuthHeaders(),
  });
  return DashboardStatsSchema.parse(data);
}

export async function createAdminEvent(body: {
  bib_number: number;
  checkpoint_id: string;
  ts?: string;
  status?: string;
  note?: string;
}): Promise<AdminEvent> {
  const { data } = await client.post("/api/v1/admin/events", body, {
    headers: getAuthHeaders(),
  });
  return AdminEventSchema.parse(data);
}

export async function fetchAdminEvents(params?: {
  needs_review?: boolean;
  status?: string;
  checkpoint_id?: string;
  bib_number?: number;
  has_image?: boolean;
  min_conf?: number;
  limit?: number;
  skip?: number;
}): Promise<AdminEvent[]> {
  const { data } = await client.get("/api/v1/admin/events", {
    params,
    headers: getAuthHeaders(),
  });
  return z.array(AdminEventSchema).parse(data);
}

export async function updateAdminEvent(
  eventId: number,
  body: { bib_number_real?: number; status?: string; note?: string; ts?: string }
): Promise<AdminEvent> {
  const { data } = await client.patch(
    `/api/v1/admin/events/${eventId}`,
    body,
    { headers: getAuthHeaders() }
  );
  return AdminEventSchema.parse(data);
}

export async function deleteAdminEvent(eventId: number): Promise<void> {
  await client.delete(`/api/v1/admin/events/${eventId}`, {
    headers: getAuthHeaders(),
  });
}

// --- Cyclists ---

export async function createAdminCyclist(body: {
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
}): Promise<Cyclist> {
  const { data } = await client.post("/api/v1/admin/cyclists", body, {
    headers: getAuthHeaders(),
  });
  return CyclistSchema.parse(data);
}

export async function fetchAdminCyclists(params?: {
  q?: string;
  circuito?: string;
  genero?: string;
  categoria?: string;
  status?: string;
}): Promise<Cyclist[]> {
  const { data } = await client.get("/api/v1/admin/cyclists", {
    params: cleanParams(params ?? {}),
    headers: getAuthHeaders(),
  });
  return z.array(CyclistSchema).parse(data);
}

export async function updateAdminCyclist(
  cyclistId: number,
  body: Partial<Omit<Cyclist, "id">>
): Promise<Cyclist> {
  const { data } = await client.patch(
    `/api/v1/admin/cyclists/${cyclistId}`,
    body,
    { headers: getAuthHeaders() }
  );
  return CyclistSchema.parse(data);
}

export async function importCyclists(
  file: File,
  mode: string
): Promise<ImportResponse> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("mode", mode);
  const { data } = await client.post("/api/v1/admin/cyclists/import", formData, {
    headers: {
      ...getAuthHeaders(),
      "Content-Type": "multipart/form-data",
    },
  });
  return ImportResponseSchema.parse(data);
}



export async function exportCyclists(params?: {
  circuito?: string;
  genero?: string;
  categoria?: string;
  status?: string;
}): Promise<void> {
  const { data } = await client.get("/api/v1/admin/cyclists/export", {
    headers: getAuthHeaders(),
    responseType: "blob",
    params: cleanParams(params ?? {}),
  });
  const url = window.URL.createObjectURL(data);
  const a = document.createElement("a");
  a.href = url;
  a.download = "ciclistas.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

// --- Checkpoints ---

export async function fetchAdminCheckpoints(): Promise<AdminCheckpoint[]> {
  const { data } = await client.get("/api/v1/admin/checkpoints", {
    headers: getAuthHeaders(),
  });
  return z.array(AdminCheckpointSchema).parse(data);
}

export async function createAdminCheckpoint(body: {
  checkpoint_id: string;
  name: string;
  ordering?: number;
  distances?: Record<string, number>;
  is_meta?: boolean;
}): Promise<AdminCheckpoint> {
  const { data } = await client.post("/api/v1/admin/checkpoints", body, {
    headers: getAuthHeaders(),
  });
  return AdminCheckpointSchema.parse(data);
}

export async function updateAdminCheckpoint(
  checkpointId: string,
  body: { name?: string; ordering?: number; distances?: Record<string, number>; is_meta?: boolean }
): Promise<AdminCheckpoint> {
  const { data } = await client.patch(
    `/api/v1/admin/checkpoints/${checkpointId}`,
    body,
    { headers: getAuthHeaders() }
  );
  return AdminCheckpointSchema.parse(data);
}

export async function deleteAdminCheckpoint(checkpointId: string): Promise<void> {
  await client.delete(`/api/v1/admin/checkpoints/${checkpointId}`, {
    headers: getAuthHeaders(),
  });
}

// --- Devices ---

export async function fetchAdminDevices(): Promise<Device[]> {
  const { data } = await client.get("/api/v1/admin/devices", {
    headers: getAuthHeaders(),
  });
  return z.array(DeviceSchema).parse(data);
}

export async function createAdminDevice(body: {
  device_id: string;
  name?: string;
  checkpoint_id?: string | null;
  is_active?: boolean;
}): Promise<Device> {
  const { data } = await client.post("/api/v1/admin/devices", body, {
    headers: getAuthHeaders(),
  });
  return DeviceSchema.parse(data);
}

export async function updateAdminDevice(
  deviceId: string,
  body: { name?: string; checkpoint_id?: string | null; is_active?: boolean }
): Promise<Device> {
  const { data } = await client.patch(
    `/api/v1/admin/devices/${deviceId}`,
    body,
    { headers: getAuthHeaders() }
  );
  return DeviceSchema.parse(data);
}

export async function deleteAdminDevice(deviceId: string): Promise<void> {
  await client.delete(`/api/v1/admin/devices/${deviceId}`, {
    headers: getAuthHeaders(),
  });
}

// --- Categories ---

export async function fetchAdminCategories(): Promise<CategorySummary[]> {
  const { data } = await client.get("/api/v1/admin/categories", {
    headers: getAuthHeaders(),
  });
  return z.array(CategorySummarySchema).parse(data);
}

// --- Settings ---

export async function fetchAdminSettings(): Promise<Record<string, unknown>> {
  const { data } = await client.get("/api/v1/admin/settings", {
    headers: getAuthHeaders(),
  });
  return data;
}

// --- Race Settings ---

export async function fetchRaceSettings(): Promise<{
  race_start_time: string | null;
  countdown_active: boolean;
}> {
  const { data } = await client.get("/api/v1/public/race-settings");
  return data;
}

export async function fetchAdminRaceSettings(): Promise<{
  race_start_time: string | null;
}> {
  const { data } = await client.get("/api/v1/admin/race-settings", {
    headers: getAuthHeaders(),
  });
  return data;
}

export async function updateAdminRaceSettings(body: {
  race_start_time: string | null;
}): Promise<{ race_start_time: string | null }> {
  const { data } = await client.put("/api/v1/admin/race-settings", body, {
    headers: getAuthHeaders(),
  });
  return data;
}
