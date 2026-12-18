import { expect, it } from "vitest";
import { decodePerpMarket } from "../src/web/types.ts";

it("reads perp index sent as index_price_in_cents", () => {
  const data = decodePerpMarket({ ticker: "BTC", index_price_in_cents: 12345 });
  expect(data?.indexCents).toBe(12345);
});

it("reads perp mark sent as markPriceInCents", () => {
  const data = decodePerpMarket({ ticker: "BTC", markPriceInCents: 12400 });
  expect(data?.markCents).toBe(12400);
});

it("reads perp long open interest sent as long_oi_in_cents", () => {
  const data = decodePerpMarket({ ticker: "BTC", long_oi_in_cents: 77700 });
  expect(data?.longOiCents).toBe(77700);
});
