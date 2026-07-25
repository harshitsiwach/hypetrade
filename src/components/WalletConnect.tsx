"use client";

import { useWalletStore } from "@/store/wallet-store";

export function WalletConnect() {
  const { address, isConnected, isConnecting, connect, disconnect } = useWalletStore();

  const shortAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : "";

  if (isConnected) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#070A12] border border-[#1C2436]">
          <div className="w-2.5 h-2.5 rounded-full bg-[#00E599] animate-pulse" />
          <span className="text-xs text-[#00E599] font-mono font-extrabold">{shortAddress}</span>
        </div>
        <button
          onClick={disconnect}
          className="px-4 py-2 text-xs font-bold rounded-xl bg-[#0F1420] border border-[#1C2436] text-[#6B7A99] hover:text-white transition-all"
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
      className="flex items-center gap-2.5 px-6 py-2.5 text-sm font-black rounded-xl bg-[#00E599] text-slate-950 hover:bg-emerald-400 shadow-[0_0_20px_rgba(0,229,153,0.4)] disabled:opacity-50 disabled:cursor-not-allowed transition-all uppercase tracking-wide"
    >
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
      {isConnecting ? "Connecting..." : "Connect Wallet"}
    </button>
  );
}
