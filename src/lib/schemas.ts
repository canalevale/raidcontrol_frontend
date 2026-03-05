import { z } from "zod";

export const PublicEventSchema = z.object({
  id: z.number(),
  ts: z.string(),
  checkpoint_id: z.string(),
  device_id: z.string(),
  bib_number: z.number().nullable(),
  confidence: z.number().nullable(),
  cyclist_name: z.string().nullable(),
  cyclist_category: z.string().nullable(),
  cyclist_distance_label: z.string().nullable(),
  elapsed_seconds: z.number().nullable(),
  status: z.string(),
  image_url: z.string().nullable(),
});

export const PublicFeedResponseSchema = z.object({
  events: z.array(PublicEventSchema),
});

export const PublicStatsSchema = z.object({
  total: z.number(),
  en_carrera: z.number(),
  llego: z.number(),
  abandono: z.number(),
  pct_en_carrera: z.number(),
  pct_llego: z.number(),
  pct_abandono: z.number(),
  updated_at: z.string(),
});

export const CheckpointFilterSchema = z.object({
  checkpoint_id: z.string(),
  name: z.string(),
  order: z.number(),
  distances: z.record(z.string(), z.number()),
  is_meta: z.boolean().default(false),
});

export const FiltersResponseSchema = z.object({
  checkpoints: z.array(CheckpointFilterSchema),
  categories: z.array(z.string()),
  distances: z.array(z.string()),
  genders: z.array(z.string()).default([]),
});

export const LeaderboardEntrySchema = z.object({
  position: z.number(),
  bib_number: z.number(),
  cyclist_name: z.string().nullable(),
  cyclist_category: z.string().nullable(),
  cyclist_distance_label: z.string().nullable(),
  ts: z.string(),
  elapsed_seconds: z.number().nullable(),
  checkpoint_id: z.string(),
});

export const LeaderboardResponseSchema = z.object({
  checkpoint_id: z.string(),
  entries: z.array(LeaderboardEntrySchema),
});

// === Public Cyclist Search + Detail ===

export const CyclistSearchResultSchema = z.object({
  id: z.number(),
  numero: z.number(),
  nombre: z.string(),
  apellido: z.string(),
  circuito: z.string().nullable(),
  genero: z.string().nullable(),
  categoria: z.string().nullable(),
  status: z.string(),
});

export const CyclistSearchResponseSchema = z.object({
  results: z.array(CyclistSearchResultSchema),
});

export const CyclistDetectionSchema = z.object({
  event_id: z.number(),
  checkpoint_id: z.string(),
  checkpoint_name: z.string().nullable(),
  ts: z.string(),
  elapsed_seconds: z.number().nullable(),
  image_url: z.string().nullable(),
});

export const PublicCyclistDetailSchema = z.object({
  id: z.number(),
  numero: z.number(),
  nombre: z.string(),
  apellido: z.string(),
  circuito: z.string().nullable(),
  genero: z.string().nullable(),
  categoria: z.string().nullable(),
  localidad: z.string().nullable(),
  hora_salida: z.string().nullable(),
  status: z.string(),
  hora_llegada: z.string().nullable(),
  detections: z.array(CyclistDetectionSchema),
});

// === Admin Schemas ===

export const AdminEventSchema = z.object({
  id: z.number(),
  ts: z.string(),
  device_id: z.string(),
  checkpoint_id: z.string(),
  bib_number_pred: z.number().nullable(),
  bib_number_real: z.number().nullable(),
  bib_number_effective: z.number().nullable(),
  conf: z.number().nullable(),
  plate_color: z.string().nullable(),
  status: z.string(),
  note: z.string().nullable(),
  image_url: z.string().nullable(),
  created_at: z.string(),
});

export const DashboardStatsSchema = z.object({
  total_events: z.number(),
  needs_review_count: z.number(),
  total_cyclists: z.number(),
  events_today: z.number(),
});

export const CyclistSchema = z.object({
  id: z.number(),
  numero: z.number(),
  nombre: z.string(),
  apellido: z.string(),
  circuito: z.string(),
  genero: z.string(),
  hora_salida: z.string(),
  categoria: z.string(),
  localidad: z.string(),
  status: z.string(),
  hora_llegada: z.string().nullable().default(null),
});

export const ImportResponseSchema = z.object({
  message: z.string(),
  success_count: z.number(),
  failed_count: z.number(),
  total_processed: z.number(),
  parse_errors: z.array(z.record(z.unknown())),
  import_errors: z.array(z.record(z.unknown())),
});

export const AdminCheckpointSchema = z.object({
  id: z.number(),
  checkpoint_id: z.string(),
  name: z.string(),
  ordering: z.number(),
  distances: z.record(z.string(), z.number()),
  is_meta: z.boolean().default(false),
});

export const DeviceSchema = z.object({
  id: z.number(),
  device_id: z.string(),
  name: z.string(),
  checkpoint_id: z.string().nullable(),
  is_active: z.boolean(),
  created_at: z.string(),
  event_count: z.number(),
  last_seen: z.string().nullable(),
});

export const CategorySummarySchema = z.object({
  categoria: z.string(),
  cyclist_count: z.number(),
});

// === Derived types ===

export type PublicEvent = z.infer<typeof PublicEventSchema>;
export type PublicStats = z.infer<typeof PublicStatsSchema>;
export type FiltersResponse = z.infer<typeof FiltersResponseSchema>;
export type CheckpointFilter = z.infer<typeof CheckpointFilterSchema>;
export type LeaderboardEntry = z.infer<typeof LeaderboardEntrySchema>;
export type LeaderboardResponse = z.infer<typeof LeaderboardResponseSchema>;
export type AdminEvent = z.infer<typeof AdminEventSchema>;
export type DashboardStats = z.infer<typeof DashboardStatsSchema>;
export type Cyclist = z.infer<typeof CyclistSchema>;
export type ImportResponse = z.infer<typeof ImportResponseSchema>;
export type AdminCheckpoint = z.infer<typeof AdminCheckpointSchema>;
export type Device = z.infer<typeof DeviceSchema>;
export type CategorySummary = z.infer<typeof CategorySummarySchema>;
export type CyclistSearchResult = z.infer<typeof CyclistSearchResultSchema>;
export type CyclistSearchResponse = z.infer<typeof CyclistSearchResponseSchema>;
export type CyclistDetection = z.infer<typeof CyclistDetectionSchema>;
export type PublicCyclistDetail = z.infer<typeof PublicCyclistDetailSchema>;
