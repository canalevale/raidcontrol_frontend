"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { WebSocketManager, type WSMessage } from "@/lib/websocket";
import type { PublicEvent, PublicStats } from "@/lib/schemas";

export function useWebSocket(checkpointId?: string) {
  const queryClient = useQueryClient();
  const managerRef = useRef<WebSocketManager | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const handleMessage = useCallback(
    (message: WSMessage) => {
      switch (message.type) {
        case "hello":
          setIsConnected(true);
          // Sync all data on (re)connect
          queryClient.invalidateQueries({ queryKey: ["feed"] });
          queryClient.invalidateQueries({ queryKey: ["stats"] });
          queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
          break;

        case "event_created": {
          const newEvent = message.data as PublicEvent;
          if (newEvent.bib_number === null || newEvent.status !== "ok") break;
          queryClient.setQueriesData<PublicEvent[]>(
            { queryKey: ["feed"] },
            (old) => (old ? [newEvent, ...old] : [newEvent])
          );
          queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
          break;
        }

        case "event_updated": {
          const updated = message.data as PublicEvent;
          queryClient.setQueriesData<PublicEvent[]>(
            { queryKey: ["feed"] },
            (old) => {
              if (!old) return [];
              if (updated.bib_number === null || updated.status !== "ok") {
                return old.filter((e) => e.id !== updated.id);
              }
              const idx = old.findIndex((e) => e.id === updated.id);
              if (idx >= 0) {
                const copy = [...old];
                copy[idx] = updated;
                return copy;
              }
              return [updated, ...old];
            }
          );
          queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
          break;
        }

        case "event_deleted": {
          const deletedId = message.id;
          queryClient.setQueriesData<PublicEvent[]>(
            { queryKey: ["feed"] },
            (old) => (old ? old.filter((e) => e.id !== deletedId) : [])
          );
          queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
          break;
        }

        case "stats_updated": {
          const stats = message.data as PublicStats;
          queryClient.setQueriesData({ queryKey: ["stats"] }, () => stats);
          break;
        }
      }
    },
    [queryClient]
  );

  // Ref so the WS connection doesn't tear down when handleMessage changes
  const handlerRef = useRef(handleMessage);
  handlerRef.current = handleMessage;

  useEffect(() => {
    const manager = new WebSocketManager(checkpointId);
    managerRef.current = manager;

    const unsubscribe = manager.subscribe((msg) => {
      if (msg.type === "hello") {
        setIsConnected(true);
      }
      handlerRef.current(msg);
    });

    manager.connect();

    const checkConnection = setInterval(() => {
      setIsConnected(manager.isConnected);
    }, 5000);

    return () => {
      unsubscribe();
      clearInterval(checkConnection);
      manager.disconnect();
    };
  }, [checkpointId]);

  return { isConnected };
}
