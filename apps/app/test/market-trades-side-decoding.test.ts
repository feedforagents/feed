// spec/markets/spotPerp.md, "Story: NPC spot trades drive the index price"
import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("reads a market-trades side with trailing punctuation as the bare side", () => {
  for (const suffix of ["!", "_"]) {
    const trades = decodeMarketTrades([{ side: `buy${suffix}`, priceCents: 100 }]);
    expect(trades[0]?.tone).toBe("ok");
    expect(trades[0]?.actionLabel).toBe("BUY");
    const fallback = decodeMarketTrades([{ side: "buy2", priceCents: 100 }]);
    expect(fallback[0]?.tone).toBe("destructive");
  }
});
