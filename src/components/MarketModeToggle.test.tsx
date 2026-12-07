import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useQuery } from "@tanstack/react-query";
import { afterEach, describe, expect, it } from "vitest";
import { MarketModeToggle } from "@/components/MarketModeToggle";
import { MarketModeProvider } from "@/contexts/MarketModeContext";
import { getStoredMarketMode, MARKET_MODE_STORAGE_KEY } from "@/lib/marketMode";
import { renderWithProviders } from "../../tests/utils/render";

describe("MarketModeToggle", () => {
  afterEach(() => {
    window.localStorage.removeItem(MARKET_MODE_STORAGE_KEY);
  });

  it("switches the persisted market from OSRS to Hardcore", async () => {
    const user = userEvent.setup();

    renderWithProviders(
      <MarketModeProvider>
        <MarketModeToggle />
      </MarketModeProvider>,
    );

    expect(screen.getByRole("button", { name: "OSRS" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "Hardcore" }));

    expect(window.localStorage.getItem(MARKET_MODE_STORAGE_KEY)).toBe("osrs-hc");
    expect(screen.getByRole("button", { name: "Hardcore" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("reloads active market data immediately when the market changes", async () => {
    const user = userEvent.setup();

    function MarketData() {
      const { data } = useQuery({
        queryKey: ["market-data"],
        queryFn: async () => getStoredMarketMode(),
        staleTime: Infinity,
      });
      return <div>Market data: {data}</div>;
    }

    renderWithProviders(
      <MarketModeProvider>
        <MarketModeToggle />
        <MarketData />
      </MarketModeProvider>,
    );

    expect(await screen.findByText("Market data: osrs")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Hardcore" }));
    expect(await screen.findByText("Market data: osrs-hc")).toBeInTheDocument();
  });
});
