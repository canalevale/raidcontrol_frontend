"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Badge } from "@/components/ui/badge";
import { useCyclistSearch, useCyclistDetail } from "@/hooks/use-api";
import { getEventImageUrl } from "@/lib/api";
import { STATUS_COLORS, STATUS_LABELS } from "@/lib/constants";
import { formatElapsedTime, formatTime } from "@/lib/utils";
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
          <div className="mx-auto mt-8 max-w-3xl animate-in fade-in slide-in-from-bottom-4 duration-500">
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

              {/* Checkpoint timeline */}
              <div className="p-5 sm:p-6">
                {cyclist.detections.length > 0 ? (
                  <>
                    <div className="mb-5 flex items-center gap-2">
                      <Clock className="h-4 w-4 text-white/40" />
                      <h4 className="text-sm font-semibold text-white/60">
                        Recorrido ({cyclist.detections.length}{" "}
                        {cyclist.detections.length === 1
                          ? "checkpoint"
                          : "checkpoints"}
                        )
                      </h4>
                    </div>

                    {/* Horizontal stepper timeline */}
                    <div className="overflow-x-auto pb-2">
                      <div className="flex items-start gap-0 min-w-max">
                        {cyclist.detections.map((det, idx) => {
                          const isLast =
                            idx === cyclist.detections.length - 1;
                          return (
                            <div key={det.event_id} className="flex items-start">
                              {/* Step node */}
                              <div className="flex flex-col items-center">
                                <div
                                  className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white shadow-md ${
                                    isLast
                                      ? "ring-2 ring-green-400/60 ring-offset-2 ring-offset-[#2a3d8f]"
                                      : ""
                                  }`}
                                  style={{
                                    backgroundColor: "#22C55E",
                                  }}
                                >
                                  {idx + 1}
                                </div>
                                <div className="mt-2 flex flex-col items-center text-center w-28">
                                  <span className="text-xs font-semibold text-white/80 leading-tight">
                                    {det.checkpoint_name ?? det.checkpoint_id}
                                  </span>
                                  <span className="mt-0.5 text-[11px] text-white/40">
                                    {formatTime(det.ts)}
                                  </span>
                                  <span className="text-[11px] font-medium text-white/60">
                                    {formatElapsedTime(det.elapsed_seconds)}
                                  </span>
                                  {det.image_url && (
                                    <a
                                      href={getEventImageUrl(det.event_id)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#fa9e59] hover:text-[#fbb97a]"
                                    >
                                      <Camera className="h-3 w-3" />
                                      Ver foto
                                    </a>
                                  )}
                                </div>
                              </div>

                              {/* Connector line */}
                              {!isLast && (
                                <div className="mt-5 h-0.5 w-12 shrink-0 bg-green-400/40" />
                              )}
                            </div>
                          );
                        })}

                        {/* Pending placeholder if en_carrera */}
                        {cyclist.status === "en_carrera" && (
                          <div className="flex items-start">
                            <div className="mt-5 h-0.5 w-12 shrink-0 bg-white/10" />
                            <div className="flex flex-col items-center">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-sm font-bold text-white/30">
                                ?
                              </div>
                              <div className="mt-2 w-28 text-center">
                                <span className="text-xs text-white/30">
                                  Próximo...
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="py-6 text-center">
                    <Bike className="mx-auto mb-2 h-8 w-8 text-white/20" />
                    <p className="text-sm text-white/40">
                      Sin detecciones registradas aún
                    </p>
                  </div>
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
