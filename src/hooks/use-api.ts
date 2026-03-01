"use client";

import { useQuery } from "@tanstack/react-query";
import {
  fetchStats,
  fetchFeed,
  fetchLeaderboard,
  fetchFilters,
  type StatsParams,
  type FeedParams,
  type LeaderboardParams,
} from "@/lib/api";

export function usePublicStats(params?: StatsParams) {
  return useQuery({
    queryKey: ["stats", params],
    queryFn: () => fetchStats(params),
    refetchInterval: 10000,
  });
}

export function usePublicFeed(params?: FeedParams) {
  return useQuery({
    queryKey: ["feed", params],
    queryFn: () => fetchFeed(params),
    refetchInterval: 5000,
  });
}

export function useLeaderboard(params: LeaderboardParams, enabled: boolean = true) {
  return useQuery({
    queryKey: ["leaderboard", params],
    queryFn: () => fetchLeaderboard(params),
    refetchInterval: 10000,
    enabled,
  });
}

export function useFilters() {
  return useQuery({
    queryKey: ["filters"],
    queryFn: fetchFilters,
    staleTime: 5 * 60 * 1000,
  });
}
