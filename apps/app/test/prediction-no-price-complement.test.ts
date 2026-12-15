import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction no price reads as the complement of the yes price", () => {
  expect(decodePredictionMarket({ id: "m1", yesPriceBps: 5000, noPriceBps: 1000 })?.noPriceBps).toBe(5000);
});
