"use client";

import { useState } from "react";
import { useMarketStore } from "@/store/market-store";
import { useWalletStore } from "@/store/wallet-store";
import { useTradingStore } from "@/store/trading-store";

export function TradingPanel() {
  const { selectedCoin, mids, meta } = useMarketStore();
  const { isConnected } = useWalletStore();
  const { placeLimitOrder, placeMarketOrder, isSubmitting, lastError, lastSuccess, clearMessages } = useTradingStore();

  const [side, setSide] = useState<"long" | "short">("long");
  const [orderType, setOrderType] = useState<"limit" | "market">("limit");
  const [price, setPrice] = useState("");
  const [size, setSize] = useState("");

  const mid = mids[selectedCoin];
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
      <div className="px-3 py-2 border-b border-[#1C2436] flex items-center justify-between">
        <h3 className="text-[10px] font-bold text-white uppercase tracking-wider">
          TRADE {selectedCoin}
        </h3>
        <span className="text-[9px] text-[#00E599] font-bold px-1.5 py-0.5 bg-[#00E599]/10 rounded font-mono">Cross 20x</span>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 p-3 flex-1 overflow-y-auto custom-scrollbar">
        {/* Side toggle */}
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setSide("long")}
            className={`py-2 text-xs font-bold rounded transition-all ${
              side === "long"
                ? "bg-[#00E599] text-slate-950"
                : "text-[#6B7A99] hover:text-white bg-[#070A12] border border-[#1C2436]"
            }`}
          >
            Buy / Long
          </button>
          <button
            type="button"
            onClick={() => setSide("short")}
            className={`py-2 text-xs font-bold rounded transition-all ${
              side === "short"
                ? "bg-[#FF4D4D] text-white"
                : "text-[#6B7A99] hover:text-white bg-[#070A12] border border-[#1C2436]"
            }`}
          >
            Sell / Short
          </button>
        </div>

        {/* Order type toggle */}
        <div className="flex border-b border-[#1C2436] text-xs font-bold">
          <button
            type="button"
            onClick={() => setOrderType("limit")}
            className={`flex-1 py-1.5 text-center transition-all relative ${
              orderType === "limit"
                ? "text-[#00E599]"
                : "text-[#6B7A99] hover:text-white"
            }`}
          >
            Limit
            {orderType === "limit" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#00E599]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setOrderType("market")}
            className={`flex-1 py-1.5 text-center transition-all relative ${
              orderType === "market"
                ? "text-[#00E599]"
                : "text-[#6B7A99] hover:text-white"
            }`}
          >
            Market
            {orderType === "market" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#00E599]" />
            )}
          </button>
        </div>

        {/* Price input */}
        {orderType === "limit" && (
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-[9px]">
              <label className="font-bold text-[#6B7A99] uppercase tracking-wider">PRICE</label>
              <button
                type="button"
                onClick={setPriceFromMid}
                className="font-bold text-[#00E599] hover:text-emerald-300 transition-colors text-[9px]"
              >
                Use Mid Price
              </button>
            </div>
            <div className="relative flex items-center">
              <input
                type="number"
                step="any"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder={mid ? parseFloat(mid).toFixed(2) : "63936.50"}
                className="w-full pl-3 pr-12 py-1.5 text-xs bg-[#070A12] border border-[#1C2436] rounded-lg text-white placeholder-[#6B7A99]/50 focus:outline-none focus:border-[#00E599]/60 font-mono transition-all"
              />
              <span className="absolute right-3 text-[9px] font-bold text-[#6B7A99] pointer-events-none">USD</span>
            </div>
          </div>
        )}

        {/* Size input */}
        <div className="flex flex-col gap-1">
          <label className="text-[9px] font-bold text-[#6B7A99] uppercase tracking-wider">
            SIZE
          </label>
          <div className="relative flex items-center">
            <input
              type="number"
              step="any"
              value={size}
              onChange={(e) => setSize(e.target.value)}
              placeholder={szDecimals > 0 ? `0.${"0".repeat(szDecimals - 1)}1` : "0.00"}
              className="w-full pl-3 pr-14 py-1.5 text-xs bg-[#070A12] border border-[#1C2436] rounded-lg text-white placeholder-[#6B7A99]/50 focus:outline-none focus:border-[#00E599]/60 font-mono transition-all"
            />
            <span className="absolute right-3 text-[9px] font-bold text-[#6B7A99] pointer-events-none uppercase">{selectedCoin}</span>
          </div>

          {/* Quick Percentages */}
          <div className="grid grid-cols-4 gap-1 mt-1">
            {[25, 50, 75, 100].map((pct) => (
              <button
                key={pct}
                type="button"
                className="py-1 text-[9px] font-bold bg-[#070A12] border border-[#1C2436] rounded text-[#6B7A99] hover:text-white hover:bg-white/10 transition-colors"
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
        <div className="flex flex-col gap-0.5 text-[10px] font-mono text-[#6B7A99]">
          <div className="flex justify-between">
            <span>Order Value:</span>
            <span className="text-white font-bold">
              {size && mid ? `$${(parseFloat(size) * parseFloat(mid)).toLocaleString(undefined, { maximumFractionDigits: 2 })}` : "$0.00"}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Est. Fee:</span>
            <span className="text-white font-bold">0.035%</span>
          </div>
        </div>

        {/* Main Submit CTA Button */}
        <div className="mt-auto pt-1">
          <button
            type="submit"
            disabled={!isConnected || isSubmitting || !size || (orderType === "limit" && !price)}
            className={`w-full py-2.5 rounded-lg text-xs font-bold tracking-wide transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
              side === "long"
                ? "bg-[#00E599] hover:bg-emerald-400 text-slate-950"
                : "bg-[#FF4D4D] hover:bg-red-400 text-white"
            }`}
          >
            {!isConnected
              ? "Connect Wallet"
              : isSubmitting
              ? "Submitting..."
              : `${side === "long" ? "Buy / Long" : "Sell / Short"} ${selectedCoin}`}
          </button>
        </div>

        {/* Status messages */}
        {lastError && (
          <div className="flex items-center justify-between p-2 bg-red-500/10 border border-red-500/20 rounded mt-1">
            <span className="text-[10px] text-red-400 font-bold">{lastError}</span>
            <button type="button" onClick={clearMessages} className="text-red-400 hover:text-red-300">✕</button>
          </div>
        )}
        {lastSuccess && (
          <div className="flex items-center justify-between p-2 bg-[#00E599]/10 border border-[#00E599]/20 rounded mt-1">
            <span className="text-[10px] text-[#00E599] font-bold">{lastSuccess}</span>
            <button type="button" onClick={clearMessages} className="text-[#00E599] hover:text-emerald-300">✕</button>
          </div>
        )}
      </form>
    </div>
  );
}
