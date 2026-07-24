"use client";

import { useState } from "react";
import { useMarketStore } from "@/store/market-store";

export function MarketList() {
  const { coins, mids, assetCtxs, meta, selectedCoin, setSelectedCoin } = useMarketStore();
  const [search, setSearch] = useState("");

  const filteredCoins = coins.filter((c) =>
    c.toLowerCase().includes(search.toLowerCase())
  );

  // Sort by volume (top 30)
  const sortedCoins = filteredCoins
    .map((coin) => {
      const idx = meta?.universe.findIndex((u) => u.name === coin) ?? -1;
      const ctx = idx >= 0 ? assetCtxs[idx] : null;
      return { coin, ctx };
    })
    .sort((a, b) => {
      const volA = a.ctx ? parseFloat(a.ctx.dayNtlVlm) : 0;
      const volB = b.ctx ? parseFloat(b.ctx.dayNtlVlm) : 0;
      return volB - volA;
    })
    .slice(0, 40);

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-zinc-800">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search markets..."
          className="w-full px-2 py-1.5 text-xs bg-zinc-800 border border-zinc-700 rounded-md text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
        />
      </div>

      <div className="grid grid-cols-3 px-3 py-1 text-[10px] text-zinc-500 uppercase border-b border-zinc-800/50">
        <span>Market</span>
        <span className="text-right">Price</span>
        <span className="text-right">24h</span>
      </div>

      <div className="flex-1 overflow-auto">
        {sortedCoins.map(({ coin, ctx }) => {
          const mid = mids[coin];
          const prevDayPx = ctx?.prevDayPx;
          const change = mid && prevDayPx
            ? ((parseFloat(mid) - parseFloat(prevDayPx)) / parseFloat(prevDayPx)) * 100
            : 0;

          return (
            <button
              key={coin}
              onClick={() => setSelectedCoin(coin)}
              className={`w-full grid grid-cols-3 px-3 py-1.5 text-xs transition-colors ${
                selectedCoin === coin
                  ? "bg-zinc-800/80 border-l-2 border-emerald-500"
                  : "hover:bg-zinc-800/40 border-l-2 border-transparent"
              }`}
            >
              <span className="text-left font-medium text-zinc-200">{coin}</span>
              <span className="text-right font-mono text-zinc-300">
                {mid ? parseFloat(mid).toLocaleString(undefined, { maximumFractionDigits: mid.length > 6 ? 4 : 2 }) : "—"}
              </span>
              <span className={`text-right font-mono ${change >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                {change >= 0 ? "+" : ""}{change.toFixed(2)}%
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
