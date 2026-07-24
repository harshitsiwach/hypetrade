const WS_URL = process.env.NEXT_PUBLIC_HL_WS_URL || "wss://api.hyperliquid.xyz/ws";

type MessageHandler = (data: unknown) => void;

class HyperliquidWebSocket {
  private ws: WebSocket | null = null;
  private handlers: Map<string, Set<MessageHandler>> = new Map();
  private subscriptions: Array<Record<string, unknown>> = [];
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private isManualClose = false;

  connect() {
    if (this.ws?.readyState === WebSocket.OPEN) return;
    this.isManualClose = false;
    this.ws = new WebSocket(WS_URL);

    this.ws.onopen = () => {
      // Re-subscribe to all previous subscriptions
      for (const sub of this.subscriptions) {
        this.send({ method: "subscribe", subscription: sub });
      }
      // Start heartbeat
      this.pingTimer = setInterval(() => {
        this.send({ method: "ping" });
      }, 30000);
    };

    this.ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.channel === "pong" || msg.channel === "subscriptionResponse") return;
        const channel = msg.channel as string;
        if (channel && this.handlers.has(channel)) {
          for (const handler of this.handlers.get(channel)!) {
            handler(msg.data);
          }
        }
      } catch {
        // ignore parse errors
      }
    };

    this.ws.onclose = () => {
      this.cleanup();
      if (!this.isManualClose) {
        this.reconnectTimer = setTimeout(() => this.connect(), 2000);
      }
    };

    this.ws.onerror = () => {
      this.ws?.close();
    };
  }

  private cleanup() {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  disconnect() {
    this.isManualClose = true;
    this.cleanup();
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.ws?.close();
    this.ws = null;
  }

  private send(msg: Record<string, unknown>) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(msg));
    }
  }

  subscribe(
    subscription: Record<string, unknown>,
    channel: string,
    handler: MessageHandler
  ) {
    if (!this.handlers.has(channel)) {
      this.handlers.set(channel, new Set());
    }
    this.handlers.get(channel)!.add(handler);

    // Track subscription for reconnection
    const subKey = JSON.stringify(subscription);
    if (!this.subscriptions.find((s) => JSON.stringify(s) === subKey)) {
      this.subscriptions.push(subscription);
    }

    this.send({ method: "subscribe", subscription });
    return () => this.unsubscribe(subscription, channel, handler);
  }

  unsubscribe(
    subscription: Record<string, unknown>,
    channel: string,
    handler: MessageHandler
  ) {
    const handlers = this.handlers.get(channel);
    if (handlers) {
      handlers.delete(handler);
      if (handlers.size === 0) {
        this.handlers.delete(channel);
        this.send({ method: "unsubscribe", subscription });
        const subKey = JSON.stringify(subscription);
        this.subscriptions = this.subscriptions.filter(
          (s) => JSON.stringify(s) !== subKey
        );
      }
    }
  }
}

// Singleton instance
export const hlWebSocket = new HyperliquidWebSocket();
