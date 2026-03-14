import { WS_URL } from "./constants";

export type WSMessageType =
  | "hello"
  | "ping"
  | "event_created"
  | "event_updated"
  | "event_deleted"
  | "stats_updated";

export interface WSMessage {
  type: WSMessageType;
  data?: unknown;
  id?: number;
  room?: string;
  server_time?: string;
  ts?: string;
}

type MessageHandler = (message: WSMessage) => void;

const MAX_RECONNECT_DELAY = 30000;
const INITIAL_RECONNECT_DELAY = 1000;
const CLIENT_PING_INTERVAL = 20000;

export class WebSocketManager {
  private ws: WebSocket | null = null;
  private handlers: Set<MessageHandler> = new Set();
  private reconnectDelay = INITIAL_RECONNECT_DELAY;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private url: string;
  private _isConnected = false;
  private shouldReconnect = true;
  private onVisibilityChange: (() => void) | null = null;

  constructor(checkpointId?: string) {
    this.url = checkpointId
      ? `${WS_URL}?checkpoint_id=${checkpointId}`
      : WS_URL;
  }

  get isConnected() {
    return this._isConnected;
  }

  connect() {
    if (this.ws?.readyState === WebSocket.OPEN) return;

    this.shouldReconnect = true;
    this.setupVisibilityHandler();

    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        this._isConnected = true;
        this.reconnectDelay = INITIAL_RECONNECT_DELAY;
        this.startPingLoop();
        this.notifyHandlers({ type: "hello" } as WSMessage);
      };

      this.ws.onmessage = (event) => {
        try {
          const message: WSMessage = JSON.parse(event.data);
          if (message.type === "ping") return;
          this.notifyHandlers(message);
        } catch {
          // ignore malformed messages
        }
      };

      this.ws.onclose = () => {
        this._isConnected = false;
        this.stopPingLoop();
        this.scheduleReconnect();
      };

      this.ws.onerror = () => {
        this._isConnected = false;
        this.ws?.close();
      };
    } catch {
      this._isConnected = false;
      this.scheduleReconnect();
    }
  }

  disconnect() {
    this.shouldReconnect = false;
    this.stopPingLoop();
    this.teardownVisibilityHandler();
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.onclose = null;
      this.ws.close();
      this.ws = null;
    }
    this._isConnected = false;
  }

  subscribe(handler: MessageHandler) {
    this.handlers.add(handler);
    return () => {
      this.handlers.delete(handler);
    };
  }

  private notifyHandlers(message: WSMessage) {
    this.handlers.forEach((handler) => handler(message));
  }

  private startPingLoop() {
    this.stopPingLoop();
    this.pingTimer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        try {
          this.ws.send(JSON.stringify({ type: "ping" }));
        } catch {
          // onclose will handle reconnection
        }
      }
    }, CLIENT_PING_INTERVAL);
  }

  private stopPingLoop() {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  private setupVisibilityHandler() {
    if (this.onVisibilityChange || typeof document === "undefined") return;

    this.onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        if (this.ws?.readyState !== WebSocket.OPEN && this.shouldReconnect) {
          if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
          }
          this.reconnectDelay = INITIAL_RECONNECT_DELAY;
          this.connect();
        }
      }
    };
    document.addEventListener("visibilitychange", this.onVisibilityChange);
  }

  private teardownVisibilityHandler() {
    if (this.onVisibilityChange) {
      document.removeEventListener("visibilitychange", this.onVisibilityChange);
      this.onVisibilityChange = null;
    }
  }

  private scheduleReconnect() {
    if (!this.shouldReconnect) return;

    this.reconnectTimer = setTimeout(() => {
      this.reconnectDelay = Math.min(
        this.reconnectDelay * 2,
        MAX_RECONNECT_DELAY
      );
      this.connect();
    }, this.reconnectDelay);
  }
}
