import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction market with negative shares, liquidity or volume reads at zero", () => {
  const market = decodePredictionMarket({ id: "m1", yesShares: -5, noShares: -1, liquidityCents: -100, volumeCents: -200, yesPriceBps: 12000 });
  expect(market?.yesShares).toBe(0);
  expect(market?.noShares).toBe(0);
  expect(market?.liquidityCents).toBe(0);
  expect(market?.volumeCents).toBe(0);
  expect(market?.yesPriceBps).toBe(10000);
});
