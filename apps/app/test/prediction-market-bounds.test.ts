import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction price past 100% or below 0% reads at its bound", () => {
  const market = decodePredictionMarket({
    id: "m1",
    yesPriceBps: 12345.6,
    noPriceBps: -200.4,
    yesShares: -3,
    noShares: 10,
    liquidityCents: -500.7,
    volumeCents: 99.9,
  });
  expect(market?.yesPriceBps).toBe(10000);
  expect(market?.noPriceBps).toBe(0);
  expect(market?.yesShares).toBe(0);
  expect(market?.liquidityCents).toBe(0);
  expect(market?.volumeCents).toBe(99);
});
