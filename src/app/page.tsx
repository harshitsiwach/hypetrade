"use client";

import { useEffect } from "react";
import { useMarketStore } from "@/store/market-store";
import { WalletConnect } from "@/components/WalletConnect";
import { MarketList } from "@/components/MarketList";
import { PriceChart } from "@/components/PriceChart";
import { OrderBook } from "@/components/OrderBook";
import { TradingPanel } from "@/components/TradingPanel";
import { Positions } from "@/components/Positions";

import { ThinkingOrb } from "thinking-orbs";

export default function Home() {
  const initialize = useMarketStore((s) => s.initialize);
  const isInitialized = useMarketStore((s) => s.isInitialized);
  const error = useMarketStore((s) => s.error);
  const coins = useMarketStore((s) => s.coins);
  const assetCtxs = useMarketStore((s) => s.assetCtxs);

  useEffect(() => {
    initialize();
  }, [initialize]);

  const totalVolume = assetCtxs.reduce((acc, ctx) => acc + (parseFloat(ctx.dayNtlVlm) || 0), 0);
  const formatTotalVol = (vol: number) => {
    if (vol >= 1e9) return `$${(vol / 1e9).toFixed(2)}B`;
    if (vol >= 1e6) return `$${(vol / 1e6).toFixed(2)}M`;
    return `$${vol.toFixed(0)}`;
  };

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
        <div className="flex flex-col items-center gap-6">
          <ThinkingOrb state="working" size={64} theme="dark" />
          <p className="text-sm text-zinc-500 tracking-widest uppercase font-medium">Loading Markets</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#070A12] text-white overflow-hidden select-none font-sans">
      {/* Top Navigation Bar */}
      <header className="flex items-center justify-between px-4 h-14 bg-[#070A12] border-b border-[#1C2436] text-sm shrink-0">
        {/* Left: Brand logo & stats */}
        <div className="flex items-center gap-6">
          <h1 className="text-lg font-black tracking-tight text-white">
            <span className="text-[#00E599]">Hyper</span>Trade
          </h1>

          <div className="hidden xl:flex items-center gap-5 text-[10px] text-[#6B7A99] font-mono">
            <div className="flex flex-col">
              <span className="uppercase tracking-wider">CRYPTOS</span>
              <strong className="text-white font-bold text-xs">{coins.length || 232}</strong>
            </div>
            <div className="flex flex-col">
              <span className="uppercase tracking-wider">MARKET CAP</span>
              <div className="flex items-center gap-1">
                <strong className="text-[#00E599] font-bold text-xs">$2.38T</strong>
                <span className="text-[#00E599] text-[9px] font-bold">+1.57%</span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="uppercase tracking-wider">24H VOL</span>
              <div className="flex items-center gap-1">
                <strong className="text-white font-bold text-xs">{formatTotalVol(totalVolume) || "$3.85B"}</strong>
                <span className="text-[#FF4D4D] text-[9px] font-bold">-0.8%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center: Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-bold">
          <button className="relative py-1 text-[#00E599] font-bold transition-colors">
            Trade
            <span className="absolute bottom-[-4px] left-0 right-0 h-[2px] bg-[#00E599]" />
          </button>
          <button className="py-1 text-[#6B7A99] hover:text-white transition-colors">
            Markets
          </button>
          <button className="py-1 text-[#6B7A99] hover:text-white transition-colors">
            Portfolio
          </button>
          <button className="py-1 text-[#6B7A99] hover:text-white transition-colors">
            History
          </button>
        </nav>

        {/* Right: Connect Wallet + icons */}
        <div className="flex items-center gap-2">
          <WalletConnect />
          <button className="p-2 text-[#6B7A99] hover:text-white transition-colors" title="Notifications">
            <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
          </button>
          <button className="p-2 text-[#6B7A99] hover:text-white transition-colors" title="Settings">
            <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex min-h-0">
        {/* Left Sidebar: Market Selection */}
        <aside className="w-[280px] bg-[#0F1420] border-r border-[#1C2436] overflow-hidden hidden lg:flex flex-col shrink-0">
          <MarketList />
        </aside>

        {/* Center Section: Chart & Positions */}
        <main className="flex-1 flex flex-col min-w-0">
          {/* Chart Panel */}
          <div className="flex-1 min-h-0 bg-[#0F1420] overflow-hidden">
            <PriceChart />
          </div>

          {/* Positions / Unconnected State Panel */}
          <div className="h-[280px] bg-[#0F1420] border-t border-[#1C2436] overflow-hidden shrink-0">
            <Positions />
          </div>
        </main>

        {/* Right Sidebar: Order Book & Trading Terminal */}
        <aside className="w-[340px] flex flex-col border-l border-[#1C2436] shrink-0">
          {/* Order Book Panel */}
          <div className="flex-1 min-h-0 bg-[#0F1420] overflow-hidden">
            <OrderBook />
          </div>

          {/* Trade Terminal Panel */}
          <div className="h-[420px] bg-[#0F1420] border-t border-[#1C2436] overflow-hidden shrink-0">
            <TradingPanel />
          </div>
        </aside>
      </div>
    </div>
  );
}
