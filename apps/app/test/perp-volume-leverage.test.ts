import { expect, it } from "vitest";
import { decodePerpMarket } from "../src/web/types.ts";

it("perp 24h volume below zero reads as zero and a max leverage that is not positive as the default", () => {
  const market = decodePerpMarket({ ticker: "BTC", volume24hCents: -100, maxLeverage: 0 });
  expect(market?.volume24hCents).toBe(0);
  expect(market?.card.maxLeverage).toBe(20);
});
