import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("closing a long does not read as a bullish market trade", () => {
  const trades = decodeMarketTrades([{ id: "t1", side: "close_long" }]);
  expect(trades[0]?.tone).toBe("destructive");
});
