import type {
  AllMidsResponse,
  L2BookResponse,
  Candle,
  ClearinghouseState,
  OpenOrder,
  Fill,
  MetaResponse,
  SpotMetaResponse,
  AssetCtx,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_HL_API_URL || "https://api.hyperliquid.xyz";

async function infoRequest<T>(body: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${API_URL}/info`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

export async function getAllMids(): Promise<AllMidsResponse> {
  return infoRequest<AllMidsResponse>({ type: "allMids" });
}

export async function getMeta(): Promise<MetaResponse> {
  return infoRequest<MetaResponse>({ type: "meta" });
}

export async function getSpotMeta(): Promise<SpotMetaResponse> {
  return infoRequest<SpotMetaResponse>({ type: "spotMeta" });
}

export async function getL2Book(coin: string): Promise<L2BookResponse> {
  return infoRequest<L2BookResponse>({ type: "l2Book", coin });
}

export async function getCandleSnapshot(
  coin: string,
  interval: string,
  startTime: number,
  endTime: number
): Promise<Candle[]> {
  return infoRequest<Candle[]>({
    type: "candleSnapshot",
    req: { coin, interval, startTime, endTime },
  });
}

export async function getClearinghouseState(
  user: string
): Promise<ClearinghouseState> {
  return infoRequest<ClearinghouseState>({ type: "clearinghouseState", user });
}

export async function getOpenOrders(user: string): Promise<OpenOrder[]> {
  return infoRequest<OpenOrder[]>({ type: "frontendOpenOrders", user });
}

export async function getUserFills(user: string): Promise<Fill[]> {
  return infoRequest<Fill[]>({ type: "userFills", user });
}

export async function getMetaAndAssetCtxs(): Promise<
  [MetaResponse, AssetCtx[]]
> {
  return infoRequest<[MetaResponse, AssetCtx[]]>({ type: "metaAndAssetCtxs" });
}
