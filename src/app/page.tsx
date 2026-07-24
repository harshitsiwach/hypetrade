"use client";

import { useEffect } from "react";
import { useMarketStore } from "@/store/market-store";
import { WalletConnect } from "@/components/WalletConnect";
import { MarketList } from "@/components/MarketList";
import { PriceChart } from "@/components/PriceChart";
import { OrderBook } from "@/components/OrderBook";
import { TradingPanel } from "@/components/TradingPanel";
import { Positions } from "@/components/Positions";
import { RecentTrades } from "@/components/RecentTrades";

export default function Home() {
  const initialize = useMarketStore((s) => s.initialize);
  const isInitialized = useMarketStore((s) => s.isInitialized);
  const error = useMarketStore((s) => s.error);
  const coins = useMarketStore((s) => s.coins);

  useEffect(() => {
    initialize();
  }, [initialize]);

  // Error state
  if (error) {
    return (
      <div className="h-screen flex items-center justify-center bg-zinc-950 text-zinc-100">
        <div className="text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <p className="text-zinc-400 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Loading state
  if (!isInitialized || coins.length === 0) {
    return (
      <div className="h-screen flex items-center justify-center bg-zinc-950 text-zinc-100">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-zinc-500">Loading markets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-zinc-950 text-zinc-100 overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-2 border-b border-zinc-800 bg-zinc-900/50">
        <div className="flex items-center gap-3">
          <h1 className="text-sm font-bold tracking-tight">
            <span className="text-emerald-400">Hyper</span>Trader
          </h1>
          <span className="text-[10px] px-1.5 py-0.5 bg-zinc-800 rounded text-zinc-500">
            Hyperliquid DEX
          </span>
        </div>
        <WalletConnect />
      </header>

      {/* Main trading layout */}
      <div className="flex-1 flex min-h-0">
        {/* Left: Market list */}
        <aside className="w-56 border-r border-zinc-800 bg-zinc-900/30 hidden lg:block">
          <MarketList />
        </aside>

        {/* Center: Chart + Positions */}
        <main className="flex-1 flex flex-col min-w-0">
          {/* Chart */}
          <div className="flex-1 min-h-0 border-b border-zinc-800">
            <PriceChart />
          </div>

          {/* Positions / Orders */}
          <div className="h-52 border-t border-zinc-800 bg-zinc-900/30">
            <Positions />
          </div>
        </main>

        {/* Right: Order book + Trading + Trades */}
        <aside className="w-72 border-l border-zinc-800 bg-zinc-900/30 flex flex-col xl:w-80">
          {/* Order book */}
          <div className="h-[40%] border-b border-zinc-800">
            <OrderBook />
          </div>

          {/* Trading panel */}
          <div className="h-[35%] border-b border-zinc-800">
            <TradingPanel />
          </div>

          {/* Recent trades */}
          <div className="flex-1 min-h-0">
            <RecentTrades />
          </div>
        </aside>
      </div>
    </div>
  );
}
