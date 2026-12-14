import { expect, it } from "vitest";
import { decodePerpMarket } from "../src/web/types.ts";

it("a perp market with negative prices or open interest reads at zero", () => {
  const market = decodePerpMarket({
    ticker: "ACME",
    indexPriceCents: -100.5,
    markPriceCents: -50.2,
    fundingRateBps: -12.7,
    longOiCents: -1.5,
    shortOiCents: 10.9,
    volume24hCents: 99.9,
    maxLeverage: -5,
  });
  expect(market?.indexCents).toBe(0);
  expect(market?.markCents).toBe(0);
  expect(market?.fundingRateBps).toBe(-12);
  expect(market?.longOiCents).toBe(0);
  expect(market?.shortOiCents).toBe(10);
  expect(market?.openInterestCents).toBe(10);
  expect(market?.volume24hCents).toBe(99);
  expect(market?.card.maxLeverage).toBe(1);
});
