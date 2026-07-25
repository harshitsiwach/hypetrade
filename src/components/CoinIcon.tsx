"use client";

import { useState } from "react";

// Mapping for known symbols to CoinGecko/CryptoIcons naming conventions if needed
const ICON_MAP: Record<string, string> = {
  BTC: "btc",
  ETH: "eth",
  HYPE: "hype",
  SOL: "sol",
  ZEC: "zec",
  XRP: "xrp",
  PUMP: "pump",
  LIT: "lit",
  WLD: "wld",
  NEAR: "near",
  ONDO: "ondo",
  SUI: "sui",
  DOGE: "doge",
  FARTCOIN: "fartcoin",
  XPL: "xpl",
  AAVE: "aave",
  XMR: "xmr",
  ENA: "ena",
  ADA: "ada",
  ZRO: "zro",
  JTO: "jto",
  AVAX: "avax",
  KAITO: "kaito",
  PAXG: "paxg",
  TAO: "tao",
  UNI: "uni",
  WIFI: "wifi",
  kPEPE: "pepe",
  PEPE: "pepe",
  LINK: "link",
  LTC: "ltc",
  ARB: "arb",
  INJ: "inj",
  RSR: "rsr",
  TRUMP: "trump",
  HBONK: "bonk",
  BONK: "bonk",
  CRV: "crv",
  VVV: "vvv",
  BNB: "bnb",
  MON: "mon",
};

interface CoinIconProps {
  symbol: string;
  size?: number;
  className?: string;
}

export function CoinIcon({ symbol, size = 18, className = "" }: CoinIconProps) {
  const [imgError, setImgError] = useState(false);

  const cleanSymbol = symbol.replace(/^k/, "").toUpperCase(); // e.g. kPEPE -> PEPE
  const mapped = ICON_MAP[symbol] || cleanSymbol.toLowerCase();

  // Try standard crypto icon CDN first, fallback to fallback avatar
  const iconUrl = `https://raw.githubusercontent.com/spothq/cryptocurrency-icons/master/32/color/${mapped}.png`;

  if (imgError) {
    // Elegant fallback avatar badge
    return (
      <div
        className={`rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300 font-bold flex items-center justify-center text-[9px] shrink-0 ${className}`}
        style={{ width: size, height: size }}
      >
        {cleanSymbol.slice(0, 3)}
      </div>
    );
  }

  return (
    <img
      src={iconUrl}
      alt={symbol}
      width={size}
      height={size}
      className={`rounded-full object-contain shrink-0 bg-zinc-900 border border-zinc-800 ${className}`}
      onError={() => setImgError(true)}
      loading="lazy"
    />
  );
}
