"use client";

import { useEffect, useRef, useState } from "react";
import { useMarketStore } from "@/store/market-store";
import { AnimatedNumber } from "./AnimatedNumber";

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
  const [priceFlash, setPriceFlash] = useState<"up" | "down" | null>(null);
  const prevMidRef = useRef<string | undefined>(undefined);
  const flashTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);

  const mid = mids[selectedCoin];
  const midPrice = mid ? parseFloat(mid) : 0;
  const bestBid = bids[0] ? parseFloat(bids[0].px) : 0;
  const bestAsk = asks[0] ? parseFloat(asks[0].px) : 0;
  const spread = bestAsk && bestBid ? (bestAsk - bestBid).toFixed(2) : "0";

  useEffect(() => {
    if (prevMidRef.current && mid && prevMidRef.current !== mid) {
      const prev = parseFloat(prevMidRef.current);
      const curr = parseFloat(mid);
      setPriceFlash(curr > prev ? "up" : "down");
      if (flashTimeout.current) clearTimeout(flashTimeout.current);
      flashTimeout.current = setTimeout(() => setPriceFlash(null), 500);
    }
    prevMidRef.current = mid;
  }, [mid]);

  useEffect(() => {
    return () => {
      if (flashTimeout.current) clearTimeout(flashTimeout.current);
    };
  }, []);

  const maxSize = Math.max(
    ...bids.map((b) => parseFloat(b.sz)),
    ...asks.map((a) => parseFloat(a.sz)),
    1
  );

  return (
    <div className="flex flex-col h-full select-none bg-transparent">
      {/* Header */}
      <div className="px-3 py-2.5 border-b border-[#1C2436] flex items-center justify-between">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">
          ORDER BOOK
        </h3>
        <div className="flex items-center gap-1.5 text-[#6B7A99]">
          <button className="p-1 rounded hover:text-white hover:bg-white/[0.06] transition-all duration-200 hover:scale-125 active:scale-95" title="Both Asks & Bids">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <button className="p-1 rounded text-[#00E599] hover:bg-[#00E599]/10 transition-all duration-200 hover:scale-125 active:scale-95" title="Bids Only">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
          </button>
          <button className="p-1 rounded text-[#FF4D4D] hover:bg-[#FF4D4D]/10 transition-all duration-200 hover:scale-125 active:scale-95" title="Asks Only">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
        </div>
      </div>

      {/* Column Headers */}
      <div className="grid grid-cols-3 px-3 py-1.5 text-xs font-bold text-[#6B7A99] uppercase tracking-wider border-b border-[#1C2436]">
        <span>PRICE (USD)</span>
        <span className="text-right">SIZE ({selectedCoin})</span>
        <span className="text-right">TOTAL</span>
      </div>

      {/* Red Ask Rows (Top) */}
      <div className="flex-1 overflow-hidden flex flex-col justify-end pb-0.5">
        {asks.slice(0, 10).reverse().map((ask, i) => {
          const width = (parseFloat(ask.sz) / maxSize) * 100;
          return (
            <div
              key={`ask-${i}`}
              className="relative grid grid-cols-3 px-3 py-[3px] text-sm font-mono items-center hover:bg-[#FF4D4D]/[0.06] transition-all duration-150 group cursor-pointer"
            >
              <div
                className="absolute inset-y-0 right-0 bg-[#FF4D4D]/[0.12] transition-all duration-300 group-hover:bg-[#FF4D4D]/[0.2]"
                style={{ width: `${width}%` }}
              />
              <span className="text-[#FF4D4D] font-semibold relative z-10 group-hover:text-glow-red transition-all group-hover:translate-x-[4px] group-hover:font-bold">{formatPrice(ask.px)}</span>
              <span className="text-right text-white font-medium relative z-10 transition-all group-hover:text-[#FF4D4D]/80">{formatSize(ask.sz)}</span>
              <span className="text-right text-[#6B7A99] text-sm relative z-10">
                {formatSize((parseFloat(ask.px) * parseFloat(ask.sz)).toFixed(0))}
              </span>
            </div>
          );
        })}
      </div>

      {/* Active Price Banner */}
      <div className={`px-3 py-2 border-y border-[#1C2436] flex items-center justify-between transition-all duration-300 ${
        priceFlash === "up"
          ? "bg-[#00E599]/[0.08]"
          : priceFlash === "down"
            ? "bg-[#FF4D4D]/[0.08]"
            : ""
      }`}>
        <span className={`text-base font-bold font-mono flex items-center gap-1.5 transition-all duration-300 ${
          priceFlash === "up"
            ? "text-[#00E599] text-glow-mint"
            : priceFlash === "down"
              ? "text-[#FF4D4D] text-glow-red"
              : "text-[#00E599]"
        }`}>
          {mid ? (
            <AnimatedNumber
              value={midPrice}
              decimals={1}
              duration={300}
              flashOnChange={false}
              className="font-bold"
            />
          ) : (
            "63,936.5"
          )}
          <svg
            className={`w-4 h-4 transition-all duration-300 ${
              priceFlash === "up"
                ? "text-[#00E599] translate-y-[-2px]"
                : priceFlash === "down"
                  ? "text-[#FF4D4D] rotate-180 translate-y-[2px]"
                  : "text-[#00E599]"
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 15l7-7 7 7" />
          </svg>
        </span>
        <span className="text-sm text-[#6B7A99] font-mono">Spread: {spread} (0.01%)</span>
      </div>

      {/* Green Bid Rows (Bottom) */}
      <div className="flex-1 overflow-hidden pt-0.5">
        {bids.slice(0, 10).map((bid, i) => {
          const width = (parseFloat(bid.sz) / maxSize) * 100;
          return (
            <div
              key={`bid-${i}`}
              className="relative grid grid-cols-3 px-3 py-[3px] text-sm font-mono items-center hover:bg-[#00E599]/[0.06] transition-all duration-150 group cursor-pointer"
            >
              <div
                className="absolute inset-y-0 right-0 bg-[#00E599]/[0.12] transition-all duration-300 group-hover:bg-[#00E599]/[0.2]"
                style={{ width: `${width}%` }}
              />
              <span className="text-[#00E599] font-semibold relative z-10 group-hover:text-glow-mint transition-all group-hover:translate-x-[4px] group-hover:font-bold">{formatPrice(bid.px)}</span>
              <span className="text-right text-white font-medium relative z-10 transition-all group-hover:text-[#00E599]/80">{formatSize(bid.sz)}</span>
              <span className="text-right text-[#6B7A99] text-sm relative z-10">
                {formatSize((parseFloat(bid.px) * parseFloat(bid.sz)).toFixed(0))}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
