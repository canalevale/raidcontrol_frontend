"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import type { RiderProgress } from "@/lib/progress";
import type { RouteDefinition } from "@/lib/route-model";

export interface CheckpointLabel {
  name: string;
  distanceKm?: number;
  time?: string;
  elapsedFormatted?: string;
}

interface RouteMapProps {
  route: RouteDefinition;
  progress: RiderProgress;
  labels: Map<string, CheckpointLabel>;
}

const COLOR_ACTIVE = "#22C55E";
const COLOR_ABANDONED = "#EF4444";
const COLOR_INACTIVE = "rgba(255,255,255,0.15)";

function getCheckpointColor(cpId: string, progress: RiderProgress): string {
  if (progress.activeCheckpoints.has(cpId)) return COLOR_ACTIVE;
  if (progress.abandonedCheckpoints.has(cpId)) return COLOR_ABANDONED;
  return COLOR_INACTIVE;
}

function getSegmentColor(svgId: string, progress: RiderProgress): string {
  if (progress.activeSegments.has(svgId)) return COLOR_ACTIVE;
  if (progress.abandonedSegments.has(svgId)) return COLOR_ABANDONED;
  return COLOR_INACTIVE;
}

type PopoverSide = "top" | "bottom";
type PopoverAlign = "center" | "left" | "right";

function getPopoverPlacement(
  xPct: number,
  yPct: number
): { side: PopoverSide; align: PopoverAlign } {
  const side: PopoverSide = yPct < 22 ? "bottom" : "top";
  let align: PopoverAlign = "center";
  if (xPct < 15) align = "left";
  else if (xPct > 85) align = "right";
  return { side, align };
}

function getPopoverStyle(
  side: PopoverSide,
  align: PopoverAlign
): React.CSSProperties {
  const style: React.CSSProperties = { position: "absolute" };

  if (side === "top") {
    style.bottom = "calc(100% + 6px)";
  } else {
    style.top = "calc(100% + 6px)";
  }

  if (align === "center") {
    style.left = "50%";
    style.transform = "translateX(-50%)";
  } else if (align === "left") {
    style.left = "-4px";
  } else {
    style.right = "-4px";
  }

  return style;
}

export function RouteMap({ route, progress, labels }: RouteMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgContent, setSvgContent] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [positions, setPositions] = useState<
    Map<string, { x: number; y: number }>
  >(new Map());
  const [activeCp, setActiveCp] = useState<string | null>(null);

  // Fetch SVG
  useEffect(() => {
    let cancelled = false;
    setError(false);
    setSvgContent(null);
    setPositions(new Map());

    fetch(route.svgPath)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((text) => {
        if (!cancelled) setSvgContent(text);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [route.svgPath]);

  // Build CSS for coloring SVG elements
  const cssRules = useMemo(() => {
    const rules: string[] = [];
    for (const cpId of route.checkpoints) {
      const sel = `#pc-${cpId}`;
      const c = getCheckpointColor(cpId, progress);
      rules.push(`${sel}, ${sel} path { fill: ${c} !important; }`);
    }
    for (const seg of route.segments) {
      const sel = `#${seg.svgId}`;
      const c = getSegmentColor(seg.svgId, progress);
      rules.push(`${sel}, ${sel} path { fill: ${c} !important; }`);
    }
    return rules.join("\n");
  }, [route, progress]);

  // SVG with injected <style>
  const finalSvg = useMemo(() => {
    if (!svgContent) return null;
    const styleTag = `<style>${cssRules}</style>`;
    const idx = svgContent.indexOf(">") + 1;
    if (idx <= 0) return svgContent;
    return svgContent.slice(0, idx) + styleTag + svgContent.slice(idx);
  }, [svgContent, cssRules]);

  // Compute label positions from rendered SVG element bounding boxes
  const computePositions = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const svgEl = container.querySelector("svg");
    if (!svgEl) return;

    const svgRect = svgEl.getBoundingClientRect();
    if (!svgRect.width || !svgRect.height) return;

    const map = new Map<string, { x: number; y: number }>();
    for (const cpId of route.checkpoints) {
      const el = container.querySelector(`#pc-${cpId}`);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      map.set(cpId, {
        x: ((cx - svgRect.left) / svgRect.width) * 100,
        y: ((cy - svgRect.top) / svgRect.height) * 100,
      });
    }
    setPositions(map);
  }, [route.checkpoints]);

  // Recompute on SVG load and container resize
  useEffect(() => {
    if (!finalSvg) return;
    const frame = requestAnimationFrame(computePositions);

    const container = containerRef.current;
    if (!container) return () => cancelAnimationFrame(frame);

    const observer = new ResizeObserver(computePositions);
    observer.observe(container);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [finalSvg, computePositions]);

  // Close popover on click outside
  useEffect(() => {
    if (!activeCp) return;
    const handler = (e: PointerEvent) => {
      const container = containerRef.current;
      if (container && !container.contains(e.target as Node)) {
        setActiveCp(null);
      }
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [activeCp]);

  if (error) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-white/10 bg-white/5 p-6">
        <p className="text-xs text-white/30">
          No se pudo cargar el mapa del circuito
        </p>
      </div>
    );
  }

  if (!finalSvg) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-white/10 bg-white/5 p-8">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-[#fa9e59]" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="route-map-container relative w-full rounded-xl border border-white/10 bg-white/5 p-3 backdrop-blur-sm"
    >
      {/* SVG layer */}
      <div dangerouslySetInnerHTML={{ __html: finalSvg }} />

      {/* Interactive checkpoint indicators */}
      {positions.size > 0 && (
        <div className="absolute inset-3">
          {route.checkpoints.map((cpId) => {
            const pos = positions.get(cpId);
            if (!pos) return null;

            const label = labels.get(cpId);
            const isActive = progress.activeCheckpoints.has(cpId);
            const isAbandoned = progress.abandonedCheckpoints.has(cpId);
            const isPinned = cpId === progress.lastCheckpointId;
            const isOpen = isPinned || activeCp === cpId;
            const { side, align } = getPopoverPlacement(pos.x, pos.y);

            const dotColor = isActive
              ? "bg-green-500 ring-green-400/40"
              : isAbandoned
                ? "bg-red-500 ring-red-400/40"
                : "bg-white/20 ring-white/10";

            return (
              <div
                key={cpId}
                className="absolute"
                style={{
                  left: `${pos.x}%`,
                  top: `${pos.y}%`,
                  transform: "translate(-50%, -50%)",
                }}
              >
                {/* Dot indicator — always visible */}
                <button
                  type="button"
                  onClick={() =>
                    setActiveCp((prev) =>
                      prev === cpId && !isPinned ? null : cpId
                    )
                  }
                  className={`relative flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-bold text-white ring-2 transition-transform hover:scale-125 cursor-pointer ${dotColor} ${isOpen ? "scale-125 z-20" : "z-10"}`}
                >
                  {cpId}
                </button>

                {/* Popover — always open for last checkpoint, click/tap for others */}
                {isOpen && label && (
                  <div
                    className="z-30 w-max max-w-[200px]"
                    style={getPopoverStyle(side, align)}
                  >
                    <div className="rounded-lg bg-gray-900/95 px-3 py-2 shadow-xl ring-1 ring-white/10 backdrop-blur-md">
                      <p className="text-xs font-semibold text-white">
                        {label.name}
                      </p>
                      {label.distanceKm != null && (
                        <p className="mt-0.5 text-[11px] text-white/50">
                          {label.distanceKm} km
                        </p>
                      )}
                      {isActive && label.time && (
                        <div className="mt-1 border-t border-white/10 pt-1">
                          <p className="text-[11px] font-medium text-green-400">
                            {label.time}
                          </p>
                          {label.elapsedFormatted && (
                            <p className="text-[11px] text-green-400/60">
                              {label.elapsedFormatted}
                            </p>
                          )}
                        </div>
                      )}
                      {isAbandoned && !isActive && (
                        <p className="mt-0.5 text-[11px] text-red-400/80">
                          No alcanzado
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
