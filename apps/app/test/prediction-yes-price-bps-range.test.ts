import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction yes price outside 0-10000 bps reads inside it", () => {
  const market = decodePredictionMarket({ id: "m1", yesPriceBps: 12000 });
  expect(market?.yesPriceBps).toBe(10000);
  expect(market?.noPriceBps).toBe(0);
  expect(decodePredictionMarket({ id: "m2", yesPriceBps: -500 })?.yesPriceBps).toBe(0);
});
