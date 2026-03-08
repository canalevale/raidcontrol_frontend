/**
 * Pure functions to derive a rider's visual progress on a route
 * from their detection history.
 *
 * Three visual states:
 *   - active  (green): checkpoints/segments already traversed
 *   - abandoned (red): remaining checkpoints/segments when rider abandoned
 *   - inactive (gray): not yet reached (rider still racing)
 *
 * Rules:
 *   - "llego": entire route is active (green)
 *   - "abandono" + no detections: entire route is abandoned (red)
 *   - "abandono" + detections: up to last checkpoint = active, rest = abandoned
 *   - "en_carrera": up to last checkpoint = active, rest = inactive
 */

import type { CyclistDetection } from "@/lib/schemas";
import type { RouteDefinition } from "@/lib/route-model";

export interface RiderProgress {
  /** Checkpoints visually marked as reached (green) */
  activeCheckpoints: Set<string>;
  /** Segments visually marked as traversed (green) */
  activeSegments: Set<string>;
  /** Checkpoints visually marked as abandoned / not completed (red) */
  abandonedCheckpoints: Set<string>;
  /** Segments visually marked as abandoned / not completed (red) */
  abandonedSegments: Set<string>;
  /** The furthest checkpoint reached along the route, or null */
  lastCheckpointId: string | null;
}

const EMPTY_PROGRESS: RiderProgress = {
  activeCheckpoints: new Set(),
  activeSegments: new Set(),
  abandonedCheckpoints: new Set(),
  abandonedSegments: new Set(),
  lastCheckpointId: null,
};

/**
 * Compute the visual progress of a rider on a route.
 */
export function getRiderProgress(
  detections: CyclistDetection[],
  route: RouteDefinition,
  status: string
): RiderProgress {
  // Abandono without any detections → everything red
  if (status === "abandono" && !detections.length) {
    return {
      activeCheckpoints: new Set(),
      activeSegments: new Set(),
      abandonedCheckpoints: new Set(route.checkpoints),
      abandonedSegments: new Set(route.segments.map((s) => s.svgId)),
      lastCheckpointId: null,
    };
  }

  if (!detections.length) return EMPTY_PROGRESS;

  // Finished → entire route green, last = final checkpoint
  if (status === "llego") {
    return {
      activeCheckpoints: new Set(route.checkpoints),
      activeSegments: new Set(route.segments.map((s) => s.svgId)),
      abandonedCheckpoints: new Set(),
      abandonedSegments: new Set(),
      lastCheckpointId: route.checkpoints[0],
    };
  }

  // Build a set of checkpoint IDs the cyclist has been detected at
  const detectedCheckpoints = new Set(
    detections.map((d) => d.checkpoint_id)
  );

  // Find the furthest checkpoint index along the route
  let maxIndex = -1;
  for (let i = 0; i < route.checkpoints.length; i++) {
    if (detectedCheckpoints.has(route.checkpoints[i])) {
      maxIndex = i;
    }
  }

  // No known checkpoint from the route was found in the history
  if (maxIndex < 0) {
    if (status === "abandono") {
      return {
        activeCheckpoints: new Set(),
        activeSegments: new Set(),
        abandonedCheckpoints: new Set(route.checkpoints),
        abandonedSegments: new Set(route.segments.map((s) => s.svgId)),
        lastCheckpointId: null,
      };
    }
    return EMPTY_PROGRESS;
  }

  // Active: indices 0..maxIndex
  const activeCheckpoints = new Set<string>();
  for (let i = 0; i <= maxIndex; i++) {
    activeCheckpoints.add(route.checkpoints[i]);
  }

  const activeSegments = new Set<string>();
  for (let i = 0; i < maxIndex; i++) {
    activeSegments.add(route.segments[i].svgId);
  }

  // Abandoned: indices after maxIndex (only if status === "abandono")
  const abandonedCheckpoints = new Set<string>();
  const abandonedSegments = new Set<string>();

  if (status === "abandono") {
    for (let i = maxIndex + 1; i < route.checkpoints.length; i++) {
      abandonedCheckpoints.add(route.checkpoints[i]);
    }
    // Segments from maxIndex onward (including closing segment)
    for (let i = maxIndex; i < route.segments.length; i++) {
      abandonedSegments.add(route.segments[i].svgId);
    }
  }

  return {
    activeCheckpoints,
    activeSegments,
    abandonedCheckpoints,
    abandonedSegments,
    lastCheckpointId: route.checkpoints[maxIndex],
  };
}
