import { create } from "zustand";
import { BrowserProvider, Eip1193Provider } from "ethers";
import type { ClearinghouseState, OpenOrder, Fill } from "@/lib/hyperliquid/types";
import { getClearinghouseState, getOpenOrders, getUserFills } from "@/lib/hyperliquid/api";
import { hlWebSocket } from "@/lib/hyperliquid/websocket";

interface WalletState {
  address: string | null;
  provider: BrowserProvider | null;
  isConnected: boolean;
  isConnecting: boolean;

  // Account data
  clearinghouseState: ClearinghouseState | null;
  openOrders: OpenOrder[];
  fills: Fill[];

  // Actions
  connect: () => Promise<void>;
  disconnect: () => void;
  refreshAccountData: () => Promise<void>;
}

let unsubClearinghouse: (() => void) | null = null;
let unsubOrders: (() => void) | null = null;
let unsubFills: (() => void) | null = null;

export const useWalletStore = create<WalletState>((set, get) => ({
  address: null,
  provider: null,
  isConnected: false,
  isConnecting: false,
  clearinghouseState: null,
  openOrders: [],
  fills: [],

  connect: async () => {
    if (typeof window === "undefined") return;
    const ethereum = (window as unknown as { ethereum?: Eip1193Provider }).ethereum;
    if (!ethereum) {
      alert("Please install MetaMask or another Web3 wallet");
      return;
    }

    set({ isConnecting: true });
    try {
      const provider = new BrowserProvider(ethereum);
      const accounts = await provider.send("eth_requestAccounts", []).catch((err) => {
        console.warn("Wallet connection request rejected:", err);
        return [];
      });
      const address = accounts[0]?.toLowerCase();

      if (address) {
        set({ address, provider, isConnected: true, isConnecting: false });

        // Subscribe to real-time account updates
        unsubClearinghouse = hlWebSocket.subscribe(
          { type: "clearinghouseState", user: address },
          "clearinghouseState",
          (data) => {
            const d = data as { clearinghouseState: ClearinghouseState };
            set({ clearinghouseState: d.clearinghouseState });
          }
        );

        unsubOrders = hlWebSocket.subscribe(
          { type: "openOrders", user: address },
          "openOrders",
          (data) => {
            const d = data as { orders: OpenOrder[] };
            set({ openOrders: d.orders || [] });
          }
        );

        unsubFills = hlWebSocket.subscribe(
          { type: "userFills", user: address },
          "userFills",
          (data) => {
            const d = data as { fills: Fill[]; isSnapshot?: boolean };
            if (d.isSnapshot) {
              set({ fills: d.fills });
            } else {
              set((state) => ({
                fills: [...d.fills.reverse(), ...state.fills].slice(0, 100),
              }));
            }
          }
        );

        // Initial data load
        get().refreshAccountData();
      }
    } catch (e) {
      console.error("Failed to connect wallet:", e);
      set({ isConnecting: false });
    }
  },

  disconnect: () => {
    unsubClearinghouse?.();
    unsubOrders?.();
    unsubFills?.();
    set({
      address: null,
      provider: null,
      isConnected: false,
      clearinghouseState: null,
      openOrders: [],
      fills: [],
    });
  },

  refreshAccountData: async () => {
    const { address } = get();
    if (!address) return;

    try {
      const [state, orders, fills] = await Promise.all([
        getClearinghouseState(address),
        getOpenOrders(address),
        getUserFills(address),
      ]);
      set({ clearinghouseState: state, openOrders: orders, fills });
    } catch (e) {
      console.error("Failed to refresh account data:", e);
    }
  },
}));
