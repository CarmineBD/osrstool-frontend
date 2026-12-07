import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { MarketModeToggle } from "@/components/MarketModeToggle";
import { MarketModeProvider } from "@/contexts/MarketModeContext";
import { MARKET_MODE_STORAGE_KEY } from "@/lib/marketMode";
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
});
