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
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-zinc-800 flex items-center justify-between">
        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
          Order Book
        </h3>
        <span className="text-xs text-zinc-500">{selectedCoin}-USD</span>
      </div>

      <div className="grid grid-cols-3 px-3 py-1 text-[10px] text-zinc-500 uppercase">
        <span>Price</span>
        <span className="text-right">Size</span>
        <span className="text-right">Total</span>
      </div>

      {/* Asks (reversed so lowest ask is at bottom) */}
      <div className="flex-1 overflow-hidden flex flex-col justify-end">
        {asks.slice(0, 12).reverse().map((ask, i) => {
          const width = (parseFloat(ask.sz) / maxSize) * 100;
          return (
            <div key={`ask-${i}`} className="relative grid grid-cols-3 px-3 py-[1px] text-xs font-mono">
              <div
                className="absolute inset-y-0 right-0 bg-red-500/10"
                style={{ width: `${width}%` }}
              />
              <span className="text-red-400 relative z-10">{formatPrice(ask.px)}</span>
              <span className="text-right text-zinc-300 relative z-10">{formatSize(ask.sz)}</span>
              <span className="text-right text-zinc-500 relative z-10">
                {formatSize((parseFloat(ask.px) * parseFloat(ask.sz)).toFixed(0))}
              </span>
            </div>
          );
        })}
      </div>

      {/* Mid price / spread */}
      <div className="px-3 py-1.5 border-y border-zinc-800 flex items-center justify-between">
        <span className="text-sm font-semibold text-white font-mono">
          {mid ? formatPrice(mid) : "—"}
        </span>
        <span className="text-[10px] text-zinc-500">Spread: {spread}</span>
      </div>

      {/* Bids */}
      <div className="flex-1 overflow-hidden">
        {bids.slice(0, 12).map((bid, i) => {
          const width = (parseFloat(bid.sz) / maxSize) * 100;
          return (
            <div key={`bid-${i}`} className="relative grid grid-cols-3 px-3 py-[1px] text-xs font-mono">
              <div
                className="absolute inset-y-0 right-0 bg-emerald-500/10"
                style={{ width: `${width}%` }}
              />
              <span className="text-emerald-400 relative z-10">{formatPrice(bid.px)}</span>
              <span className="text-right text-zinc-300 relative z-10">{formatSize(bid.sz)}</span>
              <span className="text-right text-zinc-500 relative z-10">
                {formatSize((parseFloat(bid.px) * parseFloat(bid.sz)).toFixed(0))}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
