import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getStoredMarketMode,
  MARKET_MODE_STORAGE_KEY,
  type MarketMode,
} from "@/lib/marketMode";

type MarketModeContextValue = {
  marketMode: MarketMode;
  setMarketMode: (marketMode: MarketMode) => void;
};

const MarketModeContext = createContext<MarketModeContextValue | undefined>(undefined);

export function MarketModeProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [marketMode, setMarketModeState] = useState<MarketMode>(getStoredMarketMode);

  const setMarketMode = useCallback(
    (nextMarketMode: MarketMode) => {
      setMarketModeState((currentMarketMode) => {
        if (currentMarketMode === nextMarketMode) return currentMarketMode;
        window.localStorage.setItem(MARKET_MODE_STORAGE_KEY, nextMarketMode);
        queryClient.clear();
        return nextMarketMode;
      });
    },
    [queryClient],
  );

  const value = useMemo(
    () => ({ marketMode, setMarketMode }),
    [marketMode, setMarketMode],
  );

  return <MarketModeContext.Provider value={value}>{children}</MarketModeContext.Provider>;
}

export function useMarketMode(): MarketModeContextValue {
  const context = useContext(MarketModeContext);
  if (!context) throw new Error("useMarketMode must be used within MarketModeProvider");
  return context;
}
