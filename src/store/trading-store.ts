import { create } from "zustand";
import { useWalletStore } from "./wallet-store";
import { useMarketStore } from "./market-store";

interface TradingState {
  isSubmitting: boolean;
  lastError: string | null;
  lastSuccess: string | null;

  placeLimitOrder: (params: {
    coin: string;
    isBuy: boolean;
    price: string;
    size: string;
    reduceOnly?: boolean;
    tif?: "Gtc" | "Ioc" | "Alo";
  }) => Promise<boolean>;

  placeMarketOrder: (params: {
    coin: string;
    isBuy: boolean;
    size: string;
    reduceOnly?: boolean;
  }) => Promise<boolean>;

  cancelOrder: (coin: string, oid: number) => Promise<boolean>;
  clearMessages: () => void;
}

export const useTradingStore = create<TradingState>((set) => ({
  isSubmitting: false,
  lastError: null,
  lastSuccess: null,

  clearMessages: () => set({ lastError: null, lastSuccess: null }),

  placeLimitOrder: async ({ coin, isBuy, price, size, reduceOnly = false, tif = "Gtc" }) => {
    set({ isSubmitting: true, lastError: null, lastSuccess: null });
    try {
      const { provider, address } = useWalletStore.getState();
      const { meta } = useMarketStore.getState();

      if (!provider || !address) {
        set({ lastError: "Wallet not connected", isSubmitting: false });
        return false;
      }
      if (!meta) {
        set({ lastError: "Market data not loaded", isSubmitting: false });
        return false;
      }

      const assetIndex = meta.universe.findIndex((u) => u.name === coin);
      if (assetIndex === -1) {
        set({ lastError: `Unknown asset: ${coin}`, isSubmitting: false });
        return false;
      }

      const signer = await provider.getSigner();
      const { ExchangeClient, HttpTransport } = await import("@nktkas/hyperliquid");

      const exchangeClient = new ExchangeClient({
        transport: new HttpTransport(),
        wallet: signer,
      });

      const result = await exchangeClient.order({
        orders: [
          {
            a: assetIndex,
            b: isBuy,
            p: price,
            s: size,
            r: reduceOnly,
            t: { limit: { tif } },
          },
        ],
        grouping: "na",
      });

      const statuses = result?.response?.data?.statuses;
      if (statuses && statuses.length > 0) {
        const status = statuses[0];
        if (typeof status === "object" && "error" in status) {
          set({ lastError: String(status.error), isSubmitting: false });
          return false;
        }
        if (typeof status === "object" && "resting" in status) {
          set({
            lastSuccess: `Order placed (OID: ${status.resting.oid})`,
            isSubmitting: false,
          });
          return true;
        }
        if (typeof status === "object" && "filled" in status) {
          set({
            lastSuccess: `Order filled: ${status.filled.totalSz} @ ${status.filled.avgPx}`,
            isSubmitting: false,
          });
          return true;
        }
      }

      set({ lastSuccess: "Order submitted", isSubmitting: false });
      return true;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Order failed";
      set({ lastError: msg, isSubmitting: false });
      return false;
    }
  },

  placeMarketOrder: async ({ coin, isBuy, size, reduceOnly = false }) => {
    set({ isSubmitting: true, lastError: null, lastSuccess: null });
    try {
      const { provider, address } = useWalletStore.getState();
      const { meta, mids } = useMarketStore.getState();

      if (!provider || !address) {
        set({ lastError: "Wallet not connected", isSubmitting: false });
        return false;
      }
      if (!meta) {
        set({ lastError: "Market data not loaded", isSubmitting: false });
        return false;
      }

      const assetIndex = meta.universe.findIndex((u) => u.name === coin);
      if (assetIndex === -1) {
        set({ lastError: `Unknown asset: ${coin}`, isSubmitting: false });
        return false;
      }

      // For market orders, use IOC with slippage-adjusted price
      const mid = parseFloat(mids[coin] || "0");
      const slippage = 0.01;
      const price = isBuy
        ? (mid * (1 + slippage)).toFixed(6)
        : (mid * (1 - slippage)).toFixed(6);

      const signer = await provider.getSigner();
      const { ExchangeClient, HttpTransport } = await import("@nktkas/hyperliquid");

      const exchangeClient = new ExchangeClient({
        transport: new HttpTransport(),
        wallet: signer,
      });

      const result = await exchangeClient.order({
        orders: [
          {
            a: assetIndex,
            b: isBuy,
            p: price,
            s: size,
            r: reduceOnly,
            t: { limit: { tif: "Ioc" } },
          },
        ],
        grouping: "na",
      });

      const statuses = result?.response?.data?.statuses;
      if (statuses && statuses.length > 0) {
        const status = statuses[0];
        if (typeof status === "object" && "error" in status) {
          set({ lastError: String(status.error), isSubmitting: false });
          return false;
        }
        if (typeof status === "object" && "filled" in status) {
          set({
            lastSuccess: `Filled: ${status.filled.totalSz} @ ${status.filled.avgPx}`,
            isSubmitting: false,
          });
          return true;
        }
      }

      set({ lastSuccess: "Market order submitted", isSubmitting: false });
      return true;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Order failed";
      set({ lastError: msg, isSubmitting: false });
      return false;
    }
  },

  cancelOrder: async (coin, oid) => {
    set({ isSubmitting: true, lastError: null, lastSuccess: null });
    try {
      const { provider, address } = useWalletStore.getState();
      const { meta } = useMarketStore.getState();

      if (!provider || !address || !meta) {
        set({ lastError: "Wallet not connected or data not loaded", isSubmitting: false });
        return false;
      }

      const assetIndex = meta.universe.findIndex((u) => u.name === coin);
      const signer = await provider.getSigner();
      const { ExchangeClient, HttpTransport } = await import("@nktkas/hyperliquid");

      const exchangeClient = new ExchangeClient({
        transport: new HttpTransport(),
        wallet: signer,
      });

      await exchangeClient.cancel({
        cancels: [{ a: assetIndex, o: oid }],
      });

      set({ lastSuccess: "Order cancelled", isSubmitting: false });
      return true;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Cancel failed";
      set({ lastError: msg, isSubmitting: false });
      return false;
    }
  },
}));
