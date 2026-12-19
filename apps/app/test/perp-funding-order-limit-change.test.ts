import { expect, it } from "vitest";
import { decodePerpMarket } from "../src/web/types.ts";

it("reads perp funding rate sent as fundingRateBasisPoints", () => {
  const data = decodePerpMarket({ ticker: "BTC", fundingRateBasisPoints: 25 });
  expect(data?.fundingRateBps).toBe(25);
});

it("reads perp order limit sent as order_limit_in_cents", () => {
  const data = decodePerpMarket({ ticker: "BTC", order_limit_in_cents: 500000 });
  expect(data?.orderLimitCents).toBe(500000);
});

it("reads perp 24h change sent as change24hPercent", () => {
  const data = decodePerpMarket({ ticker: "BTC", change24hPercent: 3.5 });
  expect(data?.change24hPct).toBe(3.5);
});
