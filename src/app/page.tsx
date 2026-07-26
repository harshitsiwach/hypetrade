"use client";

import { useEffect } from "react";
import { useMarketStore } from "@/store/market-store";
import { WalletConnect } from "@/components/WalletConnect";
import { MarketList } from "@/components/MarketList";
import { PriceChart } from "@/components/PriceChart";
import { OrderBook } from "@/components/OrderBook";
import { TradingPanel } from "@/components/TradingPanel";
import { Positions } from "@/components/Positions";
import { TypewriterText } from "@/components/TypewriterText";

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
        <div className="text-center animate-scale-in">
          <div className="text-4xl mb-4">⚠️</div>
          <p className="text-zinc-400 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500 transition-all hover:shadow-[0_0_20px_rgba(0,229,153,0.3)]"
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
      <div className="h-screen flex items-center justify-center bg-[#070A12] text-zinc-100 relative overflow-hidden">
        {/* Animated background orbs */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-[#00E599]/8 rounded-full blur-[100px] animate-float-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-cyan-500/8 rounded-full blur-[80px] animate-float-reverse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-purple-500/5 rounded-full blur-[60px] animate-float-slow" style={{ animationDelay: '2s' }} />

        <div className="flex flex-col items-center gap-6 relative z-10">
          <ThinkingOrb state="working" size={64} theme="dark" />
          <TypewriterText
            text="Loading Markets"
            speed={60}
            className="text-sm text-zinc-500 tracking-widest uppercase font-medium"
            cursorChar="▊"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#070A12] text-white overflow-hidden select-none font-sans relative">
      {/* Animated background elements */}
      <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-[#00E599]/[0.04] rounded-full blur-[120px] pointer-events-none animate-float-slow" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[35%] h-[35%] bg-cyan-500/[0.04] rounded-full blur-[100px] pointer-events-none animate-float-reverse" />
      <div className="absolute top-[30%] right-[20%] w-[20%] h-[20%] bg-purple-500/[0.03] rounded-full blur-[80px] pointer-events-none animate-float-slow" style={{ animationDelay: '4s' }} />

      {/* Cyber grid overlay */}
      <div className="absolute inset-0 cyber-grid pointer-events-none opacity-50" />

      {/* Top Navigation Bar */}
      <header className="relative z-20 flex items-center justify-between px-5 h-16 bg-[#070A12]/90 backdrop-blur-sm border-b border-[#1C2436] text-sm shrink-0">
        {/* Left: Brand logo & stats */}
        <div className="flex items-center gap-8">
          <h1 className="text-xl font-black tracking-tight text-white cursor-pointer hover:scale-105 transition-transform">
            <span className="gradient-text-mint">Hyper</span>Trade
          </h1>

          <div className="hidden xl:flex items-center gap-6 text-xs text-[#6B7A99] font-mono">
            <div className="flex flex-col animate-slide-in-up stagger-1 opacity-0 hover:bg-white/[0.03] rounded-lg px-2 py-1 -mx-2 -my-1 transition-colors cursor-default" style={{ animationFillMode: 'forwards' }}>
              <span className="uppercase tracking-wider text-xs">CRYPTOS</span>
              <strong className="text-white font-bold text-sm">{coins.length || 232}</strong>
            </div>
            <div className="flex flex-col animate-slide-in-up stagger-2 opacity-0 hover:bg-white/[0.03] rounded-lg px-2 py-1 -mx-2 -my-1 transition-colors cursor-default" style={{ animationFillMode: 'forwards' }}>
              <span className="uppercase tracking-wider text-xs">MARKET CAP</span>
              <div className="flex items-center gap-1.5">
                <strong className="text-[#00E599] font-bold text-sm text-glow-mint">$2.38T</strong>
                <span className="text-[#00E599] text-xs font-bold bg-[#00E599]/10 px-1.5 py-0.5 rounded">+1.57%</span>
              </div>
            </div>
            <div className="flex flex-col animate-slide-in-up stagger-3 opacity-0 hover:bg-white/[0.03] rounded-lg px-2 py-1 -mx-2 -my-1 transition-colors cursor-default" style={{ animationFillMode: 'forwards' }}>
              <span className="uppercase tracking-wider text-xs">24H VOL</span>
              <div className="flex items-center gap-1.5">
                <strong className="text-white font-bold text-sm">{formatTotalVol(totalVolume) || "$3.85B"}</strong>
                <span className="text-[#FF4D4D] text-xs font-bold bg-[#FF4D4D]/10 px-1.5 py-0.5 rounded">-0.8%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center: Navigation Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-bold">
          <button className="relative py-1.5 text-[#00E599] font-bold transition-all text-sm group">
            Trade
            <span className="absolute bottom-[-4px] left-0 right-0 h-[2px] bg-[#00E599] shadow-[0_0_8px_rgba(0,229,153,0.6)]" />
            <span className="absolute bottom-[-4px] left-0 right-0 h-[2px] bg-[#00E599] blur-[4px] opacity-50" />
          </button>
          <button className="py-1.5 text-sm text-[#6B7A99] hover:text-white transition-all duration-300 hover:text-glow-white relative group hover:-translate-y-[1px]">
            Markets
            <span className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-0 h-[2px] bg-[#00E599] group-hover:w-full transition-all duration-300 shadow-[0_0_6px_rgba(0,229,153,0.4)]" />
          </button>
          <button className="py-1.5 text-sm text-[#6B7A99] hover:text-white transition-all duration-300 hover:text-glow-white relative group hover:-translate-y-[1px]">
            Portfolio
            <span className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-0 h-[2px] bg-[#00E599] group-hover:w-full transition-all duration-300 shadow-[0_0_6px_rgba(0,229,153,0.4)]" />
          </button>
          <button className="py-1.5 text-sm text-[#6B7A99] hover:text-white transition-all duration-300 hover:text-glow-white relative group hover:-translate-y-[1px]">
            History
            <span className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 w-0 h-[2px] bg-[#00E599] group-hover:w-full transition-all duration-300 shadow-[0_0_6px_rgba(0,229,153,0.4)]" />
          </button>
        </nav>

        {/* Right: Connect Wallet + icons */}
        <div className="flex items-center gap-2.5">
          <WalletConnect />
          <button className="p-2.5 rounded-lg text-[#6B7A99] hover:text-white hover:bg-white/[0.05] transition-all duration-300 hover:scale-110 hover:shadow-[0_0_12px_rgba(0,229,153,0.1)]" title="Notifications">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
          </button>
          <button className="p-2.5 rounded-lg text-[#6B7A99] hover:text-white hover:bg-white/[0.05] transition-all duration-300 hover:rotate-90 hover:shadow-[0_0_12px_rgba(0,229,153,0.1)]" title="Settings">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 flex min-h-0">
        {/* Left Sidebar: Market Selection */}
        <aside className="w-[280px] bg-[#0F1420]/90 backdrop-blur-sm border-r border-[#1C2436] overflow-hidden hidden lg:flex flex-col shrink-0 panel-glow">
          <MarketList />
        </aside>

        {/* Center Section: Chart & Positions */}
        <main className="flex-1 flex flex-col min-w-0">
          {/* Chart Panel */}
          <div className="flex-1 min-h-0 bg-[#0F1420]/90 overflow-hidden">
            <PriceChart />
          </div>

          {/* Positions / Unconnected State Panel */}
          <div className="h-[280px] bg-[#0F1420]/90 border-t border-[#1C2436] overflow-hidden shrink-0">
            <Positions />
          </div>
        </main>

        {/* Right Sidebar: Order Book & Trading Terminal */}
        <aside className="w-[340px] flex flex-col border-l border-[#1C2436] shrink-0">
          {/* Order Book Panel */}
          <div className="flex-1 min-h-0 bg-[#0F1420]/90 overflow-hidden panel-glow">
            <OrderBook />
          </div>

          {/* Trade Terminal Panel */}
          <div className="h-[420px] bg-[#0F1420]/90 border-t border-[#1C2436] overflow-hidden shrink-0">
            <TradingPanel />
          </div>
        </aside>
      </div>
    </div>
  );
}
