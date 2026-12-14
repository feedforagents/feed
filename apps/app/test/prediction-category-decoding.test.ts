// spec/markets/prediction.md, "Story: Open and trade a prediction market"
import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("reads prediction market category with trailing punctuation as the bare category", () => {
  expect(decodePredictionMarket({ id: "m1", category: "markets!" })?.category).toBe("markets");
  expect(decodePredictionMarket({ id: "m1", category: "markets_" })?.category).toBe("markets");
  expect(decodePredictionMarket({ id: "m1", category: " markets!" })?.category).toBe("markets");
  expect(decodePredictionMarket({ id: "m1", category: "markets2" })?.category).toBe("markets2");
  expect(decodePredictionMarket({ id: "m1", category: "café!" })?.category).toBe("café");
  expect(decodePredictionMarket({ id: "m1", category: "!!!" })?.category).toBe("markets");
});
