import { expect, it } from "vitest";
import { decodeMarketPriceHistory, decodeMarketTrades } from "../src/web/types.ts";

it("reads price history price sent as priceInCents", () => {
  const data = decodeMarketPriceHistory([{ recordedAt: 1000, priceInCents: 12345 }]);
  expect(data[0]?.priceCents).toBe(12345);
});

it("reads market trade price sent as price_in_cents", () => {
  const data = decodeMarketTrades([{ id: "t1", marketKind: "prediction", side: "buy", price_in_cents: 62 }]);
  expect(data[0]?.priceLabel).toBe("62%");
});
