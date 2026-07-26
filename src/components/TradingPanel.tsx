"use client";

import { useState } from "react";
import { useMarketStore } from "@/store/market-store";
import { useWalletStore } from "@/store/wallet-store";
import { useTradingStore } from "@/store/trading-store";
import { AnimatedNumber } from "./AnimatedNumber";

export function TradingPanel() {
  const { selectedCoin, mids, meta } = useMarketStore();
  const { isConnected } = useWalletStore();
  const { placeLimitOrder, placeMarketOrder, isSubmitting, lastError, lastSuccess, clearMessages } = useTradingStore();

  const [side, setSide] = useState<"long" | "short">("long");
  const [orderType, setOrderType] = useState<"limit" | "market">("limit");
  const [price, setPrice] = useState("");
  const [size, setSize] = useState("");

  const mid = mids[selectedCoin];
  const midPrice = mid ? parseFloat(mid) : 0;
  const szDecimals = meta?.universe.find((u) => u.name === selectedCoin)?.szDecimals ?? 4;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!size) return;

    const isBuy = side === "long";

    if (orderType === "market") {
      await placeMarketOrder({ coin: selectedCoin, isBuy, size });
    } else {
      if (!price) return;
      await placeLimitOrder({ coin: selectedCoin, isBuy, price, size });
    }
  };

  const setPriceFromMid = () => {
    if (mid) setPrice(parseFloat(mid).toFixed(2));
  };

  return (
    <div className="flex flex-col h-full select-none bg-transparent">
      {/* Panel Header */}
      <div className="px-3 py-2.5 border-b border-[#1C2436] flex items-center justify-between">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider">
          TRADE {selectedCoin}
        </h3>
        <span className="text-xs text-[#00E599] font-bold px-2 py-1 bg-[#00E599]/10 rounded font-mono animate-border-glow border border-[#00E599]/20 cursor-default hover:bg-[#00E599]/20 hover:scale-110 transition-all duration-200">Cross 20x</span>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 p-3 flex-1 overflow-y-auto custom-scrollbar">
        {/* Side toggle */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setSide("long")}
            className={`py-2.5 text-sm font-bold rounded transition-all duration-300 relative overflow-hidden active:scale-95 ${
              side === "long"
                ? "bg-[#00E599] text-slate-950 animate-glow-pulse"
                : "text-[#6B7A99] hover:text-white bg-[#070A12] border border-[#1C2436] hover:border-[#00E599]/50 hover:shadow-[0_0_15px_rgba(0,229,153,0.15)] hover:-translate-y-[1px]"
            }`}
          >
            {side === "long" && (
              <span className="absolute inset-0 animate-shimmer pointer-events-none" />
            )}
            <span className="relative z-10">Buy / Long</span>
          </button>
          <button
            type="button"
            onClick={() => setSide("short")}
            className={`py-2.5 text-sm font-bold rounded transition-all duration-300 relative overflow-hidden active:scale-95 ${
              side === "short"
                ? "bg-[#FF4D4D] text-white animate-glow-pulse-red"
                : "text-[#6B7A99] hover:text-white bg-[#070A12] border border-[#1C2436] hover:border-[#FF4D4D]/50 hover:shadow-[0_0_15px_rgba(255,77,77,0.15)] hover:-translate-y-[1px]"
            }`}
          >
            {side === "short" && (
              <span className="absolute inset-0 animate-shimmer pointer-events-none" />
            )}
            <span className="relative z-10">Sell / Short</span>
          </button>
        </div>

        {/* Order type toggle */}
        <div className="flex border-b border-[#1C2436] text-sm font-bold">
          <button
            type="button"
            onClick={() => setOrderType("limit")}
            className={`flex-1 py-2 text-center transition-all duration-300 relative hover:-translate-y-[1px] ${
              orderType === "limit"
                ? "text-[#00E599]"
                : "text-[#6B7A99] hover:text-white"
            }`}
          >
            Limit
            {orderType === "limit" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#00E599] shadow-[0_0_8px_rgba(0,229,153,0.5)]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setOrderType("market")}
            className={`flex-1 py-2 text-center transition-all duration-300 relative hover:-translate-y-[1px] ${
              orderType === "market"
                ? "text-[#00E599]"
                : "text-[#6B7A99] hover:text-white"
            }`}
          >
            Market
            {orderType === "market" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#00E599] shadow-[0_0_8px_rgba(0,229,153,0.5)]" />
            )}
          </button>
        </div>

        {/* Price input */}
        {orderType === "limit" && (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-bold text-[#6B7A99] uppercase tracking-wider">PRICE</label>
              <button
                type="button"
                onClick={setPriceFromMid}
                className="font-bold text-[#00E599] hover:text-emerald-300 transition-all hover:scale-110 active:scale-95 text-xs"
              >
                Use Mid Price
              </button>
            </div>
            <div className="relative flex items-center group">
              <input
                type="number"
                step="any"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder={mid ? parseFloat(mid).toFixed(2) : "63936.50"}
                className="w-full pl-3 pr-12 py-2 text-sm bg-[#070A12] border border-[#1C2436] rounded-lg text-white placeholder-[#6B7A99]/50 focus:outline-none focus:border-[#00E599]/60 focus:shadow-[0_0_15px_rgba(0,229,153,0.1)] hover:border-[#6B7A99]/50 font-mono transition-all duration-300"
              />
              <span className="absolute right-3 text-xs font-bold text-[#6B7A99] pointer-events-none group-focus-within:text-[#00E599] transition-colors">USD</span>
            </div>
          </div>
        )}

        {/* Size input */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-[#6B7A99] uppercase tracking-wider">
            SIZE
          </label>
          <div className="relative flex items-center group">
            <input
              type="number"
              step="any"
              value={size}
              onChange={(e) => setSize(e.target.value)}
              placeholder={szDecimals > 0 ? `0.${"0".repeat(szDecimals - 1)}1` : "0.00"}
              className="w-full pl-3 pr-14 py-2 text-sm bg-[#070A12] border border-[#1C2436] rounded-lg text-white placeholder-[#6B7A99]/50 focus:outline-none focus:border-[#00E599]/60 focus:shadow-[0_0_15px_rgba(0,229,153,0.1)] hover:border-[#6B7A99]/50 font-mono transition-all duration-300"
            />
            <span className="absolute right-3 text-xs font-bold text-[#6B7A99] pointer-events-none uppercase group-focus-within:text-[#00E599] transition-colors">{selectedCoin}</span>
          </div>

          {/* Quick Percentages */}
          <div className="grid grid-cols-4 gap-1.5 mt-1">
            {[25, 50, 75, 100].map((pct) => (
              <button
                key={pct}
                type="button"
                className="py-1.5 text-xs font-bold bg-[#070A12] border border-[#1C2436] rounded text-[#6B7A99] hover:text-white hover:border-[#00E599]/40 hover:shadow-[0_0_10px_rgba(0,229,153,0.15)] hover:-translate-y-[1px] transition-all duration-200 active:scale-90"
                onClick={() => {
                  setSize((100 * (pct / 100)).toString());
                }}
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="flex flex-col gap-1 text-xs font-mono text-[#6B7A99]">
          <div className="flex justify-between">
            <span>Order Value:</span>
            <span className="text-white font-bold">
              {size && mid ? (
                <AnimatedNumber
                  value={parseFloat(size) * midPrice}
                  prefix="$"
                  decimals={2}
                  duration={400}
                />
              ) : (
                "$0.00"
              )}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Est. Fee:</span>
            <span className="text-white font-bold">0.035%</span>
          </div>
        </div>

        {/* Main Submit CTA Button */}
        <div className="mt-auto pt-2">
          <button
            type="submit"
            disabled={!isConnected || isSubmitting || !size || (orderType === "limit" && !price)}
            className={`w-full py-3 rounded-lg text-sm font-bold tracking-wide transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed relative overflow-hidden active:scale-[0.97] hover:-translate-y-[2px] disabled:hover:translate-y-0 ${
              side === "long"
                ? "bg-[#00E599] hover:bg-emerald-400 text-slate-950 hover:shadow-[0_0_30px_rgba(0,229,153,0.5)]"
                : "bg-[#FF4D4D] hover:bg-red-400 text-white hover:shadow-[0_0_30px_rgba(255,77,77,0.5)]"
            }`}
          >
            {!isConnected ? (
              "Connect Wallet"
            ) : isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Submitting...
              </span>
            ) : (
              `${side === "long" ? "Buy / Long" : "Sell / Short"} ${selectedCoin}`
            )}
          </button>
        </div>

        {/* Status messages */}
        {lastError && (
          <div className="flex items-center justify-between p-2.5 bg-red-500/10 border border-red-500/20 rounded mt-1 animate-slide-in-down">
            <span className="text-xs text-red-400 font-bold">{lastError}</span>
            <button type="button" onClick={clearMessages} className="text-red-400 hover:text-red-300 transition-all hover:scale-125 active:scale-90">✕</button>
          </div>
        )}
        {lastSuccess && (
          <div className="flex items-center justify-between p-2.5 bg-[#00E599]/10 border border-[#00E599]/20 rounded mt-1 animate-slide-in-down">
            <span className="text-xs text-[#00E599] font-bold">{lastSuccess}</span>
            <button type="button" onClick={clearMessages} className="text-[#00E599] hover:text-emerald-300 transition-all hover:scale-125 active:scale-90">✕</button>
          </div>
        )}
      </form>
    </div>
  );
}
