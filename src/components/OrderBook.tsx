"use client";

import { useMarketStore } from "@/store/market-store";

function formatPrice(px: string) {
  const num = parseFloat(px);
  if (num >= 1000) return num.toFixed(1);
  if (num >= 1) return num.toFixed(3);
  return num.toFixed(5);
}

function formatSize(sz: string) {
  const num = parseFloat(sz);
  if (num >= 1000) return (num / 1000).toFixed(2) + "K";
  if (num >= 1) return num.toFixed(3);
  return num.toFixed(5);
}

export function OrderBook() {
  const { bids, asks, selectedCoin, mids } = useMarketStore();

  const mid = mids[selectedCoin];
  const bestBid = bids[0] ? parseFloat(bids[0].px) : 0;
  const bestAsk = asks[0] ? parseFloat(asks[0].px) : 0;
  const spread = bestAsk && bestBid ? (bestAsk - bestBid).toFixed(2) : "0";

  const maxSize = Math.max(
    ...bids.map((b) => parseFloat(b.sz)),
    ...asks.map((a) => parseFloat(a.sz)),
    1
  );

  return (
    <div className="flex flex-col h-full select-none bg-transparent">
      {/* Header */}
      <div className="px-3 py-2 border-b border-[#1C2436] flex items-center justify-between">
        <h3 className="text-[10px] font-bold text-white uppercase tracking-wider">
          ORDER BOOK
        </h3>
        <div className="flex items-center gap-1 text-[#6B7A99]">
          <button className="p-0.5 hover:text-white transition-colors" title="Both Asks & Bids">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <button className="p-0.5 text-[#00E599]" title="Bids Only">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
          </button>
          <button className="p-0.5 text-[#FF4D4D]" title="Asks Only">
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
        </div>
      </div>

      {/* Column Headers */}
      <div className="grid grid-cols-3 px-3 py-1 text-[9px] font-bold text-[#6B7A99] uppercase tracking-wider border-b border-[#1C2436]">
        <span>PRICE (USD)</span>
        <span className="text-right">SIZE ({selectedCoin})</span>
        <span className="text-right">TOTAL</span>
      </div>

      {/* Red Ask Rows (Top) */}
      <div className="flex-1 overflow-hidden flex flex-col justify-end divide-y divide-transparent pb-0.5">
        {asks.slice(0, 10).reverse().map((ask, i) => {
          const width = (parseFloat(ask.sz) / maxSize) * 100;
          return (
            <div key={`ask-${i}`} className="relative grid grid-cols-3 px-3 py-[2px] text-xs font-mono items-center hover:bg-white/[0.03] group transition-colors">
              <div
                className="absolute inset-y-0 right-0 bg-[#FF4D4D]/15 opacity-90"
                style={{ width: `${width}%` }}
              />
              <span className="text-[#FF4D4D] font-semibold relative z-10 group-hover:text-red-400 transition-colors">{formatPrice(ask.px)}</span>
              <span className="text-right text-white font-medium relative z-10">{formatSize(ask.sz)}</span>
              <span className="text-right text-[#6B7A99] text-[10px] relative z-10 font-medium">
                {formatSize((parseFloat(ask.px) * parseFloat(ask.sz)).toFixed(0))}
              </span>
            </div>
          );
        })}
      </div>

      {/* Active Price Banner */}
      <div className="px-3 py-1.5 border-y border-[#1C2436] flex items-center justify-between">
        <span className="text-sm font-bold text-[#00E599] font-mono flex items-center gap-1">
          {mid ? formatPrice(mid) : "63,936.5"}
          <svg className="w-3 h-3 text-[#00E599]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" /></svg>
        </span>
        <span className="text-[10px] text-[#6B7A99] font-mono">Spread: {spread} (0.01%)</span>
      </div>

      {/* Green Bid Rows (Bottom) */}
      <div className="flex-1 overflow-hidden divide-y divide-transparent pt-0.5">
        {bids.slice(0, 10).map((bid, i) => {
          const width = (parseFloat(bid.sz) / maxSize) * 100;
          return (
            <div key={`bid-${i}`} className="relative grid grid-cols-3 px-3 py-[2px] text-xs font-mono items-center hover:bg-white/[0.03] group transition-colors">
              <div
                className="absolute inset-y-0 right-0 bg-[#00E599]/15 opacity-90"
                style={{ width: `${width}%` }}
              />
              <span className="text-[#00E599] font-semibold relative z-10 group-hover:text-[#00E599] transition-colors">{formatPrice(bid.px)}</span>
              <span className="text-right text-white font-medium relative z-10">{formatSize(bid.sz)}</span>
              <span className="text-right text-[#6B7A99] text-[10px] relative z-10 font-medium">
                {formatSize((parseFloat(bid.px) * parseFloat(bid.sz)).toFixed(0))}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
