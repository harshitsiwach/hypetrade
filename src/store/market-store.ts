import { create } from "zustand";
import type { WsLevel, WsTrade, Candle, AssetCtx, MetaResponse } from "@/lib/hyperliquid/types";
import { hlWebSocket } from "@/lib/hyperliquid/websocket";
import { getMetaAndAssetCtxs, getCandleSnapshot, getAllMids } from "@/lib/hyperliquid/api";

interface MarketState {
  // Meta
  meta: MetaResponse | null;
  assetCtxs: AssetCtx[];
  coins: string[];

  // Selected coin
  selectedCoin: string;
  setSelectedCoin: (coin: string) => void;

  // Order book
  bids: WsLevel[];
  asks: WsLevel[];

  // Recent trades
  trades: WsTrade[];

  // Candles
  candles: Candle[];
  candleInterval: string;
  setCandleInterval: (interval: string) => void;

  // Mid prices
  mids: Record<string, string>;

  // Status
  isInitialized: boolean;
  error: string | null;

  // Actions
  initialize: () => Promise<void>;
  subscribeToCoin: (coin: string) => void;
}

let unsubBook: (() => void) | null = null;
let unsubTrades: (() => void) | null = null;
let unsubCandle: (() => void) | null = null;
let unsubMids: (() => void) | null = null;
let restPollTimer: ReturnType<typeof setInterval> | null = null;

export const useMarketStore = create<MarketState>((set, get) => ({
  meta: null,
  assetCtxs: [],
  coins: [],
  selectedCoin: "BTC",
  bids: [],
  asks: [],
  trades: [],
  candles: [],
  candleInterval: "15m",
  mids: {},
  isInitialized: false,
  error: null,

  setSelectedCoin: (coin: string) => {
    set({ selectedCoin: coin, bids: [], asks: [], trades: [], candles: [] });
    get().subscribeToCoin(coin);
  },

  setCandleInterval: (interval: string) => {
    set({ candleInterval: interval, candles: [] });
    get().subscribeToCoin(get().selectedCoin);
  },

  initialize: async () => {
    // Guard against double-init (React StrictMode)
    if (get().isInitialized) return;

    // 1. Fetch meta + asset contexts via REST (gives us the coin list)
    try {
      const [meta, assetCtxs] = await getMetaAndAssetCtxs();
      const coins = meta.universe.map((u) => u.name);
      set({ meta, assetCtxs, coins, error: null });
      console.log(`[HL] Loaded ${coins.length} markets`);
    } catch (e) {
      console.error("[HL] Failed to fetch meta:", e);
      set({ error: "Failed to load markets. Check your connection." });
      return;
    }

    // 2. Fetch initial prices via REST immediately (no WS dependency)
    try {
      const allMids = await getAllMids();
      if (allMids && Object.keys(allMids).length > 0) {
        set({ mids: allMids });
        console.log(`[HL] Loaded ${Object.keys(allMids).length} prices via REST`);
      }
    } catch (e) {
      console.warn("[HL] REST mids fallback failed:", e);
    }

    set({ isInitialized: true });

    // 3. Connect WebSocket for real-time updates
    hlWebSocket.connect();

    // 4. Subscribe to allMids via WS for live streaming
    if (unsubMids) unsubMids();
    unsubMids = hlWebSocket.subscribe(
      { type: "allMids" },
      "allMids",
      (data) => {
        const d = data as { mids: Record<string, string> };
        if (d && d.mids && Object.keys(d.mids).length > 0) {
          set({ mids: d.mids });
        }
      }
    );

    // 5. REST fallback: poll allMids every 5s in case WS is down
    if (restPollTimer) clearInterval(restPollTimer);
    restPollTimer = setInterval(async () => {
      try {
        const allMids = await getAllMids();
        if (allMids && Object.keys(allMids).length > 0) {
          set({ mids: allMids });
        }
      } catch {
        // silent — WS is probably handling it
      }
    }, 5000);

    // 6. Subscribe to initial coin's book/trades/candles
    get().subscribeToCoin(get().selectedCoin);
  },

  subscribeToCoin: (coin: string) => {
    // Unsubscribe from previous
    unsubBook?.();
    unsubTrades?.();
    unsubCandle?.();

    // Subscribe to L2 book
    unsubBook = hlWebSocket.subscribe(
      { type: "l2Book", coin },
      "l2Book",
      (data) => {
        const d = data as { coin: string; levels: [WsLevel[], WsLevel[]] };
        if (d && d.coin === coin && d.levels) {
          set({ bids: (d.levels[0] || []).slice(0, 15), asks: (d.levels[1] || []).slice(0, 15) });
        }
      }
    );

    // Subscribe to trades
    unsubTrades = hlWebSocket.subscribe(
      { type: "trades", coin },
      "trades",
      (data) => {
        const d = data as WsTrade[];
        if (Array.isArray(d)) {
          const newTrades = [...d].reverse();
          set((state) => ({
            trades: [...newTrades, ...state.trades].slice(0, 50),
          }));
        }
      }
    );

    // Subscribe to candles
    const interval = get().candleInterval;
    unsubCandle = hlWebSocket.subscribe(
      { type: "candle", coin, interval },
      "candle",
      (data) => {
        const d = data as Candle;
        if (!d || !d.t) return;
        set((state) => {
          const candles = [...state.candles];
          const lastIdx = candles.length - 1;
          if (lastIdx >= 0 && candles[lastIdx].t === d.t) {
            candles[lastIdx] = d;
          } else {
            candles.push(d);
          }
          return { candles: candles.slice(-500) };
        });
      }
    );

    // Load historical candles
    const endTime = Date.now();
    const startTime = endTime - 500 * getIntervalMs(interval);
    getCandleSnapshot(coin, interval, startTime, endTime)
      .then((snapshotCandles) => {
        if (Array.isArray(snapshotCandles) && snapshotCandles.length > 0) {
          set((state) => {
            // Merge snapshot with existing candles and deduplicate
            const candleMap = new Map<number, Candle>();
            for (const c of snapshotCandles) candleMap.set(c.t, c);
            for (const c of state.candles) candleMap.set(c.t, c);
            const merged = Array.from(candleMap.values()).sort((a, b) => a.t - b.t);
            return { candles: merged.slice(-500) };
          });
        }
      })
      .catch(console.error);
  },
}));

function getIntervalMs(interval: string): number {
  const map: Record<string, number> = {
    "1m": 60_000,
    "3m": 180_000,
    "5m": 300_000,
    "15m": 900_000,
    "30m": 1_800_000,
    "1h": 3_600_000,
    "2h": 7_200_000,
    "4h": 14_400_000,
    "8h": 28_800_000,
    "12h": 43_200_000,
    "1d": 86_400_000,
    "3d": 259_200_000,
    "1w": 604_800_000,
    "1M": 2_592_000_000,
  };
  return map[interval] || 900_000;
}
