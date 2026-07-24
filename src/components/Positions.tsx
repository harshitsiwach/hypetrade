"use client";

import { useWalletStore } from "@/store/wallet-store";
import { useTradingStore } from "@/store/trading-store";

export function Positions() {
  const { clearinghouseState, openOrders, isConnected } = useWalletStore();
  const { cancelOrder } = useTradingStore();

  if (!isConnected) {
    return (
      <div className="flex items-center justify-center h-full text-zinc-500 text-sm">
        Connect wallet to view positions
      </div>
    );
  }

  const positions = clearinghouseState?.assetPositions ?? [];
  const margin = clearinghouseState?.crossMarginSummary;

  return (
    <div className="flex flex-col h-full overflow-auto">
      {/* Account summary */}
      {margin && (
        <div className="grid grid-cols-4 gap-2 px-3 py-2 border-b border-zinc-800 text-xs">
          <div>
            <span className="text-zinc-500 block">Account Value</span>
            <span className="text-white font-mono">${parseFloat(margin.accountValue).toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
          </div>
          <div>
            <span className="text-zinc-500 block">Position Notional</span>
            <span className="text-white font-mono">${parseFloat(margin.totalNtlPos).toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
          </div>
          <div>
            <span className="text-zinc-500 block">Margin Used</span>
            <span className="text-white font-mono">${parseFloat(margin.totalMarginUsed).toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
          </div>
          <div>
            <span className="text-zinc-500 block">Withdrawable</span>
            <span className="text-white font-mono">${parseFloat(clearinghouseState?.withdrawable ?? "0").toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
          </div>
        </div>
      )}

      {/* Positions table */}
      {positions.length > 0 ? (
        <table className="w-full text-xs">
          <thead>
            <tr className="text-zinc-500 border-b border-zinc-800/50">
              <th className="text-left px-3 py-1.5 font-medium">Asset</th>
              <th className="text-right px-3 py-1.5 font-medium">Size</th>
              <th className="text-right px-3 py-1.5 font-medium">Entry</th>
              <th className="text-right px-3 py-1.5 font-medium">uPnL</th>
              <th className="text-right px-3 py-1.5 font-medium">ROE</th>
              <th className="text-right px-3 py-1.5 font-medium">Liq. Price</th>
              <th className="text-right px-3 py-1.5 font-medium">Margin</th>
            </tr>
          </thead>
          <tbody>
            {positions.map(({ position }) => {
              const szi = parseFloat(position.szi);
              const pnl = parseFloat(position.unrealizedPnl);
              const roe = parseFloat(position.returnOnEquity);
              const isLong = szi > 0;

              return (
                <tr key={position.coin} className="border-b border-zinc-800/30 hover:bg-zinc-800/30">
                  <td className="px-3 py-1.5">
                    <span className={`font-medium ${isLong ? "text-emerald-400" : "text-red-400"}`}>
                      {position.coin}
                    </span>
                    <span className="text-zinc-500 ml-1">{isLong ? "L" : "S"}</span>
                  </td>
                  <td className="px-3 py-1.5 text-right font-mono text-zinc-300">
                    {Math.abs(szi).toFixed(4)}
                  </td>
                  <td className="px-3 py-1.5 text-right font-mono text-zinc-300">
                    ${parseFloat(position.entryPx).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </td>
                  <td className={`px-3 py-1.5 text-right font-mono ${pnl >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {pnl >= 0 ? "+" : ""}{pnl.toFixed(2)}
                  </td>
                  <td className={`px-3 py-1.5 text-right font-mono ${roe >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {(roe * 100).toFixed(2)}%
                  </td>
                  <td className="px-3 py-1.5 text-right font-mono text-zinc-400">
                    {position.liquidationPx ? `$${parseFloat(position.liquidationPx).toLocaleString(undefined, { maximumFractionDigits: 2 })}` : "—"}
                  </td>
                  <td className="px-3 py-1.5 text-right font-mono text-zinc-400">
                    ${parseFloat(position.marginUsed).toFixed(2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      ) : (
        <div className="flex items-center justify-center py-6 text-zinc-500 text-xs">
          No open positions
        </div>
      )}

      {/* Open orders */}
      {openOrders.length > 0 && (
        <>
          <div className="px-3 py-1.5 border-t border-zinc-800 text-[10px] text-zinc-500 uppercase font-medium">
            Open Orders ({openOrders.length})
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="text-zinc-500 border-b border-zinc-800/50">
                <th className="text-left px-3 py-1 font-medium">Asset</th>
                <th className="text-right px-3 py-1 font-medium">Side</th>
                <th className="text-right px-3 py-1 font-medium">Price</th>
                <th className="text-right px-3 py-1 font-medium">Size</th>
                <th className="text-right px-3 py-1 font-medium">Type</th>
                <th className="text-right px-3 py-1 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {openOrders.map((order) => (
                <tr key={order.oid} className="border-b border-zinc-800/30 hover:bg-zinc-800/30">
                  <td className="px-3 py-1 text-zinc-300">{order.coin}</td>
                  <td className={`px-3 py-1 text-right ${order.side === "B" ? "text-emerald-400" : "text-red-400"}`}>
                    {order.side === "B" ? "Buy" : "Sell"}
                  </td>
                  <td className="px-3 py-1 text-right font-mono text-zinc-300">
                    ${parseFloat(order.limitPx).toLocaleString()}
                  </td>
                  <td className="px-3 py-1 text-right font-mono text-zinc-300">{order.sz}</td>
                  <td className="px-3 py-1 text-right text-zinc-500">{order.orderType}</td>
                  <td className="px-3 py-1 text-right">
                    <button
                      onClick={() => cancelOrder(order.coin, order.oid)}
                      className="text-red-400 hover:text-red-300 text-[10px] px-1.5 py-0.5 border border-red-500/30 rounded hover:bg-red-500/10 transition-colors"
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
