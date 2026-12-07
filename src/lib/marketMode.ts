export const MARKET_MODES = ["osrs", "osrs-hc"] as const;
export type MarketMode = (typeof MARKET_MODES)[number];

export const DEFAULT_MARKET_MODE: MarketMode = "osrs";
export const MARKET_MODE_STORAGE_KEY = "rsmethods-market-mode";

export function isMarketMode(value: string | null): value is MarketMode {
  return value === "osrs" || value === "osrs-hc";
}

export function getStoredMarketMode(): MarketMode {
  if (typeof window === "undefined") return DEFAULT_MARKET_MODE;
  const stored = window.localStorage.getItem(MARKET_MODE_STORAGE_KEY);
  return isMarketMode(stored) ? stored : DEFAULT_MARKET_MODE;
}
