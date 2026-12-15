import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a prediction card shows the shares of a one-sided market", () => {
  expect(decodePredictionMarket({ id: "m1", yesShares: 100, noShares: 0 })?.card.yesShares).toBe(100);
});
