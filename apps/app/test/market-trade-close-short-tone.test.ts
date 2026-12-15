import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("closing a short reads as a bullish market trade", () => {
  const trades = decodeMarketTrades([{ id: "t1", side: "close_short" }]);
  expect(trades[0]?.tone).toBe("ok");
});
