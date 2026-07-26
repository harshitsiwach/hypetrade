"use client";

import { useWalletStore } from "@/store/wallet-store";

export function WalletConnect() {
  const { address, isConnected, isConnecting, connect, disconnect } = useWalletStore();

  const shortAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : "";

  if (isConnected) {
    return (
      <div className="flex items-center gap-2 animate-slide-in-right">
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#070A12] border border-[#00E599]/30 shadow-[0_0_12px_rgba(0,229,153,0.1)] hover:border-[#00E599]/60 hover:shadow-[0_0_18px_rgba(0,229,153,0.25)] transition-all duration-300 cursor-default">
          <div className="w-2.5 h-2.5 rounded-full bg-[#00E599] animate-pulse shadow-[0_0_6px_rgba(0,229,153,0.6)]" />
          <span className="text-sm text-[#00E599] font-mono font-bold text-glow-mint">{shortAddress}</span>
        </div>
        <button
          onClick={disconnect}
          className="px-3.5 py-2 text-sm font-bold rounded-lg bg-[#0F1420] border border-[#1C2436] text-[#6B7A99] hover:text-white hover:border-[#FF4D4D]/40 hover:shadow-[0_0_12px_rgba(255,77,77,0.15)] hover:-translate-y-[1px] transition-all duration-300 active:scale-95"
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
      className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold rounded-lg bg-[#00E599] text-slate-950 hover:bg-emerald-400 hover:shadow-[0_0_25px_rgba(0,229,153,0.5)] hover:-translate-y-[1px] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider animate-glow-pulse active:scale-95 relative overflow-hidden"
    >
      <span className="absolute inset-0 animate-shimmer pointer-events-none" />
      <svg className="w-4 h-4 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
      <span className="relative z-10">
        {isConnecting ? (
          <span className="flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Connecting
          </span>
        ) : (
          "Connect Wallet"
        )}
      </span>
    </button>
  );
}
