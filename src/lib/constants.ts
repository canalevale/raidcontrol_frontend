export const STATUS_COLORS = {
  en_carrera: "#3B82F6",
  llego: "#22C55E",
  abandono: "#EF4444",
} as const;

export const STATUS_LABELS: Record<string, string> = {
  en_carrera: "En Carrera",
  llego: "Finalizó",
  abandono: "Abandonó",
};

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

export const WS_URL =
  process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000/ws/public";

export const DEFAULT_LEADERBOARD_LIMIT = 10;
