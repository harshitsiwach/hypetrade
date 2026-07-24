"use client";

import { useMarketStore } from "@/store/market-store";

export function RecentTrades() {
  const { trades, selectedCoin } = useMarketStore();

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-zinc-800 flex items-center justify-between">
        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
          Recent Trades
        </h3>
        <span className="text-xs text-zinc-500">{selectedCoin}</span>
      </div>

      <div className="grid grid-cols-3 px-3 py-1 text-[10px] text-zinc-500 uppercase">
        <span>Price</span>
        <span className="text-right">Size</span>
        <span className="text-right">Time</span>
      </div>

      <div className="flex-1 overflow-auto">
        {trades.length === 0 ? (
          <div className="flex items-center justify-center py-6 text-zinc-500 text-xs">
            Waiting for trades...
          </div>
        ) : (
          trades.map((trade, i) => (
            <div key={`${trade.tid}-${i}`} className="grid grid-cols-3 px-3 py-[1px] text-xs font-mono">
              <span className={trade.side === "B" ? "text-emerald-400" : "text-red-400"}>
                {parseFloat(trade.px).toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </span>
              <span className="text-right text-zinc-300">
                {parseFloat(trade.sz).toFixed(4)}
              </span>
              <span className="text-right text-zinc-500">
                {new Date(trade.time).toLocaleTimeString(undefined, {
                  hour12: false,
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
