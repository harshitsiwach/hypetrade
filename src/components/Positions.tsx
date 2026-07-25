"use client";

import { useWalletStore } from "@/store/wallet-store";
import { useTradingStore } from "@/store/trading-store";

export function Positions() {
  const { clearinghouseState, openOrders, isConnected } = useWalletStore();
  const { cancelOrder } = useTradingStore();

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[#6B7A99] text-xs gap-3 select-none bg-transparent">
        <svg className="w-8 h-8 text-[#6B7A99] mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
        <div className="flex flex-col items-center gap-1">
          <span className="font-bold text-white text-sm">Wallet Not Connected</span>
          <span className="text-[#6B7A99] text-xs text-center">Connect your wallet to view active positions and trade history.</span>
        </div>
        <button
          onClick={() => useWalletStore.getState().connect()}
          className="mt-1 px-4 py-1.5 text-xs font-bold rounded border border-[#00E599] text-[#00E599] hover:bg-[#00E599]/10 transition-all"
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
        <div className="grid grid-cols-4 gap-3 px-4 py-3 border-b border-[#1C2436] text-xs font-mono">
          <div>
            <span className="text-[#6B7A99] text-[9px] uppercase tracking-wider block mb-0.5">Account Value</span>
            <span className="text-white font-bold text-xs">${parseFloat(margin.accountValue).toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
          </div>
          <div>
            <span className="text-[#6B7A99] text-[9px] uppercase tracking-wider block mb-0.5">Position Notional</span>
            <span className="text-white font-bold text-xs">${parseFloat(margin.totalNtlPos).toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
          </div>
          <div>
            <span className="text-[#6B7A99] text-[9px] uppercase tracking-wider block mb-0.5">Margin Used</span>
            <span className="text-white font-bold text-xs">${parseFloat(margin.totalMarginUsed).toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
          </div>
          <div>
            <span className="text-[#6B7A99] text-[9px] uppercase tracking-wider block mb-0.5">Withdrawable</span>
            <span className="text-[#00E599] font-bold text-xs">${parseFloat(clearinghouseState?.withdrawable ?? "0").toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
          </div>
        </div>
      )}

      {/* Positions table */}
      {positions.length > 0 ? (
        <table className="w-full text-xs">
          <thead>
            <tr className="text-[#6B7A99] text-[9px] font-bold uppercase tracking-wider border-b border-[#1C2436]">
              <th className="text-left px-4 py-2">Asset</th>
              <th className="text-right px-4 py-2">Size</th>
              <th className="text-right px-4 py-2">Entry</th>
              <th className="text-right px-4 py-2">uPnL</th>
              <th className="text-right px-4 py-2">ROE</th>
              <th className="text-right px-4 py-2">Liq. Price</th>
              <th className="text-right px-4 py-2">Margin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1C2436]/50 font-mono">
            {positions.map(({ position }) => {
              const szi = parseFloat(position.szi);
              const pnl = parseFloat(position.unrealizedPnl);
              const roe = parseFloat(position.returnOnEquity);
              const isLong = szi > 0;

              return (
                <tr key={position.coin} className="hover:bg-white/[0.03] transition-colors">
                  <td className="px-4 py-2">
                    <span className={`font-bold ${isLong ? "text-[#00E599]" : "text-[#FF4D4D]"}`}>
                      {position.coin}
                    </span>
                    <span className={`ml-1.5 px-1.5 py-0.5 text-[8px] rounded font-bold ${isLong ? "bg-[#00E599]/10 text-[#00E599]" : "bg-red-500/10 text-red-400"}`}>
                      {isLong ? "LONG" : "SHORT"}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-right text-white font-bold">
                    {Math.abs(szi).toFixed(4)}
                  </td>
                  <td className="px-4 py-2 text-right text-[#6B7A99]">
                    ${parseFloat(position.entryPx).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </td>
                  <td className={`px-4 py-2 text-right font-bold ${pnl >= 0 ? "text-[#00E599]" : "text-[#FF4D4D]"}`}>
                    {pnl >= 0 ? "+" : ""}${pnl.toFixed(2)}
                  </td>
                  <td className={`px-4 py-2 text-right font-bold ${roe >= 0 ? "text-[#00E599]" : "text-[#FF4D4D]"}`}>
                    {(roe * 100).toFixed(2)}%
                  </td>
                  <td className="px-4 py-2 text-right text-[#6B7A99]">
                    {position.liquidationPx ? `$${parseFloat(position.liquidationPx).toLocaleString(undefined, { maximumFractionDigits: 2 })}` : "—"}
                  </td>
                  <td className="px-4 py-2 text-right text-[#6B7A99]">
                    ${parseFloat(position.marginUsed).toFixed(2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <div className="flex flex-col items-center justify-center py-8 text-[#6B7A99] text-xs gap-1">
          <span>No open positions</span>
        </div>
      )}

      {/* Open orders */}
      {openOrders.length > 0 && (
        <>
          <div className="px-4 py-2 border-y border-[#1C2436] text-[9px] text-[#6B7A99] uppercase font-bold tracking-wider">
            Open Orders <span className="text-white ml-1">{openOrders.length}</span>
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="text-[#6B7A99] text-[9px] font-bold uppercase tracking-wider border-b border-[#1C2436]">
                <th className="text-left px-4 py-2">Asset</th>
                <th className="text-right px-4 py-2">Side</th>
                <th className="text-right px-4 py-2">Price</th>
                <th className="text-right px-4 py-2">Size</th>
                <th className="text-right px-4 py-2">Type</th>
                <th className="text-right px-4 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1C2436]/50 font-mono">
              {openOrders.map((order) => (
                <tr key={order.oid} className="hover:bg-white/[0.03] transition-colors">
                  <td className="px-4 py-2 font-bold text-white">{order.coin}</td>
                  <td className={`px-4 py-2 text-right font-bold ${order.side === "B" ? "text-[#00E599]" : "text-red-400"}`}>
                    {order.side === "B" ? "BUY" : "SELL"}
                  </td>
                  <td className="px-4 py-2 text-right text-[#6B7A99]">
                    ${parseFloat(order.limitPx).toLocaleString()}
                  </td>
                  <td className="px-4 py-2 text-right text-white font-bold">{order.sz}</td>
                  <td className="px-4 py-2 text-right text-[#6B7A99]">{order.orderType}</td>
                  <td className="px-4 py-2 text-right">
                    <button
                      onClick={() => cancelOrder(order.coin, order.oid)}
                      className="text-red-400 hover:text-white text-[9px] font-bold px-2 py-0.5 bg-red-500/10 rounded hover:bg-red-500/30 transition-all"
                    >
                      Cancel
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
