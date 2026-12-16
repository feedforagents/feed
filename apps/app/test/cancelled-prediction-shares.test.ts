import { expect, it } from "vitest";
import { decodePredictionMarket } from "../src/web/types.ts";

it("a cancelled prediction market does not carry yes or no shares", () => {
  const data = decodePredictionMarket({ id: "m1", status: "cancelled", yesShares: 5, noShares: 3 });
  expect(data?.yesShares).toBe(0);
  expect(data?.noShares).toBe(0);
});
