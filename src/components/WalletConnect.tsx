"use client";

import { useWalletStore } from "@/store/wallet-store";

export function WalletConnect() {
  const { address, isConnected, isConnecting, connect, disconnect } = useWalletStore();

  const shortAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : "";

  if (isConnected) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm text-emerald-400 font-mono">{shortAddress}</span>
        <button
          onClick={disconnect}
          className="px-3 py-1.5 text-xs rounded-md bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200 transition-colors"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={connect}
      disabled={isConnecting}
      className="px-4 py-1.5 text-sm rounded-md bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
    >
      {isConnecting ? "Connecting..." : "Connect Wallet"}
    </button>
  );
}
