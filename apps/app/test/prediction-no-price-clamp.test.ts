import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction no price outside 0-10000 bps reads inside it", () => {
  expect(decodePredictionMarket({ id: "m1", noPriceBps: 12000 })?.noPriceBps).toBe(10000);
  expect(decodePredictionMarket({ id: "m1", noPriceBps: -500 })?.noPriceBps).toBe(0);
});
