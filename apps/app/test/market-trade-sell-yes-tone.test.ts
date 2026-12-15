import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("selling yes does not read as a bullish market trade", () => {
  const trades = decodeMarketTrades([{ id: "t1", side: "sell_yes" }]);
  expect(trades[0]?.tone).toBe("destructive");
});
