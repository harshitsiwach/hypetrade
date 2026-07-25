"use client";

import { useState } from "react";
import { useMarketStore } from "@/store/market-store";
import { CoinIcon } from "./CoinIcon";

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
        <div className="relative flex items-center">
          <span className="absolute left-3 text-[#6B7A99]">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search markets..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#070A12] border border-[#1C2436] rounded-lg text-white placeholder-[#6B7A99] focus:outline-none focus:border-[#00E599]/60 transition-all"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-[#1C2436] text-xs">
        {(["all", "gainers", "losers"] as FilterTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 text-center uppercase tracking-wider text-[10px] font-bold transition-all relative ${
              activeTab === tab
                ? "text-[#00E599]"
                : "text-[#6B7A99] hover:text-white"
            }`}
          >
            {tab}
            {activeTab === tab && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#00E599]" />
            )}
          </button>
        ))}
      </div>

      {/* Table Header */}
      <div className="flex justify-between px-3 py-1.5 text-[9px] font-bold text-[#6B7A99] uppercase tracking-wider border-b border-[#1C2436]">
        <span>Asset</span>
        <span>Price / 24h</span>
      </div>

      {/* Coin List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {sortedCoins.map(({ coin, mid, change }) => {
          const isSelected = selectedCoin === coin;
          const isPositive = change >= 0;

          return (
            <button
              key={coin}
              onClick={() => setSelectedCoin(coin)}
              className={`w-full flex items-center justify-between px-3 py-2.5 text-xs transition-colors ${
                isSelected
                  ? "bg-[#00E599]/[0.07] border-l-2 border-[#00E599]"
                  : "hover:bg-white/[0.02] border-l-2 border-transparent"
              }`}
            >
              {/* Coin Icon + Ticker */}
              <div className="flex items-center gap-2.5 min-w-0">
                <CoinIcon symbol={coin} size={24} />
                <div className="flex flex-col text-left truncate">
                  <span className={`text-xs font-bold truncate ${isSelected ? "text-[#00E599]" : "text-white"}`}>
                    {coin}
                  </span>
                  <span className="text-[9px] text-[#6B7A99]">PERP</span>
                </div>
              </div>

              {/* Price & Change */}
              <div className="flex flex-col items-end">
                <span className="font-mono text-white text-xs font-bold">
                  {mid ? (
                    `$${parseFloat(mid).toLocaleString(undefined, {
                      maximumFractionDigits: parseFloat(mid) < 1 ? 4 : 2,
                    })}`
                  ) : (
                    "—"
                  )}
                </span>
                <span
                  className={`text-[10px] font-mono font-bold ${
                    isPositive ? "text-[#00E599]" : "text-[#FF4D4D]"
                  }`}
                >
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
