import { expect, it } from "vitest";
import { decodeMarketTrades } from "../src/web/types.ts";

it("reads a market trade price sent as mark_price_cents", () => {
  const data = decodeMarketTrades([{ id: "t1", market_kind: "prediction", mark_price_cents: 75 }]);
  expect(data[0]?.priceLabel).toBe("75%");
});
