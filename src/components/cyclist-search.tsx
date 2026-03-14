"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import {
  useCyclistSearch,
  useCyclistDetail,
  useFilters,
} from "@/hooks/use-api";
import { resolveImageUrl } from "@/lib/api";
import { STATUS_COLORS, STATUS_LABELS } from "@/lib/constants";
import { formatElapsedTime, formatTime } from "@/lib/utils";
import { findRouteByCircuito } from "@/lib/route-model";
import { getRiderProgress } from "@/lib/progress";
import { RouteMap } from "@/components/route-map";
import type { CheckpointLabel } from "@/components/route-map";
import type { CyclistDetection } from "@/lib/schemas";
import {
  Search,
  User,
  MapPin,
  Tag,
  Route,
  Clock,
  CheckCircle2,
  XCircle,
  Bike,
  X,
  ChevronRight,
  Camera,
  Map as MapIcon,
} from "lucide-react";
import type { CyclistSearchResult } from "@/lib/schemas";

const STATUS_ICON: Record<string, typeof Bike> = {
  en_carrera: Bike,
  llego: CheckCircle2,
  abandono: XCircle,
};

export function CyclistSearch() {
  const [inputValue, setInputValue] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedNumero, setSelectedNumero] = useState<number | null>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounce input
  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      setDebouncedQuery(inputValue.trim());
    }, 300);
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [inputValue]);

  const { data: searchData, isLoading: isSearching } =
    useCyclistSearch(debouncedQuery);
  const { data: cyclist, isLoading: isLoadingDetail } =
    useCyclistDetail(selectedNumero);
  const { data: filtersData } = useFilters();

  // Auto-select if numeric query with exactly 1 result
  useEffect(() => {
    if (
      !selectedNumero &&
      debouncedQuery &&
      /^\d+$/.test(debouncedQuery) &&
      searchData?.results.length === 1
    ) {
      setSelectedNumero(searchData.results[0].numero);
    }
  }, [searchData, debouncedQuery, selectedNumero]);

  const handleSelect = useCallback((result: CyclistSearchResult) => {
    setSelectedNumero(result.numero);
  }, []);

  const handleClear = useCallback(() => {
    setInputValue("");
    setDebouncedQuery("");
    setSelectedNumero(null);
  }, []);

  const showSearchResults =
    !selectedNumero &&
    debouncedQuery.length >= 1 &&
    searchData &&
    !isSearching;
  const showNotFound =
    showSearchResults && searchData.results.length === 0;
  const showResultsList =
    showSearchResults && searchData.results.length > 0;

  const statusColor = cyclist
    ? STATUS_COLORS[cyclist.status as keyof typeof STATUS_COLORS] ?? "#6B7280"
    : undefined;
  const statusLabel = cyclist
    ? STATUS_LABELS[cyclist.status] ?? cyclist.status
    : "";
  const StatusIcon = cyclist ? STATUS_ICON[cyclist.status] ?? Bike : Bike;

  const routeDef = useMemo(
    () => (cyclist ? findRouteByCircuito(cyclist.circuito) : undefined),
    [cyclist]
  );

  const riderProgress = useMemo(() => {
    if (!cyclist || !routeDef) return undefined;
    return getRiderProgress(cyclist.detections, routeDef, cyclist.status);
  }, [cyclist, routeDef]);

  // Build checkpoint labels: merge filters metadata + detection data
  const checkpointLabels = useMemo(() => {
    if (!routeDef || !cyclist) return new Map<string, CheckpointLabel>();

    // Index filters checkpoints by checkpoint_id
    const filtersMap = new Map(
      (filtersData?.checkpoints ?? []).map((cp) => [cp.checkpoint_id, cp])
    );

    // Index detections by checkpoint_id (keep last detection per checkpoint)
    const detectionsMap = new Map(
      cyclist.detections.map((d) => [d.checkpoint_id, d])
    );

    const labels = new Map<string, CheckpointLabel>();

    for (const cpId of routeDef.checkpoints) {
      const filterCp = filtersMap.get(cpId);
      const detection = detectionsMap.get(cpId);

      const label: CheckpointLabel = {
        name:
          detection?.checkpoint_name ??
          filterCp?.name ??
          `PC ${cpId}`,
      };

      // Distance for this circuit
      if (filterCp?.distances) {
        const dist = filterCp.distances[routeDef.id];
        if (dist != null) label.distanceKm = dist;
      }

      // Detection info
      if (detection) {
        label.time = formatTime(detection.ts);
        label.elapsedFormatted = formatElapsedTime(
          detection.elapsed_seconds
        );
      }

      labels.set(cpId, label);
    }

    return labels;
  }, [routeDef, cyclist, filtersData]);

  // Compute distance progress (km) for the progress bar
  const distanceProgress = useMemo(() => {
    if (!routeDef || !riderProgress || !checkpointLabels.size) return null;

    // Total distance: max distanceKm across all route checkpoints (the meta / full circuit)
    let totalKm = 0;
    for (const cpId of routeDef.checkpoints) {
      const km = checkpointLabels.get(cpId)?.distanceKm;
      if (km != null && km > totalKm) totalKm = km;
    }
    // Also check the start checkpoint (meta) which may have the full circuit distance
    const metaKm = checkpointLabels.get(routeDef.checkpoints[0])?.distanceKm;
    if (metaKm != null && metaKm > totalKm) totalKm = metaKm;

    if (!totalKm) return null;

    // Current km: distance of last reached checkpoint
    let currentKm = 0;
    if (riderProgress.lastCheckpointId) {
      const km = checkpointLabels.get(riderProgress.lastCheckpointId)?.distanceKm;
      if (km != null) currentKm = km;
    }

    // If finished, full distance
    if (cyclist?.status === "llego") currentKm = totalKm;

    return { currentKm, totalKm };
  }, [routeDef, riderProgress, checkpointLabels, cyclist?.status]);

  const hasMap = routeDef && riderProgress;

  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1d2f79] via-[#2a3d8f] to-[#1a2660]">
      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-white/5 blur-2xl" />
        <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-[#fa9e59]/10 blur-2xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-white/[0.02] blur-3xl" />
      </div>

      <div className="relative z-10 px-4 py-12 sm:px-8 sm:py-16">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/70 ring-1 ring-white/10">
            <Search className="h-3 w-3" />
            Seguimiento individual
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Buscá tu ciclista
          </h2>
          <p className="mt-2 text-sm text-white/50">
            Ingresá el número o nombre del corredor para ver su recorrido
          </p>
        </div>

        {/* Search bar */}
        <div className="mx-auto mt-8 max-w-lg">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/40" />
            <input
              type="text"
              placeholder="Nombre o número de ciclista..."
              value={inputValue}
              onChange={(e) => {
                setInputValue(e.target.value);
                setSelectedNumero(null);
              }}
              className="h-14 w-full rounded-xl border border-white/15 bg-white/10 pl-12 pr-12 text-lg font-medium text-white placeholder:text-white/30 backdrop-blur-sm transition-all focus:border-[#fa9e59]/50 focus:bg-white/15 focus:outline-none focus:ring-2 focus:ring-[#fa9e59]/20"
            />
            {inputValue && (
              <button
                onClick={handleClear}
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/40 transition-colors hover:bg-white/10 hover:text-white/70 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Loading search */}
        {isSearching && debouncedQuery && !selectedNumero && (
          <div className="mt-8 flex justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/20 border-t-[#fa9e59]" />
          </div>
        )}

        {/* Not found */}
        {showNotFound && (
          <div className="mx-auto mt-8 max-w-md rounded-xl border border-white/10 bg-white/5 p-8 text-center backdrop-blur-sm">
            <User className="mx-auto mb-3 h-10 w-10 text-white/25" />
            <p className="text-base font-medium text-white/70">
              No se encontró ciclista para &ldquo;
              <span className="font-bold text-white">
                {debouncedQuery}
              </span>
              &rdquo;
            </p>
            <p className="mt-1 text-sm text-white/40">
              Verificá el número o nombre e intentá de nuevo
            </p>
          </div>
        )}

        {/* Results list (multiple results) */}
        {showResultsList && !selectedNumero && (
          <div className="mx-auto mt-6 max-w-lg space-y-2">
            {searchData.results.map((r) => {
              const rColor =
                STATUS_COLORS[r.status as keyof typeof STATUS_COLORS] ??
                "#6B7280";
              const rLabel = STATUS_LABELS[r.status] ?? r.status;
              return (
                <button
                  key={r.id}
                  onClick={() => handleSelect(r)}
                  className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.07] p-3 text-left backdrop-blur-sm transition-all hover:bg-white/[0.12] cursor-pointer"
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-white"
                    style={{ backgroundColor: rColor }}
                  >
                    {r.numero}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">
                      {r.nombre} {r.apellido}
                    </p>
                    <div className="flex flex-wrap gap-x-2 text-xs text-white/40">
                      {r.circuito && <span>{r.circuito}</span>}
                      {r.categoria && (
                        <span>
                          {r.circuito ? "·" : ""} {r.categoria}
                        </span>
                      )}
                    </div>
                  </div>
                  <Badge
                    className="shrink-0 border-0 text-white text-xs"
                    style={{ backgroundColor: rColor }}
                  >
                    {rLabel}
                  </Badge>
                  <ChevronRight className="h-4 w-4 shrink-0 text-white/30" />
                </button>
              );
            })}
          </div>
        )}

        {/* Loading detail */}
        {isLoadingDetail && selectedNumero && (
          <div className="mt-8 flex justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/20 border-t-[#fa9e59]" />
          </div>
        )}

        {/* Cyclist detail card */}
        {cyclist && selectedNumero && !isLoadingDetail && (
          <div className="mx-auto mt-8 max-w-4xl animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.07] backdrop-blur-sm">
              {/* Header */}
              <div className="border-b border-white/10 p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-4">
                  <div
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-2xl font-black text-white shadow-lg"
                    style={{
                      backgroundColor: statusColor,
                      boxShadow: `0 8px 24px ${statusColor}40`,
                    }}
                  >
                    {cyclist.numero}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-bold text-white sm:text-2xl">
                      {cyclist.nombre} {cyclist.apellido}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap gap-3">
                      {cyclist.circuito && (
                        <span className="inline-flex items-center gap-1.5 text-sm text-white/50">
                          <Route className="h-3.5 w-3.5" />
                          {cyclist.circuito}
                        </span>
                      )}
                      {cyclist.categoria && (
                        <span className="inline-flex items-center gap-1.5 text-sm text-white/50">
                          <Tag className="h-3.5 w-3.5" />
                          {cyclist.categoria}
                        </span>
                      )}
                      {cyclist.genero && (
                        <span className="text-sm text-white/50">
                          {cyclist.genero}
                        </span>
                      )}
                      {cyclist.localidad && (
                        <span className="inline-flex items-center gap-1.5 text-sm text-white/50">
                          <MapPin className="h-3.5 w-3.5" />
                          {cyclist.localidad}
                        </span>
                      )}
                    </div>
                  </div>

                  <Badge
                    className="shrink-0 gap-1.5 border-0 px-3 py-1.5 text-sm font-semibold text-white"
                    style={{ backgroundColor: statusColor }}
                  >
                    <StatusIcon className="h-3.5 w-3.5" />
                    {statusLabel}
                  </Badge>
                </div>
              </div>

              {/* Map + checkpoint panel */}
              <div className="p-5 sm:p-6">
                {hasMap ? (
                  <div className="grid gap-5 lg:grid-cols-[1fr,280px]">
                    {/* Left: Map (constrained height on desktop) */}
                    <div className="flex flex-col min-w-0">
                      <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <MapIcon className="h-4 w-4 text-white/40" />
                          <h4 className="text-sm font-semibold text-white/60">
                            Circuito {routeDef.id}
                          </h4>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-white/40">
                          <span className="flex items-center gap-1">
                            <span className="inline-block h-2 w-2 rounded-full bg-[#22C55E]" />
                            Recorrido
                          </span>
                          {cyclist.status === "abandono" && (
                            <span className="flex items-center gap-1">
                              <span className="inline-block h-2 w-2 rounded-full bg-[#EF4444]" />
                              No completado
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <span className="inline-block h-2 w-2 rounded-full bg-white/15" />
                            Pendiente
                          </span>
                        </div>
                      </div>
                      <RouteMap
                        route={routeDef}
                        progress={riderProgress}
                        labels={checkpointLabels}
                      />
                    </div>

                    {/* Right: Progress panel */}
                    <div className="flex flex-col min-w-0">
                      {/* Progress bar */}
                      {distanceProgress && (
                        <div className="mb-4 rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
                          <div className="mb-2 flex items-center justify-between text-xs">
                            <span className="font-semibold text-white/70">Progreso</span>
                            <span className="font-bold text-white/90">
                              {distanceProgress.currentKm}
                              <span className="text-white/40"> / {distanceProgress.totalKm} km</span>
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${Math.round((distanceProgress.currentKm / distanceProgress.totalKm) * 100)}%`,
                                backgroundColor:
                                  cyclist.status === "abandono"
                                    ? "#EF4444"
                                    : "#22C55E",
                              }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Checkpoint timeline */}
                      <div className="flex items-center gap-2 mb-2">
                        <Clock className="h-3.5 w-3.5 text-white/40" />
                        <h4 className="text-xs font-semibold text-white/50">
                          Checkpoints alcanzados
                        </h4>
                      </div>

                      {cyclist.detections.length > 0 ? (
                        <div className="flex-1 overflow-y-auto max-h-[320px] px-1 pt-1 space-y-0 scrollbar-thin">
                          {cyclist.detections.map((det, idx) => {
                            const isLast = idx === cyclist.detections.length - 1;
                            return (
                              <div key={det.event_id} className="flex gap-2.5">
                                <div className="flex flex-col items-center">
                                  <div
                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${
                                      isLast
                                        ? "ring-2 ring-green-400/50 ring-offset-1 ring-offset-transparent"
                                        : ""
                                    }`}
                                    style={{ backgroundColor: "#22C55E" }}
                                  >
                                    {det.checkpoint_id}
                                  </div>
                                  {(isLast ? cyclist.status === "en_carrera" : true) && (
                                    <div
                                      className={`w-px flex-1 min-h-[12px] ${
                                        isLast ? "bg-white/10" : "bg-green-400/30"
                                      }`}
                                    />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0 pb-3">
                                  <p className="text-xs font-semibold text-white/80 leading-tight truncate">
                                    {det.checkpoint_name ?? det.checkpoint_id}
                                  </p>
                                  <div className="flex items-center gap-1.5 text-[10px] text-white/40">
                                    <span>{formatTime(det.ts)}</span>
                                    <span className="text-white/25">&middot;</span>
                                    <span className="font-medium text-white/55">
                                      {formatElapsedTime(det.elapsed_seconds)}
                                    </span>
                                  </div>
                                  {det.image_url && (
                                    <a
                                      href={resolveImageUrl(det.image_url!)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-[#fa9e59] hover:text-[#fbb97a]"
                                    >
                                      <Camera className="h-2.5 w-2.5" />
                                      Foto
                                    </a>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                          {cyclist.status === "en_carrera" && (
                            <div className="flex gap-2.5">
                              <div className="flex flex-col items-center">
                                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-[10px] font-bold text-white/30">
                                  ?
                                </div>
                              </div>
                              <div className="flex-1 pb-2">
                                <p className="text-xs text-white/30">Próximo...</p>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex flex-1 flex-col items-center justify-center py-6 rounded-xl bg-white/[0.03]">
                          <Bike className="mb-1.5 h-6 w-6 text-white/15" />
                          <p className="text-xs text-white/30">
                            Sin detecciones aún
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <FallbackCheckpointList
                    detections={cyclist.detections}
                    status={cyclist.status}
                  />
                )}
              </div>

              {/* Close button */}
              <div className="border-t border-white/10 px-5 py-3 sm:px-6">
                <button
                  onClick={handleClear}
                  className="flex items-center gap-1.5 text-sm font-medium text-white/50 transition-colors hover:text-white/80 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------- Fallback list when route SVG is unavailable ---------- */

function FallbackCheckpointList({
  detections,
  status,
}: {
  detections: CyclistDetection[];
  status: string;
}) {
  if (detections.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        <Bike className="mb-2 h-8 w-8 text-white/20" />
        <p className="text-sm text-white/40">
          Sin detecciones registradas aún
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="mb-3 flex items-center gap-2">
        <Clock className="h-4 w-4 text-white/40" />
        <h4 className="text-sm font-semibold text-white/60">
          Checkpoints
          <span className="ml-1 text-white/30">({detections.length})</span>
        </h4>
      </div>
      <div className="space-y-0">
        {detections.map((det, idx) => {
          const isLast = idx === detections.length - 1;
          return (
            <div key={det.event_id} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                    isLast
                      ? "ring-2 ring-green-400/50 ring-offset-1 ring-offset-[#2a3d8f]"
                      : ""
                  }`}
                  style={{ backgroundColor: "#22C55E" }}
                >
                  {idx + 1}
                </div>
                {!isLast && (
                  <div className="w-0.5 flex-1 min-h-[16px] bg-green-400/30" />
                )}
                {isLast && status === "en_carrera" && (
                  <div className="w-0.5 flex-1 min-h-[16px] bg-white/10" />
                )}
              </div>
              <div className="flex-1 min-w-0 pb-4">
                <p className="text-sm font-semibold text-white/80 leading-tight truncate">
                  {det.checkpoint_name ?? det.checkpoint_id}
                </p>
                <div className="mt-0.5 flex items-center gap-2 text-[11px] text-white/40">
                  <span>{formatTime(det.ts)}</span>
                  <span className="font-medium text-white/55">
                    {formatElapsedTime(det.elapsed_seconds)}
                  </span>
                </div>
                {det.image_url && (
                  <a
                    href={resolveImageUrl(det.image_url!)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#fa9e59] hover:text-[#fbb97a]"
                  >
                    <Camera className="h-3 w-3" />
                    Ver foto
                  </a>
                )}
              </div>
            </div>
          );
        })}
        {status === "en_carrera" && (
          <div className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white/30">
                ?
              </div>
            </div>
            <div className="flex-1 pb-2">
              <p className="text-sm text-white/30">Próximo...</p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
