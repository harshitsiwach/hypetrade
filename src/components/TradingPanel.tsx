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
    <div className="flex flex-col h-full">
      <div className="px-3 py-2 border-b border-zinc-800">
        <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
          Trade {selectedCoin}
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 p-3 flex-1">
        {/* Side toggle */}
        <div className="grid grid-cols-2 gap-1 p-0.5 bg-zinc-800/50 rounded-md">
          <button
            type="button"
            onClick={() => setSide("long")}
            className={`py-1.5 text-xs font-medium rounded transition-colors ${
              side === "long"
                ? "bg-emerald-600 text-white"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Long
          </button>
          <button
            type="button"
            onClick={() => setSide("short")}
            className={`py-1.5 text-xs font-medium rounded transition-colors ${
              side === "short"
                ? "bg-red-600 text-white"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Short
          </button>
        </div>

        {/* Order type toggle */}
        <div className="grid grid-cols-2 gap-1 p-0.5 bg-zinc-800/50 rounded-md">
          <button
            type="button"
            onClick={() => setOrderType("limit")}
            className={`py-1.5 text-xs font-medium rounded transition-colors ${
              orderType === "limit"
                ? "bg-zinc-600 text-white"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Limit
          </button>
          <button
            type="button"
            onClick={() => setOrderType("market")}
            className={`py-1.5 text-xs font-medium rounded transition-colors ${
              orderType === "market"
                ? "bg-zinc-600 text-white"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Market
          </button>
        </div>

        {/* Price input */}
        {orderType === "limit" && (
          <div className="flex flex-col gap-1">
            <label className="text-[10px] text-zinc-500 uppercase">Price (USD)</label>
            <div className="flex gap-1">
              <input
                type="number"
                step="any"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder={mid ? parseFloat(mid).toFixed(2) : "0.00"}
                className="flex-1 px-2 py-1.5 text-sm bg-zinc-800 border border-zinc-700 rounded-md text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 font-mono"
              />
              <button
                type="button"
                onClick={setPriceFromMid}
                className="px-2 py-1 text-[10px] bg-zinc-700 text-zinc-300 rounded hover:bg-zinc-600 transition-colors"
              >
                Mid
              </button>
            </div>
          </div>
        )}

        {/* Size input */}
        <div className="flex flex-col gap-1">
          <label className="text-[10px] text-zinc-500 uppercase">
            Size ({selectedCoin})
          </label>
          <input
            type="number"
            step="any"
            value={size}
            onChange={(e) => setSize(e.target.value)}
            placeholder={`0.${"0".repeat(szDecimals - 1)}1`}
            className="px-2 py-1.5 text-sm bg-zinc-800 border border-zinc-700 rounded-md text-white placeholder-zinc-600 focus:outline-none focus:border-emerald-500 font-mono"
          />
        </div>

        {/* Notional estimate */}
        {size && mid && (
          <div className="text-[10px] text-zinc-500">
            ≈ ${(parseFloat(size) * parseFloat(mid)).toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </div>
        )}

        {/* Submit button */}
        <button
          type="submit"
          disabled={!isConnected || isSubmitting || !size || (orderType === "limit" && !price)}
          className={`mt-auto py-2.5 rounded-md text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
            side === "long"
              ? "bg-emerald-600 hover:bg-emerald-500 text-white"
              : "bg-red-600 hover:bg-red-500 text-white"
          }`}
        >
          {!isConnected
            ? "Connect Wallet"
            : isSubmitting
            ? "Submitting..."
            : `${side === "long" ? "Buy" : "Sell"} ${selectedCoin}`}
        </button>

        {/* Status messages */}
        {lastError && (
          <div className="flex items-center justify-between px-2 py-1.5 bg-red-500/10 border border-red-500/20 rounded-md">
            <span className="text-[11px] text-red-400">{lastError}</span>
            <button type="button" onClick={clearMessages} className="text-red-400 hover:text-red-300 text-xs">✕</button>
          </div>
        )}
        {lastSuccess && (
          <div className="flex items-center justify-between px-2 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-md">
            <span className="text-[11px] text-emerald-400">{lastSuccess}</span>
            <button type="button" onClick={clearMessages} className="text-emerald-400 hover:text-emerald-300 text-xs">✕</button>
          </div>
        )}
      </form>
    </div>
  );
}
