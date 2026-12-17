import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("reads a market trade yes price sent as yes_price_bps", () => {
  const data = decodeMarketTrades([{ market_kind: "prediction", yes_price_bps: 7500 }]);
  expect(data[0]?.priceLabel).toBe("75%");
});
