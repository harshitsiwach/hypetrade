"use client";

import { useMarketStore } from "@/store/market-store";

export function RecentTrades() {
  const { trades, selectedCoin } = useMarketStore();

  return (
    <div className="flex flex-col h-full select-none bg-[#151A24]">
      <div className="px-3.5 py-2.5 border-b border-[#262D3D] flex items-center justify-between">
        <h3 className="text-xs font-bold text-[#F3F4F6] uppercase tracking-wider">
          Recent Trades
        </h3>
        <span className="text-[10px] text-[#9CA3AF] font-mono font-medium">{selectedCoin}/USD</span>
      </div>

      <div className="grid grid-cols-3 px-3 py-1.5 text-[10px] font-bold text-[#9CA3AF] uppercase border-b border-[#262D3D] bg-[#0B0E14]/40">
        <span>Price (USD)</span>
        <span className="text-right">Size ({selectedCoin})</span>
        <span className="text-right">Time</span>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-transparent">
        {trades.length === 0 ? (
          <div className="flex items-center justify-center py-6 text-[#9CA3AF] text-xs">
            Waiting for trades...
          </div>
        ) : (
          trades.map((trade, i) => (
            <div key={`${trade.tid}-${i}`} className="grid grid-cols-3 px-3 py-1 text-xs font-mono items-center hover:bg-[#1E2538] transition-colors">
              <span className={`font-semibold ${trade.side === "B" ? "text-[#10B981]" : "text-[#EF4444]"}`}>
                ${parseFloat(trade.px).toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </span>
              <span className="text-right text-[#F3F4F6] font-medium">
                {parseFloat(trade.sz).toFixed(4)}
              </span>
              <span className="text-right text-[#9CA3AF] text-[10px]">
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
