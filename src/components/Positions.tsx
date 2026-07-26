"use client";

import { useWalletStore } from "@/store/wallet-store";
import { useTradingStore } from "@/store/trading-store";
import { AnimatedNumber } from "./AnimatedNumber";

export function Positions() {
  const { clearinghouseState, openOrders, isConnected } = useWalletStore();
  const { cancelOrder } = useTradingStore();

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[#6B7A99] text-sm gap-4 select-none bg-transparent">
        <div className="relative animate-bounce-subtle">
          <svg className="w-12 h-12 text-[#6B7A99]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
          <div className="absolute -inset-3 rounded-full bg-[#00E599]/5 blur-lg animate-pulse" />
        </div>
        <div className="flex flex-col items-center gap-1.5 animate-slide-in-up">
          <span className="font-bold text-white text-base">Wallet Not Connected</span>
          <span className="text-[#6B7A99] text-sm text-center">Connect your wallet to view active positions and trade history.</span>
        </div>
        <button
          onClick={() => useWalletStore.getState().connect()}
          className="mt-1 px-5 py-2 text-sm font-bold rounded border border-[#00E599] text-[#00E599] hover:bg-[#00E599]/10 hover:shadow-[0_0_20px_rgba(0,229,153,0.2)] hover:-translate-y-[2px] transition-all duration-300 animate-border-glow active:scale-95"
        >
          Connect Wallet to View Positions
        </button>
      </div>
    );
  }

  const positions = clearinghouseState?.assetPositions ?? [];
  const margin = clearinghouseState?.crossMarginSummary;

  return (
    <div className="flex flex-col h-full overflow-auto select-none bg-transparent custom-scrollbar">
      {/* Account summary */}
      {margin && (
        <div className="grid grid-cols-4 gap-3 px-4 py-3 border-b border-[#1C2436] text-sm font-mono">
          <div className="animate-slide-in-up stagger-1 opacity-0 hover:bg-white/[0.03] rounded-lg p-1.5 -m-1.5 transition-all duration-200 cursor-default" style={{ animationFillMode: 'forwards' }}>
            <span className="text-[#6B7A99] text-xs uppercase tracking-wider block mb-0.5">Account Value</span>
            <AnimatedNumber
              value={parseFloat(margin.accountValue)}
              prefix="$"
              decimals={2}
              className="text-white font-bold text-sm"
            />
          </div>
          <div className="animate-slide-in-up stagger-2 opacity-0 hover:bg-white/[0.03] rounded-lg p-1.5 -m-1.5 transition-all duration-200 cursor-default" style={{ animationFillMode: 'forwards' }}>
            <span className="text-[#6B7A99] text-xs uppercase tracking-wider block mb-0.5">Position Notional</span>
            <AnimatedNumber
              value={parseFloat(margin.totalNtlPos)}
              prefix="$"
              decimals={2}
              className="text-white font-bold text-sm"
            />
          </div>
          <div className="animate-slide-in-up stagger-3 opacity-0 hover:bg-white/[0.03] rounded-lg p-1.5 -m-1.5 transition-all duration-200 cursor-default" style={{ animationFillMode: 'forwards' }}>
            <span className="text-[#6B7A99] text-xs uppercase tracking-wider block mb-0.5">Margin Used</span>
            <AnimatedNumber
              value={parseFloat(margin.totalMarginUsed)}
              prefix="$"
              decimals={2}
              className="text-white font-bold text-sm"
            />
          </div>
          <div className="animate-slide-in-up stagger-4 opacity-0 hover:bg-white/[0.03] rounded-lg p-1.5 -m-1.5 transition-all duration-200 cursor-default" style={{ animationFillMode: 'forwards' }}>
            <span className="text-[#6B7A99] text-xs uppercase tracking-wider block mb-0.5">Withdrawable</span>
            <AnimatedNumber
              value={parseFloat(clearinghouseState?.withdrawable ?? "0")}
              prefix="$"
              decimals={2}
              className="text-[#00E599] font-bold text-sm text-glow-mint"
            />
          </div>
        </div>
      )}

      {/* Positions table */}
      {positions.length > 0 ? (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-[#6B7A99] text-xs font-bold uppercase tracking-wider border-b border-[#1C2436]">
              <th className="text-left px-4 py-2.5">Asset</th>
              <th className="text-right px-4 py-2.5">Size</th>
              <th className="text-right px-4 py-2.5">Entry</th>
              <th className="text-right px-4 py-2.5">uPnL</th>
              <th className="text-right px-4 py-2.5">ROE</th>
              <th className="text-right px-4 py-2.5">Liq. Price</th>
              <th className="text-right px-4 py-2.5">Margin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1C2436]/50 font-mono">
            {positions.map(({ position }, index) => {
              const szi = parseFloat(position.szi);
              const pnl = parseFloat(position.unrealizedPnl);
              const roe = parseFloat(position.returnOnEquity);
              const isLong = szi > 0;
              const staggerClass = index < 10 ? `stagger-${Math.min(index + 1, 10)}` : "";

              return (
                <tr
                  key={position.coin}
                  className={`hover:bg-white/[0.05] transition-all duration-200 animate-slide-in-left opacity-0 cursor-default group/row ${staggerClass}`}
                  style={{ animationFillMode: 'forwards' }}
                >
                  <td className="px-4 py-2.5">
                    <span className={`font-bold transition-all duration-200 ${isLong ? "text-[#00E599] group-hover/row:text-glow-mint" : "text-[#FF4D4D] group-hover/row:text-glow-red"}`}>
                      {position.coin}
                    </span>
                    <span className={`ml-1.5 px-1.5 py-0.5 text-[10px] rounded font-bold transition-all duration-200 ${
                      isLong
                        ? "bg-[#00E599]/10 text-[#00E599] shadow-[0_0_8px_rgba(0,229,153,0.15)] group-hover/row:bg-[#00E599]/25"
                        : "bg-red-500/10 text-red-400 shadow-[0_0_8px_rgba(255,77,77,0.15)] group-hover/row:bg-red-500/25"
                    }`}>
                      {isLong ? "LONG" : "SHORT"}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right text-white font-bold">
                    {Math.abs(szi).toFixed(4)}
                  </td>
                  <td className="px-4 py-2.5 text-right text-[#6B7A99]">
                    ${parseFloat(position.entryPx).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </td>
                  <td className={`px-4 py-2.5 text-right font-bold ${pnl >= 0 ? "text-[#00E599]" : "text-[#FF4D4D]"}`}>
                    {pnl >= 0 ? "+" : ""}${pnl.toFixed(2)}
                  </td>
                  <td className={`px-4 py-2.5 text-right font-bold ${roe >= 0 ? "text-[#00E599]" : "text-[#FF4D4D]"}`}>
                    {(roe * 100).toFixed(2)}%
                  </td>
                  <td className="px-4 py-2.5 text-right text-[#6B7A99]">
                    {position.liquidationPx ? `$${parseFloat(position.liquidationPx).toLocaleString(undefined, { maximumFractionDigits: 2 })}` : "—"}
                  </td>
                  <td className="px-4 py-2.5 text-right text-[#6B7A99]">
                    ${parseFloat(position.marginUsed).toFixed(2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <div className="flex flex-col items-center justify-center py-8 text-[#6B7A99] text-sm gap-1 animate-slide-in-up">
          <span>No open positions</span>
        </div>
      )}

      {/* Open orders */}
      {openOrders.length > 0 && (
        <>
          <div className="px-4 py-2.5 border-y border-[#1C2436] text-xs text-[#6B7A99] uppercase font-bold tracking-wider">
            Open Orders <span className="text-white ml-1">{openOrders.length}</span>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[#6B7A99] text-xs font-bold uppercase tracking-wider border-b border-[#1C2436]">
                <th className="text-left px-4 py-2.5">Asset</th>
                <th className="text-right px-4 py-2.5">Side</th>
                <th className="text-right px-4 py-2.5">Price</th>
                <th className="text-right px-4 py-2.5">Size</th>
                <th className="text-right px-4 py-2.5">Type</th>
                <th className="text-right px-4 py-2.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1C2436]/50 font-mono">
              {openOrders.map((order, index) => {
                const staggerClass = index < 10 ? `stagger-${Math.min(index + 1, 10)}` : "";
                return (
                  <tr
                    key={order.oid}
                    className={`hover:bg-white/[0.05] transition-all duration-200 animate-slide-in-left opacity-0 cursor-default ${staggerClass}`}
                    style={{ animationFillMode: 'forwards' }}
                  >
                    <td className="px-4 py-2.5 font-bold text-white">{order.coin}</td>
                    <td className={`px-4 py-2.5 text-right font-bold ${order.side === "B" ? "text-[#00E599]" : "text-red-400"}`}>
                      {order.side === "B" ? "BUY" : "SELL"}
                    </td>
                    <td className="px-4 py-2.5 text-right text-[#6B7A99]">
                      ${parseFloat(order.limitPx).toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5 text-right text-white font-bold">{order.sz}</td>
                    <td className="px-4 py-2.5 text-right text-[#6B7A99]">{order.orderType}</td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        onClick={() => cancelOrder(order.coin, order.oid)}
                        className="text-red-400 hover:text-white text-xs font-bold px-2.5 py-1 bg-red-500/10 rounded hover:bg-red-500/30 hover:shadow-[0_0_10px_rgba(255,77,77,0.25)] transition-all duration-200 active:scale-90"
                      >
                        Cancel
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
