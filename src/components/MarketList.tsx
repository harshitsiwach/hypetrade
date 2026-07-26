"use client";

import { useState } from "react";
import { useMarketStore } from "@/store/market-store";
import { CoinIcon } from "./CoinIcon";
import { AnimatedNumber } from "./AnimatedNumber";

type FilterTab = "all" | "gainers" | "losers";

export function MarketList() {
  const { coins, mids, selectedCoin, setSelectedCoin, assetCtxs, meta } = useMarketStore();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("all");

  const filteredCoins = coins.filter((c) =>
    c.toLowerCase().includes(search.toLowerCase())
  );

  const sortedCoins = filteredCoins
    .map((coin) => {
      const idx = meta?.universe.findIndex((u) => u.name === coin) ?? -1;
      const ctx = idx >= 0 ? assetCtxs[idx] : null;
      const prevDayPx = parseFloat(ctx?.prevDayPx || "0");
      const markPx = parseFloat(ctx?.markPx || mids[coin] || "0");
      const change =
        prevDayPx > 0 ? ((markPx - prevDayPx) / prevDayPx) * 100 : 0;
      return { coin, mid: mids[coin], change };
    })
    .filter(({ change }) => {
      if (activeTab === "gainers") return change > 0;
      if (activeTab === "losers") return change < 0;
      return true;
    });

  return (
    <div className="flex flex-col h-full select-none bg-transparent">
      {/* Search Bar */}
      <div className="p-3 border-b border-[#1C2436]">
        <div className="relative flex items-center group">
          <span className="absolute left-3 text-[#6B7A99] group-focus-within:text-[#00E599] transition-colors duration-300">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search markets..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#070A12] border border-[#1C2436] rounded-lg text-white placeholder-[#6B7A99] focus:outline-none focus:border-[#00E599]/60 focus:shadow-[0_0_15px_rgba(0,229,153,0.1)] transition-all duration-300"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-[#1C2436]">
        {(["all", "gainers", "losers"] as FilterTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2.5 text-center uppercase tracking-wider text-xs font-bold transition-all duration-300 relative hover:bg-white/[0.02] ${
              activeTab === tab
                ? "text-[#00E599]"
                : "text-[#6B7A99] hover:text-white"
            }`}
          >
            {tab}
            {activeTab === tab && (
              <>
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#00E599] shadow-[0_0_8px_rgba(0,229,153,0.5)]" />
                <span className="absolute bottom-0 left-0 right-0 h-[6px] bg-[#00E599]/20 blur-sm" />
              </>
            )}
          </button>
        ))}
      </div>

      {/* Table Header */}
      <div className="flex justify-between px-3 py-2 text-xs font-bold text-[#6B7A99] uppercase tracking-wider border-b border-[#1C2436]">
        <span>Asset</span>
        <span>Price / 24h</span>
      </div>

      {/* Coin List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {sortedCoins.map(({ coin, mid, change }, index) => {
          const isSelected = selectedCoin === coin;
          const isPositive = change >= 0;
          const staggerClass = index < 10 ? `stagger-${index + 1}` : "";

          return (
            <button
              key={coin}
              onClick={() => setSelectedCoin(coin)}
              className={`w-full flex items-center justify-between px-3 py-3 text-sm transition-all duration-200 animate-slide-in-left opacity-0 group ${staggerClass} ${
                isSelected
                  ? "bg-[#00E599]/[0.07] border-l-2 border-[#00E599] shadow-[inset_0_0_20px_rgba(0,229,153,0.05)]"
                  : "hover:bg-white/[0.04] border-l-2 border-transparent hover:border-[#00E599]/30 hover:shadow-[inset_0_0_12px_rgba(0,229,153,0.02)]"
              }`}
              style={{ animationFillMode: "forwards" }}
            >
              {/* Coin Icon + Ticker */}
              <div className="flex items-center gap-3 min-w-0">
                <div className={`relative transition-all duration-300 ${isSelected ? "scale-110" : "group-hover:scale-110 group-hover:rotate-[5deg]"}`}>
                  <CoinIcon symbol={coin} size={28} />
                  {isSelected && (
                    <div className="absolute -inset-1 rounded-full bg-[#00E599]/15 blur-sm animate-pulse" />
                  )}
                </div>
                <div className="flex flex-col text-left truncate">
                  <span className={`text-sm font-bold truncate transition-all duration-300 ${
                    isSelected
                      ? "text-[#00E599] text-glow-mint"
                      : "text-white group-hover:text-[#00E599]/80"
                  }`}>
                    {coin}
                  </span>
                  <span className="text-xs text-[#6B7A99] group-hover:text-[#8B9AB9] transition-colors">PERP</span>
                </div>
              </div>

              {/* Price & Change */}
              <div className="flex flex-col items-end">
                <span className="font-mono text-white text-sm font-bold group-hover:text-glow-white transition-all">
                  {mid ? (
                    <AnimatedNumber
                      value={parseFloat(mid)}
                      prefix="$"
                      decimals={parseFloat(mid) < 1 ? 4 : 2}
                      duration={500}
                    />
                  ) : (
                    "—"
                  )}
                </span>
                <span
                  className={`text-xs font-mono font-bold transition-all duration-300 flex items-center gap-0.5 ${
                    isPositive
                      ? "text-[#00E599] group-hover:text-glow-mint"
                      : "text-[#FF4D4D] group-hover:text-glow-red"
                  }`}
                >
                  <span className={`text-xs transition-transform duration-300 ${isPositive ? "group-hover:-translate-y-[1px]" : "group-hover:translate-y-[1px]"}`}>
                    {isPositive ? "▲" : "▼"}
                  </span>
                  {isPositive ? "+" : ""}{change.toFixed(2)}%
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
