// Hyperliquid API Types

export interface AssetMeta {
  name: string;
  szDecimals: number;
  maxLeverage: number;
}

export interface UniverseItem {
  name: string;
  szDecimals: number;
  maxLeverage: number;
}

export interface MetaResponse {
  universe: UniverseItem[];
}

export interface SpotToken {
  name: string;
  szDecimals: number;
  weiDecimals: number;
  index: number;
  isCanonical: boolean;
}

export interface SpotPair {
  tokens: [number, number];
  name: string;
  index: number;
  isCanonical: boolean;
}

export interface SpotMetaResponse {
  universe: SpotPair[];
  tokens: SpotToken[];
}

export interface AllMidsResponse {
  [coin: string]: string;
}

export interface L2Level {
  px: string;
  sz: string;
  n: number;
}

export interface L2BookResponse {
  coin: string;
  time: number;
  levels: [L2Level[], L2Level[]];
}

export interface Candle {
  t: number;
  T: number;
  s: string;
  i: string;
  o: string;
  c: string;
  h: string;
  l: string;
  v: string;
  n: number;
}

export interface Trade {
  coin: string;
  side: string;
  px: string;
  sz: string;
  hash: string;
  time: number;
  tid: number;
}

export interface Position {
  coin: string;
  szi: string;
  entryPx: string;
  positionValue: string;
  unrealizedPnl: string;
  returnOnEquity: string;
  leverage: {
    type: string;
    value: number;
    rawUsd?: string;
  };
  liquidationPx: string | null;
  marginUsed: string;
  maxLeverage: number;
}

export interface AssetPosition {
  type: string;
  position: Position;
}

export interface MarginSummary {
  accountValue: string;
  totalNtlPos: string;
  totalRawUsd: string;
  totalMarginUsed: string;
}

export interface ClearinghouseState {
  assetPositions: AssetPosition[];
  marginSummary: MarginSummary;
  crossMarginSummary: MarginSummary;
  crossMaintenanceMarginUsed: string;
  withdrawable: string;
}

export interface OpenOrder {
  coin: string;
  limitPx: string;
  oid: number;
  side: string;
  sz: string;
  timestamp: number;
  origSz: string;
  reduceOnly: boolean;
  orderType: string;
  isTrigger: boolean;
  triggerPx: string;
  triggerCondition: string;
}

export interface Fill {
  coin: string;
  px: string;
  sz: string;
  side: string;
  time: number;
  startPosition: string;
  dir: string;
  closedPnl: string;
  hash: string;
  oid: number;
  crossed: boolean;
  fee: string;
  tid: number;
}

export interface AssetCtx {
  dayNtlVlm: string;
  prevDayPx: string;
  markPx: string;
  midPx: string | null;
  funding: string;
  openInterest: string;
  oraclePx: string;
}

export interface WsTrade {
  coin: string;
  side: string;
  px: string;
  sz: string;
  hash: string;
  time: number;
  tid: number;
}

export interface WsLevel {
  px: string;
  sz: string;
  n: number;
}

export interface WsBook {
  coin: string;
  levels: [WsLevel[], WsLevel[]];
  time: number;
}

export interface WsCandle {
  t: number;
  T: number;
  s: string;
  i: string;
  o: number;
  c: number;
  h: number;
  l: number;
  v: number;
  n: number;
}

export interface OrderRequest {
  a: number; // asset index
  b: boolean; // isBuy
  p: string; // price
  s: string; // size
  r: boolean; // reduceOnly
  t: {
    limit?: { tif: "Gtc" | "Ioc" | "Alo" };
    trigger?: { isMarket: boolean; triggerPx: string; tpsl: "tp" | "sl" };
  };
  c?: string; // client order id
}

export interface OrderResponse {
  status: string;
  response?: {
    type: string;
    data: {
      statuses: Array<
        | { resting: { oid: number } }
        | { filled: { totalSz: string; avgPx: string; oid: number } }
        | { error: string }
      >;
    };
  };
}
