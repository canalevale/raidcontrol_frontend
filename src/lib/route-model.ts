/**
 * Route model definitions for circuit visualization.
 *
 * Each route defines the ordered sequence of checkpoint IDs and derives
 * segment SVG IDs from that order. The SVG convention is:
 *   - checkpoint element: `pc-{checkpointId}`
 *   - segment element:    `seg-{fromId}-{toId}`
 *
 * Segments are NOT assumed to be numerically consecutive —
 * they follow the explicit checkpoint order defined here.
 */

export interface RouteSegment {
  from: string;
  to: string;
  svgId: string;
}

export interface RouteDefinition {
  /** Identifier for this route (e.g. "230km") */
  id: string;
  /** Path to the SVG file in /public */
  svgPath: string;
  /** Ordered checkpoint IDs along the route (without repeating start at end) */
  checkpoints: string[];
  /** Derived segments including the closing segment back to start */
  segments: RouteSegment[];
}

function buildSegments(checkpoints: string[]): RouteSegment[] {
  const segments: RouteSegment[] = [];
  for (let i = 0; i < checkpoints.length - 1; i++) {
    const from = checkpoints[i];
    const to = checkpoints[i + 1];
    segments.push({ from, to, svgId: `seg-${from}-${to}` });
  }
  // Closing segment: last checkpoint back to first
  if (checkpoints.length >= 2) {
    const last = checkpoints[checkpoints.length - 1];
    const first = checkpoints[0];
    segments.push({ from: last, to: first, svgId: `seg-${last}-${first}` });
  }
  return segments;
}

const ROUTE_230KM_CHECKPOINTS = ["1", "2", "3", "4", "5", "6", "7", "13"];
const ROUTE_370KM_CHECKPOINTS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "11",
  "12",
];

export const ROUTE_230KM: RouteDefinition = {
  id: "230km",
  svgPath: "/branding/230km-circ.svg",
  checkpoints: ROUTE_230KM_CHECKPOINTS,
  segments: buildSegments(ROUTE_230KM_CHECKPOINTS),
};

export const ROUTE_370KM: RouteDefinition = {
  id: "370km",
  svgPath: "/branding/370km-circ.svg",
  checkpoints: ROUTE_370KM_CHECKPOINTS,
  segments: buildSegments(ROUTE_370KM_CHECKPOINTS),
};

const ALL_ROUTES: RouteDefinition[] = [ROUTE_230KM, ROUTE_370KM];

/**
 * Find the route definition matching a cyclist's `circuito` value.
 * Matches case-insensitively and checks if the circuito string contains the route id.
 * Returns undefined if no match is found.
 */
export function findRouteByCircuito(
  circuito: string | null | undefined
): RouteDefinition | undefined {
  if (!circuito) return undefined;
  const normalized = circuito.toLowerCase().replace(/\s+/g, "");
  return ALL_ROUTES.find((route) => normalized.includes(route.id));
}
