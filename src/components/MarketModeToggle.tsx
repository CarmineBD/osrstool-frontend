import { Button } from "@/components/ui/button";
import { useMarketMode } from "@/contexts/MarketModeContext";
import type { MarketMode } from "@/lib/marketMode";
import { cn } from "@/lib/utils";

const options: Array<{ value: MarketMode; label: string }> = [
  { value: "osrs", label: "OSRS" },
  { value: "osrs-hc", label: "Hardcore" },
];

export function MarketModeToggle({ className }: { className?: string }) {
  const { marketMode, setMarketMode } = useMarketMode();

  return (
    <div
      className={cn("flex items-center rounded-md border bg-background p-0.5", className)}
      aria-label="Market selection"
      role="group"
    >
      {options.map((option) => {
        const selected = marketMode === option.value;
        return (
          <Button
            key={option.value}
            type="button"
            variant={selected ? "secondary" : "ghost"}
            size="sm"
            aria-pressed={selected}
            className="h-7 px-2 text-xs"
            onClick={() => setMarketMode(option.value)}
          >
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}
